// src/screens/Donate.js
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Switch,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, typography, scale, shadow } from '../utils/metrics';

function Donate() {
  const navigation = useNavigation();
  const [roundUpEnabled, setRoundUpEnabled] = useState(false);
  const [selectedCause, setSelectedCause] = useState(null);

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('CustomerProfile');
    }
  };

  const causes = [
    {
      id: 1,
      icon: '❤️',
      title: 'Disaster Relief',
      description: 'Support communities affected by natural disasters',
      color: '#8B5CF6',
    },
    {
      id: 2,
      icon: '💵',
      title: 'Hunger Relief',
      description: 'Help provide meals to those in need',
      color: '#8B5CF6',
    },
    {
      id: 3,
      icon: '👥',
      title: 'Education',
      description: 'Support educational programs for underserved communities',
      color: '#8B5CF6',
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Donate</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Round Up Section */}
        <View style={styles.roundUpSection}>
          <View style={styles.roundUpHeader}>
            <View style={styles.roundUpIconContainer}>
              <Text style={styles.roundUpIcon}>❤️</Text>
            </View>
            <Text style={styles.roundUpTitle}>Round Up & Donate</Text>
          </View>
          <Text style={styles.roundUpDescription}>
            Automatically round up your rides to the nearest dollar and donate the difference
          </Text>

          <View style={styles.toggleCard}>
            <Text style={styles.toggleLabel}>Enable Round Up</Text>
            <Switch
              value={roundUpEnabled}
              onValueChange={setRoundUpEnabled}
              trackColor={{ false: '#3A3A3A', true: colors.primary }}
              thumbColor={roundUpEnabled ? '#FFFFFF' : '#C0C0C0'}
              ios_backgroundColor="#3A3A3A"
            />
          </View>
        </View>

        {/* Select Cause Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>SELECT A CAUSE</Text>

          {causes.map((cause) => (
            <TouchableOpacity
              key={cause.id}
              style={[
                styles.causeCard,
                selectedCause === cause.id && styles.causeCardSelected,
              ]}
              onPress={() => setSelectedCause(cause.id)}
              activeOpacity={0.7}
            >
              <View style={[styles.causeIconContainer, { backgroundColor: cause.color }]}>
                <Text style={styles.causeIcon}>{cause.icon}</Text>
              </View>
              <View style={styles.causeContent}>
                <Text style={styles.causeTitle}>{cause.title}</Text>
                <Text style={styles.causeDescription}>{cause.description}</Text>
              </View>
              {selectedCause === cause.id && (
                <View style={styles.selectedIndicator}>
                  <Text style={styles.selectedCheckmark}>✓</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Your Impact Section */}
        <View style={styles.impactSection}>
          <Text style={styles.impactTitle}>Your Impact</Text>

          <View style={styles.impactCard}>
            <Text style={styles.impactLabel}>Total Donated</Text>
            <Text style={styles.impactAmount}>$0.00</Text>
          </View>

          <View style={styles.impactCard}>
            <Text style={styles.impactLabel}>Rides Rounded Up</Text>
            <Text style={styles.impactCount}>0</Text>
          </View>
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimerCard}>
          <Text style={styles.disclaimerText}>
            100% of your donations go directly to the selected causes. Alpha does not take any fees.
          </Text>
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
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl * 2,
  },
  roundUpSection: {
    backgroundColor: '#3A2A5A',
    borderRadius: scale(16),
    padding: spacing.xl,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: '#4A3A6A',
  },
  roundUpHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  roundUpIconContainer: {
    width: scale(40),
    height: scale(40),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  roundUpIcon: {
    fontSize: scale(28),
  },
  roundUpTitle: {
    fontSize: typography.h4,
    fontWeight: '700',
    color: colors.text.primary,
  },
  roundUpDescription: {
    fontSize: typography.body2,
    color: colors.text.secondary,
    lineHeight: typography.lineHeight(typography.body2),
    marginBottom: spacing.lg,
  },
  toggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1A1A1A',
    borderRadius: scale(12),
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  toggleLabel: {
    fontSize: typography.body1,
    fontWeight: '600',
    color: colors.text.primary,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.caption,
    fontWeight: '700',
    color: colors.text.tertiary,
    letterSpacing: 1,
    marginBottom: spacing.lg,
  },
  causeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface.default,
    borderRadius: scale(12),
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  causeCardSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  causeIconContainer: {
    width: scale(56),
    height: scale(56),
    borderRadius: scale(12),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  causeIcon: {
    fontSize: scale(28),
  },
  causeContent: {
    flex: 1,
  },
  causeTitle: {
    fontSize: typography.h5,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.xs / 2,
  },
  causeDescription: {
    fontSize: typography.body2,
    color: colors.text.secondary,
    lineHeight: typography.lineHeight(typography.body2),
  },
  selectedIndicator: {
    width: scale(24),
    height: scale(24),
    backgroundColor: colors.primary,
    borderRadius: scale(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedCheckmark: {
    fontSize: scale(14),
    fontWeight: '700',
    color: '#000000',
  },
  impactSection: {
    marginBottom: spacing.xl,
  },
  impactTitle: {
    fontSize: typography.h4,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.lg,
  },
  impactCard: {
    backgroundColor: colors.surface.default,
    borderRadius: scale(12),
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  impactLabel: {
    fontSize: typography.body2,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  impactAmount: {
    fontSize: typography.display2,
    fontWeight: '700',
    color: colors.primary,
  },
  impactCount: {
    fontSize: typography.display2,
    fontWeight: '700',
    color: colors.text.primary,
  },
  disclaimerCard: {
    backgroundColor: colors.surface.default,
    borderRadius: scale(12),
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  disclaimerText: {
    fontSize: typography.body2,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: typography.lineHeight(typography.body2),
  },
});

export default Donate;