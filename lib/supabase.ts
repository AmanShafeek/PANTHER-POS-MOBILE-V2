import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://usiddzxypndwdermgedi.supabase.co';
const supabaseKey = 'sb_publishable_6a8OJhfqUKLDmjMel1SVIA_QpM_1vCC';

export const supabase = createClient(supabaseUrl, supabaseKey);
