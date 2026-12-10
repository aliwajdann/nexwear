'use client';

import type { KeyboardEvent, ReactNode } from 'react';
import { Plus, X } from 'lucide-react';

type Props = {
    form: any;
    handleChange: (path: string, value: any) => void;
    addField: (path: string, defaultValue: any) => void;
    removeField: (path: string, index: number) => void;
    tagInput: string;
    setTagInput: (v: string) => void;
    onAddTag: (e: KeyboardEvent<HTMLInputElement>) => void;
    onRemoveTag: (tag: string) => void;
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
    handleChange,
    addField,
    removeField,
    tagInput,
    setTagInput,
    onAddTag,
    onRemoveTag,
}: Props) {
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
                                required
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
                                required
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
                                    required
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

                    <Section title="Category">
                        <div className="grid grid-cols-2 gap-3">
                            <Field label="Category name">
                                <input
                                    className="admin-input"
                                    value={form.category?.name || ''}
                                    placeholder="Jewelry"
                                    onChange={(e) => handleChange('category.name', e.target.value)}
                                />
                            </Field>
                            <Field label="Category slug">
                                <input
                                    className="admin-input"
                                    value={form.category?.slug || ''}
                                    placeholder="jewelry"
                                    onChange={(e) => handleChange('category.slug', e.target.value)}
                                />
                            </Field>
                            <Field label="Subcategory name">
                                <input
                                    className="admin-input"
                                    value={form.subcategory?.name || ''}
                                    placeholder="Bracelets"
                                    onChange={(e) => handleChange('subcategory.name', e.target.value)}
                                />
                            </Field>
                            <Field label="Subcategory slug">
                                <input
                                    className="admin-input"
                                    value={form.subcategory?.slug || ''}
                                    placeholder="bracelets"
                                    onChange={(e) => handleChange('subcategory.slug', e.target.value)}
                                />
                            </Field>
                        </div>
                    </Section>

                    <Section title="Features" hint="Highlight bullets shown on the product page.">
                        {form.features?.map((feat: string, i: number) => (
                            <div key={i} className="flex items-center gap-2">
                                <input
                                    className="admin-input"
                                    value={feat}
                                    placeholder="e.g. 100% cotton"
                                    onChange={(e) => handleChange(`features.${i}`, e.target.value)}
                                />
                                <RemoveBtn onClick={() => removeField('features', i)} />
                            </div>
                        ))}
                        <AddBtn onClick={() => addField('features', '')}>Add feature</AddBtn>
                    </Section>
                </div>

                {/* RIGHT COLUMN */}
                <div className="space-y-5">
                    <Section title="Images" hint="Paste image URLs. The first one is the cover.">
                        {form.media?.map((url: string, i: number) => (
                            <div key={i} className="flex items-center gap-2">
                                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-champagne/30 bg-champagne/10">
                                    {url ? <img src={url} alt="" className="h-full w-full object-cover" /> : null}
                                </div>
                                <input
                                    className="admin-input"
                                    value={url}
                                    placeholder={`Image ${i + 1} URL`}
                                    onChange={(e) => handleChange(`media.${i}`, e.target.value)}
                                />
                                <RemoveBtn onClick={() => removeField('media', i)} />
                            </div>
                        ))}
                        <AddBtn onClick={() => addField('media', '')}>Add image</AddBtn>
                    </Section>

                    <Section title="Sizes">
                        <div className="flex flex-wrap gap-2">
                            {form.variants?.sizes?.map((size: string, i: number) => (
                                <div key={i} className="flex items-center gap-1">
                                    <input
                                        className="admin-input w-24 text-center"
                                        value={size}
                                        placeholder="M"
                                        onChange={(e) => handleChange(`variants.sizes.${i}`, e.target.value)}
                                    />
                                    <RemoveBtn onClick={() => removeField('variants.sizes', i)} />
                                </div>
                            ))}
                        </div>
                        <AddBtn onClick={() => addField('variants.sizes', '')}>Add size</AddBtn>
                    </Section>

                    <Section title="Colors">
                        {form.variants?.colors?.map((color: any, i: number) => (
                            <div key={i} className="space-y-2 rounded-xl border border-champagne/30 bg-champagne/5 p-3">
                                <div className="flex items-center gap-2">
                                    <div
                                        className="h-9 w-9 shrink-0 rounded-full border border-black/10"
                                        style={{ background: color.colorCode || '#000' }}
                                    />
                                    <input
                                        className="admin-input w-28 shrink-0"
                                        value={color.colorCode || ''}
                                        placeholder="#000000"
                                        onChange={(e) => handleChange(`variants.colors.${i}.colorCode`, e.target.value)}
                                    />
                                    <input
                                        className="admin-input"
                                        value={color.colorName || ''}
                                        placeholder="Color name"
                                        onChange={(e) => handleChange(`variants.colors.${i}.colorName`, e.target.value)}
                                    />
                                    <RemoveBtn onClick={() => removeField('variants.colors', i)} />
                                </div>
                                <input
                                    className="admin-input"
                                    value={color.image || ''}
                                    placeholder="Swatch image URL (optional)"
                                    onChange={(e) => handleChange(`variants.colors.${i}.image`, e.target.value)}
                                />
                            </div>
                        ))}
                        <AddBtn
                            onClick={() => addField('variants.colors', { colorCode: '#000000', colorName: '', image: '' })}
                        >
                            Add color
                        </AddBtn>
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