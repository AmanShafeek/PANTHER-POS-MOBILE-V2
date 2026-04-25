import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
    getFirestore,
    Firestore,
    collection,
    getDocs,
    query,
    orderBy,
    limit,
    addDoc,
    Timestamp,
    initializeFirestore,
    persistentLocalCache,
} from 'firebase/firestore';

// ─── Firebase project config ──────────────────────────────────────────────────
// These keys are safe to embed in the client bundle; security is enforced
// through Firestore Security Rules (read-only for mobile, write only pending_sync).
const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyD1jNa8-vvAI6diDwuA-JAdpaNv-z0Pjjo',
    authDomain: 'panther-4d4e0.firebaseapp.com',
    projectId: 'panther-4d4e0',
    storageBucket: 'panther-4d4e0.firebasestorage.app',
    messagingSenderId: '329466872936',
    appId: '1:329466872936:web:4abd1da9c93d05994c27dd',
    measurementId: 'G-SN4T53QH7K',
};

// ─── Singleton initialisation ─────────────────────────────────────────────────
let app: FirebaseApp;
let db: Firestore;

function init(): { app: FirebaseApp; db: Firestore } {
    if (getApps().length === 0) {
        app = initializeApp(FIREBASE_CONFIG);
    } else {
        app = getApp();
    }
    // Enable persistent cache for faster loads and offline support
    db = initializeFirestore(app, {
        localCache: persistentLocalCache({})
    });
    return { app, db };
}

// ─── Public API ───────────────────────────────────────────────────────────────
export const FirebaseService = {
    /**
     * Returns the Firestore instance, initialising Firebase on first call.
     */
    getFirestore(): Firestore {
        if (!db) init();
        return db;
    },

    isConfigured(): boolean {
        return getApps().length > 0;
    },
};

// ─── Typed collection helpers (used by screens) ───────────────────────────────

export interface FSProduct {
    id: string;
    name: string;
    price: number;
    mrp: number;
    unit: string;
    category: string;
    stock: number;
    gst: number;
    sku: string;
    barcode?: string;
}

export interface FSCustomer {
    id: string;
    name: string;
    phone?: string;
    email?: string;
    address?: string;
    balance?: number;
    totalPurchases?: number;
}

export interface FSBillItem {
    name: string;
    qty: number;
    price: number;
    total: number;
}

export interface FSBill {
    id: string;
    billNo: string;
    date: string;
    time: string;
    customerName: string;
    customerPhone: string;
    items: FSBillItem[];
    subtotal: number;
    gst: number;
    discount: number;
    total: number;
    paymentMode: 'Cash' | 'UPI' | 'Card' | 'Credit';
    status: 'Paid' | 'Pending' | 'Cancelled';
    createdAt?: Timestamp;
}

export interface FSCompanySettings {
    name?: string;
    address?: string;
    phone?: string;
    gstin?: string;
    logo?: string;
}

/** Fetch up to `n` products ordered by name. */
export async function fetchProducts(n = 500): Promise<FSProduct[]> {
    const db = FirebaseService.getFirestore();
    const snap = await getDocs(
        query(collection(db, 'products'), orderBy('name'), limit(n))
    );
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as FSProduct));
}

/** Fetch up to `n` customers ordered by name. */
export async function fetchCustomers(n = 500): Promise<FSCustomer[]> {
    const db = FirebaseService.getFirestore();
    const snap = await getDocs(
        query(collection(db, 'customers'), orderBy('name'), limit(n))
    );
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as FSCustomer));
}

/** Fetch the last `n` bills ordered newest-first. */
export async function fetchBills(n = 200): Promise<FSBill[]> {
    const db = FirebaseService.getFirestore();
    const snap = await getDocs(
        query(collection(db, 'bills'), orderBy('createdAt', 'desc'), limit(n))
    );
    return snap.docs.map(d => {
        const data = d.data();
        return {
            id: d.id,
            billNo: data.billNo ?? d.id,
            date: data.date ?? '',
            time: data.time ?? '',
            customerName: data.customerName ?? '',
            customerPhone: data.customerPhone ?? '',
            items: data.items ?? [],
            subtotal: data.subtotal ?? 0,
            gst: data.gst ?? 0,
            discount: data.discount ?? 0,
            total: data.total ?? 0,
            paymentMode: data.paymentMode ?? 'Cash',
            status: data.status ?? 'Paid',
            createdAt: data.createdAt,
        } as FSBill;
    });
}

/** Push an offline-created bill into `pending_sync` for the desktop to process. */
export async function pushPendingBill(bill: Omit<FSBill, 'id'>): Promise<string> {
    const db = FirebaseService.getFirestore();
    const ref = await addDoc(collection(db, 'pending_sync'), {
        ...bill,
        uploadedAt: Timestamp.now(),
    });
    return ref.id;
}

/** Fetch company settings (doc id = "1"). */
export async function fetchCompanySettings(): Promise<FSCompanySettings | null> {
    const db = FirebaseService.getFirestore();
    const { getDoc, doc } = await import('firebase/firestore');
    const snap = await getDoc(doc(db, 'company_settings', '1'));
    if (!snap.exists()) return null;
    return snap.data() as FSCompanySettings;
}
