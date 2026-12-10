import { NextResponse } from 'next/server';
import cloudinary from '@/lib/cloudinary';
import { getAdminFirestore } from '@/lib/firebaseAdmin';
import { isAdminRequest } from '@/lib/requireAdmin';

export const runtime = 'nodejs';

const productIdPattern = /^[A-Za-z0-9_-]{1,64}$/;
const publicIdPattern = /^zellm\/products\/[A-Za-z0-9_-]{1,64}\/[a-f0-9]{12}$/;
const imageUrlPattern = /\/(zellm\/products\/[A-Za-z0-9_-]{1,64}\/[a-f0-9]{12})\.[A-Za-z0-9]+$/;

function isZellmPublicId(value: unknown): value is string {
    return typeof value === 'string' && publicIdPattern.test(value);
}

function getPublicIdFromUrl(value: unknown) {
    if (typeof value !== 'string') return null;

    try {
        const url = new URL(value);
        const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
        if (
            url.hostname !== 'res.cloudinary.com' ||
            !cloudName ||
            !url.pathname.startsWith(`/${cloudName}/image/upload/`)
        ) {
            return null;
        }

        return url.pathname.match(imageUrlPattern)?.[1] ?? null;
    } catch {
        return null;
    }
}

function getMediaPublicIds(media: unknown): string[] {
    if (!Array.isArray(media)) return [];

    return media.flatMap((entry: unknown) => {
        if (typeof entry === 'string') {
            const publicId = getPublicIdFromUrl(entry);
            return publicId ? [publicId] : [];
        }

        if (!entry || typeof entry !== 'object') return [];

        const ids: string[] = [];
        if ('publicId' in entry && isZellmPublicId(entry.publicId)) {
            ids.push(entry.publicId);
        }
        if ('url' in entry) {
            const publicId = getPublicIdFromUrl(entry.url);
            if (publicId) ids.push(publicId);
        }
        return ids;
    });
}

export async function POST(request: Request) {
    try {
        if (!(await isAdminRequest())) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const body = await request.json().catch(() => null);
        const productId = body?.productId;
        if (typeof productId !== 'string' || !productIdPattern.test(productId)) {
            return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
        }

        const db = getAdminFirestore();
        const productRef = db.collection('products').doc(productId);
        const cleanupRef = db.collection('_productMediaCleanup').doc(productId);
        const prefix = `zellm/products/${productId}/`;
        const belongsToProduct = (id: unknown): id is string =>
            isZellmPublicId(id) && id.startsWith(prefix);

        const publicIds = await db.runTransaction(async (transaction) => {
            const [product, cleanup] = await transaction.getAll(productRef, cleanupRef);
            const pending = cleanup.get('publicIds');
            const savedIds = Array.isArray(pending) ? pending.filter(belongsToProduct) : [];
            const currentIds = getMediaPublicIds(product.get('media')).filter(belongsToProduct);
            const ids = [...new Set([...savedIds, ...currentIds])];

            if (ids.length > 0) {
                transaction.set(cleanupRef, { publicIds: ids });
            }
            if (product.exists) {
                transaction.delete(productRef);
            }

            return ids;
        });

        if (publicIds.length === 0) {
            return NextResponse.json({ ok: true, preservedImages: 0 });
        }

        try {
            if (
                !process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
                !process.env.CLOUDINARY_API_KEY ||
                !process.env.CLOUDINARY_API_SECRET
            ) {
                throw new Error('Cloudinary is not configured');
            }

            // Read only order items. Customer names, addresses, and phone numbers are excluded.
            const orders = await db.collection('orders').select('items').get();
            const protectedIds = new Set<string>();
            const candidates = new Set(publicIds);

            for (const order of orders.docs) {
                const items = order.get('items');
                if (!Array.isArray(items)) continue;

                for (const item of items) {
                    const ids = getMediaPublicIds(item?.media);
                    const colorImageId = getPublicIdFromUrl(item?.selectedColor?.image);
                    if (colorImageId) ids.push(colorImageId);

                    for (const id of ids) {
                        if (candidates.has(id)) protectedIds.add(id);
                    }
                }
            }

            for (const id of publicIds) {
                if (protectedIds.has(id)) continue;

                const result = await cloudinary.uploader.destroy(id, {
                    invalidate: true,
                    resource_type: 'image',
                });
                if (result.result !== 'ok' && result.result !== 'not found') {
                    throw new Error(`Cloudinary returned ${result.result} for ${id}`);
                }
            }

            await cleanupRef.delete();
            return NextResponse.json({ ok: true, preservedImages: protectedIds.size });
        } catch (error) {
            console.error('Product deleted with pending media cleanup', productId, error);
            return NextResponse.json(
                {
                    error: 'Product removed from the store. Cloudinary cleanup is pending.',
                    cleanupPending: true,
                },
                { status: 502 },
            );
        }
    } catch (error) {
        console.error('Product deletion failed', error);
        return NextResponse.json({ error: 'Product deletion failed' }, { status: 500 });
    }
}
