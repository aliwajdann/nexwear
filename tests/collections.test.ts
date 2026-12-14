import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { deleteApp, initializeApp } from 'firebase/app';
import { collection, connectFirestoreEmulator, doc, getDoc, getFirestore as getClientDb, setDoc, terminate } from 'firebase/firestore';
import {
  adminCollectionList, applyCollectionMigration, deleteCollection, planCollectionMigration,
  productsInCollection, readCatalogIndex, resolveCollectionSlug, resolveMemberships,
  saveCatalogProduct, saveCollection, setCollectionMembership,
} from '../src/lib/collectionStore';
import { getAdminFirestore } from '../src/lib/firebaseAdmin';
import { quoteCart } from '../src/lib/safepay/quote';
import { cardItems } from '../src/lib/safepay/cart';
import cartReducer, { addToCart } from '../src/redux/cartSlice';
import { getPublicCatalog, getPublicCollection, getPublicCollectionProducts } from '../src/lib/storefrontCatalog';

const host = process.env.FIRESTORE_EMULATOR_HOST;
if (!host) throw new Error('Run the collection suite against the Firestore emulator.');
const db = getAdminFirestore();
const prefix = 'collection-test-' + randomUUID();
const productId = prefix + '-necklace';
const legacyId = prefix + '-older';
const emptyId = prefix + '-empty';
const legacySlug = prefix + '-vintage';
const jewellery = prefix + '-jewellery';
const arrivals = prefix + '-arrivals';
const draft = prefix + '-draft';
const products = db.collection('products');
const title = 'Gold necklace';
const sub = { collectionId: jewellery, name: 'Necklaces', slug: 'necklaces' };
const empty = { collectionIds: [], subCollections: [] };
const writeCollection = (id: string, status: 'active' | 'draft' = 'active') =>
  saveCollection(db, id, { title: id, slug: id, status, description: 'Hand-finished pieces' }, true);

before(async () => {
  await products.doc(legacyId).create({
    title: 'Vintage Gold Necklace', price: 2100, category: { name: 'Vintage', slug: legacySlug },
    subcategory: { name: 'Pendants', slug: 'pendants' },
  });
});

after(async () => {
  const index = await readCatalogIndex(db);
  const batch = db.batch();
  for (const id of [productId, legacyId, emptyId]) batch.delete(products.doc(id));
  for (const id of index.byId.keys()) {
    const entry = index.byId.get(id);
    if (id.startsWith(prefix) || entry?.slug.startsWith(prefix)) batch.delete(db.collection('collections').doc(id));
  }
  const claims = await db.collection('collectionSlugs').get();
  for (const doc of claims.docs.filter(doc => doc.id.startsWith(prefix))) batch.delete(doc.ref);
  await batch.commit();
  await db.terminate();
});

test('multi-collection lifecycle, migration, draft visibility and checkout', async () => {
  let index = await readCatalogIndex(db);
  const planned = planCollectionMigration(index);
  const row = planned.groups.find(entry => entry.slug === legacySlug);
  assert.deepEqual(row?.subCollections, [{ slug: 'pendants', name: 'Pendants' }]);
  assert.equal(row?.productsToMigrate, 1);
  assert.equal((await products.doc(legacyId).get()).get('collectionIds'), undefined);
  const virtual = resolveCollectionSlug(legacySlug, index)!;
  assert.equal((await productsInCollection(db, index, virtual.id)).some(product => product.id === legacyId), true);
  assert.equal((await getPublicCollectionProducts(virtual.id)).length, 0);
  const migrationFixture = { ...index, products: index.products.filter(doc => doc.id === legacyId),
    legacyBySlug: new Map([[legacySlug, index.legacyBySlug.get(legacySlug)!]]) };
  await applyCollectionMigration(db, migrationFixture);
  assert.deepEqual((await products.doc(legacyId).get()).get('collectionIds'), [virtual.id]);
  assert.equal((await products.doc(legacyId).get()).get('subCollections')[0].slug, 'pendants');
  index = await readCatalogIndex(db);
  assert.equal(await applyCollectionMigration(db, { ...index, products: index.products.filter(doc => doc.id === legacyId),
    legacyBySlug: migrationFixture.legacyBySlug }), 0);

  await Promise.all([writeCollection(jewellery), writeCollection(arrivals), writeCollection(draft, 'draft')]);
  await assert.rejects(writeCollection(jewellery), /already exists|reserved/);
  await assert.rejects(saveCollection(db, prefix + '-other', { title: 'Duplicate', slug: jewellery, status: 'active' }, true), /reserved/);
  await assert.rejects(saveCollection(db, prefix + '-other', { title: '  ', slug: prefix + '-other', status: 'active' }, true), /title/);
  const collision = prefix + '-race';
  const duplicateCreates = await Promise.allSettled(['-a', '-b'].map(suffix =>
    saveCollection(db, collision + suffix, { title: 'Concurrent', slug: collision, status: 'draft' }, true)));
  assert.equal(duplicateCreates.filter(result => result.status === 'fulfilled').length, 1);

  await saveCatalogProduct(db, productId, {
    title, price: 2400, collectionIds: [jewellery, draft, arrivals, jewellery],
    subCollections: [sub, { collectionId: draft, name: 'Private', slug: 'private' }],
    options: [{ id: 'length', name: 'Length', values: [{ id: 'short', label: 'Short' }] }],
    media: [{ type: 'image', url: 'https://example.com/necklace.png' }],
  }, true);
  await products.doc(productId).update({ inventory: 5 });
  await saveCatalogProduct(db, emptyId, { title: 'Unassigned', price: 900, collectionIds: [] }, true);
  assert.deepEqual((await products.doc(productId).get()).get('collectionIds'), [jewellery, draft, arrivals]);
  assert.deepEqual((await products.doc(emptyId).get()).get('subCollections'), []);

  index = await readCatalogIndex(db);
  assert.equal(adminCollectionList(index).find(entry => entry.id === jewellery)?.productCount, 1);
  assert.deepEqual((await productsInCollection(db, index, arrivals)).map(doc => doc.id), [productId]);
  assert.equal((await getPublicCollection(draft)), undefined);
  const publicProduct = (await getPublicCatalog()).products.find(product => product.id === productId);
  assert.deepEqual(publicProduct?.collectionIds, [jewellery, arrivals]);
  assert.deepEqual(publicProduct?.subCollections, [sub]);

  await saveCollection(db, virtual.id, { title: virtual.title, slug: legacySlug, status: 'active' }, false);
  assert.equal((await getPublicCollectionProducts(virtual.id)).some(product => product.id === legacyId), true);

  const newSlug = jewellery + '-renamed';
  await saveCollection(db, jewellery, { title: 'New title', slug: newSlug, status: 'active',
    image: { url: 'https://example.com/collection.jpg' }, description: 'New description' }, false);
  index = await readCatalogIndex(db);
  assert.equal(resolveCollectionSlug(jewellery, index)?.slug, newSlug);
  assert.equal(resolveCollectionSlug(newSlug, index)?.id, jewellery);
  assert.deepEqual((await productsInCollection(db, index, jewellery)).map(doc => doc.id), [productId]);

  await setCollectionMembership(db, arrivals, legacyId, true);
  index = await readCatalogIndex(db);
  assert.equal(adminCollectionList(index).find(entry => entry.id === arrivals)?.productCount, 2);
  await setCollectionMembership(db, arrivals, legacyId, false);
  index = await readCatalogIndex(db);
  assert.deepEqual(resolveMemberships((await products.doc(legacyId).get()).data()!, index).collectionIds, [virtual.id]);

  const unassigned = (await products.doc(emptyId).get()).data()!;
  await products.doc(productId).update({ inventory: 5 });
  await saveCatalogProduct(db, emptyId, { ...unassigned, collectionIds: [arrivals] }, false, empty);
  await assert.rejects(saveCatalogProduct(db, emptyId, { ...unassigned, collectionIds: [] }, false, empty), /collections changed/);
  await deleteCollection(db, jewellery);
  await deleteCollection(db, jewellery);
  const remaining = (await products.doc(productId).get()).data()!;
  assert.deepEqual(remaining.collectionIds, [draft, arrivals]);
  assert.equal(remaining.subCollections.length, 1);
  assert.equal(remaining.subCollections[0].collectionId, draft);
  assert.equal(remaining.price, 2400);
  assert.equal(remaining.inventory, 5);
  assert.equal(remaining.media[0].url, 'https://example.com/necklace.png');
  const addNecklace = addToCart({
    id: productId, title, price: 2400, media: remaining.media, quantity: 1,
    selectedOptions: [{ optionId: 'length', valueId: 'short', name: 'Length', value: 'Short' }],
  });
  const bag = cartReducer(cartReducer(undefined, addNecklace), addNecklace);
  assert.equal(bag.items.length, 1);
  assert.equal(bag.items[0].quantity, 2);
  const quote = quoteCart(cardItems(bag.items), new Map([[productId, remaining]]));
  assert.equal(quote.subtotal, 4800);
  assert.equal(quote.items[0].selectedOptions?.[0].value, 'Short');

  const [hostname, port] = host.split(':');
  const app = initializeApp({ projectId: 'demo-zellm' }, prefix);
  const client = getClientDb(app);
  connectFirestoreEmulator(client, hostname, Number(port));
  try {
    await assert.rejects(getDoc(doc(client, 'products', productId)), { code: 'permission-denied' });
    await assert.rejects(getDoc(doc(client, 'collections', draft)), { code: 'permission-denied' });
    await assert.rejects(getDoc(doc(client, 'collectionSlugs', draft)), { code: 'permission-denied' });
    const review = doc(collection(client, 'products', productId, 'reviews'));
    await setDoc(review, { text: 'A review' });
    assert.equal((await getDoc(review)).exists(), true);
    await products.doc(productId).collection('reviews').doc(review.id).delete();
  } finally {
    await terminate(client);
    await deleteApp(app);
  }
});
