'use client';

import type { KeyboardEvent, ReactNode } from 'react';
import ProductMediaFields, { type MediaProps } from './ProductMediaFields';
import type { OptionValue, ProductOption } from '@/lib/productOptions';
import type { Memberships, AdminCollection, StoreCollection } from '@/lib/collections';
import CollectionSelector from './CollectionSelector';
import { Plus, X } from 'lucide-react';

export type ProductFields = Memberships & {
    title: string;
    description: string;
    productCode: string;
    price: string;
    originalPrice: string;
    options: ProductOption[];
    features: string[];
    tags: string[];
};
export type TextField = 'title' | 'description' | 'productCode' | 'price' | 'originalPrice';
type Props = {
    form: ProductFields;
    requireDetails: boolean;
    handleChange: (field: TextField, value: string) => void;
    setFeatures: (features: string[]) => void;
    setOptions: (options: ProductOption[]) => void;
    setMemberships: (value: Memberships) => void;
    collections: AdminCollection[];
    onCollectionCreated: (entry: StoreCollection) => void;
    tagInput: string;
    setTagInput: (v: string) => void;
    onAddTag: (e: KeyboardEvent<HTMLInputElement>) => void;
    onRemoveTag: (tag: string) => void;
    mediaProps: MediaProps;
};
function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
    return (
        <section className="admin-card p-5 md:p-6">
            <div className="mb-4">
                <h3 className="text-base font-semibold">{title}</h3>
                {hint && <p className="mt-0.5 text-xs text-black/45">{hint}</p>}
            </div>
            <div className="space-y-4">{children}</div>
        </section>
    );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
    return (
        <label className="block">
            <span className="admin-label">{label}</span>
            {children}
        </label>
    );
}

function RemoveBtn({ onClick }: { onClick: () => void }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label="Remove"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-black/40 transition-colors hover:bg-brand/10 hover:text-brand"
        >
            <X size={16} />
        </button>
    );
}

function AddBtn({ onClick, children }: { onClick: () => void; children: ReactNode }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
        >
            <Plus size={15} />
            {children}
        </button>
    );
}

export default function ProductFormFields({
    form,
    requireDetails,
    handleChange,
    setFeatures,
    setOptions,
    setMemberships,
    collections,
    onCollectionCreated,
    tagInput,
    setTagInput,
    onAddTag,
    onRemoveTag,
    mediaProps,
}: Props) {
    function updateOption(index: number, change: Partial<ProductOption>) {
        setOptions(form.options.map((option, position) => position === index ? { ...option, ...change } : option));
    }
    function updateValue(optionIndex: number, valueIndex: number, change: Partial<OptionValue>) {
        updateOption(optionIndex, {
            values: form.options[optionIndex].values.map((value, index) => index === valueIndex ? { ...value, ...change } : value),
        });
    }
    return (
        <div className="@container">
            <div className="grid gap-5 @4xl:grid-cols-2 @4xl:items-start">
                {/* LEFT COLUMN */}
                <div className="space-y-5">
                    <Section title="Basic details" hint="What shoppers see first.">
                        <Field label="Title">
                            <input
                                className="admin-input"
                                value={form.title || ''}
                                placeholder="e.g. Silk Lounge Set"
                                required={requireDetails}
                                onChange={(e) => handleChange('title', e.target.value)}
                            />
                        </Field>
                        <Field label="Product code (SKU)">
                            <input
                                className="admin-input"
                                value={form.productCode || ''}
                                placeholder="Optional"
                                onChange={(e) => handleChange('productCode', e.target.value)}
                            />
                        </Field>
                        <Field label="Description">
                            <textarea
                                rows={4}
                                className="admin-input resize-y"
                                value={form.description || ''}
                                placeholder="Tell shoppers about this product"
                                required={requireDetails}
                                onChange={(e) => handleChange('description', e.target.value)}
                            />
                        </Field>
                    </Section>

                    <Section title="Pricing">
                        <div className="grid grid-cols-2 gap-3">
                            <Field label="Price (£)">
                                <input
                                    type="number"
                                    step="any"
                                    min="0"
                                    className="admin-input"
                                    value={form.price || ''}
                                    placeholder="0.00"
                                    required={requireDetails}
                                    onChange={(e) => handleChange('price', e.target.value)}
                                />
                            </Field>
                            <Field label="Original price (£)">
                                <input
                                    type="number"
                                    step="any"
                                    min="0"
                                    className="admin-input"
                                    value={form.originalPrice || ''}
                                    placeholder="Optional"
                                    onChange={(e) => handleChange('originalPrice', e.target.value)}
                                />
                            </Field>
                        </div>
                    </Section>

                    <Section title="Collections">
                        <CollectionSelector collections={collections} value={form} onChange={setMemberships}
                            onCreated={onCollectionCreated} disabled={mediaProps.disabled || mediaProps.isUploading} />
                    </Section>
                    <Section title="Features" hint="Highlight bullets shown on the product page.">
                        {form.features?.map((feat: string, i: number) => (
                            <div key={i} className="flex items-center gap-2">
                                <input
                                    className="admin-input"
                                    value={feat}
                                    placeholder="e.g. 100% cotton"
                                    onChange={(e) => setFeatures(form.features.map((feature, index) => index === i ? e.target.value : feature))}
                                />
                                <RemoveBtn onClick={() => setFeatures(form.features.filter((_, index) => index !== i))} />
                            </div>
                        ))}
                        <AddBtn onClick={() => setFeatures([...form.features, ''])}>Add feature</AddBtn>
                    </Section>
                </div>

                {/* RIGHT COLUMN */}
                <div className="space-y-5">
                    <Section title="Images" hint="Upload images or paste image URLs. The first image is the cover.">
                        <ProductMediaFields {...mediaProps} assignedUrls={form.options.flatMap((option: ProductOption) => option.values.map(value => value.image || ''))} />
                    </Section>

                    <Section title="Options">
                        <fieldset disabled={mediaProps.disabled || mediaProps.isUploading} className="space-y-4">
                            {form.options.map((option: ProductOption, i: number) => (
                                <div key={option.id} className="space-y-3 rounded-xl border border-champagne/30 p-3">
                                    <div className="flex items-center gap-2">
                                        <input className="admin-input" aria-label="Option name" placeholder="Option name" value={option.name}
                                            onChange={e => updateOption(i, { name: e.target.value })} />
                                        <RemoveBtn onClick={() => setOptions(form.options.filter((_, index) => index !== i))} />
                                    </div>
                                    {option.values.map((value, j) => {
                                        return (
                                            <div key={value.id} className="space-y-2 border-t border-champagne/30 pt-3">
                                                <div className="flex items-center gap-2">
                                                    <input aria-label="Option value" placeholder="Value" className="admin-input" value={value.label}
                                                        onChange={e => updateValue(i, j, { label: e.target.value })} />
                                                    <RemoveBtn onClick={() => updateOption(i, { values: option.values.filter((_, index) => index !== j) })} />
                                                </div>
                                                <select aria-label="Assigned gallery image" className="admin-input" value={value.image || ''}
                                                    onChange={e => updateValue(i, j, { image: e.target.value })}>
                                                    <option value="">No assigned image</option>
                                                    {mediaProps.images.map((image, index) => (
                                                        <option key={index} value={image.url}>Gallery image {index + 1}</option>
                                                    ))}
                                                </select>
                                                {value.image && <img src={value.image} alt={value.label} className="h-16 w-16 rounded object-cover" />}
                                                <details>
                                                    <summary className="cursor-pointer text-sm text-brand">Upload or paste an image</summary>
                                                    <ProductMediaFields {...mediaProps} onAssign={url => updateValue(i, j, { image: url })} />
                                                </details>
                                            </div>
                                        );
                                    })}
                                    <AddBtn onClick={() => updateOption(i, { values: [...option.values, { id: crypto.randomUUID(), label: '' }] })}>Add value</AddBtn>
                                </div>
                            ))}
                            <AddBtn onClick={() => setOptions([...form.options, { id: crypto.randomUUID(), name: '', values: [{ id: crypto.randomUUID(), label: '' }] }])}>Add option</AddBtn>
                        </fieldset>
                    </Section>

                    <Section title="Tags" hint="Type a tag and press Enter.">
                        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-champagne/40 bg-white p-2.5 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15">
                            {form.tags?.map((tag: string, i: number) => (
                                <span
                                    key={i}
                                    className="inline-flex items-center gap-1 rounded-full bg-champagne/15 py-1 pl-3 pr-1.5 text-sm"
                                >
                                    {tag}
                                    <button
                                        type="button"
                                        aria-label={`Remove ${tag}`}
                                        onClick={() => onRemoveTag(tag)}
                                        className="flex h-5 w-5 items-center justify-center rounded-full text-black/40 hover:bg-brand/10 hover:text-brand"
                                    >
                                        <X size={12} />
                                    </button>
                                </span>
                            ))}
                            <input
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                onKeyDown={onAddTag}
                                placeholder="Add tag…"
                                className="min-w-28 flex-1 bg-transparent px-1 py-1 text-sm outline-none placeholder:text-black/35"
                            />
                        </div>
                    </Section>
                </div>
            </div>
        </div>
    );
}
