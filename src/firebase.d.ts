import type { FirebaseApp } from 'firebase/app';
import type { Auth, GoogleAuthProvider, NextOrObserver, Unsubscribe, User, UserCredential } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';

export declare const app: FirebaseApp;
export declare const db: Firestore;
export declare const auth: Auth;
export declare const googleProvider: GoogleAuthProvider;

export declare const OperationType: {
  readonly CREATE: 'create';
  readonly UPDATE: 'update';
  readonly DELETE: 'delete';
  readonly LIST: 'list';
  readonly GET: 'get';
  readonly WRITE: 'write';
};

export type OperationTypeValue = (typeof OperationType)[keyof typeof OperationType];

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationTypeValue;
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

export declare function handleFirestoreError(
  error: unknown,
  operationType: OperationTypeValue,
  path: string | null
): never;

export declare function testConnection(): Promise<void>;
export declare function signInWithGoogle(): Promise<UserCredential>;
export declare function authenticateWithUsernameAndSecret(
  username: string,
  secretHash: string,
  displayName?: string,
  isRegistration?: boolean
): Promise<User | null>;
export declare function signOutUser(): Promise<void>;
export declare function onAuthStateChanged(
  auth: Auth,
  nextOrObserver: NextOrObserver<User>
): Unsubscribe;

export declare const firebaseConfig: {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId: string;
  storageBucket: string;
  messagingSenderId: string;
  measurementId: string;
  oAuthClientId: string;
  recaptchaSiteKey: string;
};
