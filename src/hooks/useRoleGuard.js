// src/hooks/useRoleGuard.js
import { useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { supabase } from '../../supabaseConfig';
import { Alert } from 'react-native';

export const useRoleGuard = (requiredRole) => {
  const navigation = useNavigation();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkRole();
  }, []);

  const checkRole = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        navigation.replace('Welcome');
        return;
      }

      // Get role from database (source of truth)
      const { data, error } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single();

      if (error) throw error;

      const userRole = data?.role;

      if (userRole !== requiredRole) {
        Alert.alert(
          'Access Denied',
          `This area is for ${requiredRole}s only. Redirecting you to your dashboard.`,
          [{ text: 'OK' }]
        );
        
        // Redirect to correct dashboard
        const correctScreen = userRole === 'driver' ? 'DriverHome' : 'CustomerHome';
        navigation.replace(correctScreen);
        return;
      }

      setIsAuthorized(true);
    } catch (error) {
      console.error('Role check error:', error);
      Alert.alert('Error', 'Unable to verify access. Please sign in again.');
      await supabase.auth.signOut();
    } finally {
      setIsLoading(false);
    }
  };

  return { isAuthorized, isLoading };
};