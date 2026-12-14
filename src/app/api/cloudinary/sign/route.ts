import { NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import cloudinary from '@/lib/cloudinary';
import { isAdminRequest } from '@/lib/requireAdmin';

export async function POST(request: Request) {
    if (!(await isAdminRequest())) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
        return NextResponse.json({ error: 'Cloudinary is not configured' }, { status: 500 });
    }

    let productId = '';
    let scope = 'products';
    try {
        const body = await request.json();
        productId = String(body?.productId || '');
        if (body?.scope === 'collections') scope = 'collections';
    } catch {
        return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    // Firestore auto IDs are plain letters/numbers; reject anything else
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(productId)) {
        return NextResponse.json({ error: 'Invalid productId' }, { status: 400 });
    }

    const timestamp = Math.round(Date.now() / 1000);
    const assetFolder = `zellm/${scope}/${productId}`;
    const publicId = `${assetFolder}/${randomBytes(6).toString('hex')}`;

    const signature = cloudinary.utils.api_sign_request(
        { timestamp, public_id: publicId, asset_folder: assetFolder },
        apiSecret
    );

    return NextResponse.json({
        cloudName,
        apiKey,
        timestamp,
        signature,
        publicId,
        assetFolder,
    });
}