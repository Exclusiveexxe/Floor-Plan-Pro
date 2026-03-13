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

// Warm restaurant palette matching the 2D image
const C_FLOOR  = '#c8a870'   // warm honey wood
const C_WALL_L = '#f0ebe2'   // off-white / cream side walls
const C_WALL_B = '#1e1a16'   // dark feature back wall
const C_CEIL   = '#e8e0d0'   // light ceiling
const C_WOOD   = '#8b6340'   // bar / furniture wood
const C_CHAIR  = '#5a4535'   // chair upholstery
const C_GLASS  = '#b8d8e8'   // glass tint

// ── Dining table with chairs ──────────────────────────────────────────────────
function DiningTable({ table, position, onClick }: {
  table: Table; position: [number, number, number]; onClick: () => void
}) {
  const groupRef = useRef<THREE.Group>(null!)
  const [hovered, setHovered] = useState(false)
  const color = STATUS_COLOR[table.status] ?? STATUS_COLOR.available

  useFrame(() => {
    if (groupRef.current) {
      const s = hovered ? 1.09 : 1.0
      groupRef.current.scale.lerp(new THREE.Vector3(s, s, s), 0.18)
    }
  })

  return (
    <group
      ref={groupRef} position={position}
      onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onClick() }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto' }}
    >
      {/* Table surface */}
      <mesh position={[0, 0.40, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.15, 0.06, 1.15]} />
        <meshLambertMaterial color={color} emissive={new THREE.Color(color)} emissiveIntensity={hovered ? 0.5 : 0.12} />
      </mesh>
      {/* Table apron */}
      <mesh position={[0, 0.36, 0]}>
        <boxGeometry args={[1.10, 0.04, 1.10]} />
        <meshLambertMaterial color={C_WOOD} />
      </mesh>
      {/* 4 legs */}
      {([[-0.46,-0.46],[0.46,-0.46],[-0.46,0.46],[0.46,0.46]] as [number,number][]).map(([x,z],i)=>(
        <mesh key={i} position={[x,0.19,z]} castShadow>
          <boxGeometry args={[0.06,0.38,0.06]} />
          <meshLambertMaterial color={C_WOOD} />
        </mesh>
      ))}
      {/* 4 chairs */}
      {([[-0.80,0],[0.80,0],[0,-0.80],[0,0.80]] as [number,number][]).map(([cx,cz],i)=>(
        <group key={i} position={[cx,0,cz]}>
          {/* seat */}
          <mesh position={[0,0.28,0]} castShadow>
            <boxGeometry args={[0.44,0.06,0.44]} />
            <meshLambertMaterial color={C_CHAIR} />
          </mesh>
          {/* back */}
          <mesh position={[cx>0?0.02:-0.02,0.50,cz>0?0.02:-0.02]} castShadow>
            <boxGeometry args={[Math.abs(cz)>0?0.40:0.06, 0.38, Math.abs(cz)>0?0.06:0.40]} />
            <meshLambertMaterial color={C_CHAIR} />
          </mesh>
          {/* legs */}
          {([[-0.17,-0.17],[0.17,-0.17],[-0.17,0.17],[0.17,0.17]] as [number,number][]).map(([lx,lz],j)=>(
            <mesh key={j} position={[lx,0.13,lz]}>
              <boxGeometry args={[0.04,0.26,0.04]} />
              <meshLambertMaterial color={C_WOOD} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Hover label */}
      {hovered && (
        <Html center position={[0,0.95,0]} style={{pointerEvents:'none'}}>
          <div style={{background:'rgba(0,0,0,.92)',border:'1px solid rgba(255,255,255,.18)',color:'#fff',fontSize:12,borderRadius:12,padding:'7px 14px',whiteSpace:'nowrap',textAlign:'center',boxShadow:'0 8px 32px rgba(0,0,0,.6)'}}>
            <div style={{fontWeight:700,fontSize:13}}>{table.label}</div>
            <div style={{color:'#aaa',fontSize:11}}>{STATUS_LABEL[table.status]}</div>
            <div style={{color:'#d4af37',fontSize:10,marginTop:3}}>Нажмите для бронирования</div>
          </div>
        </Html>
      )}
    </group>
  )
}

// ── Bar stool ─────────────────────────────────────────────────────────────────
function BarStool({ table, position, onClick }: {
  table: Table; position: [number, number, number]; onClick: () => void
}) {
  const [hovered, setHovered] = useState(false)
  const color = STATUS_COLOR[table.status] ?? STATUS_COLOR.available

  return (
    <group position={position}
      onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onClick() }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto' }}
    >
      <mesh position={[0,0.72,0]} castShadow>
        <cylinderGeometry args={[0.20,0.18,0.07,8]} />
        <meshLambertMaterial color={color} emissive={new THREE.Color(color)} emissiveIntensity={hovered?0.55:0.20} />
      </mesh>
      {/* seat pad cushion */}
      <mesh position={[0,0.75,0]}>
        <cylinderGeometry args={[0.17,0.17,0.04,8]} />
        <meshLambertMaterial color={C_CHAIR} />
      </mesh>
      {/* pole */}
      <mesh position={[0,0.37,0]}>
        <boxGeometry args={[0.05,0.74,0.05]} />
        <meshLambertMaterial color="#aaa" />
      </mesh>
      {/* base */}
      <mesh position={[0,0.03,0]}>
        <cylinderGeometry args={[0.18,0.18,0.05,8]} />
        <meshLambertMaterial color="#888" />
      </mesh>
      {hovered && (
        <Html center position={[0,1.15,0]} style={{pointerEvents:'none'}}>
          <div style={{background:'rgba(0,0,0,.92)',border:'1px solid rgba(255,255,255,.18)',color:'#fff',fontSize:12,borderRadius:12,padding:'7px 14px',whiteSpace:'nowrap',textAlign:'center'}}>
            <div style={{fontWeight:700}}>{table.label}</div>
            <div style={{color:'#aaa',fontSize:11}}>{STATUS_LABEL[table.status]}</div>
            <div style={{color:'#d4af37',fontSize:10,marginTop:3}}>Нажмите для бронирования</div>
          </div>
        </Html>
      )}
    </group>
  )
}

// ── Bar counter ───────────────────────────────────────────────────────────────
function BarCounter() {
  return (
    <group position={[0,0,5.5]}>
      {/* counter top */}
      <mesh position={[0,0.98,0]} castShadow receiveShadow>
        <boxGeometry args={[5.2,0.08,0.82]} />
        <meshLambertMaterial color={C_WOOD} />
      </mesh>
      {/* counter body */}
      <mesh position={[0,0.49,0]} castShadow>
        <boxGeometry args={[5.2,0.98,0.74]} />
        <meshLambertMaterial color='#3a2c1c' />
      </mesh>
      {/* foot rail */}
      <mesh position={[0,0.12,0.3]}>
        <boxGeometry args={[5.0,0.05,0.05]} />
        <meshLambertMaterial color='#888' />
      </mesh>
      {/* back shelves */}
      {[1.55,2.10,2.65].map((y,i)=>(
        <mesh key={i} position={[0,y,0.12]}>
          <boxGeometry args={[4.2,0.05,0.28]} />
          <meshLambertMaterial color={C_WOOD} />
        </mesh>
      ))}
      {/* bottles */}
      {[-1.4,-0.7,0,0.7,1.4].map((x,i)=>(
        <mesh key={i} position={[x,2.05,0.14]} castShadow>
          <cylinderGeometry args={[0.055,0.055,0.38,6]} />
          <meshLambertMaterial color={['#1a4a1a','#8b2222','#2a1a5e','#4a3a00','#1a3a4a'][i]} />
        </mesh>
      ))}
    </group>
  )
}

// ── Plant ─────────────────────────────────────────────────────────────────────
function Plant({ pos, size=1 }: { pos:[number,number,number]; size?:number }) {
  return (
    <group position={pos} scale={size}>
      <mesh position={[0,0.17,0]}>
        <cylinderGeometry args={[0.14,0.10,0.32,6]} />
        <meshLambertMaterial color='#9b7a24' />
      </mesh>
      <mesh position={[0,0.62,0]} castShadow>
        <coneGeometry args={[0.24,0.62,6]} />
        <meshLambertMaterial color='#2d7a2d' />
      </mesh>
      <mesh position={[0,0.90,0]} castShadow>
        <coneGeometry args={[0.17,0.44,6]} />
        <meshLambertMaterial color='#3a9c3a' />
      </mesh>
    </group>
  )
}

// ── Sofa ──────────────────────────────────────────────────────────────────────
function Sofa({ pos }: { pos:[number,number,number] }) {
  return (
    <group position={pos}>
      <mesh position={[0,0.20,0]} castShadow>
        <boxGeometry args={[2.4,0.38,0.92]} />
        <meshLambertMaterial color='#4a3f38' />
      </mesh>
      <mesh position={[0,0.58,-0.38]} castShadow>
        <boxGeometry args={[2.4,0.52,0.18]} />
        <meshLambertMaterial color='#4a3f38' />
      </mesh>
      {[-1.1,1.1].map((x,i)=>(
        <mesh key={i} position={[x,0.28,0]}>
          <boxGeometry args={[0.20,0.44,0.92]} />
          <meshLambertMaterial color='#4a3f38' />
        </mesh>
      ))}
    </group>
  )
}

// ── Room shell ────────────────────────────────────────────────────────────────
function Room() {
  return (
    <>
      {/* Floor — warm wood */}
      <mesh rotation={[-Math.PI/2,0,0]} receiveShadow>
        <planeGeometry args={[20,20]} />
        <meshLambertMaterial color={C_FLOOR} />
      </mesh>
      {/* Floor plank lines */}
      {[-6,-2,2,6].map((z,i)=>(
        <mesh key={i} rotation={[-Math.PI/2,0,0]} position={[0,0.001,z]}>
          <planeGeometry args={[20,0.035]} />
          <meshLambertMaterial color='#a8844a' />
        </mesh>
      ))}

      {/* Ceiling — light */}
      <mesh position={[0,4.1,0]}>
        <boxGeometry args={[20.2,0.12,20.2]} />
        <meshLambertMaterial color={C_CEIL} />
      </mesh>

      {/* Left wall — cream */}
      <mesh position={[-10,2,0]}>
        <boxGeometry args={[0.16,4,20]} />
        <meshLambertMaterial color={C_WALL_L} />
      </mesh>
      {/* Right wall — cream */}
      <mesh position={[10,2,0]}>
        <boxGeometry args={[0.16,4,20]} />
        <meshLambertMaterial color={C_WALL_L} />
      </mesh>
      {/* Back wall — dark feature */}
      <mesh position={[0,2,10]}>
        <boxGeometry args={[20,4,0.16]} />
        <meshLambertMaterial color={C_WALL_B} />
      </mesh>
      {/* Front opening (no wall) */}

      {/* Glass panels left */}
      {[-6,-2,2,6].map(z=>(
        <group key={`gl${z}`} position={[-9.91,1.8,z]}>
          {/* Frame */}
          <mesh>
            <boxGeometry args={[0.10,2.8,2.15]} />
            <meshLambertMaterial color='#555' />
          </mesh>
          {/* Glass pane */}
          <mesh position={[0.04,0,0]}>
            <boxGeometry args={[0.04,2.60,1.95]} />
            <meshLambertMaterial color={C_GLASS} transparent opacity={0.25} />
          </mesh>
        </group>
      ))}
      {/* Glass panels right */}
      {[-6,-2,2,6].map(z=>(
        <group key={`gr${z}`} position={[9.91,1.8,z]}>
          <mesh>
            <boxGeometry args={[0.10,2.8,2.15]} />
            <meshLambertMaterial color='#555' />
          </mesh>
          <mesh position={[-0.04,0,0]}>
            <boxGeometry args={[0.04,2.60,1.95]} />
            <meshLambertMaterial color={C_GLASS} transparent opacity={0.25} />
          </mesh>
        </group>
      ))}

      {/* Ceiling light fixtures (emissive discs) */}
      {[[-4,4.05,-2],[0,4.05,-2],[4,4.05,-2],
        [-4,4.05,-5],[0,4.05,-5],[4,4.05,-5],[0,4.05,3.5]].map((p,i)=>(
        <mesh key={i} position={p as [number,number,number]} rotation={[Math.PI/2,0,0]}>
          <cylinderGeometry args={[0.22,0.22,0.05,10]} />
          <meshLambertMaterial color='#ffe9a0' emissive={new THREE.Color('#ffe9a0')} emissiveIntensity={1.2} />
        </mesh>
      ))}

      {/* Artwork on back wall */}
      <mesh position={[5,2.4,9.90]}>
        <boxGeometry args={[1.6,1.1,0.06]} />
        <meshLambertMaterial color='#c8a46c' />
      </mesh>
      <mesh position={[5,2.4,9.94]}>
        <boxGeometry args={[1.38,0.88,0.04]} />
        <meshLambertMaterial color='#2a5a8a' />
      </mesh>
      <mesh position={[-5,2.4,9.90]}>
        <boxGeometry args={[1.4,1.0,0.06]} />
        <meshLambertMaterial color='#8a4a2a' />
      </mesh>

      <BarCounter />

      {/* Sofa / lounge area */}
      <Sofa pos={[7.2,0,-0.5]} />

      {/* Coffee table in lounge */}
      <mesh position={[7.2,0.28,1.0]} castShadow>
        <boxGeometry args={[1.2,0.06,0.55]} />
        <meshLambertMaterial color={C_WOOD} />
      </mesh>

      {/* Plants */}
      <Plant pos={[-8.5,0,-8.0]} size={1.2} />
      <Plant pos={[ 8.5,0,-8.0]} size={1.0} />
      <Plant pos={[-8.5,0, 6.5]} size={1.1} />
      <Plant pos={[ 8.5,0, 6.5]} size={1.3} />
      <Plant pos={[-2.0,0,-8.5]} size={0.9} />
      <Plant pos={[ 2.0,0,-8.5]} size={0.9} />
    </>
  )
}

// ── 3D positions keyed by tableId ─────────────────────────────────────────────
const TABLE_3D: Record<string,(number)[3]> = {
  "1t": [-4.5, 0, -1.2],
  "2t": [ 0.0, 0, -1.2],
  "3t": [-6.5, 0, -3.8],
  "4t": [-1.5, 0, -3.8],
  "5t": [ 4.5, 0, -1.2],
  "6t": [ 4.5, 0, -3.8],
  "1B": [-2.5, 0,  4.6],
  "2B": [-0.8, 0,  4.6],
  "3B": [ 0.8, 0,  4.6],
  "4B": [ 2.5, 0,  4.6],
}

// ── Scene ─────────────────────────────────────────────────────────────────────
function Scene({ tables, onTableClick }: { tables: Table[]; onTableClick:(t:Table)=>void }) {
  return (
    <>
      <color attach="background" args={['#f5f0e8']} />
      <ambientLight intensity={0.75} color="#fff8f0" />
      <directionalLight position={[4,10,3]} intensity={0.9} castShadow
        shadow-mapSize={[1024,1024]} color="#fff5e8" />
      <directionalLight position={[-4,8,-2]} intensity={0.35} color="#e8f0ff" />

      <Room />

      {tables.map(table => {
        const pos = TABLE_3D[table.tableId] as [number,number,number] | undefined
        if (!pos) return null
        return table.type === 'bar'
          ? <BarStool key={table.id} table={table} position={pos} onClick={()=>onTableClick(table)} />
          : <DiningTable key={table.id} table={table} position={pos} onClick={()=>onTableClick(table)} />
      })}

      <OrbitControls enablePan maxPolarAngle={Math.PI/2.08} minDistance={5} maxDistance={24} target={[0,1,0]} />
    </>
  )
}

// ── Public component ──────────────────────────────────────────────────────────
export function ThreeDMap({ tables, onTableClick }: { tables: Table[]; onTableClick?:(t:Table)=>void }) {
  const [selected, setSelected] = useState<Table|null>(null)

  return (
    <div className="w-full rounded-3xl overflow-hidden shadow-2xl relative bg-amber-50/5 border border-white/10"
         style={{height:'clamp(400px,60vh,640px)'}}>
      <Canvas shadows camera={{position:[0,11,16],fov:46}}
        gl={{antialias:true, powerPreference:'high-performance'}}>
        <Scene tables={tables} onTableClick={t=>{setSelected(t);onTableClick?.(t)}} />
      </Canvas>

      {/* HUD */}
      <div className="absolute top-4 left-5 pointer-events-none select-none">
        <h3 className="font-bold text-zinc-800 text-lg drop-shadow">3D Вид зала</h3>
        <p className="text-zinc-600 text-xs">Перетащите • Скролл • Клик по столику</p>
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-wrap gap-2 justify-center pointer-events-none">
        {[['Свободен','#10b981'],['Забронирован','#f43f5e'],['Занят','#71717a'],['Уборка','#3b82f6']].map(([l,c])=>(
          <div key={l} className="flex items-center gap-1.5 bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-full">
            <div className="w-2.5 h-2.5 rounded-full" style={{background:c}} />
            <span className="text-xs text-white">{l}</span>
          </div>
        ))}
      </div>

      <ReservationModal isOpen={!!selected} onClose={()=>setSelected(null)} table={selected} />
    </div>
  )
}
