import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, User } from 'firebase/auth';
import { doc, getDocFromServer, initializeFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = initializeFirestore(
  app,
  { experimentalAutoDetectLongPolling: true },
  firebaseConfig.firestoreDatabaseId
);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('email');
googleProvider.addScope('profile');
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

export function isOfflineFirestoreError(error: unknown): boolean {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const msg = error instanceof Error ? error.message : String(error);
  return (
    code === 'unavailable' ||
    msg.includes('client is offline') ||
    msg.includes('Could not reach Cloud Firestore backend')
  );
}

export const BOOTSTRAP_ADMIN_EMAIL = 'ashfarooki0@gmail.com';
export const BOOTSTRAP_ADMIN_EMAILS = [
  'ashfarooki0@gmail.com',
  'rafik02081994@gmail.com',
] as const;

export function isBootstrapAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return (BOOTSTRAP_ADMIN_EMAILS as readonly string[]).includes(email.trim().toLowerCase());
}

export function getResolvedUserEmail(user: User | null): string | null {
  if (!user) return null;
  if (user.email && user.email.trim()) {
    return user.email.trim().toLowerCase();
  }
  const googleProfile = user.providerData?.find(
    (provider) => provider.providerId === 'google.com' && provider.email
  );
  if (googleProfile?.email) {
    return googleProfile.email.trim().toLowerCase();
  }
  const anyProfile = user.providerData?.find((provider) => provider.email);
  return anyProfile?.email ? anyProfile.email.trim().toLowerCase() : null;
}

export async function getResolvedUserEmailAsync(user: User | null): Promise<{
  email: string | null;
  verified: boolean;
}> {
  if (!user) return { email: null, verified: false };
  let email = getResolvedUserEmail(user);
  let verified = Boolean(user.emailVerified);

  try {
    const tokenResult = await user.getIdTokenResult();
    const claims = tokenResult.claims as {
      email?: unknown;
      email_verified?: unknown;
      firebase?: {
        sign_in_provider?: unknown;
        identities?: { email?: unknown };
      };
    };

    if (!email && typeof claims.email === 'string' && claims.email.trim()) {
      email = claims.email.trim().toLowerCase();
    }

    const identityEmails = claims.firebase?.identities?.email;
    if (!email && Array.isArray(identityEmails) && typeof identityEmails[0] === 'string') {
      email = identityEmails[0].trim().toLowerCase();
    }

    if (
      claims.email_verified === true ||
      claims.firebase?.sign_in_provider === 'google.com' ||
      user.providerData?.some((provider) => provider.providerId === 'google.com')
    ) {
      verified = true;
    }
  } catch {
    if (user.providerData?.some((provider) => provider.providerId === 'google.com')) {
      verified = true;
    }
  }

  return { email, verified };
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();
