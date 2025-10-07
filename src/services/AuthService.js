// src/services/AuthService.js - SIMPLIFIED (no duplicate caching)
import { supabase } from '../../supabaseConfig';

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
      // Get session directly from Supabase (it uses AsyncStorage internally)
      const { data, error } = await Promise.race([
        supabase.auth.getSession(),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout')), 5000)
        ),
      ]);

      if (error) throw error;

      if (data?.session) {
        this.currentSession = data.session;
        this._scheduleRefresh(data.session);
        
        console.log('Session loaded from Supabase');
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
        this.currentSession = data.session;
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
      
      // Clear user data from AsyncStorage
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      const keysToDelete = [
        'userProfile',
        'savedAddresses', 
        'bookingHistory',
        'userPreferences',
        'bookingDraft',
        'profileDraft',
        'selectedPerks',
        'selectedPromotions',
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
    // Always get fresh session from Supabase
    const { data } = await supabase.auth.getSession();
    
    if (data?.session) {
      this.currentSession = data.session;
      return {
        session: data.session,
        user: data.session.user,
        role: this._extractRole(data.session.user),
      };
    }
    
    return { session: null, user: null, role: null };
  }

  async refreshSession() {
    console.log('Refreshing session...');
    try {
      const { data, error } = await supabase.auth.refreshSession();
      
      if (error) throw error;
      
      if (data.session) {
        this.currentSession = data.session;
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
            this.currentSession = session;
            this._scheduleRefresh(session);
          } else {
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

  _extractRole(user) {
    if (!user) return null;
    const role = user.app_metadata?.role || user.user_metadata?.role;
    if (role) console.log('Role from JWT:', role);
    else console.warn('No role in JWT');
    return role;
  }

  _scheduleRefresh(session) {
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    if (!session?.expires_at) return;

    const timeUntilRefresh = (session.expires_at * 1000) - Date.now() - SESSION_REFRESH_THRESHOLD;
    if (timeUntilRefresh > 0) {
      this.refreshTimer = setTimeout(() => {
        console.log('Auto-refresh triggered');
        this.refreshSession();
      }, timeUntilRefresh);
    }
  }
}

console.log('Creating authService instance...');
const authService = new AuthService();
console.log('authService created:', typeof authService);

export default authService;