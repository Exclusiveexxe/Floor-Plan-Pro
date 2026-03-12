import React, { useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Text, RoundedBox, Environment, ContactShadows } from '@react-three/drei'
import { Table } from '@workspace/api-client-react'
import { STATUS_HEX, TABLE_POSITIONS } from '@/lib/constants'
import * as THREE from 'three'

interface ThreeDMapProps {
  tables: Table[]
}

function Table3D({ table, position }: { table: Table, position: [number, number, number] }) {
  const color = STATUS_HEX[table.status] || STATUS_HEX.available
  
  // Decide shape based on table type
  const isBar = table.type === 'bar'
  const size: [number, number, number] = isBar ? [0.6, 0.8, 0.6] : [1.2, 0.7, 1.2]

  return (
    <group position={position}>
      <RoundedBox args={size} radius={0.1} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial 
          color={color} 
          roughness={0.2} 
          metalness={0.8}
          emissive={color}
          emissiveIntensity={table.status === 'available' ? 0.4 : 0.1}
        />
      </RoundedBox>
      <Text 
        position={[0, (size[1]/2) + 0.1, 0]} 
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.3}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {table.label}
      </Text>
    </group>
  )
}

export function ThreeDMap({ tables }: ThreeDMapProps) {
  // Convert 2D percentages to 3D grid coordinates
  const mappedTables = useMemo(() => {
    return tables.map(table => {
      const pos2D = TABLE_POSITIONS[table.tableId]
      // Map 0-100% to -5 to 5 roughly
      let x = 0; let z = 0;
      if (pos2D) {
        x = (parseFloat(pos2D.left) - 50) / 5
        z = (parseFloat(pos2D.top) - 50) / 5
      }
      return { ...table, pos3dX: x, pos3dZ: z }
    })
  }, [tables])

  return (
    <div className="w-full h-[600px] glass-panel rounded-3xl overflow-hidden shadow-2xl relative bg-zinc-950">
      <Canvas shadows camera={{ position: [0, 8, 8], fov: 45 }}>
        <color attach="background" args={['#09090b']} />
        
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
        
        {/* Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.4, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#18181b" roughness={0.8} metalness={0.2} />
        </mesh>

        {/* Tables */}
        {mappedTables.map(table => (
          <Table3D 
            key={table.id} 
            table={table} 
            position={[table.pos3dX, 0, table.pos3dZ]} 
          />
        ))}

        <ContactShadows position={[0, -0.39, 0]} opacity={0.4} scale={20} blur={2} far={4} />
        <Environment preset="city" />
        <OrbitControls 
          enablePan={false} 
          maxPolarAngle={Math.PI / 2.1} 
          minDistance={5} 
          maxDistance={15} 
        />
      </Canvas>
      <div className="absolute top-6 left-6 pointer-events-none">
        <h3 className="font-display font-bold text-white text-xl">3D Visualization</h3>
        <p className="text-zinc-400 text-sm">Drag to rotate • Scroll to zoom</p>
      </div>
    </div>
  )
}
