'use client';

import { useEffect, useMemo, useState } from 'react';
import { ImageOff, Plus, Search } from 'lucide-react';
import { serverTimestamp } from 'firebase/firestore';
import { fetchProducts } from '@/lib/fetchProducts';
import { updateProduct, deleteProduct } from '@/lib/firestoreProducts';
import CreateProductForm from '@/components/CreateProductForm';
import ProductFormFields from '@/components/admin/ProductFormFields';
import { readOptions, optionError, trimOptions, includeOptionImages } from "@/lib/productOptions";
import { readProductImages, type ProductImage } from '@/components/admin/ProductMediaFields';
import AdminNav from "@/components/admin/AdminNav";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';

export default function AdminProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [form, setForm] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [cleanupPending, setCleanupPending] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    fetchProducts().then((data) => {
      setProducts(data);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      [p.title, p.productCode, p.category?.name, p.subcategory?.name, ...(p.tags || [])]
        .filter(Boolean)
        .some((v: string) => v.toLowerCase().includes(q))
    );
  }, [products, query]);

  const emptyForm = {
    title: '',
    description: '',
    productCode: '',
    price: '',
    originalPrice: '',
    media: [] as ProductImage[],
    category: { name: '', slug: '' },
    subcategory: { name: '', slug: '' },
    options: [],
    features: [''],
    tags: [],
  };

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    setDeleteError('');
    setCleanupPending(false);
    setForm({
      title: product.title || '',
      description: product.description || '',
      productCode: product.productCode || '',
      price: product.price?.toString() || '',
      originalPrice: product.originalPrice?.toString() || '',
      media: includeOptionImages(readProductImages(product.media), readOptions(product)),
      category: product.category || { name: '', slug: '' },
      subcategory: product.subcategory || { name: '', slug: '' },
      options: readOptions(product),
      features: product.features?.slice() || [''],
      tags: product.tags?.slice() || [],
      updatedAt: serverTimestamp(),
    });
  };

  const handleChange = (path: string, value: any) => {
    const parts = path.split('.');
    setForm((prev: any) => {
      const copy = JSON.parse(JSON.stringify(prev || emptyForm));
      let cur: any = copy;
      for (let i = 0; i < parts.length - 1; i++) {
        const p = parts[i];
        if (!(p in cur)) cur[p] = {};
        cur = cur[p];
      }
      cur[parts[parts.length - 1]] = value;
      return copy;
    });
  };

  const addField = (path: string, defaultValue: any) => {
    setForm((prev: any) => {
      const copy = JSON.parse(JSON.stringify(prev || emptyForm));
      let cur: any = copy;
      for (const part of path.split('.')) cur = cur[part];
      cur.push(defaultValue);
      return copy;
    });
  };

  const removeField = (path: string, index: number) => {
    setForm((prev: any) => {
      const copy = JSON.parse(JSON.stringify(prev || emptyForm));
      let cur: any = copy;
      for (const part of path.split('.')) cur = cur[part];
      cur.splice(index, 1);
      return copy;
    });
  };

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!form.tags.includes(tagInput.trim())) {
        setForm({ ...form, tags: [...form.tags, tagInput.trim()] });
      }
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setForm({ ...form, tags: form.tags.filter((t: string) => t !== tag) });
  };

  const handleSave = async () => {
    if (!editingProduct?.id || !form || isUploading || isDeleting || isSaving || cleanupPending) return;
    const error = optionError(form.options);
    if (error) return alert(error);
    setIsSaving(true);
    try {
      const updatedProduct = {
        ...editingProduct,
        title: form.title,
        description: form.description,
        productCode: form.productCode || null,
        price: parseFloat(form.price) || 0,
        originalPrice: form.originalPrice ? parseFloat(form.originalPrice) : null,
        media: form.media,
        options: trimOptions(form.options),
        category: {
          name: form.category?.name || '',
          slug: form.category?.slug || '',
        },
        subcategory: {
          name: form.subcategory?.name || '',
          slug: form.subcategory?.slug || '',
        },
        features: (form.features || [])
          .filter((f: string) => f && f.trim() !== '')
          .map((f: string) => f.trim()),
        tags: form.tags || [],
      };

      await updateProduct(editingProduct.id, updatedProduct);
      const updated = products.map((p) =>
        p.id === editingProduct.id ? { ...updatedProduct, id: p.id } : p
      );
      setProducts(updated);
      setEditingProduct(null);
      setForm(null);
    } catch (err) {
      console.error('update error', err);
      alert('Failed to save product');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editingProduct?.id || isUploading || isDeleting || isSaving) return;
    if (!cleanupPending && !window.confirm('Delete this product and its unused uploaded images?')) return;

    const productId = editingProduct.id;
    setIsDeleting(true);
    setDeleteError('');

    try {
      const result = await deleteProduct(productId);
      setProducts((previous) => previous.filter((product) => product.id !== productId));

      if (result.cleanupPending) {
        setCleanupPending(true);
        setDeleteError('Product removed from the store. Retry image cleanup below.');
        return;
      }

      setCleanupPending(false);
      setEditingProduct(null);
      setForm(null);
      if (result.preservedImages > 0) {
        window.alert('Product deleted. Images used in past orders were kept.');
      }
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Product deletion failed');
    } finally {
      setIsDeleting(false);
    }
  };

  const closeDialog = () => {
    if (isDeleting || isUploading) return;
    setDeleteError('');
    setCleanupPending(false);
    setEditingProduct(null);
    setForm(null);
  };

  return (
    <div className="mt-24 md:mt-30 px-4 pb-20 md:px-8">
      <div className="mx-auto max-w-6xl">
        <AdminNav />

        {/* Header */}
        <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.25em] text-brand">
              Zellm Admin
            </p>
            <h1 className="text-3xl md:text-4xl">Products</h1>
            <p className="mt-1 text-sm text-black/55">
              {loading ? 'Loading catalogue…' : `${products.length} items in your catalogue`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 md:w-72 md:flex-none">
              <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-black/35" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products…"
                className="admin-input pl-10"
              />
            </div>
            <a href="#add-product" className="admin-btn-primary shrink-0">
              <Plus size={16} />
              Add product
            </a>
          </div>
        </div>

        {/* Product grid */}
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="admin-card h-96 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="admin-card px-6 py-16 text-center text-sm text-black/50">
            {query ? 'No products match your search.' : 'No products yet. Add your first one below.'}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((product) => {
              const cover = product.media?.find((m: any) => m.type === 'image')?.url;
              const photoCount = product.media?.length || 0;
              return (
                <article key={product.id} className="admin-card flex flex-col overflow-hidden">
                  <div className="relative aspect-[4/3] bg-champagne/10">
                    {cover ? (
                      <img src={cover} alt={product.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-champagne">
                        <ImageOff size={28} />
                      </div>
                    )}
                    {product.category?.name && (
                      <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-brand">
                        {product.category.name}
                      </span>
                    )}
                    {photoCount > 1 && (
                      <span className="absolute bottom-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] text-white">
                        {photoCount} photos
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="line-clamp-1 text-base font-semibold">{product.title}</h2>
                    {product.productCode && (
                      <p className="mt-0.5 text-xs text-black/40">SKU · {product.productCode}</p>
                    )}
                    <p className="mt-2 line-clamp-2 text-sm text-black/60">{product.description}</p>

                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-lg font-semibold text-brand">£{product.price}</span>
                      {product.originalPrice ? (
                        <span className="text-sm text-black/40 line-through">£{product.originalPrice}</span>
                      ) : null}
                    </div>

                    {product.tags?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {product.tags.slice(0, 3).map((tag: string, i: number) => (
                          <span key={i} className="rounded-full bg-champagne/15 px-2.5 py-1 text-xs text-black/70">
                            {tag}
                          </span>
                        ))}
                        {product.tags.length > 3 && (
                          <span className="px-1 py-1 text-xs text-black/40">+{product.tags.length - 3}</span>
                        )}
                      </div>
                    )}

                    <div className="mt-auto pt-5">
                      <button onClick={() => handleEdit(product)} className="admin-btn-outline w-full">
                        Edit product
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Add product */}
        <section id="add-product" className="mt-16 scroll-mt-28">
          <div className="mb-6">
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.25em] text-brand">New</p>
            <h2 className="text-2xl md:text-3xl">Add a product</h2>
            <p className="mt-1 text-sm text-black/55">Fill in the details and it goes live in your store.</p>
          </div>
          <CreateProductForm />
        </section>
      </div>

      {/* Edit dialog */}
      <Dialog open={!!editingProduct} onOpenChange={closeDialog}>
        <DialogContent className="max-h-[90vh] w-[92%] gap-0 overflow-y-auto rounded-2xl p-0 sm:max-w-3xl">
          <DialogHeader className="border-b border-champagne/30 px-6 py-5">
            <DialogTitle className="text-xl">Edit product</DialogTitle>
          </DialogHeader>

          <div className="px-6 py-6">
            {deleteError && <p role="alert" className="mb-4 text-sm text-red-700">{deleteError}</p>}
            {form && editingProduct && !cleanupPending && (
              <ProductFormFields
                form={form}
                handleChange={handleChange}
                addField={addField}
                removeField={removeField}
                tagInput={tagInput}
                setTagInput={setTagInput}
                onAddTag={handleAddTag}
                onRemoveTag={removeTag}
                key={editingProduct.id}
                mediaProps={{
                  productId: editingProduct.id, images: form.media,
                  onChange: update => setForm((previous: any) => previous && ({ ...previous, media: update(previous.media) })),
                  disabled: isSaving || isDeleting, isUploading, onUploadingChange: setIsUploading,
                }}
              />
            )}
          </div>

          <DialogFooter className="sticky bottom-0 flex-col-reverse gap-3 border-t border-champagne/30 bg-background px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting || isSaving || isUploading}
              className="admin-btn-danger"
            >
              {isDeleting ? 'Working…' : cleanupPending ? 'Retry image cleanup' : 'Delete product'}
            </button>
            <div className="flex gap-2">
              <button type="button" onClick={closeDialog} disabled={isDeleting || isUploading} className="admin-btn-outline flex-1 sm:flex-none">
                {cleanupPending ? 'Close' : 'Cancel'}
              </button>
              {!cleanupPending && (
                <button type="button" onClick={handleSave} disabled={isSaving || isDeleting || isUploading} className="admin-btn-primary flex-1 sm:flex-none">
                  {isSaving ? 'Saving...' : 'Save changes'}
                </button>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
