import { FieldValue, type DocumentData, type Firestore, type QueryDocumentSnapshot, type Transaction } from 'firebase-admin/firestore';
import { getAdminFirestore } from './firebaseAdmin';
import {
  isDocumentId, membershipIds, membershipSubCollections, sameMemberships, slugify,
  type AdminCollection, type CollectionImage, type CollectionInput, type Memberships, type StoreCollection,
} from './collections';
import { formerSlug, legacyCollection, legacyCollectionPath, legacyProductFields, readLegacyCollection, readLegacyMembership } from './legacyCollections';

export class CatalogError extends Error {
  constructor(message: string, readonly status = 400) {
    super(message);
  }
}

type CatalogIndex = Awaited<ReturnType<typeof readCatalogIndex>>;

function storedCollection(id: string, data: DocumentData): StoreCollection {
  return {
    id, slug: data.slug, title: data.title, description: data.description || '',
    image: data.image || null,
    status: data.status === 'active' || data.status === 'deleting' ? data.status : 'draft',
  };
}

export async function readCatalogIndex(db = getAdminFirestore(), includeProductDetails = false) {
  const catalog = db.collection('products');
  const productQuery = includeProductDetails ? catalog : catalog.select(
    'title', 'productCode', 'hidden', 'visible', 'collectionIds', 'subCollections', ...legacyProductFields,
  );
  const [stored, slugs, legacy, products] = await Promise.all([
    db.collection('collections').get(),
    db.collection('collectionSlugs').get(),
    db.collection(legacyCollectionPath).get(),
    productQuery.get(),
  ]);
  const byId = new Map<string, StoreCollection>();
  const bySlug = new Map<string, string>();
  const storedIds = new Set<string>();
  const duplicateSlugs = new Set<string>();
  for (const doc of stored.docs) {
    const entry = storedCollection(doc.id, doc.data());
    if (typeof entry.slug !== 'string' || !entry.slug || typeof entry.title !== 'string') continue;
    if (bySlug.has(entry.slug)) duplicateSlugs.add(entry.slug);
    byId.set(doc.id, entry);
    bySlug.set(entry.slug, doc.id);
    storedIds.add(doc.id);
  }
  for (const claim of slugs.docs) {
    const id = claim.get('collectionId');
    if (isDocumentId(id)) {
      const current = bySlug.get(claim.id);
      if (current && current !== id) duplicateSlugs.add(claim.id);
      bySlug.set(claim.id, id);
    }
  }

  const legacyBySlug = new Map<string, StoreCollection>();
  for (const doc of legacy.docs) {
    const entry = readLegacyCollection(doc.id, doc.data());
    if (entry) legacyBySlug.set(entry.slug, entry);
  }
  for (const doc of products.docs) {
    const { parent } = readLegacyMembership(doc.data());
    if (parent && !legacyBySlug.has(parent.slug)) legacyBySlug.set(parent.slug, legacyCollection(parent));
  }
  for (const entry of legacyBySlug.values()) {
    if (bySlug.has(entry.slug) || byId.has(entry.id)) continue;
    byId.set(entry.id, entry);
    bySlug.set(entry.slug, entry.id);
  }
  return { byId, bySlug, storedIds, legacyBySlug, duplicateSlugs, products: products.docs };
}

export function resolveMemberships(data: DocumentData, index: CatalogIndex, includeDeleting = false): Memberships {
  const available = (id: string) => {
    const entry = index.byId.get(id);
    return entry && (includeDeleting || entry.status !== 'deleting');
  };
  if (Array.isArray(data.collectionIds)) {
    const collectionIds = membershipIds(data.collectionIds).filter(available);
    return { collectionIds, subCollections: membershipSubCollections(data.subCollections, collectionIds) };
  }
  const { parent, child } = readLegacyMembership(data);
  const id = parent && index.bySlug.get(parent.slug);
  if (!id || !available(id)) return { collectionIds: [], subCollections: [] };
  return { collectionIds: [id], subCollections: child ? [{ collectionId: id, ...child }] : [] };
}

export function storedMemberships(data: DocumentData, index: CatalogIndex): Memberships {
  if (!Array.isArray(data.collectionIds)) return resolveMemberships(data, index);
  const collectionIds = membershipIds(data.collectionIds);
  return { collectionIds, subCollections: membershipSubCollections(data.subCollections, collectionIds) };
}

export function adminCollectionList(index: CatalogIndex): AdminCollection[] {
  const counts = new Map<string, number>();
  for (const product of index.products) {
    for (const id of resolveMemberships(product.data(), index, true).collectionIds) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }
  return [...index.byId.values()].map(entry => ({ ...entry, productCount: counts.get(entry.id) ?? 0 }))
    .sort((a, b) => a.title.localeCompare(b.title));
}

export function resolveCollectionSlug(slug: string, index: CatalogIndex) {
  const id = index.bySlug.get(formerSlug(slug));
  return id ? index.byId.get(id) : undefined;
}

export async function productsInCollection(db: Firestore, index: CatalogIndex, id: string) {
  const products = db.collection('products');
  const legacy = index.products.filter(doc => !Array.isArray(doc.get('collectionIds')) &&
    resolveMemberships(doc.data(), index).collectionIds.includes(id));
  const [current, older] = await Promise.all([
    products.where('collectionIds', 'array-contains', id).get(),
    legacy.length ? db.getAll(...legacy.map(doc => doc.ref)) : [],
  ]);
  const matches = new Map<string, QueryDocumentSnapshot>(current.docs.map(doc => [doc.id, doc]));
  for (const doc of older) {
    if (doc.exists && resolveMemberships(doc.data()!, index).collectionIds.includes(id)) {
      matches.set(doc.id, doc as QueryDocumentSnapshot);
    }
  }
  return [...matches.values()];
}

function readImage(value: unknown): CollectionImage | null {
  if (value == null) return null;
  const image = value as Partial<CollectionImage>;
  try {
    if (typeof image.url !== 'string' || image.url.length > 2048) throw new Error();
    const url = new URL(image.url);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error();
    return {
      url: url.href,
      ...(typeof image.publicId === 'string' ? { publicId: image.publicId } : {}),
      ...(Number.isFinite(image.width) ? { width: image.width } : {}),
      ...(Number.isFinite(image.height) ? { height: image.height } : {}),
    };
  } catch {
    throw new CatalogError('Enter a valid collection image URL.');
  }
}

export function validateCollection(input: unknown): CollectionInput {
  const data = (input ?? {}) as Partial<CollectionInput>;
  const title = typeof data.title === 'string' ? data.title.trim() : '';
  if (!title || title.length > 150) throw new CatalogError('Enter a collection title between 1 and 150 characters.');
  const slug = typeof data.slug === 'string' ? data.slug.trim() : '';
  if (!slug || slug !== slugify(slug)) throw new CatalogError('Use up to 100 lowercase letters, numbers and hyphens in the URL slug.');
  if (data.status !== 'active' && data.status !== 'draft') throw new CatalogError('Choose Active or Draft.');
  const description = typeof data.description === 'string' ? data.description.trim() : '';
  if (description.length > 5000) throw new CatalogError('Use 5,000 characters or fewer in the description.');
  return { title, slug, description, image: readImage(data.image), status: data.status };
}

async function checkSlug(tx: Transaction, db: Firestore, slug: string, id: string) {
  const ref = db.collection('collectionSlugs').doc(slug);
  const [claim, sameSlug] = await Promise.all([
    tx.get(ref), tx.get(db.collection('collections').where('slug', '==', slug).limit(2)),
  ]);
  if ((claim.exists && claim.get('collectionId') !== id) || sameSlug.docs.some(doc => doc.id !== id)) {
    throw new CatalogError('That URL slug is already reserved.', 409);
  }
  return ref;
}

export async function saveCollection(db: Firestore, id: string, input: unknown, create: boolean) {
  if (!isDocumentId(id) || (create && id.startsWith('legacy-'))) throw new CatalogError('Invalid collection ID.');
  const data = validateCollection(input);
  const index = await readCatalogIndex(db);
  const existingId = index.bySlug.get(data.slug);
  if (existingId && existingId !== id) throw new CatalogError('That URL slug is already reserved.', 409);

  const ref = db.collection('collections').doc(id);
  await db.runTransaction(async tx => {
    const doc = await tx.get(ref);
    const previous = doc.exists ? storedCollection(id, doc.data()!) : index.byId.get(id);
    if (create && doc.exists) throw new CatalogError('This collection already exists.', 409);
    if (!create && !previous) throw new CatalogError('Collection not found.', 404);
    if (previous?.status === 'deleting') throw new CatalogError('This collection is being deleted.', 409);
    const oldSlug = previous?.slug;
    const claims = await Promise.all([...new Set([data.slug, ...(oldSlug ? [oldSlug] : [])])]
      .map(slug => checkSlug(tx, db, slug, id)));
    if (!doc.exists && (await tx.getAll(...claims)).some(claim => claim.exists)) {
      throw new CatalogError('This collection was removed. Refresh and try again.', 409);
    }
    for (const claim of claims) tx.set(claim, { collectionId: id });
    writeCollection(tx, ref, data, doc.exists);
  });
  return { id, ...data };
}

function writeCollection(tx: Transaction, ref: FirebaseFirestore.DocumentReference, data: Omit<StoreCollection, 'id'>, exists: boolean) {
  const now = FieldValue.serverTimestamp();
  tx.set(ref, { ...data, updatedAt: now, ...(!exists && { createdAt: now }) }, { merge: true });
}

// Validate every relationship against the transaction snapshot. A legacy entry becomes a real document
// the first time it is selected, without changing the ID shown by the compatibility reader.
async function ensureMembershipTargets(tx: Transaction, db: Firestore, index: CatalogIndex, ids: string[]) {
  const refs = ids.map(id => db.collection('collections').doc(id));
  const docs = refs.length ? await tx.getAll(...refs) : [];
  const needed = await Promise.all(docs.map(async doc => {
    if (doc.exists && ['active', 'draft'].includes(doc.get('status'))) return null;
    const entry = index.byId.get(doc.id);
    if (doc.exists || !entry || index.storedIds.has(doc.id) || entry.status === 'deleting') {
      throw new CatalogError('A selected collection is no longer available. Refresh and try again.', 409);
    }
    const claim = await checkSlug(tx, db, entry.slug, doc.id);
    const reservation = await tx.get(claim);
    if (reservation.exists) throw new CatalogError('A selected collection is no longer available. Refresh and try again.', 409);
    return { ref: doc.ref, claim, entry };
  }));
  for (const materialized of needed) {
    if (!materialized) continue;
    const { ref, claim, entry: { id, ...data } } = materialized;
    tx.create(claim, { collectionId: id });
    writeCollection(tx, ref, data, false);
  }
}

export function validateMemberships(data: DocumentData): Memberships {
  if (!data || !Array.isArray(data.collectionIds) || !data.collectionIds.every(isDocumentId)) {
    throw new CatalogError('Choose valid collections.');
  }
  if (data.subCollections !== undefined && !Array.isArray(data.subCollections)) {
    throw new CatalogError('Invalid sub-collections.');
  }
  const collectionIds = membershipIds(data.collectionIds);
  const subCollections = [];
  for (const item of data.subCollections ?? []) {
    if (!item || !collectionIds.includes(item.collectionId) || typeof item.name !== 'string' || typeof item.slug !== 'string') {
      throw new CatalogError('Each sub-collection must belong to a selected collection.');
    }
    const name = item.name.trim();
    const slug = item.slug.trim() || slugify(name);
    if (!name && !slug) continue;
    if (!name || name.length > 150 || !slug || slug !== slugify(slug)) {
      throw new CatalogError('Enter a sub-collection name and a valid URL slug.');
    }
    subCollections.push({ collectionId: item.collectionId, name, slug });
  }
  return { collectionIds, subCollections: membershipSubCollections(subCollections, collectionIds) };
}

export async function saveCatalogProduct(
  db: Firestore, id: string, data: DocumentData, create: boolean, expected?: Memberships,
) {
  const memberships = validateMemberships(data);
  const index = await readCatalogIndex(db);
  const ref = db.collection('products').doc(id);
  const fields = ['title', 'description', 'price', 'originalPrice', 'productCode', 'media', 'options', 'features', 'tags'];
  const details = Object.fromEntries(fields.filter(key => key in data).map(key => [key, data[key]]));
  await db.runTransaction(async tx => {
    const doc = await tx.get(ref);
    if (create && doc.exists) throw new CatalogError('This product already exists.', 409);
    if (!create && !doc.exists) throw new CatalogError('Product not found.', 404);
    if (!create && (!expected || !sameMemberships(storedMemberships(doc.data()!, index), expected))) {
      throw new CatalogError('This product’s collections changed. Refresh the product and try again.', 409);
    }
    await ensureMembershipTargets(tx, db, index, memberships.collectionIds);
    const updatedAt = FieldValue.serverTimestamp();
    if (create) tx.create(ref, { ...details, ...memberships, createdAt: updatedAt, updatedAt });
    else tx.update(ref, { ...details, ...memberships, updatedAt });
  });
  return memberships;
}

export async function setCollectionMembership(db: Firestore, id: string, productId: string, assigned: boolean) {
  const index = await readCatalogIndex(db);
  await db.runTransaction(async tx => {
    const ref = db.collection('products').doc(productId);
    const doc = await tx.get(ref);
    if (!doc.exists) throw new CatalogError('Product not found.', 404);
    const previous = storedMemberships(doc.data()!, index);
    const collectionIds = assigned ? [...new Set([...previous.collectionIds, id])] :
      previous.collectionIds.filter(current => current !== id);
    const subCollections = previous.subCollections.filter(sub => collectionIds.includes(sub.collectionId));
    if (assigned) await ensureMembershipTargets(tx, db, index, [id]);
    else {
      const entry = index.byId.get(id);
      const parent = await tx.get(db.collection('collections').doc(id));
      if (!entry || entry.status === 'deleting' || (parent.exists && parent.get('status') === 'deleting') ||
        (!parent.exists && index.storedIds.has(id))) throw new CatalogError('Collection not found.', 404);
    }
    tx.update(ref, { collectionIds, subCollections, updatedAt: FieldValue.serverTimestamp() });
  });
}

export async function deleteCollection(db: Firestore, id: string) {
  const ref = db.collection('collections').doc(id);
  const index = await readCatalogIndex(db);
  const found = await db.runTransaction(async tx => {
    const doc = await tx.get(ref);
    const entry = doc.exists ? storedCollection(id, doc.data()!) : index.byId.get(id);
    if (!entry || (!doc.exists && index.storedIds.has(id))) return false;
    const claim = await checkSlug(tx, db, entry.slug, id);
    tx.set(claim, { collectionId: id });
    const { id: _id, ...data } = entry;
    writeCollection(tx, ref, { ...data, status: 'deleting' }, doc.exists);
    return true;
  });
  if (!found) return;

  // Marking it unavailable first prevents product writes from adding a reference during cleanup.
  // Each chunk preserves other assignments and can be retried if the request stops midway.
  const matches = db.collection('products').where('collectionIds', 'array-contains', id);
  while (true) {
    const page = await matches.limit(200).get();
    if (page.empty) break;
    await db.runTransaction(async tx => {
      const docs = await tx.getAll(...page.docs.map(doc => doc.ref));
      for (const doc of docs) {
        const data = doc.data();
        if (!data || !membershipIds(data.collectionIds).includes(id)) continue;
        const collectionIds = membershipIds(data.collectionIds).filter(current => current !== id);
        const subCollections = membershipSubCollections(data.subCollections, collectionIds);
        tx.update(doc.ref, { collectionIds, subCollections, updatedAt: FieldValue.serverTimestamp() });
      }
    });
  }
  await ref.delete();
}

export function planCollectionMigration(index: CatalogIndex) {
  const assignments = index.products.filter(doc => !Array.isArray(doc.get('collectionIds')));
  const groups = [...index.legacyBySlug.values()].map(entry => {
    const targetId = index.bySlug.get(entry.slug);
    const target = targetId ? index.byId.get(targetId) : undefined;
    const matching = index.products.map(doc => ({ doc, legacy: readLegacyMembership(doc.data()) }))
      .filter(item => item.legacy.parent?.slug === entry.slug);
    const productsToMigrate = matching.filter(item => !Array.isArray(item.doc.get('collectionIds'))).length;
    const subCollections = [...new Map(matching.flatMap(({ legacy }) => legacy.child ?
      [[legacy.child.slug, legacy.child.name] as const] : [])).entries()].map(([slug, name]) => ({ slug, name }));
    return { slug: entry.slug, title: entry.title, targetId, status: target?.status ?? 'retired',
      legacyProducts: matching.length, productsToMigrate, subCollections,
      create: Boolean(target && !index.storedIds.has(target.id)) };
  });
  return { groups, assignments };
}

export async function applyCollectionMigration(db: Firestore, index: CatalogIndex) {
  if (index.duplicateSlugs.size) throw new CatalogError('Resolve duplicate collection slugs before applying the migration.');
  for (const legacy of index.legacyBySlug.values()) {
    const id = index.bySlug.get(legacy.slug);
    if (!id || !index.byId.has(id) || index.storedIds.has(id)) continue;
    await db.runTransaction(tx => ensureMembershipTargets(tx, db, index, [id]));
  }
  const { assignments } = planCollectionMigration(index);
  let updated = 0;
  for (const item of assignments) {
    updated += await db.runTransaction(async tx => {
      const doc = await tx.get(item.ref);
      const data = doc.data();
      if (!data || Array.isArray(data.collectionIds)) return 0;
      let memberships = resolveMemberships(data, index);
      if (memberships.collectionIds.length) {
        const parent = await tx.get(db.collection('collections').doc(memberships.collectionIds[0]));
        if (!parent.exists || parent.get('status') === 'deleting') memberships = { collectionIds: [], subCollections: [] };
      }
      tx.update(doc.ref, memberships);
      return 1;
    });
  }
  return updated;
}
