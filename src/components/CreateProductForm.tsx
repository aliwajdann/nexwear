'use client';

import { useState } from 'react';
import { collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import ProductFormFields from '@/components/admin/ProductFormFields';
import { optionError, trimOptions } from '@/lib/productOptions';
import { type ProductImage } from '@/components/admin/ProductMediaFields';

const emptyForm = {
  title: '',
  description: '',
  productCode: '',
  price: '',
  originalPrice: '',
  category: { name: '', slug: '' },
  subcategory: { name: '', slug: '' },
  options: [],
  features: [''],
  tags: [] as string[],
};

export default function CreateProductForm() {
  const [formData, setFormData] = useState<any>(emptyForm);
  const [tagInput, setTagInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [productRef, setProductRef] = useState(() => doc(collection(db, 'products')));
  const [media, setMedia] = useState<ProductImage[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const handleChange = (path: string, value: any) => {
    const parts = path.split('.');
    setFormData((prev: any) => {
      const copy = JSON.parse(JSON.stringify(prev));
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
    setFormData((prev: any) => {
      const copy = JSON.parse(JSON.stringify(prev));
      let cur: any = copy;
      for (const part of path.split('.')) cur = cur[part];
      cur.push(defaultValue);
      return copy;
    });
  };

  const removeField = (path: string, index: number) => {
    setFormData((prev: any) => {
      const copy = JSON.parse(JSON.stringify(prev));
      let cur: any = copy;
      for (const part of path.split('.')) cur = cur[part];
      cur.splice(index, 1);
      return copy;
    });
  };

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!formData.tags.includes(tagInput.trim())) {
        setFormData({ ...formData, tags: [...formData.tags, tagInput.trim()] });
      }
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData({ ...formData, tags: formData.tags.filter((t: string) => t !== tag) });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUploading || isSubmitting) return;

    const error = optionError(formData.options);
    if (error) return alert(error);
    setIsSubmitting(true);

    const productData = {
      title: formData.title,
      productCode: formData.productCode || null,
      description: formData.description,
      price: parseFloat(formData.price) || 0,
      originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : null,
      media,
      category: {
        name: formData.category.name.trim(),
        slug: formData.category.slug.trim(),
      },
      subcategory: {
        name: formData.subcategory.name.trim(),
        slug: formData.subcategory.slug.trim(),
      },
      options: trimOptions(formData.options),
      features: (formData.features || []).filter((f: string) => f && f.trim() !== ''),
      tags: formData.tags || [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(productRef, productData);
      setFormData(emptyForm);
      setTagInput('');
      setMedia([]);
      setProductRef(doc(collection(db, 'products')));
      alert('Product added!');
    } catch (err) {
      console.error(err);
      alert('Failed to add product');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <ProductFormFields
        form={formData}
        handleChange={handleChange}
        addField={addField}
        removeField={removeField}
        tagInput={tagInput}
        setTagInput={setTagInput}
        onAddTag={handleAddTag}
        onRemoveTag={removeTag}
        key={productRef.id}
        mediaProps={{
          productId: productRef.id, images: media, onChange: setMedia,
          disabled: isSubmitting, isUploading, onUploadingChange: setIsUploading,
        }}
      />

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting || isUploading}
          className="admin-btn-primary px-10"
        >
          {isSubmitting ? 'Adding...' : 'Add product'}
        </button>
      </div>
    </form>
  );
}
