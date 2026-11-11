"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import { useMemo, useRef } from "react";
import { DoubleSide, Plane, Vector3, type Group } from "three";
import { getShowcaseGeometry } from "@/components/showcase/geometries";

const MODEL_HEIGHT = 2;
const PRINT_SECONDS = 7;
const HOLD_SECONDS = 2;
const LAYER_THICKNESS = 0.035;

function PrintingVase({ animated }: { animated: boolean }) {
  const groupRef = useRef<Group>(null);
  const geometry = getShowcaseGeometry("vase");
  const planes = useMemo(
    () => ({
      printed: new Plane(new Vector3(0, -1, 0), MODEL_HEIGHT),
      layerTop: new Plane(new Vector3(0, -1, 0), MODEL_HEIGHT),
      layerBottom: new Plane(new Vector3(0, 1, 0), -MODEL_HEIGHT),
    }),
    [],
  );

  useFrame(({ clock }, delta) => {
    if (!animated) return;
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.25;
    const cycle = clock.getElapsedTime() % (PRINT_SECONDS + HOLD_SECONDS);
    const height = Math.min(cycle / PRINT_SECONDS, 1) * (MODEL_HEIGHT + LAYER_THICKNESS);
    planes.printed.constant = height;
    planes.layerTop.constant = height;
    planes.layerBottom.constant = -(height - LAYER_THICKNESS);
  });

  return (
    <group ref={groupRef} position={[0, -1, 0]}>
      <mesh geometry={geometry}>
        <meshBasicMaterial color="#5eb4c4" wireframe transparent opacity={0.07} />
      </mesh>
      <mesh geometry={geometry}>
        <meshStandardMaterial color="#1f8ea3" roughness={0.45} side={DoubleSide} clippingPlanes={[planes.printed]} />
      </mesh>
      {animated && (
        <mesh geometry={geometry} scale={1.004}>
          <meshStandardMaterial
            color="#f5a524"
            emissive="#f5a524"
            emissiveIntensity={1.4}
            side={DoubleSide}
            clippingPlanes={[planes.layerTop, planes.layerBottom]}
          />
        </mesh>
      )}
      <mesh position={[0, -0.04, 0]}>
        <cylinderGeometry args={[1.35, 1.35, 0.08, 64]} />
        <meshStandardMaterial color="#2a313b" roughness={0.8} />
      </mesh>
    </group>
  );
}

export function HeroPrinter() {
  const reducedMotion = useReducedMotion();

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 1.6, 6.2], fov: 35 }}
      onCreated={({ gl, camera }) => {
        gl.localClippingEnabled = true;
        camera.lookAt(0, 0, 0);
      }}
      aria-label="Animation d'un vase en cours d'impression 3D"
      role="img"
    >
      <hemisphereLight args={["#ffffff", "#6b7785", 1.1]} />
      <directionalLight position={[3, 5, 4]} intensity={1.8} />
      <directionalLight position={[-4, 2, -3]} intensity={0.6} />
      <PrintingVase animated={!reducedMotion} />
    </Canvas>
  );
}
