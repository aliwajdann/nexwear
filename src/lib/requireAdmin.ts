import { currentUser } from '@clerk/nextjs/server';
import { adminEmails } from '@/lib/adminEmails';

export async function isAdminRequest(): Promise<boolean> {
    const user = await currentUser();
    const email = user?.primaryEmailAddress;

    if (!email || email.verification?.status !== 'verified') {
        return false;
    }

    return adminEmails.some(
        (allowedEmail) =>
            allowedEmail.toLowerCase() === email.emailAddress.toLowerCase(),
    );
}