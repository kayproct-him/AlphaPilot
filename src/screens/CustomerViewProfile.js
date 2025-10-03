// src/screens/CustomerViewProfile.js
import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Image,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '../../supabaseConfig';
import { useMobileTheme, createMobileStyles } from '../utils/MobileTheme';

export default function CustomerViewProfile({ onBack, user }) {
  const insets = useSafeAreaInsets();
  const theme = useMobileTheme();
  const styles = createStyles(theme, insets);


  const stats = {
    rides: 127,
    rating: 4.9,
    years: 2,
  };

  const badges = [
    { id: 1, icon: '📅', title: '1 Year', description: 'Member for 1 year' },
    { id: 2, icon: '🏅', title: '50 Rides', description: 'Completed 50 test drives' },
    { id: 3, icon: '⭐', title: 'Top Rated', description: '4.9+ average rating' },
    { id: 4, icon: '👑', title: 'VIP', description: 'Premium member' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.background.primary} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton} activeOpacity={0.7}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <TouchableOpacity style={styles.editButton} activeOpacity={0.7}>
          <Text style={styles.editIcon}>✎</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarIcon}>👤</Text>
            </View>
            <TouchableOpacity style={styles.addPhotoOverlay} activeOpacity={0.7}>
              <Text style={styles.addPhotoText}>Save / Add Photo</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{stats.rides}</Text>
            <Text style={styles.statLabel}>Rides</Text>
          </View>
          <View style={[styles.statBox, styles.statBoxMiddle]}>
            <View style={styles.ratingRow}>
              <Text style={styles.statNumber}>{stats.rating}</Text>
              <Text style={styles.starIcon}>⭐</Text>
            </View>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{stats.years}</Text>
            <Text style={styles.statLabel}>Years</Text>
          </View>
        </View>

        <View style={styles.uploadBanner}>
          <Text style={styles.bannerText}>Your photo helps drivers feel safer and identify you.</Text>
          <View style={styles.bannerButtons}>
            <TouchableOpacity style={styles.dismissButton} activeOpacity={0.7}>
              <Text style={styles.dismissButtonText}>Dismiss</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.uploadButton} activeOpacity={0.7}>
              <Text style={styles.uploadButtonText}>Upload</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ACCOUNT SETTINGS</Text>
          <TouchableOpacity style={styles.settingCard} activeOpacity={0.7}>
            <Text style={styles.settingTitle}>Your Info</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>BADGES</Text>
          <View style={styles.badgesGrid}>
            {badges.map((badge) => (
              <View key={badge.id} style={styles.badgeCard}>
                <View style={styles.badgeIcon}>
                  <Text style={styles.badgeIconText}>{badge.icon}</Text>
                </View>
                <Text style={styles.badgeTitle}>{badge.title}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme, insets) => createMobileStyles((mobileTheme) => {
  const { mobile } = mobileTheme;
  
  return {
    container: {
      flex: 1,
      backgroundColor: mobileTheme.colors.background.primary,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: mobile.spacing.lg,
      paddingTop: mobile.spacing.md,
      paddingBottom: mobile.spacing.md,
      backgroundColor: mobileTheme.colors.background.primary,
      borderBottomWidth: mobile.scale(1),
      borderBottomColor: mobileTheme.colors.border.default,
    },
    backButton: {
      width: mobile.scale(40),
      height: mobile.scale(40),
      alignItems: 'center',
      justifyContent: 'center',
    },
    backIcon: {
      fontSize: mobile.scale(32),
      color: mobileTheme.colors.text.primary,
      fontWeight: '300',
    },
    headerTitle: {
      fontSize: mobile.typography.h3,
      fontWeight: '600',
      color: mobileTheme.colors.text.primary,
    },
    editButton: {
      width: mobile.scale(40),
      height: mobile.scale(40),
      alignItems: 'center',
      justifyContent: 'center',
    },
    editIcon: {
      fontSize: mobile.scale(24),
      color: mobileTheme.colors.primary,
    },
    scrollContent: {
      paddingBottom: mobile.spacing.xl * 2,
    },
    profileHeader: {
      alignItems: 'center',
      paddingVertical: mobile.spacing.xl,
    },
    avatarContainer: {
      alignItems: 'center',
    },
    avatar: {
      width: mobile.scale(120),
      height: mobile.scale(120),
      borderRadius: mobile.scale(60),
      backgroundColor: '#2A2A2A',
      borderWidth: mobile.scale(3),
      borderColor: '#3A3A3A',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: mobile.spacing.md,
    },
    avatarIcon: {
      fontSize: mobile.scale(50),
    },
    addPhotoOverlay: {
      paddingVertical: mobile.spacing.sm,
      paddingHorizontal: mobile.spacing.lg,
      borderRadius: mobile.scale(20),
      borderWidth: mobile.scale(2),
      borderColor: mobileTheme.colors.primary,
    },
    addPhotoText: {
      fontSize: mobile.typography.body2,
      fontWeight: '600',
      color: mobileTheme.colors.primary,
    },
    statsContainer: {
      flexDirection: 'row',
      backgroundColor: mobileTheme.colors.surface.default,
      marginHorizontal: mobile.spacing.lg,
      borderRadius: mobile.scale(12),
      padding: mobile.spacing.lg,
      marginBottom: mobile.spacing.lg,
      borderWidth: mobile.scale(1),
      borderColor: mobileTheme.colors.border.default,
    },
    statBox: {
      flex: 1,
      alignItems: 'center',
    },
    statBoxMiddle: {
      borderLeftWidth: mobile.scale(1),
      borderRightWidth: mobile.scale(1),
      borderColor: mobileTheme.colors.border.default,
    },
    ratingRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    statNumber: {
      fontSize: mobile.typography.h2,
      fontWeight: '700',
      color: mobileTheme.colors.text.primary,
    },
    starIcon: {
      fontSize: mobile.scale(20),
      marginLeft: mobile.spacing.xs,
    },
    statLabel: {
      fontSize: mobile.typography.body2,
      color: mobileTheme.colors.text.secondary,
      marginTop: mobile.spacing.xs,
    },
    uploadBanner: {
      backgroundColor: '#2A2A4A',
      marginHorizontal: mobile.spacing.lg,
      borderRadius: mobile.scale(12),
      padding: mobile.spacing.lg,
      marginBottom: mobile.spacing.xl,
      borderWidth: mobile.scale(1),
      borderColor: '#3A3A5A',
    },
    bannerText: {
      fontSize: mobile.typography.body2,
      color: mobileTheme.colors.text.secondary,
      marginBottom: mobile.spacing.md,
      lineHeight: mobile.typography.lineHeight(mobile.typography.body2),
    },
    bannerButtons: {
      flexDirection: 'row',
      gap: mobile.spacing.sm,
    },
    dismissButton: {
      flex: 1,
      paddingVertical: mobile.spacing.sm,
      borderRadius: mobile.scale(8),
      backgroundColor: 'transparent',
      borderWidth: mobile.scale(1),
      borderColor: mobileTheme.colors.border.default,
      alignItems: 'center',
    },
    dismissButtonText: {
      fontSize: mobile.typography.body2,
      fontWeight: '600',
      color: mobileTheme.colors.text.primary,
    },
    uploadButton: {
      flex: 1,
      paddingVertical: mobile.spacing.sm,
      borderRadius: mobile.scale(8),
      backgroundColor: mobileTheme.colors.primary,
      alignItems: 'center',
    },
    uploadButtonText: {
      fontSize: mobile.typography.body2,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    section: {
      marginBottom: mobile.spacing.xl,
    },
    sectionTitle: {
      fontSize: mobile.typography.caption,
      fontWeight: '700',
      color: mobileTheme.colors.text.tertiary,
      letterSpacing: 1,
      paddingHorizontal: mobile.spacing.lg,
      marginBottom: mobile.spacing.md,
    },
    settingCard: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: mobileTheme.colors.surface.default,
      marginHorizontal: mobile.spacing.lg,
      borderRadius: mobile.scale(12),
      padding: mobile.spacing.lg,
      borderWidth: mobile.scale(1),
      borderColor: mobileTheme.colors.border.default,
    },
    settingTitle: {
      fontSize: mobile.typography.body1,
      fontWeight: '600',
      color: mobileTheme.colors.text.primary,
    },
    chevron: {
      fontSize: mobile.scale(28),
      color: mobileTheme.colors.text.tertiary,
      fontWeight: '300',
    },
    badgesGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingHorizontal: mobile.spacing.lg,
      gap: mobile.spacing.sm,
    },
    badgeCard: {
      width: (mobile.breakpoints.width - mobile.spacing.lg * 2 - mobile.spacing.sm) / 2,
      backgroundColor: mobileTheme.colors.surface.default,
      borderRadius: mobile.scale(12),
      padding: mobile.spacing.lg,
      alignItems: 'center',
      borderWidth: mobile.scale(1),
      borderColor: mobileTheme.colors.border.default,
    },
    badgeIcon: {
      width: mobile.scale(60),
      height: mobile.scale(60),
      borderRadius: mobile.scale(30),
      backgroundColor: mobileTheme.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: mobile.spacing.sm,
    },
    badgeIconText: {
      fontSize: mobile.scale(28),
    },
    badgeTitle: {
      fontSize: mobile.typography.body2,
      fontWeight: '600',
      color: mobileTheme.colors.text.primary,
      textAlign: 'center',
    },
  };
});