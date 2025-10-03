// src/screens/CustomerProfile.js
import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '../../supabaseConfig';
import { useMobileTheme, createMobileStyles } from '../utils/MobileTheme';
import { useNetwork } from '../utils/NetworkContext';
import { mutateSafe } from '../utils/SupabaseClient';
import PhotoPickerModal from '../components/PhotoPickerModal';
import CustomerViewProfile from './CustomerViewProfile';
import Notifications from './Notifications';

export default function CustomerProfile({ onBack }) {
  const [user, setUser] = useState(null);
  const [showPhotoPicker, setShowPhotoPicker] = useState(false);
  const [showViewProfile, setShowViewProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const insets = useSafeAreaInsets();
  const theme = useMobileTheme();
  const styles = useMemo(() => createStyles(theme, insets), [theme, insets]);
  const { isConnected, isInternetReachable } = useNetwork();

  React.useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();
  }, []);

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

  const handleNavigation = (screen) => {
    if (screen === 'Notifications') {
      setShowNotifications(true);
    } else {
      Alert.alert('Coming Soon', `${screen} feature will be available soon!`);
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

  if (showNotifications) {
    return <Notifications onBack={() => setShowNotifications(false)} />;
  }

  if (showViewProfile) {
    return <CustomerViewProfile onBack={() => setShowViewProfile(false)} user={user} />;
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.background.primary} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton} activeOpacity={0.7}>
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
          <TouchableOpacity 
            style={styles.viewProfileButton}
            activeOpacity={0.7}
            onPress={() => setShowViewProfile(true)}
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

const createStyles = (theme, insets) => createMobileStyles((mobileTheme) => {
  const { mobile } = mobileTheme;
  
  return {
    container: {
      flex: 1,
      backgroundColor: mobileTheme.colors.background.primary,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: mobile.spacing.lg,
      paddingTop: mobile.spacing.md + (insets.top > 44 ? mobile.spacing.sm : 0),
      paddingBottom: mobile.spacing.md,
      borderBottomWidth: mobile.scale(1),
      borderBottomColor: mobileTheme.colors.border.default,
    },
    backButton: {
      width: mobile.scale(40),
      height: mobile.scale(40),
      alignItems: 'center',
      justifyContent: 'center',
    },
    backIcon: {
      fontSize: mobile.scale(32),
      color: mobileTheme.colors.text.primary,
      fontWeight: '300',
    },
    headerTitle: {
      fontSize: mobile.typography.h3,
      fontWeight: '600',
      color: mobileTheme.colors.text.primary,
    },
    headerSpacer: {
      width: mobile.scale(40),
    },
    scrollContent: {
      paddingBottom: mobile.spacing.xl * 2,
    },
    profileSection: {
      alignItems: 'center',
      paddingVertical: mobile.spacing.xl,
      paddingHorizontal: mobile.spacing.lg,
    },
    avatarContainer: {
      alignItems: 'center',
      marginBottom: mobile.spacing.lg,
    },
    avatar: {
      width: mobile.scale(120),
      height: mobile.scale(120),
      borderRadius: mobile.scale(60),
      backgroundColor: '#2A2A2A',
      borderWidth: mobile.scale(3),
      borderColor: '#3A3A3A',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: mobile.spacing.md,
    },
    avatarIcon: {
      fontSize: mobile.scale(50),
    },
    addPhotoButton: {
      paddingVertical: mobile.spacing.sm,
      paddingHorizontal: mobile.spacing.lg,
      borderRadius: mobile.scale(20),
      borderWidth: mobile.scale(2),
      borderColor: mobileTheme.colors.primary,
    },
    addPhotoText: {
      fontSize: mobile.typography.body2,
      fontWeight: '600',
      color: mobileTheme.colors.primary,
    },
    userName: {
      fontSize: mobile.typography.h2,
      fontWeight: '700',
      color: mobileTheme.colors.text.primary,
      marginBottom: mobile.spacing.sm,
    },
    viewProfileButton: {
      paddingVertical: mobile.spacing.xs,
    },
    viewProfileText: {
      fontSize: mobile.typography.body2,
      color: mobileTheme.colors.secondary,
      fontWeight: '500',
    },
    section: {
      marginBottom: mobile.spacing.xl,
    },
    sectionTitle: {
      fontSize: mobile.typography.caption,
      fontWeight: '700',
      color: mobileTheme.colors.text.tertiary,
      letterSpacing: 1,
      paddingHorizontal: mobile.spacing.lg,
      marginBottom: mobile.spacing.md,
    },
    optionsContainer: {
      paddingHorizontal: mobile.spacing.lg,
    },
    optionCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: mobileTheme.colors.surface.default,
      borderRadius: mobile.scale(12),
      padding: mobile.spacing.md,
      marginBottom: mobile.spacing.sm,
      borderWidth: mobile.scale(1),
      borderColor: mobileTheme.colors.border.default,
    },
    optionIcon: {
      width: mobile.scale(40),
      height: mobile.scale(40),
      borderRadius: mobile.scale(20),
      backgroundColor: '#2A2A2A',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: mobile.spacing.md,
    },
    optionIconText: {
      fontSize: mobile.scale(20),
    },
    optionContent: {
      flex: 1,
    },
    optionTitle: {
      fontSize: mobile.typography.body1,
      fontWeight: '600',
      color: mobileTheme.colors.text.primary,
      marginBottom: mobile.spacing.xs / 2,
    },
    optionSubtitle: {
      fontSize: mobile.typography.caption,
      color: mobileTheme.colors.text.secondary,
    },
    chevron: {
      fontSize: mobile.scale(28),
      color: mobileTheme.colors.text.tertiary,
      fontWeight: '300',
    },
    signOutButton: {
      marginHorizontal: mobile.spacing.lg,
      marginTop: mobile.spacing.lg,
      paddingVertical: mobile.spacing.md,
      borderRadius: mobile.scale(8),
      backgroundColor: '#FF4444',
      alignItems: 'center',
    },
    signOutText: {
      fontSize: mobile.typography.button,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    versionText: {
      fontSize: mobile.typography.caption,
      color: mobileTheme.colors.text.tertiary,
      textAlign: 'center',
      marginTop: mobile.spacing.xl,
    },
  };
});