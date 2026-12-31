// 見た目だけを受け持つ。遊びの決まりは main.js。
import * as THREE from '../vendor/three.module.min.js';
import { CONFIG as C } from './config.js';
import { TAU, HALF, wrap, radiusAt, eyes, families, kind, G as SIZE, MAX_EYES, warpParams } from './lattice.js';
import { MW, MH, LITE } from './groove.js';
import { rnd, tileNoise, fleshMap, rindMap, cellMap, pulpMap, fiberMap, eyeMaps, woodMap, ringMap, dappleMap, blobMap, beadMap, juiceMap } from './textures.js';

const V3 = THREE.Vector3;
export const FLOOR = -HALF - .07;
const TABLE = FLOOR - .03;
/** 真上から見た渦に開いた時の、中心からの距離 */
export const discAt = y => DISC0 * (DISC1 / DISC0) ** ((HALF - y) / (2 * HALF));
const DISC0 = .24, DISC1 = 1.2;
export const CAP = .3; // 切り落とす葉のつけ根と、底の厚み
const SUN = new V3(-.62, .95, .72).normalize();

export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  let ratio = Math.min(devicePixelRatio || 1, LITE ? 1.6 : 2);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false; // 影は動かないので1回だけ作る
  const camera = new THREE.PerspectiveCamera(28, 1, 1, 40);
  const env = environment(renderer);
  const makeSun = size => {
    const sun = new THREE.DirectionalLight('#fff7e8', 3.5); sun.position.copy(SUN).multiplyScalar(9);
    sun.castShadow = true; sun.shadow.mapSize.set(size, size); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
    Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 }); return sun;
  };
  const back = buildMarket(env, makeSun(LITE ? 1024 : 2048)); // 背景は、1枚の絵にしてから使う
  const scene = new THREE.Scene(); 
  // スマホでは、まわりの映りこみを刃だけにして、実は簡単な光で照らす（つやは実の計算の中で足す）
  if (LITE) scene.add(new THREE.HemisphereLight('#f2f4ea', '#e0b86a', 1.85)); else { scene.environment = env; scene.environmentIntensity = .62; }
  scene.add(makeSun(1024));

  // --- 実 ---
  const fruit = new THREE.Group(); scene.add(fruit);
  const map = new THREE.DataTexture(new Uint16Array(MW * MH * 2), MW, MH, THREE.RGFormat, THREE.HalfFloatType);
  map.wrapS = THREE.RepeatWrapping; map.minFilter = map.magFilter = THREE.LinearFilter; map.needsUpdate = true;
  const fiber = fiberMap();
  const U = {
    uMap: { value: map }, uFlesh: { value: null }, uRind: { value: null }, uDepth: { value: C.grooveDepth }, uBend: { value: new V3() }, uOpen: { value: 0 }, uCount: { value: new THREE.Vector4(8, 0, 0, 0) }, uCountAt: { value: new THREE.Vector2() }, uSkin: { value: 0 }, uFiber: { value: fiber }, uCell: { value: cellMap() }, uFam: { value: new V3() }, uBead: { value: beadMap() },
    uSun: { value: SUN.clone() }, uPale: { value: 0 }, uDim: { value: 0 },
    uPath: { value: [0, 1, 2].map(() => new THREE.Vector4()) }, uPathY: { value: new V3() },
    uReach: { value: 0 }, uFlow: { value: -9 },
  };
  const body = new THREE.Mesh(new THREE.BufferGeometry(), fruitMaterial(U));
  body.castShadow = true; body.frustumCulled = false; scene.add(body);
  /** 今の実（lattice.js）に合わせて、形と模様を作り直す */
  let made = '';
  function setFruit(id) {
    if (made === id) return; made = id;
    body.geometry.dispose(); body.geometry = fruitGeometry();
    U.uFlesh.value?.dispose(); U.uFlesh.value = LITE ? fleshMap(768, 320) : fleshMap(1024, 448);
    U.uRind.value?.dispose(); U.uRind.value = LITE ? rindMap(640, 280) : rindMap(1024, 448);
    U.uDepth.value = kind.pluck ? C.pluckDepth : SIZE.grooveDepth; U.uBend.value.fromArray(warpParams()); U.uFam.value.fromArray(families.map(f => f.slope));
    for (const m of [eyeMesh, plugMesh, linkMesh, blobMesh, bractMesh]) m.count = eyes.length;
    pieceMesh.count = kind.pluck ? eyes.length : 0;
    if (kind.pluck) { pieceMesh.geometry.dispose(); pieceMesh.geometry = pieceGeometry(); }
    renderer.shadowMap.needsUpdate = true;
  }

  // --- 葉と底。切ると飛んでいく ---
  const capMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55 }), cutMat = new THREE.MeshStandardMaterial({ color: '#f3c22c', roughness: .3, emissive: '#c98a10', emissiveIntensity: .25, side: THREE.DoubleSide });
  const makeCap = dir => { const g = new THREE.Group(), R = radiusAt(dir * HALF), f = new THREE.Mesh(new THREE.CircleGeometry(R + .05, 40), cutMat); f.rotation.x = dir * Math.PI / 2; g.add(new THREE.Mesh(capGeometry(dir, R + .09), capMat), f); scene.add(g); return g; };
  const crown = makeCap(1), base = makeCap(-1), crownLeaf = new THREE.InstancedMesh(leafGeometry(), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .5, side: THREE.DoubleSide }), 72);
  addCrown(crownLeaf, 0, new THREE.Matrix4().makeTranslation(0, CAP * .62, 0), 72, .92); crown.add(crownLeaf);

  const bark = new THREE.MeshStandardMaterial({ color: '#6b4325', roughness: .85 });
  const board = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.33, .1, 64), [bark, new THREE.MeshStandardMaterial({ map: ringMap(LITE ? 256 : 512), roughness: .55 }), bark]);
  board.position.y = FLOOR + .02; board.receiveShadow = true; fruit.add(board);

  // まな板に、にじんだ果汁
  const juice = new THREE.Mesh(new THREE.RingGeometry(.7, 1.2, 64, 3), new THREE.MeshStandardMaterial({ color: '#c98a1c', roughness: .05, transparent: true, alphaMap: juiceMap(), depthWrite: false, envMap: env, envMapIntensity: .8 }));
  juice.rotation.x = -Math.PI / 2; juice.position.y = FLOOR + .0745; fruit.add(juice);

  // --- 目（表の茶色い部分と、下についてくる実）、目をつなぐ細い実、台に落ちる影 ---
  const [dark, pale, bump] = eyeMaps(LITE ? 96 : 128);
  const eyeMat = new THREE.MeshStandardMaterial({ map: dark, bumpMap: LITE ? null : bump, bumpScale: 2.2, roughness: .62, transparent: true, depthWrite: false });
  const eyeMesh = new THREE.InstancedMesh(eyePatch(), eyeMat, MAX_EYES);
  const juicy = pulpMap(), pulp = new THREE.MeshStandardMaterial({ map: juicy, vertexColors: true, roughness: .16, side: THREE.DoubleSide, emissive: '#e0a010', emissiveIntensity: .2 });
  const plugMesh = new THREE.InstancedMesh(plugGeometry(), pulp, MAX_EYES);
  const linkMesh = new THREE.InstancedMesh(stripGeometry(), pulp, MAX_EYES);
  const blobMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobMap(), transparent: true, depthWrite: false }), MAX_EYES);
  const dropMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(.024, 7, 5), new THREE.MeshStandardMaterial({ color: '#ffe05a', roughness: .08 }), 40);
  blobMesh.renderOrder = -1; eyeMesh.renderOrder = 2;
  const bractMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(.04, .17, 5).translate(0, .085, 0), new THREE.MeshStandardMaterial({ color: '#9a7448', roughness: .8 }), MAX_EYES);
  const pieceMesh = new THREE.InstancedMesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ map: juicy, vertexColors: true, roughness: .24, emissive: '#c98a10', emissiveIntensity: .2 }), C.kinds.pluck.eyes);
  const chipMesh = new THREE.InstancedMesh(chipGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, side: THREE.DoubleSide }), 26);
  const moving = [eyeMesh, plugMesh, linkMesh, blobMesh, dropMesh, bractMesh, pieceMesh, chipMesh];
  for (const m of moving) { m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); }
  const white = new THREE.Color(1, 1, 1);
  for (let i = 0; i < MAX_EYES; i++) eyeMesh.setColorAt(i, white);
  const setPale = v => { eyeMat.map = v ? pale : dark; eyeMat.bumpScale = v ? .8 : 2.2; };

  const knife = buildKnife(env); knife.visible = false; scene.add(knife);

  // --- 背景の絵を、奥ほどぼかして作る ---
  const plate = backdrop(renderer, back, camera); scene.add(plate.quad);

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
    plate.bake(Math.round(w * ratio), Math.round(h * ratio), dist);
    renderer.shadowMap.needsUpdate = true;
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
  const half = THREE.DataUtils.toHalfFloat, ONE = half(1);
  function uploadGroove(g) {
    if (g.lo > g.hi) return;
    const data = map.image.data;
    for (let i = g.lo * MW, e = (g.hi + 1) * MW; i < e; i++) { data[i * 2] = g.depth[i] ? half(g.depth[i]) : 0; const s = g.rind[i]; data[i * 2 + 1] = s === 1 ? ONE : s ? half(s) : 0; }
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

  const Y = new V3(0, 1, 0);
  const X = new V3(1, 0, 0);
  /** phi=回った角度、open=渦に開いた割合、tilt=こちらへ倒した角度、up=持ち上げた高さ */
  function render(phi, open = 0, tilt = 0, up = 0) {
    fruit.rotation.y = phi; body.rotation.set(tilt, phi, 0); body.position.y = up; U.uOpen.value = open;
    U.uSun.value.copy(SUN).applyAxisAngle(X, -tilt).applyAxisAngle(Y, -phi);
    for (const m of moving) m.instanceMatrix.needsUpdate = true;
    eyeMesh.instanceColor.needsUpdate = true;
    renderer.render(scene, camera);
  }
  return { THREE, renderer, camera, U, SUN, TABLE, eyeMesh, plugMesh, linkMesh, blobMesh, dropMesh, bractMesh, pieceMesh, chipMesh, crown, base, setFruit, knife, setPale, resize, surface, onPlane, toScreen, uploadGroove, watchSpeed, render,
    get pxPerUnit() { return pxPerUnit; }, get ratio() { return ratio; } };
}

/** まわりの明るさ。濡れた実や刃に映りこむ */
function environment(renderer) {
  const s = new THREE.Scene(), add = (color, k, w, h, pos) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new THREE.Color('#7d8f8e');
  add('#cfe6ff', 3.2, 12, 8, [-3, 7, 5]); add('#fff1d6', 9, 3, 3, [-5, 6, 5]); add('#e9f3f5', 2.6, 3, 8, [6, 2, 4]);
  add('#2f6f6b', .6, 16, 9, [0, 1, -7]); add('#a97a4c', .75, 18, 18, [0, -5, 0]); add('#3a2c22', .5, 12, 6, [0, 0, 9]);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, .04).texture; g.dispose(); return t;
}

function backdrop(renderer, back, camera) {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), geo = new THREE.PlaneGeometry(2, 2);
  const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }';
  const lens = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: vs, uniforms: { t: { value: null }, d: { value: null }, asp: { value: 1 }, near: { value: 1 }, far: { value: 40 }, focus: { value: 9 }, toneMappingExposure: { value: renderer.toneMappingExposure } },
    fragmentShader: `varying vec2 vUv; uniform sampler2D t, d;
      #include <tonemapping_pars_fragment>
      uniform float asp, near, far, focus;
      float coc(vec2 u){ float z = texture2D(d, u).r; z = near * far / (far - z * (far - near)); return clamp((z - focus) / 5.5, 0., 1.) * .017; }
      void main(){ float c = coc(vUv); vec3 s = texture2D(t, vUv).rgb; float w = 1.;
        for (int i = 1; i < ${LITE ? 40 : 72}; i++) { float r = sqrt(float(i) / ${LITE ? 40 : 72}.), a = float(i) * 2.39996; vec2 u = vUv + vec2(cos(a) / asp, sin(a)) * r * max(c, .0005);
          float k = coc(u) >= r * c * .85 ? 1. : .04; s += min(texture2D(t, u).rgb, vec3(3.)) * k; w += k; }
        vec2 q = vUv - .5; gl_FragColor = vec4(s / w * (1. - dot(q, q) * .5), 1.);
        gl_FragColor.rgb = NeutralToneMapping(gl_FragColor.rgb);
        gl_FragColor = sRGBTransferOETF(gl_FragColor);
        gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 200.; // 色の段が見えないように
      }` });
  const show = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: vs, uniforms: { t: { value: null } },
    fragmentShader: `varying vec2 vUv; uniform sampler2D t; void main(){ gl_FragColor = texture2D(t, vUv); }` });
  const quad = new THREE.Mesh(geo, show); quad.frustumCulled = false; quad.renderOrder = -10;
  const pass = new THREE.Scene(), pm = new THREE.Mesh(geo, lens); pm.frustumCulled = false; pass.add(pm);
  let out;
  return { quad, bake(w, h, dist) {
    const type = THREE.HalfFloatType, raw = new THREE.WebGLRenderTarget(w, h, { type, samples: 4, depthTexture: new THREE.DepthTexture(w, h) });
    out?.dispose(); out = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false });
    renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(raw); renderer.render(back, camera);
    Object.assign(lens.uniforms, { t: { value: raw.texture }, d: { value: raw.depthTexture }, asp: { value: w / h }, focus: { value: dist + .3 } });
    renderer.setRenderTarget(out); renderer.render(pass, cam); renderer.setRenderTarget(null);
    raw.depthTexture.dispose(); raw.dispose(); show.uniforms.t.value = out.texture;
  } };
}

// ---------------------------------------------------------------- 実の形
function fruitGeometry() {
  const fine = kind.pluck ? 1.7 : 1, nT = Math.round((LITE ? 180 : 288) * fine), nY = Math.round((LITE ? 80 : 128) * fine);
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
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .4 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform sampler2D uMap, uRind; uniform float uOpen, uDepth, uSkin; attribute float aR, aDr; attribute vec2 aCap;
      varying vec2 vMap, vCap; varying float vR, vDr; varying vec3 vEr, vEt, vEy, vTop;`)
      .replace('#include <begin_vertex>', `
      vec2 muv = vec2(uv.x, clamp(uv.y, .001, .999)); vec4 mp = texture2D(uMap, muv);
      // 皮の段差と、ちぎったくぼみは、となりの点とならして、縁がギザギザにならないようにする
      if (uSkin > 0.) { vec2 st = vec2(${LITE ? '.0042, .0095' : '.0028, .006'}), soft = (texture2D(uMap, muv + vec2(st.x, 0.)).rg + texture2D(uMap, muv - vec2(st.x, 0.)).rg + texture2D(uMap, muv + vec2(0., min(st.y, .999 - muv.y))).rg + texture2D(uMap, muv - vec2(0., min(st.y, muv.y))).rg + mp.rg) / 5.;
      mp.g = soft.g; if (uDepth > .3) mp.r = soft.r; }
      float th = uv.x * 6.2831853, tip = uOpen * 1.5707963, ca = cos(tip), sa = sin(tip), t = aCap.x > .5 ? aCap.y : 1.;
      float disc = ${DISC0.toFixed(3)} * pow(${(DISC1 / DISC0).toFixed(4)}, 1. - uv.y), R = mix(aR, disc, uOpen);
      float up = (mp.g * (.03 + .07 * texture2D(uRind, muv).r) - mp.r) * R / aR; // 皮の厚み − 溝の深さ
      vec3 er = vec3(sin(th), 0., cos(th)), ey = vec3(0., 1., 0.), out3 = er * ca + ey * sa;
      vec3 transformed = er * (R + (aCap.x > .5 ? up * (1. - uOpen) : 0.)) * t + ey * position.y * (1. - uOpen) + (aCap.x > .5 ? ey * uOpen * up : out3 * up);
      vMap = uv; vCap = aCap; vR = aR; vDr = aDr * (1. - uOpen);
      vEr = normalMatrix * out3; vEt = normalMatrix * vec3(cos(th), 0., -sin(th)); vEy = normalMatrix * (ey * ca - er * sa); vTop = normalMatrix * ey;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D uMap, uFlesh, uFiber, uBead; uniform vec3 uSun; uniform vec4 uPath[3]; uniform float uPale, uDim, uReach, uFlow, uDepth, uOpen, uSkin; uniform sampler2D uRind, uCell; uniform vec3 uBend, uFam; uniform vec4 uCount; uniform vec2 uCountAt;
      varying vec2 vMap, vCap; varying float vR, vDr; varying vec3 vEr, vEt, vEy, vTop;
      const float TAU = 6.2831853; const float SPAN = ${(2 * HALF).toFixed(5)};
      float dAt(vec2 m) { return texture2D(uMap, m).r; }
      float bendAt(float y) { return uBend.x * sin(uBend.y * y + uBend.z); }`)
      .replace('#include <color_fragment>', `
      float dep = dAt(vMap), skin = uSkin > 0. ? texture2D(uMap, vec2(vMap.x, min(vMap.y, .998))).g : 0., sk = smoothstep(.45, .6, skin), pith = smoothstep(.12, .4, skin) * (1. - sk); vec4 rn = texture2D(uRind, vMap); float glow = 0., shade = 0., wet, cut = 0.; vec3 flesh; vec4 fl, fb, bead = vec4(.5, .5, 0., 0.);
      const vec3 PALE = vec3(.95, .73, .10), MID = vec3(.94, .60, .010), DEEP = vec3(.88, .43, .001);
      vec2 slope = vec2(0.), strand = vec2(0.), cell = vec2(0.); float wall = 0., pool = 0.;
      if (vCap.x > .5) {
        // 切り口：芯、放射状の繊維、外側の濃い実
        float t = vCap.y, a = vMap.x;
        fb = texture2D(uFiber, vec2(a * 4., t * .34)); fl = texture2D(uFiber, vec2(a * 2., t * .3 + .4));
        flesh = mix(PALE, MID, smoothstep(.25, .9, t) * .7 + fb.b * .35);
        flesh = mix(flesh, DEEP, smoothstep(.55, 1., fb.b) * .35 * smoothstep(.25, .5, t));
        flesh = mix(flesh, vec3(1., .90, .50), smoothstep(.42, .1, fb.b) * .6 * smoothstep(.3, .5, t)); // 白っぽい繊維の束
        flesh = mix(vec3(.96, .82, .42) * (.9 + .15 * fb.b), flesh, smoothstep(.22, .30, t));
        wet = fl.a;
      } else {
        float a = vMap.x * TAU, y = (vMap.y - .5) * SPAN;
        fl = texture2D(uFlesh, vMap); vec4 fc = texture2D(uFiber, vMap * vec2(3., 1.3) + .37), ce = texture2D(uCell, vMap * vec2(10., 4.));
        bead = texture2D(uBead, vMap * vec2(4., 1.7));
        cut = clamp(dep / uDepth, 0., 1.2); wet = fc.a;
        // 溝の傾き。繊維は、壁にそって芯の方へ走る
        vec2 px = vec2(${(1.2 / MW).toFixed(6)}, ${(1.2 / MH).toFixed(6)});
        slope = vec2((dAt(vMap + vec2(px.x, 0.)) - dAt(vMap - vec2(px.x, 0.))) / (2. * px.x * TAU), (dAt(vMap + vec2(0., px.y)) - dAt(vMap - vec2(0., px.y))) / (2. * px.y * SPAN));
        vec2 down = slope / vec2(vR, 1.); float steep = length(down); down /= max(steep, .001);
        wall = smoothstep(.12, .5, steep) * smoothstep(.02, .12, cut); pool = smoothstep(.70, .92, cut) * (1. - smoothstep(.3, .41, uDepth));
        // 3通りの道のうち、この壁に合う向きを選び、道にそった位置で繊維を並べる
        float pick = -1., s = y;
        if (cut > .01) for (int i = 0; i < 3; i++) { vec2 al = normalize(vec2(uFam[i] * vR, 1.)); float k = 1. - abs(dot(al, down)); if (k > pick) { pick = k; strand = al; s = dot(vec2(a * vR, y), al); } }
        fb = texture2D(uFiber, vec2(s * 1.9, dep * 1.5 + s * .13)); vec4 fw = fc;
        cell = (ce.rg - .502) * (1. - wall);
        // 表面：果汁の入った粒と、つぶどうしの境目
        float seam = smoothstep(.55, .05, rn.r);
        flesh = mix(PALE, MID, clamp(ce.b * .8 + fl.a * .6 - .25, 0., 1.));
        flesh = mix(flesh, DEEP, clamp((fc.b - .5) * .5 + (ce.b - .62) * .5, 0., .4));
        flesh = mix(flesh, vec3(.98, .82, .28), ce.a * .22 + seam * .22);
        // 切り口：濃い金色の果肉に、明るい繊維が走る。奥ほど濃く、透き通る
        vec3 meat = mix(mix(PALE, MID, .75), DEEP, clamp(cut * .5 + (fw.b - .5) * .6 + (fb.b - .5) * .45, 0., 1.) * mix(1., .5, uPale));
        meat = mix(meat, vec3(.99, .83, .28), smoothstep(.36, .06, fb.b) * .7 + smoothstep(.3, .05, fw.b) * .2);
        flesh = mix(flesh, meat, smoothstep(.03, .14, cut));
        flesh = mix(flesh, vec3(1., .86, .36), smoothstep(.01, .05, cut) * smoothstep(.13, .06, cut) * .4); // 切り口の縁は、薄く光を通す
        flesh = mix(flesh, vec3(.62, .33, .02), fl.b * (1. - smoothstep(.05, .45, cut)) * mix(.5, .14, uPale));
        // 強い日差しが溝に落とす影
        vec3 er = vec3(sin(a), 0., cos(a)), et = vec3(cos(a), 0., -sin(a));
        float tip = uOpen * 1.5707963, lr = dot(uSun, er) * cos(tip) + uSun.y * sin(tip), lt = dot(uSun, et), ly = uSun.y * cos(tip) - dot(uSun, er) * sin(tip);
        if (uSkin < .5 || skin < .5) for (int i = 1; i <= ${LITE ? 3 : 7}; i++) {
          float s = float(i) * ${LITE ? '.04' : '.019'};
          shade = max(shade, smoothstep(-.004, .03, dep - max(lr, .12) * s - dAt(vMap + vec2(lt / vR / TAU, ly / SPAN) * s)));
        }
        shade *= mix(1., .5, uPale);
        // 光る道
        for (int i = 0; i < 3; i++) {
          vec4 q = uPath[i]; if (q.w <= .001) continue;
          float e = a - q.x - q.z * (y - q.y) - bendAt(y) + bendAt(q.y); e -= TAU * floor(e / TAU + .5);
          float perp = abs(e) * vR / sqrt(1. + q.z * q.z);
          float reach = smoothstep(uReach, uReach - .25, abs(y - q.y));
          glow = max(glow, (smoothstep(.13, .0, perp) * .5 + smoothstep(.034, .012, perp) * .6) * q.w * reach);
        }
        // 渦の道を数える：uCount = (本数, 傾き, 数え終わった本数, 明るさ)
        if (uCount.w > 0.) {
          float e = a - uCountAt.x - uCount.y * (y - uCountAt.y) - bendAt(y) + bendAt(uCountAt.y), g = TAU / uCount.x, i = floor(e / g + .5);
          float w = abs(e - i * g) * vR / sqrt(1. + uCount.y * uCount.y), n = mod(i, uCount.x), on = clamp(uCount.z - n, 0., 1.);
          glow = max(glow, smoothstep(.07, .02, w) * on * uCount.w * (.38 + .8 * smoothstep(1.6, 0., uCount.z - n)));
        }
        float w = y - uFlow; glow += (smoothstep(-1.1, 0., w) * smoothstep(.1, 0., w)) * smoothstep(.02, .1, dep) * .7;
      }
      flesh *= 1. - uDim * (1. - min(1., glow * 1.5));
      flesh *= 1. - bead.a * mix(.05, .42, smoothstep(.35, .75, bead.g)) + bead.b * smoothstep(.52, .2, bead.g) * .3; // 粒の上は暗く、下に光が集まる
      if (vCap.x > .5) { rn = vec4(.5, .5, 0., .5); sk *= smoothstep(.93, .955, vCap.y); pith *= smoothstep(.9, .95, vCap.y); }
      if (skin > 0.) { vec3 hide = mix(vec3(.62, .27, .028), vec3(.17, .21, .03), rn.g) * (.2 + .8 * rn.r) * (.75 + .5 * rn.a); hide = mix(hide, vec3(.28, .16, .07), rn.b * .7);
      flesh = mix(mix(flesh, vec3(.80, .74, .30), pith * .7), hide + glow * .3, sk); wet = mix(wet, 1., sk); cut *= 1. - sk; }
      diffuseColor.rgb *= flesh * mix(vec3(1.), vec3(.86, .60, .20), shade); // 影は茶色くせず、濃い黄金色に`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = clamp(mix(.10, .46, wet) + fb.b * .1 - wall * .12 - pool * .2 + shade * .1 + fl.b * .1 * (1. - vCap.x) + sk * .2, .14, .9);`)
      .replace('#include <normal_fragment_begin>', `
      float faceDirection = 1.; vec3 normal; vec2 fine = (fb.rg - .502) * 1.;
      if (vCap.x > .5) normal = normalize(vTop + vEr * fine.y * .16 + vEt * fine.x * .3);
      else {
        float dt = slope.x, dy = slope.y; vec2 grain = strand * (fb.r - .502) * wall * (1. - pool) * 1.1 + cell * .15; // 繊維のでこぼこ
        vec2 g = (fl.rg - .502) / .8 * (1. - min(1., cut * 1.4)); // 彫った所には、皮をむいた跡は残らない
        if (sk > 0.) { vec2 hs = vec2(texture2D(uRind, vMap + vec2(.003, 0.)).r - texture2D(uRind, vMap - vec2(.003, 0.)).r, texture2D(uRind, vMap + vec2(0., .006)).r - texture2D(uRind, vMap - vec2(0., .006)).r) * .07 / vec2(.006 * TAU, .012 * SPAN);
        g = mix(g, hs, sk); }
        dt *= 1. - pool * .55; dy *= 1. - pool * .55; fine = grain;
        normal = normalize(vEr + vEt * (dt / vR - g.x / vR - grain.x) - vEy * (vDr - dy + g.y + grain.y));
      }
      vec3 nonPerturbedNormal = normal;`)
      .replace('#include <emissivemap_fragment>', `
      // 果肉の中で広がる光（少し透けて見える）
      float thru = smoothstep(-.75, .8, dot(normal, normalize((viewMatrix * vec4(${SUN.toArray().map(v => v.toFixed(4)).join(',')}, 0.)).xyz)));
      totalEmissiveRadiance += (1. - sk * .9) * flesh * vec3(1., .82, .3) * (.05 + .17 * thru + bead.b * .05 + wall * .03 + pool * .04 + shade * .07) + vec3(1., .93, .66) * glow * 1.5;
      // 果汁のつや：横からの明るい入口が、濡れた所だけに細く光る
      vec3 eye = normalize(vViewPosition), n2 = normalize(mix(normal + (vEt * fine.x + vEy * fine.y) * .36, normal * .55 + (vEt * (bead.r - .502) + vEy * (bead.g - .502)) * 1.7, bead.b));
      float dry = smoothstep(.42, .7, wet + fb.b * .16) * (1. - bead.b) * (1. - wall * .8) * (1. - pool), s1 = max(0., dot(n2, normalize(vec3(-.62, .10, .78) + eye))), s2 = max(0., dot(n2, normalize(vec3(.9, .05, .35) + eye)));
      totalEmissiveRadiance += (1. - sk * .93) * vec3(1., .97, .88) * ((pow(s1, 170.) * 1.7 + pow(s1, 26.) * .15) * (1. - dry * .85) + pow(s2, 70.) * .22 * (1. - dry * .7)) * (1. - shade * .55) * (1. - vCap.x * .7)
        // 溝の底にたまった果汁と、濡れた繊維のきらめき
        + (1. - sk) * vec3(1., .96, .82) * (pow(max(0., dot(normal, normalize(vec3(-.2, .55, .7) + eye))), 60.) * (wall * .5 + pool * .8) + pow(max(0., dot(normal, normalize(vec3(.1, -.35, .9) + eye))), 40.) * wall * .22);`);
  };
  return m;
}

/** 目の表：少し盛り上がった薄い膜。模様は textures.js の eyeMaps */
function eyePatch() {
  const pos = [], uv = [], idx = [], seg = 12, R = .128, rows = [[0, .012], [.045, .016], [.085, .011], [R, .003]];
  rows.forEach(([r, h]) => { for (let i = 0; i < seg; i++) { const a = i / seg * TAU; pos.push(Math.cos(a) * r, h, Math.sin(a) * r); uv.push(.5 + Math.cos(a) * r / R / 2, .5 + Math.sin(a) * r / R / 2); } });
  for (let j = 0; j < 3; j++) for (let i = 0; i < seg; i++) { const a = j * seg + i, b = j * seg + (i + 1) % seg; idx.push(a, b, a + seg, b, b + seg, a + seg); }
  return finish(pos, idx, uv);
}
function finish(pos, idx, uv, col) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  if (col) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  if (g.attributes.normal.getY(0) < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]; g.setIndex(idx); g.computeVertexNormals(); }
  return g;
}
const flesh = (deep, k = 1) => [mixf(.93, .90, deep) * k, mixf(.74, .52, deep) * k, mixf(.12, .004, deep) * k];
const mixf = (a, b, t) => a + (b - a) * t;
/** 目の下についてくる、くさび形の実 */
function plugGeometry() {
  const pos = [], uv = [], col = [], idx = [], seg = LITE ? 11 : 16, rows = [[0, .004, .2], [.08, .004, .3], [.1, -.016, .5], [.074, -.075, .8], [0, -.135, 1]];
  rows.forEach(([r, h, d]) => { for (let i = 0; i < seg; i++) { const a = i / seg * TAU, k = 1 + (rnd() - .5) * .06; pos.push(Math.cos(a) * r * k, h, Math.sin(a) * r * k); uv.push(i / seg * .5, h * 1.5 + r); col.push(...flesh(d, .9 + rnd() * .15)); } });
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < seg; i++) { const a = j * seg + i, b = j * seg + (i + 1) % seg; idx.push(a, b, a + seg, b, b + seg, a + seg); }
  return finish(pos, idx, uv, col);
}
/** 目と目をつなぐ、V字に切れた実。上は丸く、下はとがる */
function stripGeometry() {
  const n = LITE ? 4 : 7, ring = [[-.03, 0], [.03, 0], [.078, -.012], [.05, -.06], [0, -.118], [-.05, -.06], [-.078, -.012]].map(([z, y]) => [y + .004, z]), pos = [], uv = [], col = [], idx = [], m = ring.length;
  for (let j = 0; j <= n; j++) ring.forEach(([y, z], i) => {
    const w = (j && j < n ? 1 + (rnd() - .5) * .16 : 1); pos.push(j / n, y * w + .012 * Math.sin(j / n * Math.PI), z * w); uv.push(j / n * .7, i / m * .4); col.push(...flesh(Math.min(1, -y * 8 + .25), .88 + rnd() * .18));
  });
  for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * m + i, b = j * m + (i + 1) % m; idx.push(a, b, a + m, b, b + m, a + m); }
  return finish(pos, idx, uv, col);
}

function buildKnife(env) {
  const g = new THREE.Group(), s = new THREE.Shape();
  s.moveTo(0, 0); s.quadraticCurveTo(.25, .12, .85, .125); s.lineTo(.85, -.045); s.quadraticCurveTo(.3, -.055, 0, 0);
  const steel = new THREE.MeshStandardMaterial({ color: '#f2f5f6', metalness: .82, roughness: .26, envMap: env, envMapIntensity: .7 });
  const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .006, bevelEnabled: true, bevelThickness: .006, bevelSize: .012, bevelSegments: 2, curveSegments: 10 }), steel);
  blade.position.z = -.003;
  const wood = woodMap(128, 1, [122, 70, 38], [52, 26, 14], false); wood.rotation = Math.PI / 2;
  const grip = new THREE.Mesh(new THREE.CapsuleGeometry(.072, .6, 6, 14), new THREE.MeshStandardMaterial({ map: wood, roughness: .45 }));
  grip.rotation.z = Math.PI / 2; grip.position.set(1.2, .04, 0); grip.scale.z = .62; g.add(blade, grip);
  for (const x of [1, 1.2, 1.4]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.017, .017, .096, 10), steel); r.rotation.x = Math.PI / 2; r.position.set(x, .04, 0); g.add(r); }
  g.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(new V3(), new V3(-.5, .3, -.9), new V3(0, 1, 0)));
  g.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), -Math.PI / 2 + .5));
  return g;
}

// ---------------------------------------------------------------- 市場の台（1回だけ描く）
function buildMarket(env, sun) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#12383a'); scene.environment = env; scene.environmentIntensity = .62; scene.add(sun);
  const wallMap = woodMap(LITE ? 512 : 1024, 9, [66, 142, 134], [28, 84, 84]); wallMap.wrapS = THREE.RepeatWrapping; wallMap.repeat.set(1.6, 1);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(26, 14), new THREE.MeshStandardMaterial({ map: wallMap, roughness: .8, color: '#ffffff', emissive: '#1c5a54', emissiveIntensity: .7 }));
  wall.position.set(0, 2.4, -5.5); wall.receiveShadow = true; scene.add(wall);
  // 日よけの影は、壁の上半分に落ちる
  const shadeMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 v; void main(){ float e = .50 - v.x * .16 + abs(sin(v.x * 34.)) * -.018; gl_FragColor = vec4(.004, .03, .035, .62 * smoothstep(e - .01, e + .012, v.y)); }' });
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(26, 14), shadeMat); shade.position.set(0, 2.4, -5.48); scene.add(shade);

  const top = woodMap(LITE ? 512 : 1024, 7, [196, 160, 118], [112, 78, 48]); top.wrapS = top.wrapT = THREE.RepeatWrapping; top.repeat.set(1.9, 1.3);
  const table = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), new THREE.MeshStandardMaterial({ map: top, roughness: .62 }));
  table.rotation.x = -Math.PI / 2; table.position.set(0, TABLE, 2.4); table.receiveShadow = true; scene.add(table);
  const leafy = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), new THREE.MeshBasicMaterial({ map: dappleMap(LITE ? 256 : 512), blending: THREE.MultiplyBlending, premultipliedAlpha: true, transparent: true, depthWrite: false }));
  leafy.rotation.x = -Math.PI / 2; leafy.position.set(0, TABLE + .004, 2.4); scene.add(leafy);

  // 影だけを落とす、手前の実とまな板
  const ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const prof = []; for (let i = 0; i <= 24; i++) { const y = -HALF + i / 24 * 2 * HALF; prof.push(new THREE.Vector2(radiusAt(y), y)); } prof.push(new THREE.Vector2(0, HALF));
  const a = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), ghost), b = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.33, .1, 48), ghost);
  b.position.y = FLOOR + .02; a.castShadow = b.castShadow = true; scene.add(a, b);

  const { body, bract } = wholeFruit(), leaf = new THREE.InstancedMesh(leafGeometry(), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .5, side: THREE.DoubleSide }), 260);
  const up = new V3(1, 1, 1); let li = 0;
  const crown = (at, n, size) => { li = addCrown(leaf, li, at, n, size); };
  [[-1.8, -2.6, .95], [2.0, -3, 1.05]].forEach(([x, z, s], k) => {
    const at = new THREE.Matrix4().compose(new V3(x, FLOOR + HALF * 1.08 * s, z), new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), k * 2), new V3(s, s, s));
    const f = body.clone(); f.applyMatrix4(at); f.castShadow = f.receiveShadow = true; const c = bract.clone(); c.applyMatrix4(at); scene.add(f, c);
    crown(new THREE.Matrix4().compose(new V3(x, FLOOR + HALF * s * 2.1, z), new THREE.Quaternion(), up), 80, 1.05 * s);
  });
  crown(new THREE.Matrix4().compose(new V3(1.5, FLOOR + .22, -.9), new THREE.Quaternion().setFromEuler(new THREE.Euler(.5, .3, -1.25)), up), 70, .74); // 切り落とした葉
  leaf.count = li; leaf.castShadow = leaf.receiveShadow = true; scene.add(leaf);
  return scene;
}

/** 葉の束。leaf の li 番目から n 枚を置く */
function addCrown(leaf, li, base, n, size) {
  const m = new THREE.Matrix4(), o = new THREE.Object3D(), col = new THREE.Color(), dry = new THREE.Color('#8fa066'), max = leaf.instanceMatrix.count;
  for (let i = 0; i < n && li < max; i++) {
    const t = i / n; o.position.set(0, t * .34 * size, 0); o.rotation.set(0, i * 2.4 + rnd() * .2, 0); o.rotateX(1.35 - t * 1.25 + (rnd() - .5) * .16);
    const k = size * (.62 + .75 * Math.sin(Math.PI * (.2 + t * .6))); o.scale.set(size * (1.15 - t * .5), k, k); o.updateMatrix(); m.multiplyMatrices(base, o.matrix);
    leaf.setMatrixAt(li, m); leaf.setColorAt(li++, col.set('#3c5f3a').lerp(dry, rnd() * .6));
  }
  return li;
}
/** 葉のつけ根（dir=1）と底（dir=-1）の、丸い皮 */
function capGeometry(dir, R0) {
  const pos = [], uv = [], col = [], idx = [], nT = 120, nH = 14, step = .01665, pts = Array.from({ length: 34 }, (_, i) => ({ a: (i + 150) * 2.39983, h: i * step * 1.05 - .03 }));
  for (let j = 0; j <= nH; j++) for (let i = 0; i <= nT; i++) {
    const q = j / nH, h = CAP * Math.sin(q * Math.PI / 2), r = R0 * (.16 + .84 * Math.cos(q * Math.PI / 2)), a = i / nT * TAU; let A = 9, B = 9;
    for (const p of pts) { let u = a - p.a; u -= TAU * Math.round(u / TAU); const d = Math.hypot(u * Math.max(.4, r), (q * .52 - p.h) * 1.1); if (d < A) { B = A; A = d; } else if (d < B) B = d; }
    const e = Math.min(1, (B - A) / .11), b = e * (2 - e), k = r - .055 * (1 - b), g = dir > 0 ? .55 : .1, mid = Math.max(0, 1 - A / .09), l = (.22 + .78 * b) * (.85 + rnd() * .2);
    pos.push(Math.sin(a) * k, dir * h, Math.cos(a) * k); uv.push(i / nT, q); col.push(...[mixf(.62, .17, g), mixf(.27, .21, g), .03].map((v, m) => mixf(v * l, [.28, .16, .07][m], mid * .7)));
  }
  for (let j = 0; j < nH; j++) for (let i = 0; i < nT; i++) { const p = j * (nT + 1) + i, q = p + nT + 1; if (dir > 0) idx.push(p, p + 1, q, q, p + 1, q + 1); else idx.push(p, q, p + 1, q, q + 1, p + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** むけて落ちる皮。外は緑と茶、内は黄色 */
function chipGeometry() {
  const pos = [], uv = [], col = [], idx = [], n = 8, m = 4;
  for (const side of [0, 1]) for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
    const a = (i / n - .5) * .74, w = 1 - .12 * Math.abs(j / m - .5) * 2, r = 1 - side * .03; pos.push(Math.sin(a * w) * r, (j / m - .5) * .3, Math.cos(a) * r - 1); uv.push(i / n, j / m);
    const k = .5 + .5 * ((i + j) % 2); col.push(...(side ? [.86, .70, .2] : [.40 * k, .27 * k, .03]));
  }
  for (const side of [0, 1]) for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = side * (m + 1) * (n + 1) + j * (n + 1) + i, q = p + n + 1; if (side) idx.push(p, q, p + 1, q, q + 1, p + 1); else idx.push(p, p + 1, q, q, p + 1, q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** 手でちぎった1つぶ。輪郭は、となりの目との境目そのもの。上は皮、下は実 */
function pieceGeometry() {
  const mid = eyes[eyes.length >> 1], near = eyes.filter(e => e !== mid && Math.abs(e.y - mid.y) < .7).map(e => [mid.y - e.y, wrap(e.theta - mid.theta)]);
  const reach = a => Math.min(...near.map(([x, z]) => { const c = x * Math.cos(a) + z * Math.sin(a); return c > .01 ? (x * x + z * z) / 2 / c : 9; }));
  const pos = [], uv = [], col = [], idx = [], seg = 36, hide = [.50, .25, .03], rows = [[0, .1, [.28, .16, .07]], [.1, .098, hide], [.2, .06, hide], [.245, 0, [.16, .10, .02]], [.238, -.03, [.86, .74, .26]], [.2, -.13, flesh(.4)], [.12, -.3, flesh(.75)], [0, -.36, flesh(1)]];
  rows.forEach(([r, h, c]) => { for (let i = 0; i < seg; i++) { const a = i / seg * TAU, k = r ? mixf(1, reach(a) * .97 / .245, Math.min(1, r * 5)) : 1; pos.push(Math.cos(a) * r * k, h, Math.sin(a) * r * k); uv.push(i / seg, h); const v = .86 + rnd() * .22; col.push(...c.map(q => q * v)); } });
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < seg; i++) { const a = j * seg + i, b = j * seg + (i + 1) % seg; idx.push(a, b, a + seg, b, b + seg, a + seg); }
  return finish(pos, idx, uv, col);
}

/** まだむいていない実：うろこ状のふくらみと、乾いたとげ */
function wholeFruit() {
  const nT = LITE ? 200 : 260, nY = LITE ? 130 : 170, H = HALF * 1.1, prof = y => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(y / H), 2.7)), .5) * (y > 0 ? 1 - .06 * y : 1), n = tileNoise(60, 30), pos = [], uv = [], col = [], idx = [];
  const F = new Float32Array((nT + 1) * (nY + 1)).fill(9), G = F.slice();
  for (const e of eyes) for (let j = 0; j <= nY; j++) {
    const y = -H + j / nY * 2 * H; if (Math.abs(y - e.y) > .42) continue; const r = Math.max(.45, prof(y));
    for (let i = 0; i <= nT; i++) { let a = i / nT * TAU - e.theta; a -= TAU * Math.round(a / TAU); const d = Math.hypot(a * r, y - e.y), k = j * (nT + 1) + i; if (d < F[k]) { G[k] = F[k]; F[k] = d; } else if (d < G[k]) G[k] = d; }
  }
  for (let j = 0; j <= nY; j++) for (let i = 0; i <= nT; i++) {
    const k = j * (nT + 1) + i, y = -H + j / nY * 2 * H, a = i / nT * TAU, edge = Math.min(1, Math.max(0, (G[k] - F[k]) / .11)), b = edge * (2 - edge), v = n(i / nT, j / nY);
    const r = prof(y) * (.93 + .085 * b + (v - .5) * .012); pos.push(Math.sin(a) * r, y, Math.cos(a) * r); uv.push(i / nT, j / nY);
    const green = Math.max(0, Math.min(1, .25 + y / H * .45 + (v - .5) * .5)), c = [mixf(.66, .20, green), mixf(.30, .20, green), mixf(.035, .03, green)], mid = Math.max(0, 1 - F[k] / .09);
    const l = (.22 + .78 * b) * (.8 + v * .4); col.push(...c.map((q, m) => mixf(q * l, [.30, .17, .08][m], mid * .7)));
  }
  for (let j = 0; j < nY; j++) for (let i = 0; i < nT; i++) { const p = j * (nT + 1) + i, q = p + nT + 1; idx.push(p, p + 1, q, q, p + 1, q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const body = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 }));
  const bract = new THREE.InstancedMesh(new THREE.ConeGeometry(.045, .2, 5).translate(0, .1, 0), new THREE.MeshStandardMaterial({ color: '#9a7448', roughness: .8 }), eyes.length), o = new THREE.Object3D();
  eyes.forEach((e, i) => { const r = prof(e.y) * .99; o.position.set(Math.sin(e.theta) * r, e.y - .03, Math.cos(e.theta) * r); o.rotation.set(0, e.theta, 0); o.rotateX(.42); o.scale.set(1, .8 + rnd() * .5, .4); o.updateMatrix(); bract.setMatrixAt(i, o.matrix); });
  return { body, bract };
}
function leafGeometry() {
  const p = [], ix = [], uv = [], n = 8;
  for (let i = 0; i <= n; i++) { const t = i / n, w = .085 * Math.pow(1 - t, .75) * (1 + .3 * Math.sin(t * 3)), z = .42 * t * t; p.push(-w, t, z + w * .5, 0, t, z, w, t, z + w * .5); uv.push(0, t, .5, t, 1, t); }
  for (let i = 0; i < n; i++) for (const k of [0, 1]) { const a = i * 3 + k; ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
