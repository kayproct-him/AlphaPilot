// src/screens/DriveWithAlpha.js
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, typography, scale, shadow } from '../utils/metrics';

function DriveWithAlpha() {
  const navigation = useNavigation();

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('CustomerProfile');
    }
  };

  const handleApplyToDrive = () => {
    Alert.alert('Apply to Drive', 'Driver application feature coming soon!');
  };

  const handleLearnMore = () => {
    Alert.alert('Learn More', 'More information about driving with Alpha coming soon!');
  };

  const benefits = [
    {
      id: 1,
      icon: '💵',
      title: 'Earn on Your Schedule',
      description: 'Make money whenever you want with flexible hours',
    },
    {
      id: 2,
      icon: '🕐',
      title: 'Drive When You Want',
      description: 'Set your own hours and work as much or as little as you like',
    },
    {
      id: 3,
      icon: '🛡️',
      title: 'Safety First',
      description: '24/7 support and insurance coverage while you drive',
    },
  ];

  const requirements = [
    { id: 1, text: '21 years or older' },
    { id: 2, text: "Valid driver's license" },
    { id: 3, text: 'Clean driving record' },
    { id: 4, text: 'Vehicle inspection passed' },
    { id: 5, text: 'Background check completed' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Drive with Alpha</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.heroIcon}>
            <Text style={styles.heroIconText}>🚗</Text>
          </View>
          <Text style={styles.heroTitle}>Start Earning Today</Text>
          <Text style={styles.heroSubtitle}>
            Join thousands of drivers earning money on their own schedule
          </Text>

          {/* Earnings Card */}
          <View style={styles.earningsCard}>
            <Text style={styles.earningsLabel}>Estimated Weekly Earnings</Text>
            <Text style={styles.earningsAmount}>$800 - $1,200</Text>
            <Text style={styles.earningsNote}>Based on 25-35 hours of driving</Text>
          </View>

          {/* Apply Button */}
          <TouchableOpacity
            style={styles.applyButton}
            onPress={handleApplyToDrive}
            activeOpacity={0.8}
          >
            <Text style={styles.applyButtonText}>Apply to Drive</Text>
          </TouchableOpacity>
        </View>

        {/* Why Drive Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>WHY DRIVE WITH ALPHA</Text>

          {benefits.map((benefit) => (
            <View key={benefit.id} style={styles.benefitCard}>
              <View style={styles.benefitIconContainer}>
                <Text style={styles.benefitIcon}>{benefit.icon}</Text>
              </View>
              <View style={styles.benefitContent}>
                <Text style={styles.benefitTitle}>{benefit.title}</Text>
                <Text style={styles.benefitDescription}>{benefit.description}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Requirements Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>REQUIREMENTS</Text>

          <View style={styles.requirementsCard}>
            {requirements.map((requirement, index) => (
              <View key={requirement.id} style={styles.requirementRow}>
                <View style={styles.checkIcon}>
                  <Text style={styles.checkIconText}>✓</Text>
                </View>
                <Text style={styles.requirementText}>{requirement.text}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Learn More Section */}
        <View style={styles.learnMoreSection}>
          <Text style={styles.learnMoreQuestion}>
            Have questions about driving with Alpha?
          </Text>
          <TouchableOpacity
            style={styles.learnMoreButton}
            onPress={handleLearnMore}
            activeOpacity={0.7}
          >
            <Text style={styles.learnMoreButtonText}>Learn More</Text>
          </TouchableOpacity>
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
  headerSpacer: {
    width: scale(40),
  },
  scrollContent: {
    paddingBottom: spacing.xl * 2,
  },
  heroSection: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    marginBottom: spacing.xl,
  },
  heroIcon: {
    width: scale(80),
    height: scale(80),
    backgroundColor: colors.primary,
    borderRadius: scale(40),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  heroIconText: {
    fontSize: scale(40),
  },
  heroTitle: {
    fontSize: typography.display1,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: typography.body1,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: typography.lineHeight(typography.body1),
    marginBottom: spacing.xl,
  },
  earningsCard: {
    backgroundColor: '#3A2A5A',
    borderRadius: scale(12),
    padding: spacing.xl,
    width: '100%',
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: '#4A3A6A',
  },
  earningsLabel: {
    fontSize: typography.body2,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  earningsAmount: {
    fontSize: typography.display2,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  earningsNote: {
    fontSize: typography.caption,
    color: colors.text.secondary,
  },
  applyButton: {
    backgroundColor: colors.primary,
    borderRadius: scale(12),
    paddingVertical: spacing.lg,
    width: '100%',
    alignItems: 'center',
    ...shadow(6),
  },
  applyButtonText: {
    fontSize: typography.h4,
    fontWeight: '700',
    color: colors.text.primary,
    letterSpacing: 0.5,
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
    marginBottom: spacing.lg,
  },
  benefitCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface.default,
    borderRadius: scale(12),
    padding: spacing.lg,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  benefitIconContainer: {
    width: scale(56),
    height: scale(56),
    backgroundColor: '#2A2A2A',
    borderRadius: scale(12),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  benefitIcon: {
    fontSize: scale(28),
  },
  benefitContent: {
    flex: 1,
    justifyContent: 'center',
  },
  benefitTitle: {
    fontSize: typography.h5,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.xs / 2,
  },
  benefitDescription: {
    fontSize: typography.body2,
    color: colors.text.secondary,
    lineHeight: typography.lineHeight(typography.body2),
  },
  requirementsCard: {
    backgroundColor: colors.surface.default,
    borderRadius: scale(12),
    padding: spacing.lg,
    marginHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  requirementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  checkIcon: {
    width: scale(24),
    height: scale(24),
    backgroundColor: colors.primary,
    borderRadius: scale(12),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  checkIconText: {
    fontSize: scale(14),
    fontWeight: '700',
    color: '#000000',
  },
  requirementText: {
    fontSize: typography.body1,
    fontWeight: '500',
    color: colors.text.primary,
    flex: 1,
  },
  learnMoreSection: {
    backgroundColor: colors.surface.default,
    borderRadius: scale(12),
    padding: spacing.xl,
    marginHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border.default,
    alignItems: 'center',
  },
  learnMoreQuestion: {
    fontSize: typography.body1,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
    lineHeight: typography.lineHeight(typography.body1),
  },
  learnMoreButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: scale(8),
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  learnMoreButtonText: {
    fontSize: typography.button,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 0.5,
  },
});

export default DriveWithAlpha;