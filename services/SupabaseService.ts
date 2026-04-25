import { supabase } from '@/lib/supabase';

// Use crypto.randomUUID available in Hermes/modern React Native runtimes
function generateId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    // Fallback for older RN versions
    return `${Date.now()}-${Math.random().toString(36).substring(2)}`;
  }
}

export interface Product {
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

export interface Customer {
    id: string;
    name: string;
    phone?: string;
    email?: string;
    address?: string;
    balance?: number;
    totalPurchases?: number;
}

export interface BillItem {
    name: string;
    qty: number;
    price: number;
    total: number;
}

export interface Bill {
    id: string;
    billNo: string;
    date: string;
    time: string;
    customerName: string;
    customerPhone: string;
    items: BillItem[];
    subtotal: number;
    gst: number;
    discount: number;
    total: number;
    paymentMode: 'Cash' | 'UPI' | 'Card' | 'Credit';
    status: 'Paid' | 'Pending' | 'Cancelled';
    createdAt?: string;
}

export const SupabaseService = {
    /** Fetch up to `n` products ordered by stock or name. */
    async fetchProducts(n = 500): Promise<Product[]> {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .order('name')
            .limit(n);

        if (error) {
            console.error('Supabase fetchProducts Error:', error);
            throw error;
        }

        return (data || []).map(item => ({
            id: item.id?.toString() || '',
            name: item.name || '',
            price: Number(item.sell_price || item.price || 0), // Use sell_price from user snippet fallback
            mrp: Number(item.mrp || item.sell_price || 0),
            unit: item.unit || 'pcs',
            category: item.category || 'General',
            stock: Number(item.stock || 0),
            gst: Number(item.gst || 0),
            sku: item.sku || '',
            barcode: item.barcode || '',
        }));
    },

    /** Fetch up to `n` customers ordered by name. */
    async fetchCustomers(n = 500): Promise<Customer[]> {
        const { data, error } = await supabase
            .from('customers')
            .select('*')
            .order('name')
            .limit(n);

        if (error) {
            console.error('Supabase fetchCustomers Error:', error);
            throw error;
        }

        return (data || []).map(item => ({
            id: item.id?.toString() || '',
            name: item.name || '',
            phone: item.phone || '',
            email: item.email || '',
            address: item.address || '',
            balance: Number(item.balance || 0),
            totalPurchases: Number(item.total_purchases || item.totalPurchases || 0),
        }));
    },

    /** Fetch the last `n` bills ordered newest-first. */
    async fetchBills(n = 200): Promise<Bill[]> {
        const { data, error } = await supabase
            .from('bills')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(n);

        if (error) {
            console.error('Supabase fetchBills Error:', error);
            throw error;
        }

        return (data || []).map(item => ({
            id: item.id?.toString() || '',
            billNo: item.bill_no || item.billNo || item.id?.toString() || '',
            date: item.date || '',
            time: item.time || '',
            customerName: item.customer_name || item.customerName || '',
            customerPhone: item.customer_phone || item.customerPhone || '',
            items: item.items || [],
            subtotal: Number(item.subtotal || 0),
            gst: Number(item.gst || 0),
            discount: Number(item.discount || 0),
            total: Number(item.total || 0),
            paymentMode: item.payment_mode || item.paymentMode || 'Cash',
            status: item.status || 'Paid',
            createdAt: item.created_at || '',
        }));
    },

    /** Push a bill into `bills` table. */
    async pushBill(bill: Omit<Bill, 'id'>): Promise<string> {
        const { data, error } = await supabase
            .from('bills')
            .insert([{
                bill_no: bill.billNo,
                date: bill.date,
                time: bill.time,
                customer_name: bill.customerName,
                customer_phone: bill.customerPhone,
                items: bill.items,
                subtotal: bill.subtotal,
                gst: bill.gst,
                discount: bill.discount,
                total: bill.total,
                payment_mode: bill.paymentMode,
                status: bill.status,
            }])
            .select('id')
            .single();

        if (error) {
            console.error('Supabase pushBill Error:', error);
            throw error;
        }

        return data?.id?.toString() || '';
    },

    /** Upsert a full bill with its items (insert or update by id). Returns the bill id. */
    async upsertBill(bill: {
        id?: string;
        billNo: string;
        date: string;
        time: string;
        customerName: string;
        customerPhone: string;
        items: BillItem[];
        subtotal: number;
        gst: number;
        discount: number;
        total: number;
        paymentMode: 'Cash' | 'UPI' | 'Card' | 'Credit';
        status: 'Paid' | 'Pending' | 'Cancelled';
    }): Promise<string> {
        const billId = bill.id || generateId();
        const now = new Date().toISOString();

        const { error } = await supabase
            .from('bills')
            .upsert([{
                id: billId,
                bill_no: bill.billNo,
                date: bill.date,
                time: bill.time,
                customer_name: bill.customerName,
                customer_phone: bill.customerPhone,
                items: bill.items,
                subtotal: bill.subtotal,
                gst: bill.gst,
                discount: bill.discount,
                total: bill.total,
                payment_mode: bill.paymentMode,
                status: bill.status,
                created_at: now,
            }], { onConflict: 'id' });

        if (error) {
            console.error('Supabase upsertBill Error:', error);
            throw error;
        }

        return billId;
    },

    /** Upsert a customer (insert or update by id). */
    async upsertCustomer(customer: {
        id?: string;
        name: string;
        phone?: string;
        email?: string;
        address?: string;
        balance?: number;
    }): Promise<string> {
        const customerId = customer.id || generateId();

        const { error } = await supabase
            .from('customers')
            .upsert([{
                id: customerId,
                name: customer.name,
                phone: customer.phone || null,
                email: customer.email || null,
                address: customer.address || null,
                balance: customer.balance ?? 0,
            }], { onConflict: 'id' });

        if (error) {
            console.error('Supabase upsertCustomer Error:', error);
            throw error;
        }

        return customerId;
    },

    /** Upsert a product (insert or update by id). */
    async upsertProduct(product: {
        id?: string;
        name: string;
        price: number;
        mrp?: number;
        unit?: string;
        category?: string;
        stock?: number;
        gst?: number;
        sku?: string;
        barcode?: string;
    }): Promise<string> {
        const productId = product.id || generateId();

        const { error } = await supabase
            .from('products')
            .upsert([{
                id: productId,
                name: product.name,
                sell_price: product.price,
                mrp: product.mrp ?? product.price,
                unit: product.unit || 'pcs',
                category: product.category || 'General',
                stock: product.stock ?? 0,
                gst: product.gst ?? 0,
                sku: product.sku || `SKU-${productId.substring(0, 6).toUpperCase()}`,
                barcode: product.barcode || null,
            }], { onConflict: 'id' });

        if (error) {
            console.error('Supabase upsertProduct Error:', error);
            throw error;
        }

        return productId;
    },

    /** Adjust stock quantity for a product (increment or decrement). */
    async adjustStock(productId: string, adjustment: number, reason?: string): Promise<void> {
        // First fetch current stock
        const { data: current, error: fetchErr } = await supabase
            .from('products')
            .select('stock')
            .eq('id', productId)
            .single();

        if (fetchErr) {
            console.error('Supabase fetchStock Error:', fetchErr);
            throw fetchErr;
        }

        const newStock = Math.max(0, (Number(current?.stock) || 0) + adjustment);

        const { error } = await supabase
            .from('products')
            .update({ stock: newStock })
            .eq('id', productId);

        if (error) {
            console.error('Supabase adjustStock Error:', error);
            throw error;
        }
    },

    /** Fetch live sales stats for a given date range. */
    async fetchSalesStats(startDate?: string, endDate?: string): Promise<{
        totalSales: number;
        totalBills: number;
        totalGst: number;
        totalDiscount: number;
        paymentBreakdown: Record<string, number>;
    }> {
        let query = supabase.from('bills').select('*');

        if (startDate) {
            query = query.gte('date', startDate);
        }
        if (endDate) {
            query = query.lte('date', endDate);
        }

        const { data, error } = await query;

        if (error) {
            console.error('Supabase fetchSalesStats Error:', error);
            throw error;
        }

        const bills = data || [];
        const totalSales = bills.reduce((acc, b) => acc + Number(b.total || 0), 0);
        const totalBills = bills.length;
        const totalGst = bills.reduce((acc, b) => acc + Number(b.gst || 0), 0);
        const totalDiscount = bills.reduce((acc, b) => acc + Number(b.discount || 0), 0);

        const paymentBreakdown: Record<string, number> = {};
        bills.forEach(b => {
            const mode = b.payment_mode || b.paymentMode || 'Cash';
            paymentBreakdown[mode] = (paymentBreakdown[mode] || 0) + Number(b.total || 0);
        });

        return { totalSales, totalBills, totalGst, totalDiscount, paymentBreakdown };
    },

    /** Fetch top selling products from bills. */
    async fetchTopProducts(limit = 5): Promise<{ name: string; totalQty: number; totalRevenue: number }[]> {
        const { data, error } = await supabase
            .from('bills')
            .select('items')
            .order('created_at', { ascending: false })
            .limit(200);

        if (error) {
            console.error('Supabase fetchTopProducts Error:', error);
            throw error;
        }

        const productMap = new Map<string, { totalQty: number; totalRevenue: number }>();

        (data || []).forEach(bill => {
            const items = bill.items || [];
            items.forEach((item: any) => {
                const existing = productMap.get(item.name) || { totalQty: 0, totalRevenue: 0 };
                existing.totalQty += Number(item.qty || 0);
                existing.totalRevenue += Number(item.total || item.price * item.qty || 0);
                productMap.set(item.name, existing);
            });
        });

        return Array.from(productMap.entries())
            .map(([name, stats]) => ({ name, ...stats }))
            .sort((a, b) => b.totalRevenue - a.totalRevenue)
            .slice(0, limit);
    },

    /** Upsert a supplier. */
    async upsertSupplier(supplier: {
        id?: string;
        name: string;
        contact_person?: string;
        phone?: string;
        gstin?: string;
        balance?: number;
    }): Promise<string> {
        const supplierId = supplier.id || generateId();

        const { error } = await supabase
            .from('suppliers')
            .upsert([{
                id: supplierId,
                name: supplier.name,
                contact_person: supplier.contact_person || null,
                phone: supplier.phone || null,
                gstin: supplier.gstin || null,
                balance: supplier.balance ?? 0,
            }], { onConflict: 'id' });

        if (error) {
            console.error('Supabase upsertSupplier Error:', error);
            throw error;
        }

        return supplierId;
    },

    /** Fetch suppliers. */
    async fetchSuppliers(n = 100): Promise<{
        id: string;
        name: string;
        contactPerson: string;
        phone: string;
        gstin: string;
        balance: number;
    }[]> {
        const { data, error } = await supabase
            .from('suppliers')
            .select('*')
            .order('name')
            .limit(n);

        if (error) {
            // Table might not exist yet — return empty
            console.warn('Supabase fetchSuppliers:', error.message);
            return [];
        }

        return (data || []).map(item => ({
            id: item.id?.toString() || '',
            name: item.name || '',
            contactPerson: item.contact_person || '',
            phone: item.phone || '',
            gstin: item.gstin || '',
            balance: Number(item.balance || 0),
        }));
    },

    /** Fetch staff list. */
    async fetchStaff(n = 50): Promise<{
        id: string;
        name: string;
        role: string;
        phone: string;
    }[]> {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .order('name')
            .limit(n);

        if (error) {
            console.warn('Supabase fetchStaff:', error.message);
            return [];
        }

        return (data || []).map(item => ({
            id: item.id?.toString() || '',
            name: item.name || item.username || '',
            role: item.role || 'CASHIER',
            phone: item.phone || '',
        }));
    },

    /** Validate PIN login against users table. */
    async validatePin(pin: string): Promise<{
        id: string;
        username: string;
        name: string;
        role: string;
        companyId: string;
        phone: string;
    } | null> {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('pin', pin)
            .limit(1)
            .maybeSingle();

        if (error || !data) return null;

        return {
            id: data.id?.toString() || '',
            username: data.username || '',
            name: data.name || data.username || '',
            role: data.role || 'CASHIER',
            companyId: data.company_id || '',
            phone: data.phone || '',
        };
    },

    /** Validate password login against users table. */
    async validatePassword(username: string, password: string): Promise<{
        id: string;
        username: string;
        name: string;
        role: string;
        companyId: string;
        phone: string;
    } | null> {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('username', username)
            .eq('password', password)
            .limit(1)
            .maybeSingle();

        if (error || !data) return null;

        return {
            id: data.id?.toString() || '',
            username: data.username || '',
            name: data.name || data.username || '',
            role: data.role || 'ADMIN',
            companyId: data.company_id || '',
            phone: data.phone || '',
        };
    },
};
