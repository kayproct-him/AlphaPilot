// src/screens/Notifications.js
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createMobileStyles } from '../utils/MobileTheme';
import { useNetwork } from '../utils/NetworkContext';

export default function Notifications({ onBack }) {
  const styles = React.useMemo(() => createStyles(), []);
  const { isConnected, isInternetReachable } = useNetwork();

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
        <TouchableOpacity onPress={onBack} style={styles.backButton} activeOpacity={0.7}>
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

const createStyles = () => createMobileStyles((mobileTheme) => {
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
      paddingTop: mobile.spacing.md,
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
      paddingHorizontal: mobile.spacing.lg,
      paddingTop: mobile.spacing.lg,
      paddingBottom: mobile.spacing.xl * 2,
    },
    notificationCard: {
      backgroundColor: mobileTheme.colors.surface.default,
      borderRadius: mobile.scale(12),
      padding: mobile.spacing.lg,
      marginBottom: mobile.spacing.md,
      borderWidth: mobile.scale(1),
      borderColor: mobileTheme.colors.border.default,
    },
    cardHeader: {
      flexDirection: 'row',
      marginBottom: mobile.spacing.lg,
    },
    iconContainer: {
      width: mobile.scale(56),
      height: mobile.scale(56),
      borderRadius: mobile.scale(12),
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: mobile.spacing.md,
    },
    iconText: {
      fontSize: mobile.scale(28),
    },
    textContainer: {
      flex: 1,
      justifyContent: 'center',
    },
    cardTitle: {
      fontSize: mobile.typography.h5,
      fontWeight: '700',
      color: mobileTheme.colors.text.primary,
      marginBottom: mobile.spacing.xs,
    },
    cardSubtitle: {
      fontSize: mobile.typography.body2,
      color: mobileTheme.colors.text.secondary,
      lineHeight: mobile.typography.lineHeight(mobile.typography.body2),
    },
    actionButton: {
      paddingVertical: mobile.spacing.md,
      borderRadius: mobile.scale(8),
      alignItems: 'center',
      ...mobile.platformStyles.shadow(2),
    },
    actionButtonText: {
      fontSize: mobile.typography.button,
      fontWeight: '700',
      color: '#FFFFFF',
    },
  };
});