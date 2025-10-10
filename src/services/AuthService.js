// src/services/AuthService.js - WITH ROLE VALIDATION & ENHANCED SIGN-OUT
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

        // Get role from database (source of truth)
        const role = await this.getUserRole(data.session.user.id);

        console.log('Session loaded from Supabase, role:', role);
        return {
          session: data.session,
          user: data.session.user,
          role: role,
        };
      }

      console.log('No session found');
      return { session: null, user: null, role: null };
    } catch (error) {
      console.error('Auth init error:', error.message);
      return { session: null, user: null, role: null };
    }
  }

  /**
   * Get user role from database (NOT from JWT to avoid stale data)
   */
  async getUserRole(userId) {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('role')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return data?.role || null;
    } catch (error) {
      console.error('Error fetching user role:', error);
      return null;
    }
  }

  /**
   * Validate user has correct role for current session
   */
  async validateUserRole(expectedRole) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return false;

      const actualRole = await this.getUserRole(user.id);
      return actualRole === expectedRole;
    } catch (error) {
      console.error('Error validating role:', error);
      return false;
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

        // Get role from database
        const role = await this.getUserRole(data.session.user.id);

        return {
          success: true,
          session: data.session,
          user: data.session.user,
          role: role,
        };
      }

      throw new Error('No session');
    } catch (error) {
      console.error('Sign in error:', error);
      return { success: false, error: error.message };
    }
  }

  // ✅ UPDATED signOut method
  async signOut() {
    try {
      if (this.refreshTimer) clearTimeout(this.refreshTimer);

      // ✅ Sign out from Google FIRST
      try {
        const { GoogleSignin } = require('@react-native-google-signin/google-signin');
        await GoogleSignin.signOut();
        console.log('Signed out from Google');
      } catch (googleError) {
        console.log('Google sign-out not needed or already signed out');
      }

      // ✅ Then sign out from Supabase
      await supabase.auth.signOut();

      // ✅ Clear user data from AsyncStorage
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
      console.log('✅ Complete sign-out successful');
      return { success: true };
    } catch (error) {
      console.error('Sign out error:', error);
      return { success: false };
    }
  }

  async getSession() {
    const { data } = await supabase.auth.getSession();

    if (data?.session) {
      this.currentSession = data.session;
      const role = await this.getUserRole(data.session.user.id);

      return {
        session: data.session,
        user: data.session.user,
        role: role,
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

        const role = await this.getUserRole(data.session.user.id);

        console.log('Session refreshed successfully');
        return {
          success: true,
          session: data.session,
          user: data.session.user,
          role: role,
        };
      }

      throw new Error('No session from refresh');
    } catch (error) {
      console.error('Refresh error:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

 // src/services/AuthService.js - UPDATE these methods

onAuthStateChange(callback) {
  try {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth event:', event);
        
        if (session) {
          this.currentSession = session;
          this._scheduleRefresh(session);
          
          // ✅ Get role from database (source of truth)
          const role = await this.getUserRole(session.user.id);
          console.log(`📋 Role from database: ${role}`);
          callback(event, session, role);
        } else {
          this.currentSession = null;
          if (this.refreshTimer) clearTimeout(this.refreshTimer);
          callback(event, session, null);
        }
      }
    );
    return subscription;
  } catch (error) {
    console.error('Listener error:', error);
    return { unsubscribe: () => {} };
  }
}

  _scheduleRefresh(session) {
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    if (!session?.expires_at) return;

    const timeUntilRefresh =
      session.expires_at * 1000 - Date.now() - SESSION_REFRESH_THRESHOLD;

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
