"use client";

function PalmTree({ position, scale = 1, rotation = 0 }: { position: [number, number, number]; scale?: number; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      <mesh castShadow position={[0, 1.35, 0]}>
        <cylinderGeometry args={[0.08, 0.14, 2.7, 8]} />
        <meshStandardMaterial color="#7b4f2e" roughness={0.92} />
      </mesh>

      {[0, Math.PI / 3, (Math.PI * 2) / 3, Math.PI, (Math.PI * 4) / 3].map((angle, index) => (
        <mesh
          key={angle}
          castShadow
          position={[Math.cos(angle) * 0.26, 2.45 + Math.sin(index) * 0.03, Math.sin(angle) * 0.26]}
          rotation={[0.15, angle, -0.18]}
        >
          <coneGeometry args={[0.18, 1.25, 6]} />
          <meshStandardMaterial color={index % 2 === 0 ? "#3f8f58" : "#5ca46d"} roughness={0.78} />
        </mesh>
      ))}
    </group>
  );
}

function ReefRocks({ targetX, targetZ }: { targetX: number; targetZ: number }) {
  return (
    <>
      {[
        [targetX + 6.6, 0.08, targetZ + 3.4, 1.1],
        [targetX - 7.2, 0.06, targetZ - 4.2, 0.95],
        [targetX + 3.2, 0.04, targetZ - 6.6, 0.85],
        [targetX - 3.9, 0.05, targetZ + 6.1, 0.72],
      ].map(([x, y, z, scale], index) => (
        <group key={`${x}-${z}`} position={[x, y, z]} scale={scale}>
          <mesh castShadow receiveShadow>
            <dodecahedronGeometry args={[1.1, 0]} />
            <meshStandardMaterial color={index % 2 === 0 ? "#8fa9b7" : "#7f92a1"} roughness={0.98} />
          </mesh>
          <mesh position={[0.15, 0.28, -0.12]}>
            <sphereGeometry args={[0.38, 12, 12]} />
            <meshStandardMaterial color="#c9ddd0" roughness={1} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function RescueCamp({ targetX, targetZ }: { targetX: number; targetZ: number }) {
  return (
    <group position={[targetX - 3.2, 2.78, targetZ + 1.9]}>
      <mesh castShadow receiveShadow position={[0, 0.18, 0]}>
        <boxGeometry args={[1.8, 0.16, 1.2]} />
        <meshStandardMaterial color="#b88958" roughness={0.92} />
      </mesh>

      <mesh castShadow position={[0, 0.62, 0]} rotation={[0, 0, 0]}>
        <coneGeometry args={[0.88, 0.86, 4]} />
        <meshStandardMaterial color="#f3f4f6" roughness={0.82} />
      </mesh>

      <mesh castShadow position={[0, 0.75, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.12, 0.24, 20]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>

      <mesh castShadow position={[0, 0.752, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
        <boxGeometry args={[0.04, 0.003, 0.18]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      <mesh castShadow position={[0, 0.752, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <boxGeometry args={[0.04, 0.003, 0.18]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {[
        [-0.92, 0.15, -0.18],
        [-0.72, 0.15, 0.26],
        [0.94, 0.15, 0.08],
      ].map(([x, y, z]) => (
        <mesh key={`${x}-${z}`} castShadow position={[x, y, z]}>
          <boxGeometry args={[0.24, 0.24, 0.24]} />
          <meshStandardMaterial color="#d8a466" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function BuoyLine({ startX, startZ }: { startX: number; startZ: number }) {
  return (
    <>
      {Array.from({ length: 4 }).map((_, index) => {
        const x = startX + index * 2.2;
        const z = startZ + Math.sin(index * 0.7) * 0.9;

        return (
          <group key={`${x}-${z}`} position={[x, -0.08, z]}>
            <mesh castShadow position={[0, 0.52, 0]}>
              <cylinderGeometry args={[0.18, 0.22, 0.48, 12]} />
              <meshStandardMaterial color={index % 2 === 0 ? "#f97316" : "#f8fafc"} roughness={0.62} />
            </mesh>
            <mesh position={[0, 0.18, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.52, 8]} />
              <meshStandardMaterial color="#dbeafe" />
            </mesh>
          </group>
        );
      })}
    </>
  );
}

function DistantIslands() {
  return (
    <>
      {[
        [54, -0.35, 14, 1.8],
        [66, -0.42, -16, 2.2],
        [83, -0.44, 7, 1.5],
      ].map(([x, y, z, scale], index) => (
        <group key={`${x}-${z}`} position={[x, y, z]} scale={scale}>
          <mesh receiveShadow>
            <cylinderGeometry args={[3.4, 5.1, 1.8, 20]} />
            <meshStandardMaterial color={index === 1 ? "#5b7b66" : "#6d856f"} roughness={0.98} />
          </mesh>
          <mesh position={[0, 1.08, 0]}>
            <sphereGeometry args={[2.7, 18, 18, 0, Math.PI * 2, 0, Math.PI / 2.15]} />
            <meshStandardMaterial color="#91a97d" roughness={1} />
          </mesh>
        </group>
      ))}
    </>
  );
}

interface IslandStage3DProps {
  targetX: number;
  targetZ: number;
}

export function IslandStage3D({ targetX, targetZ }: IslandStage3DProps) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[15, -0.74, 0]} receiveShadow>
        <planeGeometry args={[150, 72, 1, 1]} />
        <meshStandardMaterial color="#0c3155" roughness={0.84} metalness={0.08} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[15, -0.61, 0]} receiveShadow>
        <planeGeometry args={[132, 58, 1, 1]} />
        <meshStandardMaterial color="#16507a" roughness={0.68} metalness={0.12} transparent opacity={0.78} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[15, -0.57, 0]} receiveShadow>
        <ringGeometry args={[12, 38, 80]} />
        <meshBasicMaterial color="#74d3ff" transparent opacity={0.1} />
      </mesh>

      <mesh position={[targetX, 0.78, targetZ]} castShadow receiveShadow>
        <cylinderGeometry args={[5.8, 7.8, 2.35, 36]} />
        <meshStandardMaterial color="#678362" roughness={0.98} />
      </mesh>

      <mesh position={[targetX + 0.45, 1.24, targetZ - 0.15]} castShadow receiveShadow>
        <cylinderGeometry args={[3.9, 5.2, 1.1, 28]} />
        <meshStandardMaterial color="#76946f" roughness={0.96} />
      </mesh>

      <mesh position={[targetX, 2.18, targetZ]} castShadow receiveShadow>
        <cylinderGeometry args={[3.15, 3.55, 0.92, 28]} />
        <meshStandardMaterial color="#c9d792" roughness={0.9} />
      </mesh>

      <mesh position={[targetX, 2.82, targetZ]} castShadow receiveShadow>
        <cylinderGeometry args={[2.4, 2.62, 0.38, 28]} />
        <meshStandardMaterial color="#e7ecbf" roughness={0.82} />
      </mesh>

      <mesh position={[targetX, 2.97, targetZ]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.4, 3.4, 48]} />
        <meshBasicMaterial color="#ff5d6c" />
      </mesh>

      <mesh position={[targetX, 2.99, targetZ]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.2, 1.05, 32]} />
        <meshBasicMaterial color="#f7fafc" />
      </mesh>

      <mesh position={[targetX - 1.8, 3.66, targetZ - 1.6]} castShadow>
        <boxGeometry args={[0.4, 2.4, 0.4]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>

      <mesh position={[targetX - 1.8, 4.48, targetZ - 1.6]} castShadow>
        <boxGeometry args={[1.6, 0.9, 0.2]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>

      <mesh castShadow receiveShadow position={[targetX - 7.2, 0.18, targetZ + 1.4]} rotation={[0, -0.22, 0]}>
        <boxGeometry args={[5.4, 0.2, 1.1]} />
        <meshStandardMaterial color="#8d6848" roughness={0.92} />
      </mesh>

      <mesh castShadow position={[targetX - 9.6, 0.5, targetZ + 1.4]}>
        <boxGeometry args={[0.16, 0.84, 0.16]} />
        <meshStandardMaterial color="#8d6848" roughness={0.92} />
      </mesh>

      <mesh castShadow position={[targetX - 8.1, 0.5, targetZ + 1.4]}>
        <boxGeometry args={[0.16, 0.84, 0.16]} />
        <meshStandardMaterial color="#8d6848" roughness={0.92} />
      </mesh>

      <mesh castShadow position={[targetX - 6.6, 0.5, targetZ + 1.4]}>
        <boxGeometry args={[0.16, 0.84, 0.16]} />
        <meshStandardMaterial color="#8d6848" roughness={0.92} />
      </mesh>

      <RescueCamp targetX={targetX} targetZ={targetZ} />
      <PalmTree position={[targetX + 2.4, 2.65, targetZ + 2.6]} scale={0.92} rotation={0.3} />
      <PalmTree position={[targetX + 1.2, 2.65, targetZ - 2.9]} scale={0.76} rotation={-0.55} />
      <PalmTree position={[targetX - 2.1, 2.64, targetZ - 2.3]} scale={0.82} rotation={0.8} />
      <PalmTree position={[targetX - 0.4, 2.7, targetZ + 3.2]} scale={0.68} rotation={-0.18} />
      <ReefRocks targetX={targetX} targetZ={targetZ} />
      <BuoyLine startX={targetX - 13} startZ={targetZ + 6.8} />
      <DistantIslands />
    </group>
  );
}
