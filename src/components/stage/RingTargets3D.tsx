"use client";

import { memo } from "react";
import type { ChallengeRing } from "@/src/data/challenge-layouts";

interface RingTargets3DProps {
  rings: ChallengeRing[];
  clearedRingIds: string[];
}

export const RingTargets3D = memo(function RingTargets3D({ rings, clearedRingIds }: RingTargets3DProps) {
  return (
    <>
      {rings.map((ring) => {
        const cleared = clearedRingIds.includes(ring.id);
        return (
          <group key={ring.id} position={ring.position}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[ring.radius, 0.14, 16, 48]} />
              <meshStandardMaterial
                color={cleared ? "#34d399" : "#fbbf24"}
                emissive={cleared ? "#34d399" : "#f59e0b"}
                emissiveIntensity={cleared ? 0.6 : 0.35}
              />
            </mesh>
            <mesh position={[0, ring.radius + 0.6, 0]}>
              <boxGeometry args={[1.4, 0.26, 0.26]} />
              <meshBasicMaterial color={cleared ? "#34d399" : "#fde68a"} />
            </mesh>
          </group>
        );
      })}
    </>
  );
});
