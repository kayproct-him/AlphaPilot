import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { GoogleSignin, GoogleSigninButton, statusCodes } from '@react-native-google-signin/google-signin';
import { supabase } from './supabaseConfig';

export default function GoogleSignIn() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    });

    // Check for existing Supabase session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async () => {
    setIsLoading(true);
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      
      if (userInfo.data?.idToken) {
        const { data, error } = await supabase.auth.signInWithIdToken({
          provider: 'google',
          token: userInfo.data.idToken,
        });
        
        if (error) {
          Alert.alert('Error', error.message);
        } else {
          Alert.alert('Success', 'Signed in successfully!');
        }
      }
    } catch (error) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        Alert.alert('Cancelled', 'Sign-in cancelled');
      } else {
        Alert.alert('Error', error.message);
      }
    }
    setIsLoading(false);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    await GoogleSignin.signOut();
    Alert.alert('Success', 'Signed out');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>AlphaPilot</Text>
      
      {!user ? (
        <GoogleSigninButton
          size={GoogleSigninButton.Size.Wide}
          color={GoogleSigninButton.Color.Dark}
          onPress={signIn}
          disabled={isLoading}
        />
      ) : (
        <View>
          <Text>Email: {user.email}</Text>
          <Text onPress={signOut} style={styles.signOut}>Sign Out</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, marginBottom: 40 },
  signOut: { color: 'red', marginTop: 20, fontSize: 18 },
});