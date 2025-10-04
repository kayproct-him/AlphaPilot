import React, { useEffect, useState, useRef } from 'react';
import { StatusBar, AppState } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ErrorBoundary from './src/utils/ErrorBoundary';
import { NetworkProvider } from './src/utils/NetworkContext';
import authService from './src/services/AuthService';
import { initializeApp } from './src/utils/AppInitializer';
import SplashScreen from './SplashScreen';
import WelcomeScreen from './WelcomeScreen';
import GoogleSignIn from './GoogleSignIn';
import CustomerHome from './src/screens/CustomerHome';
import DriverHome from './src/screens/DriverHome';

export default function App() {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [appState, setAppState] = useState('splash');
  
  const authSubscription = useRef(null);
  const appStateSubscription = useRef(null);

  useEffect(() => {
    initializeAppFlow();
    setupAppStateListener();

    authSubscription.current = authService.onAuthStateChange(
      (event, session, role) => {
        console.log(`Auth event: ${event}, Role: ${role}`);

        if (event === 'SIGNED_IN' && session?.user) {
          handleSignIn(session.user, role);
        } else if (event === 'SIGNED_OUT') {
          handleSignOut();
        } else if (event === 'TOKEN_REFRESHED' && session?.user) {
          setUser(session.user);
          setUserRole(role || 'customer');
        } else if (event === 'USER_UPDATED' && session?.user) {
          setUser(session.user);
          setUserRole(role || 'customer');
        }
      }
    );

    return () => {
      authSubscription.current?.unsubscribe();
      appStateSubscription.current?.remove();
    };
  }, []);

  const initializeAppFlow = async () => {
    try {
      const results = await initializeApp();

      if (results.auth.session && results.auth.user) {
        setUser(results.auth.user);
        setUserRole(results.auth.role || 'customer');
        setAppState('authenticated');
      } else {
        setAppState('welcome');
      }
    } catch (error) {
      console.error('App initialization failed:', error);
      setAppState('welcome');
    }
  };

  const setupAppStateListener = () => {
    appStateSubscription.current = AppState.addEventListener(
      'change',
      async (nextAppState) => {
        if (nextAppState === 'active' && user) {
          const result = await authService.getSession();
          if (result.session) {
            setUser(result.session.user);
            setUserRole(result.role || 'customer');
          } else {
            handleSignOut();
          }
        }
      }
    );
  };

  const handleSignIn = (newUser, role) => {
    console.log('User signed in:', newUser.email, 'Role:', role);
    setUser(newUser);
    setUserRole(role || 'customer');
    setAppState('authenticated');
  };

  const handleSignOut = () => {
    console.log('User signed out');
    setUser(null);
    setUserRole(null);
    setAppState('welcome');
  };

  const handleSplashFinish = () => {
    if (user && userRole) {
      setAppState('authenticated');
    } else {
      setAppState('welcome');
    }
  };

  const handleGetStarted = () => {
    setAppState('auth');
  };

  const renderScreen = () => {
    switch (appState) {
      case 'splash':
        return <SplashScreen onFinish={handleSplashFinish} />;

      case 'welcome':
        return <WelcomeScreen onGetStarted={handleGetStarted} />;

      case 'auth':
        return <GoogleSignIn />;

      case 'authenticated':
        if (!user) {
          setAppState('welcome');
          return <SplashScreen onFinish={handleSplashFinish} />;
        }

        const finalRole = userRole || 'customer';

        return (
          <SafeAreaProvider>
            <StatusBar barStyle="light-content" backgroundColor="#000000" />
            {finalRole === 'driver' ? <DriverHome /> : <CustomerHome />}
          </SafeAreaProvider>
        );

      default:
        return <SplashScreen onFinish={handleSplashFinish} />;
    }
  };

  return (
    <ErrorBoundary>
      <NetworkProvider>
        {renderScreen()}
      </NetworkProvider>
    </ErrorBoundary>
  );
}