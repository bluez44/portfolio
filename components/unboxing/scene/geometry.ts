import * as THREE from "three";

export function roundedRect(width: number, height: number, radius: number) {
  const x = -width / 2;
  const y = -height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.absarc(x + width - radius, y + radius, radius, -Math.PI / 2, 0);
  shape.lineTo(x + width, y + height - radius);
  shape.absarc(x + width - radius, y + height - radius, radius, 0, Math.PI / 2);
  shape.lineTo(x + radius, y + height);
  shape.absarc(x + radius, y + height - radius, radius, Math.PI / 2, Math.PI);
  shape.lineTo(x, y + radius);
  shape.absarc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5);
  return shape;
}

/** A flat rounded face whose UVs cover the whole texture. */
export function flatPanel(width: number, height: number, radius: number) {
  const geometry = new THREE.ShapeGeometry(roundedRect(width, height, radius), 14);
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, position.getX(i) / width + 0.5, position.getY(i) / height + 0.5);
  }
  return geometry;
}

/** Averages normals where faces meet at a shallow angle, so bevels shade smoothly. */
function smoothShallowEdges(source: THREE.BufferGeometry, threshold = 0.6) {
  const geometry = source.index ? source.toNonIndexed() : source;
  geometry.computeVertexNormals();
  const position = geometry.attributes.position;
  const normal = geometry.attributes.normal;
  const shared = new Map<string, number[]>();
  for (let i = 0; i < position.count; i++) {
    const key = [position.getX(i), position.getY(i), position.getZ(i)]
      .map((value) => Math.round(value * 2000))
      .join();
    const group = shared.get(key);
    if (group) group.push(i);
    else shared.set(key, [i]);
  }

  const smoothed = new Float32Array(normal.count * 3);
  for (const group of shared.values()) {
    for (const i of group) {
      let x = 0;
      let y = 0;
      let z = 0;
      for (const j of group) {
        const dot =
          normal.getX(i) * normal.getX(j) +
          normal.getY(i) * normal.getY(j) +
          normal.getZ(i) * normal.getZ(j);
        if (dot <= threshold) continue;
        x += normal.getX(j);
        y += normal.getY(j);
        z += normal.getZ(j);
      }
      const length = Math.hypot(x, y, z) || 1;
      smoothed.set([x / length, y / length, z / length], i * 3);
    }
  }
  geometry.setAttribute("normal", new THREE.BufferAttribute(smoothed, 3));
  return geometry;
}

export function solidPanel(shape: THREE.Shape, depth: number, bevel: number) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 5,
    curveSegments: 18,
  });
  geometry.translate(0, 0, -depth / 2 + bevel);
  return smoothShallowEdges(geometry);
}
