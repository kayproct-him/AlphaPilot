// src/screens/DriverHome.js
import React from 'react';
import { View, Text, TouchableOpacity, StatusBar, SafeAreaView, StyleSheet } from 'react-native';
import { supabase } from '../../supabaseConfig';
import { colors, spacing, typography, scale, shadow } from '../utils/metrics';

export default function DriverHome() {
  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background.primary} />
      
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Text style={styles.mainTitle}>Driver Dashboard</Text>
          <Text style={styles.subtitle}>Alpha Pilot Driver</Text>
          <Text style={styles.description}>Start earning with test drives</Text>
        </View>
        
        <View style={styles.featuresContainer}>
          <TouchableOpacity style={styles.featureCard} activeOpacity={0.7}>
            <Text style={styles.featureIcon}>🚗</Text>
            <Text style={styles.featureTitle}>Available Drives</Text>
            <Text style={styles.featureSubtitle}>Find test drives near you</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.featureCard} activeOpacity={0.7}>
            <Text style={styles.featureIcon}>💰</Text>
            <Text style={styles.featureTitle}>Earnings</Text>
            <Text style={styles.featureSubtitle}>Track your income</Text>
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity
          style={styles.signOutButton}
          onPress={handleSignOut}
          activeOpacity={0.7}
        >
          <Text style={styles.signOutButtonText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    flex: 1,
    justifyContent: 'center',
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  mainTitle: {
    fontSize: typography.display1,
    fontWeight: 'bold',
    color: colors.secondary,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: typography.h3,
    color: colors.secondary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  description: {
    fontSize: typography.body1,
    color: colors.text.primary,
    textAlign: 'center',
  },
  featuresContainer: {
    flexDirection: 'column',
    gap: spacing.md,
    marginBottom: spacing.xxl,
    alignItems: 'center',
    width: '100%',
  },
  featureCard: {
    backgroundColor: colors.surface.elevated,
    alignItems: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: colors.border.default,
    width: '100%',
    maxWidth: scale(300),
    ...shadow(2),
  },
  featureIcon: {
    fontSize: scale(32),
    marginBottom: spacing.sm,
  },
  featureTitle: {
    fontSize: typography.h5,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  featureSubtitle: {
    fontSize: typography.body2,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  signOutButton: {
    backgroundColor: colors.secondary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: scale(8),
    width: '100%',
    maxWidth: scale(300),
    alignItems: 'center',
    ...shadow(2),
  },
  signOutButtonText: {
    fontSize: typography.button,
    fontWeight: '700',
    color: colors.text.primary,
  },
});