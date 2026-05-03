import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  signOut, 
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase/config';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  const syncUser = async (user, displayName = null) => {
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      const initialData = {
        uid: user.uid,
        name: displayName || user.displayName || 'User',
        email: user.email,
        photoURL: user.photoURL || `https://ui-avatars.com/api/?name=${displayName || user.displayName || 'User'}&background=FF9933&color=fff`,
        state: '',
        district: '',
        checklistProgress: {},
        createdAt: serverTimestamp(),
        lastLogin: serverTimestamp(),
      };
      await setDoc(userRef, initialData);
      setUserData(initialData);
    } else {
      const existingData = userSnap.data();
      await setDoc(userRef, { lastLogin: serverTimestamp() }, { merge: true });
      setUserData({ ...existingData, lastLogin: new Date() });
    }
  };

  const loginWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await syncUser(result.user);
    } catch (error) {
      console.error("Google login failed", error);
      throw error;
    }
  };

  const signUpWithEmail = async (email, password, name) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName: name });
      await syncUser(result.user, name);
    } catch (error) {
      console.error("Signup failed", error);
      throw error;
    }
  };

  const loginWithEmail = async (email, password) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      await syncUser(result.user);
    } catch (error) {
      console.error("Email login failed", error);
      throw error;
    }
  };

  const updateUserProfile = async (displayName, photoURL) => {
    if (!auth.currentUser) return;
    try {
      // Update Firebase Auth Profile (Name only to avoid URL length issues)
      await updateProfile(auth.currentUser, { displayName });
      
      // Update Firestore (Full profile including photo)
      const userRef = doc(db, 'users', auth.currentUser.uid);
      const updateData = { 
        name: displayName, 
        photoURL: photoURL 
      };
      await setDoc(userRef, updateData, { merge: true });
      
      setUser({ ...auth.currentUser });
      setUserData(prev => ({ ...prev, ...updateData }));
    } catch (error) {
      console.error("Profile update failed", error);
      throw error;
    }
  };

  const logout = () => signOut(auth);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      setUser(authUser);
      if (authUser) {
        const userRef = doc(db, 'users', authUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setUserData(userSnap.data());
        }
      } else {
        setUserData(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const value = {
    user,
    userData,
    loginWithGoogle,
    signUpWithEmail,
    loginWithEmail,
    updateUserProfile,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
