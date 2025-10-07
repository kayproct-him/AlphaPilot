// App.js - ALWAYS show splash, then navigate to target
import React, { useEffect, useState, useRef, Suspense } from 'react';
import { View, ActivityIndicator, StyleSheet, AppState } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ErrorBoundary from './src/utils/ErrorBoundary';
import { NetworkProvider } from './src/utils/NetworkContext';
import authService from './src/services/AuthService';
import { initializeApp } from './src/utils/AppInitializer';
import { colors } from './src/utils/metrics';

// Immediate screens
import SplashScreen from './SplashScreen';
import WelcomeScreen from './WelcomeScreen';
import GoogleSignIn from './GoogleSignIn';

// Lazy-loaded screens
const CustomerHome = React.lazy(() => import('./src/screens/CustomerHome'));
const DriverHome = React.lazy(() => import('./src/screens/DriverHome'));
const CustomerProfile = React.lazy(() => import('./src/screens/CustomerProfile'));
const CustomerViewProfile = React.lazy(() => import('./src/screens/CustomerViewProfile'));
const Notifications = React.lazy(() => import('./src/screens/Notifications'));

const Stack = createNativeStackNavigator();

function LoadingScreen() {
  return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={colors.secondary} />
    </View>
  );
}

export default function App() {
  const [authState, setAuthState] = useState({
    user: null,
    role: null,
    isReady: false,
  });
  const [targetRoute, setTargetRoute] = useState(null);
  
  const navigationRef = useRef(null);
  const authSubscription = useRef(null);
  const appStateSubscription = useRef(null);
  const hasHandledInitialSession = useRef(false);

  useEffect(() => {
    bootstrapAsync();
    setupAppStateListener();

    authSubscription.current = authService.onAuthStateChange(
      (event, session, role) => {
        console.log(`Auth event: ${event}, Role: ${role}`);

        if (event === 'INITIAL_SESSION') {
          console.log('Ignoring INITIAL_SESSION - already handled during init');
          return;
        }

        if (event === 'SIGNED_IN' && hasHandledInitialSession.current && session?.user) {
          console.log('Ignoring duplicate SIGNED_IN - user already authenticated');
          return;
        }

        if (event === 'SIGNED_IN' && session?.user) {
          handleSignIn(session.user, role);
        } else if (event === 'SIGNED_OUT') {
          handleSignOut();
        } else if (event === 'TOKEN_REFRESHED' && session?.user) {
          setAuthState(prev => ({
            ...prev,
            user: session.user,
            role: role || 'customer',
          }));
        } else if (event === 'USER_UPDATED' && session?.user) {
          setAuthState(prev => ({
            ...prev,
            user: session.user,
            role: role || 'customer',
          }));
        }
      }
    );

    return () => {
      authSubscription.current?.unsubscribe();
      appStateSubscription.current?.remove();
    };
  }, []);

  const bootstrapAsync = async () => {
    try {
      const results = await initializeApp();

      if (results.auth.session && results.auth.user) {
        console.log('✅ Auto-login: Session found');
        hasHandledInitialSession.current = true;
        
        const route = results.auth.role === 'driver' ? 'DriverHome' : 'CustomerHome';
        
        setAuthState({
          user: results.auth.user,
          role: results.auth.role || 'customer',
          isReady: true,
        });
        
        setTargetRoute(route);
      } else {
        console.log('No session - will show welcome');
        setAuthState({
          user: null,
          role: null,
          isReady: true,
        });
        setTargetRoute('Welcome');
      }
    } catch (error) {
      console.error('Bootstrap error:', error);
      setAuthState({
        user: null,
        role: null,
        isReady: true,
      });
      setTargetRoute('Welcome');
    }
  };

  const setupAppStateListener = () => {
    appStateSubscription.current = AppState.addEventListener(
      'change',
      async (nextAppState) => {
        if (nextAppState === 'active' && authState.user) {
          const result = await authService.getSession();
          if (result.session) {
            setAuthState(prev => ({
              ...prev,
              user: result.session.user,
              role: result.role || 'customer',
            }));
          } else {
            handleSignOut();
          }
        }
      }
    );
  };

  const handleSignIn = (newUser, role) => {
    console.log('User signed in:', newUser.email, 'Role:', role);
    hasHandledInitialSession.current = true;
    
    setAuthState({
      user: newUser,
      role: role || 'customer',
      isReady: true,
    });

    const targetScreen = role === 'driver' ? 'DriverHome' : 'CustomerHome';
    
    if (navigationRef.current) {
      navigationRef.current.reset({
        index: 0,
        routes: [{ name: targetScreen }],
      });
    }
  };

  const handleSignOut = () => {
    console.log('User signed out');
    hasHandledInitialSession.current = false;
    
    setAuthState({
      user: null,
      role: null,
      isReady: true,
    });

    if (navigationRef.current) {
      navigationRef.current.reset({
        index: 0,
        routes: [{ name: 'Welcome' }],
      });
    }
  };

  // Show loading screen until we know where to navigate
  if (!authState.isReady || !targetRoute) {
    return <LoadingScreen />;
  }

  return (
    <ErrorBoundary>
      <NetworkProvider>
        <SafeAreaProvider>
          <NavigationContainer ref={navigationRef}>
            <Suspense fallback={<LoadingScreen />}>
              <Stack.Navigator
                initialRouteName="Splash"
                screenOptions={{
                  headerShown: false,
                  animation: 'default',
                  gestureEnabled: true,
                  contentStyle: { backgroundColor: '#000000' },
                }}
              >
                <Stack.Screen 
                  name="Splash" 
                  component={SplashScreen}
                  initialParams={{ targetRoute }}
                  options={{
                    animation: 'none',
                    gestureEnabled: false,
                  }}
                />
                <Stack.Screen 
                  name="Welcome" 
                  component={WelcomeScreen}
                  options={{
                    animation: 'fade',
                    gestureEnabled: false,
                  }}
                />
                <Stack.Screen 
                  name="Auth" 
                  component={GoogleSignIn}
                  options={{
                    animation: 'slide_from_bottom',
                    gestureEnabled: false,
                  }}
                />
                <Stack.Screen 
                  name="CustomerHome" 
                  component={CustomerHome}
                  options={{
                    animation: 'fade',
                    gestureEnabled: false,
                  }}
                />
                <Stack.Screen 
                  name="DriverHome" 
                  component={DriverHome}
                  options={{
                    animation: 'fade',
                    gestureEnabled: false,
                  }}
                />
                <Stack.Screen 
                  name="CustomerProfile" 
                  component={CustomerProfile}
                  options={{
                    animation: 'slide_from_right',
                    presentation: 'card',
                  }}
                />
                <Stack.Screen 
                  name="CustomerViewProfile" 
                  component={CustomerViewProfile}
                  options={{
                    animation: 'slide_from_right',
                    presentation: 'card',
                  }}
                />
                <Stack.Screen 
                  name="Notifications" 
                  component={Notifications}
                  options={{
                    animation: 'slide_from_right',
                    presentation: 'card',
                  }}
                />
              </Stack.Navigator>
            </Suspense>
          </NavigationContainer>
        </SafeAreaProvider>
      </NetworkProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
});