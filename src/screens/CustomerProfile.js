// src/screens/CustomerProfile.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { supabase } from '../../supabaseConfig';
import { colors, spacing, typography, scale, shadow } from '../utils/metrics';
import { useNetwork } from '../utils/NetworkContext';
import { mutateSafe } from '../utils/SupabaseClient';
import PhotoPickerModal from '../components/PhotoPickerModal';

export default function CustomerProfile() {
  const navigation = useNavigation();
  const [user, setUser] = useState(null);
  const [showPhotoPicker, setShowPhotoPicker] = useState(false);
  
  const insets = useSafeAreaInsets();
  const { isConnected, isInternetReachable } = useNetwork();

  useEffect(() => {
    const getUser = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error) {
          console.error('Error fetching user:', error);
          return;
        }
        console.log('User loaded in profile:', user?.email);
        setUser(user);
      } catch (error) {
        console.error('Exception fetching user:', error);
      }
    };
    getUser();
  }, []);

  // src/screens/CustomerProfile.js - Update handleBack function

const handleBack = () => {
  if (navigation.canGoBack()) {
    navigation.goBack();
  } else {
    navigation.navigate('CustomerHome'); // Fallback to home
  }
};

  const handleViewProfile = () => {
    navigation.navigate('CustomerViewProfile');
  };

  const handleSignOut = async () => {
    if (!isConnected || isInternetReachable === false) {
      Alert.alert('No Connection', 'Cannot sign out while offline.', [{ text: 'OK' }]);
      return;
    }

    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            const { error } = await mutateSafe(() => supabase.auth.signOut(), {
              maxRetries: 1,
              showError: true
            });
            if (error) console.error('Sign out error:', error);
          }
        }
      ]
    );
  };

 // src/screens/CustomerProfile.js - Around line 77

// Update handleNavigation function - around line 77
const handleNavigation = (screen) => {
  if (screen === 'Notifications') {
    navigation.navigate('Notifications');
  } else if (screen === 'Refer a Friend') {
    navigation.navigate('ReferFriend');
  } else if (screen === 'Ride History') {
    navigation.navigate('RideHistory');
  } else if (screen === 'Payment') {
    navigation.navigate('Payment');
  } else if (screen === 'Settings') {
    navigation.navigate('Settings');
  } else if (screen === 'Help') {
    navigation.navigate('Help');
  } else if (screen === 'Drive with Alpha') {
    navigation.navigate('DriveWithAlpha');
  } else if (screen === 'Donate') {  // ✅ ADD THIS
    navigation.navigate('Donate');
  } else if (screen === 'Gift Cards') {
      navigation.navigate('GiftCards');
    }
};

  const handleTakePhoto = () => {
    setShowPhotoPicker(false);
    Alert.alert('Camera', 'Camera feature coming soon!');
  };

  const handleChooseLibrary = () => {
    setShowPhotoPicker(false);
    Alert.alert('Library', 'Photo library feature coming soon!');
  };

  const accountOptions = [
    { id: 1, icon: '🔔', title: 'Notifications', subtitle: 'Manage your notifications' },
    { id: 2, icon: '🎁', title: 'Refer a Friend', subtitle: 'Earn rewards together' },
    { id: 3, icon: '🔄', title: 'Ride History', subtitle: 'View past test drives' },
    { id: 4, icon: '💳', title: 'Payment', subtitle: 'Manage payment methods' },
    { id: 5, icon: '🎟️', title: 'Gift Cards', subtitle: 'Redeem or purchase cards' },
    { id: 6, icon: '❓', title: 'Help', subtitle: 'Get support' },
    { id: 7, icon: '⚙️', title: 'Settings', subtitle: 'App preferences' },
  ];

  const communityOptions = [
    { id: 8, icon: '❤️', title: 'Donate', subtitle: 'Support our mission' },
    { id: 9, icon: '🚗', title: 'Drive with Alpha', subtitle: 'Become a driver' },
  ];

  const renderOption = (option) => (
    <TouchableOpacity
      key={option.id}
      style={styles.optionCard}
      activeOpacity={0.7}
      onPress={() => handleNavigation(option.title)}
    >
      <View style={styles.optionIcon}>
        <Text style={styles.optionIconText}>{option.icon}</Text>
      </View>
      <View style={styles.optionContent}>
        <Text style={styles.optionTitle}>{option.title}</Text>
        <Text style={styles.optionSubtitle}>{option.subtitle}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background.primary} />
      
      <View style={[styles.header, { paddingTop: spacing.md + (insets.top > 44 ? spacing.sm : 0) }]}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarIcon}>👤</Text>
            </View>
            <TouchableOpacity
              style={styles.addPhotoButton}
              activeOpacity={0.7}
              onPress={() => setShowPhotoPicker(true)}
            >
              <Text style={styles.addPhotoText}>Add Photo</Text>
            </TouchableOpacity>
          </View>
          
          <Text style={styles.userName}>
            {user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'}
          </Text>
          <Text style={styles.userEmail}>
            {user?.email || 'Loading...'}
          </Text>
          <TouchableOpacity
            style={styles.viewProfileButton}
            activeOpacity={0.7}
            onPress={handleViewProfile}
          >
            <Text style={styles.viewProfileText}>View Profile</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ACCOUNT</Text>
          <View style={styles.optionsContainer}>
            {accountOptions.map(renderOption)}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>COMMUNITY</Text>
          <View style={styles.optionsContainer}>
            {communityOptions.map(renderOption)}
          </View>
        </View>

        <TouchableOpacity
          style={styles.signOutButton}
          activeOpacity={0.7}
          onPress={handleSignOut}
        >
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>Version 1.0.0</Text>
      </ScrollView>

      <PhotoPickerModal
        visible={showPhotoPicker}
        onClose={() => setShowPhotoPicker(false)}
        onTakePhoto={handleTakePhoto}
        onChooseLibrary={handleChooseLibrary}
      />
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
  profileSection: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: spacing.lg,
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
  addPhotoButton: {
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
  userName: {
    fontSize: typography.h2,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  userEmail: {
    fontSize: typography.body2,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  viewProfileButton: {
    paddingVertical: spacing.xs,
  },
  viewProfileText: {
    fontSize: typography.body2,
    color: colors.secondary,
    fontWeight: '500',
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
  optionsContainer: {
    paddingHorizontal: spacing.lg,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface.default,
    borderRadius: scale(12),
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  optionIcon: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: '#2A2A2A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  optionIconText: {
    fontSize: scale(20),
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: typography.body1,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs / 2,
  },
  optionSubtitle: {
    fontSize: typography.caption,
    color: colors.text.secondary,
  },
  chevron: {
    fontSize: scale(28),
    color: colors.text.tertiary,
    fontWeight: '300',
  },
  signOutButton: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: scale(8),
    backgroundColor: '#FF4444',
    alignItems: 'center',
  },
  signOutText: {
    fontSize: typography.button,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  versionText: {
    fontSize: typography.caption,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});