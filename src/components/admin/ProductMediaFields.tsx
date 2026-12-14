'use client';

import { useState, type ChangeEvent } from 'react';
import { X } from 'lucide-react';

export type ProductImage = {
    type: 'image';
    url: string;
    publicId?: string;
    width?: number;
    height?: number;
};

export type MediaProps = {
    onAssign?: (url: string) => void;
    assignedUrls?: string[];
    productId: string;
    scope?: 'products' | 'collections';
    singleImage?: boolean;
    images: ProductImage[];
    onChange: (update: (previous: ProductImage[]) => ProductImage[]) => void;
    disabled: boolean;
    isUploading: boolean;
    onUploadingChange: (uploading: boolean) => void;
};

export function readProductImages(media: unknown): ProductImage[] {
    if (!Array.isArray(media)) return [];

    const images: ProductImage[] = [];
    for (const entry of media) {
        const url = typeof entry === 'string' ? entry : entry?.url;
        if (typeof url !== 'string' || !url.trim()) continue;

        images.push({
            ...(typeof entry === 'object' ? entry : {}),
            type: 'image',
            url: url.trim(),
        });
    }
    return images;
}

async function uploadProductImage(file: File, productId: string, scope: 'products' | 'collections'): Promise<ProductImage> {
    const signResponse = await fetch('/api/cloudinary/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, scope }),
    });
    const signed = await signResponse.json().catch(() => null);

    if (!signResponse.ok || !signed?.signature) {
        throw new Error(signed?.error || `Signing failed (${signResponse.status})`);
    }

    const body = new FormData();
    body.append('file', file);
    body.append('api_key', signed.apiKey);
    body.append('timestamp', String(signed.timestamp));
    body.append('signature', signed.signature);
    body.append('public_id', signed.publicId);
    body.append('asset_folder', signed.assetFolder);

    const uploadResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`,
        { method: 'POST', body },
    );
    const result = await uploadResponse.json().catch(() => null);

    if (
        !uploadResponse.ok ||
        typeof result?.secure_url !== 'string' ||
        typeof result?.public_id !== 'string' ||
        typeof result?.width !== 'number' ||
        typeof result?.height !== 'number'
    ) {
        throw new Error(result?.error?.message || `Upload failed (${uploadResponse.status})`);
    }

    return {
        type: 'image',
        url: result.secure_url,
        publicId: result.public_id,
        width: result.width,
        height: result.height,
    };
}

export default function ProductMediaFields({
    productId,
    scope = 'products',
    singleImage = false,
    images,
    onChange,
    disabled,
    isUploading,
    onUploadingChange,
    onAssign,
    assignedUrls = [],
}: MediaProps) {
    const [urlDraft, setUrlDraft] = useState('');
    const [urlError, setUrlError] = useState('');
    const [uploadErrors, setUploadErrors] = useState<string[]>([]);
    const busy = disabled || isUploading;

    const addUrl = () => {
        if (busy) return;

        const value = urlDraft.trim();
        try {
            const url = new URL(value);
            if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
                throw new Error('Unsupported image URL');
            }
        } catch {
            setUrlError('Enter a complete image URL starting with https:// or http://.');
            return;
        }

        if (!onAssign && images.some((image) => image.url === value)) {
            setUrlError('That image is already in the gallery.');
            return;
        }

        onChange((previous) => previous.some(image => image.url === value) ? previous : [...(singleImage ? [] : previous), { type: 'image', url: value }]);
        onAssign?.(value);
        setUrlDraft('');
        setUrlError('');
    };

    const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.currentTarget.files ?? []);
        event.currentTarget.value = '';
        if (busy || files.length === 0) return;

        onUploadingChange(true);
        setUploadErrors([]);

        try {
            for (const file of files) {
                try {
                    const image = await uploadProductImage(file, productId, scope);
                    onChange((previous) => [...(singleImage ? [] : previous), image]);
                    onAssign?.(image.url);
                } catch (error) {
                    const message = error instanceof Error ? error.message : 'Upload failed';
                    setUploadErrors((previous) => [...previous, `${file.name}: ${message}`]);
                }
            }
        } finally {
            onUploadingChange(false);
        }
    };

    return (
        <div className="space-y-4">
            <label className="block">
                <span className="admin-label">Upload from your computer</span>
                <input
                    type="file"
                    accept="image/*"
                    multiple={!onAssign && !singleImage}
                    className="admin-input"
                    onChange={handleUpload}
                    disabled={busy}
                />
            </label>
            {isUploading && <p role="status" className="text-sm">Uploading images…</p>}
            {uploadErrors.length > 0 && (
                <ul role="alert" className="space-y-1 text-sm text-red-700">
                    {uploadErrors.map((message, index) => <li key={index}>{message}</li>)}
                </ul>
            )}

            <div>
                <label className="block">
                    <span className="admin-label">Image URL</span>
                    <input
                        type="text"
                        inputMode="url"
                        placeholder="https://example.com/product.jpg"
                        className="admin-input"
                        value={urlDraft}
                        disabled={busy}
                        onChange={(event) => {
                            setUrlDraft(event.target.value);
                            setUrlError('');
                        }}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                                event.preventDefault();
                                addUrl();
                            }
                        }}
                    />
                </label>
                <button
                    type="button"
                    className="admin-btn-outline mt-2"
                    onClick={addUrl}
                    disabled={busy || !urlDraft.trim()}
                >
                    {singleImage ? 'Set image URL' : 'Add image URL'}
                </button>
                {urlError && <p role="alert" className="mt-2 text-sm text-red-700">{urlError}</p>}
            </div>

            {!onAssign && <div className="flex flex-wrap gap-3">
                {images.map((image, index) => (
                    <figure key={`${image.publicId || image.url}-${index}`} className="w-20">
                        <div className="relative h-20 w-20">
                            {/* URL previews can come from hosts outside Next Image's allowlist. */}
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={image.url}
                                alt={`Product image ${index + 1}`}
                                loading="lazy"
                                className="h-full w-full rounded-lg border border-champagne/30 object-cover"
                            />
                            <button
                                type="button"
                                disabled={busy || assignedUrls.includes(image.url)}
                                title={assignedUrls.includes(image.url) ? "Clear option assignments before removing this image" : undefined}
                                aria-label={`Remove image ${index + 1} from the gallery`}
                                onClick={() => onChange((previous) => previous.filter((_, position) => position !== index))}
                                className="absolute right-1 top-1 rounded-full bg-white p-1.5 text-black shadow"
                            >
                                <X size={14} aria-hidden="true" />
                            </button>
                        </div>
                        {!singleImage && index === 0 && <figcaption className="mt-1 text-xs">Cover</figcaption>}
                    </figure>
                ))}
            </div>}
        </div>
    );
}
