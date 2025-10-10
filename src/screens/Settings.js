// src/screens/Settings.js - FIXED
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
  Switch,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { supabase } from '../../supabaseConfig';
import { colors, spacing, typography, scale, shadow } from '../utils/metrics';
import { useNetwork } from '../utils/NetworkContext';
import { mutateSafe } from '../utils/SupabaseClient';

export default function Settings() {
  const navigation = useNavigation();
  const [darkMode, setDarkMode] = useState(true);
  const { isConnected, isInternetReachable } = useNetwork();

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('CustomerProfile');
    }
  };

  const handleLogOut = async () => {
    if (!isConnected || isInternetReachable === false) {
      Alert.alert('No Connection', 'Cannot log out while offline.', [{ text: 'OK' }]);
      return;
    }

    Alert.alert(
      'Log Out',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            const { error } = await mutateSafe(() => supabase.auth.signOut(), {
              maxRetries: 1,
              showError: true
            });
            if (error) console.error('Log out error:', error);
          }
        }
      ]
    );
  };

  const handleSettingPress = (setting) => {
    Alert.alert('Coming Soon', `${setting} feature will be available soon!`);
  };

  const settingOptions = [
    { id: 1, icon: '👤', title: 'Username', action: () => handleSettingPress('Username') },
    { id: 2, icon: '📧', title: 'Email', action: () => handleSettingPress('Email') },
    { id: 3, icon: '📞', title: 'Number', action: () => handleSettingPress('Number') },
  ];

  const additionalOptions = [
    { id: 4, icon: '🏠', title: 'Add Home', action: () => handleSettingPress('Add Home') },
    { id: 5, icon: '🛡️', title: 'Security Center', action: () => handleSettingPress('Security Center') },
    { id: 6, icon: '🚗', title: 'Drive with Alpha', action: () => handleSettingPress('Drive with Alpha') },
    { id: 7, icon: '🌐', title: 'Language Preferences', action: () => handleSettingPress('Language Preferences') },
    { id: 8, icon: '🔒', title: 'Privacy', action: () => handleSettingPress('Privacy') },
    { id: 9, icon: '📄', title: 'Legal', action: () => handleSettingPress('Legal') },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Account Settings */}
        {settingOptions.map((option) => (
          <TouchableOpacity
            key={option.id}
            style={styles.settingCard}
            onPress={option.action}
            activeOpacity={0.7}
          >
            <View style={styles.settingIcon}>
              <Text style={styles.settingIconText}>{option.icon}</Text>
            </View>
            <Text style={styles.settingTitle}>{option.title}</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        ))}

        {/* Dark Mode Toggle */}
        <View style={styles.settingCard}>
          <View style={styles.settingIcon}>
            <Text style={styles.settingIconText}>🌙</Text>
          </View>
          <Text style={styles.settingTitle}>Dark Mode</Text>
          <Switch
            value={darkMode}
            onValueChange={setDarkMode}
            trackColor={{ false: '#3A3A3A', true: colors.primary }}
            thumbColor={darkMode ? '#FFFFFF' : '#C0C0C0'}
            ios_backgroundColor="#3A3A3A"
          />
        </View>

        {/* Additional Options */}
        {additionalOptions.map((option) => (
          <TouchableOpacity
            key={option.id}
            style={styles.settingCard}
            onPress={option.action}
            activeOpacity={0.7}
          >
            <View style={styles.settingIcon}>
              <Text style={styles.settingIconText}>{option.icon}</Text>
            </View>
            <Text style={styles.settingTitle}>{option.title}</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        ))}

        {/* Log Out Button */}
        <TouchableOpacity
          style={styles.logOutButton}
          onPress={handleLogOut}
          activeOpacity={0.8}
        >
          <Text style={styles.logOutIcon}>🚪</Text>
          <Text style={styles.logOutText}>Log Out</Text>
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
  settingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface.default,
    borderRadius: scale(12),
    padding: spacing.lg,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  settingIcon: {
    width: scale(40),
    height: scale(40),
    backgroundColor: '#2A2A2A',
    borderRadius: scale(20),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  settingIconText: {
    fontSize: scale(20),
  },
  settingTitle: {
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
  logOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF4444',
    borderRadius: scale(12),
    padding: spacing.lg,
    marginTop: spacing.xl,
    ...shadow(4),
  },
  logOutIcon: {
    fontSize: scale(24),
    marginRight: spacing.sm,
  },
  logOutText: {
    fontSize: typography.button,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
});