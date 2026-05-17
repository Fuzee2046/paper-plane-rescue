"use client";

import { useMemo } from "react";
import type { ThreeElements } from "@react-three/fiber";
import type { PlaneParameters } from "@/src/types/plane";

type PaperPlane3DProps = ThreeElements["group"] & {
  plane: PlaneParameters;
};

export function PaperPlane3D({ plane, ...props }: PaperPlane3DProps) {
  const wingScale = useMemo(() => plane.wingArea / 58, [plane.wingArea]);
  const bodyTilt = useMemo(() => ((plane.throwAngle - 20) / 50) * Math.PI, [plane.throwAngle]);
  const tipLift = plane.wingtipShape === "upturned" ? 0.3 : plane.wingtipShape === "split" ? 0.2 : 0.08;
  const trailingWingAngle = plane.wingtipShape === "split" ? Math.PI / 7.8 : Math.PI / 9.5;
  const trimLean = plane.lateralTrim / 80;
  const bodyLength = 1.35 + (plane.throwPower - 55) / 140;
  const paperMaterial = useMemo(
    () => ({
      color: "#f7fafc",
      roughness: 0.46,
      metalness: 0.01,
      clearcoat: 0.45,
      clearcoatRoughness: 0.68,
      reflectivity: 0.18,
    }),
    [],
  );
  const foldMaterial = useMemo(
    () => ({
      color: "#dbe7ff",
      roughness: 0.52,
      metalness: 0.02,
      clearcoat: 0.18,
      clearcoatRoughness: 0.82,
      reflectivity: 0.1,
    }),
    [],
  );

  return (
    <group
      {...props}
      rotation={[trimLean * 0.45, 0, bodyTilt * 0.22 - trimLean * 0.65]}
      scale={[1.18, 1.18, 1.18]}
    >
      <mesh castShadow receiveShadow position={[0.42, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[0.16, 0.88, 4]} />
        <meshPhysicalMaterial {...paperMaterial} />
      </mesh>

      <mesh castShadow receiveShadow position={[0.03, 0.04, 0]} rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[bodyLength, 0.045, 0.16]} />
        <meshPhysicalMaterial {...foldMaterial} />
      </mesh>

      <mesh castShadow receiveShadow position={[0.08, 0.045, 0]} rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.92, 0.022, 0.05]} />
        <meshPhysicalMaterial color="#c6d3f8" roughness={0.58} metalness={0.02} />
      </mesh>

      <mesh castShadow receiveShadow position={[0.02, 0.08 + tipLift * 0.22, 0.5]} rotation={[0, 0, Math.PI / 6.8]}>
        <boxGeometry args={[0.96 * wingScale, 0.018, 0.72]} />
        <meshPhysicalMaterial {...paperMaterial} />
      </mesh>

      <mesh castShadow receiveShadow position={[0.02, 0.08 + tipLift * 0.22, -0.5]} rotation={[0, 0, -Math.PI / 6.8]}>
        <boxGeometry args={[0.96 * wingScale, 0.018, 0.72]} />
        <meshPhysicalMaterial {...paperMaterial} />
      </mesh>

      <mesh
        castShadow
        receiveShadow
        position={[-0.34, 0.14 + tipLift, 0.67]}
        rotation={[0, 0, trailingWingAngle]}
      >
        <boxGeometry args={[0.58 * wingScale, 0.014, 0.24]} />
        <meshPhysicalMaterial color="#f2f6ff" roughness={0.48} metalness={0.02} clearcoat={0.36} />
      </mesh>

      <mesh
        castShadow
        receiveShadow
        position={[-0.34, 0.14 + tipLift, -0.67]}
        rotation={[0, 0, -trailingWingAngle]}
      >
        <boxGeometry args={[0.58 * wingScale, 0.014, 0.24]} />
        <meshPhysicalMaterial color="#f2f6ff" roughness={0.48} metalness={0.02} clearcoat={0.36} />
      </mesh>

      <mesh castShadow receiveShadow position={[-0.6, 0.19, 0]} rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.34, 0.02, 0.15]} />
        <meshPhysicalMaterial color="#edf3ff" roughness={0.54} metalness={0.02} />
      </mesh>

      <mesh castShadow position={[-0.12, 0.11, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.08, 0.14, 18]} />
        <meshBasicMaterial color="#ef4444" transparent opacity={0.95} />
      </mesh>

      <mesh castShadow position={[-0.12, 0.112, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <boxGeometry args={[0.03, 0.002, 0.11]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      <mesh castShadow position={[-0.12, 0.112, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
        <boxGeometry args={[0.03, 0.002, 0.11]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      <mesh position={[0.55, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.12, 0.004, 0.03]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.65} />
      </mesh>
    </group>
  );
}
