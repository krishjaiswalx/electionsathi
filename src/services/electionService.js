import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';

export const getElections = async () => {
  const electionsRef = collection(db, 'elections');
  const q = query(electionsRef, orderBy('dates.start', 'asc'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const getElectionById = async (id) => {
  const electionRef = doc(db, 'elections', id);
  const docSnap = await getDoc(electionRef);
  return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
};
