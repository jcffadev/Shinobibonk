import type { BufferGeometry } from 'three';

export type RoofHeight = (x: number, z: number) => number;

/** Foot height from the same upward faces as the finished, world-space roof. */
export function roofHeightFrom(parts: readonly BufferGeometry[]): RoofHeight {
  const faces = parts.flatMap(part => {
    const p = part.getAttribute('position');
    const result = [];
    for (let i = 0; i < p.count; i += 3) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const bx = p.getX(i + 1) - x, bz = p.getZ(i + 1) - z;
      const cx = p.getX(i + 2) - x, cz = p.getZ(i + 2) - z;
      const determinant = cx * bz - bx * cz;
      if (determinant < 1e-5) continue;
      result.push({
        x, y, z, bx, bz, cx, cz, determinant,
        by: p.getY(i + 1) - y, cy: p.getY(i + 2) - y,
        minX: x + Math.min(0, bx, cx), maxX: x + Math.max(0, bx, cx),
        minZ: z + Math.min(0, bz, cz), maxZ: z + Math.max(0, bz, cz),
      });
    }
    return result;
  });
  const minX = Math.min(...faces.map(face => face.minX));
  const maxX = Math.max(...faces.map(face => face.maxX));
  const minZ = Math.min(...faces.map(face => face.minZ));
  const maxZ = Math.max(...faces.map(face => face.maxZ));
  const tolerance = 1e-5;

  return (x, z) => {
    if (x < minX - tolerance || x > maxX + tolerance || z < minZ - tolerance || z > maxZ + tolerance) return -Infinity;
    let height = -Infinity;
    for (const f of faces) {
      if (x < f.minX - tolerance || x > f.maxX + tolerance || z < f.minZ - tolerance || z > f.maxZ + tolerance) continue;
      const dx = x - f.x, dz = z - f.z;
      const u = (f.cx * dz - dx * f.cz) / f.determinant;
      const v = (dx * f.bz - f.bx * dz) / f.determinant;
      if (u >= -tolerance && v >= -tolerance && u + v <= 1 + tolerance) height = Math.max(height, f.y + u * f.by + v * f.cy);
    }
    return height;
  };
}
