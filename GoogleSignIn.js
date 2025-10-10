// GoogleSignIn.js - PRODUCTION READY WITH ALL FIXES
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

  // ✅ PRODUCTION-READY signInWithGoogle with all fixes
  const signInWithGoogle = async () => {
    if (!isConnected || isInternetReachable === false) {
      Alert.alert(
        'No Internet Connection',
        'Please check your connection and try again.',
        [{ text: 'OK' }]
      );
      return;
    }

    setIsLoading(true);

    try {
      // ✅ Sign out from Google first to allow account selection
      try {
        await GoogleSignin.signOut();
        console.log('✅ Signed out from Google to allow account picker');
      } catch (signOutError) {
        console.log('ℹ No previous Google session to sign out from');
      }

      await GoogleSignin.hasPlayServices();
      
      // ✅ Sign in with account picker
      console.log('🔐 Opening Google account picker...');
      const userInfo = await GoogleSignin.signIn();
      const idToken = userInfo?.data?.idToken || userInfo?.idToken;
      
      if (!idToken) {
        throw new Error('No ID token received from Google. Please try again.');
      }

      console.log('✅ Google sign-in successful, authenticating with Supabase...');

      // ✅ Authenticate with Supabase
      const authResult = await authService.signInWithGoogle(idToken);

      if (!authResult.success) {
        throw new Error(authResult.error || 'Failed to authenticate');
      }

      console.log(`✅ Supabase auth successful, setting role to: ${userType}`);

      // ✅ CRITICAL: Set role in database with retry logic
      let updateAttempts = 0;
      let updateError = null;

      while (updateAttempts < 3) {
        const { error } = await supabase
          .from('users')
          .update({ role: userType })
          .eq('id', authResult.user.id);

        if (!error) {
          console.log(`✅ Role "${userType}" saved to database (attempt ${updateAttempts + 1})`);
          updateError = null;
          break;
        }

        updateError = error;
        updateAttempts++;
        console.log(`⚠️ Role update attempt ${updateAttempts} failed, retrying...`);
        
        if (updateAttempts < 3) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }

      if (updateError) {
        console.error('❌ Role update failed after 3 attempts:', updateError);
        
        // ✅ Clean up both Google and Supabase sessions
        try {
          await GoogleSignin.signOut();
        } catch (e) {
          console.log('Google sign-out cleanup failed');
        }
        
        await supabase.auth.signOut();
        throw new Error('Failed to set user role. Please try again.');
      }

      // ✅ Update JWT metadata with role
      const { error: metadataError } = await supabase.auth.updateUser({
        data: { role: userType }
      });

      if (metadataError) {
        console.error('❌ Metadata update error:', metadataError);
        
        // ✅ This is critical, so clean up and fail
        try {
          await GoogleSignin.signOut();
        } catch (e) {}
        
        await supabase.auth.signOut();
        throw new Error('Failed to update account metadata. Please try again.');
      }

      // ✅ Refresh session to get new JWT with role
      console.log('🔄 Refreshing session with new role...');
      const refreshResult = await authService.refreshSession();
      
      if (!refreshResult.success) {
        console.error('❌ Session refresh failed');
        
        // ✅ Clean up on refresh failure
        try {
          await GoogleSignin.signOut();
        } catch (e) {}
        
        await supabase.auth.signOut();
        throw new Error('Failed to refresh session. Please try again.');
      }

      // ✅ Verify role was set correctly
      const { data: userData, error: verifyError } = await supabase
        .from('users')
        .select('role')
        .eq('id', authResult.user.id)
        .single();

      if (verifyError || userData?.role !== userType) {
        console.error('❌ Role verification failed');
        
        try {
          await GoogleSignin.signOut();
        } catch (e) {}
        
        await supabase.auth.signOut();
        throw new Error('Role verification failed. Please try again.');
      }

      console.log(`✅ Sign-in complete as ${userType} - ${authResult.user.email}`);
      
      // ✅ Navigation will happen automatically via App.js auth listener

    } catch (error) {
      // ✅ Handle user cancellation silently
      if (
        error.code === statusCodes.SIGN_IN_CANCELLED ||
        error.code === -5 ||
        error.message?.includes('SIGN_IN_CANCELLED') ||
        error.message?.includes('cancel') ||
        error.message?.includes('No ID token')
      ) {
        console.log('ℹ User cancelled sign-in flow. Returning to sign-in screen.');
        setIsLoading(false);
        return;
      }

      // ❌ Real system errors
      console.error('❌ Sign-in error:', error);
      
      let errorMessage = 'Sign-in failed. Please check your connection and try again.';
      
      if (error.code === statusCodes.IN_PROGRESS) {
        errorMessage = 'Sign-in already in progress. Please wait.';
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        errorMessage = 'Google Play Services not available. Please update it from the Play Store.';
      } else if (error.message?.includes('network') || error.message?.includes('Network')) {
        errorMessage = 'Network error. Please check your connection and try again.';
      } else if (error.message?.includes('role') || error.message?.includes('metadata') || error.message?.includes('verification')) {
        errorMessage = 'Failed to configure account. Please try again.';
      }

      Alert.alert('Sign In Failed', errorMessage, [{ text: 'OK' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhoneContinue = () => {
    if (!isConnected || isInternetReachable === false) {
      Alert.alert(
        'No Internet Connection',
        'Phone authentication requires an internet connection.',
        [{ text: 'OK' }]
      );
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

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  header: {
    marginBottom: spacing.xl,
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: typography.h1,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  headerSubtitle: {
    fontSize: typography.body1,
    color: colors.text.secondary,
    marginTop: spacing.sm,
  },
  driverSubtitle: {
    fontSize: typography.body2,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  userTypeContainer: {
    flexDirection: 'row',
    backgroundColor: 'transparent',
    borderRadius: scale(8),
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  userTypeButton: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderRadius: scale(8),
    backgroundColor: 'transparent',
    borderWidth: 3,
    borderColor: colors.border.default,
    minHeight: scale(48),
  },
  userTypeButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  userTypeText: {
    fontSize: typography.h5,
    fontWeight: '700',
    color: colors.text.secondary,
  },
  userTypeTextActive: {
    color: colors.text.primary,
  },
  inputContainer: {
    marginBottom: spacing.xl,
  },
  inputBox: {
    height: verticalScale(56),
    backgroundColor: 'rgba(26, 26, 26, 0.5)',
    borderRadius: scale(8),
    borderWidth: 3,
    borderColor: colors.border.default,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  textInput: {
    flex: 1,
    fontSize: typography.body1,
    color: '#FFFFFF',
    height: '100%',
    textAlign: 'left',
    paddingLeft: 0,
    paddingRight: 0,
    includeFontPadding: false,
  },
  buttonContainer: {
    marginBottom: spacing.lg,
  },
  primaryButton: {
    paddingVertical: spacing.md,
    borderRadius: scale(8),
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: scale(48),
  },
  primaryButtonText: {
    fontSize: typography.button,
    fontWeight: '700',
    color: colors.text.primary,
  },
  gmailButton: {
    flexDirection: 'row',
    borderRadius: scale(8),
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    borderWidth: 3,
    borderColor: colors.border.default,
    minHeight:
    scale(48),
},
gmailIcon: {
width: scale(24),
height: scale(24),
marginRight: spacing.sm,
},
dividerContainer: {
flexDirection: 'row',
alignItems: 'center',
marginBottom: spacing.xl,
},
dividerLine: {
flex: 1,
height: 1,
backgroundColor: colors.border.default,
},
dividerText: {
color: colors.text.secondary,
paddingHorizontal: spacing.md,
fontSize: typography.body2,
},
footerLink: {
alignItems: 'center',
marginTop: 'auto',
marginBottom: spacing.xl,
minHeight: scale(44),
justifyContent: 'center',
},
footerLinkText: {
fontSize: typography.body2,
fontWeight: '500',
},
});