import { doc, getDoc, updateDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

export const getUserProfile = async (uid) => {
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);
  return userSnap.exists() ? userSnap.data() : null;
};

export const updateUserProfile = async (uid, data) => {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, data);
};

export const updateChecklist = async (uid, checklistId, status) => {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, {
    [`checklistProgress.${checklistId}`]: status
  });
};
