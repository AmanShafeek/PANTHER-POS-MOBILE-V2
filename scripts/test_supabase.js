const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://usiddzxypndwdermgedi.supabase.co';
const supabaseKey = 'sb_publishable_6a8OJhfqUKLDmjMel1SVIA_QpM_1vCC';

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
    try {
        const { data: products, error: pError } = await supabase.from('products').select('*').limit(1);
        console.log('PRODUCTS SCHEMA:', products && products.length > 0 ? Object.keys(products[0]) : 'Empty Table');
        if (products && products.length > 0) console.log('Product Sample:', products[0]);
        if (pError) console.error('Products Error:', pError);

        const { data: customers, error: cError } = await supabase.from('customers').select('*').limit(1);
        console.log('CUSTOMERS SCHEMA:', customers && customers.length > 0 ? Object.keys(customers[0]) : 'Empty Table');
        if (customers && customers.length > 0) console.log('Customer Sample:', customers[0]);
        if (cError) console.error('Customers Error:', cError);

        const { data: bills, error: bError } = await supabase.from('bills').select('*').limit(1);
        console.log('BILLS SCHEMA:', bills && bills.length > 0 ? Object.keys(bills[0]) : 'Empty Table');
        if (bills && bills.length > 0) console.log('Bill Sample:', bills[0]);
        if (bError) console.error('Bills Error:', bError);

    } catch (err) {
        console.error('Unexpected Error:', err);
    }
}

check();
