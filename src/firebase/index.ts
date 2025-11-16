'use client';
import {
  getAuth,
  onAuthStateChanged,
  type User,
  signOut as signOutFirebase,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { app } from './config';
import { FirebaseProvider, useFirebase } from './provider';

const auth = getAuth(app);

export {
  auth,
  onAuthStateChanged,
  signOutFirebase,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  FirebaseProvider,
  useFirebase,
  GoogleAuthProvider,
  signInWithPopup,
};
export type { User };
