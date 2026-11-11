"use client";

import { PerspectiveCamera, View } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import { useRef } from "react";
import type { Mesh } from "three";
import { getShowcaseGeometry, type ShowcaseModelId } from "@/components/showcase/geometries";

type ShowcaseViewProps = {
  model: ShowcaseModelId;
  color: string;
  className?: string;
};

function RotatingModel({ model, color }: Omit<ShowcaseViewProps, "className">) {
  const meshRef = useRef<Mesh>(null);
  const reducedMotion = useReducedMotion();

  useFrame((_, delta) => {
    if (meshRef.current && !reducedMotion) meshRef.current.rotation.y += delta * 0.35;
  });

  return (
    <mesh ref={meshRef} geometry={getShowcaseGeometry(model)} rotation={[0, -0.6, 0]}>
      <meshStandardMaterial color={color} roughness={0.5} metalness={0.05} />
    </mesh>
  );
}

export function ShowcaseView({ model, color, className }: ShowcaseViewProps) {
  return (
    <View className={className}>
      <PerspectiveCamera makeDefault position={[0, 2.2, 4.6]} fov={34} onUpdate={(camera) => camera.lookAt(0, 0.95, 0)} />
      <hemisphereLight args={["#ffffff", "#7b8794", 1.2]} />
      <directionalLight position={[3, 5, 4]} intensity={1.8} />
      <directionalLight position={[-4, 2, -3]} intensity={0.5} />
      <RotatingModel model={model} color={color} />
    </View>
  );
}

export function ShowcaseCanvas() {
  return (
    <Canvas
      dpr={[1, 1.75]}
      className="pointer-events-none"
      style={{ position: "fixed", inset: 0, zIndex: 30, pointerEvents: "none" }}
      gl={{ antialias: true, alpha: true }}
      aria-hidden="true"
    >
      <View.Port />
    </Canvas>
  );
}
