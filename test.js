import test from 'node:test'
import assert from 'node:assert/strict'
import { overlaps } from './index.js'
import * as T from 'three'
const plate = () => new T.Mesh(new T.PlaneGeometry(2, 2))
const sum = (a, b) => overlaps(a, b).reduce((s, h) => s + h.area, 0)
test('opposite winding, common transform and nonindexed input', () => {
  const a = plate(),
    b = plate(),
    g = new T.Group()
  g.add(a, b)
  g.rotation.set(0.4, 0.7, -0.1)
  g.position.set(4, 2, -2)
  b.geometry = b.geometry.toNonIndexed()
  b.rotation.y = Math.PI
  b.position.x = 1
  assert.ok(Math.abs(sum(a, b) - 2) < 1e-8)
})
test('edge contact, depth separation and angled crossing have zero area', () => {
  const a = plate(),
    b = plate()
  b.position.x = 2
  assert.equal(sum(a, b), 0)
  b.position.set(0, 0, 0.01)
  assert.equal(sum(a, b), 0)
  b.position.z = 0
  b.rotation.x = 0.2
  assert.equal(sum(a, b), 0)
})
test('a turned square has an octagonal overlap', () => {
  const a = plate(),
    b = plate()
  b.rotation.z = Math.PI / 4
  assert.ok(Math.abs(sum(a, b) - 8 * (Math.SQRT2 - 1)) < 1e-7)
})
