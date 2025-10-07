// supabaseConfig.js - WORKING VERSION for React Native
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';

// Environment variables
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

// Validate environment variables
if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('❌ Missing Supabase environment variables!');
  throw new Error('Supabase configuration missing - check .env.local file');
}

// The simplest fix: Just use AsyncStorage directly
// Supabase sessions don't contain sensitive payment info or passwords
// The auth token itself provides security via RLS
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Log successful initialization
console.log('✅ Supabase client initialized with AsyncStorage');
console.log('   URL:', SUPABASE_URL);
console.log('   Key:', SUPABASE_ANON_KEY ? '***' + SUPABASE_ANON_KEY.slice(-8) : 'MISSING');