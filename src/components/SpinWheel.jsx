import { useEffect, useRef, useState, useMemo } from 'react'
import { addHistory } from '../api/api'

const COLORS = ['#ef4444','#eab308','#22c55e','#3b82f6','#06b6d4','#a855f7','#f97316','#84cc16']

// Pilih hadiah dengan peluang sesuai stok
function weightedPick(prizes){
  if (!prizes.length) return null
  const total = prizes.reduce((a,p)=> a+(Number(p.stock)||0),0)
  if (total===0) return null

  let r = Math.random()*total
  for(let i=0;i<prizes.length;i++){
    r -= (Number(prizes[i].stock)||0)
    if (r <= 0) return prizes[i]
  }
  return prizes[0] // fallback
}

export default function SpinWheel({ prizes, onWin }){
  const canvasRef = useRef(null)
  const [spinning, setSpinning] = useState(false)
  const [rotation, setRotation] = useState(0)
  const [logo, setLogo] = useState(null)
  const size = 520

  const segments = useMemo(()=> prizes ?? [], [prizes])

  // preload logo
  useEffect(()=>{
    const img = new Image()
    img.src = "/images/kap.png"
    img.onload = () => setLogo(img)
    img.onerror = () => setLogo(null)
  },[])

  // gambar roda
  useEffect(()=>{
    const canvas = canvasRef.current
    if(!canvas) return

    const dpr = window.devicePixelRatio || 1
    canvas.width = size * dpr
    canvas.height = size * dpr
    canvas.style.width = size + "px"
    canvas.style.height = size + "px"

    const ctx = canvas.getContext('2d')
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const radius = size/2
    const cx = radius, cy = radius
    ctx.clearRect(0,0,size,size)

    const n = segments.length || 1
    const anglePer = (2*Math.PI)/n

    for(let i=0;i<n;i++){
      const start = i*anglePer
      const end = start + anglePer
      ctx.beginPath()
      ctx.moveTo(cx,cy)
      ctx.arc(cx,cy,radius,start,end)
      ctx.closePath()
      ctx.fillStyle = COLORS[i % COLORS.length]
      ctx.fill()

      ctx.save()
      ctx.fillStyle = '#111827'
      ctx.translate(cx, cy)
      ctx.rotate(start + anglePer/2)
      ctx.textAlign = 'center'
      ctx.font = 'bold 18px system-ui, sans-serif'
      const label = segments[i]?.name ?? `Hadiah ${i+1}`
      ctx.fillText(label, radius*0.62, 6)

      ctx.font = '12px system-ui, sans-serif'
      const s = Number(segments[i]?.stock ?? 0)
      const stxt = s>0 ? `stok: ${s}` : 'habis'
      ctx.fillText(stxt, radius*0.62, 24)
      ctx.restore()
    }

    // lingkaran tengah
    ctx.beginPath()
    ctx.arc(cx,cy,54,0,2*Math.PI)
    ctx.fillStyle = '#fff'
    ctx.fill()
    ctx.lineWidth = 6
    ctx.strokeStyle = 'rgba(0,0,0,.15)'
    ctx.stroke()

    // isi tengah
    if (logo){
      const r = 48
      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, 2*Math.PI)
      ctx.closePath()
      ctx.clip()
      ctx.drawImage(logo, cx-r, cy-r, r*2, r*2)
      ctx.restore()
    } else {
      ctx.fillStyle='#111827'
      ctx.font='bold 14px system-ui, sans-serif'
      ctx.textAlign='center'
      ctx.fillText('KAPTEN', cx, cy-4)
      ctx.fillText('NARATEL', cx, cy+14)
    }

  }, [segments, logo])

  const handleSpin = async () => {
    if (spinning || !segments.length) return
    const candidate = weightedPick(segments)
    if (!candidate){
      alert('Semua stok hadiah habis.')
      return
    }

    const n = segments.length
    const idx = segments.findIndex(s => s.id === candidate.id)
    const anglePer = 360 / n

    // posisi segmen terpilih
    const segStart = idx * anglePer
    const segMiddle = segStart + anglePer/2

    // pointer ada di kanan (0°), jadi arahkan ke tengah segmen
    const adjustedAngle = 360 - segMiddle

    // banyak putaran biar dramatis
    const baseRot = 360*6
    const randomOffset = (Math.random()-0.5) * (anglePer * 0.6) // jatuh di sekitar tengah
    const target = baseRot + adjustedAngle + randomOffset

    setSpinning(true)
    setRotation(target) // absolute rotation

    setTimeout(async ()=>{
      try{
        let name = window.prompt('Nama pemenang? (opsional)', '')
        if (!name || !name.trim()){
          const code = 'K' + Math.random().toString().slice(2,6)
          name = `${code} (Guest)`
        }
        await addHistory({ winner_name: name.trim(), prize_name: candidate.name })
        onWin?.(candidate)
      }catch(e){
        console.error(e)
        alert('Gagal menyimpan histori.')
      }finally{
        setSpinning(false)
        setRotation(r => r % 360) // reset agar tidak akumulatif
      }
    }, 4200)
  }

  return (
    <div className="card wheel-wrap">
      <h2>Spin Wheel</h2>
      <div className="wheel-container" style={{ position:'relative', width:size, height:size }}>
        <canvas 
          ref={canvasRef} 
          className="canvas" 
          style={{
            transform:`rotate(${rotation}deg)`,
            transition: spinning ? 'transform 4s cubic-bezier(.17,.67,.3,1.02)' : 'none'
          }}
        />
        {/* pointer */}
        <div 
          className="pointer" 
          style={{
            position:'absolute',
            top:'50%',
            right:'-22px',
            transform:'translateY(-50%)',
            width:0,
            height:0,
            borderTop:'20px solid transparent',
            borderBottom:'20px solid transparent',
            borderLeft:'34px solid #111827',
            filter:'drop-shadow(0 0 4px rgba(0,0,0,.5))',
            zIndex:10
          }}
        ></div>
        <div
          style={{
            position:'absolute',
            top:'50%',
            right:'8px',
            transform:'translateY(-50%)',
            width:'14px',
            height:'14px',
            background:'#fbbf24',
            border:'2px solid #111827',
            borderRadius:'50%',
            zIndex:11
          }}
        ></div>
      </div>

      <div className="meta">
        <span className="badge">Total Hadiah: {segments.length}</span>
        <span className="badge">Bobot = stok</span>
      </div>

      <button className="btn btn-green" onClick={handleSpin} disabled={spinning || !segments.length}>
        {spinning ? 'Berputar...' : 'SPIN'}
      </button>
    </div>
  )
}
