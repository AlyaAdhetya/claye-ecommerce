import { createClient } from '@supabase/supabase-js';

export const DEFAULT_SUPABASE_URL = 'https://nzoqrzdpyhhzxuwmrcux.supabase.co';
export const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_PEcXSQpGOgPDTFEEVMkGOg_ILDKrVYU';

export const normalizeSupabaseUrl = (raw) => {
  if (!raw || typeof raw !== 'string') return DEFAULT_SUPABASE_URL;
  // Perbaiki otomatis typo domain umwrcux -> uwmrcux jika masih tersimpan di cache/env
  return raw.trim().replace('nzoqrzdpyhhzxumwrcux', 'nzoqrzdpyhhzxuwmrcux');
};

const getStoredVal = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const getSupabaseConfig = () => {
  const rawUrl = import.meta.env.VITE_SUPABASE_URL || getStoredVal('claye_supabase_url') || DEFAULT_SUPABASE_URL;
  const url = normalizeSupabaseUrl(rawUrl);
  const anonKey = (
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    getStoredVal('claye_supabase_anon_key') ||
    DEFAULT_SUPABASE_ANON_KEY
  ).trim();
  return { url, anonKey };
};

export const isSupabaseConfigured = () => {
  const { url, anonKey } = getSupabaseConfig();
  return Boolean(
    url &&
    anonKey &&
    url.startsWith('https://') &&
    !url.includes('your-project-ref') &&
    !anonKey.includes('your-anon-key') &&
    anonKey.length > 20
  );
};

let clientInstance = null;
let currentSignature = '';

export const getClient = () => {
  const { url, anonKey } = getSupabaseConfig();
  if (!isSupabaseConfigured()) return null;
  const sig = `${url}|${anonKey}`;
  if (!clientInstance || currentSignature !== sig) {
    clientInstance = createClient(url, anonKey);
    currentSignature = sig;
  }
  return clientInstance;
};

// Dynamic client proxy: otomatis selalu terhubung dan reaktif jika konfigurasi berubah
export const supabase = new Proxy({}, {
  get(target, prop) {
    const client = getClient();
    if (!client) return undefined;
    const val = client[prop];
    return typeof val === 'function' ? val.bind(client) : val;
  }
});
