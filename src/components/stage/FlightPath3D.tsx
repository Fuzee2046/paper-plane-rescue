"use client";

import { memo } from "react";
import { Line } from "@react-three/drei";
import { Vector3 } from "three";

interface FlightPath3DProps {
  points: Vector3[];
}

export const FlightPath3D = memo(function FlightPath3D({ points }: FlightPath3DProps) {
  if (points.length < 2) {
    return null;
  }

  return <Line points={points} color="#f8fafc" lineWidth={2.4} dashed dashSize={0.5} gapSize={0.35} />;
});
