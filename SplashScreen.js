// SplashScreen.js - Updated with expo-image
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions, Easing } from 'react-native';
import { Image } from 'expo-image'; // CHANGED: Using expo-image
import { useNavigation, useRoute } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  
  const minDisplayTime = 1500;

  useEffect(() => {
    // Logo entrance animation
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 65,
      friction: 8,
      useNativeDriver: true,
    }).start();

    // Looping dots animation
    Animated.loop(
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 2000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Navigate to target route after minimum display time
    const timer = setTimeout(() => {
      const targetRoute = route.params?.targetRoute || 'Welcome';
      console.log('🚀 Splash finished - navigating to:', targetRoute);
      
      navigation.reset({
        index: 0,
        routes: [{ name: targetRoute }],
      });
    }, minDisplayTime);

    return () => clearTimeout(timer);
  }, [navigation, route.params, scaleAnim, progressAnim]);

  const renderDots = () => {
    return [...Array(12)].map((_, index) => {
      const angle = (index * 30) * Math.PI / 180;
      const x = Math.cos(angle) * 40;
      const y = Math.sin(angle) * 40;

      const dotStart = index / 12;
      const dotPeak = Math.min(dotStart + 0.08, 1);
      const dotEnd = Math.min(dotStart + 0.16, 1);
      
      const maxSize = 0.6 + (index / 11) * 0.8;
      
      const dotScale = progressAnim.interpolate({
        inputRange: [0, dotStart, dotPeak, dotEnd, 1],
        outputRange: [0.3, 0.3, maxSize, 0.3, 0.3],
        extrapolate: 'clamp'
      });

      const dotOpacity = progressAnim.interpolate({
        inputRange: [0, dotStart, dotPeak, dotEnd, 1],
        outputRange: [0.3, 0.3, 1, 0.3, 0.3],
        extrapolate: 'clamp'
      });

      return (
        <Animated.View
          key={index}
          style={[
            styles.dot,
            {
              opacity: dotOpacity,
              transform: [
                { translateX: x },
                { translateY: y },
                { scale: dotScale },
              ],
            },
          ]}
        />
      );
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <Animated.View
          style={[
            styles.logoContainer,
            {
              transform: [{ scale: scaleAnim }],
              opacity: fadeAnim,
            },
          ]}
        >
          <Image
            source={require('./assets/FullLogo.png')}
            style={styles.logo}
            contentFit="contain"
            cachePolicy="memory"
            priority="high"
          />
        </Animated.View>
        
        <View style={styles.spinnerContainer}>
          {renderDots()}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 5,
  },
  logo: {
    width: width * 0.95,
    height: height * 0.5,
    maxWidth: 600,
  },
  spinnerContainer: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -20,
  },
  dot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#0EA5E9',
  },
});