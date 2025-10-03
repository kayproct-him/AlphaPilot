// src/utils/useDraftProtection.js
import { useEffect, useRef, useCallback } from 'react';
import { AppState } from 'react-native';

/**
 * Hook to save form drafts when app goes to background
 * 
 * Usage:
 * useDraftProtection(formData, saveFormDraft);
 * 
 * @param {any} data - The data to save (form state, etc.)
 * @param {Function} saveDraft - Function to call to save the draft
 * @param {Object} options - Optional configuration
 */
export const useDraftProtection = (data, saveDraft, options = {}) => {
  const {
    enabled = true,           // Enable/disable the protection
    saveOnBlur = true,        // Save when inputs lose focus
    debounceMs = 0,           // Debounce time (0 = no debounce)
  } = options;

  const appState = useRef(AppState.currentState);
  const dataRef = useRef(data);
  const saveDraftRef = useRef(saveDraft);
  const saveTimeoutRef = useRef(null);
  const isMountedRef = useRef(true);
  
  // Keep refs updated without causing re-renders
  useEffect(() => {
    dataRef.current = data;
  }, [data]);
  
  useEffect(() => {
    saveDraftRef.current = saveDraft;
  }, [saveDraft]);

  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    
    return () => {
      isMountedRef.current = false;
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  // Save draft with optional debouncing
  const performSave = useCallback(() => {
    if (!isMountedRef.current || !enabled) return;
    
    if (debounceMs > 0) {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      
      saveTimeoutRef.current = setTimeout(() => {
        if (isMountedRef.current) {
          saveDraftRef.current(dataRef.current);
        }
      }, debounceMs);
    } else {
      saveDraftRef.current(dataRef.current);
    }
  }, [enabled, debounceMs]);

  // Listen for app state changes
  useEffect(() => {
    if (!enabled) return;

    const subscription = AppState.addEventListener('change', nextAppState => {
      // App going to background - save draft
      if (appState.current.match(/active/) && nextAppState === 'background') {
        console.log('App going to background - saving draft...');
        
        // Clear any pending debounced save and save immediately
        if (saveTimeoutRef.current) {
          clearTimeout(saveTimeoutRef.current);
        }
        
        if (isMountedRef.current) {
          saveDraftRef.current(dataRef.current);
        }
      }
      
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, [enabled]);

  // Return save function for manual saves
  return {
    saveDraft: performSave,
    clearSaveTimeout: () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    }
  };
};

export default useDraftProtection;