// src/screens/Payment.js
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

function Payment() {
  const navigation = useNavigation();

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('CustomerProfile');
    }
  };

  const handleAddPayment = () => {
    Alert.alert('Add Payment', 'Add payment method feature coming soon!');
  };

  const handlePaymentHistory = () => {
    Alert.alert('Payment History', 'Payment history feature coming soon!');
  };

  const handlePersonalDefaults = () => {
    Alert.alert('Personal Defaults', 'Personal defaults feature coming soon!');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.defaultPaymentCard}>
          <Text style={styles.defaultPaymentLabel}>Default Payment</Text>
          <View style={styles.cardInfo}>
            <View style={styles.cardIconContainer}>
              <Text style={styles.cardIcon}>💳</Text>
            </View>
            <View style={styles.cardDetails}>
              <Text style={styles.cardNumber}>•••• 4242</Text>
              <Text style={styles.cardExpiry}>Expires 12/25</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>PAYMENT DEFAULTS</Text>
          <TouchableOpacity
            style={styles.optionCard}
            onPress={handlePersonalDefaults}
            activeOpacity={0.7}
          >
            <Text style={styles.optionTitle}>Personal</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>PAYMENT METHODS</Text>
          
          <View style={styles.methodCard}>
            <Text style={styles.methodIcon}>🍎</Text>
            <Text style={styles.methodTitle}>Apple Pay</Text>
          </View>

          <TouchableOpacity
            style={styles.addPaymentButton}
            onPress={handleAddPayment}
            activeOpacity={0.7}
          >
            <Text style={styles.addPaymentIcon}>+</Text>
            <Text style={styles.addPaymentText}>Add Payment Method</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.historyCard}
          onPress={handlePaymentHistory}
          activeOpacity={0.7}
        >
          <View style={styles.historyIcon}>
            <Text style={styles.historyIconText}>🔄</Text>
          </View>
          <Text style={styles.historyTitle}>Payment History</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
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
  defaultPaymentCard: {
    backgroundColor: colors.primary,
    borderRadius: scale(16),
    padding: spacing.xl,
    marginBottom: spacing.xl,
    ...shadow(6),
  },
  defaultPaymentLabel: {
    fontSize: typography.body2,
    fontWeight: '500',
    color: colors.text.primary,
    marginBottom: spacing.lg,
  },
  cardInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardIconContainer: {
    width: scale(56),
    height: scale(56),
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: scale(12),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  cardIcon: {
    fontSize: scale(28),
  },
  cardDetails: {
    flex: 1,
  },
  cardNumber: {
    fontSize: typography.h4,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.xs / 2,
  },
  cardExpiry: {
    fontSize: typography.body2,
    color: colors.text.primary,
    opacity: 0.8,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.caption,
    fontWeight: '700',
    color: colors.text.tertiary,
    letterSpacing: 1,
    marginBottom: spacing.md,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface.default,
    borderRadius: scale(12),
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  optionTitle: {
    fontSize: typography.body1,
    fontWeight: '600',
    color: colors.text.primary,
  },
  chevron: {
    fontSize: scale(28),
    color: colors.text.tertiary,
    fontWeight: '300',
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface.default,
    borderRadius: scale(12),
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  methodIcon: {
    fontSize: scale(24),
    marginRight: spacing.md,
  },
  methodTitle: {
    fontSize: typography.body1,
    fontWeight: '600',
    color: colors.text.primary,
  },
  addPaymentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    borderRadius: scale(12),
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  addPaymentIcon: {
    fontSize: scale(24),
    color: colors.primary,
    marginRight: spacing.sm,
  },
  addPaymentText: {
    fontSize: typography.body1,
    fontWeight: '600',
    color: colors.primary,
  },
  historyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface.default,
    borderRadius: scale(12),
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  historyIcon: {
    width: scale(40),
    height: scale(40),
    backgroundColor: '#2A2A2A',
    borderRadius: scale(20),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  historyIconText: {
    fontSize: scale(20),
  },
  historyTitle: {
    flex: 1,
    fontSize: typography.body1,
    fontWeight: '600',
    color: colors.text.primary,
  },
});

export default Payment;