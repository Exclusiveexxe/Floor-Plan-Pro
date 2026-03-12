import React, { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Text, RoundedBox, Environment, ContactShadows, Html } from '@react-three/drei'
import { Table } from '@workspace/api-client-react'
import { STATUS_HEX } from '@/lib/constants'
import * as THREE from 'three'

// ── Colour helpers ────────────────────────────────────────────────────────────
const WOOD_DARK  = "#7c5c3e"
const WOOD_LIGHT = "#c4966a"
const WALL_COLOR = "#1a1a1a"
const GLASS_COLOR = "#8ec5d0"
const FLOOR_COLOR = "#a0784e"

// ── Dining table with chairs ──────────────────────────────────────────────────
function DiningTable({ table, position, onClick }: {
  table: Table
  position: [number, number, number]
  onClick: () => void
}) {
  const [hovered, setHovered] = useState(false)
  const ref = useRef<THREE.Group>(null!)
  const color = STATUS_HEX[table.status] || STATUS_HEX.available
  const emissiveIntensity = hovered ? 0.6 : (table.status === 'available' ? 0.25 : 0.08)

  useFrame(() => {
    if (!ref.current) return
    ref.current.scale.setScalar(hovered ? 1.06 : 1)
  })

  const chairOffsets: [number, number][] = [[-0.85, 0], [0.85, 0], [0, -0.85], [0, 0.85]]

  return (
    <group
      ref={ref}
      position={position}
      onClick={e => { e.stopPropagation(); onClick() }}
      onPointerOver={e => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto' }}
    >
      {/* Tabletop */}
      <RoundedBox args={[1.3, 0.08, 1.3]} radius={0.05} position={[0, 0.38, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.5}
          emissive={color} emissiveIntensity={emissiveIntensity} />
      </RoundedBox>
      {/* Table legs */}
      {[[-0.5, 0.5], [0.5, 0.5], [-0.5, -0.5], [0.5, -0.5]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.17, z]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.34, 8]} />
          <meshStandardMaterial color={WOOD_DARK} roughness={0.6} />
        </mesh>
      ))}
      {/* Chairs */}
      {chairOffsets.map(([cx, cz], i) => (
        <group key={i} position={[cx, 0, cz]} rotation={[0, Math.atan2(cx, cz) + Math.PI, 0]}>
          {/* Seat */}
          <RoundedBox args={[0.5, 0.06, 0.5]} radius={0.03} position={[0, 0.26, 0]} castShadow>
            <meshStandardMaterial color="#4a3728" roughness={0.7} />
          </RoundedBox>
          {/* Back */}
          <RoundedBox args={[0.46, 0.4, 0.05]} radius={0.02} position={[0, 0.5, -0.22]} castShadow>
            <meshStandardMaterial color="#4a3728" roughness={0.7} />
          </RoundedBox>
          {/* Chair legs */}
          {[[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].map(([lx, lz], j) => (
            <mesh key={j} position={[lx, 0.12, lz]} castShadow>
              <cylinderGeometry args={[0.025, 0.025, 0.24, 6]} />
              <meshStandardMaterial color={WOOD_DARK} roughness={0.7} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Label */}
      {hovered && (
        <Html center position={[0, 1.0, 0]} style={{ pointerEvents: 'none' }}>
          <div className="bg-black/90 border border-white/20 text-white text-xs rounded-lg px-3 py-2 text-center shadow-2xl whitespace-nowrap">
            <div className="font-bold">{table.label}</div>
            <div className="text-zinc-400 capitalize">{table.status}</div>
          </div>
        </Html>
      )}
    </group>
  )
}

// ── Bar stool ─────────────────────────────────────────────────────────────────
function BarStool({ table, position, onClick }: {
  table: Table
  position: [number, number, number]
  onClick: () => void
}) {
  const [hovered, setHovered] = useState(false)
  const color = STATUS_HEX[table.status] || STATUS_HEX.available

  return (
    <group
      position={position}
      onClick={e => { e.stopPropagation(); onClick() }}
      onPointerOver={e => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto' }}
    >
      {/* Seat pad */}
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.2, 0.08, 16]} />
        <meshStandardMaterial color={color} roughness={0.4} metalness={0.4}
          emissive={color} emissiveIntensity={hovered ? 0.5 : 0.2} />
      </mesh>
      {/* Stool pole */}
      <mesh position={[0, 0.36, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.72, 8]} />
        <meshStandardMaterial color="#888" roughness={0.3} metalness={0.8} />
      </mesh>
      {/* Base */}
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.06, 16]} />
        <meshStandardMaterial color="#666" roughness={0.3} metalness={0.8} />
      </mesh>
      {hovered && (
        <Html center position={[0, 1.2, 0]} style={{ pointerEvents: 'none' }}>
          <div className="bg-black/90 border border-white/20 text-white text-xs rounded-lg px-3 py-2 text-center whitespace-nowrap">
            <div className="font-bold">{table.label}</div>
            <div className="text-zinc-400 capitalize">{table.status}</div>
          </div>
        </Html>
      )}
    </group>
  )
}

// ── Bar counter ───────────────────────────────────────────────────────────────
function BarCounter() {
  return (
    <group position={[0, 0, 5]}>
      {/* Main counter top */}
      <RoundedBox args={[5, 0.12, 0.8]} radius={0.04} position={[0, 0.96, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={WOOD_DARK} roughness={0.4} metalness={0.1} />
      </RoundedBox>
      {/* Counter body */}
      <mesh position={[0, 0.48, 0]} castShadow>
        <boxGeometry args={[5, 0.96, 0.72]} />
        <meshStandardMaterial color="#2a2016" roughness={0.6} />
      </mesh>
      {/* Side wing */}
      <RoundedBox args={[0.8, 0.12, 1.8]} radius={0.04} position={[2.4, 0.96, 0.8]} castShadow>
        <meshStandardMaterial color={WOOD_DARK} roughness={0.4} metalness={0.1} />
      </RoundedBox>
      <mesh position={[2.4, 0.48, 0.8]} castShadow>
        <boxGeometry args={[0.72, 0.96, 1.8]} />
        <meshStandardMaterial color="#2a2016" roughness={0.6} />
      </mesh>
      {/* Back bar shelves */}
      {[1.6, 2.2, 2.8].map((y, i) => (
        <mesh key={i} position={[0, y, 0.1]} receiveShadow>
          <boxGeometry args={[4, 0.06, 0.3]} />
          <meshStandardMaterial color={WOOD_LIGHT} roughness={0.5} />
        </mesh>
      ))}
      {/* Bottles on shelves (decorative) */}
      {[-1.5, -0.8, 0, 0.8, 1.5].map((x, i) => (
        <mesh key={i} position={[x, 1.9, 0.08]} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 0.35, 8]} />
          <meshStandardMaterial
            color={["#1a4a1a", "#8b2222", "#2a1a5e", "#4a3a00", "#1a3a4a"][i]}
            roughness={0.2} metalness={0.3} />
        </mesh>
      ))}
    </group>
  )
}

// ── Sofa / lounge ─────────────────────────────────────────────────────────────
function SofaArea() {
  return (
    <group position={[6, 0, 0]}>
      {/* Sofa base */}
      <RoundedBox args={[2.5, 0.35, 0.9]} radius={0.08} position={[0, 0.18, 0]} castShadow>
        <meshStandardMaterial color="#3d3533" roughness={0.8} />
      </RoundedBox>
      {/* Sofa back */}
      <RoundedBox args={[2.5, 0.55, 0.18]} radius={0.08} position={[0, 0.62, -0.36]} castShadow>
        <meshStandardMaterial color="#3d3533" roughness={0.8} />
      </RoundedBox>
      {/* Cushions */}
      {[-0.75, 0.75].map((x, i) => (
        <RoundedBox key={i} args={[0.95, 0.14, 0.72]} radius={0.06} position={[x, 0.38, 0.02]} castShadow>
          <meshStandardMaterial color="#4e4340" roughness={0.9} />
        </RoundedBox>
      ))}
      {/* Armrests */}
      {[-1.2, 1.2].map((x, i) => (
        <RoundedBox key={i} args={[0.18, 0.42, 0.9]} radius={0.06} position={[x, 0.25, 0]} castShadow>
          <meshStandardMaterial color="#3d3533" roughness={0.8} />
        </RoundedBox>
      ))}
      {/* Coffee table */}
      <RoundedBox args={[1.4, 0.06, 0.7]} radius={0.03} position={[0, 0.28, 1.1]} castShadow>
        <meshStandardMaterial color={WOOD_LIGHT} roughness={0.4} metalness={0.1} />
      </RoundedBox>
      {/* Coffee table legs */}
      {[[-0.6, 0.6], [0.6, 0.6], [-0.6, -0.6], [0.6, -0.6]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.14, 1.1 + z * 0.25]}>
          <cylinderGeometry args={[0.025, 0.025, 0.28, 6]} />
          <meshStandardMaterial color="#888" roughness={0.4} metalness={0.6} />
        </mesh>
      ))}
    </group>
  )
}

// ── Plant ─────────────────────────────────────────────────────────────────────
function Plant({ position, scale = 1 }: { position: [number, number, number], scale?: number }) {
  return (
    <group position={position} scale={scale}>
      {/* Pot */}
      <mesh position={[0, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.1, 0.3, 10]} />
        <meshStandardMaterial color="#8b6914" roughness={0.8} />
      </mesh>
      {/* Soil */}
      <mesh position={[0, 0.31, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.04, 10]} />
        <meshStandardMaterial color="#3a2510" roughness={0.9} />
      </mesh>
      {/* Foliage — layered cones */}
      {[0, 0.25, 0.48].map((y, i) => (
        <mesh key={i} position={[0, 0.5 + y, 0]} castShadow>
          <coneGeometry args={[0.28 - i * 0.06, 0.4, 8]} />
          <meshStandardMaterial color={i === 0 ? "#1a5c1a" : i === 1 ? "#1e7a1e" : "#228b22"} roughness={0.9} />
        </mesh>
      ))}
    </group>
  )
}

// ── Bookshelf ─────────────────────────────────────────────────────────────────
function Bookshelf({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.8, 2.0, 0.35]} />
        <meshStandardMaterial color={WOOD_DARK} roughness={0.6} />
      </mesh>
      {/* Shelves */}
      {[0.6, 1.0, 1.4].map((y, i) => (
        <mesh key={i} position={[0, y - 1.0, 0]}>
          <boxGeometry args={[1.7, 0.04, 0.32]} />
          <meshStandardMaterial color={WOOD_LIGHT} roughness={0.5} />
        </mesh>
      ))}
      {/* Books (coloured boxes) */}
      {[
        { x: -0.6, y: -0.6, w: 0.18, c: "#8b1a1a" },
        { x: -0.35, y: -0.6, w: 0.14, c: "#1a3a8b" },
        { x: -0.15, y: -0.6, w: 0.16, c: "#1a8b3a" },
        { x: 0.05, y: -0.6, w: 0.12, c: "#8b8b1a" },
        { x: 0.22, y: -0.6, w: 0.15, c: "#8b4a1a" },
        { x: -0.55, y: -0.2, w: 0.13, c: "#4a1a8b" },
        { x: -0.35, y: -0.2, w: 0.17, c: "#1a6b8b" },
        { x: -0.12, y: -0.2, w: 0.14, c: "#8b1a6b" },
      ].map((b, i) => (
        <mesh key={i} position={[b.x, b.y, 0.02]} castShadow>
          <boxGeometry args={[b.w, 0.28, 0.26]} />
          <meshStandardMaterial color={b.c} roughness={0.7} />
        </mesh>
      ))}
    </group>
  )
}

// ── Pendant light ─────────────────────────────────────────────────────────────
function PendantLight({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.8, 4]} />
        <meshStandardMaterial color="#888" />
      </mesh>
      <mesh position={[0, -0.4, 0]}>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshStandardMaterial color="#e8c96d" emissive="#e8c96d" emissiveIntensity={1.0} roughness={0.1} />
      </mesh>
      <pointLight position={[0, -0.4, 0]} intensity={1.2} distance={5} color="#ffd88a" castShadow />
    </group>
  )
}

// ── Window glass panel ─────────────────────────────────────────────────────────
function GlassWall({ position, rotation, size }: {
  position: [number, number, number]
  rotation: [number, number, number]
  size: [number, number]
}) {
  return (
    <group position={position} rotation={rotation}>
      {/* Frame */}
      <mesh>
        <boxGeometry args={[size[0], size[1], 0.08]} />
        <meshStandardMaterial color="#444" roughness={0.4} metalness={0.7} />
      </mesh>
      {/* Glass pane */}
      <mesh position={[0, 0, 0.02]}>
        <boxGeometry args={[size[0] - 0.06, size[1] - 0.06, 0.04]} />
        <meshStandardMaterial color={GLASS_COLOR} transparent opacity={0.25}
          roughness={0.0} metalness={0.0} />
      </mesh>
    </group>
  )
}

// ── Main scene ─────────────────────────────────────────────────────────────────
function RestaurantScene({ tables, onTableClick }: {
  tables: Table[]
  onTableClick: (t: Table) => void
}) {
  const diningTables = tables.filter(t => t.type === 'table')
  const barSeats    = tables.filter(t => t.type === 'bar')

  // 3-D positions for each table/seat (matches DB seeded values, room coords)
  const tablePos: Record<string, [number, number, number]> = {
    "1t": [-4, 0, -1], "2t": [0, 0, -1], "3t": [-6, 0, -3],
    "4t": [-1, 0, -3], "5t": [4, 0, -1], "6t": [4, 0, -3],
    "1B": [-2.5, 0, 4.3], "2B": [-0.8, 0, 4.3],
    "3B": [0.8, 0, 4.3],  "4B": [2.5, 0, 4.3],
  }

  const ROOM = 10   // half-size of room (room is 20×20)

  return (
    <>
      {/* Sky / ambient */}
      <color attach="background" args={['#0b0b10']} />
      <ambientLight intensity={0.35} color="#ffe0b0" />
      <directionalLight position={[5, 12, 5]} intensity={0.5} castShadow
        shadow-mapSize={[2048, 2048]} shadow-camera-far={50} color="#fff8e0" />

      {/* Pendant lights */}
      {[[-5, 3.5, -1], [0, 3.5, -1], [5, 3.5, -1],
        [-5, 3.5, -4], [0, 3.5, -4], [5, 3.5, -4],
        [0, 3.5, 4]].map((p, i) => (
        <PendantLight key={i} position={p as [number, number, number]} />
      ))}

      {/* ── Floor ─────────────────────── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color={FLOOR_COLOR} roughness={0.65} metalness={0.05} />
      </mesh>
      {/* Floor planks pattern (thin dark lines) */}
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, -9 + i * 2]}>
          <planeGeometry args={[20, 0.03]} />
          <meshStandardMaterial color="#7a5c32" roughness={0.9} />
        </mesh>
      ))}

      {/* ── Walls ─────────────────────── */}
      {/* Back wall (dark/feature wall) */}
      <mesh position={[0, 2, ROOM]} receiveShadow>
        <boxGeometry args={[20, 4, 0.2]} />
        <meshStandardMaterial color="#111" roughness={0.9} />
      </mesh>
      {/* Left wall */}
      <mesh position={[-ROOM, 2, 0]} receiveShadow>
        <boxGeometry args={[0.2, 4, 20]} />
        <meshStandardMaterial color="#1c1812" roughness={0.85} />
      </mesh>
      {/* Right wall */}
      <mesh position={[ROOM, 2, 0]} receiveShadow>
        <boxGeometry args={[0.2, 4, 20]} />
        <meshStandardMaterial color="#1c1812" roughness={0.85} />
      </mesh>
      {/* Ceiling */}
      <mesh position={[0, 4, 0]}>
        <boxGeometry args={[20, 0.15, 20]} />
        <meshStandardMaterial color="#141414" roughness={0.9} />
      </mesh>

      {/* Glass window walls (left & right sides) */}
      {[-6, -2, 2, 6].map(z => (
        <GlassWall key={`L${z}`} position={[-ROOM + 0.12, 1.6, z]} rotation={[0, Math.PI / 2, 0]} size={[2.2, 2.8]} />
      ))}
      {[-6, -2, 2, 6].map(z => (
        <GlassWall key={`R${z}`} position={[ROOM - 0.12, 1.6, z]} rotation={[0, -Math.PI / 2, 0]} size={[2.2, 2.8]} />
      ))}

      {/* ── Bar counter (back center) ─── */}
      <BarCounter />

      {/* ── Dining tables ──────────────── */}
      {diningTables.map(table => {
        const pos = tablePos[table.tableId] as [number, number, number] | undefined
        if (!pos) return null
        return (
          <DiningTable key={table.id} table={table} position={pos}
            onClick={() => onTableClick(table)} />
        )
      })}

      {/* ── Bar stools ─────────────────── */}
      {barSeats.map(table => {
        const pos = tablePos[table.tableId] as [number, number, number] | undefined
        if (!pos) return null
        return (
          <BarStool key={table.id} table={table} position={pos}
            onClick={() => onTableClick(table)} />
        )
      })}

      {/* ── Decor & furniture ─────────── */}
      <Bookshelf position={[-9, 1.0, -4]} />
      <Bookshelf position={[-9, 1.0,  1]} />
      <SofaArea />

      {/* Plants — scattered around the room */}
      <Plant position={[-9, 0, -8]} scale={1.3} />
      <Plant position={[-9, 0,  5]} scale={1.0} />
      <Plant position={[ 9, 0, -8]} scale={1.1} />
      <Plant position={[ 9, 0,  5]} scale={1.2} />
      <Plant position={[-2, 0, -9]} scale={0.9} />
      <Plant position={[ 2, 0, -9]} scale={1.0} />
      <Plant position={[-5, 0, -9]} scale={0.8} />
      <Plant position={[ 5, 0, -9]} scale={0.9} />

      {/* Artwork on back wall */}
      <mesh position={[4, 2.2, 9.85]}>
        <boxGeometry args={[1.4, 1.0, 0.04]} />
        <meshStandardMaterial color="#c8a86e" roughness={0.5} />
      </mesh>

      <ContactShadows position={[0, 0.01, 0]} opacity={0.5} scale={22} blur={2.5} far={5} />
      <Environment preset="warehouse" />
      <OrbitControls
        enablePan={true}
        maxPolarAngle={Math.PI / 2.15}
        minDistance={4}
        maxDistance={22}
        target={[0, 0, 0]}
      />
    </>
  )
}

// ── Public export ─────────────────────────────────────────────────────────────
interface ThreeDMapProps { tables: Table[]; onTableClick?: (t: Table) => void }

export function ThreeDMap({ tables, onTableClick }: ThreeDMapProps) {
  return (
    <div className="w-full h-[650px] rounded-3xl overflow-hidden shadow-2xl relative bg-zinc-950 border border-white/10">
      <Canvas shadows camera={{ position: [0, 12, 16], fov: 45 }}>
        <RestaurantScene tables={tables} onTableClick={t => onTableClick?.(t)} />
      </Canvas>

      {/* HUD */}
      <div className="absolute top-5 left-5 pointer-events-none">
        <h3 className="font-bold text-white text-xl drop-shadow">3D Вид ресторана</h3>
        <p className="text-zinc-400 text-sm mt-0.5">Перетащите для вращения · Скролл для зума</p>
      </div>

      {/* Status legend */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-4 pointer-events-none">
        {[
          { label: "Свободен",     color: "#10b981" },
          { label: "Забронирован", color: "#f43f5e" },
          { label: "Занят",        color: "#71717a" },
          { label: "Уборка",       color: "#3b82f6" },
        ].map(({ label, color }) => (
          <div key={label} className="flex items-center gap-2 bg-black/60 backdrop-blur px-3 py-1.5 rounded-full border border-white/10">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
            <span className="text-xs text-white">{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
