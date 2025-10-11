// GoogleSignIn.js - PRODUCTION: ATOMIC ROLE-BASED AUTH
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StatusBar,
  Image,
  TouchableWithoutFeedback,
  Keyboard,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import authService from './src/services/AuthService';
import { supabase } from './supabaseConfig';
import { colors, spacing, typography, scale, verticalScale, shadow } from './src/utils/metrics';
import { useNetwork } from './src/utils/NetworkContext';
import { storeSelectedRole, getStoredRole, clearStoredRole } from './src/utils/RoleStorage';

export default function GoogleSignIn() {
  const [userType, setUserType] = useState('customer');
  const [customerPhone, setCustomerPhone] = useState('');
  const [driverPhone, setDriverPhone] = useState('');
  const [customerFocused, setCustomerFocused] = useState(false);
  const [driverFocused, setDriverFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { isConnected, isInternetReachable } = useNetwork();

  const currentColor = userType === 'customer' ? colors.primary : colors.secondary;
  const currentPhoneNumber = userType === 'customer' ? customerPhone : driverPhone;
  const isFocused = userType === 'customer' ? customerFocused : driverFocused;

  useEffect(() => {
    configureGoogleSignIn();
  }, []);

  const configureGoogleSignIn = async () => {
    try {
      const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
      
      if (!webClientId) {
        console.error('EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID is missing');
        Alert.alert('Configuration Error', 'Google Sign-In is not properly configured.');
        return;
      }

      await GoogleSignin.configure({
        webClientId: webClientId,
        offlineAccess: true,
        forceCodeForRefreshToken: true,
      });

      console.log('✅ Google Sign-In configured successfully');
    } catch (error) {
      console.error('Google Sign-In configuration failed:', error);
      Alert.alert('Error', 'Failed to initialize Google Sign-In');
    }
  };

  const handlePhoneChange = (text, type) => {
    if (type === 'customer') {
      setCustomerPhone(text);
    } else {
      setDriverPhone(text);
    }
  };

  // ✅ PRODUCTION: ATOMIC ROLE-BASED GOOGLE SIGN-IN
  const signInWithGoogle = async () => {
    if (!isConnected || isInternetReachable === false) {
      Alert.alert('No Internet Connection', 'Please check your connection and try again.');
      return;
    }

    setIsLoading(true);

    try {
      // ✅ STEP 1: Store selected role BEFORE OAuth redirect
      console.log(`📝 Storing selected role: ${userType}`);
      const storeResult = await storeSelectedRole(userType);
      
      if (!storeResult.success) {
        throw new Error('Failed to store role selection');
      }

      // ✅ STEP 2: Clear previous Google session
      try {
        await GoogleSignin.signOut();
        console.log('✅ Cleared previous Google session');
      } catch (e) {
        console.log('ℹ️ No previous Google session');
      }

      await GoogleSignin.hasPlayServices();
      
      // ✅ STEP 3: Initiate Google Sign-In
      console.log('🔐 Opening Google account picker...');
      const userInfo = await GoogleSignin.signIn();
      const idToken = userInfo?.data?.idToken || userInfo?.idToken;
      
      if (!idToken) {
        throw new Error('No ID token received from Google');
      }

      console.log('✅ Google sign-in successful');

      // ✅ STEP 4: Authenticate with Supabase
      const { data: authData, error: authError } = await supabase.auth.signInWithIdToken({
        provider: 'google',
        token: idToken,
      });

      if (authError) throw authError;
      if (!authData?.user) throw new Error('No user data from Supabase');

      console.log(`✅ Supabase auth successful: ${authData.user.email}`);

      // ✅ STEP 5: Retrieve stored role (survive OAuth redirect)
      const storedRole = await getStoredRole();
      
      if (!storedRole) {
        console.error('❌ Role not found after OAuth redirect');
        throw new Error('Role selection was lost. Please try again.');
      }

      console.log(`✅ Retrieved stored role: ${storedRole}`);

      // ✅ STEP 6: Check if user already has a role in database
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('role')
        .eq('id', authData.user.id)
        .single();

      if (userError && userError.code !== 'PGRST116') {
        throw userError;
      }

      // ✅ STEP 7: Handle existing users
      if (userData?.role) {
        console.log(`ℹ️ Existing user with role: ${userData.role}`);
        
        // Validate role matches selection
        if (userData.role !== storedRole) {
          await clearStoredRole();
          
          Alert.alert(
            'Account Type Mismatch',
            `This account is registered as a ${userData.role}. You selected ${storedRole}.\n\nPlease select the correct account type or use a different Google account.`,
            [
              {
                text: 'OK',
                onPress: async () => {
                  await GoogleSignin.signOut();
                  await supabase.auth.signOut();
                }
              }
            ]
          );
          return;
        }
        
        // Clear stored role since user already has one
        await clearStoredRole();
        console.log(`✅ Existing role verified: ${userData.role}`);
        
        // Auth listener will handle navigation
        return;
      }

      // ✅ STEP 8: NEW USER - Set role atomically
      console.log(`📝 NEW USER: Setting role to ${storedRole}`);
      
      const { error: updateError } = await supabase
        .from('users')
        .update({ role: storedRole })
        .eq('id', authData.user.id);

      if (updateError) {
        console.error('❌ Failed to set role:', updateError);
        throw new Error('Failed to set account type. Please try again.');
      }

      console.log('✅ Role saved to database');

      // ✅ STEP 9: Update JWT metadata with role
      const { error: metadataError } = await supabase.auth.updateUser({
        data: { role: storedRole }
      });

      if (metadataError) {
        console.error('❌ Metadata update failed:', metadataError);
        // Non-critical, continue
      }

      // ✅ STEP 10: Refresh session to get new JWT with role claim
      console.log('🔄 Refreshing session to update JWT...');
      
      const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession();
      
      if (refreshError) {
        console.error('❌ Session refresh failed:', refreshError);
        throw new Error('Failed to finalize sign-in. Please try again.');
      }

      if (!refreshData?.session) {
        throw new Error('No session after refresh');
      }

      console.log('✅ Session refreshed with role claim');

      // ✅ STEP 11: Verify role was set correctly
      const { data: verifyData, error: verifyError } = await supabase
        .from('users')
        .select('role')
        .eq('id', authData.user.id)
        .single();

      if (verifyError || verifyData?.role !== storedRole) {
        throw new Error('Role verification failed');
      }

      console.log(`✅ Role verified in database: ${verifyData.role}`);

      // ✅ STEP 12: Clear stored role after successful registration
      await clearStoredRole();

      // ✅ STEP 13: Show success confirmation
      Alert.alert(
        'Welcome to Alpha Pilot!',
        `You have been successfully registered as a ${storedRole === 'customer' ? 'Customer' : 'Driver'}.\n\nYou can now access all ${storedRole} features.`,
        [{ text: 'Get Started' }]
      );

      console.log(`✅✅✅ Sign-in complete as ${storedRole} - ${authData.user.email}`);
      
      // Navigation will happen automatically via App.js auth listener

    } catch (error) {
      // ✅ Handle user cancellation silently
      if (
        error.code === statusCodes.SIGN_IN_CANCELLED ||
        error.code === -5 ||
        error.message?.toLowerCase().includes('cancel')
      ) {
        console.log('ℹ️ User cancelled sign-in');
        await clearStoredRole();
        setIsLoading(false);
        return;
      }

      // ❌ Real errors
      console.error('❌ Sign-in error:', error);
      
      // Clean up on error
      await clearStoredRole();
      try {
        await GoogleSignin.signOut();
        await supabase.auth.signOut();
      } catch (cleanupError) {
        console.log('Cleanup error (non-critical)');
      }

      let errorMessage = 'Sign-in failed. Please try again.';
      
      if (error.message?.includes('role') || error.message?.includes('verification')) {
        errorMessage = 'Failed to set account type. Please try again.';
      } else if (error.message?.includes('lost')) {
        errorMessage = 'Your role selection was lost during sign-in. Please try again.';
      } else if (error.message?.includes('network') || error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        errorMessage = error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE
          ? 'Google Play Services not available. Please update it.'
          : 'Network error. Please check your connection.';
      }

      Alert.alert('Sign In Failed', errorMessage, [{ text: 'OK' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhoneContinue = () => {
    if (!isConnected || isInternetReachable === false) {
      Alert.alert('No Internet Connection', 'Phone authentication requires an internet connection.');
      return;
    }

    const phoneToCheck = userType === 'customer' ? customerPhone : driverPhone;
    if (phoneToCheck.trim() === '') {
      Alert.alert('Error', 'Please enter a phone number');
      return;
    }
    Alert.alert('Info', 'Phone authentication coming soon!');
  };

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <TouchableWithoutFeedback onPress={dismissKeyboard}>
        <View style={styles.container}>
          <StatusBar barStyle="light-content" backgroundColor={colors.background.primary} />

          <View style={styles.header}>
            <Text style={styles.headerTitle}>Welcome!</Text>
            <Text style={[
              styles.headerSubtitle,
              userType === 'driver' && { color: colors.secondary }
            ]}>
              {userType === 'customer'
                ? 'Are you ready to find your dream car?'
                : 'Alpha Pilot Driver'}
            </Text>
            {userType === 'driver' && (
              <Text style={styles.driverSubtitle}>
                Get paid to test drive your favorite cars
              </Text>
            )}
          </View>

          <View style={styles.userTypeContainer}>
            <TouchableOpacity
              style={[
                styles.userTypeButton,
                userType === 'customer' && styles.userTypeButtonActive
              ]}
              onPress={() => {
                setUserType('customer');
                setDriverFocused(false);
                dismissKeyboard();
              }}
              activeOpacity={0.8}
            >
              <Text style={[
                styles.userTypeText,
                userType === 'customer' && styles.userTypeTextActive
              ]}>
                Customer
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.userTypeButton,
                userType === 'driver' && [
                  styles.userTypeButtonActive,
                  {
                    backgroundColor: colors.secondary,
                    borderColor: colors.secondary
                  }
                ]
              ]}
              onPress={() => {
                setUserType('driver');
                setCustomerFocused(false);
                dismissKeyboard();
              }}
              activeOpacity={0.8}
            >
              <Text style={[
                styles.userTypeText,
                userType === 'driver' && styles.userTypeTextActive
              ]}>
                Driver
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <View style={[
              styles.inputBox,
              isFocused && {
                borderColor: currentColor,
                borderWidth: 3
              }
            ]}>
              <TextInput
                key={userType}
                style={styles.textInput}
                placeholder={userType === 'customer' ? 'Enter phone number' : 'Enter driver phone number'}
                placeholderTextColor="rgba(255, 255, 255, 0.6)"
                value={currentPhoneNumber}
                onChangeText={(text) => handlePhoneChange(text, userType)}
                onFocus={() => {
                  if (userType === 'customer') {
                    setCustomerFocused(true);
                    setDriverFocused(false);
                  } else {
                    setDriverFocused(true);
                    setCustomerFocused(false);
                  }
                }}
                onBlur={() => {
                  if (userType === 'customer') {
                    setCustomerFocused(false);
                  } else {
                    setDriverFocused(false);
                  }
                }}
                keyboardType="phone-pad"
                returnKeyType="done"
                onSubmitEditing={dismissKeyboard}
              />
            </View>
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.primaryButton, { backgroundColor: currentColor }]}
              onPress={handlePhoneContinue}
              activeOpacity={0.7}
            >
              <Text style={styles.primaryButtonText}>Continue with Phone</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[
                styles.gmailButton,
                isLoading && { opacity: 0.6 }
              ]}
              onPress={signInWithGoogle}
              activeOpacity={0.7}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <ActivityIndicator color="#FFFFFF" size="small" />
                  <Text style={[styles.primaryButtonText, { marginLeft: spacing.sm }]}>
                    Signing in...
                  </Text>
                </>
              ) : (
                <>
                  <Image
                    source={require('./assets/gmail.png')}
                    style={styles.gmailIcon}
                  />
                  <Text style={[styles.primaryButtonText, { color: colors.text.primary }]}>
                    Continue with Gmail
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.footerLink} onPress={dismissKeyboard}>
            <Text style={[styles.footerLinkText, { color: currentColor }]}>
              Have a new number? Find your account
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
}

// ... keep all your existing styles exactly as they are ...