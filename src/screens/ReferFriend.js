// src/screens/ReferFriend.js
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
import { Image } from 'expo-image';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, typography, scale, verticalScale, shadow, screen } from '../utils/metrics';
import { useNetwork } from '../utils/NetworkContext';

export default function ReferFriend() {
  const navigation = useNavigation();
  const { isConnected, isInternetReachable } = useNetwork();

 // src/screens/ReferFriend.js - Update handleBack function

const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('CustomerProfile'); // Fallback to profile
    }
  };

  const handleGetStarted = () => {
    if (!isConnected || isInternetReachable === false) {
      Alert.alert('No Connection', 'Sharing requires an internet connection.', [{ text: 'OK' }]);
      return;
    }
    Alert.alert('Share Referral Link', 'Referral link sharing feature coming soon!');
  };

  const handleLearnMore = (offerIndex) => {
    Alert.alert('Offer Details', `Details for offer ${offerIndex + 1} coming soon!`);
  };

  const activeOffers = [
    {
      id: 1,
      icon: '🎁',
      title: 'Refer a friend to ride and see rewards',
      description: 'Share your code and both get rewards',
    },
    {
      id: 2,
      icon: '🎁',
      title: 'Refer a friend to ride and see rewards',
      description: 'Invite friends to join and earn together',
    },
    {
      id: 3,
      icon: '🎁',
      title: 'Refer a friend to ride and see rewards',
      description: 'Get bonuses when friends complete rides',
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Refer a Friend</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Text style={styles.heroLabel}>Invite Friends</Text>
          
          <View style={styles.heroImageContainer}>
            <Image
              source={require('../../assets/cB.jpg')} // Using one of your car images
              style={styles.heroImage}
              contentFit="cover"
              cachePolicy="memory-disk"
            />
            <View style={styles.heroOverlay} />
          </View>

          <View style={styles.heroContent}>
            <Text style={styles.heroTitle}>Refer in Wichita:</Text>
            <Text style={styles.heroSubtitle}>Get 50% off 1 ride</Text>
            <Text style={styles.termsText}>Terms apply</Text>
            
            <TouchableOpacity 
              style={styles.getStartedButton}
              onPress={handleGetStarted}
              activeOpacity={0.8}
            >
              <Text style={styles.getStartedText}>Get Started</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Active Offers Section */}
        <View style={styles.offersSection}>
          <Text style={styles.sectionTitle}>Active Offers</Text>
          
          {activeOffers.map((offer, index) => (
            <View key={offer.id} style={styles.offerCard}>
              <View style={styles.offerIconContainer}>
                <Text style={styles.offerIcon}>{offer.icon}</Text>
              </View>
              
              <View style={styles.offerContent}>
                <Text style={styles.offerTitle}>{offer.title}</Text>
              </View>
              
              <TouchableOpacity 
                style={styles.learnMoreButton}
                onPress={() => handleLearnMore(index)}
                activeOpacity={0.7}
              >
                <Text style={styles.learnMoreText}>Learn More</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Footer Text */}
        <Text style={styles.footerText}>Offers subject to change</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1A1A',
  },
  backButton: {
    width: scale(40),
    height: scale(40),
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: scale(28),
    color: colors.text.primary,
    fontWeight: '400',
  },
  headerTitle: {
    fontSize: typography.h4,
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
    position: 'relative',
    marginBottom: spacing.xl,
  },
  heroLabel: {
    fontSize: typography.h2,
    fontWeight: '700',
    color: colors.text.primary,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    marginBottom: spacing.md,
  },
  heroImageContainer: {
    width: '100%',
    height: verticalScale(280),
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  heroContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  heroTitle: {
    fontSize: typography.display1,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.xs,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  heroSubtitle: {
    fontSize: typography.display1,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.xs,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  termsText: {
    fontSize: typography.body2,
    color: colors.text.secondary,
    marginBottom: spacing.lg,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  getStartedButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: scale(8),
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    alignSelf: 'flex-start',
    ...shadow(6),
  },
  getStartedText: {
    fontSize: typography.button,
    fontWeight: '700',
    color: colors.text.primary,
    letterSpacing: 0.5,
  },
  offersSection: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.h3,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.lg,
  },
  offerCard: {
    backgroundColor: '#1A1A1A',
    borderRadius: scale(12),
    padding: spacing.lg,
    marginBottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  offerIconContainer: {
    width: scale(56),
    height: scale(56),
    backgroundColor: '#8B5CF6',
    borderRadius: scale(12),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  offerIcon: {
    fontSize: scale(28),
  },
  offerContent: {
    flex: 1,
    marginRight: spacing.md,
  },
  offerTitle: {
    fontSize: typography.body1,
    fontWeight: '600',
    color: colors.text.primary,
    lineHeight: typography.lineHeight(typography.body1),
  },
  learnMoreButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#8B5CF6',
    borderRadius: scale(8),
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  learnMoreText: {
    fontSize: typography.body2,
    fontWeight: '700',
    color: '#8B5CF6',
    letterSpacing: 0.5,
  },
  footerText: {
    fontSize: typography.caption,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
});