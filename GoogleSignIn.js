import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { GoogleSignin, GoogleSigninButton, statusCodes } from '@react-native-google-signin/google-signin';
import * as SecureStore from 'expo-secure-store';
import { createOrUpdateUser, getUserData, cacheUserData, getCachedUserData, clearCachedUserData } from './userService';

export default function GoogleSignIn() {
  const [userInfo, setUserInfo] = useState(null);
  const [firestoreUser, setFirestoreUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Configure Google Sign-In
    GoogleSignin.configure({
      webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
      offlineAccess: true, // if you want to access Google API on behalf of the user FROM YOUR SERVER
      hostedDomain: '', // specifies a hosted domain restriction
      forceCodeForRefreshToken: true, // [Android] related to `serverAuthCode`, read the docs link below *.
      roleInfo: {
    fontSize: 16,
    marginBottom: 8,
    color: '#4285F4',
    fontWeight: 'bold',
  },
  statusInfo: {
    fontSize: 14,
    marginBottom: 8,
    color: '#34A853',
  },
  dateInfo: {
    fontSize: 12,
    marginBottom: 16,
    color: '#666',
  },
});

    // Check if user is already signed in
    checkIfSignedIn();
  }, []);

  const checkIfSignedIn = async () => {
    try {
      const isSignedIn = await GoogleSignin.isSignedIn();
      console.log('isSignedIn result:', isSignedIn);
      if (isSignedIn) {
        const user = await GoogleSignin.getCurrentUser();
        console.log('getCurrentUser result:', JSON.stringify(user, null, 2));
        setUserInfo(user);
      }
    } catch (error) {
      console.log('Sign-in check skipped:', error.message);
      // Try to get stored user info as fallback
      try {
        const storedUserInfo = await SecureStore.getItemAsync('userInfo');
        if (storedUserInfo) {
          const parsedUser = JSON.parse(storedUserInfo);
          console.log('Using stored user info:', parsedUser);
          setUserInfo(parsedUser);
        }
      } catch (storageError) {
        console.log('No stored user info available');
      }
    }
  };

  const signIn = async () => {
    setIsLoading(true);
    try {
      await GoogleSignin.hasPlayServices();
      const user = await GoogleSignin.signIn();
      
      // Store user info securely (existing functionality)
      await SecureStore.setItemAsync('userToken', user.idToken || '');
      await SecureStore.setItemAsync('userInfo', JSON.stringify(user));
      
      setUserInfo(user);
      
      // NEW: Create/update user in Firestore
      try {
        const firestoreUserData = await createOrUpdateUser(user);
        setFirestoreUser(firestoreUserData);
        
        // Cache the Firestore user data locally
        await cacheUserData(firestoreUserData);
        
        Alert.alert(
          'Success!', 
          `Welcome ${user.data?.user?.name || user.user?.name || 'User'}!\nRole: ${firestoreUserData.role}\nEmail: ${user.data?.user?.email || user.user?.email || 'No email'}`
        );
        
        console.log('User signed in and saved to Firestore:', {
          email: firestoreUserData.email,
          role: firestoreUserData.role,
          id: firestoreUserData.id
        });
        
      } catch (firestoreError) {
        console.error('Firestore error (sign-in still successful):', firestoreError);
        Alert.alert(
          'Signed In', 
          `Welcome ${user.data?.user?.name || user.user?.name || 'User'}!\nNote: Profile data couldn't be saved to database.`
        );
      }
      
    } catch (error) {
      setIsLoading(false);
      
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        Alert.alert('Cancelled', 'Sign-in was cancelled by user');
      } else if (error.code === statusCodes.IN_PROGRESS) {
        Alert.alert('In Progress', 'Sign-in is already in progress');
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        Alert.alert('Error', 'Play Services not available or outdated');
      } else {
        Alert.alert('Error', `Sign-in failed: ${error.message}`);
        console.error('Sign-in error:', error);
      }
    }
    setIsLoading(false);
  };

  const signOut = async () => {
    try {
      await GoogleSignin.signOut();
      
      // Clear stored user data
      await SecureStore.deleteItemAsync('userToken');
      await SecureStore.deleteItemAsync('userInfo');
      
      // Clear Firestore user data from state and cache
      setFirestoreUser(null);
      await clearCachedUserData();
      
      setUserInfo(null);
      Alert.alert('Success', 'You have been signed out');
    } catch (error) {
      console.error('Sign-out error:', error);
      Alert.alert('Error', 'Failed to sign out');
    }
  };

  const getUserProfile = async () => {
    try {
      const user = await GoogleSignin.getCurrentUser();
      console.log('Current user:', user);
      Alert.alert('Profile', JSON.stringify(user.data?.user || user, null, 2));
    } catch (error) {
      console.error('Get profile error:', error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>AlphaPilot Google Sign-In</Text>
      
      {!userInfo ? (
        <View style={styles.signInContainer}>
          <GoogleSigninButton
            size={GoogleSigninButton.Size.Wide}
            color={GoogleSigninButton.Color.Dark}
            onPress={signIn}
            disabled={isLoading}
            style={styles.googleButton}
          />
          {isLoading && <Text style={styles.loadingText}>Signing in...</Text>}
        </View>
      ) : (
        <View style={styles.userContainer}>
          <Text style={styles.welcomeText}>Welcome!</Text>
          <Text style={styles.userInfo}>Name: {userInfo.data?.user?.name || userInfo.user?.name || 'No name available'}</Text>
          <Text style={styles.userInfo}>Email: {userInfo.data?.user?.email || userInfo.user?.email || 'No email available'}</Text>
          {firestoreUser && (
            <>
              <Text style={styles.roleInfo}>Role: {firestoreUser.role}</Text>
              <Text style={styles.statusInfo}>Status: {firestoreUser.status}</Text>
              <Text style={styles.dateInfo}>
                Member since: {firestoreUser.createdAt ? 
                  new Date(firestoreUser.createdAt.seconds * 1000).toLocaleDateString() : 
                  'Today'
                }
              </Text>
            </>
          )}
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.button} onPress={getUserProfile}>
              <Text style={styles.buttonText}>View Profile</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.button, styles.signOutButton]} 
              onPress={signOut}
            >
              <Text style={styles.buttonText}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 40,
    color: '#333',
  },
  signInContainer: {
    alignItems: 'center',
  },
  googleButton: {
    width: 220,
    height: 48,
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
  },
  userContainer: {
    alignItems: 'center',
    width: '100%',
  },
  welcomeText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4285F4',
    marginBottom: 20,
  },
  userInfo: {
    fontSize: 16,
    marginBottom: 8,
    color: '#333',
  },
  buttonContainer: {
    marginTop: 20,
    width: '100%',
  },
  button: {
    backgroundColor: '#4285F4',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  signOutButton: {
    backgroundColor: '#db4437',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});