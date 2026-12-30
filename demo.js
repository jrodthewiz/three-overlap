import * as T from 'three'
import * as ui from './studio.js'
import { overlaps } from './index.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
ui.view([3.2, 5.6, 8.2], [0, 0.1, 0])
ui.keyLight()
ui.mesh(
  new RoundedBoxGeometry(6, 0.26, 4.6, 4, 0.12),
  new T.MeshStandardMaterial({ color: 0x293d50 }),
  [0, -0.17, 0],
)
ui.shade(8, 7, [0.1, -0.33, 0], 0.61)
const grid = new T.GridHelper(6, 24, 0x6b8194, 0x445968)
grid.scale.z = 0.75
grid.position.y = -0.035
ui.scene.add(grid)
function plate(w, d, color, x, z, angle) {
  const p = ui.mesh(
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({ color, side: T.DoubleSide }),
    [x, 0, z],
  )
  p.rotation.set(-Math.PI / 2, 0, angle)
  const edges = new T.LineSegments(
    new T.EdgesGeometry(p.geometry),
    new T.LineBasicMaterial({
      color: 0xffffff,
      depthTest: false,
      transparent: true,
      opacity: 0.83,
    }),
  )
  edges.renderOrder = 4
  p.add(edges)
  return p
}
const a = plate(3, 2.45, 0x6ba9cf, -0.85, 0.05, 0.18),
  b = plate(2.25, 2.04, 0xf7cb68, 0.88, -0.04, T.MathUtils.degToRad(-22))
const marks = ui.mesh(
  new T.BufferGeometry(),
  new T.MeshBasicMaterial({
    color: 0xfe4b28,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetUnits: -5,
    polygonOffsetFactor: -2,
    depthTest: false,
  }),
)
marks.renderOrder = 3
let separated = false
function refresh() {
  const hits = overlaps(a, b),
    triangles = []
  for (const { region } of hits)
    for (let j = 2; j < region.length; j++) {
      for (const q of [region[0], region[j - 1], region[j]])
        triangles.push(...q.toArray())
    }
  marks.geometry.dispose()
  marks.geometry = new T.BufferGeometry()
  marks.geometry.setAttribute(
    'position',
    new T.Float32BufferAttribute(triangles, 3),
  )
  const area = hits.reduce((n, h) => n + h.area, 0)
  ui.stats(hits.length ? 'Overlap   /   marked red' : 'No overlap', {
    'Triangle pairs': hits.length,
    'Shared area': area.toFixed(3) + ' u²',
    'Vertical gap': b.position.y.toFixed(2),
  })
}
ui.control('Slide panel', b.position.x, [-1.5, 2.25, 0.01], (v) => {
  b.position.x = v
  refresh()
})
ui.control('Rotate panel', -22, [-90, 90, 1], (v) => {
  b.rotation.z = T.MathUtils.degToRad(v)
  refresh()
})
ui.control('Highlight overlap', true, null, (v) => (marks.visible = v))
ui.action('Separate surfaces', (el) => {
  separated = !separated
  b.position.y = separated ? 0.35 : 0
  el.textContent = separated ? 'Return to plane' : 'Separate surfaces'
  refresh()
})
refresh()
ui.play()
