"use client";

import { memo, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls, Sky } from "@react-three/drei";
import { CatmullRomCurve3, Group, MathUtils, Vector3 } from "three";
import { FlightPath3D } from "@/src/components/stage/FlightPath3D";
import { IslandStage3D } from "@/src/components/stage/IslandStage3D";
import { PaperPlane3D } from "@/src/components/stage/PaperPlane3D";
import type { MissionConfig } from "@/src/types/mission";
import type { PlaneParameters } from "@/src/types/plane";
import type { SimulationResult } from "@/src/types/simulation";

interface SceneCanvasProps {
  mission: MissionConfig;
  plane: PlaneParameters;
  result: SimulationResult | null;
  previewResult: SimulationResult;
  points: Vector3[];
  launchId: number;
}

interface AnimatedPlaneProps {
  plane: PlaneParameters;
  points: Vector3[];
  launchId: number;
}

const WindMarkers = memo(function WindMarkers() {
  return (
    <group position={[18, 4, 6]}>
      {[-5, 0, 5].map((offset, index) => (
        <group key={offset} position={[index * 8, Math.sin(index) * 0.5, offset]}>
          <mesh rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.45, 1.5, 6]} />
            <meshStandardMaterial color="#7dd3fc" emissive="#0ea5e9" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[-1.2, 0, 0]}>
            <boxGeometry args={[2.4, 0.08, 0.08]} />
            <meshStandardMaterial color="#e0f2fe" />
          </mesh>
        </group>
      ))}
    </group>
  );
});

const AtmosphereDecor = memo(function AtmosphereDecor() {
  return (
    <>
      {[
        [22, 12, -12, 1.6],
        [34, 14, 6, 1.25],
        [51, 16, -4, 1.85],
      ].map(([x, y, z, scale], index) => (
        <group key={`${x}-${z}`} position={[x, y, z]} scale={scale}>
          {[
            [0, 0, 0, 1.6],
            [1.2, 0.35, 0.25, 1.1],
            [-1.1, 0.28, -0.22, 1],
            [0.5, -0.1, -0.45, 0.9],
          ].map(([cx, cy, cz, radius]) => (
            <mesh key={`${cx}-${cy}-${cz}`}>
              <sphereGeometry args={[radius, 20, 20]} />
              <meshStandardMaterial
                color={index === 1 ? "#f1f5f9" : "#ffffff"}
                transparent
                opacity={0.22}
                roughness={1}
              />
            </mesh>
          ))}
        </group>
      ))}

      {[
        [10, 0.35, -14, 0.55],
        [30, 0.28, 16, 0.72],
        [58, 0.4, -10, 0.65],
      ].map(([x, y, z, scale]) => (
        <mesh key={`${x}-${z}`} position={[x, y, z]} rotation={[-Math.PI / 2, 0, 0]} scale={scale}>
          <ringGeometry args={[1.2, 3.3, 42]} />
          <meshBasicMaterial color="#8de0ff" transparent opacity={0.1} />
        </mesh>
      ))}
    </>
  );
});

interface LandingPreviewProps {
  mission: MissionConfig;
  previewResult: SimulationResult;
}

const LandingPreview = memo(function LandingPreview({ mission, previewResult }: LandingPreviewProps) {
  const targetX = mission.targetDistance / 2.2;
  const targetZ = 0;
  const landingX = previewResult.flightDistance / 2.2;
  const landingZ = previewResult.driftOffset / 2.8;
  const color = previewResult.targetHit ? "#34d399" : previewResult.driftDirection === "right" ? "#f97316" : "#38bdf8";
  const landingY = previewResult.targetHit
    ? 3.05
    : Math.hypot(landingX - targetX, landingZ - targetZ) <= 3.8
      ? 2.05
      : 0.55;

  return (
    <group>
      <mesh position={[landingX, landingY, landingZ]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.4, 1.2, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.92} />
      </mesh>
      <mesh position={[landingX, landingY + 1.05, landingZ]}>
        <cylinderGeometry args={[0.08, 0.08, 2.2, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.42} />
      </mesh>
      <mesh
        position={[(targetX + landingX) / 2, Math.max(0.2, (landingY + 2.72) / 2), (targetZ + landingZ) / 2]}
        rotation={[0, Math.atan2(landingZ - targetZ, landingX - targetX), 0]}
      >
        <boxGeometry args={[Math.max(0.4, Math.hypot(landingX - targetX, landingZ - targetZ)), 0.05, 0.08]} />
        <meshBasicMaterial color={color} transparent opacity={0.55} />
      </mesh>
    </group>
  );
});

const AnimatedPlane = memo(function AnimatedPlane({ plane, points, launchId }: AnimatedPlaneProps) {
  const planeRef = useRef<Group>(null);
  const progressRef = useRef(0);
  const lastLaunchRef = useRef(launchId);

  const curve = useMemo(() => {
    if (points.length < 2) {
      return null;
    }

    return new CatmullRomCurve3(points, false, "catmullrom", 0.15);
  }, [points]);

  useFrame((_, delta) => {
    if (!curve || !planeRef.current) {
      return;
    }

    if (lastLaunchRef.current !== launchId) {
      lastLaunchRef.current = launchId;
      progressRef.current = 0;
    }

    progressRef.current = Math.min(progressRef.current + delta * 0.22, 1);

    const currentPoint = curve.getPointAt(progressRef.current);
    const tangent = curve.getTangentAt(Math.min(progressRef.current + 0.01, 1));

    planeRef.current.position.copy(currentPoint);
    planeRef.current.rotation.y = Math.atan2(tangent.z, tangent.x);
    planeRef.current.rotation.z = MathUtils.lerp(planeRef.current.rotation.z, -tangent.y * 0.55, 0.18);
    planeRef.current.rotation.x = MathUtils.lerp(planeRef.current.rotation.x, tangent.y * 0.3, 0.14);
  });

  if (!curve) {
    return (
      <Float speed={1.8} rotationIntensity={0.18} floatIntensity={0.3}>
        <PaperPlane3D plane={plane} position={[4.2, 2.3, -1.2]} rotation={[0.12, -0.2, 0.14]} />
      </Float>
    );
  }

  return (
    <>
      <FlightPath3D points={points} />
      <group ref={planeRef}>
        <PaperPlane3D plane={plane} />
      </group>
    </>
  );
});

export const SceneCanvas = memo(function SceneCanvas({ mission, plane, result, previewResult, points, launchId }: SceneCanvasProps) {
  const ambientColor = result?.success ? "#9dd6ff" : "#a1a1aa";
  const targetX = mission.targetDistance / 2.2;
  const targetZ = 0;

  return (
    <Canvas
      shadows
      dpr={[1, 1.25]}
      camera={{ position: [-10, 10, 20], fov: 42 }}
      style={{ width: "100%", height: "100%" }}
      gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
    >
      <color attach="background" args={["#09111f"]} />
      <fog attach="fog" args={["#09111f", 24, 98]} />
      <ambientLight intensity={1.72} color={ambientColor} />
      <directionalLight
        castShadow
        position={[18, 21, 10]}
        intensity={2.5}
        color="#fef3c7"
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-10, 9, -18]} intensity={0.75} color="#7dd3fc" />
      <hemisphereLight intensity={1.05} color="#e0f2fe" groundColor="#082f49" />

      <Sky distance={450000} sunPosition={[2, 1, 0.2]} inclination={0.6} azimuth={0.3} />

      <IslandStage3D targetX={targetX} targetZ={targetZ} />
      <AtmosphereDecor />
      <LandingPreview mission={mission} previewResult={previewResult} />
      <WindMarkers />
      <AnimatedPlane plane={plane} points={points} launchId={launchId} />

      <OrbitControls
        enablePan={false}
        enableZoom
        minDistance={14}
        maxDistance={34}
        minPolarAngle={0.6}
        maxPolarAngle={1.35}
        target={[22, 2.2, 0]}
      />
    </Canvas>
  );
});
