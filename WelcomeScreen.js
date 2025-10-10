// WelcomeScreen.js - Updated with expo-image
import React from 'react';
import { View, Text, TouchableOpacity, StatusBar, StyleSheet } from 'react-native';
import { Image } from 'expo-image'; // CHANGED: Using expo-image
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, typography, scale, verticalScale, shadow, screen } from './src/utils/metrics';

export default function WelcomeScreen() {
  const navigation = useNavigation();

  const handleGetStarted = () => {
    navigation.navigate('Auth');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <Image
        source={require('./assets/Welcome.png')}
        style={styles.backgroundImage}
        contentFit="cover"
        cachePolicy="memory-disk"
        priority="high"
      >
        <View style={styles.overlay}>
          <View style={styles.contentContainer}>
            <Text style={styles.title}>Find Your Dream Car</Text>
            <Text style={styles.subtitle}>Book a test drive today</Text>
          </View>
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={styles.button}
              onPress={handleGetStarted}
              activeOpacity={0.7}
            >
              <Text style={styles.buttonText}>Get Started</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Image>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A1520',
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'space-between',
    paddingTop: spacing.xxl * 2,
    paddingBottom: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: screen.isLarge ? typography.display1 : typography.h1,
    fontWeight: 'bold',
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.sm,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: screen.isLarge ? typography.h3 : typography.h4,
    color: colors.secondary,
    textAlign: 'center',
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
    paddingBottom: verticalScale(80),
  },
  button: {
    backgroundColor: colors.secondary,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xxl,
    borderRadius: scale(30),
    width: '85%',
    alignItems: 'center',
    ...shadow(8),
  },
  buttonText: {
    color: colors.text.primary,
    fontSize: typography.h4,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});