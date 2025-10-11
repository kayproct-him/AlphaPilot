// src/screens/CustomerHome.js - COMPLETE WITH ROLE GUARD
import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  Alert,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, typography, scale, verticalScale, shadow } from '../utils/metrics';
import { useNetwork } from '../utils/NetworkContext';
import { useRoleGuard } from '../hooks/useRoleGuard';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Card dimensions - defined outside component for consistency
const DRIVE_CARD_WIDTH = SCREEN_WIDTH * 0.68;
const DRIVE_CARD_HEIGHT = verticalScale(390);

const PERK_CARD_WIDTH = SCREEN_WIDTH * 0.75;
const PERK_CARD_HEIGHT = verticalScale(380);

export default function CustomerHome() {
  const navigation = useNavigation();
  const [dealershipInput, setDealershipInput] = useState('');
  const [selectedPerks, setSelectedPerks] = useState([]);
  const [selectedPromotions, setSelectedPromotions] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  
  const { isConnected, isInternetReachable } = useNetwork();
  const { isAuthorized, isLoading } = useRoleGuard('customer');

  const homeIcon = require('../../assets/icons/home2x.png');
  const searchIcon = require('../../assets/icons/search2x.png');
  const clockIcon = require('../../assets/icons/history2x.png');
  const addIcon = require('../../assets/icons/add2x.png');
  const menuIcon = require('../../assets/icons/menu2x.png');
  const userIcon = require('../../assets/icons/user2x.png');

  const recentTestDrives = useMemo(() => [
    {
      id: 1,
      car: '2024 Tesla Model S',
      dealership: 'Tesla Downtown',
      address: 'San Francisco, CA',
      date: 'Sep 20, 2024',
      rating: '5/5',
      status: 'completed',
      image: require('../../assets/cA.jpg')
    },
    {
      id: 2,
      car: '2024 BMW X5',
      dealership: 'BMW of Manhattan',
      address: 'New York, NY',
      date: 'Sep 17, 2024',
      rating: '4/5',
      status: 'completed',
      image: require('../../assets/cB.jpg')
    },
    {
      id: 3,
      car: '2024 Audi Q7',
      dealership: 'Audi Center',
      address: 'Los Angeles, CA',
      date: 'Sep 13, 2024',
      rating: '5/5',
      status: 'completed',
      image: require('../../assets/cC.jpg')
    },
  ], []);

  const perks = useMemo(() => [
    { id: 1, title: 'Vehicle Performance Audit', description: 'Comprehensive 47-Point Diagnostic Report detailing mechanical and structural integrity.', price: '$25', icon: '🛡️' },
    { id: 2, title: 'OBD Scan', description: 'Diagnostic reading & health report', price: '$15', icon: '🔧' },
    { id: 3, title: 'Extended Drive', description: 'Up to 3 hours test drive time', price: '$40', icon: '⏱️' },
    { id: 4, title: 'Delivery Service', description: 'Car delivered to your location', price: '$35', icon: '🚗' },
    { id: 5, title: 'Premium Wash', description: 'Car wash before pickup', price: '$20', icon: '💧' },
    { id: 6, title: 'Night Drive', description: 'Extended hours test drive', price: '$30', icon: '🌙' },
    { id: 7, title: 'Insurance Check', description: 'Verify insurance coverage', price: '$10', icon: '📋' }
  ], []);

  const promotions = useMemo(() => [
    { id: 1, label: 'EXCLUSIVE REFERRAL PROGRAM', title: 'Refer a Friend', subtitle: 'Earn a $10 credit for every successful referral who completes their first service.', icon: '👥', buttonText: 'SHARE LINK', code: null },
    { id: 2, label: 'WELCOME BONUS OFFER', title: 'First 3 Drives', subtitle: 'Use code WELCOME20 to receive an exclusive 20% discount on your initial three service drives.', icon: '🔑', buttonText: 'COPY CODE', code: 'WELCOME20' }
  ], []);

  const sections = useMemo(() => [
    { type: 'header', id: 'header' },
    { type: 'search', id: 'search' },
    { type: 'recentDrivesTitle', id: 'recentDrivesTitle' },
    { type: 'recentDrives', id: 'recentDrives' },
    { type: 'perksTitle', id: 'perksTitle' },
    { type: 'perks', id: 'perks' },
    { type: 'promotionsTitle', id: 'promotionsTitle' },
    ...promotions.map(promo => ({ type: 'promotion', id: `promo-${promo.id}`, data: promo })),
    ...(selectedPerks.length > 0 ? [{ type: 'bookNow', id: 'bookNow' }] : []),
  ], [promotions, selectedPerks.length]);

  const togglePerkSelection = useCallback((perkId) => {
    setSelectedPerks(prevPerks => 
      prevPerks.includes(perkId)
        ? prevPerks.filter(id => id !== perkId)
        : [...prevPerks, perkId]
    );
  }, []);

  const togglePromotionSelection = useCallback((promoId) => {
    setSelectedPromotions(prevPromos =>
      prevPromos.includes(promoId)
        ? prevPromos.filter(id => id !== promoId)
        : [...prevPromos, promoId]
    );
  }, []);

  const handlePromotionAction = useCallback((promo) => {
    if (promo.code) {
      Alert.alert('Code Copied', `${promo.code} has been copied to your clipboard!`);
    } else {
      if (!isConnected || isInternetReachable === false) {
        Alert.alert('No Connection', 'Sharing requires an internet connection.', [{ text: 'OK' }]);
        return;
      }
      Alert.alert('Share', 'Referral link sharing feature coming soon!');
    }
  }, [isConnected, isInternetReachable]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setRefreshing(false);
  }, []);

  const handleOpenProfile = useCallback(() => {
    navigation.navigate('CustomerProfile');
  }, [navigation]);

  const handleBookNow = useCallback(() => {
    if (selectedPerks.length === 0) {
      Alert.alert('No Services Selected', 'Please select at least one service to continue.');
      return;
    }

    const selectedPerkItems = perks.filter(p => selectedPerks.includes(p.id));
    const total = selectedPerkItems.reduce((sum, perk) => {
      return sum + parseFloat(perk.price.replace('$', ''));
    }, 0);

    Alert.alert(
      'Confirm Booking',
      `Total: $${total.toFixed(2)}\n\nSelected services:\n${selectedPerkItems.map(p => `• ${p.title}`).join('\n')}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Book Now',
          onPress: () => {
            Alert.alert('Success', 'Booking feature coming soon!');
            setSelectedPerks([]);
            setSelectedPromotions([]);
          }
        }
      ]
    );
  }, [selectedPerks, perks]);

  const renderDriveCard = useCallback(({ item }) => (
    <View style={styles.driveCard}>
      <View style={styles.carImageContainer}>
        <Image 
          source={item.image} 
          style={styles.carImage}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
        />
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{item.car}</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>📍</Text>
          <Text style={styles.infoText}>{item.dealership}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>🏙️</Text>
          <Text style={styles.infoText}>{item.address}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>📅</Text>
          <Text style={styles.infoText}>{item.date}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>⭐</Text>
          <Text style={styles.infoText}>{item.rating}</Text>
        </View>
        <TouchableOpacity style={styles.viewDetailsButton} activeOpacity={0.6}>
          <Text style={styles.viewDetailsText}>View Details</Text>
        </TouchableOpacity>
      </View>
    </View>
  ), []);

  const renderPerkCard = useCallback(({ item }) => {
    const isSelected = selectedPerks.includes(item.id);
    return (
      <TouchableOpacity 
        style={[styles.perkCard, isSelected && styles.perkCardSelected]} 
        activeOpacity={0.8} 
        onPress={() => togglePerkSelection(item.id)}
      >
        <View style={[styles.perkIconContainer, isSelected && styles.perkIconContainerSelected]}>
          <Text style={styles.perkIconEmoji}>{item.icon}</Text>
        </View>
        <View style={styles.perkContent}>
          <Text style={styles.perkTitle}>{item.title}</Text>
          <Text style={styles.perkDescription}>{item.description}</Text>
          <View style={styles.perkPriceSection}>
            <View style={styles.perkPriceContainer}>
              <Text style={styles.perkCostLabel}>Upgrade Cost</Text>
              <Text style={styles.perkPrice}>
                {item.price} <Text style={styles.perkCurrency}>USD</Text>
              </Text>
            </View>
            <View style={[styles.perkSelectButton, isSelected && styles.perkSelectButtonActivated]}>
              <Text style={[styles.perkSelectText, isSelected && styles.perkSelectTextActivated]}>
                {isSelected ? 'SELECTED' : 'SELECT'}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  }, [selectedPerks, togglePerkSelection]);

  const renderItem = useCallback(({ item }) => {
    switch (item.type) {
      case 'header':
        return (
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Test Drive the Future,</Text>
            <Text style={styles.headerTitle}>From Anywhere.</Text>
            <Text style={styles.headerSubtitle}>Book cars to test drive without leaving home — effortless and on your terms.</Text>
          </View>
        );

      case 'search':
        return (
          <View style={styles.inputContainer}>
            <View style={styles.inputBox}>
              <Image 
                source={searchIcon} 
                style={styles.searchIconImage}
                contentFit="contain"
                cachePolicy="memory-disk"
              />
              <TextInput 
                style={styles.textInput} 
                placeholder="Search dealerships" 
                placeholderTextColor="#AAAAAA" 
                value={dealershipInput} 
                onChangeText={setDealershipInput} 
              />
            </View>
          </View>
        );

      case 'recentDrivesTitle':
        return (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Test Drives</Text>
          </View>
        );

      case 'recentDrives':
        return (
          <View style={[styles.horizontalListWrapper, { height: DRIVE_CARD_HEIGHT }]}>
            <FlashList
              data={recentTestDrives}
              renderItem={renderDriveCard}
              keyExtractor={(item) => item.id.toString()}
              estimatedItemSize={DRIVE_CARD_WIDTH}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalScrollContent}
              drawDistance={SCREEN_WIDTH * 2}
              estimatedListSize={{ 
                width: SCREEN_WIDTH, 
                height: DRIVE_CARD_HEIGHT 
              }}
              overrideItemLayout={(layout, item, index) => {
                layout.size = DRIVE_CARD_WIDTH + spacing.md;
                layout.offset = index * (DRIVE_CARD_WIDTH + spacing.md) + spacing.lg;
              }}
            />
          </View>
        );

      case 'perksTitle':
        return (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Enhance Your Experience</Text>
          </View>
        );

      case 'perks':
        return (
          <View style={[styles.horizontalListWrapper, { height: PERK_CARD_HEIGHT }]}>
            <FlashList
              data={perks}
              renderItem={renderPerkCard}
              keyExtractor={(item) => item.id.toString()}
              estimatedItemSize={PERK_CARD_WIDTH}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalScrollContent}
              drawDistance={SCREEN_WIDTH * 2}
              estimatedListSize={{ 
                width: SCREEN_WIDTH, 
                height: PERK_CARD_HEIGHT 
              }}
              overrideItemLayout={(layout, item, index) => {
                layout.size = PERK_CARD_WIDTH + spacing.md;
                layout.offset = index * (PERK_CARD_WIDTH + spacing.md) + spacing.lg;
              }}
            />
          </View>
        );

      case 'promotionsTitle':
        return (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Promotions & Rewards</Text>
          </View>
        );

      case 'promotion':
        const promo = item.data;
        const isSelected = selectedPromotions.includes(promo.id);
        return (
          <View style={styles.promotionsContainer}>
            <TouchableOpacity 
              style={[styles.promoCard, isSelected && styles.promoCardSelected]} 
              activeOpacity={0.8} 
              onPress={() => togglePromotionSelection(promo.id)}
            >
              <View style={[styles.promoIconContainer, isSelected && styles.promoIconContainerSelected]}>
                <Text style={styles.promoIconEmoji}>{promo.icon}</Text>
              </View>
              <View style={styles.promoContentContainer}>
                <Text style={styles.promoLabel}>{promo.label}</Text>
                <Text style={styles.promoMainTitle}>{promo.title}</Text>
                <Text style={styles.promoDescription}>{promo.subtitle}</Text>
                {promo.code && (
                  <View style={styles.promoCodeContainer}>
                    <Text style={styles.promoCodeLabel}>CODE :</Text>
                    <Text style={styles.promoCodeText}>{promo.code}</Text>
                  </View>
                )}
                <TouchableOpacity 
                  style={styles.promoActionButton} 
                  activeOpacity={0.7} 
                  onPress={() => handlePromotionAction(promo)}
                >
                  <Text style={styles.promoActionText}>{promo.buttonText}</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </View>
        );

      case 'bookNow':
        return (
          <View style={styles.bookingSection}>
            <TouchableOpacity 
              style={styles.bookNowButton}
              onPress={handleBookNow}
              activeOpacity={0.8}
            >
              <Text style={styles.bookNowText}>
                Book Now ({selectedPerks.length} service{selectedPerks.length > 1 ? 's' : ''})
              </Text>
            </TouchableOpacity>
          </View>
        );

      default:
        return null;
    }
  }, [
    dealershipInput,
    recentTestDrives,
    perks,
    selectedPerks,
    selectedPromotions,
    renderDriveCard,
    renderPerkCard,
    togglePromotionSelection,
    handlePromotionAction,
    handleBookNow,
  ]);

  // ✅ ROLE GUARD: Show loading while checking authorization
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <StatusBar barStyle="light-content" backgroundColor="#000000" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Verifying access...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ✅ ROLE GUARD: Don't render if not authorized (hook will redirect)
  if (!isAuthorized) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      <FlashList
        data={sections}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        estimatedItemSize={200}
        onRefresh={handleRefresh}
        refreshing={refreshing}
        contentContainerStyle={styles.flashListContent}
      />

      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} activeOpacity={0.7}>
          <Image 
            source={homeIcon} 
            style={styles.navIconImage}
            contentFit="contain"
            cachePolicy="memory"
          />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} activeOpacity={0.7}>
          <Image 
            source={clockIcon} 
            style={styles.navIconImage}
            contentFit="contain"
            cachePolicy="memory"
          />
        </TouchableOpacity>
        <View style={styles.navItem}>
          <View style={styles.fab}>
            <TouchableOpacity style={styles.fabButton} activeOpacity={0.7}>
              <Image 
                source={addIcon} 
                style={styles.fabIconImage}
                contentFit="contain"
                cachePolicy="memory"
              />
            </TouchableOpacity>
          </View>
        </View>
        <TouchableOpacity style={styles.navItem} activeOpacity={0.7}>
          <Image 
            source={menuIcon} 
            style={styles.navIconImage}
            contentFit="contain"
            cachePolicy="memory"
          />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.navItem} 
          onPress={handleOpenProfile}
          activeOpacity={0.7}
        >
          <Image 
            source={userIcon} 
            style={styles.navIconImage}
            contentFit="contain"
            cachePolicy="memory"
          />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: typography.body1,
    color: colors.text.secondary,
    marginTop: spacing.md,
  },
  flashListContent: {
    paddingBottom: spacing.xl * 2,
  },
  header: { 
    paddingHorizontal: spacing.lg, 
    paddingTop: spacing.xl,
    paddingBottom: spacing.md 
  },
  headerTitle: { 
    fontSize: typography.h1,
    fontWeight: 'bold',
    color: colors.text.primary,
    lineHeight: typography.lineHeight(typography.h1),
  },
  headerSubtitle: { 
    fontSize: typography.body1,
    color: colors.text.secondary, 
    marginTop: spacing.sm,
    lineHeight: typography.lineHeight(typography.body1),
  },
  inputContainer: { 
    paddingHorizontal: spacing.lg, 
    marginBottom: spacing.lg 
  },
  inputBox: { 
    height: verticalScale(56),
    backgroundColor: colors.surface.default,
    borderRadius: scale(8),
    borderWidth: 2,
    borderColor: colors.border.default,
    flexDirection: 'row', 
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  searchIconImage: { 
    width: scale(18), 
    height: scale(18), 
    marginRight: spacing.sm 
  },
  textInput: { 
    flex: 1, 
    fontSize: typography.body1, 
    color: colors.text.primary, 
    height: '100%' 
  },
  section: { 
    marginBottom: spacing.md,
    marginTop: spacing.lg,
  },
  sectionTitle: { 
    fontSize: typography.h3,
    fontWeight: '600',
    color: colors.text.primary,
    paddingHorizontal: spacing.lg, 
  },
  horizontalListWrapper: {
    marginBottom: spacing.xl,
  },
  horizontalScrollContent: { 
    paddingLeft: spacing.lg, 
    paddingRight: spacing.sm,
  },
  driveCard: { 
    backgroundColor: colors.surface.default, 
    borderRadius: scale(12), 
    borderWidth: 1, 
    borderColor: colors.border.default, 
    width: DRIVE_CARD_WIDTH,
    height: DRIVE_CARD_HEIGHT - spacing.lg,
    marginRight: spacing.md, 
    overflow: 'hidden' 
  },
  carImageContainer: { 
    width: '100%', 
    height: verticalScale(140), 
    position: 'relative' 
  },
  carImage: { 
    width: '100%', 
    height: '100%' 
  },
  statusBadge: { 
    position: 'absolute', 
    top: spacing.sm, 
    right: spacing.sm, 
    backgroundColor: '#4CAF50', 
    paddingHorizontal: spacing.sm, 
    paddingVertical: spacing.xs, 
    borderRadius: scale(4) 
  },
  statusText: { 
    fontSize: typography.caption, 
    color: '#FFFFFF', 
    fontWeight: '600', 
    textTransform: 'capitalize' 
  },
  cardContent: { 
    padding: spacing.md,
    flex: 1,
  },
  cardTitle: { 
    fontSize: typography.h6, 
    fontWeight: '700', 
    color: colors.text.primary, 
    marginBottom: spacing.sm 
  },
  infoRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: spacing.xs 
  },
  infoIcon: { 
    fontSize: scale(14), 
    marginRight: spacing.xs, 
    width: scale(20) 
  },
  infoText: { 
    fontSize: typography.body2, 
    color: colors.text.secondary, 
    flex: 1 
  },
  viewDetailsButton: { 
    backgroundColor: colors.surface.elevated, 
    borderRadius: scale(8), 
    paddingVertical: spacing.sm, 
    paddingHorizontal: spacing.md, 
    marginTop: 'auto',
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: colors.border.default 
  },
  viewDetailsText: { 
    fontSize: typography.body2, 
    fontWeight: '600', 
    color: colors.text.primary 
  },
  perkCard: { 
    backgroundColor: '#2A2A2A', 
    borderRadius: scale(12), 
    borderWidth: 2, 
    borderColor: '#3A3A3A', 
    width: PERK_CARD_WIDTH,
    height: PERK_CARD_HEIGHT - spacing.lg,
    marginRight: spacing.md, 
    padding: spacing.lg 
  },
  perkCardSelected: { 
    borderColor: '#FDB022' 
  },
  perkIconContainer: { 
    width: scale(56), 
    height: scale(56), 
    backgroundColor: '#1A1A1A', 
    borderRadius: scale(8), 
    borderWidth: 2, 
    borderColor: '#3A3A3A', 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginBottom: spacing.md 
  },
  perkIconContainerSelected: { 
    borderColor: '#FDB022', 
    backgroundColor: '#1A1A1A' 
  },
  perkIconEmoji: { 
    fontSize: scale(28) 
  },
  perkContent: { 
    flex: 1 
  },
  perkTitle: { 
    fontSize: typography.h5, 
    fontWeight: '700', 
    color: '#FFFFFF', 
    marginBottom: spacing.xs, 
    textTransform: 'uppercase', 
    letterSpacing: 0.5 
  },
  perkDescription: { 
    fontSize: typography.body2, 
    color: '#AAAAAA', 
    lineHeight: typography.lineHeight(typography.body2), 
    marginBottom: spacing.md,
    flexShrink: 1,
  },
  perkPriceSection: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    borderTopWidth: 1, 
    borderTopColor: '#3A3A3A', 
    paddingTop: spacing.md,
    marginTop: 'auto',
  },
  perkPriceContainer: { 
    flex: 1 
  },
  perkCostLabel: { 
    fontSize: typography.caption, 
    color: '#888888', 
    marginBottom: spacing.xs 
  },
  perkPrice: { 
    fontSize: typography.h3, 
    fontWeight: '700', 
    color: '#FDB022' 
  },
  perkCurrency: { 
    fontSize: typography.body2, 
    fontWeight: '400', 
    color: '#AAAAAA' 
  },
  perkSelectButton: { 
    backgroundColor: 'transparent', 
    borderWidth: 2, 
    borderColor: '#FDB022', 
    borderRadius: scale(8), 
    paddingVertical: spacing.sm, 
    paddingHorizontal: spacing.lg, 
    minWidth: scale(110), 
    alignItems: 'center' 
  },
  perkSelectButtonActivated: { 
    backgroundColor: '#FDB022', 
    borderColor: '#FDB022' 
  },
  perkSelectText: { 
    fontSize: typography.body2, 
    fontWeight: '700', 
    color: '#FDB022', 
    letterSpacing: 1 
  },
  perkSelectTextActivated: { 
    color: '#1A1A1A' 
  },
  promotionsContainer: { 
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  promoCard: { 
    backgroundColor: 'transparent', 
    borderRadius: scale(12), 
    borderWidth: 2, 
    borderColor: '#3A3A3A', 
    padding: spacing.lg, 
    flexDirection: 'row' 
  },
  promoCardSelected: { 
    borderColor: '#FDB022' 
  },
  promoIconContainer: { 
    width: scale(64), 
    height: scale(64), 
    backgroundColor: 'transparent', 
    borderRadius: scale(8), 
    borderWidth: 2, 
    borderColor: '#3A3A3A', 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginRight: spacing.md 
  },
  promoIconContainerSelected: { 
    borderColor: '#FDB022' 
  },
  promoIconEmoji: { 
    fontSize: scale(32) 
  },
  promoContentContainer: { 
    flex: 1 
  },
  promoLabel: { 
    fontSize: typography.caption, 
    color: '#FDB022', 
    fontWeight: '700', 
    marginBottom: spacing.xs, 
    letterSpacing: 1 
  },
  promoMainTitle: { 
    fontSize: typography.h4, 
    fontWeight: '700', 
    color: '#FFFFFF', 
    marginBottom: spacing.xs 
  },
  promoDescription: { 
    fontSize: typography.body2, 
    color: '#AAAAAA', 
    lineHeight: typography.lineHeight(typography.body2), 
    marginBottom: spacing.md 
  },
  promoCodeContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#3A3A3A', 
    paddingHorizontal: spacing.md, 
    paddingVertical: spacing.sm, 
    borderRadius: scale(6), 
    marginBottom: spacing.md, 
    alignSelf: 'flex-start' 
  },
  promoCodeLabel: { 
    fontSize: typography.body2, 
    color: '#AAAAAA', 
    marginRight: spacing.sm 
  },
  promoCodeText: { 
    fontSize: typography.body2, 
    color: '#FDB022', 
    fontWeight: '700' 
  },
  promoActionButton: { 
    backgroundColor: '#FDB022', 
    borderRadius: scale(8), 
    paddingVertical: spacing.sm, 
    paddingHorizontal: spacing.lg, 
    alignSelf: 'flex-start' 
  },
  promoActionText: { 
    fontSize: typography.body2, 
    fontWeight: '700', 
    color: '#1A1A1A', 
    letterSpacing: 1 
  },
  bookingSection: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  bookNowButton: {
    backgroundColor: colors.secondary,
    borderRadius: scale(12),
    paddingVertical: spacing.lg,
    alignItems: 'center',
    ...shadow(6),
  },
  bookNowText: {
    fontSize: typography.h4,
    fontWeight: '700',
    color: colors.text.primary,
    letterSpacing: 0.5,
  },
  bottomNav: { 
    flexDirection: 'row',
    alignItems: 'center',
    height: verticalScale(64),
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface.elevated,
    borderTopWidth: 1,
    borderTopColor: colors.border.default,
    ...shadow(4),
  },
  navItem: { 
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: scale(48),
    minWidth: scale(48),
  },
  navIconImage: { 
    width: scale(24), 
    height: scale(24) 
  },
  fab: { 
    width: scale(56),
    height: scale(56),
    position: 'relative',
    marginTop: -scale(28), // Elevate above nav bar
  },
  fabButton: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.secondary,
    borderRadius: scale(28),
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow(8),
    borderWidth: 3,
    borderColor: colors.background.primary,
  },
  fabIconImage: { 
    width: scale(28), 
    height: scale(28),
    tintColor: colors.text.primary,
  },
});
