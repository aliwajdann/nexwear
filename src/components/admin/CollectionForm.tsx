'use client';

import { useState, type FormEvent } from 'react';
import { collection, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { storeAdminCollection } from '@/lib/adminCollections';
import { slugify, type CollectionInput, type StoreCollection } from '@/lib/collections';
import ProductMediaFields, { type ProductImage } from './ProductMediaFields';

export default function CollectionForm({ entry, onSaved, onCancel, compact = false }: {
  entry?: StoreCollection;
  onSaved: (entry: StoreCollection) => void;
  onCancel?: () => void;
  compact?: boolean;
}) {
  const [id] = useState(() => entry?.id ?? doc(collection(db, 'collections')).id);
  const [title, setTitle] = useState(entry?.title ?? '');
  const [slug, setSlug] = useState(entry?.slug ?? '');
  const [customSlug, setCustomSlug] = useState(Boolean(entry));
  const [description, setDescription] = useState(entry?.description ?? '');
  const [status, setStatus] = useState<CollectionInput['status']>(entry?.status === 'active' ? 'active' : 'draft');
  const [images, setImages] = useState<ProductImage[]>(() => entry?.image ? [{ ...entry.image, type: 'image' }] : []);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function save(event: FormEvent) {
    event.preventDefault();
    event.stopPropagation();
    if (saving || uploading) return;
    setSaving(true);
    setError('');
    try {
      const updated = await storeAdminCollection(id, { title, slug, description, status, image: images[0] ?? null }, !entry);
      onSaved(updated);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'The collection could not be saved.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="space-y-5" onSubmit={save}>
      <div className={compact ? 'space-y-5' : 'grid items-start gap-5 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'}>
        <section className="admin-card space-y-4 p-5">
          <label className="block">
            <span className="admin-label">Collection title</span>
            <input className="admin-input" required maxLength={150} value={title} onChange={event => {
              setTitle(event.target.value);
              if (!customSlug) setSlug(slugify(event.target.value));
            }} />
          </label>
          <label className="block">
            <span className="admin-label">URL slug</span>
            <input className="admin-input" required maxLength={100} value={slug} onChange={event => {
              setCustomSlug(true);
              setSlug(event.target.value);
            }} />
            <span className="mt-1 block break-all text-xs text-black/55">/collections/{slug}</span>
          </label>
          <label className="block">
            <span className="admin-label">Description</span>
            <textarea className="admin-input" rows={3} maxLength={5000} value={description}
              onChange={event => setDescription(event.target.value)} />
          </label>
          <label className="block">
            <span className="admin-label">Status</span>
            <select className="admin-input" value={status} onChange={event => setStatus(event.target.value === 'active' ? 'active' : 'draft')}>
              <option value="draft">Draft</option>
              <option value="active">Active</option>
            </select>
          </label>
        </section>
        <section className="admin-card space-y-4 p-5">
          <h2 className="text-base font-semibold">Collection image</h2>
          <ProductMediaFields productId={id} scope="collections" singleImage images={images} onChange={setImages}
            disabled={saving} isUploading={uploading} onUploadingChange={setUploading} />
        </section>
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <div className="flex flex-wrap justify-end gap-3">
        {onCancel && <button type="button" className="admin-btn-outline" disabled={saving || uploading} onClick={onCancel}>Cancel</button>}
        <button type="submit" className="admin-btn-primary" disabled={saving || uploading}>
          {saving ? 'Saving…' : entry ? 'Save collection' : 'Create collection'}
        </button>
      </div>
    </form>
  );
}
