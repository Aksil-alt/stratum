import { BufferAttribute, BufferGeometry, Matrix4, Mesh, Vector3, type Object3D } from "three";
import { getExtension, type ModelExtension, isModelExtension } from "@/lib/files";
import type { ModelMetrics } from "@/lib/validation";

export type LoadedModel = {
  geometry: BufferGeometry;
  metrics: ModelMetrics | null;
  triangleCount: number;
  unitWarning: boolean;
};

export class ModelParseError extends Error {}

const Z_UP_FORMATS: ReadonlyArray<ModelExtension> = ["stl", "3mf", "step", "stp", "ply"];
const MIN_VOLUME_CM3 = 0.001;
const OCCT_WORKER_URL = "/vendor/occt/occt-import-js-worker.js";

type OcctMesh = {
  attributes: { position: { array: number[] } };
  index?: { array: number[] };
};

type OcctResult = { success: boolean; meshes: OcctMesh[] };

function mergeObject(root: Object3D): BufferGeometry {
  root.updateMatrixWorld(true);
  const chunks: Float32Array[] = [];
  root.traverse((child) => {
    if (!(child instanceof Mesh)) return;
    const source = child.geometry as BufferGeometry;
    const geometry = (source.index ? source.toNonIndexed() : source.clone()).applyMatrix4(child.matrixWorld);
    chunks.push(geometry.getAttribute("position").array as Float32Array);
    geometry.dispose();
  });
  return geometryFromChunks(chunks);
}

function geometryFromChunks(chunks: Float32Array[]): BufferGeometry {
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const positions = new Float32Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    positions.set(chunk, offset);
    offset += chunk.length;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  return geometry;
}

function readStepInWorker(buffer: ArrayBuffer): Promise<BufferGeometry> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(OCCT_WORKER_URL);
    worker.onmessage = (event: MessageEvent<OcctResult>) => {
      worker.terminate();
      const result = event.data;
      if (!result.success || result.meshes.length === 0) {
        reject(new ModelParseError("Le fichier STEP n'a pas pu être converti en maillage."));
        return;
      }
      const chunks = result.meshes.map((mesh) => {
        const geometry = new BufferGeometry();
        geometry.setAttribute("position", new BufferAttribute(new Float32Array(mesh.attributes.position.array), 3));
        if (mesh.index) geometry.setIndex(mesh.index.array);
        const flat = geometry.toNonIndexed();
        const positions = flat.getAttribute("position").array as Float32Array;
        geometry.dispose();
        return positions;
      });
      resolve(geometryFromChunks(chunks));
    };
    worker.onerror = () => {
      worker.terminate();
      reject(new ModelParseError("Le moteur de lecture STEP n'a pas pu démarrer."));
    };
    worker.postMessage(
      {
        format: "step",
        buffer: new Uint8Array(buffer),
        params: { linearUnit: "millimeter", linearDeflectionType: "bounding_box_ratio", linearDeflection: 0.001 },
      },
      [buffer],
    );
  });
}

async function parseGeometry(extension: ModelExtension, file: File): Promise<BufferGeometry> {
  switch (extension) {
    case "stl": {
      const { STLLoader } = await import("three/examples/jsm/loaders/STLLoader.js");
      const geometry = new STLLoader().parse(await file.arrayBuffer());
      return geometry.index ? geometry.toNonIndexed() : geometry;
    }
    case "obj": {
      const { OBJLoader } = await import("three/examples/jsm/loaders/OBJLoader.js");
      return mergeObject(new OBJLoader().parse(await file.text()));
    }
    case "3mf": {
      const { ThreeMFLoader } = await import("three/examples/jsm/loaders/3MFLoader.js");
      return mergeObject(new ThreeMFLoader().parse(await file.arrayBuffer()));
    }
    case "ply": {
      const { PLYLoader } = await import("three/examples/jsm/loaders/PLYLoader.js");
      const geometry = new PLYLoader().parse(await file.arrayBuffer());
      if (!geometry.index) {
        throw new ModelParseError("Ce fichier PLY est un nuage de points sans surface imprimable.");
      }
      return geometry.toNonIndexed();
    }
    case "step":
    case "stp":
      return readStepInWorker(await file.arrayBuffer());
  }
}

function signedVolumeMm3(positions: ArrayLike<number>): number {
  let volume = 0;
  for (let i = 0; i < positions.length; i += 9) {
    const ax = positions[i], ay = positions[i + 1], az = positions[i + 2];
    const bx = positions[i + 3], by = positions[i + 4], bz = positions[i + 5];
    const cx = positions[i + 6], cy = positions[i + 7], cz = positions[i + 8];
    volume += ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx);
  }
  return volume / 6;
}

export async function loadModel(file: File): Promise<LoadedModel> {
  const extension = getExtension(file.name);
  if (!isModelExtension(extension)) {
    throw new ModelParseError("Format de fichier non pris en charge.");
  }

  let geometry: BufferGeometry;
  try {
    geometry = await parseGeometry(extension, file);
  } catch (error) {
    if (error instanceof ModelParseError) throw error;
    throw new ModelParseError("Le fichier est illisible ou corrompu.");
  }

  const positions = geometry.getAttribute("position");
  const triangleCount = positions ? Math.floor(positions.count / 3) : 0;
  if (triangleCount === 0) {
    geometry.dispose();
    throw new ModelParseError("Le fichier ne contient aucune surface imprimable.");
  }

  geometry.computeBoundingBox();
  const size = geometry.boundingBox!.getSize(new Vector3());
  const volumeCm3 = Math.abs(signedVolumeMm3(positions.array)) / 1000;
  const metrics: ModelMetrics | null =
    volumeCm3 >= MIN_VOLUME_CM3 && size.x > 0 && size.y > 0 && size.z > 0
      ? {
          volumeCm3: Math.round(volumeCm3 * 100) / 100,
          sizeXMm: Math.round(size.x * 10) / 10,
          sizeYMm: Math.round(size.y * 10) / 10,
          sizeZMm: Math.round(size.z * 10) / 10,
        }
      : null;

  if (Z_UP_FORMATS.includes(extension)) {
    geometry.applyMatrix4(new Matrix4().makeRotationX(-Math.PI / 2));
  }
  geometry.center();
  geometry.computeBoundingBox();
  geometry.translate(0, -geometry.boundingBox!.min.y, 0);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  const largest = Math.max(size.x, size.y, size.z);
  return { geometry, metrics, triangleCount, unitWarning: largest < 2 || largest > 2000 };
}
