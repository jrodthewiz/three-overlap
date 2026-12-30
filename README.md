# Overlap

A camera can make two meshes look as though they overlap. This tool finds where triangles actually share a plane and cover the same patch. Use it to investigate possible z-fighting.

[**Open the interactive playground ↗**](https://jrodthewiz.github.io/three-overlap/)

[![A red polygon marking the shared area between blue and yellow panels](preview.png)](https://jrodthewiz.github.io/three-overlap/)

## Try it

1. Slide or rotate the yellow panel. Red marks the parts covered by both surfaces.
2. Hide the overlay and orbit to inspect the raw draw. Actual flickering depends on your GPU.
3. Click **Separate surfaces**. Their screen projections can still overlap, but the coplanar area falls to zero.

## Use it in a scene

Copy [index.js](index.js) into your Three.js project. Pass two static meshes and a positive world-space tolerance. Each result includes triangle indices, area and the clipped polygon as world-space Vector3 points.

```js
import { overlaps } from './index.js'

const hits = overlaps(meshA, meshB, 0.00001)
for (const { left, right, area, region } of hits) {
  console.log(left, right, area, region.length)
}
```

The check accepts indexed and nonindexed triangles in either winding. It tests the full geometry, including hidden groups. It ignores skinning, instances, morphs and shader displacement. Edge contact has zero area. Pairwise areas can double count self-overlapping faces. Narrow your selection first because the worst case compares every triangle with every other triangle.

## Run locally

From the repo root, use Node 22 or newer for the tests. The browser example uses WebGL 2 and imports Three.js 0.180.0 from jsDelivr. It needs an internet connection and no account.

```sh
npm install
npm test
python -m http.server 8000 --bind 127.0.0.1
```

Open `localhost:8000` in your browser. Drag to orbit, scroll to zoom and use **Reset** to start over. [demo.js](demo.js) connects the controls to the scene. [test.js](test.js) contains the checks.
