import { createClient } from '@supabase/supabase-js';

// The publishable key is meant for browsers; row-level security protects the data.
export const supabase = createClient(
  'https://zqnpwzfglyqyyrhmbjsn.supabase.co',
  'sb_publishable_kOyQm9RDKmh1eO6DYOU2kQ_Xx5IiMW0'
);
