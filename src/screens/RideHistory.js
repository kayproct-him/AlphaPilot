// src/screens/RideHistory.js - FIXED (no gap property)
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, typography, scale } from '../utils/metrics';

export default function RideHistory() {
  const navigation = useNavigation();
  const [selectedTab, setSelectedTab] = useState('all');

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('CustomerProfile');
    }
  };

  const rides = [
    {
      id: 1,
      date: 'Today',
      driver: 'Michael Smith',
      service: 'Alpha Luxury',
      time: '2:30 PM',
      duration: '15 min',
      price: '$24.50',
    },
    {
      id: 2,
      date: 'Yesterday',
      driver: 'Sarah Johnson',
      service: 'Alpha Premium',
      time: '6:45 PM',
      duration: '22 min',
      price: '$32.80',
    },
    {
      id: 3,
      date: 'Jan 28',
      driver: 'David Lee',
      service: 'Alpha',
      time: '11:20 AM',
      duration: '18 min',
      price: '$19.20',
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton} activeOpacity={0.7}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ride History</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'all' && styles.tabActive]}
          onPress={() => setSelectedTab('all')}
          activeOpacity={0.8}
        >
          <Text style={[styles.tabText, selectedTab === 'all' && styles.tabTextActive]}>
            All
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, styles.tabLast, selectedTab === 'personal' && styles.tabActive]}
          onPress={() => setSelectedTab('personal')}
          activeOpacity={0.8}
        >
          <Text style={[styles.tabText, selectedTab === 'personal' && styles.tabTextActive]}>
            Personal
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {rides.map((ride) => (
          <View key={ride.id} style={styles.rideCard}>
            <View style={styles.rideHeader}>
              <Text style={styles.dateText}>{ride.date}</Text>
              <Text style={styles.priceText}>{ride.price}</Text>
            </View>
            
            <View style={styles.rideContent}>
              <View style={styles.avatarContainer}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarIcon}>👤</Text>
                </View>
              </View>
              
              <View style={styles.rideDetails}>
                <Text style={styles.driverName}>{ride.driver}</Text>
                <Text style={styles.serviceType}>{ride.service}</Text>
              </View>
            </View>
            
            <View style={styles.rideFooter}>
              <View style={styles.infoItem}>
                <Text style={styles.infoIcon}>🕐</Text>
                <Text style={styles.infoText}>{ride.time}</Text>
              </View>
              <View style={[styles.infoItem, styles.infoItemLast]}>
                <Text style={styles.infoIcon}>📍</Text>
                <Text style={styles.infoText}>{ride.duration}</Text>
              </View>
            </View>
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
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: scale(25),
    backgroundColor: colors.surface.default,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border.default,
    marginRight: spacing.sm,
  },
  tabLast: {
    marginRight: 0,
  },
  tabActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tabText: {
    fontSize: typography.body1,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  tabTextActive: {
    color: colors.text.primary,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl * 2,
  },
  rideCard: {
    backgroundColor: colors.surface.default,
    borderRadius: scale(12),
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  rideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  dateText: {
    fontSize: typography.body2,
    color: colors.text.secondary,
  },
  priceText: {
    fontSize: typography.h4,
    fontWeight: '700',
    color: colors.text.primary,
  },
  rideContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatarContainer: {
    marginRight: spacing.md,
  },
  avatar: {
    width: scale(48),
    height: scale(48),
    borderRadius: scale(24),
    backgroundColor: '#2A2A2A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarIcon: {
    fontSize: scale(24),
  },
  rideDetails: {
    flex: 1,
  },
  driverName: {
    fontSize: typography.h5,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.xs / 2,
  },
  serviceType: {
    fontSize: typography.body2,
    color: colors.text.secondary,
  },
  rideFooter: {
    flexDirection: 'row',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.lg,
  },
  infoItemLast: {
    marginRight: 0,
  },
  infoIcon: {
    fontSize: scale(14),
    marginRight: spacing.xs,
  },
  infoText: {
    fontSize: typography.body2,
    color: colors.text.secondary,
  },
});