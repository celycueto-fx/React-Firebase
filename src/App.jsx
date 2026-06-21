import React, { useState, useCallback } from 'react'
import UploadCSV from './components/UploadCSV'
import RecordList from './components/RecordList'

export default function App(){
  const [reloadKey, setReloadKey] = useState(0)
  const collectionName = 'Students'

  const refreshRecords = useCallback(() => {
    setReloadKey(key => key + 1)
  }, [])

  return (
    <div className="app container">
      <header className="top-bar">
        <div>
          <h1>Gestor CSV Firebase (FirestoreBD)</h1>
          <p>Sube un archivo CSV, guarda los registros en Firestore y gestiona los datos desde aquí.</p>
        </div>
      </header>
      <main>
        <UploadCSV onSuccess={refreshRecords} collectionName={collectionName} />
        <section className="divider" />
        <RecordList reloadKey={reloadKey} collectionName={collectionName} />
      </main>
    </div>
  )
}
