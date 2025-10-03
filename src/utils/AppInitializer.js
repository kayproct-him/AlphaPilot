// src/utils/AppInitializer.js
import NetInfo from '@react-native-community/netinfo';
import  authService  from '../services/AuthService';
import { loadUserPreferences, loadUserProfile } from './StorageUtils';

const NETWORK_TIMEOUT = 3000;

export const initializeApp = async () => {
  const startTime = Date.now();
  
  const results = {
    auth: { session: null, user: null, role: null },
    preferences: {},
    profile: null,
    networkState: {
      isOnline: false,
      isInternetReachable: false,
      connectionType: 'unknown',
      connectionQuality: 'none',
    },
    initTime: 0,
    error: null,
  };

  try {
    // Network check
    try {
      const netInfo = await Promise.race([
        NetInfo.fetch(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), NETWORK_TIMEOUT)),
      ]);
      
      results.networkState = {
        isOnline: netInfo.isConnected ?? false,
        isInternetReachable: netInfo.isInternetReachable ?? false,
        connectionType: netInfo.type || 'unknown',
        connectionQuality: determineConnectionQuality(netInfo),
      };
    } catch (e) {
      console.warn('Network check failed:', e.message);
    }

    // Load local data
    const [prefs, profile] = await Promise.allSettled([
      loadUserPreferences(),
      loadUserProfile(),
    ]);

    results.preferences = prefs.status === 'fulfilled' ? prefs.value : {};
    results.profile = profile.status === 'fulfilled' ? profile.value : null;

    // Auth initialization - JWT only, no DB queries
    const authResult = await authService.initialize();
    results.auth = authResult;

    results.initTime = Date.now() - startTime;
    console.log(`App initialized in ${results.initTime}ms`);
    console.log('Auth:', {
      hasSession: !!results.auth.session,
      role: results.auth.role,
    });
    
    return results;
  } catch (error) {
    console.error('Init error:', error);
    results.error = error;
    results.initTime = Date.now() - startTime;
    results.auth = { session: null, user: null, role: null }; // Ensure shape
    return results;
  }
};

const determineConnectionQuality = (netInfo) => {
  if (!netInfo.isConnected) return 'none';
  if (!netInfo.isInternetReachable) return 'poor';
  if (['wifi', 'ethernet'].includes(netInfo.type)) return 'excellent';
  if (netInfo.type === 'cellular') {
    const gen = netInfo.details?.cellularGeneration;
    if (gen === '5g') return 'excellent';
    if (gen === '4g') return 'good';
    return 'fair';
  }
  return 'fair';
};