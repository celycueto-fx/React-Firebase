import { initializeApp } from 'firebase/app'
import { getFirestore, collection, addDoc, getDocs, query, where, doc, updateDoc, deleteDoc } from 'firebase/firestore'

// Configuración de Firebase proporcionada por el usuario
const firebaseConfig = {
  apiKey: "AIzaSyDpo8INXxKLdjfmJH1D9GLq5kRwUirUmjY",
  authDomain: "bd-cloudcomputing.firebaseapp.com",
  projectId: "bd-cloudcomputing",
  storageBucket: "bd-cloudcomputing.firebasestorage.app",
  messagingSenderId: "173452586929",
  appId: "1:173452586929:web:81ed5aa3bd87d81f439790",
  measurementId: "G-VW80CG1B7P"
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

export async function addRecord(data, collectionName = 'records'){
  const col = collection(db, collectionName)
  const ref = await addDoc(col, data)
  return { id: ref.id, ...data }
}

export async function fetchRecords(collectionName = 'records'){
  const snap = await getDocs(collection(db, collectionName))
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

export async function updateRecord(id, updates, collectionName = 'records'){
  const d = doc(db, collectionName, id)
  await updateDoc(d, updates)
}

export async function deleteRecord(id, collectionName = 'records'){
  await deleteDoc(doc(db, collectionName, id))
}

export async function searchRecords(field, value, collectionName = 'records'){
  const q = query(collection(db, collectionName), where(field, '==', value))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}
