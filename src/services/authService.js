import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithCredential,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

class AuthService {
  constructor() {
    this.currentUser = null;
    this.authStateListeners = [];
  }

  // Initialize auth state listener
  initAuthListener() {
    return onAuthStateChanged(auth, async (user) => {
      this.currentUser = user;
      if (user) {
        // Create or update user document in Firestore
        await this.createUserDocument(user);
      }
      // Notify all listeners
      this.authStateListeners.forEach(listener => listener(user));
    });
  }

  // Add auth state listener
  addAuthStateListener(listener) {
    this.authStateListeners.push(listener);
  }

  // Remove auth state listener
  removeAuthStateListener(listener) {
    this.authStateListeners = this.authStateListeners.filter(l => l !== listener);
  }

  // Sign up with email and password
  async signUp(email, password, displayName) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName });
      return { success: true, user: userCredential.user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Sign in with email and password
  async signIn(email, password) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return { success: true, user: userCredential.user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Sign in with Google (placeholder - requires platform-specific implementation)
  async signInWithGoogle() {
    try {
      // This would need platform-specific Google Sign-In implementation
      // For now, return a placeholder
      return { success: false, error: 'Google Sign-In not implemented yet' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Sign out
  async signOut() {
    try {
      await signOut(auth);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Create user document in Firestore
  async createUserDocument(user) {
    if (!user) return;

    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      const { displayName, email, uid } = user;
      const createdAt = new Date();

      try {
        await setDoc(userRef, {
          uid,
          displayName: displayName || 'Anonymous',
          email,
          createdAt,
          gamesPlayed: 0,
          gamesWon: 0,
          totalScore: 0,
          level: 1,
          coins: 100, // Starting coins
          achievements: [],
          settings: {
            soundEnabled: true,
            musicEnabled: true,
            vibrationEnabled: true,
            theme: 'classic'
          }
        });
      } catch (error) {
        console.error('Error creating user document:', error);
      }
    }
  }

  // Get current user
  getCurrentUser() {
    return this.currentUser;
  }

  // Check if user is authenticated
  isAuthenticated() {
    return !!this.currentUser;
  }
}

export default new AuthService();
