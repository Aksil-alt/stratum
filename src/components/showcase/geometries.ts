import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  IcosahedronGeometry,
  LatheGeometry,
  Path,
  Shape,
  TorusGeometry,
  TorusKnotGeometry,
  Vector2,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const SHOWCASE_MODELS = [
  "vase",
  "gear",
  "bracket",
  "chessKing",
  "knot",
  "enclosure",
  "seal",
  "bust",
  "architecture",
] as const;

export type ShowcaseModelId = (typeof SHOWCASE_MODELS)[number];

function flat(geometry: BufferGeometry): BufferGeometry {
  return geometry.index ? geometry.toNonIndexed() : geometry;
}

function normalize(geometry: BufferGeometry, targetSize = 2): BufferGeometry {
  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  const largest = Math.max(box.max.x - box.min.x, box.max.y - box.min.y, box.max.z - box.min.z);
  geometry.translate(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
  geometry.scale(targetSize / largest, targetSize / largest, targetSize / largest);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

function vase(): BufferGeometry {
  const points: Vector2[] = [];
  const steps = 80;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const radius = 0.45 + 0.28 * Math.sin(t * Math.PI * 1.15 + 0.3) + 0.04 * Math.sin(t * Math.PI * 9);
    points.push(new Vector2(radius, t * 2.2));
  }
  points.unshift(new Vector2(0, 0));
  return normalize(new LatheGeometry(points, 96));
}

function gear(): BufferGeometry {
  const teeth = 18;
  const outer = 1;
  const root = 0.84;
  const shape = new Shape();
  for (let i = 0; i < teeth; i++) {
    const angle = (i / teeth) * Math.PI * 2;
    const step = (Math.PI * 2) / teeth;
    const corners: Array<[number, number]> = [
      [root, angle],
      [outer, angle + step * 0.18],
      [outer, angle + step * 0.48],
      [root, angle + step * 0.66],
    ];
    corners.forEach(([radius, theta], index) => {
      const x = Math.cos(theta) * radius;
      const y = Math.sin(theta) * radius;
      if (i === 0 && index === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
  }
  shape.closePath();
  const hub = new Path();
  hub.absarc(0, 0, 0.22, 0, Math.PI * 2, true);
  shape.holes.push(hub);
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const window = new Path();
    window.absarc(Math.cos(angle) * 0.55, Math.sin(angle) * 0.55, 0.14, 0, Math.PI * 2, true);
    shape.holes.push(window);
  }
  const geometry = new ExtrudeGeometry(shape, { depth: 0.32, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, curveSegments: 24 });
  geometry.rotateX(-Math.PI / 5);
  return normalize(geometry);
}

function bracket(): BufferGeometry {
  const shape = new Shape();
  shape.moveTo(0, 0);
  shape.lineTo(2, 0);
  shape.lineTo(2, 0.22);
  shape.lineTo(0.42, 0.22);
  shape.quadraticCurveTo(0.22, 0.22, 0.22, 0.42);
  shape.lineTo(0.22, 1.6);
  shape.lineTo(0, 1.6);
  shape.closePath();
  const plate = new ExtrudeGeometry(shape, { depth: 0.9, bevelEnabled: false, curveSegments: 12 });
  const rib = new Shape();
  rib.moveTo(0.22, 0.22);
  rib.lineTo(1.2, 0.22);
  rib.lineTo(0.22, 1.1);
  rib.closePath();
  const ribGeometry = new ExtrudeGeometry(rib, { depth: 0.14, bevelEnabled: false });
  ribGeometry.translate(0, 0, 0.38);
  const merged = mergeGeometries([flat(plate), flat(ribGeometry)]);
  merged.rotateY(-Math.PI / 5);
  return normalize(merged);
}

function chessKing(): BufferGeometry {
  const profile: Array<[number, number]> = [
    [0, 0], [0.62, 0], [0.62, 0.12], [0.52, 0.2], [0.55, 0.28], [0.36, 0.42], [0.28, 0.9],
    [0.24, 1.35], [0.42, 1.45], [0.42, 1.52], [0.26, 1.58], [0.34, 1.86], [0.2, 1.98], [0, 2],
  ];
  const body = new LatheGeometry(profile.map(([x, y]) => new Vector2(x, y)), 72);
  const crossVertical = new BoxGeometry(0.1, 0.42, 0.1).translate(0, 2.18, 0);
  const crossHorizontal = new BoxGeometry(0.3, 0.1, 0.1).translate(0, 2.22, 0);
  return normalize(mergeGeometries([flat(body), flat(crossVertical), flat(crossHorizontal)]));
}

function knot(): BufferGeometry {
  return normalize(new TorusKnotGeometry(0.8, 0.26, 220, 32, 2, 3));
}

function enclosure(): BufferGeometry {
  const parts: BufferGeometry[] = [flat(new BoxGeometry(2, 0.7, 1.3).translate(0, 0.35, 0))];
  for (let i = 0; i < 6; i++) {
    parts.push(flat(new BoxGeometry(0.08, 0.06, 0.7).translate(-0.5 + i * 0.2, 0.72, 0)));
  }
  parts.push(flat(new CylinderGeometry(0.12, 0.12, 0.08, 24).rotateZ(Math.PI / 2).translate(1.02, 0.4, 0.3)));
  parts.push(flat(new BoxGeometry(0.06, 0.16, 0.34).translate(1.02, 0.34, -0.25)));
  const geometry = mergeGeometries(parts);
  geometry.rotateY(-Math.PI / 6);
  return normalize(geometry);
}

function seal(): BufferGeometry {
  const ring = new TorusGeometry(0.8, 0.22, 32, 96);
  ring.scale(1, 1, 0.55);
  ring.rotateX(-Math.PI / 2.4);
  return normalize(ring);
}

function bust(): BufferGeometry {
  const head = new IcosahedronGeometry(0.55, 1).scale(0.9, 1.1, 0.95).translate(0, 1.55, 0);
  const neck = new CylinderGeometry(0.22, 0.28, 0.4, 7).translate(0, 0.95, 0);
  const shoulders = new CylinderGeometry(0.5, 0.95, 0.75, 8).scale(1, 1, 0.6).translate(0, 0.38, 0);
  const geometry = mergeGeometries([flat(head), flat(neck), flat(shoulders)]);
  geometry.rotateY(Math.PI / 7);
  return normalize(geometry);
}

function architecture(): BufferGeometry {
  const blocks: Array<[number, number, number, number, number, number]> = [
    [2, 0.08, 1.6, 0, 0.04, 0],
    [0.6, 1.8, 0.6, -0.55, 0.98, -0.3],
    [0.5, 1.2, 0.7, 0.15, 0.68, 0.3],
    [0.45, 0.8, 0.45, 0.7, 0.48, -0.35],
    [0.35, 2.3, 0.35, 0.65, 1.23, 0.45],
  ];
  const geometry = mergeGeometries(
    blocks.map(([w, h, d, x, y, z]) => flat(new BoxGeometry(w, h, d).translate(x, y, z))),
  );
  geometry.rotateY(Math.PI / 8);
  return normalize(geometry);
}

const builders: Record<ShowcaseModelId, () => BufferGeometry> = {
  vase,
  gear,
  bracket,
  chessKing,
  knot,
  enclosure,
  seal,
  bust,
  architecture,
};

const cache = new Map<ShowcaseModelId, BufferGeometry>();

export function getShowcaseGeometry(model: ShowcaseModelId): BufferGeometry {
  let geometry = cache.get(model);
  if (!geometry) {
    geometry = builders[model]();
    cache.set(model, geometry);
  }
  return geometry;
}
