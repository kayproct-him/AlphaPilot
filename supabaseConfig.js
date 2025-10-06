// supabaseConfig.js - SECURE VERSION with environment variables
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';

// Use environment variables instead of hardcoded values
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

// Validate environment variables exist
if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('❌ Missing Supabase environment variables!');
  console.error('Make sure .env.local exists in your project root with:');
  console.error('EXPO_PUBLIC_SUPABASE_URL=https://ndjevzcswrzdxvnhhrtq.supabase.co');
  console.error('EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here');
  throw new Error('Supabase configuration missing - check .env.local file');
}

// Custom storage adapter for Expo
const ExpoSecureStoreAdapter = {
  getItem: async (key) => {
    return await SecureStore.getItemAsync(key);
  },
  setItem: async (key, value) => {
    await SecureStore.setItemAsync(key, value);
  },
  removeItem: async (key) => {
    await SecureStore.deleteItemAsync(key);
  },
};

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Log successful initialization (without exposing keys)
console.log('✅ Supabase client initialized');
console.log('   URL:', SUPABASE_URL);
console.log('   Key:', SUPABASE_ANON_KEY ? '***' + SUPABASE_ANON_KEY.slice(-8) : 'MISSING');