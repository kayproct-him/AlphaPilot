import { 
    collection, 
    doc, 
    setDoc, 
    getDoc, 
    updateDoc, 
    serverTimestamp,
    query,
    where,
    getDocs
  } from 'firebase/firestore';
  import { db } from './firebaseConfig';
  import AsyncStorage from '@react-native-async-storage/async-storage';
  
  /**
   * Create or update user in Firestore when they sign in
   */
  export const createOrUpdateUser = async (googleUser) => {
    try {
      const user = googleUser.data?.user || googleUser.user;
      
      if (!user || !user.id) {
        throw new Error('Invalid user data');
      }
  
      const userRef = doc(db, 'users', user.id);
      const userSnapshot = await getDoc(userRef);
      
      const userData = {
        email: user.email,
        name: user.name,
        givenName: user.givenName || user.given_name,
        familyName: user.familyName || user.family_name,
        profilePicture: user.photo,
        lastLogin: serverTimestamp(),
      };
  
      if (userSnapshot.exists()) {
        // User exists, update login time and any changed info
        await updateDoc(userRef, {
          ...userData,
          updatedAt: serverTimestamp(),
        });
        
        const existingData = userSnapshot.data();
        console.log('Updated existing user:', user.email);
        
        // Return existing data with updated info
        return {
          id: user.id,
          ...existingData,
          ...userData,
        };
      } else {
        // New user, create with default role
        const newUserData = {
          ...userData,
          role: 'customer', // Default role - can be changed later
          status: 'active',
          createdAt: serverTimestamp(),
          profile: {
            phone: '',
            address: '',
            preferences: {},
          }
        };
        
        await setDoc(userRef, newUserData);
        console.log('Created new user:', user.email);
        
        return {
          id: user.id,
          ...newUserData,
        };
      }
    } catch (error) {
      console.error('Error creating/updating user:', error);
      throw error;
    }
  };
  
  /**
   * Get user data from Firestore
   */
  export const getUserData = async (userId) => {
    try {
      const userRef = doc(db, 'users', userId);
      const userSnapshot = await getDoc(userRef);
      
      if (userSnapshot.exists()) {
        return {
          id: userId,
          ...userSnapshot.data(),
        };
      } else {
        console.log('No user data found');
        return null;
      }
    } catch (error) {
      console.error('Error getting user data:', error);
      throw error;
    }
  };
  
  /**
   * Update user role (admin function)
   */
  export const updateUserRole = async (userId, newRole) => {
    try {
      if (!['customer', 'driver', 'admin'].includes(newRole)) {
        throw new Error('Invalid role. Must be: customer, driver, or admin');
      }
      
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        role: newRole,
        updatedAt: serverTimestamp(),
      });
      
      console.log(`Updated user ${userId} role to ${newRole}`);
      return true;
    } catch (error) {
      console.error('Error updating user role:', error);
      throw error;
    }
  };
  
  /**
   * Get all users with specific role (admin function)
   */
  export const getUsersByRole = async (role) => {
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('role', '==', role));
      const querySnapshot = await getDocs(q);
      
      const users = [];
      querySnapshot.forEach((doc) => {
        users.push({
          id: doc.id,
          ...doc.data(),
        });
      });
      
      return users;
    } catch (error) {
      console.error('Error getting users by role:', error);
      throw error;
    }
  };
  
  /**
   * Cache user data locally
   */
  export const cacheUserData = async (userData) => {
    try {
      await AsyncStorage.setItem('cachedUserData', JSON.stringify(userData));
    } catch (error) {
      console.error('Error caching user data:', error);
    }
  };
  
  /**
   * Get cached user data
   */
  export const getCachedUserData = async () => {
    try {
      const cachedData = await AsyncStorage.getItem('cachedUserData');
      return cachedData ? JSON.parse(cachedData) : null;
    } catch (error) {
      console.error('Error getting cached user data:', error);
      return null;
    }
  };
  
  /**
   * Clear cached user data on logout
   */
  export const clearCachedUserData = async () => {
    try {
      await AsyncStorage.removeItem('cachedUserData');
    } catch (error) {
      console.error('Error clearing cached user data:', error);
    }
  };