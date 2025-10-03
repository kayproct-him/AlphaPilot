import React, { createContext, useContext, useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { View, Text, Animated } from 'react-native';
import { useMobileTheme, createMobileStyles } from './MobileTheme';


const NetworkContext = createContext({
  isConnected: true,
  isInternetReachable: true,
  connectionType: 'unknown',
});


export const useNetwork = () => useContext(NetworkContext);


export function NetworkProvider({ children }) {
  const [networkState, setNetworkState] = useState({
    isConnected: true,
    isInternetReachable: true,
    connectionType: 'unknown',
  });
 
  const [showOfflineBanner, setShowOfflineBanner] = useState(false);
  const slideAnim = useState(new Animated.Value(-100))[0];
 
  const theme = useMobileTheme();
  const styles = createStyles(theme);


  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const newNetworkState = {
        isConnected: state.isConnected ?? false,
        isInternetReachable: state.isInternetReachable ?? false,
        connectionType: state.type,
      };
     
      setNetworkState(newNetworkState);
     
      if (!state.isConnected || state.isInternetReachable === false) {
        setShowOfflineBanner(true);
        slideDown();
      } else {
        setTimeout(() => {
          slideUp();
          setTimeout(() => setShowOfflineBanner(false), 300);
        }, 2000);
      }
    });


    NetInfo.fetch().then(state => {
      setNetworkState({
        isConnected: state.isConnected ?? false,
        isInternetReachable: state.isInternetReachable ?? false,
        connectionType: state.type,
      });
    });


    return () => unsubscribe();
  }, []);


  const slideDown = () => {
    Animated.spring(slideAnim, {
      toValue: 0,
      tension: 50,
      friction: 8,
      useNativeDriver: true,
    }).start();
  };


  const slideUp = () => {
    Animated.spring(slideAnim, {
      toValue: -100,
      tension: 50,
      friction: 8,
      useNativeDriver: true,
    }).start();
  };


  return (
    <NetworkContext.Provider value={networkState}>
      {children}
     
      {showOfflineBanner && (
        <Animated.View
          style={[
            styles.offlineBanner,
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          <Text style={styles.offlineIcon}>📡</Text>
          <View style={styles.offlineTextContainer}>
            <Text style={styles.offlineTitle}>
              {networkState.isConnected ? 'Connection Limited' : 'No Internet Connection'}
            </Text>
            <Text style={styles.offlineSubtitle}>
              {networkState.isConnected
                ? 'Some features may not work properly'
                : 'Check your connection and try again'}
            </Text>
          </View>
        </Animated.View>
      )}
    </NetworkContext.Provider>
  );
}


const createStyles = (theme) => createMobileStyles((mobileTheme) => {
  const { mobile } = mobileTheme;
 
  return {
    offlineBanner: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      backgroundColor: '#FF6B6B',
      paddingTop: mobile.spacing.xl,
      paddingBottom: mobile.spacing.md,
      paddingHorizontal: mobile.spacing.lg,
      flexDirection: 'row',
      alignItems: 'center',
      zIndex: 9999,
      ...mobile.platformStyles.shadow(4),
    },
    offlineIcon: {
      fontSize: mobile.scale(24),
      marginRight: mobile.spacing.sm,
    },
    offlineTextContainer: {
      flex: 1,
    },
    offlineTitle: {
      fontSize: mobile.typography.body1,
      fontWeight: '700',
      color: '#FFFFFF',
      marginBottom: mobile.spacing.xs / 2,
    },
    offlineSubtitle: {
      fontSize: mobile.typography.caption,
      color: 'rgba(255, 255, 255, 0.9)',
    },
  };
});

