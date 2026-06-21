import React, { useEffect, useState } from 'react'
import { fetchRecords, updateRecord, deleteRecord, searchRecords } from '../firebase'

export default function RecordList({ reloadKey, collectionName = 'records' }){
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editValues, setEditValues] = useState({})
  const [searchValue, setSearchValue] = useState('')
  const [status, setStatus] = useState('')

  async function load(){
    setLoading(true)
    setStatus('Cargando registros...')
    try{
      const r = await fetchRecords(collectionName)
      setRecords(r)
      setStatus(r.length ? `Mostrando ${r.length} registros` : `No hay registros en la colección ${collectionName}`)
    }catch(err){
      const errorMessage = err.message.includes('permission')
        ? 'Error al cargar registros: permisos insuficientes en Firestore. Revisa las reglas de seguridad.'
        : 'Error al cargar registros: ' + err.message
      setStatus(errorMessage)
    }
    setLoading(false)
  }

  useEffect(()=>{ load() }, [reloadKey])

  useEffect(() => {
    async function performSearch() {
      if (!searchValue.trim()) {
        load()
        return
      }
      setLoading(true)
      try {
        const allRecords = await fetchRecords(collectionName)
        const searchTerm = searchValue.trim().toLowerCase()
        const filtered = allRecords.filter(rec => {
          return Object.values(rec).some(val =>
            String(val).toLowerCase().includes(searchTerm)
          )
        })
        setRecords(filtered)
        setStatus(filtered.length ? `Encontrados ${filtered.length} registros` : 'No se encontraron registros')
      } catch (err) {
        const errorMessage = err.message.includes('permission')
          ? 'Error en búsqueda: permisos insuficientes en Firestore.'
          : 'Error en búsqueda: ' + err.message
        setStatus(errorMessage)
      }
      setLoading(false)
    }
    performSearch()
  }, [searchValue, collectionName])

  function startEdit(rec){
    setEditingId(rec.id)
    setEditValues({...rec})
  }

  async function saveEdit(){
    const { id, ...fields } = editValues
    await updateRecord(editingId, fields, collectionName)
    setEditingId(null)
    await load()
  }

  async function doDelete(id){
    if(!window.confirm('¿Eliminar este registro?')) return
    await deleteRecord(id, collectionName)
    await load()
  }

  async function doSearch(){
    if(!searchValue.trim()){
      setStatus('Introduce un valor a buscar')
      return
    }
    setLoading(true)
    setStatus('Buscando...')
    try{
      const allRecords = await fetchRecords(collectionName)
      const searchTerm = searchValue.trim().toLowerCase()
      const filtered = allRecords.filter(rec => {
        return Object.values(rec).some(val => 
          String(val).toLowerCase().includes(searchTerm)
        )
      })
      setRecords(filtered)
      setStatus(filtered.length ? `Encontrados ${filtered.length} registros` : 'No se encontraron registros')
    }catch(err){
      const errorMessage = err.message.includes('permission')
        ? 'Error en búsqueda: permisos insuficientes en Firestore. Revisa las reglas de seguridad.'
        : 'Error en búsqueda: ' + err.message
      setStatus(errorMessage)
    }
    setLoading(false)
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Registros existentes</h2>
          <p>Busca, edita o elimina registros cargados en Firestore.</p>
        </div>
        <div className="status">{status}</div>
      </div>
      <div className="panel-body">
        <div className="table-wrapper">
          <div className="table-actions">
            <div className="search-row">
              <input value={searchValue} onChange={e=>setSearchValue(e.target.value)} placeholder="Buscar en cualquier campo..." />
              <button className="secondary-button" onClick={load}>Recargar</button>
            </div>
          </div>
          {loading && <div className="loading">Cargando...</div>}
          {!loading && records.length > 0 && (() => {
            const rawKeys = Object.keys(records[0])
            const dataFields = rawKeys.filter(k => k.toLowerCase() !== 'id')
            const nameIndex = dataFields.findIndex(k => k.toLowerCase() === 'name')
            if(nameIndex > 0){
              const [nameKey] = dataFields.splice(nameIndex, 1)
              dataFields.unshift(nameKey)
            }
            return (
            <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  {dataFields.map(k=>(<th key={k}>{k}</th>))}
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {records.map(rec=> (
                  <tr key={rec.id}>
                    {dataFields.map(k=>(
                      <td key={k}>{editingId===rec.id ? (
                        <input value={editValues[k]||''} onChange={e=>setEditValues({...editValues, [k]: e.target.value})} />
                      ) : (
                        String(rec[k]||'')
                      )}</td>
                    ))}
                    <td className="actions-cell">
                      {editingId===rec.id ? (
                        <>
                          <button className="icon-button save" title="Guardar" onClick={saveEdit}>✓</button>
                          <button className="icon-button cancel" title="Cancelar" onClick={()=>setEditingId(null)}>✕</button>
                        </>
                      ) : (
                        <>
                          <button className="icon-button edit" title="Editar" onClick={()=>startEdit(rec)}>✎</button>
                          <button className="icon-button delete" title="Eliminar" onClick={()=>doDelete(rec.id)}>🗑</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
            )
          })()} 
        </div>
        {!loading && records.length === 0 && <div className="loading">{status}</div>}
      </div>
    </section>
  )
}
