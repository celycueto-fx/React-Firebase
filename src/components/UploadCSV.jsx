import React, { useState } from 'react'
import Papa from 'papaparse'
import { addRecord } from '../firebase'

export default function UploadCSV({ onSuccess, collectionName = 'records' }){
  const [preview, setPreview] = useState([])
  const [message, setMessage] = useState('')
  const [uploading, setUploading] = useState(false)
  const [fileName, setFileName] = useState('')

  function handleFile(e){
    const file = e.target.files[0]
    if(!file) return
    setFileName(file.name)
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setPreview(results.data)
        setMessage(`Archivo listo: ${file.name} (${results.data.length} filas)`)
      },
      error: (err) => setMessage('Error al leer CSV: ' + String(err))
    })
  }

  async function handleUpload(){
    if(preview.length === 0) return setMessage('Selecciona primero un archivo CSV')
    setUploading(true)
    let success = 0
    for(const row of preview){
      try{
        await addRecord(row, collectionName)
        success++
      }catch(err){
        console.error('upload error', err)
      }
    }
    setUploading(false)
    setMessage(`Subidos: ${success} registros a Firestore`)
    setPreview([])
    setFileName('')
    if(onSuccess) onSuccess()
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <h2>Cargar CSV</h2>
        <p>Selecciona un archivo CSV para subir los registros a Firestore.</p>
      </div>
      <div className="panel-body">
        <div className="upload-row">
          <label className="file-input-label">
            Seleccionar archivo
            <input type="file" accept=".csv,text/csv" onChange={handleFile} />
          </label>
          <button className="primary-button" onClick={handleUpload} disabled={uploading || preview.length===0}>
            {uploading ? 'Subiendo...' : 'Subir a Firebase'}
          </button>
        </div>
        {fileName && <div className="meta">Archivo: <strong>{fileName}</strong></div>}
        {message && <div className={message.includes('Error') ? 'error' : 'success'}>{message}</div>}
        {preview.length > 0 && (
          <div className="preview">
            <h3>Previsualización</h3>
            <table>
              <thead>
                <tr>{Object.keys(preview[0]).map(k => <th key={k}>{k}</th>)}</tr>
              </thead>
              <tbody>
                {preview.slice(0,5).map((row, idx) => (
                  <tr key={idx}>{Object.values(row).map((value, colIndex) => <td key={colIndex}>{value}</td>)}</tr>
                ))}
              </tbody>
            </table>
            <div className="meta">Mostrando {Math.min(preview.length, 5)} de {preview.length} filas</div>
          </div>
        )}
      </div>
    </section>
  )
}
