// src/utils/SupabaseClient.js
import { supabase } from '../../supabaseConfig';
import { Alert } from 'react-native';
import NetInfo from '@react-native-community/netinfo';

/**
 * Network-aware Supabase wrapper with enhanced error handling
 */

// Simple in-memory cache for last known auth state
let cachedAuthState = {
  user: null,
  session: null,
  lastChecked: null,
};

// Timeout duration for network requests (10 seconds)
const REQUEST_TIMEOUT = 10000;

/**
 * Creates a promise that rejects after a timeout
 */
const createTimeout = (ms) => {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error('Request timeout')), ms);
  });
};

/**
 * Check if device has network connectivity
 */
const checkNetworkConnectivity = async () => {
  try {
    const netInfo = await NetInfo.fetch();
    return {
      isConnected: netInfo.isConnected ?? false,
      isInternetReachable: netInfo.isInternetReachable ?? true, // Assume true if unknown
    };
  } catch (error) {
    console.warn('Network check failed:', error);
    return { isConnected: false, isInternetReachable: false };
  }
};

/**
 * Wrapper for Supabase auth getSession with timeout and caching
 */
export const getSessionSafe = async () => {
  try {
    const sessionPromise = supabase.auth.getSession();
    const result = await Promise.race([
      sessionPromise,
      createTimeout(REQUEST_TIMEOUT),
    ]);
    
    // Cache the result
    if (result.data?.session) {
      cachedAuthState = {
        user: result.data.session.user,
        session: result.data.session,
        lastChecked: Date.now(),
      };
    }
    
    return result;
  } catch (error) {
    console.warn('getSession failed, using cached state:', error.message);
    
    // Return cached state if available and recent (within 5 minutes)
    const isCacheRecent = cachedAuthState.lastChecked && 
      (Date.now() - cachedAuthState.lastChecked) < 5 * 60 * 1000;
    
    if (isCacheRecent && cachedAuthState.session) {
      return {
        data: { session: cachedAuthState.session },
        error: null,
      };
    }
    
    return {
      data: { session: null },
      error: error,
    };
  }
};

/**
 * Wrapper for Supabase queries with timeout and error handling
 */
export const querySafe = async (queryFn, options = {}) => {
  const {
    timeout = REQUEST_TIMEOUT,
    showError = true,
    fallbackData = null,
  } = options;

  try {
    const result = await Promise.race([
      queryFn(),
      createTimeout(timeout),
    ]);
    
    return result;
  } catch (error) {
    console.warn('Query failed:', error.message);
    
    if (showError) {
      if (error.message === 'Request timeout') {
        Alert.alert(
          'Connection Timeout',
          'The request is taking too long. Please check your connection and try again.',
          [{ text: 'OK' }]
        );
      } else if (error.message.includes('Failed to fetch') || 
                 error.message.includes('Network request failed')) {
        Alert.alert(
          'No Connection',
          'Unable to reach the server. Please check your internet connection.',
          [{ text: 'OK' }]
        );
      }
    }
    
    return {
      data: fallbackData,
      error: error,
    };
  }
};

/**
 * Wrapper for Supabase mutations with retry logic and network check
 */
export const mutateSafe = async (mutateFn, options = {}) => {
  const {
    maxRetries = 2,
    retryDelay = 1000,
    showError = true,
    requiresNetwork = true,
  } = options;

  // Check network connectivity first if required
  if (requiresNetwork) {
    const { isConnected, isInternetReachable } = await checkNetworkConnectivity();
    
    if (!isConnected || !isInternetReachable) {
      if (showError) {
        Alert.alert(
          'No Connection',
          'This action requires an internet connection. Please check your connection and try again.',
          [{ text: 'OK' }]
        );
      }
      return { 
        data: null, 
        error: new Error('No network connection') 
      };
    }
  }

  let lastError = null;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await Promise.race([
        mutateFn(),
        createTimeout(REQUEST_TIMEOUT),
      ]);
      
      if (!result.error) {
        return result;
      }
      
      lastError = result.error;
      
      // Don't retry if it's an auth error or validation error
      if (result.error.code === 'PGRST301' || // Auth error
          result.error.code === 'PGRST116' || // Row level security
          result.error.message?.includes('violates') || // DB constraint
          result.error.message?.includes('duplicate')) { // Duplicate key
        break;
      }
      
      // Wait before retry
      if (attempt < maxRetries) {
        console.log(`Retry attempt ${attempt + 1}/${maxRetries}...`);
        await new Promise(resolve => setTimeout(resolve, retryDelay * (attempt + 1)));
      }
    } catch (error) {
      lastError = error;
      
      // Don't retry on timeout for auth operations
      if (error.message === 'Request timeout' && mutateFn.toString().includes('auth')) {
        break;
      }
      
      // Wait before retry
      if (attempt < maxRetries) {
        console.log(`Retry attempt ${attempt + 1}/${maxRetries} after error...`);
        await new Promise(resolve => setTimeout(resolve, retryDelay * (attempt + 1)));
      }
    }
  }
  
  // All retries failed
  if (showError && lastError) {
    const errorMessage = lastError.message || 'Unknown error occurred';
    
    Alert.alert(
      'Operation Failed',
      `Unable to complete the operation: ${errorMessage}. Please try again later.`,
      [{ text: 'OK' }]
    );
  }
  
  return {
    data: null,
    error: lastError,
  };
};

/**
 * Get cached auth state (useful for offline scenarios)
 */
export const getCachedAuthState = () => cachedAuthState;

/**
 * Clear cached auth state (call on sign out)
 */
export const clearCachedAuthState = () => {
  cachedAuthState = {
    user: null,
    session: null,
    lastChecked: null,
  };
};

/**
 * Check if session is expired
 */
export const isSessionExpired = () => {
  if (!cachedAuthState.session) return true;
  
  const expiresAt = cachedAuthState.session.expires_at;
  if (!expiresAt) return false;
  
  return Date.now() / 1000 > expiresAt;
};

/**
 * Refresh session if expired
 */
export const refreshSessionIfNeeded = async () => {
  if (!isSessionExpired()) {
    return { data: cachedAuthState.session, error: null };
  }
  
  try {
    const { data, error } = await supabase.auth.refreshSession();
    
    if (!error && data?.session) {
      cachedAuthState = {
        user: data.session.user,
        session: data.session,
        lastChecked: Date.now(),
      };
    }
    
    return { data, error };
  } catch (error) {
    console.error('Session refresh failed:', error);
    return { data: null, error };
  }
};

export default {
  getSessionSafe,
  querySafe,
  mutateSafe,
  getCachedAuthState,
  clearCachedAuthState,
  isSessionExpired,
  refreshSessionIfNeeded,
};