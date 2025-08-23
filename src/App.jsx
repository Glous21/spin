import { useEffect, useState } from 'react'
import SpinWheel from './components/SpinWheel.jsx'
import PrizeTable from './components/PrizeTable.jsx'
import HistoryTable from './components/HistoryTable.jsx'
import { getPrizes } from './api/api.js'
import Login from './components/Login.jsx'

export default function App() {
  const [prizes, setPrizes] = useState([])
  const [refreshHistory, setRefreshHistory] = useState(0)
  const [admin, setAdmin] = useState(null) // null = belum login
  const [darkMode, setDarkMode] = useState(() => {
    // cek localStorage pertama kali
    return localStorage.getItem("theme") === "dark"
  })

  const loadPrizes = async () => {
    const { data } = await getPrizes()
    setPrizes(data)
  }

  useEffect(() => {
    if (admin) {
      loadPrizes()
    }
  }, [admin])

  // apply dark/light ke body
  useEffect(() => {
    if (darkMode) {
      document.body.classList.remove("light")
      document.body.classList.add("dark")
      localStorage.setItem("theme", "dark")
    } else {
      document.body.classList.remove("dark")
      document.body.classList.add("light")
      localStorage.setItem("theme", "light")
    }
  }, [darkMode])

  // Kalau belum login → tampilkan halaman login
  if (!admin) {
    return <Login onLogin={setAdmin} />
  }

  // Kalau sudah login → tampilkan dashboard
  return (
    <div className="container">
      <div className="header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img
            src="/images/kap.png"
            width="48"
            height="48"
            style={{ borderRadius: 12 }}
          />
          <div>
            <div style={{ fontWeight: 800 }}>Kapten Naratel</div>
            <div style={{ color: 'var(--muted)', fontSize: 13 }}>
              Dashboard Spin Wheel
            </div>
          </div>
        </div>

        {/* Kanan header */}
        <div
          style={{
            marginLeft: 'auto',
            display: 'flex',
            gap: 16,
            alignItems: 'center',
          }}
        >
          {/* Toggle dark/light */}
          <button
            className="btn btn-gray"
            onClick={() => setDarkMode((v) => !v)}
          >
            {darkMode ? '🌞 Light Mode' : '🌙 Dark Mode'}
          </button>

          <div style={{ fontSize: 14 }}>
            <div>Username Admin: {admin.username}</div>
            <div>Kode Layanan: {admin.kodeLayanan}</div>
          </div>
          <button className="btn btn-red" onClick={() => setAdmin(null)}>
            Logout
          </button>
        </div>
      </div>

      <div className="grid">
        <SpinWheel
          prizes={prizes}
          onWin={() => {
            loadPrizes()
            setRefreshHistory((x) => x + 1)
          }}
        />
        <PrizeTable onChange={(d) => setPrizes(d)} />
      </div>

      <div style={{ marginTop: 16 }}>
        <HistoryTable refreshSignal={refreshHistory} />
      </div>
    </div>
  )
}
