import React from 'react';
import { View, Text, TouchableOpacity, StatusBar, SafeAreaView, Alert } from 'react-native';
import { supabase } from '../../supabaseConfig';
import { useMobileTheme, createMobileStyles } from '../utils/MobileTheme';
import { useNetwork } from '../utils/NetworkContext';
import { mutateSafe } from '../utils/SupabaseClient';

export default function DriverHome() {
  const theme = useMobileTheme();
  const styles = createStyles(theme);
  const { isConnected, isInternetReachable } = useNetwork();

  const handleSignOut = async () => {
    if (!isConnected || isInternetReachable === false) {
      Alert.alert(
        'No Connection',
        'Cannot sign out while offline. Please connect to the internet.',
        [{ text: 'OK' }]
      );
      return;
    }

    const { error } = await mutateSafe(
      () => supabase.auth.signOut(),
      { maxRetries: 1, showError: true }
    );

    if (error) {
      console.error('Sign out error:', error);
    }
  };

  const handleFeaturePress = (featureName) => {
    if (!isConnected || isInternetReachable === false) {
      Alert.alert(
        'No Connection',
        `${featureName} requires an internet connection. Please check your connection and try again.`,
        [{ text: 'OK' }]
      );
      return;
    }
    Alert.alert('Coming Soon', `${featureName} feature will be available soon!`);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.background.primary} />
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Text style={styles.mainTitle}>Driver Dashboard</Text>
          <Text style={styles.subtitle}>Alpha Pilot Driver</Text>
          <Text style={styles.description}>Start earning with test drives</Text>
        </View>
        <View style={styles.featuresContainer}>
          <TouchableOpacity 
            style={styles.featureCard} 
            activeOpacity={0.7}
            onPress={() => handleFeaturePress('Available Drives')}
          >
            <Text style={styles.featureIcon}>🚗</Text>
            <Text style={styles.featureTitle}>Available Drives</Text>
            <Text style={styles.featureSubtitle}>Find test drives near you</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.featureCard} 
            activeOpacity={0.7}
            onPress={() => handleFeaturePress('Earnings')}
          >
            <Text style={styles.featureIcon}>💰</Text>
            <Text style={styles.featureTitle}>Earnings</Text>
            <Text style={styles.featureSubtitle}>Track your income</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut} activeOpacity={0.7}>
          <Text style={styles.signOutButtonText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (theme) => createMobileStyles((mobileTheme) => {
  const { mobile } = mobileTheme;
  return {
    container: {
      ...mobileTheme.components.container.base,
      justifyContent: 'center',
    },
    content: {
      alignItems: 'center',
      paddingHorizontal: mobile.spacing.lg,
      flex: 1,
      justifyContent: 'center',
    },
    textContainer: {
      alignItems: 'center',
      marginBottom: mobile.spacing.xxl,
    },
    mainTitle: {
      fontSize: mobile.typography.display1,
      fontWeight: 'bold',
      color: mobileTheme.colors.secondary,
      marginBottom: mobile.spacing.md,
      textAlign: 'center',
    },
    subtitle: {
      fontSize: mobile.typography.h3,
      color: mobileTheme.colors.secondary,
      marginBottom: mobile.spacing.sm,
      textAlign: 'center',
    },
    description: {
      fontSize: mobile.typography.body1,
      color: mobileTheme.colors.text.primary,
      textAlign: 'center',
    },
    featuresContainer: {
      flexDirection: 'column',
      gap: mobile.spacing.md,
      marginBottom: mobile.spacing.xxl,
      alignItems: 'center',
      width: '100%',
    },
    featureCard: {
      ...mobileTheme.components.card.base,
      alignItems: 'center',
      paddingVertical: mobile.spacing.lg,
      paddingHorizontal: mobile.spacing.xl,
      backgroundColor: mobileTheme.colors.surface.elevated,
      width: '100%',
      maxWidth: mobile.scale(300),
    },
    featureIcon: {
      fontSize: mobile.scale(32),
      marginBottom: mobile.spacing.sm,
    },
    featureTitle: {
      fontSize: mobile.typography.h5,
      fontWeight: '600',
      color: mobileTheme.colors.text.primary,
      marginBottom: mobile.spacing.xs,
      textAlign: 'center',
    },
    featureSubtitle: {
      fontSize: mobile.typography.body2,
      color: mobileTheme.colors.text.secondary,
      textAlign: 'center',
    },
    signOutButton: {
      ...mobileTheme.components.button.base,
      ...mobileTheme.components.button.medium,
      backgroundColor: mobileTheme.colors.secondary,
      width: '100%',
      maxWidth: mobile.scale(300),
    },
    signOutButtonText: {
      ...mobileTheme.components.text.button,
      color: mobileTheme.colors.text.primary,
    },
  };
});