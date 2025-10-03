// src/utils/StorageUtils.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  // Persistent data
  USER_PROFILE: 'userProfile',
  SAVED_ADDRESSES: 'savedAddresses',
  BOOKING_HISTORY: 'bookingHistory',
  USER_PREFERENCES: 'userPreferences',
  // Draft forms
  BOOKING_DRAFT: 'bookingDraft',
  PROFILE_DRAFT: 'profileDraft',
  // Cache with expiry
  CACHED_DEALERSHIPS: 'cachedDealerships',
  CACHED_VEHICLES: 'cachedVehicles',
};

// Generic save/load with error handling
export const saveData = async (key, value) => {
  try {
    const jsonValue = JSON.stringify(value);
    await AsyncStorage.setItem(key, jsonValue);
    console.log(`✓ Saved ${key}`);
    return { success: true };
  } catch (error) {
    console.error(`✗ Error saving ${key}:`, error);
    return { success: false, error };
  }
};

export const loadData = async (key, defaultValue = null) => {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    if (jsonValue != null) {
      const parsed = JSON.parse(jsonValue);
      console.log(`✓ Loaded ${key}`);
      return parsed;
    }
    console.log(`ℹ No data found for ${key}, using default`);
    return defaultValue;
  } catch (error) {
    console.error(`✗ Error loading ${key}:`, error);
    return defaultValue;
  }
};

export const removeData = async (key) => {
  try {
    await AsyncStorage.removeItem(key);
    console.log(`✓ Removed ${key}`);
    return { success: true };
  } catch (error) {
    console.error(`✗ Error removing ${key}:`, error);
    return { success: false, error };
  }
};

// Save data with expiration time
export const saveDataWithExpiry = async (key, value, expiryMinutes = 60) => {
  try {
    const item = {
      value,
      expiry: Date.now() + (expiryMinutes * 60 * 1000),
      savedAt: Date.now(),
    };
    const jsonValue = JSON.stringify(item);
    await AsyncStorage.setItem(key, jsonValue);
    console.log(`✓ Saved ${key} with ${expiryMinutes}min expiry`);
    return { success: true };
  } catch (error) {
    console.error(`✗ Error saving ${key} with expiry:`, error);
    return { success: false, error };
  }
};

// Load data with expiration check
export const loadDataWithExpiry = async (key, defaultValue = null) => {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    if (!jsonValue) {
      console.log(`ℹ No cached data for ${key}`);
      return defaultValue;
    }
    
    const item = JSON.parse(jsonValue);
    
    // Check if expired
    if (Date.now() > item.expiry) {
      console.log(`⏰ Cached ${key} expired, removing...`);
      await AsyncStorage.removeItem(key);
      return defaultValue;
    }
    
    const ageMinutes = Math.round((Date.now() - item.savedAt) / 60000);
    console.log(`✓ Loaded cached ${key} (${ageMinutes}min old)`);
    return item.value;
  } catch (error) {
    console.error(`✗ Error loading ${key} with expiry:`, error);
    return defaultValue;
  }
};

// Check if cached data exists and is valid
export const isCacheValid = async (key) => {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    if (!jsonValue) return false;
    
    const item = JSON.parse(jsonValue);
    return Date.now() <= item.expiry;
  } catch (error) {
    console.error(`Error checking cache validity for ${key}:`, error);
    return false;
  }
};

// User Profile (persistent)
export const saveUserProfile = async (profile) => {
  return await saveData(STORAGE_KEYS.USER_PROFILE, profile);
};

export const loadUserProfile = async () => {
  return await loadData(STORAGE_KEYS.USER_PROFILE, null);
};

export const clearUserProfile = async () => {
  return await removeData(STORAGE_KEYS.USER_PROFILE);
};

// Saved Addresses (persistent)
export const saveSavedAddresses = async (addresses) => {
  return await saveData(STORAGE_KEYS.SAVED_ADDRESSES, addresses);
};

export const loadSavedAddresses = async () => {
  return await loadData(STORAGE_KEYS.SAVED_ADDRESSES, []);
};

export const addSavedAddress = async (address) => {
  const addresses = await loadSavedAddresses();
  const updatedAddresses = [...addresses, { ...address, id: Date.now() }];
  return await saveSavedAddresses(updatedAddresses);
};

export const removeSavedAddress = async (addressId) => {
  const addresses = await loadSavedAddresses();
  const updatedAddresses = addresses.filter(addr => addr.id !== addressId);
  return await saveSavedAddresses(updatedAddresses);
};

// Booking History (persistent)
export const saveBookingHistory = async (history) => {
  return await saveData(STORAGE_KEYS.BOOKING_HISTORY, history);
};

export const loadBookingHistory = async () => {
  return await loadData(STORAGE_KEYS.BOOKING_HISTORY, []);
};

export const addBookingToHistory = async (booking) => {
  const history = await loadBookingHistory();
  const updatedHistory = [{ ...booking, timestamp: Date.now() }, ...history];
  // Keep only last 50 bookings
  const trimmedHistory = updatedHistory.slice(0, 50);
  return await saveBookingHistory(trimmedHistory);
};

// User Preferences (persistent)
export const saveUserPreferences = async (preferences) => {
  return await saveData(STORAGE_KEYS.USER_PREFERENCES, preferences);
};

export const loadUserPreferences = async () => {
  const defaultPreferences = {
    notifications: true,
    theme: 'dark',
    language: 'en',
  };
  return await loadData(STORAGE_KEYS.USER_PREFERENCES, defaultPreferences);
};

export const updateUserPreference = async (key, value) => {
  const preferences = await loadUserPreferences();
  const updated = { ...preferences, [key]: value };
  return await saveUserPreferences(updated);
};

// Draft Forms (saved only on app background or manual save)
export const saveBookingDraft = async (draft) => {
  if (!draft || Object.keys(draft).length === 0) {
    console.log('ℹ Empty draft, not saving');
    return { success: true };
  }
  console.log('💾 Saving booking draft...');
  return await saveData(STORAGE_KEYS.BOOKING_DRAFT, draft);
};

export const loadBookingDraft = async () => {
  return await loadData(STORAGE_KEYS.BOOKING_DRAFT, null);
};

export const clearBookingDraft = async () => {
  console.log('🗑️ Clearing booking draft...');
  return await removeData(STORAGE_KEYS.BOOKING_DRAFT);
};

export const saveProfileDraft = async (draft) => {
  if (!draft || Object.keys(draft).length === 0) {
    console.log('ℹ Empty draft, not saving');
    return { success: true };
  }
  console.log('💾 Saving profile draft...');
  return await saveData(STORAGE_KEYS.PROFILE_DRAFT, draft);
};

export const loadProfileDraft = async () => {
  return await loadData(STORAGE_KEYS.PROFILE_DRAFT, null);
};

export const clearProfileDraft = async () => {
  console.log('🗑️ Clearing profile draft...');
  return await removeData(STORAGE_KEYS.PROFILE_DRAFT);
};

// Cached data with expiry
export const saveCachedDealerships = async (dealerships, expiryMinutes = 30) => {
  return await saveDataWithExpiry(STORAGE_KEYS.CACHED_DEALERSHIPS, dealerships, expiryMinutes);
};

export const loadCachedDealerships = async () => {
  return await loadDataWithExpiry(STORAGE_KEYS.CACHED_DEALERSHIPS, null);
};

export const saveCachedVehicles = async (vehicles, expiryMinutes = 30) => {
  return await saveDataWithExpiry(STORAGE_KEYS.CACHED_VEHICLES, vehicles, expiryMinutes);
};

export const loadCachedVehicles = async () => {
  return await loadDataWithExpiry(STORAGE_KEYS.CACHED_VEHICLES, null);
};

// Clear all cached data (call on sign out or when needed)
export const clearAllCache = async () => {
  console.log('🗑️ Clearing all cache...');
  try {
    await Promise.all([
      removeData(STORAGE_KEYS.CACHED_DEALERSHIPS),
      removeData(STORAGE_KEYS.CACHED_VEHICLES),
    ]);
    return { success: true };
  } catch (error) {
    console.error('Error clearing cache:', error);
    return { success: false, error };
  }
};

// Clear all drafts
export const clearAllDrafts = async () => {
  console.log('🗑️ Clearing all drafts...');
  try {
    await Promise.all([
      clearBookingDraft(),
      clearProfileDraft(),
    ]);
    return { success: true };
  } catch (error) {
    console.error('Error clearing drafts:', error);
    return { success: false, error };
  }
};

// Clear all user data (call on sign out)
export const clearAllUserData = async () => {
  console.log('🗑️ Clearing all user data...');
  try {
    await Promise.all([
      clearUserProfile(),
      removeData(STORAGE_KEYS.SAVED_ADDRESSES),
      removeData(STORAGE_KEYS.BOOKING_HISTORY),
      removeData(STORAGE_KEYS.USER_PREFERENCES),
      clearAllDrafts(),
      clearAllCache(),
    ]);
    console.log('✓ All user data cleared');
    return { success: true };
  } catch (error) {
    console.error('Error clearing all user data:', error);
    return { success: false, error };
  }
};

// Get storage info (for debugging)
export const getStorageInfo = async () => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const items = await AsyncStorage.multiGet(keys);
    
    const info = {
      totalKeys: keys.length,
      items: items.map(([key, value]) => ({
        key,
        size: value ? value.length : 0,
        hasValue: !!value,
      })),
    };
    
    console.log('Storage Info:', info);
    return info;
  } catch (error) {
    console.error('Error getting storage info:', error);
    return null;
  }
};

export { STORAGE_KEYS };

export default {
  saveData,
  loadData,
  removeData,
  saveDataWithExpiry,
  loadDataWithExpiry,
  isCacheValid,
  saveUserProfile,
  loadUserProfile,
  clearUserProfile,
  saveSavedAddresses,
  loadSavedAddresses,
  addSavedAddress,
  removeSavedAddress,
  saveBookingHistory,
  loadBookingHistory,
  addBookingToHistory,
  saveUserPreferences,
  loadUserPreferences,
  updateUserPreference,
  saveBookingDraft,
  loadBookingDraft,
  clearBookingDraft,
  saveProfileDraft,
  loadProfileDraft,
  clearProfileDraft,
  saveCachedDealerships,
  loadCachedDealerships,
  saveCachedVehicles,
  loadCachedVehicles,
  clearAllCache,
  clearAllDrafts,
  clearAllUserData,
  getStorageInfo,
};