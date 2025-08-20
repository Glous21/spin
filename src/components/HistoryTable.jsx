import { useEffect, useMemo, useState } from 'react'
import { getHistory, deleteHistory } from '../api/api'

const PAGE = 8

export default function HistoryTable({ refreshSignal }) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [selectedDate, setSelectedDate] = useState('') // filter tanggal

  const load = async () => {
    setLoading(true)
    const { data } = await getHistory()
    setRows(data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])
  useEffect(() => { if (refreshSignal) load() }, [refreshSignal])

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    let result = rows

    // filter pencarian teks
    if (s) {
      result = result.filter(r =>
        (r.winner_name || '').toLowerCase().includes(s) ||
        (r.prize_name || '').toLowerCase().includes(s)
      )
    }

    // filter berdasarkan tanggal
    if (selectedDate) {
      result = result.filter(r => {
        const dateStr = new Date(r.date).toISOString().slice(0, 10) // format YYYY-MM-DD
        return dateStr === selectedDate
      })
    }

    return result
  }, [rows, q, selectedDate])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE))
  const paged = filtered.slice((page - 1) * PAGE, page * PAGE)

  const remove = async (id) => {
    if (!confirm('Hapus histori ini?')) return
    await deleteHistory(id)
    await load()
  }

  return (
    <div className="card">
      <div className="footer-row" style={{ gap: 10 }}>
        <h2>Histori Pemenang</h2>

        {/* Filter tanggal */}
        <div style={{ position: "relative" }}>
          <button
            type="button"
            className="btn btn-green"
            onClick={() => document.getElementById("filter-date").showPicker()} // buka datepicker
            style={{ display: "flex", alignItems: "center", gap: 6 }}
          >
            📅 Pilih Tanggal
          </button>
          <input
            id="filter-date"
            type="date"
            value={selectedDate}
            onChange={(e) => { setSelectedDate(e.target.value); setPage(1) }}
            style={{ position: "absolute", opacity: 0, pointerEvents: "none" }}
          />
        </div>

        <input
          className="input search"
          placeholder="Cari nama / hadiah..."
          value={q}
          onChange={e => { setQ(e.target.value); setPage(1) }}
        />
      </div>

      <table className="table" style={{ marginTop: 10 }}>
        <thead>
          <tr>
            <th>Nama Pemenang</th>
            <th>Hadiah</th>
            <th>Tanggal</th>
            <th style={{ width: 100 }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan="4">Memuat...</td></tr>
          ) : paged.length === 0 ? (
            <tr><td colSpan="4">Belum ada histori.</td></tr>
          ) : paged.map(r => (
            <tr key={r.id}>
              <td>{r.winner_name}</td>
              <td>{r.prize_name}</td>
              <td>{new Date(r.date).toLocaleDateString('id-ID')}</td>
              <td>
                <button className="btn btn-red btn-sm" onClick={() => remove(r.id)}>Hapus</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="footer-row">
        <div className="pagination">
          {Array.from({ length: pageCount }, (_, i) => i + 1)
            .slice(Math.max(0, page - 2), Math.max(0, page - 2) + 5)
            .map(n => (
              <button
                key={n}
                className={`page-btn ${n === page ? 'active' : ''}`}
                onClick={() => setPage(n)}
              >
                {n}
              </button>
            ))}
        </div>
        <div style={{ color: 'var(--muted)', fontSize: 13 }}>
          {filtered.length} entri • halaman {page}/{pageCount}
        </div>
      </div>
    </div>
  )
}
