// 見た目だけを受け持つ。遊びの決まりは main.js。
import * as THREE from '../vendor/three.module.min.js';
import { CONFIG as C } from './config.js';
import { TAU, HALF, radiusAt, eyes, families } from './lattice.js';
import { MW, MH, LITE } from './groove.js';

const V3 = THREE.Vector3;
export const FLOOR = -HALF - .07;
const SUN = new V3(-.62, .95, .8).normalize();
const rnd = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(77);

export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  let ratio = Math.min(devicePixelRatio || 1, LITE ? 1.6 : 2);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // 影は動かないので1回だけ作る
  renderer.shadowMap.needsUpdate = true;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0d8f8b');
  const camera = new THREE.PerspectiveCamera(28, 1, 1, 40);

  scene.add(new THREE.HemisphereLight('#e9fbff', '#d98a4a', 1.5));
  const sun = new THREE.DirectionalLight('#fff0cf', 2.9);
  sun.position.copy(SUN).multiplyScalar(9);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.002;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 });
  scene.add(sun);

  buildMarket(scene);

  // --- 実 ---
  const fruit = new THREE.Group(); scene.add(fruit);
  const map = new THREE.DataTexture(new Uint16Array(MW * MH), MW, MH, THREE.RedFormat, THREE.HalfFloatType);
  map.wrapS = THREE.RepeatWrapping; map.minFilter = map.magFilter = THREE.LinearFilter; map.needsUpdate = true;
  const U = {
    uMap: { value: map }, uSun: { value: SUN.clone() }, uPale: { value: 0 }, uDim: { value: 0 },
    uPath: { value: [0, 1, 2].map(() => new THREE.Vector4()) }, uPathY: { value: new V3() },
    uReach: { value: 0 }, uFlow: { value: -9 },
  };
  const body = new THREE.Mesh(fruitGeometry(), fruitMaterial(U));
  body.castShadow = true; body.frustumCulled = false; fruit.add(body);

  const board = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.36, .1, 40),
    [new THREE.MeshLambertMaterial({ color: '#8a5228' }), new THREE.MeshLambertMaterial({ map: rings() }), new THREE.MeshLambertMaterial()]);
  board.position.y = FLOOR + .02; board.receiveShadow = true; board.castShadow = true; fruit.add(board);

  // --- 目と、目をつなぐ細い実 ---
  const eyeMesh = new THREE.InstancedMesh(eyeGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true }), C.eyeCount);
  const linkMesh = new THREE.InstancedMesh(wedgeGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), C.eyeCount);
  const dropMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(.03, 6, 5), new THREE.MeshBasicMaterial({ color: '#ffe680' }), 40);
  for (const m of [eyeMesh, linkMesh, dropMesh]) { m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); }
  const white = new THREE.Color(1, 1, 1);
  for (let i = 0; i < C.eyeCount; i++) eyeMesh.setColorAt(i, white);

  const knife = buildKnife(); knife.visible = false; scene.add(knife);

  // --- 寸法 ---
  let pxPerUnit = 100;
  function resize() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1, a = w / h, tan = Math.tan(14 * Math.PI / 180);
    const dist = Math.max(2.62 / (2 * tan * a), 4.5 / (2 * tan)) + 1;
    renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
    camera.aspect = a; camera.updateProjectionMatrix();
    camera.position.set(0, .2 + dist * .16, dist * .987);
    camera.lookAt(0, -.12, 0); camera.updateMatrixWorld();
    pxPerUnit = h / (2 * tan * (dist - 1));
  }

  // --- 指の位置 → 実の表面 ---
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), p = new V3();
  const aim = (x, y) => { ndc.set(x / canvas.clientWidth * 2 - 1, 1 - y / canvas.clientHeight * 2); ray.setFromCamera(ndc, camera); return ray.ray; };
  function surface(x, y) {
    const { origin: o, direction: d } = aim(x, y);
    const f = t => { p.copy(d).multiplyScalar(t).add(o); return Math.hypot(p.x, p.z) - radiusAt(p.y); };
    const t0 = (1.3 - o.z) / d.z, t1 = (-.3 - o.z) / d.z;
    let best = t0, bf = 9, prev = t0, hit = false;
    for (let i = 1; i <= 26; i++) {
      const t = t0 + (t1 - t0) * i / 26, v = f(t);
      if (v <= 0) {
        let a = prev, b = t;
        for (let k = 0; k < 9; k++) { const m = (a + b) / 2; if (f(m) > 0) a = m; else b = m; }
        best = b; hit = true; break;
      }
      if (v < bf) { bf = v; best = t; }
      prev = t;
    }
    f(best);
    return { theta: Math.atan2(p.x, p.z), y: p.y, hit: hit && Math.abs(p.y) < HALF + .03 };
  }
  function onPlane(x, y, z, target) {
    const { origin: o, direction: d } = aim(x, y);
    return target.copy(d).multiplyScalar((z - o.z) / d.z).add(o);
  }
  function toScreen(theta, y, out = {}) {
    const r = radiusAt(y); p.set(Math.sin(theta) * r, y, Math.cos(theta) * r).project(camera);
    out.x = (p.x + 1) / 2 * canvas.clientWidth; out.y = (1 - p.y) / 2 * canvas.clientHeight; return out;
  }

  // --- 溝の地図を送る（変わった行だけ） ---
  const half = THREE.DataUtils.toHalfFloat;
  function uploadGroove(g) {
    if (g.lo > g.hi) return;
    const data = map.image.data;
    for (let i = g.lo * MW, e = (g.hi + 1) * MW; i < e; i++) data[i] = g.depth[i] ? half(g.depth[i]) : 0;
    if (g.hi - g.lo < MH / 2) for (let j = g.lo; j <= g.hi; j++) map.addUpdateRange(j * MW * 4, MW * 4); // three r180 は1画素を4要素として数える
    else map.clearUpdateRanges();
    map.needsUpdate = true; g.lo = MH; g.hi = -1;
  }

  // --- 重い時は、解像度を自動で下げる ---
  let slow = 0, count = 0;
  function watchSpeed(dt) {
    count++; if (dt > .024) slow++;
    if (count >= 40) {
      if (slow > 22 && ratio > 1) { ratio = Math.max(1, ratio * .8); resize(); }
      count = slow = 0;
    }
  }

  function render(phi) {
    fruit.rotation.y = phi;
    U.uSun.value.copy(SUN).applyAxisAngle(new V3(0, 1, 0), -phi);
    eyeMesh.instanceMatrix.needsUpdate = linkMesh.instanceMatrix.needsUpdate = dropMesh.instanceMatrix.needsUpdate = true;
    eyeMesh.instanceColor.needsUpdate = true;
    renderer.render(scene, camera);
  }
  return { THREE, renderer, camera, U, eyeMesh, linkMesh, dropMesh, knife, resize, surface, onPlane, toScreen, uploadGroove, watchSpeed, render,
    get pxPerUnit() { return pxPerUnit; }, get ratio() { return ratio; } };
}

// ---------------------------------------------------------------- 実の形
function fruitGeometry() {
  const nT = LITE ? 180 : 288, nY = LITE ? 80 : 128;
  const pos = [], aR = [], aCap = [], aDr = [], uv = [], idx = [];
  const ring = (y, t, cap) => {
    const r = radiusAt(y);
    for (let i = 0; i <= nT; i++) {
      const th = i / nT * TAU;
      pos.push(Math.sin(th) * r * t, y, Math.cos(th) * r * t);
      aR.push(r); aCap.push(cap, t); uv.push(i / nT, (y + HALF) / (2 * HALF));
      aDr.push((radiusAt(y + .01) - radiusAt(y - .01)) / .02);
    }
  };
  for (let j = 0; j <= nY; j++) ring(-HALF + j / nY * 2 * HALF, 1, 0);
  const top = nY + 1; [1, .8, .5, .2, 0].forEach(t => ring(HALF, t, 1));
  const row = nT + 1;
  const strip = (a, b) => { for (let i = 0; i < nT; i++) { const p = a * row + i, q = b * row + i; idx.push(p, p + 1, q, q, p + 1, q + 1); } };
  for (let j = 0; j < nY; j++) strip(j, j + 1);
  for (let j = 0; j < 4; j++) strip(top + j, top + j + 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aR', new THREE.Float32BufferAttribute(aR, 1));
  g.setAttribute('aDr', new THREE.Float32BufferAttribute(aDr, 1));
  g.setAttribute('aCap', new THREE.Float32BufferAttribute(aCap, 2));
  g.setIndex(idx); return g;
}

function fruitMaterial(U) {
  const m = new THREE.MeshPhongMaterial({ color: '#ffffff', specular: '#6b5a30', shininess: 38 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform sampler2D uMap; attribute float aR, aDr; attribute vec2 aCap;
      varying vec2 vMap, vCap; varying float vR, vDr; varying vec3 vEr, vEt, vEy;`)
      .replace('#include <begin_vertex>', `
      float dep = texture2D(uMap, vec2(uv.x, clamp(uv.y, .001, .999))).r;
      vec3 transformed = vec3(position.x * (aR - dep) / aR, position.y, position.z * (aR - dep) / aR);
      vMap = uv; vCap = aCap; vR = aR; vDr = aDr;
      float th = uv.x * 6.2831853;
      vEr = normalMatrix * vec3(sin(th), 0., cos(th)); vEt = normalMatrix * vec3(cos(th), 0., -sin(th)); vEy = normalMatrix * vec3(0., 1., 0.);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D uMap; uniform vec3 uSun, uPathY; uniform vec4 uPath[3]; uniform float uPale, uDim, uReach, uFlow;
      varying vec2 vMap, vCap; varying float vR, vDr; varying vec3 vEr, vEt, vEy;
      const float TAU = 6.2831853; const float SPAN = ${(2 * HALF).toFixed(5)};
      float dAt(vec2 m) { return texture2D(uMap, m).r; }
      float h21(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
        return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `
      float dep = dAt(vMap); float glow = 0.; vec3 flesh;
      if (vCap.x > .5) {
        float t = vCap.y, a = vMap.x * TAU;
        float fib = vnoise(vec2(a * 14., t * 5.)) * .6 + vnoise(vec2(a * 34., t * 3.)) * .4;
        flesh = mix(vec3(1., .80, .26), vec3(1., .66, .10), fib * smoothstep(.2, .9, t));
        flesh = mix(vec3(1., .90, .56), flesh, smoothstep(.24, .34, t));
      } else {
        float n = vnoise(vec2(vMap.x * 70., vMap.y * 26.)) * .5 + vnoise(vec2(vMap.x * 230., vMap.y * 40.)) * .5;
        flesh = mix(vec3(1., .69, .11), vec3(1., .82, .28), n);
        float k = clamp(dep / ${C.grooveDepth.toFixed(3)}, 0., 1.2);
        flesh = mix(flesh, vec3(1., .60, .06), k * mix(.75, .3, uPale));
        // 強い日差しが溝に落とす影
        float a = vMap.x * TAU; vec3 er = vec3(sin(a), 0., cos(a)), et = vec3(cos(a), 0., -sin(a));
        float lr = dot(uSun, er), lt = dot(uSun, et), ly = uSun.y, sh = 0.;
        for (int i = 1; i <= ${LITE ? 3 : 6}; i++) {
          float s = float(i) * ${LITE ? '.04' : '.022'};
          float dd = dAt(vMap + vec2(lt / vR / TAU, ly / SPAN) * s);
          sh = max(sh, smoothstep(0., .03, dep - max(lr, .12) * s - dd));
        }
        flesh *= 1. - sh * mix(.46, .2, uPale);
        // 光る道
        float ang = vMap.x * TAU, y = (vMap.y - .5) * SPAN;
        for (int i = 0; i < 3; i++) {
          vec4 q = uPath[i]; if (q.w <= .001) continue;
          float e = ang - q.x - q.z * (y - q.y); e -= TAU * floor(e / TAU + .5);
          float perp = abs(e) * vR / sqrt(1. + q.z * q.z);
          float reach = smoothstep(uReach, uReach - .25, abs(y - q.y));
          glow = max(glow, (smoothstep(.13, .0, perp) * .55 + smoothstep(.03, .012, perp) * .6) * q.w * reach);
        }
        float w = y - uFlow; glow += (smoothstep(-1.1, 0., w) * smoothstep(.1, 0., w)) * smoothstep(.02, .1, dep) * .9;
      }
      flesh *= 1. - uDim * (1. - min(1., glow * 1.5));
      diffuseColor.rgb *= flesh;`)
      .replace('#include <normal_fragment_begin>', `
      vec3 normal;
      if (vCap.x > .5) normal = normalize(vEy);
      else {
        vec2 px = vec2(${(1 / MW).toFixed(6)}, ${(1 / MH).toFixed(6)});
        float dt = (dAt(vMap + vec2(px.x, 0.)) - dAt(vMap - vec2(px.x, 0.))) / (2. * px.x * TAU);
        float dy = (dAt(vMap + vec2(0., px.y)) - dAt(vMap - vec2(0., px.y))) / (2. * px.y * SPAN);
        normal = normalize(vEr + vEt * dt / vR - vEy * (vDr - dy));
      }
      vec3 nonPerturbedNormal = normal;`)
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += vec3(1., .96, .72) * glow * .75 + flesh * .06;`);
  };
  return m;
}

/** 目：かさぶたのような茶色い点と、その下の実 */
function eyeGeometry() {
  const seg = LITE ? 9 : 14, rows = [[0, .034, '#d9a45c'], [.026, .03, '#8b5426'], [.055, .036, '#4d2611'], [.082, .02, '#7a431b'], [.096, -.006, '#c98a35'], [.07, -.07, '#ffc53d'], [0, -.13, '#ffb21f']];
  const pos = [], col = [], idx = [], c = new THREE.Color();
  rows.forEach(([r, h, hex], j) => {
    for (let i = 0; i < seg; i++) {
      const a = i / seg * TAU, k = j > 1 && j < 5 ? 1 + .13 * Math.cos(2 * a) + (rnd() - .5) * .16 : 1;
      pos.push(Math.cos(a) * r * k, h + (j && j < 4 ? (rnd() - .5) * .012 : 0), Math.sin(a) * r * k);
      c.set(hex); if (j < 5) c.multiplyScalar(.85 + rnd() * .3); col.push(c.r, c.g, c.b);
    }
  });
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < seg; i++) {
    const a = j * seg + i, b = j * seg + (i + 1) % seg; idx.push(a, b, a + seg, b, b + seg, a + seg);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const idx2 = []; for (let i = 0; i < idx.length; i += 3) idx2.push(idx[i], idx[i + 2], idx[i + 1]);
  g.setIndex(idx2); g.computeVertexNormals();
  if (g.attributes.normal.getY(seg) < 0) { g.setIndex(idx); g.computeVertexNormals(); }
  // 目の色を薄くする設定のために、2種類の色を持つ
  const strong = Float32Array.from(col), pale = Float32Array.from(col), f = new THREE.Color('#f2bf62');
  for (let i = 0; i < pale.length; i += 3) { pale[i] += (f.r - pale[i]) * .72; pale[i + 1] += (f.g - pale[i + 1]) * .72; pale[i + 2] += (f.b - pale[i + 2]) * .72; }
  g.userData.setPale = v => { g.attributes.color.array.set(v ? pale : strong); g.attributes.color.needsUpdate = true; };
  return g;
}

function wedgeGeometry() {
  const w = .075, d = .11, a = [0, 0, -w], b = [0, 0, w], c = [0, -d, 0], A = [1, 0, -w], B = [1, 0, w], D = [1, -d, 0];
  const tri = [a, b, A, b, B, A, b, c, B, c, D, B, c, a, D, a, A, D], g = new THREE.BufferGeometry(), col = [];
  tri.forEach((v, i) => { const t = new THREE.Color(i < 6 ? '#ffdc72' : '#ffb21f'); col.push(t.r, t.g, t.b); });
  g.setAttribute('position', new THREE.Float32BufferAttribute(tri.flat(), 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals(); return g;
}

function buildKnife() {
  const g = new THREE.Group(), s = new THREE.Shape();
  s.moveTo(0, 0); s.quadraticCurveTo(.25, .13, .8, .13); s.lineTo(.8, -.05); s.quadraticCurveTo(.3, -.06, 0, 0);
  const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .016, bevelEnabled: false }), new THREE.MeshPhongMaterial({ color: '#dfe8ec', specular: '#ffffff', shininess: 90 }));
  blade.position.z = -.008;
  const grip = new THREE.Mesh(new THREE.CapsuleGeometry(.075, .55, 4, 10), new THREE.MeshLambertMaterial({ color: '#c2321f' }));
  grip.rotation.z = Math.PI / 2; grip.position.set(1.15, .04, 0); grip.scale.z = .7;
  g.add(blade, grip);
  g.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(new V3(), new V3(-.5, .3, -.9), new V3(0, 1, 0)));
  g.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), -Math.PI / 2 + .5));
  return g;
}

// ---------------------------------------------------------------- 市場の台
function paint(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const rings = () => paint(256, 256, (x, w) => {
  x.fillStyle = '#c98a4e'; x.fillRect(0, 0, w, w);
  for (let i = 0; i < 26; i++) { x.strokeStyle = `rgba(110,58,22,${.12 + rnd() * .25})`; x.lineWidth = 1 + rnd() * 2; x.beginPath(); x.ellipse(118, 134, i * 7 + 3, i * 6.4 + 3, .3, 0, 7); x.stroke(); }
});
function buildMarket(scene) {
  // 壁：日に焼けた青緑の板と、日よけの濃い影
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(26, 14), new THREE.MeshBasicMaterial({ map: paint(1024, 512, (x, w, h) => {
    x.fillStyle = '#14a29b'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 22; i++) {
      const px = i * w / 22; x.fillStyle = `rgba(${rnd() > .5 ? '255,255,230' : '0,50,60'},${rnd() * .1})`; x.fillRect(px, 0, w / 22, h);
      x.fillStyle = 'rgba(0,50,55,.35)'; x.fillRect(px, 0, 2, h);
    }
    x.fillStyle = 'rgba(2,58,68,.62)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, 0); x.lineTo(w, h * .42);
    const n = 26; for (let i = n; i > 0; i--) { const a = i / n * w, b = (i - 1) / n * w, y = h * (.2 + .22 * (i - .5) / n); x.quadraticCurveTo((a + b) / 2, y + 26, b, h * (.2 + .22 * (i - 1) / n)); }
    x.closePath(); x.fill();
  }) }));
  wall.position.set(0, 2.4, -5); scene.add(wall);

  const cloth = paint(512, 512, (x, w, h) => {
    x.fillStyle = '#f7ead0'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) { x.fillStyle = '#ee5a3c'; x.fillRect((i + .1) * w / 6, 0, w / 13, h); x.fillStyle = '#f49a3a'; x.fillRect((i + .7) * w / 6, 0, w / 60, h); }
    for (let i = 0; i < 128; i++) { x.fillStyle = `rgba(90,40,10,${rnd() * .05})`; x.fillRect(0, i * 4, w, 2); }
  });
  cloth.wrapS = cloth.wrapT = THREE.RepeatWrapping; cloth.repeat.set(2.2, 2);
  const table = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), new THREE.MeshLambertMaterial({ map: cloth }));
  table.rotation.x = -Math.PI / 2; table.position.set(0, FLOOR - .03, 2.4); table.receiveShadow = true; scene.add(table);

  // うしろの、まだむいていない実
  const scale = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.17), new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), C.eyeCount * 2);
  const leafG = leafGeometry(), leaf = new THREE.InstancedMesh(leafG, new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide }), 120);
  const m = new THREE.Matrix4(), o = new THREE.Object3D(), col = new THREE.Color(); let li = 0;
  const crown = (base, n, size) => {
    for (let i = 0; i < n && li < 120; i++) {
      const t = i / n; o.position.set(0, t * .3 * size, 0); o.rotation.set(0, i * 2.4, 0); o.rotateX(1.15 - t * 1.05);
      o.scale.set(size * (1 - t * .3), size * (.75 + .6 * t), size); o.updateMatrix(); m.multiplyMatrices(base, o.matrix);
      leaf.setMatrixAt(li, m); leaf.setColorAt(li++, col.set('#2c7a35').lerp(new THREE.Color('#86b74a'), rnd() * .7));
    }
  };
  [[-1.75, -2.5, .95, 0], [1.95, -2.9, 1.05, 1]].forEach(([x, z, s, k]) => {
    const g = new THREE.Matrix4().compose(new V3(x, FLOOR + HALF * s, z), new THREE.Quaternion(), new V3(s, s, s));
    const core = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshLambertMaterial({ color: '#9c6a1f' }));
    core.scale.set(.98 * s, HALF * 1.12 * s, .98 * s); core.position.set(x, FLOOR + HALF * s, z); core.castShadow = true; scene.add(core);
    eyes.forEach((e, i) => {
      const q = e.y / HALF, r = Math.sqrt(1 - q * q * .72) * .97;
      o.position.set(Math.sin(e.theta) * r, e.y, Math.cos(e.theta) * r); o.rotation.set(0, e.theta, 0); o.scale.set(1.12, 1.05, .5); o.updateMatrix();
      m.multiplyMatrices(g, o.matrix); scale.setMatrixAt(k * C.eyeCount + i, m);
      scale.setColorAt(k * C.eyeCount + i, col.set('#d99224').lerp(new THREE.Color('#6d7a2a'), Math.max(0, Math.min(1, .3 + q * .4 + (rnd() - .5) * .4))));
    });
    crown(new THREE.Matrix4().compose(new V3(x, FLOOR + HALF * s * 1.92, z), new THREE.Quaternion(), new V3(1, 1, 1)), 34, 1.05 * s);
  });
  // 切り落とした葉
  crown(new THREE.Matrix4().compose(new V3(1.45, FLOOR + .3, -.75), new THREE.Quaternion().setFromEuler(new THREE.Euler(.5, .3, -1.2)), new V3(1, 1, 1)), 30, .72);
  leaf.count = li; leaf.castShadow = true; scene.add(scale, leaf);
}
function leafGeometry() {
  const g = new THREE.BufferGeometry(), p = [], ix = [], n = 5;
  for (let i = 0; i <= n; i++) { const t = i / n, w = .1 * (1 - t) ** .7, z = .35 * t * t; p.push(-w, t, z + .03, 0, t, z, w, t, z + .03); }
  for (let i = 0; i < n; i++) for (const k of [0, 1]) { const a = i * 3 + k; ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
