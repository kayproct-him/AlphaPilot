// src/screens/Notifications.js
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
import { useNetwork } from '../utils/NetworkContext';

export default function Notifications() {
  const navigation = useNavigation();
  const { isConnected, isInternetReachable } = useNetwork();

  // src/screens/Notifications.js - Update handleBack function

const handleBack = () => {
  if (navigation.canGoBack()) {
    navigation.goBack();
  } else {
    navigation.navigate('CustomerProfile'); // Fallback to profile
  }
};

  const handleUpload = () => {
    Alert.alert('Upload Photo', 'Photo upload feature coming soon!');
  };

  const handleVerify = () => {
    if (!isConnected || isInternetReachable === false) {
      Alert.alert('No Connection', 'Email verification requires an internet connection.', [{ text: 'OK' }]);
      return;
    }
    Alert.alert('Verify Email', 'Email verification feature coming soon!');
  };

  const notificationCards = [
    {
      id: 1,
      icon: '📷',
      iconBg: '#7C3AED',
      title: 'Upload your profile photo',
      subtitle: 'Your photo helps drivers to identify you for safer rides.',
      buttonText: 'Upload',
      buttonBg: '#7C3AED',
      onPress: handleUpload,
    },
    {
      id: 2,
      icon: '✉️',
      iconBg: '#7C3AED',
      title: 'Verify your email address',
      subtitle: 'This allows you to retrieve your account if you lose access.',
      buttonText: 'Verify',
      buttonBg: '#7C3AED',
      onPress: handleVerify,
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scrollContent}
      >
        {notificationCards.map((card) => (
          <View key={card.id} style={styles.notificationCard}>
            <View style={styles.cardHeader}>
              <View style={[styles.iconContainer, { backgroundColor: card.iconBg }]}>
                <Text style={styles.iconText}>{card.icon}</Text>
              </View>
              <View style={styles.textContainer}>
                <Text style={styles.cardTitle}>{card.title}</Text>
                <Text style={styles.cardSubtitle}>{card.subtitle}</Text>
              </View>
            </View>

            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: card.buttonBg }]}
              activeOpacity={0.7}
              onPress={card.onPress}
            >
              <Text style={styles.actionButtonText}>{card.buttonText}</Text>
            </TouchableOpacity>
          </View>
        ))}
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
  notificationCard: {
    backgroundColor: colors.surface.default,
    borderRadius: scale(12),
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  cardHeader: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  iconContainer: {
    width: scale(56),
    height: scale(56),
    borderRadius: scale(12),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  iconText: {
    fontSize: scale(28),
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: typography.h5,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  cardSubtitle: {
    fontSize: typography.body2,
    color: colors.text.secondary,
    lineHeight: typography.lineHeight(typography.body2),
  },
  actionButton: {
    paddingVertical: spacing.md,
    borderRadius: scale(8),
    alignItems: 'center',
    ...shadow(2),
  },
  actionButtonText: {
    fontSize: typography.button,
    fontWeight: '700',
    color: '#FFFFFF',
},
});