"use client";

import { memo } from "react";
import type { ChallengeObstacle } from "@/src/data/challenge-layouts";

interface ObstacleField3DProps {
  obstacles: ChallengeObstacle[];
  hitObstacleIds: string[];
}

export const ObstacleField3D = memo(function ObstacleField3D({ obstacles, hitObstacleIds }: ObstacleField3DProps) {
  return (
    <>
      {obstacles.map((obstacle) => {
        const hit = hitObstacleIds.includes(obstacle.id);
        if (obstacle.type === "storm-column") {
          return (
            <group key={obstacle.id} position={obstacle.position}>
              <mesh>
                <cylinderGeometry args={[obstacle.radius, obstacle.radius * 1.1, 5.8, 18]} />
                <meshStandardMaterial
                  color={hit ? "#fb7185" : "#60a5fa"}
                  emissive={hit ? "#fb7185" : "#2563eb"}
                  emissiveIntensity={0.25}
                  transparent
                  opacity={0.5}
                />
              </mesh>
            </group>
          );
        }

        return (
          <group key={obstacle.id} position={obstacle.position}>
            <mesh>
              <sphereGeometry args={[obstacle.radius, 24, 24]} />
              <meshStandardMaterial
                color={hit ? "#fb7185" : "#f472b6"}
                emissive={hit ? "#fb7185" : "#ec4899"}
                emissiveIntensity={0.4}
              />
            </mesh>
          </group>
        );
      })}
    </>
  );
});
