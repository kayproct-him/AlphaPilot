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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import authService from './src/services/AuthService';
console.log('🔍 GoogleSignIn - authService type:', typeof authService);
console.log('🔍 GoogleSignIn - authService keys:', Object.keys(authService));
console.log('🔍 GoogleSignIn - refreshSession exists?:', typeof authService.refreshSession);
console.log('🔍 GoogleSignIn - prototype methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(authService)));
import { supabase } from './supabaseConfig';
import { useMobileTheme, createMobileStyles } from './src/utils/MobileTheme';
import { useNetwork } from './src/utils/NetworkContext';

export default function GoogleSignIn() {
  const [userType, setUserType] = useState('customer');
  const [customerPhone, setCustomerPhone] = useState('');
  const [driverPhone, setDriverPhone] = useState('');
  const [customerFocused, setCustomerFocused] = useState(false);
  const [driverFocused, setDriverFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const theme = useMobileTheme();
  const styles = createStyles(theme);
  const { isConnected, isInternetReachable } = useNetwork();

  const currentColor = userType === 'customer' ? theme.colors.primary : theme.colors.secondary;
  const currentPhoneNumber = userType === 'customer' ? customerPhone : driverPhone;
  const isFocused = userType === 'customer' ? customerFocused : driverFocused;

  useEffect(() => {
    configureGoogleSignIn();
  }, []);

  const configureGoogleSignIn = async () => {
    try {
      const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
      console.log('Configuring Google Sign-In, webClientId present:', !!webClientId);

      if (!webClientId) {
        console.error('EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID is missing');
        Alert.alert('Configuration Error', 'Google Sign-In is not properly configured.');
        return;
      }

      await GoogleSignin.configure({
        webClientId: webClientId,
        offlineAccess: true,
      });

      console.log('Google Sign-In configured successfully');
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
      // Step 1: Check Play Services
      await GoogleSignin.hasPlayServices();
      console.log('Play Services available');

      // Step 2: Sign in with Google
      const userInfo = await GoogleSignin.signIn();
      console.log('Google sign-in response:', {
        hasData: !!userInfo?.data,
        hasIdToken: !!userInfo?.data?.idToken,
        hasUser: !!userInfo?.data?.user,
      });

      // Extract ID token
      const idToken = userInfo?.data?.idToken || userInfo?.idToken;
      
      if (!idToken) {
        console.error('No ID token in response:', JSON.stringify(userInfo, null, 2));
        throw new Error('No ID token received from Google. Please try again.');
      }

      console.log('ID token received, authenticating with Supabase...');

      // Step 3: Sign in with Supabase using AuthService
      const authResult = await authService.signInWithGoogle(idToken);

      if (!authResult.success) {
        throw new Error(authResult.error || 'Failed to authenticate');
      }

      console.log('Supabase authentication successful');

      // Step 4: Update user role in database
      const { error: updateError } = await supabase
        .from('users')
        .update({ role: userType })
        .eq('id', authResult.user.id);

      if (updateError) {
        console.error('Role update error:', updateError);
        Alert.alert('Warning', 'Signed in but could not set role. Please try again.');
      } else {
        console.log(`Role updated to: ${userType}`);
        
        // Step 5: Update JWT metadata
        await supabase.auth.updateUser({
          data: { role: userType }
        });

        // Step 6: Refresh session to get updated JWT
        await authService.refreshSession();

        console.log('Sign-in complete');
      }

    } catch (error) {
      console.error('Sign-in error:', error);
      
      let errorMessage = 'An error occurred. Please try again.';
      
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        errorMessage = 'Sign-in was cancelled';
      } else if (error.code === statusCodes.IN_PROGRESS) {
        errorMessage = 'Sign-in already in progress';
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        errorMessage = 'Google Play Services not available. Please update it.';
      } else if (error.message) {
        errorMessage = error.message;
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
          <StatusBar barStyle="light-content" backgroundColor={theme.colors.background.primary} />

          <View style={styles.header}>
            <Text style={styles.headerTitle}>Welcome!</Text>
            <Text style={[
              styles.headerSubtitle,
              userType === 'driver' && { color: theme.colors.secondary }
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
                    backgroundColor: theme.colors.secondary,
                    borderColor: theme.colors.secondary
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
                borderWidth: theme.mobile.scale(3)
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
                  <Text style={[styles.primaryButtonText, { marginLeft: theme.mobile.spacing.sm }]}>
                    Signing in...
                  </Text>
                </>
              ) : (
                <>
                  <Image
                    source={require('./assets/gmail.png')}
                    style={styles.gmailIcon}
                  />
                  <Text style={[styles.primaryButtonText, { color: theme.colors.text.primary }]}>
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

const createStyles = (theme) => createMobileStyles((mobileTheme) => {
  const { mobile } = mobileTheme;
  return {
    safeArea: {
      flex: 1,
      backgroundColor: mobileTheme.colors.background.primary,
    },
    container: {
      flex: 1,
      paddingHorizontal: mobile.spacing.lg,
    },
    header: {
      marginBottom: mobile.spacing.xl,
      alignItems: 'flex-start',
    },
    headerTitle: {
      ...mobileTheme.components.text.headline,
    },
    headerSubtitle: {
      ...mobileTheme.components.text.body,
      color: mobileTheme.colors.text.secondary,
      marginTop: mobile.spacing.sm,
    },
    driverSubtitle: {
      fontSize: mobile.typography.body2,
      color: mobileTheme.colors.text.secondary,
      marginTop: mobile.spacing.xs,
    },
    userTypeContainer: {
      flexDirection: 'row',
      backgroundColor: 'transparent',
      borderRadius: mobileTheme.borderRadius.md,
      marginBottom: mobile.spacing.xl,
      gap: mobile.spacing.sm,
    },
    userTypeButton: {
      flex: 1,
      paddingVertical: mobile.spacing.md,
      alignItems: 'center',
      borderRadius: mobileTheme.borderRadius.md,
      backgroundColor: 'transparent',
      borderWidth: mobile.scale(3),
      borderColor: mobileTheme.colors.border.default,
      minHeight: mobile.componentSizes.touchTarget.recommended,
    },
    userTypeButtonActive: {
      backgroundColor: mobileTheme.colors.primary,
      borderColor: mobileTheme.colors.primary,
    },
    userTypeText: {
      fontSize: mobile.typography.h5,
      fontWeight: '700',
      color: mobileTheme.colors.text.secondary,
    },
    userTypeTextActive: {
      color: mobileTheme.colors.text.primary,
    },
    inputContainer: {
      marginBottom: mobile.spacing.xl,
    },
    inputBox: {
      height: mobile.verticalScale(56),
      backgroundColor: 'rgba(26, 26, 26, 0.5)',
      borderRadius: mobileTheme.borderRadius.md,
      borderWidth: mobile.scale(3),
      borderColor: mobileTheme.colors.border.default,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: mobile.spacing.md,
      justifyContent: 'center',
    },
    textInput: {
      flex: 1,
      fontSize: mobile.typography.body1,
      color: '#FFFFFF',
      height: '100%',
      textAlign: 'left',
      paddingLeft: 0,
      paddingRight: 0,
      includeFontPadding: false,
    },
    buttonContainer: {
      marginBottom: mobile.spacing.lg,
    },
    primaryButton: {
      ...mobileTheme.components.button.base,
      ...mobileTheme.components.button.medium,
      backgroundColor: mobileTheme.colors.primary,
    },
    primaryButtonText: {
      ...mobileTheme.components.text.button,
    },
    gmailButton: {
      flexDirection: 'row',
      borderRadius: mobileTheme.borderRadius.md,
      paddingVertical: mobile.spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'transparent',
      borderWidth: mobile.scale(3),
      borderColor: mobileTheme.colors.border.default,
      minHeight: mobile.componentSizes.button.height,
    },
    gmailIcon: {
      width: mobile.scale(24),
      height: mobile.scale(24),
      marginRight: mobile.spacing.sm,
    },
    dividerContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: mobile.spacing.xl,
    },
    dividerLine: {
      flex: 1,
      height: mobile.scale(1),
      backgroundColor: mobileTheme.colors.border.default,
    },
    dividerText: {
      color: mobileTheme.colors.text.secondary,
      paddingHorizontal: mobile.spacing.md,
      fontSize: mobile.typography.body2,
    },
    footerLink: {
      alignItems: 'center',
      marginTop: 'auto',
      marginBottom: mobile.spacing.xl,
      minHeight: mobile.componentSizes.touchTarget.minimum,
      justifyContent: 'center',
    },
    footerLinkText: {
      fontSize: mobile.typography.body2,
      fontWeight: '500',
    },
  };
});