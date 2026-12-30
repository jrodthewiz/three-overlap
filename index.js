import { Triangle, Vector3, Box3 } from 'three'

// Extract world-space triangles of a static, uninstanced mesh.
function faces(mesh) {
  if (!mesh.isMesh || mesh.isSkinnedMesh || mesh.isInstancedMesh)
    throw new TypeError('Expected a static mesh')
  mesh.updateWorldMatrix(true, false)
  const {
    index,
    attributes: { position },
  } = mesh.geometry
  const vertex = (i) =>
    new Vector3()
      .fromBufferAttribute(position, index ? index.getX(i) : i)
      .applyMatrix4(mesh.matrixWorld)
  const out = []
  for (let i = 0; i + 2 < (index || position).count; i += 3) {
    const a = vertex(i),
      b = vertex(i + 1),
      c = vertex(i + 2)
    const triangle = new Triangle(a, b, c)
    if (triangle.getArea() === 0) continue
    out.push({
      id: i / 3,
      points: [a, b, c],
      normal: triangle.getNormal(new Vector3()),
      bounds: new Box3().setFromPoints([a, b, c]),
    })
  }
  return out
}

// Intersect the subject polygon with each inward-facing edge half-plane.
function clip(points, origin, inward) {
  const out = []
  let p = points.at(-1)
  if (!p) return out
  let before = inward.dot(p) - inward.dot(origin)
  for (const q of points) {
    const after = inward.dot(q) - inward.dot(origin)
    if (before < 0 !== after < 0)
      out.push(p.clone().lerp(q, before / (before - after)))
    if (after >= 0) out.push(q)
    p = q
    before = after
  }
  return out
}
export function overlaps(left, right, epsilon = 1e-5) {
  if (!Number.isFinite(epsilon) || epsilon <= 0)
    throw new RangeError('Use a positive tolerance')
  const A = faces(left),
    B = faces(right),
    hits = []
  for (const a of A) {
    a.bounds.expandByScalar(epsilon)
    for (const b of B) {
      if (!a.bounds.intersectsBox(b.bounds)) continue
      if (Math.abs(a.normal.dot(b.normal)) < 1 - 1e-8) continue
      if (
        b.points.some(
          (v) =>
            Math.abs(a.normal.dot(v) - a.normal.dot(a.points[0])) > epsilon,
        )
      )
        continue
      let region = b.points
      for (let i = 0; i < 3 && region.length; i++) {
        const start = a.points[i],
          edge = a.points[(i + 1) % 3].clone().sub(start)
        region = clip(region, start, a.normal.clone().cross(edge))
      }
      let area = 0
      for (let j = 2; j < region.length; j++)
        area += new Triangle(region[0], region[j - 1], region[j]).getArea()
      if (area > epsilon * epsilon)
        hits.push({ left: a.id, right: b.id, area, region })
    }
  }
  return hits
}
