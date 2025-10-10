// src/screens/GiftCards.js
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  TextInput,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, typography, scale, shadow } from '../utils/metrics';

function GiftCards() {
  const navigation = useNavigation();
  const [giftCardCode, setGiftCardCode] = useState('');
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [balance] = useState(0.00);

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('CustomerProfile');
    }
  };

  const handleBuyGiftCard = () => {
    if (selectedAmount) {
      Alert.alert('Buy Gift Card', `Purchase $${selectedAmount} gift card feature coming soon!`);
    } else {
      Alert.alert('Select Amount', 'Please select a gift card amount first.');
    }
  };

  const handleRedeem = () => {
    if (giftCardCode.trim()) {
      Alert.alert('Redeem', `Redeeming gift card code: ${giftCardCode}`);
      setGiftCardCode('');
    } else {
      Alert.alert('Enter Code', 'Please enter a gift card code to redeem.');
    }
  };

  const amounts = [
    { id: 1, value: 25 },
    { id: 2, value: 50 },
    { id: 3, value: 100 },
    { id: 4, value: 150 },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Gift Cards</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.sendCardSection}>
          <View style={styles.sendCardHeader}>
            <View style={styles.giftIconContainer}>
              <Text style={styles.giftIcon}>🎁</Text>
            </View>
            <Text style={styles.sendCardTitle}>Send a Gift Card</Text>
          </View>
          <Text style={styles.sendCardDescription}>
            Give the gift of rides to friends and family
          </Text>

          <TouchableOpacity
            style={styles.buyButton}
            onPress={handleBuyGiftCard}
            activeOpacity={0.8}
          >
            <Text style={styles.buyButtonText}>Buy Gift Card</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>REDEEM GIFT CARD</Text>

          <View style={styles.redeemCard}>
            <View style={styles.redeemHeader}>
              <View style={styles.cardIconContainer}>
                <Text style={styles.cardIcon}>💳</Text>
              </View>
              <Text style={styles.redeemTitle}>Enter Code</Text>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Enter gift card code"
              placeholderTextColor={colors.text.tertiary}
              value={giftCardCode}
              onChangeText={setGiftCardCode}
              autoCapitalize="characters"
            />

            <TouchableOpacity
              style={styles.redeemButton}
              onPress={handleRedeem}
              activeOpacity={0.8}
            >
              <Text style={styles.redeemButtonText}>Redeem</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AVAILABLE AMOUNTS</Text>

          <View style={styles.amountsGrid}>
            {amounts.map((amount) => (
              <TouchableOpacity
                key={amount.id}
                style={[
                  styles.amountCard,
                  selectedAmount === amount.value && styles.amountCardSelected,
                ]}
                onPress={() => setSelectedAmount(amount.value)}
                activeOpacity={0.7}
              >
                <Text style={styles.amountText}>${amount.value}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.balanceSection}>
          <Text style={styles.balanceTitle}>Your Gift Card Balance</Text>
          <Text style={styles.balanceAmount}>${balance.toFixed(2)}</Text>
          <Text style={styles.balanceNote}>
            Redeem a gift card to see your balance here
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
  sendCardSection: {
    backgroundColor: '#3A2A5A',
    borderRadius: scale(16),
    padding: spacing.xl,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: '#4A3A6A',
  },
  sendCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  giftIconContainer: {
    width: scale(40),
    height: scale(40),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  giftIcon: {
    fontSize: scale(28),
  },
  sendCardTitle: {
    fontSize: typography.h4,
    fontWeight: '700',
    color: colors.text.primary,
  },
  sendCardDescription: {
    fontSize: typography.body2,
    color: colors.text.secondary,
    lineHeight: typography.lineHeight(typography.body2),
    marginBottom: spacing.lg,
  },
  buyButton: {
    backgroundColor: colors.primary,
    borderRadius: scale(12),
    paddingVertical: spacing.lg,
    alignItems: 'center',
    ...shadow(6),
  },
  buyButtonText: {
    fontSize: typography.h5,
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
    marginBottom: spacing.lg,
  },
  redeemCard: {
    backgroundColor: colors.surface.default,
    borderRadius: scale(12),
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  redeemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  cardIconContainer: {
    width: scale(32),
    height: scale(32),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  cardIcon: {
    fontSize: scale(24),
  },
  redeemTitle: {
    fontSize: typography.h5,
    fontWeight: '700',
    color: colors.text.primary,
  },
  input: {
    backgroundColor: '#1A1A1A',
    borderRadius: scale(8),
    padding: spacing.md,
    fontSize: typography.body1,
    color: colors.text.primary,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  redeemButton: {
    backgroundColor: '#1A1A1A',
    borderRadius: scale(8),
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  redeemButtonText: {
    fontSize: typography.button,
    fontWeight: '700',
    color: colors.text.primary,
  },
  amountsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginRight: -spacing.md,
  },
  amountCard: {
    width: `${(100 - 3) / 2}%`,
    aspectRatio: 2,
    backgroundColor: colors.surface.default,
    borderRadius: scale(12),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  amountCardSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
    backgroundColor: '#2A1A3A',
  },
  amountText: {
    fontSize: typography.h3,
    fontWeight: '700',
    color: colors.text.primary,
  },
  balanceSection: {
    backgroundColor: colors.surface.default,
    borderRadius: scale(12),
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  balanceTitle: {
    fontSize: typography.h5,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.lg,
  },
  balanceAmount: {
    fontSize: typography.display1,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  balanceNote: {
    fontSize: typography.body2,
    color: colors.text.secondary,
    lineHeight: typography.lineHeight(typography.body2),
  },
});

export default GiftCards;