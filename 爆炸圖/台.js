import * as THREE from './lib/three.module.js';
import { GLTFLoader } from './lib/GLTFLoader.js';
import { DRACOLoader } from './lib/DRACOLoader.js';
import { HDRLoader } from './lib/HDRLoader.js';
import { OrbitControls } from './lib/OrbitControls.js';
import { 整理, 排, ss, 部件, 細看, 細位 } from './計算.js';
import { 抓 } from './lib/環境.js';

const $ = i => document.getElementById(i), 問 = new URLSearchParams(location.search), 靜 = 問.has('mute');
const 拿 = async u => { const r = await fetch(u); if (!r.ok) throw new Error(`${u} ${r.status}`); return r.json(); };
const 生 = (標, 屬 = {}, ...子) => { const e = Object.assign(document.createElement(標), 屬); e.append(...子); return e; };
const 話 = (s, 壞) => { $('話').textContent = s; $('話').className = 壞 ? '壞' : ''; };
const [規, D] = await Promise.all([拿('規格.json'), 拿('車.json')]).catch(e => { $('載入').textContent = '資料載不進來，請重新整理'; throw e; });
const 選項 = Object.fromEntries(規.選項.map(o => [o.鍵, o])), 段名 = ['整車', '拆開', '飄著', '裝回', '完成'], 段鍵 = ['整車秒', '拆開秒', '飄著秒', '裝回秒'];

// ── 狀態 ──
let 設, 算, t = +(問.get('t') ?? 0), 播著 = false, 自由 = false, 細 = null, 髒 = true;
const 讀舊 = () => { try { return JSON.parse(localStorage.getItem('爆炸圖')); } catch { return null; } };
const 風格設 = 名 => 整理({ ...規.風格[名].值 }, 規);
function 套(新) {
  設 = 整理(新, 規); 算 = new 排(D, 設, 規); t = Math.min(t, 設.總長); 髒 = true; 聲表 = 算.聲(); 聲針 = 找聲針();
  try { localStorage.setItem('爆炸圖', JSON.stringify(設)); } catch { /* 存不了就算了 */ }
  畫介面(); 換棚(); 對樂();
}
function 改(k, v) {
  const n = { ...設, [k]: v }, 剩 = 規.完成最少秒; if (選項[k].組 === '鏡頭') 回鏡();
  if (k === '總長') { const r = v / 設.總長; for (const s of 段鍵) n[s] = 設[s] * r; n.鏡頭點 = 設.鏡頭點.map(p => ({ ...p, 秒: p.秒 * r })); }      // 整支變長變短，每段照比例
  else if (段鍵.includes(k)) n[k] = Math.min(v, 設.總長 - 剩 - 段鍵.reduce((a, s) => a + (s === k ? 0 : 設[s]), 0));      // 不能擠掉「完成」
  套(n);
}

// ── 3D ──
const 圖 = new THREE.WebGLRenderer({ canvas: $('畫'), antialias: true, powerPreference: 'high-performance' });
圖.toneMapping = THREE.NeutralToneMapping; 圖.shadowMap.enabled = true; 圖.shadowMap.type = THREE.PCFSoftShadowMap; 圖.setClearColor(0, 0);
const 景 = new THREE.Scene(), 眼 = new THREE.PerspectiveCamera(2 * Math.atan(18 * 9 / 16 / 58) * 180 / Math.PI, 16 / 9, 2, 700); 眼.up.set(0, 0, 1);
景.environmentRotation.set(Math.PI / 2, 0, 0);
const 控 = new OrbitControls(眼, $('畫')); 控.minDistance = 8; 控.maxDistance = 200; 控.maxPolarAngle = Math.PI / 2 + .08; 控.enabled = false;
const 燈 = [[12, 14, 26], [-10, -16, 20]].map((p, i) => {
  const l = new THREE.SpotLight(0xffffff, 1, 0, 1.45, 1, 2); l.position.set(...p); l.target.position.set(7, 0, 5); 景.add(l, l.target);
  if (!i) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.camera.near = 4; l.shadow.camera.far = 90; l.shadow.focus = .75; l.shadow.radius = 6; l.shadow.bias = -.002; l.shadow.normalBias = .04; }
  return l;
});
// 地板彎成牆，跟 動畫.py 的 棚() 同樣形狀；倒影＝先從地板下拍一張小張的再貼上來
const 倒圖 = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType }), 倒眼 = 眼.clone(), 地料 = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0 });
const 倒數 = { 圖: { value: 倒圖.texture }, 倒大: { value: new THREE.Vector2(1, 1) }, 倒濃: { value: 0 } };
const 地影值 = { value: 規.質感.地影.map(g => new THREE.Vector4(...g.心, ...g.半)) }, 地影濃 = { value: 規.質感.地影.map(() => 0) }, 地影件 = 規.質感.地影.map(g => D.件.findIndex(p => p.名 === g.件));
地料.onBeforeCompile = s => {
  s.uniforms.uG = 地影值; s.uniforms.uGk = 地影濃; s.uniforms.uR = 倒數.圖; s.uniforms.uS = 倒數.倒大; s.uniforms.uK = 倒數.倒濃;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float a2; varying float vA; varying vec2 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvA = a2; vG = position.xy;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uR; uniform vec2 uS; uniform float uK; varying float vA; varying vec2 vG; uniform vec4 uG[NG]; uniform float uGk[NG];'.replaceAll('NG', 規.質感.地影.length))
    .replace('#include <opaque_fragment>', `outgoingLight = totalDiffuse;      // 地板全霧，不要反光帶
      for (int i = 0; i < ${規.質感.地影.length}; i++) { vec2 g = (vG - uG[i].xy) / uG[i].zw; outgoingLight *= 1. - uGk[i] * exp(-dot(g, g)); }      // 輪胎、車底的接觸暗影
      if (uK > 0.) { vec2 q = gl_FragCoord.xy / uS; vec4 r = vec4(0.); for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) r += min(texture2D(uR, vec2(q.x, 1. - q.y) + vec2(i, j) * vec2(.0016, .0028)), vec4(3.)) / 25.; outgoingLight = mix(outgoingLight, r.rgb / max(r.a, .001), r.a * uK * vA); }
      #include <opaque_fragment>`);
};
const 地 = (() => {
  const N = 96, 圈 = [[0, 0], ...[15, 30, 45, 60, 75, 90].map(r => [r, 0]), ...Array.from({ length: 14 }, (_, i) => .1 + (1.571 - .1) * i / 13).map(a => [90 + 130 * Math.sin(a), 130 - 130 * Math.cos(a)]), [220, 400]], P = [], A = [], I = [];
  for (const [r, z] of 圈) for (let k = 0; k <= N; k++) { const a = 2 * Math.PI * k / N; P.push(7 + r * Math.cos(a), r * Math.sin(a), z); A.push(1 - ss((r - 25) / 60)); }
  for (let j = 0; j < 圈.length - 1; j++) for (let k = 0; k < N; k++) { const q = j * (N + 1) + k, w = q + N + 1; I.push(q, w, w + 1, q, w + 1, q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('a2', new THREE.Float32BufferAttribute(A, 1)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(P.length), 3)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.Mesh(g, 地料); m.receiveShadow = true; 景.add(m); return m;
})();

const 光 = {}, PM = new THREE.PMREMGenerator(圖);
let 棚鍵 = '';
async function 換棚() {
  const B = 規.棚[設.棚], 亮 = 設.亮度; 景.environmentIntensity = B.環境 * 亮; 倒數.倒濃.value = 設.倒影 ? B.倒影 : 0;
  [B.主燈, B.副燈].forEach(([w, ...c], i) => { 燈[i].intensity = w * 亮 / Math.PI; 燈[i].color.setRGB(...c); });
  if (棚鍵 === 設.棚) return; 棚鍵 = 設.棚; 地料.roughness = B.粗;
  const p = 地.geometry.attributes.position, c = 地.geometry.attributes.color; for (let i = 0; i < p.count; i++) { const x = ss(p.getZ(i) / 45); c.setXYZ(i, ...B.地.map((v, k) => v + (B.牆[k] - v) * x)); } c.needsUpdate = true;
  光[設.棚] ??= new HDRLoader().setDataType(THREE.FloatType).loadAsync(`光/${B.hdr}.hdr`).then(x => {
    const d = x.image.data; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) d[i + k] += B.補光[k];
    x.mapping = THREE.EquirectangularReflectionMapping; x.needsUpdate = true; const r = PM.fromEquirectangular(x).texture; x.dispose(); return r;
  });
  const 要 = 設.棚, e = await 光[要]; if (設.棚 === 要) { 景.environment = e; 髒 = true; }
}

// 縫隙暗影＋表面細紋：參數在 規格.json 的「質感」，算法跟 質感.py 一樣。_ao＝點上的暗影（x 整車組好、y 單獨），每件的顏色 r＝拆開程度
const 質 = 規.質感;
function 上質(m) {
  const q = { ...質.材.預設, ...質.材[m.name] };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uN: { value: new THREE.Vector3(...q.密) }, uQ: { value: new THREE.Vector4(q.凸, q.粗動, q.斑, q.粉) }, uZ: { value: new THREE.Vector4(...質.淡, 質.斑密, 質.粉密) }, uA: { value: new THREE.Vector2(質.AO.深, 質.AO.反) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 _ao; varying vec4 vO;').replace('#include <color_vertex>', '').replace('#include <batching_vertex>', 'float bi = getIndirectIndex(gl_DrawID); mat4 batchingMatrix = getBatchingMatrix(bi);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = vec4(position, mix(_ao.x, _ao.y, getBatchingColor(bi).r));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vO; uniform vec3 uN; uniform vec4 uQ, uZ; uniform vec2 uA;      // vO＝零件自己的座標、暗影
      vec4 h4(vec3 p) { vec4 X = fract(vec4(p.x, p.x + 1., p.x, p.x + 1.) * .1031), Y = fract(vec4(p.y, p.y, p.y + 1., p.y + 1.) * .1031); float Z = fract(p.z * .1031); vec4 d = X * (Z + 31.32) + Y * (Y + 31.32) + Z * (X + 31.32); return fract((X + Y + 2. * d) * (Z + d)); }
      vec4 nz(vec3 x) {      // 平滑噪聲（約 -1～1）和它的坡度
        vec3 p = floor(x), w = x - p, u = w * w * (3. - 2. * w), du = 6. * w * (1. - w); vec4 a = h4(p), d = h4(p + vec3(0, 0, 1)) - a, m = a + d * u.z; vec2 k = mix(m.xz, m.yw, u.x), dz = mix(d.xz, d.yw, u.x);
        return 3. * vec4(mix(k.x, k.y, u.y) - .5, du * vec3(mix(m.y - m.x, m.w - m.z, u.y), k.y - k.x, mix(dz.x, dz.y, u.y)));
      }`).replace('#include <color_fragment>', '')
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      vec3 ox = dFdx(vO.xyz), oy = dFdy(vO.xyz); float px = length(abs(ox) + abs(oy)), uM = max(uN.x, max(uN.y, uN.z)), xi = 1. - smoothstep(uZ.x, uZ.y, px * uM); vec4 wen = vec4(0.);      // 細到一格畫面裝不下就淡掉，遠看才不會閃
      if (xi > 0. && uQ.x + uQ.y > 0.) wen = nz(vO.xyz * uN) * xi;
      if (uQ.z + uQ.y > 0.) roughnessFactor = clamp(roughnessFactor + wen.x * uQ.y + (uQ.z > 0. ? nz(vO.xyz * uZ.z).x * uQ.z : 0.), .05, 1.);`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nif (uQ.w > 0.) metalnessFactor = uQ.w * (.5 + (h4(floor(vO.xyz * uZ.w)).x - .5) * (1. - smoothstep(uZ.x, uZ.y, px * uZ.w)));      // 金屬粉')
      .replace('#include <normal_fragment_maps>', `if (xi > 0. && uQ.x > 0.) {      // 跟 three 的 bumpmap 同一套，只是坡度是算出來的
        vec3 g = wen.yzw * uN * uQ.x / uM, sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float de = dot(sx, r1) * faceDirection;
        normal = normalize(abs(de) * normal - sign(de) * (dot(g, ox) * r1 + dot(g, oy) * r2)); }`)
      .replace('#include <clearcoat_normal_fragment_begin>', '#ifdef USE_CLEARCOAT\nvec3 clearcoatNormal = normal;\n#endif')
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
      float an = vO.w * uA.x + 1. - uA.x, fa = pow(an, uA.y); material.diffuseColor *= an; material.diffuseContribution *= an; material.specularColor *= fa; material.specularF90 *= mix(fa, an, metalnessFactor); material.specularColorBlended *= mix(fa, an, metalnessFactor);
      #ifdef USE_CLEARCOAT
        material.clearcoat *= fa;
      #endif`);
  };
}

// 車：同材質的零件合成一個 BatchedMesh，幾百件只要三十幾次繪製
const 批 = [];
async function 載車() {
  const dr = new DRACOLoader().setDecoderPath('lib/'), g = await new GLTFLoader().setDRACOLoader(dr).parseAsync(await (await 抓('車.glb')).arrayBuffer(), ''); dr.dispose();
  const 料 = new Map(); let 面 = 0;
  g.scene.traverse(o => { if (!o.isMesh) return; let q = o; while (q && q.userData.編 === undefined) q = q.parent; const k = o.material.name; if (!料.has(k)) 料.set(k, { m: o.material, 件: [] }); 料.get(k).件.push([q.userData.編, o.geometry]); 面 += o.geometry.index.count / 3; });
  for (const { m, 件 } of 料.values()) {
    m.envMapIntensity = 1; const b = new THREE.BatchedMesh(件.length, 件.reduce((a, [, g]) => a + g.attributes.position.count, 0), 件.reduce((a, [, g]) => a + g.index.count, 0), m);
    b.sortObjects = m.transparent; b.castShadow = !m.transparent; b.receiveShadow = !m.transparent; b.frustumCulled = false;
    b.userData.件 = 件.map(([i, g]) => { for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal' && n !== '_ao') g.deleteAttribute(n); const 例 = b.addInstance(b.addGeometry(g)); g.dispose(); return [例, i]; });
    if (!質.不上.includes(m.name)) { 上質(m); b.setColorAt(0, _c); }
    批.push(b); 景.add(b);
  }
  return 面;
}
const 陣 = D.件.map(() => new THREE.Matrix4()), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _c = new THREE.Color(0, 0, 0);
function 擺(P, Q, U) {
  for (let i = 0; i < 陣.length; i++) 陣[i].compose(_p.fromArray(P, i * 3), _q.set(Q[i * 4 + 1], Q[i * 4 + 2], Q[i * 4 + 3], Q[i * 4]), _s);
  for (const b of 批) for (const [例, i] of b.userData.件) { b.setMatrixAt(例, 陣[i]); if (b._colorsTexture) b.setColorAt(例, _c.setRGB(U[i], 0, 0)); }
  規.質感.地影.forEach((g, k) => { const i = 地影件[k]; 地影濃.value[k] = i < 0 ? 0 : g.濃 * (1 - ss(Math.hypot(...D.件[i].家.map((h, a) => P[i * 3 + a] - h)) / g.遠)); });
}
let 比例 = Math.min(1, devicePixelRatio);
const 字布 = $('字').getContext('2d');
function 量大小() {
  const w = $('台面').clientWidth, h = $('台面').clientHeight; 圖.setPixelRatio(比例); 圖.setSize(w, h, false); 圖.getDrawingBufferSize(倒數.倒大.value);
  眼.aspect = 細 ? w / h : 16 / 9; 眼.updateProjectionMatrix(); 倒圖.setSize(Math.ceil(倒數.倒大.value.x / 4), Math.ceil(倒數.倒大.value.y / 4)); const r = devicePixelRatio; $('字').width = Math.round(w * r); $('字').height = Math.round(h * r); 髒 = true;
}
new ResizeObserver(量大小).observe($('台面'));

function 畫一張() {
  const P = 細 ? 細.P : 算.位(t); 擺(P, 細 ? 細.Q : 算.Q, 細 ? 細.U : 算.U); if (細) { 對焦(); for (const m of 亮罩.children) m.matrixWorldNeedsUpdate = true; }
  if (!細 && !自由) { const c = 算.鏡頭(t); 眼.position.fromArray(c.位); 眼.lookAt(...c.看); 控.target.fromArray(c.看); }
  const 距 = 眼.position.distanceTo(控.target), 高 = Math.max(0, 控.target.z - .4), 低 = 距 > 高 ? Math.acos(-高 / 距) : Math.PI - .05; 控.maxPolarAngle = 細 ? 低 : Math.min(低, Math.PI / 2 + .087);      // 自己轉的時候不要鑽到地板下
  眼.updateMatrixWorld();
  if (設.倒影) {
    倒眼.copy(眼, false); const d = 眼.getWorldDirection(_p); 倒眼.position.z *= -1; 倒眼.lookAt(倒眼.position.x + d.x, 倒眼.position.y + d.y, 倒眼.position.z - d.z); 倒眼.updateMatrixWorld();
    地.visible = false; const 影 = 圖.shadowMap.autoUpdate; 圖.setRenderTarget(倒圖); 圖.clear(); 圖.render(景, 倒眼); 圖.setRenderTarget(null); 圖.shadowMap.autoUpdate = false; 地.visible = true; 圖.render(景, 眼); 圖.shadowMap.autoUpdate = 影;
  } else 圖.render(景, 眼);
  // 名稱（位置和 動畫.py／疊字.py 同一套）
  const W = $('字').width, k = W / 1920; 字布.clearRect(0, 0, W, $('字').height);
  for (const q of 細 ? 細名() : 自由 ? [] : 算.標示(t, P)) {
    const 淺 = 規.棚[設.棚].字 === '淺', X = q.x * k, Y = q.y * k, x = (q.字x + q.邊 * 10) * k, y = q.字y * k; 字布.globalAlpha = q.透; 字布.lineJoin = 'round';
    字布.font = `500 ${Math.max(13 * devicePixelRatio, (q.字級 ?? 30) * k)}px "Noto Sans TC", "Microsoft JhengHei", sans-serif`; 字布.textBaseline = 'middle'; 字布.textAlign = q.邊 > 0 ? 'left' : 'right';
    for (const 邊 of [6 * k, 0]) {      // 先畫一圈反色的邊，壓在黑色零件上也看得清楚
      字布.strokeStyle = 字布.fillStyle = 淺 === !邊 ? '#fff' : '#181c22'; 字布.lineWidth = Math.max(1, 1.6 * k) + 邊 * .7; 字布.beginPath(); 字布.moveTo(X, Y); 字布.lineTo(q.字x * k, y); 字布.stroke();
      字布.beginPath(); 字布.arc(X, Y, Math.max(2.5, 5 * k) + 邊 * .35, 0, 7); 字布.fill(); if (邊) { 字布.lineWidth = 邊; 字布.strokeText(q.名, x, y); } else 字布.fillText(q.名, x, y);
    }
  }
  字布.globalAlpha = 1;
}

// ── 播放 ──
let 前 = 0, 幀 = [], 降過 = 0;
function 跑(現) {
  requestAnimationFrame(跑); const 差 = Math.min(.25, (現 - 前) / 1000); 前 = 現;
  if (播著) {
    const 舊 = t; t += 差; 髒 = true; 放聲(舊, t);
    if (t >= 設.總長) { t = 設.總長; 停(); }
    幀.push(差); if (幀.length > 60) 幀.shift();
    const f = 幀.length / 幀.reduce((a, b) => a + b, 0); if (問.has('fps')) { $('格率').hidden = false; $('格率').textContent = `${f.toFixed(0)} 張/秒 × ${比例}`; }
    if (幀.length === 60 && f < 26 && 比例 > .6 && 現 - 降過 > 3000 && !問.has('fps')) { 比例 = Math.max(.6, 比例 - .2); 降過 = 現; 幀 = []; 量大小(); }      // 跑不動就把預覽畫糊一點，不影響正式算圖
  }
  if (細 && 控.autoRotate) 控.update(差);
  if (髒 && 批.length) { 髒 = false; 畫一張(); 畫時間(); }
}
function 播() { if (t >= 設.總長 - .05) t = 0; 播著 = true; 幀 = []; 聲針 = 找聲針(); 停試聽(); $('播').textContent = '暫停'; 對樂(true); }
function 停() { 播著 = false; $('播').textContent = '播放'; 停試聽(); 樂.pause(); }
function 跳(x) { t = Math.min(設.總長, Math.max(0, x)); 髒 = true; 聲針 = 找聲針(); 對樂(true); }
$('播').onclick = () => 播著 ? 停() : 播(); $('重頭').onclick = () => 跳(0);
addEventListener('keydown', e => { if (e.code === 'Space' && !細 && !e.target.closest('input,button,select,summary')) { e.preventDefault(); $('播').click(); } });

// ── 聲音：預設關，按了才有；?mute=1 測試用，永遠不出聲 ──
const 樂 = new Audio(), 樂檔 = {}, 樂量 = {};
let 開聲 = false, 現樂 = '', 試 = null, 音 = null, 總 = null, 片 = {}, 聲表 = [], 聲針 = 0;
const 找聲針 = () => { const i = 聲表.findIndex(e => e.秒 >= t); return i < 0 ? 聲表.length : i; };
const 載樂 = id => 樂檔[id] ??= 抓('樂/' + id).then(b => URL.createObjectURL(b)).catch(e => { delete 樂檔[id]; throw e; });
const 音量 = id => Math.min(1, 設.樂量 * (樂量[id] ?? 1));
async function 對樂(跳了) {
  if (試) return; const 起 = 算.樂起點(), id = 設.配樂;
  if (靜 || !開聲 || !播著 || 起 === null || t + 起 < 0) { 樂.pause(); return; }
  if (現樂 !== id) { try { const u = await 載樂(id); if (設.配樂 !== id || 現樂 === id) return; 樂.src = u; 現樂 = id; 跳了 = true; } catch { return 話('這首音樂讀不到', 1); } }
  if (!播著 || !開聲) return;
  const 該 = t + 算.樂起點(); 樂.volume = 音量(id); if (跳了 || Math.abs(樂.currentTime - 該) > .2) 樂.currentTime = 該; if (樂.paused && 該 < (樂.duration || 1e9)) 樂.play().catch(() => {});
}
setInterval(() => 播著 && 對樂(), 500);
async function 載片(風) { 片[風] ??= Promise.all(['鎖', '小', '中', '大'].flatMap(k => Array.from({ length: 規.音效版數 }, (_, v) => k + (v + 1))).map(async k => [k, await 音.decodeAudioData(await (await fetch(`聲/${風}_${k}.wav`)).arrayBuffer())])).then(Object.fromEntries); return 片[風]; }
function 響(b, 量, 止 = 9) { const s = 音.createBufferSource(), g = 音.createGain(); s.buffer = b; g.gain.value = 量; g.gain.setTargetAtTime(0, 音.currentTime + 止, .03); s.connect(g).connect(總); s.start(); }
function 放聲(從, 到) {
  const 大 = 規.音效大小[設.音效]; while (聲針 < 聲表.length && 聲表[聲針].秒 < 到) { const e = 聲表[聲針++]; if (e.秒 >= 從 && 大 && 開聲 && !靜 && 音) 載片(設.音效風格).then(p => 響(p[e.級 + e.版], 大 * e.量, e.止)); }
}
const 開音 = () => { if (靜) return; if (!音) { 音 = new AudioContext(); 總 = 音.createDynamicsCompressor(); 總.threshold.value = -6; 總.ratio.value = 12; 總.attack.value = .002; const 尾 = 音.createGain(); 尾.gain.value = .6; 總.connect(尾).connect(音.destination); } 音.resume(); };      // 總＝幾聲疊在一起也不爆音；壓縮器會自己補大聲，所以後面再降到 .6
$('聲').onclick = () => { 開聲 = !開聲; $('聲').textContent = `聲音：${開聲 ? '開' : '關'}`; $('聲').setAttribute('aria-pressed', 開聲); $('聲').classList.toggle('選中', 開聲); if (開聲) { 開音(); if (音) 載片(設.音效風格); } 對樂(true); };
function 停試聽() { if (!試) return; clearTimeout(試.鐘); 試 = null; 樂.pause(); document.querySelectorAll('.試').forEach(b => b.textContent = '試聽'); }
async function 試聽(id, 鈕) {
  const 同 = 試?.id === id; 停試聽(); if (同) return; 停(); 試 = { id }; 鈕.textContent = '停';
  try { const u = await 載樂(id); if (試?.id !== id) return; if (現樂 !== id) { 樂.src = u; 現樂 = id; } } catch { 停試聽(); return 話('這首音樂讀不到', 1); }
  const 高 = 規.配樂[id].高點.find(h => h > 30) ?? 規.配樂[id].高點.at(-1); 樂.currentTime = Math.max(0, 高 - 8); 樂.volume = 音量(id) || .5; if (!靜) 樂.play().catch(() => {}); 試.鐘 = setTimeout(停試聽, 18000);      // 高點前 8 秒聽到高點後 10 秒
}
async function 試音效() { if (靜) return; 開音(); const p = await 載片(設.音效風格), 大 = 規.音效大小[設.音效] || .5; ['小', '鎖', '中', '大'].forEach((k, i) => setTimeout(() => 響(p[k + 1], 大 * (.5 + .25 * i)), i * 1100)); }

// ── 自己轉視角 ──
控.enabled = true; 控.addEventListener('start', () => { if (!自由 && !細) { 自由 = true; $('自由').hidden = false; } }); 控.addEventListener('change', () => { if (自由 || 細) 髒 = true; });
const 回鏡 = () => { 自由 = false; $('自由').hidden = true; 髒 = true; };
$('回鏡').onclick = 回鏡;
$('記').onclick = () => {
  const d = 眼.position.clone().sub(控.target), 距 = d.length(); d.divideScalar(距); const r = (x, n = 10) => Math.round(x * n) / n;
  const 點 = { 秒: r(t), 看: 控.target.toArray().map(v => r(v * 100)), 方位: r(Math.atan2(d.x, -d.y) * 180 / Math.PI), 仰角: r(Math.asin(d.z) * 180 / Math.PI), 距離: r(距) };
  if (設.鏡頭點.length >= 12 && !設.鏡頭點.some(p => Math.abs(p.秒 - 點.秒) < .5)) return 話('最多記 12 個角度，先拿掉一個', 1);
  回鏡(); 套({ ...設, 鏡頭點: [...設.鏡頭點, 點] }); 話(`記好了：第 ${點.秒} 秒用這個角度`);
};

// ── 看大部件：純觀看，不寫進設定，也不影響正式算圖 ──
const 亮罩 = new THREE.Group(), 亮料 = new THREE.MeshBasicMaterial({ color: 0x3fa0ff, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); 景.add(亮罩);
function 細算() {      // 照「拆開多少」擺好，算出整組的中心和大小
  const 盒 = new THREE.Box3(), 角 = new THREE.Vector3(); 細.件.forEach((e, j) => { const p = 細位(e, 細.開); 細.P.set(p, 細.號[j] * 3); 細.U[細.號[j]] = .5 + .5 * ss(細.開 * 1.5 - e.先 * .5); /* 別的部件看不到，暗影先減半 */ _p.fromArray(p); 角.fromArray(D.件[細.號[j]].尺).multiplyScalar(.5); 盒.expandByPoint(角.clone().add(_p)).expandByPoint(_p.sub(角)); });
  盒.getCenter(細.心); 細.半 = 盒.getSize(角).length() / 2; 圖.shadowMap.needsUpdate = true;
}
function 對焦() {      // 主燈的影子只照這個部件才夠細
  const l = 燈[0], d = l.position.distanceTo(細.心); l.target.position.copy(細.心); l.shadow.focus = Math.min(.75, Math.atan(細.半 / d) * 1.15 / l.angle);
}
function 剛好(d) {      // 從 d 這個方向看，退多遠才剛好整組都在畫面裡
  const 縱 = Math.tan(眼.fov / 2 * Math.PI / 180), 右 = new THREE.Vector3(0, 0, 1).cross(d).normalize(), 上 = d.clone().cross(右); let 距 = 0;
  for (const i of 細.號) { _p.fromArray(細.P, i * 3).sub(細.心); const r = D.件[i].半; 距 = Math.max(距, _p.dot(d) + Math.max((Math.abs(_p.dot(上)) + r) / 縱, (Math.abs(_p.dot(右)) + r) / 縱 / 眼.aspect)); }
  return 距 * 1.04;
}
function 歸位() { const d = new THREE.Vector3(.62, -.74, .27).normalize(); 控.maxPolarAngle = Math.PI - .05; 控.target.copy(細.心); 眼.position.copy(細.心).addScaledVector(d, 剛好(d)); 控.update(); 髒 = true; }
function 看部件(名) {
  if (!批.length || (細?.名 ?? '') === 名) return; 停(); 回鏡(); 選(null); const 號 = 名 ? 部件(D, 規, 名) : [], 有 = new Set(號), 燈0 = 燈[0];
  for (const b of 批) for (const [例, i] of b.userData.件) b.setVisibleAt(例, !名 || 有.has(i));
  if (名) { 細 = { 名, 號, 件: 細看(號.map(i => D.件[i])).件, 開: 0, 心: new THREE.Vector3(), 半: 1, P: new Float64Array(D.件.length * 3), U: new Float64Array(D.件.length), Q: Float64Array.from({ length: D.件.length * 4 }, (_, i) => +(i % 4 === 0)) }; 細算(); }
  else { 細 = null; 燈0.target.position.set(7, 0, 5); 燈0.shadow.focus = .75;  }
  控.autoRotate = 名 && $('慢轉').checked; 控.minDistance = 名 ? .6 : 8; 眼.near = 名 ? .15 : 2; 比例 = Math.min(名 ? 2 : 1, devicePixelRatio);
  圖.shadowMap.autoUpdate = !名;      // 細看時只有拉桿會動零件，轉鏡頭不用重算影子
  燈0.shadow.radius = 名 ? 3 : 6; 燈0.shadow.mapSize.setScalar(名 ? 2048 : 1024); 燈0.shadow.map?.dispose(); 燈0.shadow.map = null;
  document.querySelector('main').classList.toggle('細', !!名); $('細看').hidden = !名; $('開').value = 0; $('開值').textContent = '0%'; 部件鈕(); 量大小(); if (名) 歸位();
}
const 部件鈕 = () => { for (const b of $('部件').children) { const 中 = b.dataset.名 === (細?.名 ?? ''); b.classList.toggle('選中', 中); b.setAttribute('aria-pressed', 中); } };
for (const 名 of ['', ...Object.keys(規.部件)]) { const b = 生('button', { textContent: 名 || '整台車', onclick: () => 看部件(名) }); b.dataset.名 = 名; $('部件').append(b); } 部件鈕();
$('細說').textContent = matchMedia('(pointer: coarse)').matches ? '一指轉，兩指拉近和平移，點零件看名字。' : '左鍵拖曳＝轉，滾輪＝拉近，右鍵拖曳＝平移，點零件看名字。';
$('開').oninput = () => {      // 散開時鏡頭跟著退，你自己拉近的比例留著
  const 向 = 眼.position.clone().sub(控.target), 距 = 向.length(); 向.normalize(); const 舊心 = 細.心.clone(), 舊合 = 剛好(向); 細.開 = $('開').value / 100; $('開值').textContent = $('開').value + '%'; 細算();
  控.target.add(細.心).sub(舊心); 眼.position.copy(控.target).addScaledVector(向, 距 * 剛好(向) / 舊合); 控.update(); 髒 = true;
};
$('慢轉').onchange = () => 控.autoRotate = $('慢轉').checked; $('歸位').onclick = 歸位; 控.autoRotateSpeed = 1.5;
function 選(i) {      // 選到的零件疊一層藍光
  亮罩.clear(); if (細) 細.選 = i; $('點到').textContent = i === null ? '' : D.件[i].名.replaceAll('_', ' '); 髒 = true; if (i === null) return;
  for (const b of 批) for (const [例, j] of b.userData.件) if (j === i) {
    const r = b.getGeometryRangeAt(b.getGeometryIdAt(例)), g = new THREE.BufferGeometry(); g.setAttribute('position', b.geometry.attributes.position); g.setIndex(b.geometry.index); g.setDrawRange(r.start, r.count);
    const m = new THREE.Mesh(g, 亮料); m.matrixAutoUpdate = false; m.matrix = 陣[i]; m.matrixWorldNeedsUpdate = true; m.frustumCulled = false; m.renderOrder = 5; 亮罩.add(m);
  }
}
function 細名() {
  if (細.選 == null) return []; const w = $('台面').clientWidth, 寬 = 1920, 高 = 寬 / 眼.aspect, 字級 = Math.max(30, 17 * 寬 / w); _p.fromArray(細.P, 細.選 * 3).project(眼); if (_p.z > 1) return [];
  const x = (_p.x + 1) / 2 * 寬, y = (1 - _p.y) / 2 * 高, 邊 = x > 寬 / 2 ? -1 : 1, 名 = D.件[細.選].名.replaceAll('_', ' '), 夾 = (v, a, b) => Math.min(b, Math.max(a, v)), 邊界 = 20 + 名.length * 字級;
  return [{ 名, 透: 1, x, y, 字x: 邊 > 0 ? 夾(x + 5 * 字級, 20, 寬 - 邊界) : 夾(x - 5 * 字級, 邊界, 寬 - 20), 字y: 夾(y - 3 * 字級, 字級, 高 - 字級), 邊, 字級 }];
}
let 按下 = null; $('畫').addEventListener('pointerdown', e => 按下 = e.isPrimary ? [e.clientX, e.clientY] : null);
$('畫').addEventListener('pointerup', e => {
  if (!細 || !按下 || e.button || Math.hypot(e.clientX - 按下[0], e.clientY - 按下[1]) > 6) return;
  const r = $('畫').getBoundingClientRect(), 線 = new THREE.Raycaster(); 線.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), 眼);
  const 中 = 線.intersectObjects(批, false)[0]; 選(中 ? 中.object.userData.件.find(([例]) => 例 === 中.batchId)[1] : null);
});

$('整開').oninput = () => { 停(); 跳(算.T[1] + (算.T[2] - 算.T[1]) * $('整開').value / 100); };      // 整台車的拆開多少＝影片「拆開」那一段的進度

// ── 時間軸 ──
function 畫時間() {
  $('鐘').textContent = `${t.toFixed(1)} ／ ${設.總長} 秒`; $('針').style.left = t / 設.總長 * 100 + '%'; let k = 0; while (k < 4 && t >= 算.T[k + 1]) k++; $('段名').textContent = 段名[k];
  const T = 算.T, 開 = Math.round(100 * (t < T[2] ? Math.max(0, (t - T[1]) / (T[2] - T[1])) : t > T[3] ? Math.max(0, 1 - (t - T[3]) / (T[4] - T[3])) : 1)); $('整開值').textContent = 開 + '%'; if (document.activeElement !== $('整開') || 播著) $('整開').value = 開;
}
const 界鈕 = [1, 2, 3, 4].map(k => {
  const b = 生('button', { className: '界', title: '拖曳改長短' }); b.setAttribute('role', 'slider'); b.setAttribute('aria-label', `${段名[k - 1]}和${段名[k]}的交界`);
  b.onpointerdown = e => { e.stopPropagation(); b.setPointerCapture(e.pointerId); b.onpointermove = m => 移界(k, 秒在(m)); b.onpointerup = b.onpointercancel = () => b.onpointermove = null; };
  b.onkeydown = e => { const 步 = { ArrowLeft: -.5, ArrowRight: .5 }[e.key]; if (步) { e.preventDefault(); 移界(k, 算.T[k] + 步); } }; $('軸').append(b); return b;
});
const 秒在 = e => { const r = $('軸').getBoundingClientRect(); return (e.clientX - r.left) / r.width * 設.總長; };
function 移界(k, s) {      // 只動相鄰兩段
  const 左 = 選項[段鍵[k - 1]], 右 = 選項[段鍵[k]], T = 算.T; s = Math.round(s * 10) / 10;
  s = Math.max(T[k - 1] + 左.小, Math.min(T[k - 1] + 左.大, s)); s = Math.min(T[k + 1] - (右?.小 ?? 規.完成最少秒), s); if (右) s = Math.max(T[k + 1] - 右.大, s);
  if (s < T[k - 1] + 左.小 - 1e-6) return; 套({ ...設, [左.鍵]: s - T[k - 1], ...(右 && { [右.鍵]: T[k + 1] - s }) });
}
$('軸').onpointerdown = e => { $('軸').setPointerCapture(e.pointerId); 跳(秒在(e)); $('軸').onpointermove = m => 跳(秒在(m)); $('軸').onpointerup = $('軸').onpointercancel = () => $('軸').onpointermove = null; };

// ── 右邊選項（照 規格.json 生出來） ──
const 更新 = [], 同 = (a, b) => JSON.stringify(a) === JSON.stringify(b), 顯 = (o, v) => `${+(+v).toFixed(o.步 < .1 ? 2 : 1)} ${o.單位 ?? ''}`;
for (const [名, f] of Object.entries(規.風格)) { const b = 生('button', { onclick: () => { 回鏡(); 套({ ...規.風格[名].值 }); if (!播著) 跳(0); 話(`換成「${名}」，下面還可以細調`); } }, 生('b', { textContent: 名 }), 生('small', { textContent: f.說 })); $('風格').append(b); 更新.push(() => b.classList.toggle('選中', 同(設, 風格設(名)))); }
const 組 = {};
for (const o of 規.選項) {
  if (!組[o.組]) { 組[o.組] = 生('details', { open: ['速度', '鏡頭'].includes(o.組) }, 生('summary', { textContent: o.組 })); $('組們').append(組[o.組]); }
  const 頭 = 生('header'), 盒 = 生('div', { className: '項' }, 頭), 還 = 生('button', { className: '預', textContent: '回到預設', onclick: () => 改(o.鍵, o.預設) }); 還.setAttribute('aria-label', `${o.名} 回到預設`); 組[o.組].append(盒);
  const id = 'i' + 規.選項.indexOf(o); 更新.push(() => 還.hidden = typeof o.預設 === 'number' ? Math.abs(設[o.鍵] - o.預設) < .01 : 同(設[o.鍵], o.預設));
  if (o.型 === '數') {
    const 值 = 生('output'), r = 生('input', { type: 'range', id, min: o.小, max: o.大, step: o.步, oninput: () => 改(o.鍵, +r.value) }); 頭.append(生('label', { htmlFor: id, textContent: o.名 }), 還, 值); 盒.append(r); if (o.說) 盒.append(生('small', { textContent: o.說 }));
    更新.push(() => { r.value = 設[o.鍵]; 值.textContent = 顯(o, 設[o.鍵]); });
  } else if (o.型 === '開') { const c = 生('input', { type: 'checkbox', id, onchange: () => 改(o.鍵, c.checked) }); 頭.append(c, 生('label', { htmlFor: id, textContent: o.名 }), 還); 更新.push(() => c.checked = 設[o.鍵]); }
  else if (o.型 === '選') { 頭.append(生('span', { textContent: o.名 }), 還); const 塊 = 生('div', { className: '塊' }); 塊.setAttribute('role', 'group'); 塊.setAttribute('aria-label', o.名); 盒.append(塊); for (const v of o.選) { const b = 生('button', { textContent: v, onclick: () => 改(o.鍵, v) }); 塊.append(b); 更新.push(() => { b.classList.toggle('選中', 設[o.鍵] === v); b.setAttribute('aria-pressed', 設[o.鍵] === v); }); } }
  else if (o.型 === '多') { 頭.append(生('span', { textContent: o.名 }), 還); for (const v of o.預設) { const c = 生('input', { type: 'checkbox', onchange: () => 改(o.鍵, o.預設.filter(x => x === v ? c.checked : 設[o.鍵].includes(x))) }), 註 = 生('em'); 盒.append(生('label', { className: '勾' }, c, v, 註)); 更新.push(() => { c.checked = 設[o.鍵].includes(v); 註.textContent = 算.缺.includes(v) ? '等零件' : 算.沒拍到.includes(v) ? '這個鏡頭拍不到' : ''; }); } }
  else if (o.型 === '曲') {
    頭.append(生('span', { textContent: o.名 }), 還); let 類 = ''; const 行 = (id, 名) => { const r = 生('input', { type: 'radio', name: '曲', onchange: () => 改(o.鍵, id) }); 更新.push(() => r.checked = 設[o.鍵] === id); return 生('div', { className: '曲' }, 生('label', {}, r, 名)); };
    盒.append(行('無', '不要配樂')); for (const [id, m] of Object.entries(規.配樂)) { if (m.類 !== 類) 盒.append(生('h3', { textContent: 類 = m.類 })); const l = 行(id, m.名), b = 生('button', { className: '試', textContent: '試聽', onclick: () => 試聽(id, b) }); b.setAttribute('aria-label', `試聽 ${m.名}`); l.append(b); 盒.append(l); }
  }
}
{      // 散開多少放在時間軸下面；一拉就到零件全部飄著的地方，看得到效果
  const r = $('i' + 規.選項.findIndex(o => o.鍵 === '散開')); $('散處').append(r.closest('.項'));
  r.addEventListener('input', () => { if (!播著 && (t < 算.T[2] || t > 算.T[3])) 跳((算.T[2] + 算.T[3]) / 2); });
}
const 註 = (g, f) => { const p = 生('p', { className: '註' }); 組[g].append(p); 更新.push(() => { const [s, 警] = f(); p.textContent = s; p.hidden = !s; p.classList.toggle('警', !!警); }); };
註('速度', () => [`最後看完成的車：${+(設.總長 - 算.T[4]).toFixed(1)} 秒`]);
註('配樂', () => { const a = 算.樂起點(); return a !== null && a < -1.5 ? [`這首的高點比較早，音樂會晚 ${(-a).toFixed(0)} 秒才進來`, 1] : ['']; });
註('配樂', () => { const m = 規.配樂[設.配樂]; return m?.要標 ? [`用這首要在影片說明寫：${m.要標}`, 1] : ['']; });
組.裝回去的音效.append(生('button', { textContent: '試聽這種聲音', onclick: 試音效, style: 'margin-bottom:14px' }));
組.配樂.remove();
const 點單 = 生('div', { className: '項' }); 組.鏡頭.append(點單);
更新.push(() => {
  點單.replaceChildren(生('small', { textContent: '也可以直接用滑鼠在畫面上轉，再按「把這個角度記在這一秒」。' })); $('點').replaceChildren();
  設.鏡頭點.forEach((p, i) => { 點單.append(生('div', { className: '曲' }, 生('label', { textContent: `第 ${+p.秒.toFixed(1)} 秒的角度` }), 生('button', { textContent: '去看', onclick: () => { 回鏡(); 跳(p.秒); } }), 生('button', { textContent: '拿掉', onclick: () => 套({ ...設, 鏡頭點: 設.鏡頭點.filter((_, j) => j !== i) }) }))); const d = 生('span', { className: '記點' }); d.style.left = p.秒 / 設.總長 * 100 + '%'; $('點').append(d); });
});
function 畫介面() {
  for (const f of 更新) f();
  const T = 算.T; $('段').replaceChildren(...段名.map((n, k) => { const s = 生('span', {}, n, 生('small', { textContent: `${+(T[k + 1] - T[k]).toFixed(1)} 秒` })); s.style.width = (T[k + 1] - T[k]) / 設.總長 * 100 + '%'; return s; }));
  界鈕.forEach((b, i) => { b.style.left = T[i + 1] / 設.總長 * 100 + '%'; b.setAttribute('aria-valuenow', T[i + 1].toFixed(1)); b.setAttribute('aria-valuemin', 0); b.setAttribute('aria-valuemax', 設.總長); }); 畫時間();
}

$('全預').onclick = () => { 回鏡(); 套({}); 跳(0); 話('全部回到預設了'); };

套(讀舊() ?? {}); 量大小(); requestAnimationFrame(跑);
try { const 面 = await 載車(); await 換棚(); await 光[設.棚]; $('載入').hidden = true; 髒 = true; window.台 = { get 設() { return 設; }, get 算() { return 算; }, get t() { return t; }, 眼, 圖, 面, 批, 套, 跳, 播, 停, 樂, 畫一張, 看部件, 批選: 選, 控, get 細() { return 細; }, get 音() { return 音; }, get 比例() { return 比例; } }; }
catch (e) { console.error(e); $('載入').textContent = '車子載不進來，請重新整理'; }
