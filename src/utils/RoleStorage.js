// src/utils/RoleStorage.js - ATOMIC ROLE PERSISTENCE
import AsyncStorage from '@react-native-async-storage/async-storage';

const ROLE_STORAGE_KEY = '@alpha_pilot_selected_role';
const ROLE_TIMESTAMP_KEY = '@alpha_pilot_role_timestamp';
const ROLE_TTL = 10 * 60 * 1000; // 10 minutes expiry for security

/**
 * Securely store user's role selection before OAuth flow
 * TTL prevents stale role data from affecting future sign-ins
 */
export const storeSelectedRole = async (role) => {
  try {
    if (!role || !['customer', 'driver'].includes(role)) {
      throw new Error(`Invalid role: ${role}`);
    }

    const timestamp = Date.now();
    
    await Promise.all([
      AsyncStorage.setItem(ROLE_STORAGE_KEY, role),
      AsyncStorage.setItem(ROLE_TIMESTAMP_KEY, timestamp.toString())
    ]);
    
    console.log(`✅ Stored selected role: ${role}`);
    return { success: true };
  } catch (error) {
    console.error('❌ Failed to store role:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Retrieve stored role selection
 * Returns null if expired or missing
 */
export const getStoredRole = async () => {
  try {
    const [role, timestampStr] = await Promise.all([
      AsyncStorage.getItem(ROLE_STORAGE_KEY),
      AsyncStorage.getItem(ROLE_TIMESTAMP_KEY)
    ]);

    if (!role || !timestampStr) {
      console.log('ℹ️ No stored role found');
      return null;
    }

    const timestamp = parseInt(timestampStr, 10);
    const age = Date.now() - timestamp;

    // Check if expired
    if (age > ROLE_TTL) {
      console.warn('⚠️ Stored role expired, clearing...');
      await clearStoredRole();
      return null;
    }

    console.log(`✅ Retrieved stored role: ${role} (age: ${Math.round(age / 1000)}s)`);
    return role;
  } catch (error) {
    console.error('❌ Failed to retrieve role:', error);
    return null;
  }
};

/**
 * Clear stored role after successful use
 */
export const clearStoredRole = async () => {
  try {
    await Promise.all([
      AsyncStorage.removeItem(ROLE_STORAGE_KEY),
      AsyncStorage.removeItem(ROLE_TIMESTAMP_KEY)
    ]);
    console.log('🗑️ Cleared stored role');
    return { success: true };
  } catch (error) {
    console.error('❌ Failed to clear role:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Validate role is one of the allowed values
 */
export const isValidRole = (role) => {
  return role === 'customer' || role === 'driver';
};

export default {
  storeSelectedRole,
  getStoredRole,
  clearStoredRole,
  isValidRole,
};