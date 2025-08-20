import { useEffect, useState } from 'react'
import { getPrizes, createPrize, updatePrize, deletePrize } from '../api/api'

export default function PrizeTable({ onChange }){
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name:'', stock:1 })
  const [editingId, setEditingId] = useState(null)
  const [editVal, setEditVal] = useState({ name:'', stock:0 })

  const load = async () => {
    setLoading(true)
    const { data } = await getPrizes()
    setRows(data)
    setLoading(false)
    onChange?.(data)
  }

  useEffect(()=>{ load() }, [])

  const add = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    await createPrize({ name: form.name.trim(), stock: Number(form.stock)||0 })
    setForm({ name:'', stock:1 })
    await load()
  }

  const startEdit = (r) => {
    setEditingId(r.id)
    setEditVal({ name:r.name, stock:r.stock })
  }

  const saveEdit = async (id) => {
    await updatePrize(id, { name: editVal.name.trim(), stock: Number(editVal.stock)||0 })
    setEditingId(null)
    await load()
  }

  const remove = async (id) => {
    if (!confirm('Hapus hadiah ini?')) return
    await deletePrize(id)
    await load()
  }

  return (
    <div className="card">
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10}}>
        <h2>Stok Hadiah</h2>
        <form onSubmit={add} className="inputs">
          <input className="input" placeholder="Nama hadiah" value={form.name}
                 onChange={e=>setForm({...form, name:e.target.value})}/>
          <input className="number" type="number" min="0" placeholder="Stok"
                 value={form.stock} onChange={e=>setForm({...form, stock:e.target.value})}/>
          <button className="btn btn-blue" type="submit">+ Tambah Hadiah</button>
        </form>
      </div>

      <table className="table" style={{marginTop:10}}>
        <thead>
          <tr>
            <th>Nama Barang</th>
            <th>Stok Barang</th>
            <th style={{width:160}}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan="3">Memuat...</td></tr>
          ) : rows.length === 0 ? (
            <tr><td colSpan="3">Belum ada data hadiah.</td></tr>
          ) : rows.map(r=>(
            <tr key={r.id}>
              <td>
                {editingId===r.id ? (
                  <input className="input" value={editVal.name}
                         onChange={e=>setEditVal(v=>({...v,name:e.target.value}))}/>
                ) : r.name}
              </td>
              <td>
                {editingId===r.id ? (
                  <input className="number" type="number" min="0" value={editVal.stock}
                         onChange={e=>setEditVal(v=>({...v,stock:e.target.value}))}/>
                ) : r.stock}
              </td>
              <td className="right-actions">
                {editingId===r.id ? (
                  <>
                    <button className="btn btn-green btn-sm" onClick={()=>saveEdit(r.id)}>Simpan</button>
                    <button className="btn btn-gray btn-sm" onClick={()=>setEditingId(null)}>Batal</button>
                  </>
                ) : (
                  <>
                    <button className="btn btn-blue btn-sm" onClick={()=>startEdit(r)}>Edit</button>
                    <button className="btn btn-red btn-sm" onClick={()=>remove(r.id)}>Hapus</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
