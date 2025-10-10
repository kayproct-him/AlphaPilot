// src/screens/Help.js
import React, { useState } from 'react';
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

function Help() {
  const navigation = useNavigation();
  const [lastRideExpanded, setLastRideExpanded] = useState(true);

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('CustomerProfile');
    }
  };

  const handleDisputeFare = () => {
    Alert.alert('Dispute Ride Fare', 'Fare dispute feature coming soon!');
  };

  const handleSubmitFeedback = () => {
    Alert.alert('Submit Driver Feedback', 'Driver feedback feature coming soon!');
  };

  const handleAllIssues = () => {
    Alert.alert('All Issues', 'View all issues feature coming soon!');
  };

  const handleViewAllRides = () => {
    navigation.navigate('RideHistory');
  };

  const handleHelpOption = (option) => {
    Alert.alert(option, `${option} feature coming soon!`);
  };

  const handleReportSafety = () => {
    Alert.alert('Report Safety Issue', 'Safety reporting feature coming soon!');
  };

  const lastRide = {
    driver: 'Michael Smith',
    price: '$24.50',
    time: 'Today 2:30 PM',
    duration: '15 min',
  };

  const helpCategories = [
    {
      id: 1,
      icon: 'ℹ️',
      title: 'Alpha Ride and Payment Issues',
      action: () => handleHelpOption('Alpha Ride and Payment Issues'),
    },
    {
      id: 2,
      icon: '💬',
      title: 'Profile and Account',
      action: () => handleHelpOption('Profile and Account'),
    },
    {
      id: 3,
      icon: '🎁',
      title: 'Rewards',
      action: () => handleHelpOption('Rewards'),
    },
    {
      id: 4,
      icon: '❓',
      title: 'Getting Started and FAQs',
      action: () => handleHelpOption('Getting Started and FAQs'),
    },
    {
      id: 5,
      icon: '♿',
      title: 'Accessibility',
      action: () => handleHelpOption('Accessibility'),
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.lastRideSection}>
          <TouchableOpacity
            style={styles.lastRideHeader}
            onPress={() => setLastRideExpanded(!lastRideExpanded)}
            activeOpacity={0.7}
          >
            <View style={styles.lastRideInfo}>
              <View style={styles.avatarIcon}>
                <Text style={styles.avatarIconText}>👤</Text>
              </View>
              <View style={styles.lastRideDetails}>
                <Text style={styles.lastRideLabel}>Last ride with</Text>
                <Text style={styles.driverName}>{lastRide.driver}</Text>
                <Text style={styles.rideInfo}>
                  {lastRide.price} • {lastRide.time} • {lastRide.duration}
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          {lastRideExpanded && (
            <View style={styles.lastRideActions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleDisputeFare}
                activeOpacity={0.7}
              >
                <Text style={styles.actionButtonText}>Dispute Ride Fare</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleSubmitFeedback}
                activeOpacity={0.7}
              >
                <Text style={styles.actionButtonText}>Submit Driver Feedback</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleAllIssues}
                activeOpacity={0.7}
              >
                <Text style={styles.actionButtonText}>All Issues</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={styles.viewAllRidesButton}
          onPress={handleViewAllRides}
          activeOpacity={0.7}
        >
          <Text style={styles.viewAllRidesText}>View All Rides</Text>
        </TouchableOpacity>

        <View style={styles.helpSection}>
          <Text style={styles.sectionTitle}>ALL HELP</Text>

          {helpCategories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={styles.helpCard}
              onPress={category.action}
              activeOpacity={0.7}
            >
              <View style={styles.helpIconContainer}>
                <Text style={styles.helpIconText}>{category.icon}</Text>
              </View>
              <Text style={styles.helpTitle}>{category.title}</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.safetySection}>
          <View style={styles.safetySectionHeader}>
            <View style={styles.safetyIconContainer}>
              <Text style={styles.safetyIconText}>🛡️</Text>
            </View>
            <Text style={styles.safetySectionTitle}>Report a Safety Issue</Text>
          </View>

          <TouchableOpacity
            style={styles.safetyButton}
            onPress={handleReportSafety}
            activeOpacity={0.7}
          >
            <Text style={styles.safetyButtonText}>Report safety issue or accident</Text>
            <Text style={styles.chevron}>›</Text>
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
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl * 2,
  },
  lastRideSection: {
    backgroundColor: colors.surface.default,
    borderRadius: scale(12),
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border.default,
    overflow: 'hidden',
  },
  lastRideHeader: {
    padding: spacing.lg,
  },
  lastRideInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarIcon: {
    width: scale(56),
    height: scale(56),
    borderRadius: scale(28),
    backgroundColor: '#2A2A2A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarIconText: {
    fontSize: scale(28),
  },
  lastRideDetails: {
    flex: 1,
  },
  lastRideLabel: {
    fontSize: typography.caption,
    color: colors.text.secondary,
    marginBottom: spacing.xs / 2,
  },
  driverName: {
    fontSize: typography.h5,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.xs / 2,
  },
  rideInfo: {
    fontSize: typography.body2,
    color: colors.text.secondary,
  },
  lastRideActions: {
    borderTopWidth: 1,
    borderTopColor: colors.border.default,
  },
  actionButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
    backgroundColor: '#0A0A0A',
  },
  actionButtonText: {
    fontSize: typography.body1,
    fontWeight: '500',
    color: colors.text.primary,
    textAlign: 'center',
  },
  viewAllRidesButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: scale(12),
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  viewAllRidesText: {
    fontSize: typography.body1,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 0.5,
  },
  helpSection: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.caption,
    fontWeight: '700',
    color: colors.text.tertiary,
    letterSpacing: 1,
    marginBottom: spacing.md,
  },
  helpCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface.default,
    borderRadius: scale(12),
    padding: spacing.lg,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  helpIconContainer: {
    width: scale(40),
    height: scale(40),
    backgroundColor: '#2A2A2A',
    borderRadius: scale(20),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  helpIconText: {
    fontSize: scale(20),
  },
  helpTitle: {
    flex: 1,
    fontSize: typography.body1,
    fontWeight: '600',
    color: colors.text.primary,
  },
  chevron: {
    fontSize: scale(28),
    color: colors.text.tertiary,
    fontWeight: '300',
  },
  safetySection: {
    backgroundColor: '#2A1A1A',
    borderRadius: scale(12),
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: '#3A2A2A',
  },
  safetySectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  safetyIconContainer: {
    width: scale(32),
    height: scale(32),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  safetyIconText: {
    fontSize: scale(24),
  },
  safetySectionTitle: {
    fontSize: typography.h5,
    fontWeight: '700',
    color: '#FF6B6B',
  },
  safetyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface.default,
    borderRadius: scale(12),
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  safetyButtonText: {
    flex: 1,
    fontSize: typography.body1,
    fontWeight: '600',
    color: colors.text.primary,
  },
});

export default Help;