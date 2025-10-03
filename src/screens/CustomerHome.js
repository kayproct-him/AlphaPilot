// src/screens/CustomerHome.js
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Animated,
  Image,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context'; // ADD THIS LINE
import { supabase } from '../../supabaseConfig';
import { useMobileTheme, createMobileStyles } from '../utils/MobileTheme';
import { useNetwork } from '../utils/NetworkContext';
import { mutateSafe } from '../utils/SupabaseClient';
import { saveData, loadData } from '../utils/StorageUtils';
import CustomerProfile from './CustomerProfile';


export default function CustomerHome() {
  const [dealershipInput, setDealershipInput] = useState('');
  const [selectedPerks, setSelectedPerks] = useState([]);
  const [selectedPromotions, setSelectedPromotions] = useState([]);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  
  const { isConnected, isInternetReachable } = useNetwork();
  const theme = useMobileTheme();
  const styles = createStyles(theme);

  const homeIcon = require('../../assets/icons/home2x.png');
  const searchIcon = require('../../assets/icons/search2x.png');
  const clockIcon = require('../../assets/icons/history2x.png');
  const addIcon = require('../../assets/icons/add2x.png');
  const menuIcon = require('../../assets/icons/menu2x.png');
  const userIcon = require('../../assets/icons/user2x.png');

  const recentTestDrives = [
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
  ];

  const perks = [
    { id: 1, title: 'Vehicle Performance Audit', description: 'Comprehensive 47-Point Diagnostic Report detailing mechanical and structural integrity.', price: '$25', icon: '🛡️' },
    { id: 2, title: 'OBD Scan', description: 'Diagnostic reading & health report', price: '$15', icon: '🔧' },
    { id: 3, title: 'Extended Drive', description: 'Up to 3 hours test drive time', price: '$40', icon: '⏱️' },
    { id: 4, title: 'Delivery Service', description: 'Car delivered to your location', price: '$35', icon: '🚗' },
    { id: 5, title: 'Premium Wash', description: 'Car wash before pickup', price: '$20', icon: '💧' },
    { id: 6, title: 'Night Drive', description: 'Extended hours test drive', price: '$30', icon: '🌙' },
    { id: 7, title: 'Insurance Check', description: 'Verify insurance coverage', price: '$10', icon: '📋' }
  ];

  const promotions = [
    { id: 1, label: 'EXCLUSIVE REFERRAL PROGRAM', title: 'Refer a Friend', subtitle: 'Earn a $10 credit for every successful referral who completes their first service.', icon: '👥', buttonText: 'SHARE LINK', code: null },
    { id: 2, label: 'WELCOME BONUS OFFER', title: 'First 3 Drives', subtitle: 'Use code WELCOME20 to receive an exclusive 20% discount on your initial three service drives.', icon: '🔑', buttonText: 'COPY CODE', code: 'WELCOME20' }
  ];

  useEffect(() => {
    const loadSavedSelections = async () => {
      try {
        setIsLoadingData(true);
        const savedPerks = await loadData('selectedPerks', []);
        const savedPromos = await loadData('selectedPromotions', []);
        
        if (savedPerks.length > 0) {
          setSelectedPerks(savedPerks);
        }
        
        if (savedPromos.length > 0) {
          setSelectedPromotions(savedPromos);
        }
      } catch (error) {
        console.error('Error loading saved selections:', error);
      } finally {
        setIsLoadingData(false);
      }
    };
    
    loadSavedSelections();
  }, []);

  useEffect(() => {
    if (!isLoadingData && selectedPerks.length > 0) {
      saveData('selectedPerks', selectedPerks);
    }
  }, [selectedPerks, isLoadingData]);

  useEffect(() => {
    if (!isLoadingData && selectedPromotions.length > 0) {
      saveData('selectedPromotions', selectedPromotions);
    }
  }, [selectedPromotions, isLoadingData]);

  const togglePerkSelection = (perkId) => {
    setSelectedPerks(prevPerks => 
      prevPerks.includes(perkId)
        ? prevPerks.filter(id => id !== perkId)
        : [...prevPerks, perkId]
    );
  };

  const togglePromotionSelection = (promoId) => {
    setSelectedPromotions(prevPromos =>
      prevPromos.includes(promoId)
        ? prevPromos.filter(id => id !== promoId)
        : [...prevPromos, promoId]
    );
  };

  const handleDealershipInputChange = (text) => {
    setDealershipInput(text);
  };

  const handlePromotionAction = (promo) => {
    if (promo.code) {
      Alert.alert('Code Copied', `${promo.code} has been copied to your clipboard!`);
    } else {
      if (!isConnected || isInternetReachable === false) {
        Alert.alert('No Connection', 'Sharing requires an internet connection.', [{ text: 'OK' }]);
        return;
      }
      Alert.alert('Share', 'Referral link sharing feature coming soon!');
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setRefreshing(false);
  };

  const renderSkeletonCard = (index) => (
    <View key={`skeleton-${index}`} style={styles.driveCard}>
      <View style={[styles.carImageContainer, styles.skeletonBox]} />
      <View style={styles.cardContent}>
        <View style={[styles.skeletonText, { width: '80%', marginBottom: 8 }]} />
        <View style={[styles.skeletonText, { width: '60%', marginBottom: 4 }]} />
        <View style={[styles.skeletonText, { width: '70%', marginBottom: 4 }]} />
        <View style={[styles.skeletonText, { width: '50%', marginBottom: 4 }]} />
        <View style={[styles.skeletonText, { width: '40%', marginBottom: 12 }]} />
        <View style={[styles.skeletonButton, { marginTop: 8 }]} />
      </View>
    </View>
  );

  if (showProfile) {
    return <CustomerProfile onBack={() => setShowProfile(false)} />;
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.background.primary} />
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scrollContent}
        refreshing={refreshing}
        onRefresh={handleRefresh}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Test Drive the Future,</Text>
          <Text style={styles.headerTitle}>From Anywhere.</Text>
          <Text style={styles.headerSubtitle}>Book cars to test drive without leaving home — effortless and on your terms.</Text>
        </View>

        <View style={styles.inputContainer}>
          <View style={styles.inputBox}>
            <Image source={searchIcon} style={styles.searchIconImage} />
            <TextInput 
              style={styles.textInput} 
              placeholder="Search dealerships" 
              placeholderTextColor={theme.colors.text.secondary} 
              value={dealershipInput} 
              onChangeText={handleDealershipInputChange} 
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Test Drives</Text>
          {isLoadingData ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScrollContent}>
              {[0, 1, 2].map(renderSkeletonCard)}
            </ScrollView>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScrollContent}>
              {recentTestDrives.map((drive) => (
                <View key={drive.id} style={styles.driveCard}>
                  <View style={styles.carImageContainer}>
                    <Image source={drive.image} style={styles.carImage} resizeMode="cover" />
                    <View style={styles.statusBadge}>
                      <Text style={styles.statusText}>{drive.status}</Text>
                    </View>
                  </View>
                  <View style={styles.cardContent}>
                    <Text style={styles.cardTitle}>{drive.car}</Text>
                    <View style={styles.infoRow}>
                      <Text style={styles.infoIcon}>📍</Text>
                      <Text style={styles.infoText}>{drive.dealership}</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <Text style={styles.infoIcon}>🏙️</Text>
                      <Text style={styles.infoText}>{drive.address}</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <Text style={styles.infoIcon}>📅</Text>
                      <Text style={styles.infoText}>{drive.date}</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <Text style={styles.infoIcon}>⭐</Text>
                      <Text style={styles.infoText}>{drive.rating}</Text>
                    </View>
                    <TouchableOpacity style={styles.viewDetailsButton} activeOpacity={0.6}>
                      <Text style={styles.viewDetailsText}>View Details</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Enhance Your Experience</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScrollContent}>
            {perks.map((perk) => {
              const isSelected = selectedPerks.includes(perk.id);
              return (
                <TouchableOpacity 
                  key={perk.id} 
                  style={[styles.perkCard, isSelected && styles.perkCardSelected]} 
                  activeOpacity={0.8} 
                  onPress={() => togglePerkSelection(perk.id)}
                >
                  <View style={[styles.perkIconContainer, isSelected && styles.perkIconContainerSelected]}>
                    <Text style={styles.perkIconEmoji}>{perk.icon}</Text>
                  </View>
                  <View style={styles.perkContent}>
                    <Text style={styles.perkTitle}>{perk.title}</Text>
                    <Text style={styles.perkDescription}>{perk.description}</Text>
                    <View style={styles.perkPriceSection}>
                      <View style={styles.perkPriceContainer}>
                        <Text style={styles.perkCostLabel}>Upgrade Cost</Text>
                        <Text style={styles.perkPrice}>
                          {perk.price} <Text style={styles.perkCurrency}>USD</Text>
                        </Text>
                      </View>
                      <View style={[styles.perkSelectButton, isSelected && styles.perkSelectButtonActivated]}>
                        <Text style={[styles.perkSelectText, isSelected && styles.perkSelectTextActivated]}>
                          {isSelected ? 'ACTIVATED' : 'SELECT'}
                        </Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Promotions & Rewards</Text>
          <View style={styles.promotionsContainer}>
            {promotions.map((promo) => {
              const isSelected = selectedPromotions.includes(promo.id);
              return (
                <TouchableOpacity 
                  key={promo.id} 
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
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} activeOpacity={0.7}>
          <Image source={homeIcon} style={styles.navIconImage} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} activeOpacity={0.7}>
          <Image source={clockIcon} style={styles.navIconImage} />
        </TouchableOpacity>
        <View style={styles.navItem}>
          <View style={[styles.fab, { backgroundColor: '#1da2d8' }]}>
            <TouchableOpacity style={styles.fabButton} activeOpacity={0.7}>
              <Image source={addIcon} style={styles.fabIconImage} />
            </TouchableOpacity>
          </View>
        </View>
        <TouchableOpacity style={styles.navItem} activeOpacity={0.7}>
          <Image source={menuIcon} style={styles.navIconImage} />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.navItem} 
          onPress={() => setShowProfile(true)}
          activeOpacity={0.7}
        >
          <Image source={userIcon} style={styles.navIconImage} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (theme) => createMobileStyles((mobileTheme) => {
  const { mobile } = mobileTheme;
  return {
    container: { 
      flex: 1,
      backgroundColor: mobileTheme.colors.background.primary,
    },
    scrollContent: { 
      paddingBottom: mobile.spacing.xl * 2,
    },
    header: { 
      paddingHorizontal: mobile.spacing.lg, 
      paddingTop: mobile.spacing.xl,
      paddingBottom: mobile.spacing.md 
    },
    headerTitle: { 
      ...mobileTheme.components.text.headline, 
      lineHeight: mobile.typography.lineHeight(mobile.typography.h1) 
    },
    headerSubtitle: { 
      ...mobileTheme.components.text.body, 
      color: mobileTheme.colors.text.secondary, 
      marginTop: mobile.spacing.sm 
    },
    inputContainer: { 
      paddingHorizontal: mobile.spacing.lg, 
      marginBottom: mobile.spacing.lg 
    },
    inputBox: { 
      ...mobileTheme.components.input.base, 
      flexDirection: 'row', 
      alignItems: 'center' 
    },
    searchIconImage: { 
      width: mobile.scale(18), 
      height: mobile.scale(18), 
      marginRight: mobile.spacing.sm 
    },
    textInput: { 
      flex: 1, 
      fontSize: mobile.typography.body1, 
      color: mobileTheme.colors.text.primary, 
      height: '100%' 
    },
    section: { 
      marginBottom: mobile.spacing.xl 
    },
    sectionTitle: { 
      ...mobileTheme.components.text.title, 
      paddingHorizontal: mobile.spacing.lg, 
      marginBottom: mobile.spacing.md 
    },
    horizontalScrollContent: { 
      paddingLeft: mobile.spacing.lg, 
      paddingRight: mobile.spacing.sm 
    },
    skeletonBox: {
      backgroundColor: '#2A2A2A',
    },
    skeletonText: {
      height: 14,
      backgroundColor: '#2A2A2A',
      borderRadius: 4,
    },
    skeletonButton: {
      height: 36,
      backgroundColor: '#2A2A2A',
      borderRadius: 8,
    },
    driveCard: { 
      backgroundColor: mobileTheme.colors.surface.default, 
      borderRadius: mobileTheme.borderRadius.lg, 
      borderWidth: mobile.scale(1), 
      borderColor: mobileTheme.colors.border.default, 
      width: mobile.breakpoints.isLarge ? mobile.scale(280) : mobile.scale(260), 
      marginRight: mobile.spacing.md, 
      overflow: 'hidden' 
    },
    carImageContainer: { 
      width: '100%', 
      height: mobile.verticalScale(140), 
      position: 'relative' 
    },
    carImage: { 
      width: '100%', 
      height: '100%' 
    },
    statusBadge: { 
      position: 'absolute', 
      top: mobile.spacing.sm, 
      right: mobile.spacing.sm, 
      backgroundColor: '#4CAF50', 
      paddingHorizontal: mobile.spacing.sm, 
      paddingVertical: mobile.spacing.xs, 
      borderRadius: mobile.scale(4) 
    },
    statusText: { 
      fontSize: mobile.typography.caption, 
      color: '#FFFFFF', 
      fontWeight: '600', 
      textTransform: 'capitalize' 
    },
    cardContent: { 
      padding: mobile.spacing.md 
    },
    cardTitle: { 
      fontSize: mobile.typography.h6, 
      fontWeight: '700', 
      color: mobileTheme.colors.text.primary, 
      marginBottom: mobile.spacing.sm 
    },
    infoRow: { 
      flexDirection: 'row', 
      alignItems: 'center', 
      marginBottom: mobile.spacing.xs 
    },
    infoIcon: { 
      fontSize: mobile.scale(14), 
      marginRight: mobile.spacing.xs, 
      width: mobile.scale(20) 
    },
    infoText: { 
      fontSize: mobile.typography.body2, 
      color: mobileTheme.colors.text.secondary, 
      flex: 1 
    },
    viewDetailsButton: { 
      backgroundColor: mobileTheme.colors.surface.elevated, 
      borderRadius: mobile.scale(8), 
      paddingVertical: mobile.spacing.sm, 
      paddingHorizontal: mobile.spacing.md, 
      marginTop: mobile.spacing.md, 
      alignItems: 'center', 
      borderWidth: mobile.scale(1), 
      borderColor: mobileTheme.colors.border.default 
    },
    viewDetailsText: { 
      fontSize: mobile.typography.body2, 
      fontWeight: '600', 
      color: mobileTheme.colors.text.primary 
    },
    perkCard: { 
      backgroundColor: '#2A2A2A', 
      borderRadius: mobile.scale(12), 
      borderWidth: mobile.scale(2), 
      borderColor: '#3A3A3A', 
      width: mobile.breakpoints.isLarge ? mobile.scale(320) : mobile.scale(300), 
      marginRight: mobile.spacing.md, 
      padding: mobile.spacing.lg 
    },
    perkCardSelected: { 
      borderColor: '#FDB022' 
    },
    perkIconContainer: { 
      width: mobile.scale(56), 
      height: mobile.scale(56), 
      backgroundColor: '#1A1A1A', 
      borderRadius: mobile.scale(8), 
      borderWidth: mobile.scale(2), 
      borderColor: '#3A3A3A', 
      alignItems: 'center', 
      justifyContent: 'center', 
      marginBottom: mobile.spacing.md 
    },
    perkIconContainerSelected: { 
      borderColor: '#FDB022', 
      backgroundColor: '#1A1A1A' 
    },
    perkIconEmoji: { 
      fontSize: mobile.scale(28) 
    },
    perkContent: { 
      flex: 1 
    },
    perkTitle: { 
      fontSize: mobile.typography.h5, 
      fontWeight: '700', 
      color: '#FFFFFF', 
      marginBottom: mobile.spacing.xs, 
      textTransform: 'uppercase', 
      letterSpacing: 0.5 
    },
    perkDescription: { 
      fontSize: mobile.typography.body2, 
      color: '#AAAAAA', 
      lineHeight: mobile.typography.lineHeight(mobile.typography.body2), 
      marginBottom: mobile.spacing.lg 
    },
    perkPriceSection: { 
      flexDirection: 'row', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      borderTopWidth: mobile.scale(1), 
      borderTopColor: '#3A3A3A', 
      paddingTop: mobile.spacing.md 
    },
    perkPriceContainer: { 
      flex: 1 
    },
    perkCostLabel: { 
      fontSize: mobile.typography.caption, 
      color: '#888888', 
      marginBottom: mobile.spacing.xs 
    },
    perkPrice: { 
      fontSize: mobile.typography.h3, 
      fontWeight: '700', 
      color: '#FDB022' 
    },
    perkCurrency: { 
      fontSize: mobile.typography.body2, 
      fontWeight: '400', 
      color: '#AAAAAA' 
    },
    perkSelectButton: { 
      backgroundColor: 'transparent', 
      borderWidth: mobile.scale(2), 
      borderColor: '#FDB022', 
      borderRadius: mobile.scale(8), 
      paddingVertical: mobile.spacing.sm, 
      paddingHorizontal: mobile.spacing.lg, 
      minWidth: mobile.scale(110), 
      alignItems: 'center' 
    },
    perkSelectButtonActivated: { 
      backgroundColor: '#FDB022', 
      borderColor: '#FDB022' 
    },
    perkSelectText: { 
      fontSize: mobile.typography.body2, 
      fontWeight: '700', 
      color: '#FDB022', 
      letterSpacing: 1 
    },
    perkSelectTextActivated: { 
      color: '#1A1A1A' 
    },
    promotionsContainer: { 
      paddingHorizontal: mobile.spacing.lg 
    },
    promoCard: { 
      backgroundColor: 'transparent', 
      borderRadius: mobile.scale(12), 
      borderWidth: mobile.scale(2), 
      borderColor: '#3A3A3A', 
      marginBottom: mobile.spacing.md, 
      padding: mobile.spacing.lg, 
      flexDirection: 'row' 
    },
    promoCardSelected: { 
      borderColor: '#FDB022' 
    },
    promoIconContainer: { 
      width: mobile.scale(64), 
      height: mobile.scale(64), 
      backgroundColor: 'transparent', 
      borderRadius: mobile.scale(8), 
      borderWidth: mobile.scale(2), 
      borderColor: '#3A3A3A', 
      alignItems: 'center', 
      justifyContent: 'center', 
      marginRight: mobile.spacing.md 
    },
    promoIconContainerSelected: { 
      borderColor: '#FDB022' 
    },
    promoIconEmoji: { 
      fontSize: mobile.scale(32) 
    },
    promoContentContainer: { 
      flex: 1 
    },
    promoLabel: { 
      fontSize: mobile.typography.caption, 
      color: '#FDB022', 
      fontWeight: '700', 
      marginBottom: mobile.spacing.xs, 
      letterSpacing: 1 
    },
    promoMainTitle: { 
      fontSize: mobile.typography.h4, 
      fontWeight: '700', 
      color: '#FFFFFF', 
      marginBottom: mobile.spacing.xs 
    },
    promoDescription: { 
      fontSize: mobile.typography.body2, 
      color: '#AAAAAA', 
      lineHeight: mobile.typography.lineHeight(mobile.typography.body2), 
      marginBottom: mobile.spacing.md 
    },
    promoCodeContainer: { 
      flexDirection: 'row', 
      alignItems: 'center', 
      backgroundColor: '#3A3A3A', 
      paddingHorizontal: mobile.spacing.md, 
      paddingVertical: mobile.spacing.sm, 
      borderRadius: mobile.scale(6), 
      marginBottom: mobile.spacing.md, 
      alignSelf: 'flex-start' 
    },
    promoCodeLabel: { 
      fontSize: mobile.typography.body2, 
      color: '#AAAAAA', 
      marginRight: mobile.spacing.sm 
    },
    promoCodeText: { 
      fontSize: mobile.typography.body2, 
      color: '#FDB022', 
      fontWeight: '700' 
    },
    promoActionButton: { 
      backgroundColor: '#FDB022', 
      borderRadius: mobile.scale(8), 
      paddingVertical: mobile.spacing.sm, 
      paddingHorizontal: mobile.spacing.lg, 
      alignSelf: 'flex-start' 
    },
    promoActionText: { 
      fontSize: mobile.typography.body2, 
      fontWeight: '700', 
      color: '#1A1A1A', 
      letterSpacing: 1 
    },
    bottomNav: { 
      ...mobileTheme.components.navigation.container 
    },
    navItem: { 
      ...mobileTheme.components.navigation.item, 
      paddingHorizontal: mobile.spacing.md, 
      paddingVertical: mobile.spacing.xs 
    },
    navIconImage: { 
      width: mobile.scale(24), 
      height: mobile.scale(24) 
    },
    fab: { 
      width: mobile.scale(56),
      height: mobile.scale(56),
      borderRadius: mobile.scale(28),
      alignItems: 'center',
      justifyContent: 'center',
      ...mobile.platformStyles.shadow(6),
    },
    fabButton: { 
      width: '100%', 
      height: '100%', 
      alignItems: 'center', 
      justifyContent: 'center', 
      borderRadius: mobile.scale(28) 
    },
    fabIconImage: { 
      width: mobile.scale(28), 
      height: mobile.scale(28) 
    },
  };
});