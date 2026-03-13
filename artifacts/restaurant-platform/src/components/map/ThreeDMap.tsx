import React, { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { OrbitControls, Html } from '@react-three/drei'
import { Table } from '@workspace/api-client-react'
import { ReservationModal } from '@/components/modals/ReservationModal'
import * as THREE from 'three'

// ── Status colours ────────────────────────────────────────────────────────────
const STATUS_COLOR: Record<string, string> = {
  available: '#10b981',
  reserved:  '#f43f5e',
  occupied:  '#71717a',
  cleaning:  '#3b82f6',
}
const STATUS_LABEL: Record<string, string> = {
  available: 'Свободен',
  reserved:  'Забронирован',
  occupied:  'Занят',
  cleaning:  'Уборка',
}

// ── Shared materials (created once, reused for low draw-calls) ────────────────
const MAT_FLOOR  = new THREE.MeshLambertMaterial({ color: '#b58b60' })
const MAT_WALL   = new THREE.MeshLambertMaterial({ color: '#1e1a16' })
const MAT_WOOD   = new THREE.MeshLambertMaterial({ color: '#7c5c3e' })
const MAT_CHAIR  = new THREE.MeshLambertMaterial({ color: '#4a3728' })
const MAT_BAR    = new THREE.MeshLambertMaterial({ color: '#2a2016' })
const MAT_GLASS  = new THREE.MeshLambertMaterial({ color: '#8ec5d0', transparent: true, opacity: 0.22 })
const MAT_PLANT  = new THREE.MeshLambertMaterial({ color: '#2d7a2d' })
const MAT_POT    = new THREE.MeshLambertMaterial({ color: '#8b6914' })
const MAT_CEIL   = new THREE.MeshLambertMaterial({ color: '#141414' })
const MAT_LIGHT  = new THREE.MeshLambertMaterial({ color: '#ffe08a', emissive: new THREE.Color('#ffe08a'), emissiveIntensity: 1 })

// ── Low-poly dining table (top + 4 legs + 4 chairs) ──────────────────────────
function DiningTable({ table, position, onClick }: {
  table: Table
  position: [number, number, number]
  onClick: () => void
}) {
  const groupRef = useRef<THREE.Group>(null!)
  const [hovered, setHovered] = useState(false)

  const color = STATUS_COLOR[table.status] ?? STATUS_COLOR.available
  const mat = new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color), emissiveIntensity: hovered ? 0.6 : 0.15 })

  useFrame(() => {
    if (groupRef.current) {
      const s = hovered ? 1.08 : 1.0
      groupRef.current.scale.lerp(new THREE.Vector3(s, s, s), 0.15)
    }
  })

  // Chair positions (N/S/E/W)
  const chairDirs: [number, number][] = [[-0.82, 0], [0.82, 0], [0, -0.82], [0, 0.82]]

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onClick() }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto' }}
    >
      {/* Table top — flat box */}
      <mesh position={[0, 0.38, 0]} material={mat} castShadow>
        <boxGeometry args={[1.2, 0.07, 1.2]} />
      </mesh>

      {/* 4 legs — thin boxes (cheaper than cylinders) */}
      {([[-0.48, -0.48], [0.48, -0.48], [-0.48, 0.48], [0.48, 0.48]] as [number,number][]).map(([x, z], i) => (
        <mesh key={i} position={[x, 0.18, z]} material={MAT_WOOD} castShadow>
          <boxGeometry args={[0.07, 0.36, 0.07]} />
        </mesh>
      ))}

      {/* 4 chairs — single box each */}
      {chairDirs.map(([cx, cz], i) => (
        <mesh key={i} position={[cx, 0.26, cz]} material={MAT_CHAIR} castShadow>
          <boxGeometry args={[0.46, 0.07, 0.46]} />
        </mesh>
      ))}

      {/* Hover label */}
      {hovered && (
        <Html center position={[0, 0.9, 0]} style={{ pointerEvents: 'none' }}>
          <div style={{ background: 'rgba(0,0,0,0.9)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', fontSize: 12, borderRadius: 10, padding: '6px 12px', whiteSpace: 'nowrap', textAlign: 'center' }}>
            <div style={{ fontWeight: 700 }}>{table.label}</div>
            <div style={{ color: '#aaa', fontSize: 11 }}>{STATUS_LABEL[table.status]}</div>
            <div style={{ color: '#d4af37', fontSize: 10, marginTop: 2 }}>Нажмите для бронирования</div>
          </div>
        </Html>
      )}
    </group>
  )
}

// ── Low-poly bar stool ────────────────────────────────────────────────────────
function BarStool({ table, position, onClick }: {
  table: Table
  position: [number, number, number]
  onClick: () => void
}) {
  const [hovered, setHovered] = useState(false)
  const color = STATUS_COLOR[table.status] ?? STATUS_COLOR.available
  const mat = new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color), emissiveIntensity: hovered ? 0.6 : 0.18 })

  return (
    <group
      position={position}
      onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onClick() }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto' }}
    >
      {/* Seat disc — 6-sided = hexagon, cheap */}
      <mesh position={[0, 0.70, 0]} material={mat} castShadow>
        <cylinderGeometry args={[0.18, 0.18, 0.06, 6]} />
      </mesh>
      {/* Pole */}
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[0.04, 0.70, 0.04]} />
        <meshLambertMaterial color="#999" />
      </mesh>
      {/* Base */}
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.05, 6]} />
        <meshLambertMaterial color="#666" />
      </mesh>

      {hovered && (
        <Html center position={[0, 1.15, 0]} style={{ pointerEvents: 'none' }}>
          <div style={{ background: 'rgba(0,0,0,0.9)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', fontSize: 12, borderRadius: 10, padding: '6px 12px', whiteSpace: 'nowrap', textAlign: 'center' }}>
            <div style={{ fontWeight: 700 }}>{table.label}</div>
            <div style={{ color: '#aaa', fontSize: 11 }}>{STATUS_LABEL[table.status]}</div>
            <div style={{ color: '#d4af37', fontSize: 10, marginTop: 2 }}>Нажмите для бронирования</div>
          </div>
        </Html>
      )}
    </group>
  )
}

// ── Low-poly plant (cone + cylinder, 5 sides) ─────────────────────────────────
function Plant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.16, 0]} material={MAT_POT}>
        <cylinderGeometry args={[0.13, 0.09, 0.30, 5]} />
      </mesh>
      <mesh position={[0, 0.62, 0]} material={MAT_PLANT} castShadow>
        <coneGeometry args={[0.22, 0.60, 5]} />
      </mesh>
    </group>
  )
}

// ── Ceiling lamp (emissive sphere, no point light) ────────────────────────────
function CeilLamp({ position }: { position: [number, number, number] }) {
  return (
    <mesh position={position} material={MAT_LIGHT}>
      <sphereGeometry args={[0.12, 6, 6]} />
    </mesh>
  )
}

// ── Main static room geometry (instanced where possible) ─────────────────────
function Room() {
  return (
    <>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={MAT_FLOOR} receiveShadow>
        <planeGeometry args={[20, 20]} />
      </mesh>

      {/* Ceiling */}
      <mesh position={[0, 4.0, 0]} material={MAT_CEIL}>
        <boxGeometry args={[20, 0.12, 20]} />
      </mesh>

      {/* Back wall */}
      <mesh position={[0, 2, 10]} material={MAT_WALL}>
        <boxGeometry args={[20, 4, 0.18]} />
      </mesh>

      {/* Left wall */}
      <mesh position={[-10, 2, 0]} material={MAT_WALL}>
        <boxGeometry args={[0.18, 4, 20]} />
      </mesh>

      {/* Right wall */}
      <mesh position={[10, 2, 0]} material={MAT_WALL}>
        <boxGeometry args={[0.18, 4, 20]} />
      </mesh>

      {/* Glass panels — left side (4 panes) */}
      {[-6, -2, 2, 6].map(z => (
        <mesh key={`gl${z}`} position={[-9.88, 1.8, z]} rotation={[0, Math.PI / 2, 0]} material={MAT_GLASS}>
          <boxGeometry args={[2.0, 2.6, 0.06]} />
        </mesh>
      ))}
      {/* Glass panels — right side */}
      {[-6, -2, 2, 6].map(z => (
        <mesh key={`gr${z}`} position={[9.88, 1.8, z]} rotation={[0, Math.PI / 2, 0]} material={MAT_GLASS}>
          <boxGeometry args={[2.0, 2.6, 0.06]} />
        </mesh>
      ))}

      {/* Bar counter */}
      <mesh position={[0, 0.96, 5]} material={MAT_WOOD} castShadow>
        <boxGeometry args={[5, 0.10, 0.78]} />
      </mesh>
      <mesh position={[0, 0.47, 5]} material={MAT_BAR} castShadow>
        <boxGeometry args={[5, 0.94, 0.70]} />
      </mesh>
      {/* Bar back shelf */}
      <mesh position={[0, 1.9, 5.1]} material={MAT_WOOD}>
        <boxGeometry args={[4, 0.06, 0.28]} />
      </mesh>

      {/* Corner plants */}
      <Plant position={[-8.5, 0, -8.5]} />
      <Plant position={[ 8.5, 0, -8.5]} />
      <Plant position={[-8.5, 0,  7.0]} />
      <Plant position={[ 8.5, 0,  7.0]} />

      {/* Ceiling lamps */}
      {[[-4, 3.8, -2], [0, 3.8, -2], [4, 3.8, -2],
        [-4, 3.8, -5], [0, 3.8, -5], [4, 3.8, -5],
        [0, 3.8, 4]].map((p, i) => (
        <CeilLamp key={i} position={p as [number,number,number]} />
      ))}

      {/* Floor groove lines (2 polys) */}
      {[-6, -2, 2, 6].map((z, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, z]}>
          <planeGeometry args={[20, 0.04]} />
          <meshLambertMaterial color="#8a6840" />
        </mesh>
      ))}
    </>
  )
}

// ── Table 3D positions keyed by tableId ───────────────────────────────────────
const TABLE_3D: Record<string, [number, number, number]> = {
  "1t": [-4.0, 0,  -1.0],
  "2t": [ 0.0, 0,  -1.0],
  "3t": [-6.0, 0,  -3.5],
  "4t": [-1.0, 0,  -3.5],
  "5t": [ 4.5, 0,  -1.0],
  "6t": [ 4.5, 0,  -3.5],
  "1B": [-2.4, 0,   4.3],
  "2B": [-0.8, 0,   4.3],
  "3B": [ 0.8, 0,   4.3],
  "4B": [ 2.4, 0,   4.3],
}

// ── Scene ─────────────────────────────────────────────────────────────────────
function Scene({ tables, onTableClick }: {
  tables: Table[]
  onTableClick: (t: Table) => void
}) {
  return (
    <>
      <color attach="background" args={['#0c0c12']} />
      <ambientLight intensity={0.5} color="#fff8ec" />
      <directionalLight
        position={[4, 10, 4]}
        intensity={0.9}
        castShadow
        shadow-mapSize={[1024, 1024]}
        color="#fff5e0"
      />

      <Room />

      {tables.map(table => {
        const pos = TABLE_3D[table.tableId]
        if (!pos) return null
        return table.type === 'bar'
          ? <BarStool  key={table.id} table={table} position={pos} onClick={() => onTableClick(table)} />
          : <DiningTable key={table.id} table={table} position={pos} onClick={() => onTableClick(table)} />
      })}

      <OrbitControls
        enablePan
        maxPolarAngle={Math.PI / 2.1}
        minDistance={5}
        maxDistance={24}
        target={[0, 1, 0]}
      />
    </>
  )
}

// ── Public component ──────────────────────────────────────────────────────────
interface ThreeDMapProps { tables: Table[]; onTableClick?: (t: Table) => void }

export function ThreeDMap({ tables, onTableClick }: ThreeDMapProps) {
  const [selected, setSelected] = useState<Table | null>(null)

  const handleClick = (table: Table) => {
    setSelected(table)
    onTableClick?.(table)
  }

  return (
    <div className="w-full rounded-3xl overflow-hidden shadow-2xl relative bg-zinc-950 border border-white/10"
         style={{ height: 600 }}>

      <Canvas
        shadows
        camera={{ position: [0, 11, 16], fov: 46 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <Scene tables={tables} onTableClick={handleClick} />
      </Canvas>

      {/* HUD */}
      <div className="absolute top-4 left-5 pointer-events-none select-none">
        <h3 className="font-bold text-white text-xl drop-shadow-lg">3D Вид зала</h3>
        <p className="text-zinc-400 text-sm">Drag to rotate · Scroll to zoom · Click a table</p>
      </div>

      {/* Status legend */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-3 pointer-events-none">
        {[
          { label: 'Свободен',     color: '#10b981' },
          { label: 'Забронирован', color: '#f43f5e' },
          { label: 'Занят',        color: '#71717a' },
          { label: 'Уборка',       color: '#3b82f6' },
        ].map(({ label, color }) => (
          <div key={label}
            className="flex items-center gap-1.5 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
            <span className="text-xs text-white">{label}</span>
          </div>
        ))}
      </div>

      {/* Reservation modal — rendered as normal React DOM outside the Canvas */}
      <ReservationModal
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        table={selected}
      />
    </div>
  )
}
