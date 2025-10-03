import React from 'react';
import { View, Text, TouchableOpacity, ImageBackground, StatusBar } from 'react-native';
import { useMobileTheme, createMobileStyles } from './src/utils/MobileTheme';

export default function WelcomeScreen({ onGetStarted }) {
  const theme = useMobileTheme();
  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <ImageBackground
        source={require('./assets/Welcome.png')}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        <View style={styles.overlay}>
          <View style={styles.contentContainer}>
            <Text style={styles.title}>Find Your Dream Car</Text>
            <Text style={styles.subtitle}>Book a test drive today</Text>
          </View>
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={styles.button}
              onPress={onGetStarted}
              activeOpacity={0.7}
            >
              <Text style={styles.buttonText}>Get Started</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ImageBackground>
    </View>
  );
}

const createStyles = (theme) => createMobileStyles((mobileTheme) => {
  const { mobile } = mobileTheme;
  
  // Access breakpoints INSIDE the style factory, not outside
  const isLarge = mobile.breakpoints.isLarge;
  
  return {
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
      paddingTop: mobile.spacing.xxl * 2,
      paddingBottom: mobile.spacing.xxl,
      paddingHorizontal: mobile.spacing.lg,
    },
    contentContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    title: {
      fontSize: isLarge ? mobile.typography.display1 : mobile.typography.h1,
      fontWeight: 'bold',
      color: mobileTheme.colors.text.primary,
      textAlign: 'center',
      marginBottom: mobile.spacing.sm,
      letterSpacing: 0.5,
    },
    subtitle: {
      fontSize: isLarge ? mobile.typography.h3 : mobile.typography.h4,
      color: mobileTheme.colors.secondary,
      textAlign: 'center',
      fontWeight: '500',
      letterSpacing: 0.3,
    },
    buttonContainer: {
      width: '100%',
      alignItems: 'center',
      paddingBottom: mobile.verticalScale(80),
    },
    button: {
      backgroundColor: mobileTheme.colors.secondary,
      paddingVertical: mobile.spacing.lg,
      paddingHorizontal: mobile.spacing.xxl,
      borderRadius: mobile.scale(30),
      width: '85%',
      alignItems: 'center',
      ...mobile.platformStyles.shadow(8),
    },
    buttonText: {
      color: mobileTheme.colors.text.primary,
      fontSize: mobile.typography.h4,
      fontWeight: '600',
      letterSpacing: 0.5,
    },
  };
});