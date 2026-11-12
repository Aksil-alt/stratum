"use client";

import { Bounds, Grid, OrbitControls, useBounds } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Box, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { BufferGeometry } from "three";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ModelViewerProps = {
  geometry: BufferGeometry;
  color: string;
  className?: string;
};

function gridCellSize(radius: number): number {
  return 10 ** Math.floor(Math.log10(Math.max(radius, 1) / 2));
}

function ResetOnChange({ token }: { token: number }) {
  const bounds = useBounds();
  useEffect(() => {
    bounds.refresh().clip().fit();
  }, [bounds, token]);
  return null;
}

export function ModelViewer({ geometry, color, className }: ModelViewerProps) {
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetToken, setResetToken] = useState(0);

  const radius = geometry.boundingSphere?.radius ?? 50;
  const cellSize = useMemo(() => gridCellSize(radius), [radius]);

  return (
    <div className={cn("relative overflow-hidden rounded-xl border bg-gradient-to-b from-muted/40 to-muted", className)}>
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [radius * 2, radius * 1.6, radius * 2], fov: 40, near: radius / 100, far: radius * 100 }}
        aria-label="Aperçu 3D interactif du modèle"
      >
        <hemisphereLight args={["#ffffff", "#8a8f98", 1.1]} />
        <directionalLight position={[radius * 2, radius * 4, radius * 3]} intensity={1.6} />
        <directionalLight position={[-radius * 3, radius * 2, -radius * 2]} intensity={0.5} />
        <Bounds fit clip margin={1.25}>
          <ResetOnChange token={resetToken} />
          <mesh geometry={geometry}>
            <meshStandardMaterial color={color} roughness={0.55} metalness={0.05} wireframe={wireframe} />
          </mesh>
        </Bounds>
        <Grid
          infiniteGrid
          cellSize={cellSize}
          sectionSize={cellSize * 10}
          cellColor="#9aa3ad"
          sectionColor="#0e7490"
          cellThickness={0.6}
          sectionThickness={1}
          fadeDistance={radius * 12}
          fadeStrength={1.5}
        />
        <OrbitControls makeDefault enableDamping autoRotate={autoRotate} autoRotateSpeed={1.2} />
      </Canvas>

      <div className="absolute right-3 bottom-3 flex gap-1.5">
        <Button
          type="button"
          size="icon-sm"
          variant="secondary"
          onClick={() => setAutoRotate((value) => !value)}
          aria-label={autoRotate ? "Arrêter la rotation automatique" : "Activer la rotation automatique"}
          aria-pressed={autoRotate}
        >
          {autoRotate ? <Pause /> : <Play />}
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="secondary"
          onClick={() => setWireframe((value) => !value)}
          aria-label="Afficher le maillage"
          aria-pressed={wireframe}
          className={cn(wireframe && "bg-primary text-primary-foreground hover:bg-primary/90")}
        >
          <Box />
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="secondary"
          onClick={() => setResetToken((value) => value + 1)}
          aria-label="Recentrer la vue"
        >
          <RotateCcw />
        </Button>
      </div>
      <p className="pointer-events-none absolute top-3 left-3 rounded-md bg-background/80 px-2 py-1 text-xs text-muted-foreground backdrop-blur">
        Glisser pour pivoter · Molette pour zoomer · Clic droit pour déplacer
      </p>
    </div>
  );
}
