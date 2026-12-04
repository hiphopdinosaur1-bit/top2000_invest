import {
  createUserWithEmailAndPassword,
  updatePassword,
  isSignInWithEmailLink,
  sendPasswordResetEmail,
  sendSignInLinkToEmail,
  signInWithEmailAndPassword,
  signInWithEmailLink,
  signOut,
  type User,
} from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db, keepSessionOnDevice } from './firebase'

const EMAIL_KEY = 'top2000-email-for-signin'

function requireFirebase() {
  if (!auth || !db) throw new Error('Firebase is nog niet geconfigureerd. Vul eerst de Vercel-omgevingsvariabelen in.')
  return { auth, db }
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

export async function registerWithPassword(emailInput: string, password: string) {
  const { auth } = requireFirebase()
  await keepSessionOnDevice()
  const credential = await createUserWithEmailAndPassword(auth, normalizeEmail(emailInput), password)
  await ensurePlayerProfile(credential.user)
  return credential.user
}

export async function loginWithPassword(emailInput: string, password: string) {
  const { auth } = requireFirebase()
  await keepSessionOnDevice()
  const credential = await signInWithEmailAndPassword(auth, normalizeEmail(emailInput), password)
  await ensurePlayerProfile(credential.user)
  return credential.user
}

export async function resetPassword(emailInput: string) {
  const { auth } = requireFirebase()
  await sendPasswordResetEmail(auth, normalizeEmail(emailInput))
}

// Set a password on the currently authenticated email-link account.
// This updates the existing Firebase user and preserves its UID and portfolio.
export async function addPasswordToCurrentAccount(password: string) {
  const { auth } = requireFirebase()
  const currentUser = auth.currentUser
  if (!currentUser?.email) throw new Error('Log eerst in met je bestaande account voordat je een wachtwoord instelt.')
  await updatePassword(currentUser, password)
  return currentUser
}

export async function sendLoginLink(email: string) {
  const { auth } = requireFirebase()
  await keepSessionOnDevice()
  const normalizedEmail = normalizeEmail(email)
  const settings = { url: `${window.location.origin}/login`, handleCodeInApp: true }
  await sendSignInLinkToEmail(auth, normalizedEmail, settings)
  window.localStorage.setItem(EMAIL_KEY, normalizedEmail)
}

export function isEmailLink(url = window.location.href) {
  return Boolean(auth && isSignInWithEmailLink(auth, url))
}

export async function completeLogin(emailInput?: string) {
  const { auth } = requireFirebase()
  const email = normalizeEmail(emailInput || window.localStorage.getItem(EMAIL_KEY) || '')
  if (!email) throw new Error('Vul het e-mailadres in waarop je de inloglink hebt ontvangen.')
  await keepSessionOnDevice()
  const credential = await signInWithEmailLink(auth, email, window.location.href)
  window.localStorage.removeItem(EMAIL_KEY)
  window.history.replaceState({}, document.title, '/login')
  await ensurePlayerProfile(credential.user)
  return credential.user
}

export async function ensurePlayerProfile(user: User, displayName?: string) {
  const { db } = requireFirebase()
  const ref = doc(db, 'players', user.uid)
  const existing = await getDoc(ref)
  if (!existing.exists()) {
    if (!displayName?.trim()) return false
    await setDoc(ref, {
      displayName: displayName.trim(),
      email: user.email ?? null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  }
  const playerData = existing.exists() ? existing.data() : { displayName: displayName?.trim(), photoData: null }
  if (playerData.displayName) {
    await setDoc(doc(db, 'publicProfiles', user.uid), {
      displayName: playerData.displayName,
      photoData: playerData.photoData ?? null,
      updatedAt: serverTimestamp(),
    }, { merge: true })
  }
  return true
}

export async function savePlayerName(user: User, displayName: string) {
  const { db } = requireFirebase()
  const name = displayName.trim()
  if (name.length < 2 || name.length > 24) throw new Error('Kies een naam van 2 tot 24 tekens.')
  await setDoc(doc(db, 'players', user.uid), {
    displayName: name,
    email: user.email ?? null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }, { merge: true })
  await setDoc(doc(db, 'publicProfiles', user.uid), { displayName: name, updatedAt: serverTimestamp() }, { merge: true })
}

export async function logout() {
  const { auth } = requireFirebase()
  await signOut(auth)
}
