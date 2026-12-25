import {
  signOut as firebaseSignOut,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { initialBuses, initialRoutes, initialAnnouncements } from '../data/demoData';

export function emailFor(role, value) {
  const clean = String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '');
  if (role === 'admin') return `${clean || 'admin'}@admin.campus.edu`;
  return `${clean || 'driver'}@driver.campus.edu`;
}

/** Seed the three operational collections once, from the bundled demo data. */
export async function seedFirestore() {
  if (!db) return;
  const [busSnap, routeSnap, annSnap] = await Promise.all([
    getDocs(collection(db, 'buses')),
    getDocs(collection(db, 'routes')),
    getDocs(collection(db, 'announcements')),
  ]);

  const batch = writeBatch(db);
  if (busSnap.empty) {
    initialBuses.forEach((b) =>
      batch.set(doc(db, 'buses', b.id), { ...b, seededAt: serverTimestamp() })
    );
  }
  if (routeSnap.empty) {
    initialRoutes.forEach((r) =>
      batch.set(doc(db, 'routes', r.id), { ...r, seededAt: serverTimestamp() })
    );
  }
  if (annSnap.empty) {
    initialAnnouncements.forEach((message, index) =>
      batch.set(doc(db, 'announcements', `notice_${index + 1}`), {
        message,
        order: index,
        createdAt: serverTimestamp(),
      })
    );
  }
  await batch.commit();
}

export async function ensureUser({ email, password, legacyPassword, profile }) {
  let userCredential;
  try {
    userCredential = await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    if (!legacyPassword || !['auth/invalid-credential', 'auth/wrong-password'].includes(error.code)) {
      throw error;
    }
    userCredential = await signInWithEmailAndPassword(auth, email, legacyPassword);
  }
  const user = userCredential.user;
  const profileSnap = await getDoc(doc(db, 'users', user.uid));
  if (!profileSnap.exists()) {
    await firebaseSignOut(auth);
    throw new Error('This account is not provisioned. Ask an administrator to set it up.');
  }

  const storedProfile = profileSnap.data();
  if (storedProfile.role !== profile.role) {
    await firebaseSignOut(auth);
    throw new Error('This account does not have the required role.');
  }
  if (profile.role === 'driver' && storedProfile.assignedBusId !== profile.assignedBusId) {
    await firebaseSignOut(auth);
    throw new Error('This driver account is not assigned to the selected bus.');
  }

  return { user, profile: storedProfile };
}

export function friendlyFirebaseError(error) {
  switch (error && error.code) {
    case 'auth/invalid-email':
      return 'Enter a valid username.';
    case 'auth/user-not-found':
      return 'This account is not provisioned. Ask an administrator to set it up.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
      return 'Invalid username or password.';
    case 'auth/weak-password':
      return 'Password is too weak.';
    case 'auth/email-already-in-use':
      return 'This account exists with a different password.';
    case 'auth/network-request-failed':
      return 'No internet connection. Check your connection and try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment.';
    default:
      return (error && error.message) || 'Authentication failed.';
  }
}
