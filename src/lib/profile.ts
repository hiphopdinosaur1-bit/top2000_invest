import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { db } from './firebase'

export async function saveProfilePhoto(uid: string, photoData: string) {
  if (!db) throw new Error('Firebase is niet beschikbaar.')
  if (photoData.length > 120_000) throw new Error('De profielfoto is te groot. Kies een kleinere afbeelding.')
  await updateDoc(doc(db, 'players', uid), { photoData, updatedAt: serverTimestamp() })
  await setDoc(doc(db, 'publicProfiles', uid), { photoData, updatedAt: serverTimestamp() }, { merge: true })
}

export async function compressProfilePhoto(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Kies een afbeeldingsbestand.')
  const source = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  const size = 256
  const scale = Math.min(size / source.width, size / source.height)
  canvas.width = Math.max(1, Math.round(source.width * scale))
  canvas.height = Math.max(1, Math.round(source.height * scale))
  const context = canvas.getContext('2d')
  if (!context) throw new Error('De afbeelding kon niet worden verwerkt.')
  context.drawImage(source, 0, 0, canvas.width, canvas.height)
  source.close()
  return canvas.toDataURL('image/jpeg', 0.72)
}
