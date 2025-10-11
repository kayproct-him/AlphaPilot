// src/hooks/useRoleGuard.js - PRODUCTION READY
import { useEffect, useState, useRef } from 'react';
import { useNavigation } from '@react-navigation/native';
import { supabase } from '../../supabaseConfig';
import { Alert } from 'react-native';

/**
 * Production-grade role guard hook
 * Validates user role matches required role for screen access
 * Automatically redirects unauthorized users
 */
export const useRoleGuard = (requiredRole) => {
  const navigation = useNavigation();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const hasChecked = useRef(false);

  useEffect(() => {
    // Prevent double-checking
    if (hasChecked.current) return;
    
    checkRole();
    
    return () => {
      hasChecked.current = false;
    };
  }, [requiredRole]);

  const checkRole = async () => {
    try {
      setIsLoading(true);

      // ✅ Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError) throw userError;
      
      if (!user) {
        console.warn('No authenticated user, redirecting to welcome');
        navigation.replace('Welcome');
        return;
      }

      // ✅ Get role from database (source of truth)
      const { data, error } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single();

      if (error) {
        console.error('Error fetching role:', error);
        throw error;
      }

      const userRole = data?.role;

      // ✅ If no role set, force re-authentication
      if (!userRole) {
        Alert.alert(
          'Setup Required',
          'Please complete your account setup.',
          [
            {
              text: 'OK',
              onPress: async () => {
                await supabase.auth.signOut();
                navigation.replace('Welcome');
              }
            }
          ]
        );
        return;
      }

      // ✅ Validate role matches requirement
      if (userRole !== requiredRole) {
        console.warn(`Role mismatch: expected ${requiredRole}, got ${userRole}`);
        
        Alert.alert(
          'Access Denied',
          `This area is for ${requiredRole}s only. Redirecting to your dashboard.`,
          [{ text: 'OK' }]
        );
        
        // Redirect to correct home screen
        const correctScreen = userRole === 'driver' ? 'DriverHome' : 'CustomerHome';
        
        setTimeout(() => {
          navigation.replace(correctScreen);
        }, 100);
        
        return;
      }

      // ✅ Authorization successful
      console.log(`✅ Role verified: ${userRole} accessing ${requiredRole} screen`);
      hasChecked.current = true;
      setIsAuthorized(true);

    } catch (error) {
      console.error('❌ Role guard error:', error);
      
      Alert.alert(
        'Verification Error',
        'Unable to verify access. Please sign in again.',
        [
          {
            text: 'OK',
            onPress: async () => {
              try {
                await supabase.auth.signOut();
              } catch (e) {
                console.error('Sign out error:', e);
              }
              navigation.replace('Welcome');
            }
          }
        ]
      );
    } finally {
      setIsLoading(false);
    }
  };

  return { isAuthorized, isLoading, checkRole };
};