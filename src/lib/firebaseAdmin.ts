import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

export function getAdminFirestore() {
    const appName = 'zellm-admin';
    const existingApp = getApps().find((app) => app.name === appName);
    if (existingApp) return getFirestore(existingApp);

    if (process.env.FIRESTORE_EMULATOR_HOST) {
        return getFirestore(initializeApp({ projectId: 'demo-zellm' }, appName));
    }

    const credentials = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;
    if (!credentials) {
        throw new Error('FIREBASE_SERVICE_ACCOUNT_BASE64 is missing');
    }

    const { project_id, client_email, private_key } = JSON.parse(
        Buffer.from(credentials, 'base64').toString('utf8'),
    );
    const app = initializeApp(
        {
            credential: cert({
                projectId: project_id,
                clientEmail: client_email,
                privateKey: private_key,
            }),
        },
        appName,
    );

    return getFirestore(app);
}
