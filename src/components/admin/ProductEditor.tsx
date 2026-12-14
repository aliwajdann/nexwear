'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { collection, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { deleteProduct, saveProduct } from '@/lib/firestoreProducts';
import { fetchAdminCollections } from '@/lib/adminCollections';
import { includeOptionImages, optionError, readOptions, trimOptions } from '@/lib/productOptions';
import type { AdminCollection, StoreCollection } from '@/lib/collections';
import type { StoreProduct } from '@/lib/productData';
import ProductFormFields, { type ProductFields } from './ProductFormFields';
import { readProductImages, type ProductImage } from './ProductMediaFields';

export default function ProductEditor({ product, collections, setCollections, onSaved, onCancel, onRemoved, onBusyChange }: {
  product?: StoreProduct;
  collections: AdminCollection[];
  setCollections: React.Dispatch<React.SetStateAction<AdminCollection[]>>;
  onSaved: () => void;
  onCancel: () => void;
  onRemoved?: (id: string) => void;
  onBusyChange?: (busy: boolean) => void;
}) {
  const [id] = useState(() => product?.id ?? doc(collection(db, 'products')).id);
  const [fields, setFields] = useState<ProductFields>(() => ({
    title: product?.title ?? '', description: product?.description ?? '', productCode: product?.productCode ?? '',
    price: product ? String(product.price) : '', originalPrice: product?.originalPrice?.toString() ?? '',
    collectionIds: product?.collectionIds ?? [], subCollections: product?.subCollections ?? [],
    options: product ? readOptions(product) : [], features: product?.features.length ? product.features : [''],
    tags: product?.tags ?? [],
  }));
  const [images, setImages] = useState<ProductImage[]>(() => includeOptionImages(
    readProductImages(product?.media.filter(item => item.type !== 'video')), fields.options,
  ));
  const [imagesChanged, setImagesChanged] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [working, setWorking] = useState(false);
  const [cleanupPending, setCleanupPending] = useState(false);
  const [error, setError] = useState('');
  const busy = uploading || working;
  useEffect(() => { onBusyChange?.(busy); }, [busy, onBusyChange]);

  function collectionCreated(entry: StoreCollection) {
    setCollections(previous => [...previous.filter(item => item.id !== entry.id), { ...entry, productCount: 0 }]);
    void fetchAdminCollections().then(setCollections).catch(() => {
      // The successful create response already makes the new collection available.
    });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || cleanupPending) return;
    const validation = optionError(fields.options);
    setError(validation);
    if (validation) return;
    setWorking(true);
    try {
      await saveProduct(id, {
        ...fields, productCode: fields.productCode || null, price: Number(fields.price),
        originalPrice: fields.originalPrice ? Number(fields.originalPrice) : null,
        ...(!product || imagesChanged ? {
          media: [...images, ...(product?.media.filter(item => item.type === 'video') ?? [])],
        } : {}),
        options: trimOptions(fields.options), features: fields.features.map(feature => feature.trim()).filter(Boolean),
      }, product ? 'update' : 'create', product && {
        collectionIds: product.collectionIds, subCollections: product.subCollections,
      });
      onSaved();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'The product could not be saved.');
    } finally {
      setWorking(false);
    }
  }

  async function remove() {
    if (!product || busy || (!cleanupPending && !window.confirm('Delete this product and its unused uploaded images?'))) return;
    setWorking(true);
    setError('');
    try {
      const result = await deleteProduct(id);
      onRemoved?.(id);
      if (result.cleanupPending) {
        setCleanupPending(true);
        setError('Product removed from the store. Retry image cleanup below.');
        return;
      }
      if (result.preservedImages > 0) window.alert('Product deleted. Images used in past orders were kept.');
      onCancel();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'The product could not be deleted.');
    } finally {
      setWorking(false);
    }
  }

  return <form onSubmit={submit} className="space-y-5">
    {!cleanupPending && <ProductFormFields
      form={fields}
      requireDetails={!product}
      handleChange={(key, value) => setFields(previous => ({ ...previous, [key]: value }))}
      setFeatures={features => setFields(previous => ({ ...previous, features }))}
      setOptions={options => setFields(previous => ({ ...previous, options }))}
      setMemberships={({ collectionIds, subCollections }) => setFields(previous => ({ ...previous, collectionIds, subCollections }))}
      collections={collections}
      onCollectionCreated={collectionCreated}
      tagInput={tagInput}
      setTagInput={setTagInput}
      onAddTag={event => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        const tag = tagInput.trim();
        if (tag && !fields.tags.includes(tag)) setFields(previous => ({ ...previous, tags: [...previous.tags, tag] }));
        setTagInput('');
      }}
      onRemoveTag={tag => setFields(previous => ({ ...previous, tags: previous.tags.filter(item => item !== tag) }))}
      mediaProps={{
        productId: id, images, disabled: working, isUploading: uploading, onUploadingChange: setUploading,
        onChange: update => { setImagesChanged(true); setImages(update); },
      }}
    />}
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    <div className="flex flex-wrap justify-end gap-3">
      {product && <button type="button" className="admin-btn-danger mr-auto" disabled={busy} onClick={remove}>
        {cleanupPending ? 'Retry image cleanup' : 'Delete product'}
      </button>}
      <button type="button" className="admin-btn-outline" disabled={busy} onClick={onCancel}>{cleanupPending ? 'Close' : 'Cancel'}</button>
      {!cleanupPending && <button type="submit" className="admin-btn-primary" disabled={busy}>
        {working ? 'Saving…' : product ? 'Save changes' : 'Create product'}
      </button>}
    </div>
  </form>;
}
