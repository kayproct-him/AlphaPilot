// src/services/AuthService.js
import { supabase } from '../../supabaseConfig';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_STATE_KEY = 'auth_state_v2';
const SESSION_REFRESH_THRESHOLD = 5 * 60 * 1000;

class AuthService {
  constructor() {
    console.log('AuthService constructor');
    this.currentSession = null;
    this.refreshTimer = null;
  }

  async initialize() {
    console.log('AuthService.initialize() called');
    
    try {
      const cached = await this._loadCache();
      if (cached) {
        console.log('Using cached session');
        return cached;
      }

      const { data, error } = await Promise.race([
        supabase.auth.getSession(),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout')), 5000)
        ),
      ]);

      if (error) throw error;

      if (data?.session) {
        await this._persistSession(data.session);
        this._scheduleRefresh(data.session);
        
        console.log('Fresh session from Supabase');
        return {
          session: data.session,
          user: data.session.user,
          role: this._extractRole(data.session.user),
        };
      }

      console.log('No session found');
      return { session: null, user: null, role: null };
    } catch (error) {
      console.error('Auth init error:', error.message);
      return { session: null, user: null, role: null };
    }
  }

  async signInWithGoogle(idToken) {
    try {
      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: 'google',
        token: idToken,
      });

      if (error) throw error;

      if (data.session) {
        await this._persistSession(data.session);
        this._scheduleRefresh(data.session);
        
        return {
          success: true,
          session: data.session,
          user: data.session.user,
          role: this._extractRole(data.session.user),
        };
      }

      throw new Error('No session');
    } catch (error) {
      console.error('Sign in error:', error);
      return { success: false, error: error.message };
    }
  }

  async signOut() {
    try {
      if (this.refreshTimer) clearTimeout(this.refreshTimer);
      
      await supabase.auth.signOut();
      await SecureStore.deleteItemAsync(AUTH_STATE_KEY);
      
      const keysToDelete = [
        'userProfile',
        'savedAddresses', 
        'bookingHistory',
        'userPreferences',
        'bookingDraft',
        'profileDraft',
      ];
      
      await Promise.all(
        keysToDelete.map(key => 
          AsyncStorage.removeItem(key).catch(() => {})
        )
      );
      
      this.currentSession = null;
      return { success: true };
    } catch (error) {
      console.error('Sign out error:', error);
      return { success: false };
    }
  }

  async getSession() {
    if (this.currentSession && this._isValid(this.currentSession)) {
      return {
        session: this.currentSession,
        user: this.currentSession.user,
        role: this._extractRole(this.currentSession.user),
      };
    }
    return await this.initialize();
  }

  async refreshSession() {
    console.log('Refreshing session...');
    try {
      const { data, error } = await supabase.auth.refreshSession();
      
      if (error) throw error;
      
      if (data.session) {
        await this._persistSession(data.session);
        this._scheduleRefresh(data.session);
        
        console.log('Session refreshed successfully');
        return {
          success: true,
          session: data.session,
          user: data.session.user,
          role: this._extractRole(data.session.user),
        };
      }

      throw new Error('No session from refresh');
    } catch (error) {
      console.error('Refresh error:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  }

  onAuthStateChange(callback) {
    try {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          console.log('Auth event:', event);
          
          if (session) {
            await this._persistSession(session);
            this.currentSession = session;
            this._scheduleRefresh(session);
          } else {
            await SecureStore.deleteItemAsync(AUTH_STATE_KEY).catch(() => {});
            this.currentSession = null;
            if (this.refreshTimer) clearTimeout(this.refreshTimer);
          }

          callback(event, session, this._extractRole(session?.user));
        }
      );
      return subscription;
    } catch (error) {
      console.error('Listener error:', error);
      return { unsubscribe: () => {} };
    }
  }

  async _loadCache() {
    try {
      const stored = await SecureStore.getItemAsync(AUTH_STATE_KEY);
      if (!stored) return null;

      const parsed = JSON.parse(stored);
      if (!this._isValid(parsed.session)) return null;

      this.currentSession = parsed.session;
      this._scheduleRefresh(parsed.session);
      
      return {
        session: parsed.session,
        user: parsed.session.user,
        role: this._extractRole(parsed.session.user),
      };
    } catch {
      return null;
    }
  }

  _extractRole(user) {
    if (!user) return null;
    const role = user.app_metadata?.role || user.user_metadata?.role;
    if (role) console.log('Role from JWT:', role);
    else console.warn('No role in JWT');
    return role;
  }

  _isValid(session) {
    return session?.expires_at && (session.expires_at * 1000) > Date.now();
  }

  async _persistSession(session) {
    try {
      this.currentSession = session;
      await SecureStore.setItemAsync(
        AUTH_STATE_KEY,
        JSON.stringify({ session, timestamp: Date.now() })
      );
    } catch (error) {
      console.error('Persist error:', error);
    }
  }

  _scheduleRefresh(session) {
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    if (!session?.expires_at) return;

    const timeUntilRefresh = (session.expires_at * 1000) - Date.now() - SESSION_REFRESH_THRESHOLD;
    if (timeUntilRefresh > 0) {
      this.refreshTimer = setTimeout(() => {
        console.log('Auto-refresh');
        this.refreshSession();
      }, timeUntilRefresh);
    }
  }
}

console.log('Creating authService instance...');
const authService = new AuthService();
console.log('authService created:', typeof authService);

export default authService;