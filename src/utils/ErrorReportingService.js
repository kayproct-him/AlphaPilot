// src/utils/ErrorReportingService.js
import { Platform } from 'react-native';
import { supabase } from '../../supabaseConfig';
import NetInfo from '@react-native-community/netinfo';

/**
 * Error Reporting Service
 * Logs errors to Supabase with context
 */

const ERROR_LOG_TABLE = 'error_logs';

// In-memory queue for offline error logging
let errorQueue = [];
let isProcessingQueue = false;

/**
 * Report error to logging service
 */
export const reportError = async (error, context = {}) => {
  // Don't report in dev unless explicitly enabled
  if (__DEV__ && !context.forceReport) {
    console.log('[ErrorReporting] Skipping in dev mode:', error);
    return;
  }

  const errorReport = await buildErrorReport(error, context);
  
  // Try to send immediately
  const sent = await sendErrorReport(errorReport);
  
  // If failed, queue it
  if (!sent) {
    queueError(errorReport);
  }
};

/**
 * Build comprehensive error report
 */
const buildErrorReport = async (error, context) => {
  let netInfo = {
    isConnected: false,
    isInternetReachable: false,
    type: 'unknown',
  };
  
  try {
    netInfo = await NetInfo.fetch();
  } catch (e) {
    console.warn('Failed to fetch network info:', e);
  }
  
  return {
    // Error details
    message: error?.message || 'Unknown error',
    stack: error?.stack || null,
    name: error?.name || 'Error',
    
    // Context
    screen: context.screen || 'Unknown',
    action: context.action || 'Unknown',
    user_id: context.userId || null,
    user_role: context.userRole || null,
    additional_data: context.additionalData || {},
    
    // Device info
    platform: Platform.OS,
    platform_version: String(Platform.Version),
    device_info: {
      isTablet: Platform.isTV ? false : Platform.isPad,
    },
    
    // Network info
    network_state: {
      isConnected: netInfo.isConnected,
      isInternetReachable: netInfo.isInternetReachable,
      type: netInfo.type,
    },
    
    // Timestamp
    timestamp: new Date().toISOString(),
    
    // App version
    app_version: '1.0.0',
  };
};

/**
 * Send error report to Supabase
 */
const sendErrorReport = async (errorReport) => {
  try {
    const { error } = await supabase
      .from(ERROR_LOG_TABLE)
      .insert([errorReport]);
    
    if (error) {
      console.error('Failed to send error report:', error);
      return false;
    }
    
    console.log('Error report sent successfully');
    return true;
  } catch (e) {
    console.error('Error sending report:', e);
    return false;
  }
};

/**
 * Queue error for later sending
 */
const queueError = (errorReport) => {
  errorQueue.push(errorReport);
  console.log(`Error queued. Queue size: ${errorQueue.length}`);
  
  // Limit queue size
  if (errorQueue.length > 50) {
    errorQueue = errorQueue.slice(-50);
  }
};

/**
 * Process queued errors
 * Call this when app comes online
 */
export const processErrorQueue = async () => {
  if (isProcessingQueue || errorQueue.length === 0) {
    return;
  }
  
  isProcessingQueue = true;
  console.log(`Processing ${errorQueue.length} queued errors...`);
  
  const errors = [...errorQueue];
  errorQueue = [];
  
  try {
    const { error } = await supabase
      .from(ERROR_LOG_TABLE)
      .insert(errors);
    
    if (error) {
      console.error('Failed to send queued errors:', error);
      // Re-queue failed errors
      errorQueue = [...errors, ...errorQueue];
    } else {
      console.log(`Successfully sent ${errors.length} queued errors`);
    }
  } catch (e) {
    console.error('Error processing queue:', e);
    // Re-queue on failure
    errorQueue = [...errors, ...errorQueue];
  } finally {
    isProcessingQueue = false;
  }
};

/**
 * Get queued error count
 */
export const getQueuedErrorCount = () => errorQueue.length;

/**
 * Clear error queue
 */
export const clearErrorQueue = () => {
  errorQueue = [];
};

/**
 * Helper to wrap async functions with error reporting
 */
export const withErrorReporting = (asyncFn, context = {}) => {
  return async (...args) => {
    try {
      return await asyncFn(...args);
    } catch (error) {
      await reportError(error, context);
      throw error; // Re-throw so caller can handle
    }
  };
};

/**
 * React Error Boundary helper
 */
export const reportBoundaryError = (error, errorInfo) => {
  reportError(error, {
    screen: 'ErrorBoundary',
    action: 'Component Error',
    additionalData: {
      componentStack: errorInfo?.componentStack,
    },
  });
};

export default {
  reportError,
  processErrorQueue,
  getQueuedErrorCount,
  clearErrorQueue,
  withErrorReporting,
  reportBoundaryError,
};