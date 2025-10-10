// src/screens/CustomerViewProfile.js - FULL CODE with fixed navigation
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native'; // ✅ ADDED
import { colors, spacing, typography, scale, screen } from '../utils/metrics';

export default function CustomerViewProfile() { // ✅ REMOVED props
  const navigation = useNavigation(); // ✅ ADDED

  // ✅ ADDED handleBack function
  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('CustomerProfile');
    }
  };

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
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7}>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
  },
  backButton: {
    width: scale(40),
    height: scale(40),
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: scale(32),
    color: colors.text.primary,
    fontWeight: '300',
  },
  headerTitle: {
    fontSize: typography.h3,
    fontWeight: '600',
    color: colors.text.primary,
  },
  editButton: {
    width: scale(40),
    height: scale(40),
    alignItems: 'center',
    justifyContent: 'center',
  },
  editIcon: {
    fontSize: scale(24),
    color: colors.primary,
  },
  scrollContent: {
    paddingBottom: spacing.xl * 2,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  avatarContainer: {
    alignItems: 'center',
  },
  avatar: {
    width: scale(120),
    height: scale(120),
    borderRadius: scale(60),
    backgroundColor: '#2A2A2A',
    borderWidth: 3,
    borderColor: '#3A3A3A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  avatarIcon: {
    fontSize: scale(50),
  },
  addPhotoOverlay: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: scale(20),
    borderWidth: 2,
    borderColor: colors.primary,
  },
  addPhotoText: {
    fontSize: typography.body2,
    fontWeight: '600',
    color: colors.primary,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: colors.surface.default,
    marginHorizontal: spacing.lg,
    borderRadius: scale(12),
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statBoxMiddle: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.border.default,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statNumber: {
    fontSize: typography.h2,
    fontWeight: '700',
    color: colors.text.primary,
  },
  starIcon: {
    fontSize: scale(20),
    marginLeft: spacing.xs,
  },
  statLabel: {
    fontSize: typography.body2,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  uploadBanner: {
    backgroundColor: '#2A2A4A',
    marginHorizontal: spacing.lg,
    borderRadius: scale(12),
    padding: spacing.lg,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: '#3A3A5A',
  },
  bannerText: {
    fontSize: typography.body2,
    color: colors.text.secondary,
    marginBottom: spacing.md,
    lineHeight: typography.lineHeight(typography.body2),
  },
  bannerButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  dismissButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: scale(8),
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.border.default,
    alignItems: 'center',
  },
  dismissButtonText: {
    fontSize: typography.body2,
    fontWeight: '600',
    color: colors.text.primary,
  },
  uploadButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: scale(8),
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  uploadButtonText: {
    fontSize: typography.body2,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.caption,
    fontWeight: '700',
    color: colors.text.tertiary,
    letterSpacing: 1,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  settingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface.default,
    marginHorizontal: spacing.lg,
    borderRadius: scale(12),
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  settingTitle: {
    fontSize: typography.body1,
    fontWeight: '600',
    color: colors.text.primary,
  },
  chevron: {
    fontSize: scale(28),
    color: colors.text.tertiary,
    fontWeight: '300',
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  badgeCard: {
    width: (screen.width - spacing.lg * 2 - spacing.sm) / 2,
    backgroundColor: colors.surface.default,
    borderRadius: scale(12),
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  badgeIcon: {
    width: scale(60),
    height: scale(60),
    borderRadius: scale(30),
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  badgeIconText: {
    fontSize: scale(28),
  },
  badgeTitle: {
    fontSize: typography.body2,
    fontWeight: '600',
    color: colors.text.primary,
    textAlign: 'center',
  },
});