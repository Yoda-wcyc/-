import * as THREE from './lib/three.module.js';
import { GLTFLoader } from './lib/GLTFLoader.js';
import { DRACOLoader } from './lib/DRACOLoader.js';
import { HDRLoader } from './lib/HDRLoader.js';
import { OrbitControls } from './lib/OrbitControls.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';
import { 整理, 排, ss, 部件, 細看, 細位 } from './計算.js';

const $ = i => document.getElementById(i), 問 = new URLSearchParams(location.search), 靜 = matchMedia('(prefers-reduced-motion: reduce)');
const 進 = (p, 話 = '載入中') => { $('進度').firstElementChild.style.scale = `${p} 1`; $('進度').setAttribute('aria-valuenow', Math.round(p * 100)); $('載話').textContent = 話; };
const 壞 = e => { $('載入').classList.remove('完'); 進(0, e?.message?.includes('WebGL') ? '這個瀏覽器不支援立體畫面，請換 Chrome 或 Safari' : '載不進來，請重新整理'); throw e; };
const 收檔 = async (u, 估, 報) => { const r = await 拿(u), 全 = +r.headers.get('Content-Length') || 估, 讀 = r.body.getReader(), 塊 = []; let 有 = 0; for (;;) { const { done, value } = await 讀.read(); if (done) break; 塊.push(value); 有 += value.length; 報(Math.min(1, 有 / 全)); } return new Blob(塊).arrayBuffer(); };
const 拿 = async u => { const r = await fetch(u); if (!r.ok) throw new Error(`${u} ${r.status}`); return r; };

// ── 可以調的東西 ──
// 顏色：主＝白漆的位置，彩＝車側三條彩繪（原本是藍、深藍、紅）。數字是線性色；粉＝金屬粉多寡
const 銀飾 = [[.40, .41, .43], [.03, .032, .036], [.40, .41, .43]];      // 換色時三色飾條一起換成銀、深灰
const 重機色 = {
  原色: { 圓: '#f1f2f4', 主: [.54, .55, .56], 粉: 0, 彩: [[.008, .13, .56], [.008, .012, .13], [.52, .008, .012]] },      // 白漆不加金屬粉，加了會變霧
  赤紅: { 圓: '#b01016', 主: [.36, .004, .007], 粉: .38, 彩: 銀飾 },
  深藍: { 圓: '#0f2f7a', 主: [.003, .022, .15], 粉: .5, 彩: 銀飾 },
  墨綠: { 圓: '#0f4430', 主: [.004, .05, .025], 粉: .5, 彩: 銀飾 },
  亮橘: { 圓: '#e4560a', 主: [.70, .095, .004], 粉: .3, 彩: 銀飾 },
  槍灰: { 圓: '#5d636b', 主: [.085, .094, .107], 粉: .65, 彩: 銀飾 },
  曜黑: { 圓: '#17181b', 主: [.006, .006, .008], 粉: .3, 彩: 銀飾 },
};
// 轎車只有一種車身漆；粉＝金屬粉
const 轎車色 = {
  原色: { 圓: '#0c0d11', 主: [.0035, .0045, .0075], 粉: .22 },
  白色: { 圓: '#f1f2f4', 主: [.44, .45, .46], 粉: 0 },
  深藍: { 圓: '#0f2f7a', 主: [.002, .010, .062], 粉: .5 },
  銀灰: { 圓: '#a9adb3', 主: [.155, .163, .175], 粉: .7 },
  赤紅: { 圓: '#b01016', 主: [.23, .003, .005], 粉: .38 },
  墨綠: { 圓: '#0f4430', 主: [.003, .026, .014], 粉: .5 },
};
// 開合：會轉開的零件、鉸鏈點、軸、角度；轎車的從 轎車.json 讀進來
const 座墊表 = { 座墊: { 件: ['前座墊'], 點: [5.95, 0, 8.05], 軸: [0, 1, 0], 角: 1.05, 秒: 1.1 } };
const 主漆件 = /^(前土除|側導流板[左右]|尾殼側板[左右]|引擎下導流[左右]|油箱下白飾板[左右]|油箱外罩|頭燈側飾板[左右])$/, 重機漆 = ['白漆', '藍漆', '深藍漆', '紅漆'];
// 兩台車各自的東西：中心和車頭燈的位置、轉台多大、影子照多寬、走動時從多遠開始、每個場景停哪裡；載進來以後零件、材質、顏色也都記在這裡
const 車表 = {
  重機: { 名: '重機', 好: true, 心x: 7.2, 燈: [[14.75, 0, 7.75]], 燈移: 0, 台: 14, 影寬: 26, 走遠: 0, 漆名: 重機漆, 色表: 重機色, 停: {} },
  轎車: { 名: '轎車', 心x: 13.53, 燈: [[37.2, 6.6, 6.9], [37.2, -6.6, 6.9]], 燈移: 22.3, 台: 28, 影寬: 38, 走遠: 16, 漆名: ['車漆'], 色表: 轎車色, 停: {} },
};
// 轎車的材質細紋（欄位同 規格.json 的 質感）；內＝車裡面的料，下雨淋不到
const 轎車質 = { AO: { 深: .86, 反: 1 }, 淡: [.3, .75], 斑密: .9, 粉密: 150, 不上: ['玻璃', '燈罩', '尾燈罩', '螢幕', '透鏡'], 內: ['米皮', '米塑膠', '頂篷', '木', '地毯', '黑絨'], 材: { 預設: { 密: [60, 60, 60], 凸: 0, 粗動: 0, 斑: .04, 粉: 0 },
  車漆: { 密: [14, 14, 14], 凸: 0, 斑: 0, 粉: .22 }, 黑塑膠: { 密: [120, 120, 120], 凸: .03, 粗動: .04 }, 橡膠: { 密: [90, 90, 90], 凸: .04, 粗動: .04, 斑: .05 }, 米皮: { 密: [70, 70, 70], 凸: .06, 粗動: .05 }, 米塑膠: { 密: [120, 120, 120], 凸: .03, 粗動: .04 }, 頂篷: { 密: [90, 90, 90], 凸: .05 }, 地毯: { 密: [60, 60, 60], 凸: .2 }, 銀: { 斑: .02 }, 鍍鉻: { 斑: .015 }, 亮黑: { 斑: 0 }, 紅: { 斑: 0 } },
  地影: [[0, 8, 1.5, 1.3, .8], [0, -8, 1.5, 1.3, .8], [29.7, 8, 1.5, 1.3, .8], [29.7, -8, 1.5, 1.3, .8], [13.5, 0, 21, 7.6, .72], [14.8, 0, 9.5, 8.4, .4]].map(([x, y, a, b, 濃]) => ({ 心: [x, y], 半: [a, b], 濃 })) };
let 款 = 車表.重機, { 漆名, 色表 } = 款;
// 主光＝[方向, 顏色, 強度]；影＝影子最暗剩多少；濕、燈（夜裡車燈照地）0～1
const 景表 = {
  展示間: { 主光: [[-6, -10, 40], [1, .96, .9], 1.5], 影: .5, 環: .8, 曝: 1, 濕: 0, 燈: 0 },
  晴: { 主光: [[-13, -26, 14], [1, .80, .56], 4.2], 影: .34, 環: 1.15, 曝: 1.05, 濕: 0, 燈: 0 },
  陰: { 主光: [[-8, -10, 40], [.93, .97, 1], .7], 影: .62, 環: .95, 曝: 1, 濕: 0, 燈: 0 },
  雨: { 主光: [[-8, -10, 40], [.88, .95, 1], .4], 影: .7, 環: 1.25, 曝: 1, 濕: 1, 燈: .35 },
  騎樓: { 主光: [[-8, -10, 40], [.93, .97, 1], .7], 影: .62, 環: 1, 曝: 1, 濕: 0, 燈: 0 },
  夜: { 主光: [[-14, -16, 34], [1, .82, .58], 2.2], 影: .4, 環: 1.25, 曝: 1.05, 濕: 0, 燈: 1 },
};
// 每個場景走得到（走）、車停得了（車）、鏡頭去得了（鏡）的範圍：[左, 右, 下, 上, 低, 高]；戶外沿著公路
const 界表 = {
  展示間: { 走: [7.2 - 108, 7.2 + 108, -77, 76], 車: [7.2 - 111, 7.2 + 111, -81, 79], 鏡: [7.2 - 108, 7.2 + 108, -77, 76, 1.2, 42] },
  戶外: { 走: [-260, 280, -42, 42], 車: [-150, 170, -40, 40], 鏡: [-300, 320, -300, 300, 1.2, 150] },
  騎樓: { 走: [-134, 98, -104, 130], 車: [-130, 42, -13, 34], 鏡: [-134, 98, -106, 121, 1.2, 60] },
};
const 天氣名 = { 晴: '晴天', 陰: '陰天', 雨: '下雨', 夜: '晚上' }, 心 = new THREE.Vector3(7.2, 0, 17);      // 心＝照片的拍攝點，離地 1.7 公尺

// ── 畫面 ──
let 圖;
try { 圖 = new THREE.WebGLRenderer({ canvas: $('畫'), antialias: true, powerPreference: 'high-performance' }); } catch (e) { 壞(new Error('WebGL ' + e.message)); }
圖.toneMapping = THREE.NeutralToneMapping; 圖.shadowMap.enabled = true; 圖.shadowMap.type = THREE.PCFShadowMap; 圖.shadowMap.autoUpdate = false; 圖.setClearColor(0, 0);
const 景 = new THREE.Scene(), 眼 = new THREE.PerspectiveCamera(30, 1, 1, 1600); 眼.up.set(0, 0, 1);
const 控 = new OrbitControls(眼, $('畫')); 控.enablePan = false; 控.enableDamping = !靜.matches; 控.dampingFactor = .08; 控.rotateSpeed = .7;
const 主燈 = new THREE.DirectionalLight(); 主燈.castShadow = true; 主燈.shadow.mapSize.setScalar(1536); 主燈.shadow.radius = 5; 主燈.shadow.bias = -.0008; 主燈.shadow.normalBias = .05; 景.add(主燈, 主燈.target);
const 房 = new THREE.Group(), 野 = new THREE.Group(), 店 = new THREE.Group(), 車組 = new THREE.Group(); 店.visible = false; 景.add(房, 野, 店, 車組); 車組.matrixAutoUpdate = false;      // 車組＝整台車（連散開的零件、座墊、車燈）的父層，移車只改它的矩陣
const 讀圖 = new THREE.TextureLoader(), 貼 = async (u, 色 = true) => { const x = await 讀圖.loadAsync(u); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 4; if (色) x.colorSpace = THREE.SRGBColorSpace; return x; };

// 倒影：從地板下面拍一張小張的（帶縮圖層，越粗糙的地面取越糊的那層）
const 倒圖 = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), 倒眼 = 眼.clone();
const 共 = { uR: { value: 倒圖.texture }, uS: { value: new THREE.Vector2(1, 1) }, uW: { value: 0 }, uT: { value: 0 }, uShade: { value: .5 }, uLamp: { value: 0 }, uRef: { value: 0 }, uG: { value: [] }, uGk: { value: [] }, uCar: { value: new THREE.Vector4(7.2, 0, 1, 0) }, uCx: { value: new THREE.Vector3(7.2, 0, 14) } };      // uCx＝車子中心、車燈比重機往前多少、轉台半徑
const 影頭 = '#include <common>\n#include <shadowmap_pars_vertex>\nvarying vec3 vW;', 影身 = '#include <beginnormal_vertex>\n#include <defaultnormal_vertex>\n#include <begin_vertex>\n#include <project_vertex>\n#include <worldpos_vertex>\n#include <shadowmap_vertex>\nvW = (modelMatrix * vec4(transformed, 1.)).xyz;';
const 地頭 = n => `#include <common>
  #include <packing>
  #include <bsdfs>
  #include <lights_pars_begin>
  #include <shadowmap_pars_fragment>
  #include <shadowmask_pars_fragment>
  varying vec3 vW; uniform sampler2D uR; uniform vec2 uS; uniform float uW, uT, uShade, uLamp, uRef; uniform vec3 uCx; uniform vec4 uCar, uG[${n}]; uniform float uGk[${n}];
  vec2 carXY() { vec2 q = vW.xy - uCar.xy; return vec2(dot(q, uCar.zw), dot(q, vec2(-uCar.w, uCar.z))) + vec2(uCx.x, 0.); }      // 地面上的點換成車子自己的座標，影子和車燈才會跟著車走
  float contact() { vec2 p = carXY(); float k = 1.; for (int i = 0; i < ${n}; i++) { vec2 g = (p - uG[i].xy) / uG[i].zw; k *= 1. - uGk[i] * exp(-dot(g, g)); } return k; }      // 輪胎、車底的接觸暗影
  vec4 mirror(vec2 off, float lod) { vec2 q = gl_FragCoord.xy / uS; q.y = 1. - q.y; q += off; vec2 e = exp2(lod) / vec2(textureSize(uR, 0)) * .7;
    return min((textureLod(uR, q + e * vec2(1, .4), lod) + textureLod(uR, q + e * vec2(-.4, 1), lod) + textureLod(uR, q + e * vec2(-1, -.4), lod) + textureLod(uR, q + e * vec2(.4, -1), lod)) * .25, vec4(1.8)); }`;
const 天函 = 'vec2 skyUv(vec3 d) { return vec2(.5 - atan(d.y, d.x) / 6.2831853, asin(clamp(d.z, -1., 1.)) / 3.14159265 + .5); }';
const 地料們 = [], 地料 = (n, 頂, 片, 屬) => { const m = new THREE.ShaderMaterial({ lights: true, vertexShader: 頂, fragmentShader: 片, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), ...共, ...屬 } }); 地料們.push(m); return m; };

// ── 展示間：牆、地板、天花板長條燈、轉台、木格柵。光照先算好存在頂點上，所以很省 ──
async function 蓋房(n) {
  const [水泥, 木] = await Promise.all([貼('圖/水泥.jpg'), 貼('圖/橡木.jpg')]);
  const 半x = 112, 半y = 82, 底 = 0, 高 = 46, cx = 7.2, 燈源 = [];
  const 燈條 = [-52, -26, 0, 26, 52].map(y => [cx, y, 高 - 1.2, 150, 2.6]);      // 天花板長條燈
  for (const [x, y, z, 長] of 燈條) for (let i = 0; i < 10; i++) 燈源.push([x + (i / 9 - .5) * 長, y, z, 0, 0, -1, 62]);
  for (let i = 0; i < 12; i++) 燈源.push([cx - 78 + i * 13, 半y - 5, 高 - 5, 0, .35, -.94, 26]);      // 木牆上方的洗牆燈
  for (let i = 0; i < 6; i++) for (const z of [9, 25]) 燈源.push([cx - 45 + i * 18, -半y + 1, z, 0, 1, 0, 34]);      // 對面的大燈牆
  const 照 = (g, 底光 = .22) => {
    const p = g.attributes.position, N = g.attributes.normal, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = N.getX(i), b = N.getY(i), d = N.getZ(i); let e = 底光;
      for (const [X, Y, Z, u, v, w, 亮] of 燈源) { const dx = X - x, dy = Y - y, dz = Z - z, r2 = dx * dx + dy * dy + dz * dz + 6, r = Math.sqrt(r2), 收 = (dx * a + dy * b + dz * d) / r, 發 = -(dx * u + dy * v + dz * w) / r; if (收 > 0 && 發 > 0) e += 亮 * 收 * 發 / r2; }
      const 角 = Math.min(半x - Math.abs(x - cx), 99), 角2 = Math.min(半y - Math.abs(y), 99), 角3 = z - 底, 暗 = v => 1 - .45 * Math.exp(-Math.max(v, 0) / 5);      // 牆角比較暗
      e *= (Math.abs(a) > .5 ? 1 : 暗(角)) * (Math.abs(b) > .5 ? 1 : 暗(角2)) * (Math.abs(d) > .5 ? 1 : 暗(角3)); c.set([e, e * .985, e * .95], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
  };
  const 板 = (w, h, 位, 朝, 格 = 24, 上 = [0, 0, 1]) => { const g = new THREE.PlaneGeometry(w, h, 格, 格), o = new THREE.Object3D(); o.up.set(...上); o.position.set(...位); o.lookAt(位[0] + 朝[0], 位[1] + 朝[1], 位[2] + 朝[2]); o.updateMatrix(); return g.applyMatrix4(o.matrix); };
  const 加 = (g, 屬) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, ...屬 })); 房.add(m); return m; }, 中z = 底 + 高 / 2;
  加(照(mergeGeometries([板(半x * 2, 高, [cx, 半y, 中z], [0, -1, 0]), 板(半x * 2, 高, [cx, -半y, 中z], [0, 1, 0])])), { color: new THREE.Color(.30, .30, .30) });
  加(照(mergeGeometries([板(半y * 2, 高, [cx - 半x, 0, 中z], [1, 0, 0]), 板(半y * 2, 高, [cx + 半x, 0, 中z], [-1, 0, 0])])), { color: new THREE.Color(.17, .175, .19) });
  加(照(板(半x * 2, 半y * 2, [cx, 0, 底 + 高], [0, 0, -1], 24, [0, 1, 0]), .35), { color: new THREE.Color(.10, .10, .11) });
  // 木格柵牆：一根一根的木條，前面亮、側面暗，看得出厚度
  const 條 = []; for (let i = 0; i < 46; i++) { const g = new THREE.BoxGeometry(1.9, 1.6, 40, 1, 1, 10).translate(cx - 78 + i * 3.1, 半y - 1.2, 底 + 20.6), uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, (uv.getX(k) + i * 3.7) * .09, uv.getY(k) * 1.6 + i * .37); 條.push(g); }
  加(照(mergeGeometries(條)), { map: 木, color: new THREE.Color(.80, .84, .88) });
  加(照(板(146, 40, [cx - 8, 半y - .3, 底 + 20.6], [0, -1, 0], 8)), { color: new THREE.Color(.03, .028, .026) });
  const 亮 = (g, c) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(...c) })); 房.add(m); return m; };
  亮(mergeGeometries(燈條.map(([x, y, z, 長, 寬]) => 板(長, 寬, [x, y, z], [0, 0, -1], 1, [0, 1, 0]))), [15, 14.6, 13.8]);
  加(照(mergeGeometries(燈條.map(([x, y, z, 長, 寬]) => 板(長 + 1.4, 寬 + 1.4, [x, y, z + .3], [0, 0, -1], 1, [0, 1, 0])))), { color: new THREE.Color(.02, .02, .02) });
  亮(板(144, .5, [cx - 8, 半y - 2.6, 底 + 41.4], [0, -1, 0], 1), [7, 5.6, 3.9]);
  // 對面的大燈牆，分成六格；車身側面的長反光就是它
  亮(mergeGeometries(Array.from({ length: 6 }, (_, i) => 板(16.6, 28, [cx - 45 + i * 18, -半y + .4, 底 + 18], [0, 1, 0], 1))), [2.6, 2.7, 2.85]);
  亮(mergeGeometries([板(半y * 2 - 8, .35, [cx - 半x + .3, 0, 底 + 高 - 4], [1, 0, 0], 1), 板(半x * 2 - 4, .3, [cx, 半y - .2, 底 + .9], [0, -1, 0], 1)]), [2.4, 2.1, 1.7]);
  亮(mergeGeometries([-1, 1].flatMap(s => [-34, -17, 0, 17, 34].map(y => 板(.7, 34, [cx + s * (半x - .3), y, 底 + 21], [-s, 0, 0], 1)))), [4.6, 4.4, 4.1]);      // 兩端牆上的直燈條

  const 片 = `${地頭(n)}
    varying vec3 vC; uniform sampler2D tM; uniform vec3 uC; uniform vec4 uD;      // uD＝倒影多濃、多糊、貼圖倍率、是不是轉台
    void main() {
      vec3 t = mix(texture2D(tM, vW.xy * uD.z).rgb, texture2D(tM, vW.yx * uD.z * .37 + .3).rgb, .4); float g = dot(t, vec3(.333)) / .094;
      vec3 c = uC * mix(1., g, uD.w > .5 ? .15 : .7) * vC * contact() * mix(uShade, 1., getShadowMask());
      float rr = length(vW.xy - vec2(${cx}, 0.)) - uCx.z;
      if (uD.w < .5) { if (rr < 0.) discard; c += uC * vec3(1., .72, .42) * 1.1 * exp(-max(rr, 0.) * .42); }      // 轉台邊的燈圈照到地上
      
      vec3 v = normalize(cameraPosition - vW); float f = .045 + .955 * pow(1. - max(v.z, 0.), 5.);
      if (uRef > 0.) c += mirror(vec2(0.), uD.y + g * .5).rgb * f * uD.x * uRef;
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`, 頂 = `${影頭} varying vec3 vC; void main() { vC = color;\n${影身} }`;
  const 鋪 = (g, 色, D) => { const m = 地料(n, 頂, 片, { tM: { value: 水泥 }, uC: { value: new THREE.Color(...色) }, uD: { value: new THREE.Vector4(...D) } }); m.vertexColors = true; const k = new THREE.Mesh(照(g), m); k.receiveShadow = true; k.userData.地 = true; 房.add(k); return k; };
  鋪(板(半x * 2, 半y * 2, [cx, 0, 底], [0, 0, 1], 48, [0, 1, 0]), [.17, .168, .165], [1.2, 2.3, .021, 0]);
  for (const { 名, 台 } of Object.values(車表)) for (const m of [鋪(new THREE.RingGeometry(0, 台, 72, 8).translate(cx, 0, 0), [.10, .102, .108], [2.2, .8, .05, 1]), 亮(new THREE.RingGeometry(台 - .05, 台 + .25, 96, 1).translate(cx, 0, .02), [6, 4.4, 2.7])]) { m.userData.地 = true; m.userData.台 = 名; m.visible = 名 === 款.名; }      // 轉台邊的燈圈，跟地面齊平；兩台車各有一個大小
}

// ── 戶外：照片當天空和遠景，近的地面換成柏油材質，兩張用同一個投影所以接得起來 ──
const 天料 = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { tP: { value: null } }, vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `${`varying vec3 vD; uniform sampler2D tP; `}${天函} void main() { gl_FragColor = vec4(textureLod(tP, skyUv(normalize(vD)), 0.).rgb, 1.); \n#include <colorspace_fragment>\n }` });
let 野地, 雨絲, 車燈;
async function 鋪路(n) {
  const [柏油, 凹, 積] = await Promise.all([貼('圖/柏油.jpg'), 貼('圖/柏油凹凸.jpg', false), 貼('圖/積水.jpg', false)]);
  const 天 = new THREE.Mesh(new THREE.SphereGeometry(700, 48, 32), 天料); 天.position.copy(心); 天.renderOrder = -1; 天.userData.地 = true; 野.add(天);
  野地 = 地料(n, `${影頭} void main() {\n${影身} }`, `${地頭(n)}
    uniform sampler2D tP, tB, tA, tN, tW; uniform vec3 uSun; ${天函}
    vec3 h3(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
    vec2 ring(vec2 p) {      // 雨滴打在水面的小圈圈
      vec2 c = floor(p), s = vec2(0.); vec3 h = h3(c + floor(uT * 1.6 + h3(c).x) * 17.); vec2 d = fract(p) - .3 - .4 * h.xy; float a = fract(uT * 1.6 + h3(c).x), l = length(d), w = l - a * .3;
      return d / max(l, .01) * sin(w * 90.) * exp(-w * w * 900.) * (1. - a) * step(.35, h.z); }
    void main() {
      vec2 r = vW.xy - vec2(${心.x}, 0.); float dist = length(r); vec3 d = normalize(vec3(r, ${-心.z.toFixed(1)}));
      vec3 far = textureLod(tP, skyUv(d), 0.).rgb, tint = textureLod(tB, skyUv(normalize(vec3(r, -max(${心.z.toFixed(1)}, dist * .28)))), 0.).rgb;
      vec2 u = vW.xy * .045; vec2 u2 = mat2(.8, -.6, .6, .8) * vW.xy * .031;
      vec3 a = mix(texture2D(tA, u).rgb, texture2D(tA, u2).rgb, .45) / .1, nn = texture2D(tN, u).xyz * 2. - 1.;
      float k0 = 1. - smoothstep(26., 85., dist), k = max(k0, 1. - smoothstep(50., 170., length(vW - cameraPosition))); vec2 cl = carXY();
      vec3 c = mix(far, tint, k0 * .94) * mix(vec3(1.), a * (1. + dot(nn.xy, uSun.xy) * uSun.z), k * .94);
      float pud = smoothstep(.40, .62, texture2D(tW, vW.xy * .017 + .13).r + (texture2D(tW, vW.xy * .06).r - .44) * .5), wet = uW * k;
      c *= mix(1., mix(.62, .36, pud), wet);
      // 車燈照在前面的地上；路燈在車邊落一圈光
      float fx = cl.x - uCx.y; vec2 b = vec2(fx - 36., cl.y) / vec2(17., 6.5 + uCx.y * .13 + max(fx - 18., 0.) * .16); vec3 lit = vec3(.105, .1, .095) * a;
      c += lit * uLamp * (vec3(1., .96, .88) * 2.6 * exp(-dot(b, b)) * smoothstep(14., 24., fx) + vec3(1., .74, .46) * .85 * exp(-dot(cl - vec2(uCx.x, 0.), cl - vec2(uCx.x, 0.)) / 900.));
      c *= contact() * mix(uShade, 1., getShadowMask());
      if (uW > 0.) {
        vec3 v = normalize(vW - cameraPosition); vec2 rp = (ring(vW.xy * .8) + ring(vW.xy * 1.3 + 7.)) * k * uW * smoothstep(120., 30., length(vW - cameraPosition)); vec2 w = nn.xy * mix(.07, .006, pud) * k + rp * .10 * (.4 + .6 * pud);
        vec3 R = reflect(v, normalize(vec3(w, 1.))); R.z = max(R.z, .02); float f = .02 + .98 * pow(1. - max(-v.z, 0.), 5.);
        vec3 s = mix(textureLod(tB, skyUv(normalize(R + vec3(0., 0., .12))), 0.).rgb, textureLod(tP, skyUv(R), 0.).rgb, pud * .7); vec4 m = mirror(w * vec2(.35, .8), mix(2.6, .4, pud)); s = mix(s, min(m.rgb / max(m.a, .001), vec3(1.2)), m.a * uRef);
        c = mix(c, s, clamp(f * 1.9 + .10, 0., 1.) * wet * mix(.8, 1., pud)); }
      gl_FragColor = vec4(min(c, 1.), 1.);
      #include <colorspace_fragment>
    }`, { tP: 天料.uniforms.tP, tB: { value: null }, tA: { value: 柏油 }, tN: { value: 凹 }, tW: { value: 積 }, uSun: { value: new THREE.Vector3() } });
  const 地 = new THREE.Mesh(new THREE.CircleGeometry(690, 96).translate(心.x, 0, 0), 野地); 地.receiveShadow = true; 地.userData.地 = true; 野.add(地);
  // 雨絲：一次畫完，位置在顯示卡上算
  const g = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)), 粒 = 1100; g.instanceCount = 粒; g.setAttribute('a', new THREE.InstancedBufferAttribute(Float32Array.from({ length: 粒 * 4 }, Math.random), 4));
  雨絲 = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: 共.uT, uW: 共.uW }, vertexShader: `attribute vec4 a; uniform float uT; varying vec2 vU; varying float vA; void main() { vU = uv;
      vec3 p = vec3(mod(a.xy * 78. - cameraPosition.xy, 78.) - 39. + cameraPosition.xy, 0.); p.z = fract(a.z - uT * (1.5 + a.w * .5)) * 44.; p.x += p.z * .06;
      vec3 e = normalize(vec3(.06, 0., 1.)), s = normalize(cross(e, cameraPosition - p)); float L = length(cameraPosition - p); vA = smoothstep(5., 14., L); p += e * position.y * (2.6 + a.w * 2.4) + s * position.x * max(.035, L * .0011); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: 'uniform float uW; varying vec2 vU; varying float vA; void main() { gl_FragColor = vec4(vec3(.86, .9, .95), uW * vA * .30 * (1. - abs(vU.x * 2. - 1.)) * smoothstep(0., .5, vU.y) * smoothstep(1., .8, vU.y)); }' }));
  雨絲.frustumCulled = false; 雨絲.renderOrder = 9; 雨絲.userData.地 = true; 野.add(雨絲);
  const 布 = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), x = 布.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.18, 'rgba(255,248,232,.55)'); gr.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const 料 = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(布), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }); 車燈 = [0, 1].map(() => new THREE.Sprite(料)); 車組.add(...車燈);
}

// ── 騎樓小吃店：Blender 做好、光也先烤好了（騎樓煎包店\做場景.py），這裡只把貼圖乘上烤好的光，所以很省 ──
let 店資 = { 撞: [], 擋: [], 煙: [] }, 煙;
async function 蓋店(報) {
  const dr = new DRACOLoader().setDecoderPath('lib/'), g = await new GLTFLoader().setDRACOLoader(dr).parseAsync(await 收檔('圖/騎樓.glb', 4e6, 報), ''); dr.dispose();
  const 資 = g.scene.children.find(o => o.userData.資).userData, 讀 = JSON.parse(資.資), 十 = b => b.map(v => v * 10); 店資 = { 撞: 讀.撞.map(十), 擋: 讀.擋.map(十), 煙: 讀.煙.map(十) };
  const n = 共.uG.value.length, 亮 = k => new THREE.Color(k, k, k), 地們 = ['柏油', '水泥', '米磚', '碎石', '黑地', '白地', '白線', '黃線', '紅線'], 亮地 = { 米磚: .3, 碎石: .3, 白地: .3 }, 方圖 = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), 存 = {}, 換 = {
    A: m => 地們.includes(m.name) ? 地料(n, `${影頭} attribute vec2 uv1; varying vec2 vM, vL; void main() { vM = uv; vL = uv1;\n${影身} }`, `${地頭(n)} varying vec2 vM, vL; uniform sampler2D tM, tL; uniform samplerCube tE; uniform float uK;
      void main() {
        vec3 a = texture2D(tM, vM).rgb; ${m.name === '柏油' ? 'a = mix(a, texture2D(tM, mat2(.8, -.6, .6, .8) * vM * .69 + .3).rgb, .45) * 1.15;' : ''}
        vec3 li = texture2D(tL, vL).rgb * uK * contact() * mix(uShade, 1., getShadowMask()), c = a * li;
        ${亮地[m.name] ? `vec3 v = normalize(vW - cameraPosition); float f = .04 + .96 * pow(1. - max(-v.z, 0.), 5.); c += min(textureLod(tE, reflect(v, vec3(0., 0., 1.)), 4.6).rgb, vec3(.75)) * f * ${亮地[m.name].toFixed(2)};      // 磨亮的地磚，斜斜看會映出外面` : ''}
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`, { tM: { value: m.map }, tL: { value: m.emissiveMap }, tE: { value: 方圖.texture }, uK: { value: 資.頂亮 } }) : new THREE.MeshBasicMaterial({ map: m.map, lightMap: m.emissiveMap, lightMapIntensity: Math.PI * 資.頂亮 }),
    V: m => new THREE.MeshBasicMaterial({ map: m.map, vertexColors: true, color: 亮(2) }),      // 頂點色＝顏色×光，存的時候除以二
    T: m => new THREE.MeshBasicMaterial({ map: m.map, vertexColors: true, color: 亮(1.1), alphaTest: m.map ? .5 : 0, side: THREE.DoubleSide }),
    S: () => new THREE.MeshStandardMaterial({ color: 亮(1), metalness: 1, roughness: .34, envMapIntensity: 1.7, vertexColors: true }),
    G: () => new THREE.MeshStandardMaterial({ color: 亮(.8), roughness: .04, transparent: true, opacity: .13, depthWrite: false }),
    E: m => new THREE.MeshBasicMaterial({ map: m.map, vertexColors: true, color: 亮(m.map ? 1 : 1.6) }),
    天: m => new THREE.MeshBasicMaterial({ map: m.map, side: THREE.DoubleSide, depthWrite: false }),
  }, 例 = new Map(), 鋼 = [];
  g.scene.updateMatrixWorld(true);
  for (const o of [...g.scene.children]) { const 組 = o.userData.例?.split('_').pop() ?? o.name; if (!換[組]) continue;
    o.traverse(q => { if (!q.isMesh) return; const 料 = 存[組 + q.material.name] ??= Object.assign(換[組](q.material), { name: `店/${組}/${q.material.name}` });
      if (o.userData.例) { const k = q.geometry.uuid; if (!例.has(k)) 例.set(k, { g: q.geometry, 料, 們: [] }); return 例.get(k).們.push([q.matrixWorld, o.userData.光]); }
      const m = new THREE.Mesh(q.geometry, 料); m.matrixAutoUpdate = false; m.receiveShadow = !!料.isShaderMaterial; if (組 === 'S' || 組 === 'G') 鋼.push(m); if (組 === '天') m.renderOrder = -1; 店.add(m); }); }
  for (const { g, 料, 們 } of 例.values()) { const m = new THREE.InstancedMesh(g, 料, 們.length); 們.forEach(([M, 光], i) => { m.setMatrixAt(i, M); if (光) m.setColorAt(i, _c2.setRGB(...光)); }); 店.add(m); }
  // 蒸氣：幾十片軟軟的圓，位置在顯示卡上算；走近了才會動
  const 片 = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)), 粒 = 26; 片.instanceCount = 粒; 片.setAttribute('a', new THREE.InstancedBufferAttribute(Float32Array.from({ length: 粒 * 4 }, Math.random), 4)); 片.setAttribute('o', new THREE.InstancedBufferAttribute(Float32Array.from({ length: 粒 * 3 }, (_, i) => 店資.煙[i < 48 ? 0 : 1][i % 3]), 3));
  煙 = new THREE.Mesh(片, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: 共.uT }, vertexShader: `attribute vec4 a; attribute vec3 o; uniform float uT; varying vec2 vU; varying float vA; void main() { vU = uv * 2. - 1.;
      float t = fract(a.z + uT * (.16 + a.w * .08)); vec3 p = o + vec3((a.xy - .5) * 4.2 * (1. - .4 * t), t * 9.) + vec3(sin(t * 5. + a.x * 6.3), cos(t * 4. + a.y * 6.3), 0.) * t * .9; vA = smoothstep(0., .15, t) * (1. - t) * (1. - t);
      vec4 q = viewMatrix * vec4(p, 1.); q.xy += position.xy * (2.2 + 4.5 * t); gl_Position = projectionMatrix * q; }`,
    fragmentShader: 'varying vec2 vU; varying float vA; void main() { float r = max(0., 1. - dot(vU, vU)); gl_FragColor = vec4(vec3(.93, .92, .90), r * r * vA * .26); }' }));
  煙.frustumCulled = false; 煙.renderOrder = 8; 店.add(煙);
  // 在車的位置拍一圈給車漆反射；再到工作台旁邊拍一圈給不鏽鋼反射
  const s = new THREE.Scene(), 天 = 店.children.find(o => o.renderOrder === -1).material, 濃 = 共.uGk.value; s.add(店); 店.visible = true; 天.color.setScalar(1.7); 煙.visible = false; 共.uGk.value = 濃.map(() => 0); 鋼.forEach(m => { m.visible = false; });
  const 方 = new THREE.CubeCamera(1, 1600, 方圖), 地件 = 店.children.filter(o => o.material.isShaderMaterial && 亮地[o.material.name.split('/')[2]]); 地件.forEach(o => { o.visible = false; }); 方.position.set(-8, 47, 13); 方.update(圖, s); 地件.forEach(o => { o.visible = true; });
  const 鋼光 = PM.fromScene(s, 0, 1, 1200, { size: 256, position: new THREE.Vector3(-8, 47, 13) }).texture; for (const m of 鋼) { m.visible = true; m.material.envMap = 鋼光; }
  const 收 = 補光(s, .3); 光存.騎樓 = PM.fromScene(s, 0, 1, 1200, { size: 512, position: new THREE.Vector3(7.2, 0, 7) }).texture; 收(); 天.color.setScalar(1); 煙.visible = true; 共.uGk.value = 濃; 景.add(店); 店.visible = false; await 圖.compileAsync(店, 眼, 景);
}
const _c2 = new THREE.Color();

// ── 車漆、細紋、縫隙暗影、水珠（前半段沿用調整台的「上質」）──
let 質;
function 上質(m, 質) {
  const q = { ...質.材.預設, ...質.材[m.name] }, 漆 = m.userData.車身; m.userData.質 = { value: new THREE.Vector4(q.凸, q.粗動, q.斑, q.粉) };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uN: { value: new THREE.Vector3(...q.密) }, uQ: m.userData.質, uZ: { value: new THREE.Vector4(...質.淡, 質.斑密, 質.粉密) }, uA: { value: new THREE.Vector2(質.AO.深, 質.AO.反) }, uWet: 質.內?.includes(m.name) ? { value: 0 } : 共.uW });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 _ao; varying vec4 vO;').replace('#include <color_vertex>', '').replace('#include <batching_vertex>', 'float bi = getIndirectIndex(gl_DrawID); mat4 batchingMatrix = getBatchingMatrix(bi);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = vec4(position, mix(_ao.x, _ao.y, getBatchingColor(bi).r));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vO; uniform vec3 uN; uniform vec4 uQ, uZ; uniform vec2 uA; uniform float uWet;      // vO＝零件自己的座標、暗影
      vec4 h4(vec3 p) { vec4 X = fract(vec4(p.x, p.x + 1., p.x, p.x + 1.) * .1031), Y = fract(vec4(p.y, p.y, p.y + 1., p.y + 1.) * .1031); float Z = fract(p.z * .1031); vec4 d = X * (Z + 31.32) + Y * (Y + 31.32) + Z * (X + 31.32); return fract((X + Y + 2. * d) * (Z + d)); }
      vec4 nz(vec3 x) {      // 平滑噪聲（約 -1～1）和它的坡度
        vec3 p = floor(x), w = x - p, u = w * w * (3. - 2. * w), du = 6. * w * (1. - w); vec4 a = h4(p), d = h4(p + vec3(0, 0, 1)) - a, m = a + d * u.z; vec2 k = mix(m.xz, m.yw, u.x), dz = mix(d.xz, d.yw, u.x);
        return 3. * vec4(mix(k.x, k.y, u.y) - .5, du * vec3(mix(m.y - m.x, m.w - m.z, u.y), k.y - k.x, mix(dz.x, dz.y, u.y)));
      }`).replace('#include <color_fragment>', '')
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      vec3 ox = dFdx(vO.xyz), oy = dFdy(vO.xyz); float px = length(abs(ox) + abs(oy)), uM = max(uN.x, max(uN.y, uN.z)), xi = 1. - smoothstep(uZ.x, uZ.y, px * uM); vec4 wen = vec4(0.);      // 細到一格畫面裝不下就淡掉，遠看才不會閃
      if (xi > 0. && uQ.x + uQ.y > 0.) wen = nz(vO.xyz * uN) * xi;
      if (uQ.z + uQ.y > 0.) roughnessFactor = clamp(roughnessFactor + wen.x * uQ.y + (uQ.z > 0. ? nz(vO.xyz * uZ.z).x * uQ.z : 0.), .05, 1.);
      vec3 dg = vec3(0.); float dm = 0.;      // 水珠：每格一顆小圓丘
      if (uWet > 0.) { for (int k = 0; k < 2; k++) { float sc = k == 0 ? 5. : 9.; vec3 q = vO.xyz * sc, c = floor(q); vec4 h = h4(c + float(k) * 31.); vec3 e = fract(q) - .3 - .4 * h.xyz; float R = .13 + .15 * h.w, l = length(e) / R, m = smoothstep(1., .72, l) * step(.3, h.w) * (1. - smoothstep(.12, .4, px * sc)) * uWet; dm = max(dm, m); dg -= e / R * m; }
        ${漆 ? '' : 'diffuseColor.rgb *= 1. - .3 * uWet;'} roughnessFactor = mix(roughnessFactor, .09, max(dm, uWet * .42)); }`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nif (uQ.w > 0.) metalnessFactor = uQ.w * (.5 + (h4(floor(vO.xyz * uZ.w)).x - .5) * (1. - smoothstep(uZ.x, uZ.y, px * uZ.w)));      // 金屬粉')
      .replace('#include <normal_fragment_maps>', `vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float de = dot(sx, r1) * faceDirection;
        if (xi > 0. && uQ.x > 0.) {      // 跟 three 的 bumpmap 同一套，只是坡度是算出來的
        vec3 g = wen.yzw * uN * uQ.x / uM; normal = normalize(abs(de) * normal - sign(de) * (dot(g, ox) * r1 + dot(g, oy) * r2)); }
        if (dm > 0.) normal = normalize(abs(de) * normal - sign(de) * .75 * (dot(dg, ox) * r1 + dot(dg, oy) * r2));`)
      .replace('#include <clearcoat_normal_fragment_begin>', `#ifdef USE_CLEARCOAT\nvec3 clearcoatNormal = normal;\n#endif
        ${漆 ? 'if (uQ.w > 0.) { float fl = 1. - smoothstep(.25, 1.1, px * 95.); if (fl > 0.) normal = normalize(normal + (h4(floor(vO.xyz * 95.)).xyz - .5) * .34 * fl * uQ.w); }      // 金屬粉一粒一粒朝不同方向，亮光漆那層還是平的' : ''}`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
      float an = vO.w * uA.x + 1. - uA.x, fa = pow(an, uA.y); material.diffuseColor *= an; material.diffuseContribution *= an; material.specularColor *= fa; material.specularF90 *= mix(fa, an, metalnessFactor); material.specularColorBlended *= mix(fa, an, metalnessFactor);
      #ifdef USE_CLEARCOAT
        material.clearcoat *= fa;
      #endif`);
  };
  m.customProgramCacheKey = () => 漆 ? '漆' : '';
}

// 車：同材質的零件合成一個 BatchedMesh，幾百件只要四十幾次繪製
let 規, D, 陣, 批, 漆料, 全列, 合, 漆;      // 現在這台車的，由 用車() 換
async function 載車(檔, 款) {
  const { D, 質, 漆名 } = 款, 批 = 款.批 = [], 漆料 = 款.漆料 = {}, 轎 = 款 === 車表.轎車; 款.陣 = D.件.map(() => new THREE.Matrix4()); 款.全列 = D.件.map((_, i) => i); 款.組 = new THREE.Group(); 款.組.visible = false; 車組.add(款.組);
  const dr = new DRACOLoader().setDecoderPath('lib/'), g = await new GLTFLoader().setDRACOLoader(dr).parseAsync(檔, ''); dr.dispose();
  const 料 = new Map(), 原 = {}; g.scene.traverse(o => { if (o.isMesh) 原[o.material.name] = o.material; });
  g.scene.traverse(o => {
    if (!o.isMesh) return; let q = o; while (q && q.userData.編 === undefined) q = q.parent; const i = q.userData.編, 名 = D.件[i].名; let k = o.material.name, m = o.material;
    if (!轎 && /徽章[左右]$/.test(名)) m = 原[k = '霧鋁'];      // 圓徽在這版整顆素面銀灰
    else if (漆名.includes(k) && (轎 || 主漆件.test(名))) { m = 漆料[k] ??= Object.assign(m.clone(), { userData: { 車身: true }, roughness: .32, clearcoat: 1, clearcoatRoughness: .025 }); k = '車身/' + k; }      // 只有車身件換色；保險絲、避震彈簧、按鈕用的同名漆不動
    if (!料.has(k)) 料.set(k, { m, 件: [] }); 料.get(k).件.push([i, o.geometry]);
  });
  for (const [k, { m, 件 }] of 料) {
    const b = new THREE.BatchedMesh(件.length, 件.reduce((a, [, g]) => a + g.attributes.position.count, 0), 件.reduce((a, [, g]) => a + g.index.count, 0), m);
    b.name = k; b.sortObjects = m.transparent; b.castShadow = !m.transparent; b.receiveShadow = !m.transparent; b.frustumCulled = false;
    b.userData.件 = 件.map(([i, g]) => { for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal' && n !== '_ao') g.deleteAttribute(n); const 例 = b.addInstance(b.addGeometry(g)); g.dispose(); return [例, i]; });
    if (質.內?.includes(m.name)) m.color.multiplyScalar(.55);      // 車裡面沒有天光直接照，壓暗一點
    if (!質.不上.includes(m.name)) { 上質(m, 質); b.setColorAt(0, _c); }
    批.push(b); 款.組.add(b);
  }
}

// ── 擺零件：整台用「排」，引擎用「細看」，座墊再乘上鉸鏈 ──
const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _c = new THREE.Color(0, 0, 0), _m = new THREE.Matrix4(), _v = new THREE.Vector3();
let 算, 引擎, 開 = 0, 看 = '整台';
function 擺() {
  let P, Q, U; const 轎 = 款 === 車表.轎車;
  if (轎) { ({ P, Q, U } = 款); D.件.forEach((p, i) => { U[i] = Math.max(...款.受光[i].map(k => 合[k].度)); }); }      // 門開了，附近的暗影跟著變淡
  else if (看 === '引擎') { ({ P, Q, U } = 引擎); 引擎.散.件.forEach((e, k) => { const i = 引擎.列[k], p = 細位(e, 開); for (let a = 0; a < 3; a++) P[i * 3 + a] = p[a]; U[i] = Math.min(1, ss(開 * 1.5 - e.先 * .5)); }); }
  else { P = 算.位(算.T[1] + 開 * (算.T[2] - 算.T[1])); ({ Q, U } = 算); }
  for (let i = 0; i < 陣.length; i++) 陣[i].compose(_p.fromArray(P, i * 3), _q.set(Q[i * 4 + 1], Q[i * 4 + 2], Q[i * 4 + 3], Q[i * 4]), _s);
  for (const h of Object.values(合)) if (h.度 > 0) { const H = h.表; _p.fromArray(H.點); _m.makeRotationAxis(_v.fromArray(H.軸), H.角 * h.度).setPosition(0, 0, 0); _m.premultiply(new THREE.Matrix4().makeTranslation(_p)).multiply(new THREE.Matrix4().makeTranslation(_p.negate())); for (const i of h.件) 陣[i].premultiply(_m); }      // 度＝0 就完全不碰，關上一定回到原位
  const 藏內 = !轎 && 看 === '整台' && 開 === 0;      // 整台裝好時看不到引擎裡面，不畫比較快
  for (const b of 批) for (const [例, i] of b.userData.件) { b.setMatrixAt(例, 陣[i]); if (b._colorsTexture) b.setColorAt(例, _c.setRGB(U[i], 0, 0)); const 有 = 看 === '引擎' ? 引擎.有.has(i) : !(藏內 && D.件[i].組 === '引擎內'); if (b.getVisibleAt(例) !== 有) b.setVisibleAt(例, 有); }
  質.地影.forEach((g, k) => { if (轎) return void (共.uGk.value[k] = g.濃); const i = 款.地影件[k]; 共.uGk.value[k] = 看 === '引擎' ? 0 : g.濃 * (1 - ss(Math.hypot(...D.件[i].家.map((h, a) => P[i * 3 + a] - h)) / g.遠)); });
  座.visible = 看 === '引擎'; 座.position.z = -引擎.底 * ss(開 * 3);
  // 鏡頭退多遠：讓每一件都進得了畫面，跟轉到哪個角度無關
  if (轎) { const [a, b, c, d, e, f] = D.盒; 擋.set(a, b, d, e); Object.assign(框, { x: (a + d) / 2, z: f / 2, 寬: (d - a) / 2, 高: f / 2 }); 圖.shadowMap.needsUpdate = 倒髒 = true; 對鏡(); 畫框(); return; }      // 轎車的範圍照關著門的樣子算，開門不變
  const 列 = 看 === '引擎' ? 引擎.列 : 全列; let 低 = 1e9, 頂 = -1e9, 左 = 1e9, 右 = -1e9, 寬 = 0; 擋.set(99, 99, -99, -99);
  for (const i of 列) { const h = D.件[i].尺, x = P[i * 3], z = P[i * 3 + 2]; 低 = Math.min(低, z - h[2] / 2); 頂 = Math.max(頂, z + h[2] / 2); 左 = Math.min(左, x - h[0] / 2); 右 = Math.max(右, x + h[0] / 2); if (z - h[2] / 2 < 19) { const y = P[i * 3 + 1]; 擋.set(Math.min(擋.x, x - h[0] / 2), Math.min(擋.y, y - h[1] / 2), Math.max(擋.z, x + h[0] / 2), Math.max(擋.w, y + h[1] / 2)); } }
  const cx = (左 + 右) / 2; for (const i of 列) { const h = D.件[i].尺; 寬 = Math.max(寬, Math.hypot(Math.abs(P[i * 3] - cx) + h[0] / 2, P[i * 3 + 1])); }
  框.x = cx; 框.z = (低 + 頂) / 2; 框.寬 = 寬; 框.高 = (頂 - 低) / 2; 圖.shadowMap.needsUpdate = 倒髒 = true; 對鏡(); 畫框();
}
const 擋 = new THREE.Vector4(), 框 = { x: 7.2, z: 5.6, 寬: 12, 高: 6 }, 座 = new THREE.Group(); let 倒髒 = true, 退 = 0;
const 車心 = v => v.set(框.x, 0, 框.z).applyMatrix4(車組.matrix);
function 對鏡() {
  if (式 === '走動' || 移) return; const 幕 = 幕框(), ty = Math.tan(眼.fov * Math.PI / 360), tx = ty * 眼.aspect, 可高 = 幕.h / innerHeight, 可寬 = 幕.w / innerWidth;
  const 寬 = 框.寬 * (款 === 車表.重機 ? 1 : 式 === '看車' && innerWidth < innerHeight ? 1.1 : 1.27), 要 = Math.max(寬 * .98 / (tx * 可寬), 框.高 * (式 === '看車' ? 1.3 : 1.12) / (ty * 可高) + 寬 * .25), 比 = 退 && 式 === '看車' ? 要 / 退 : 1; 退 = 要;
  if (式 === '拍照') { 車心(控.target); 控.minDistance = 13; 控.maxDistance = 170; 離車(); return; }
  眼.position.sub(控.target).multiplyScalar(比); 車心(控.target); 眼.position.add(控.target); 控.minDistance = 要 * .35; 控.maxDistance = 要 * 1.35; 離車();
}
function 離車() {      // 轎車很長：從車頭看要站遠一點，從旁邊可以靠近，鏡頭才不會鑽進車裡
  if (款 !== 車表.轎車 || 式 === '走動') return; const d = _v.copy(眼.position).sub(控.target).normalize().applyQuaternion(_q.setFromRotationMatrix(車組.matrix).invert()); 控.minDistance = Math.min((擋.z - 擋.x) / 2 / Math.max(Math.abs(d.x), .01), (擋.w - 擋.y) / 2 / Math.max(Math.abs(d.y), .01), 框.高 / Math.max(Math.abs(d.z), .01)) + 3;
}
const 站 = (方位, 仰) => { const a = 方位 * Math.PI / 180, e = 仰 * Math.PI / 180; 眼.position.set(Math.sin(a) * Math.cos(e), -Math.cos(a) * Math.cos(e), Math.sin(e)).multiplyScalar(退 || 40).add(控.target); };

// ── 換場景、天氣：先拍下現在的畫面蓋在上面，再慢慢淡掉 ──
// 只放進環境光、畫面上看不到的長條燈：漆面上那幾道清楚的亮線靠它。[位置, 朝哪, 長, 寬, 亮度]，位置照 Blender 那版量出來的
const 長條 = [[[7, -8, 24], [7, -2, 6], 34, 1.6, 34], [[7, 7, 24], [7, 2, 6], 34, 1.6, 30], [[6, -30, 15], [7, 0, 6], 40, 1.4, 34], [[34, -9, 9], [14, 0, 6], 18, 4, 9], [[-16, 14, 17], [4, 0, 7], 20, 3, 20], [[16, 26, 14], [8, 0, 7], 30, 2.4, 20], [[-14, -21, 12], [8, -1.5, 8.6], 4.5, 20, 15], [[30, -22, 5], [13, 0, 4], 16, 7, 2.6]];
const 補光 = (s, 倍) => { const 組 = 長條.map(([位, 朝, 長, 寬, 亮]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(長, 寬), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, color: new THREE.Color(1, .98, .95).multiplyScalar(亮 * 倍) })); m.up.set(0, 0, 1); m.position.set(...位); m.lookAt(...朝); s.add(m); return m; }); return () => 組.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); };
const 主向 = new THREE.Vector3(), 對燈 = () => { 主燈.position.copy(主向).add(主燈.target.position.set(款.心x, 0, 6).applyMatrix4(車組.matrix)); 圖.shadowMap.needsUpdate = true; };      // 影子只照車子附近，所以燈要跟著車
const 載條 = 名 => { const 話 = document.createElement('p'), 條 = Object.assign(document.createElement('progress'), { max: 1, value: 0 }); 條.setAttribute('aria-label', 名 + '載入進度'); 話.setAttribute('role', 'status'); 話.textContent = 名 + '載入中'; 說(''); 上盤 = ''; $('盤').append(話, 條); return p => 條.setAttribute('value', p * .9); };
const PM = new THREE.PMREMGenerator(圖), 光存 = {}, 背存 = {}; let 現景 = '展示間', 天氣 = '晴', 換號 = 0;
const 備 = {
  async 展示間() { 光存.展示間 ??= (() => { const s = new THREE.Scene(); s.add(房); 房.visible = true; const r = 共.uRef.value; 共.uRef.value = 0; const 收 = 補光(s, 1), e = PM.fromScene(s, 0, 1, 900, { size: 512, position: new THREE.Vector3(7.2, 0, 7) }).texture; 收(); 共.uRef.value = r; 景.add(房); 房.visible = 現景 === '展示間'; return e; })(); },
  騎樓() {      // 第一次選才下載；下載中再按不會重來，失敗了下次再試
    if (光存.騎樓) return; const 報 = 載條('騎樓小吃店');
    return 備.店 ??= 蓋店(報).catch(e => { 備.店 = null; 店.clear(); throw e; });
  },
  async 戶外(w) {
    if (光存[w]) return;
    const [h, p] = await Promise.all([new HDRLoader().loadAsync(`光/${w}.hdr`), 貼(`背/${w}.jpg`)]); if (光存[w]) return;
    p.generateMipmaps = false; p.minFilter = THREE.LinearFilter; h.wrapS = THREE.RepeatWrapping;
    const 布 = Object.assign(document.createElement('canvas'), { width: 96, height: 48 }), x = 布.getContext('2d'); x.imageSmoothingQuality = 'high'; x.filter = 'blur(1px)'; x.drawImage(p.image, 0, 0, 96, 48);
    const 糊 = new THREE.CanvasTexture(布); 糊.colorSpace = THREE.SRGBColorSpace; 糊.wrapS = THREE.RepeatWrapping; 背存[w] = { p, 糊 };
    const s = new THREE.Scene(), m = 天料.clone(); m.uniforms.tP.value = h; const 球 = new THREE.Mesh(new THREE.SphereGeometry(100, 48, 32), m); s.add(球); const 收 = 補光(s, { 晴: 0, 陰: .3, 雨: .3, 夜: .3 }[w]); 光存[w] = PM.fromScene(s, 0, 1, 200, { size: 512, position: new THREE.Vector3(7.2, 0, 7) }).texture; 收(); h.dispose(); m.dispose(); 球.geometry.dispose();
  },
};
const 停位 = () => 款.停[現景] ?? [7.2, 0, 0];
async function 換景(哪, w = 天氣) {
  const 號 = ++換號, 鍵 = 哪 === '戶外' ? w : 哪, 首 = 哪 === '騎樓' && !光存.騎樓; try { await 備[哪](w); } catch { return 說('場景載不進來，請再按一次'); }
  if (號 !== 換號) return; if (首 && !盤開) 盤開 = '場景'; 拍影(); const 新來 = 現景 !== 哪;
  現景 = 哪; 天氣 = w; const B = 景表[鍵], 外 = 哪 === '戶外'; 房.visible = 哪 === '展示間'; 野.visible = 外; 店.visible = 哪 === '騎樓';
  景.environment = 光存[鍵]; 景.environmentIntensity = B.環; 圖.toneMappingExposure = B.曝; 共.uShade.value = B.影; 共.uW.value = B.濕; 共.uLamp.value = B.燈; 共.uRef.value = 哪 === '展示間' || B.濕 ? 1 : 0;
  const [向, 色, 強] = B.主光; 主向.set(...向).normalize().multiplyScalar(70); 對燈(); 主燈.color.setRGB(...色); 主燈.intensity = 強;
  if (外) { 天料.uniforms.tP.value = 背存[w].p; 野地.uniforms.tB.value = 背存[w].糊; 野地.uniforms.uSun.value.set(向[0], 向[1], 0).normalize().setZ(w === '晴' ? 1.1 : .25); 雨絲.visible = !!B.濕; }
  if (哪 === '騎樓' && 新來 || !放得下()) 放車(...停位()); 守人();      // 場景大小不同，換過去放不下就回原位；騎樓一律先停在店前路邊
  圖.shadowMap.needsUpdate = 倒髒 = 髒 = true; 畫鈕();
}
function 拍影() {
  if (靜.matches || !開場了) return; const c = $('影'), g = $('畫'); 畫一張(); c.width = g.width; c.height = g.height; c.getContext('2d').drawImage(g, 0, 0);
  c.className = ''; c.style.opacity = 1; c.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(() => { c.className = '淡'; c.style.opacity = 0; }));
}

// ── 顏色 ──
const 四色 = c => [c.主, ...c.彩 ?? []];
const 讀漆 = () => ({ 色: 漆名.map(n => 漆料[n].color.toArray()), 粉: 漆料[漆名[0]].userData.質.value.w });
function 塗(k) { const a = 漆.從, b = 漆.到; 漆名.forEach((n, i) => { 漆料[n].color.setRGB(...a.色[i].map((v, j) => v + (b.色[i][j] - v) * k)); 漆料[n].userData.質.value.w = a.粉 + (b.粉 - a.粉) * k; }); 倒髒 = 髒 = true; }
function 換色(名) { 漆.名 = 名; 漆.從 = 讀漆(); 漆.到 = { 色: 四色(色表[名]), 粉: 色表[名].粉 }; 漆.進 = 靜.matches ? 1 : 0; if (漆.進) 塗(1); 髒 = true; 畫鈕(); }

// ── 換車：第一次選轎車才下載；顏色、開著的門各記各的，場景、天氣、模式都不動 ──
let 車號 = 0;
function 用車(名) {
  for (const k of Object.values(車表)) if (k.組) k.組.visible = k.名 === 名; 款 = 車表[名]; ({ D, 質, 陣, 批, 漆料, 全列, 合, 漆, 漆名, 色表 } = 款); document.body.dataset.車 = 名; $('畫').setAttribute('aria-label', `可以轉動的${名}立體模型，方向鍵也能轉`);
  for (const o of 房.children) if (o.userData.台) o.visible = o.userData.台 === 名;
  共.uCx.value.set(款.心x, 款.燈移, 款.台); 質.地影.forEach((g, i) => 共.uG.value[i].set(...g.心, ...g.半)); 共.uGk.value.fill(0); 車燈.forEach((l, i) => { l.userData.有 = i < 款.燈.length; if (l.userData.有) l.position.set(...款.燈[i]); });
  const c = 主燈.shadow.camera; c.left = c.bottom = -款.影寬; c.right = c.top = 款.影寬; c.near = 10; c.far = 130; c.updateProjectionMatrix();
}
async function 載轎車(報) {
  const [d, 檔] = await Promise.all([拿('圖/轎車.json').then(r => r.json()), 收檔('圖/轎車.glb', 1.7e6, 報)]), k = 車表.轎車, n = d.件.length; Object.assign(k, { D: d, 質: 轎車質, P: d.件.flatMap(p => p.家), Q: d.件.flatMap(() => [1, 0, 0, 0]), U: new Float64Array(n), 漆: { 名: '原色', 進: 1 }, 合: {} });
  d.件.forEach((p, i) => { if (p.鉸鏈) k.合[p.名] = { 度: 0, 進: 0, 要: 0, 件: [i], 表: { 點: p.鉸鏈.點, 軸: p.鉸鏈.軸, 角: p.鉸鏈.角度 * Math.PI / 180, 秒: 1.3 } }; });
  const 鉸 = Object.keys(k.合), 門 = 鉸.filter(x => x !== '引擎蓋'); k.受光 = d.件.map(p => k.合[p.名] ? [p.名] : /^引擎室|^前葉子板|^雨刷/.test(p.名) ? ['引擎蓋'] : /[左右]$/.test(p.名) ? 門.filter(x => x[0] === p.名.at(-1)) : 門);
  await 載車(檔, k); const c = k.色表.原色; k.漆料.車漆.color.setRGB(...c.主); k.漆料.車漆.userData.質.value.w = c.粉; k.組.visible = true; const 等 = 圖.compileAsync(k.組, 眼, 景); k.組.visible = 款 === k; await 等; k.好 = true;
}
async function 換車(名) {
  const 號 = ++車號, 首 = !車表[名].好; if (名 === 款.名) { if ($('盤').querySelector('progress')) { 盤開 = null; 畫鈕(); } return; }
  if (首) { try { await (車表[名].載 ??= 載轎車(載條(名))); } catch (e) { console.warn(e); 車表[名].載 = null; return 號 === 車號 && 說('轎車載不進來，請再按一次'); } if (號 !== 車號) return; }
  if (移) 完移(); 拍影(); 盤開 = null; 自動 = 開到 = 轉到 = null; if (款 === 車表.重機) { 看 = '整台'; 座開 = false; 合.座墊.度 = 合.座墊.進 = 0; 設開(0); }
  用車(名); 擺(); 放車(位.x, 位.y, 位.角); if (!放得下()) 放車(...停位()); 好位 = { ...位 }; 讓.有 = false; 量大小(); 車心(控.target); if (式 === '拍照') 站拍(); 守人(); 倒髒 = 髒 = true; 畫鈕();
  if (首 && 式 === '看車' && !靜.matches && !問.has('still')) setTimeout(() => { if (款.名 === '轎車' && 式 === '看車' && !自動 && !Object.values(合).some(h => h.要)) 播(); }, 1500);
}
// 轎車的門和引擎蓋：要＝想開（1）或想關（0），每一格慢慢轉過去
const 是門 = k => k.endsWith('車門'), 門開著 = 門 => Object.entries(合).some(([k, h]) => 是門(k) === 門 && h.要), 設門 = (門, v) => { for (const [k, h] of Object.entries(合)) if (是門(k) === 門) h.要 = v; };
function 按開合(做) { 自動 = null; 做(); 髒 = true; 畫鈕(); }

// ── 動 ──
let 髒 = true, 開場了 = false, 自動 = null, 開到 = null, 轉到 = null, 座開 = false, 蓋 = 170;
const 停自動 = () => { 自動 = null; 畫鈕(); }, 設開 = v => { 開 = Math.min(1, Math.max(0, v)); $('開').value = 開 * 100; $('開').setAttribute('aria-valuetext', `拆開百分之${Math.round(開 * 100)}`); 擺(); 髒 = true; };
function 播() {
  if (自動) return 停自動(); if (款 === 車表.轎車) { 設門(true, 0); 設門(false, 0); 自動 = { 步: 0, 等: 0 }; return 畫鈕(); }
  座開 = false; 開到 = null; 自動 = 靜.matches ? null : { 段: 開 > .98 ? '合' : '開', 等: 0 }; if (靜.matches) 設開(開 > .5 ? 0 : 1); 畫鈕(); }
function 走自動(差) {      // 慢慢拆開、停一下、裝回，做完一輪就停
  if (款 === 車表.轎車) {      // 四門全開、開引擎蓋、停一下，再關上
    const a = 自動; if (Object.values(合).some(h => h.進 !== h.要) || (a.等 -= 差) > 0) return; const 做 = [[true, 1, .5], [false, 1, 2.2], [false, 0, .3], [true, 0, 0]][a.步++]; if (!做) return 停自動(); 設門(做[0], 做[1]); a.等 = 做[2]; return 畫鈕();
  }
  const a = 自動, 速 = 差 / 12, 緩 = Math.min(1, .25 + 6 * Math.min(開, 1 - 開));
  if (a.等 > 0) { a.等 -= 差; return; }
  if (a.段 === '開') { 設開(開 + 速 * 緩); if (開 >= .999) { 設開(1); a.段 = '合'; a.等 = 2.5; } } else { 設開(開 - 速 * 緩); if (開 <= .001) { 設開(0); 停自動(); } }
}
function 換看(v) { if (v === 看) return; 拍影(); 看 = v; 自動 = 開到 = null; 座開 = false; 合.座墊.度 = 0; 設開(0); 畫鈕(); }
function 按座墊() {
  if (看 === '引擎') 換看('整台'); 座開 = !座開; 自動 = null; 開到 = 開 > 0 ? 0 : null;
  if (座開) { const d = _v.copy(眼.position).sub(控.target); 轉到 = { 方: Math.atan2(d.x, -d.y), 要: -28 * Math.PI / 180, 仰: Math.asin(d.z / d.length()), 要仰: 24 * Math.PI / 180, 進: 靜.matches ? 1 : 0 }; }
  畫鈕(); 髒 = true;
}
let 前 = 0, 幀 = [], 量 = 0, 比例 = Math.min(devicePixelRatio, 1.75), 頂比 = 比例, 靜止 = 0, 清 = false;
function 跑(現) {
  requestAnimationFrame(跑); const 差 = Math.min(.1, (現 - 前) / 1000), 真差 = 現 - 前; 前 = 現; if (!開場了 || document.hidden) return;
  if (自動) 走自動(差);
  if (開到 !== null) { const d = 開到 - 開, s = 差 / 1.4; 設開(靜.matches || Math.abs(d) <= s ? 開到 : 開 + Math.sign(d) * s); if (開 === 開到) 開到 = null; }
  let 動了 = false; for (const h of Object.values(合)) { const 要 = h.要 ?? (座開 && 開 === 0 ? 1 : 0); if (h.進 !== 要) { h.進 = 靜.matches ? 要 : Math.min(1, Math.max(0, h.進 + Math.sign(要 - h.進) * 差 / h.表.秒 / (自動 ? 2 : 1))); h.度 = ss(h.進); 動了 = true; } } if (動了) { 擺(); 髒 = true; }
  if (漆.進 < 1) { 漆.進 = Math.min(1, 漆.進 + 差 / .7); 塗(ss(漆.進)); }
  if (轉到 && 開到 === null) { const r = 轉到; r.進 = Math.min(1, r.進 + 差 / 1.1); const k = ss(r.進), 差角 = Math.atan2(Math.sin(r.要 - r.方), Math.cos(r.要 - r.方)); 站((r.方 + 差角 * k) * 180 / Math.PI, (r.仰 + (r.要仰 - r.仰) * k) * 180 / Math.PI); if (r.進 === 1) 轉到 = null; 髒 = true; }
  if (式 === '走動') 走(差);
  else { const 高 = Math.max(.1, 控.target.z - .7), 距 = 眼.position.distanceTo(控.target); 控.maxPolarAngle = Math.min(Math.PI / 2 + .06, 距 > 高 ? Math.acos(-高 / 距) : 2); 控.minPolarAngle = .35;      // 不要鑽到地板下
  if (讓.有 && 眼.position.equals(讓.後)) 眼.position.copy(讓.原); 讓.有 = false;      // 被牆擋住時先回到沒被擋的位置再轉，離開牆邊就會自己退回去
  離車(); if (!移 && 控.update()) 倒髒 = 髒 = true;
  if (!移 && (式 === '拍照' || 現景 === '騎樓') && 守鏡()) 倒髒 = 髒 = true; }
  if (現景 === '騎樓' && !靜.matches && 式 !== '拍照' && 煙近()) { 共.uT.value = (共.uT.value + 差) % 600; 髒 = true; }
  const 下雨 = 共.uW.value > 0 && !靜.matches && 式 !== '拍照';      // 拍照時雨停在半空中，才拍得清楚
  if (下雨) { 共.uT.value = (共.uT.value + 差) % 600; 髒 = true; }
  if (髒) {
    if (清) { 清 = false; 量大小(); 髒 = true; }
    髒 = false; 靜止 = 0; 畫一張(); 幀.push(真差); if (幀.length > 40) 幀.shift();
    if (幀.length === 40 && 現 - 量 > 1200) {      // 太慢就把畫面畫粗一點，夠快再慢慢加回來
      const f = 1000 / (幀.slice().sort((a, b) => a - b)[20]); 展.格率 = f; 量 = 現; if (問.has('fps')) { $('格率').hidden = false; $('格率').textContent = `${f.toFixed(0)} 張/秒 × ${比例.toFixed(2)}`; }
      if (f < 27 && 比例 > .55 && !問.has('fix')) { 比例 = Math.max(.55, 比例 * .84); 幀 = []; 量大小(); } else if (f > 55 && 比例 < 頂比 && !問.has('fix')) { 比例 = Math.min(頂比, 比例 * 1.08); 幀 = []; 量大小(); }
    }
  } else if (!清 && ++靜止 > 12 && (比例 < 頂比 || 式 === '拍照')) { 清 = true; if (比例 < 頂比) 量大小(頂比); 倒髒 = true; 畫一張(true); 髒 = false; 幀 = []; }      // 停下來就補一張清楚的
}
function 畫一張(細 = false) {
  if (式 !== '拍照') return 畫到(眼, null);
  圖.getDrawingBufferSize(_wh); 後製(眼, _wh.x, _wh.y, 細 ? 相.糊 : 0, null);      // 轉動時先不算模糊，停下來才算
}
function 畫到(鏡, 目標) {
  鏡.updateMatrixWorld(); const f = 車組.worldToLocal(_v.copy(鏡.position)).sub(_p.copy(車燈[0].position).setY(0)).normalize().x, 亮 = 共.uLamp.value * (看 === '整台' ? 1 - ss(開 * 6) : 0); for (const l of 車燈) { l.visible = l.userData.有 && 亮 > 0 && f > 0; l.scale.setScalar(3 + 6 * f); } 車燈[0].material.opacity = Math.min(1, 亮 * f * 1.1);
  if (共.uRef.value && 倒髒) {
    倒髒 = false; 倒眼.copy(鏡, false); const d = 鏡.getWorldDirection(_p); 倒眼.position.z *= -1; 倒眼.lookAt(倒眼.position.x + d.x, 倒眼.position.y + d.y, 倒眼.position.z - d.z); 倒眼.projectionMatrix.elements[9] *= -1; 倒眼.projectionMatrixInverse.copy(倒眼.projectionMatrix).invert(); 倒眼.updateMatrixWorld();
    const 藏 = []; for (const G of [房, 野, 景]) if (G.visible) for (const o of G.children) if (o.userData.地 && o.visible) { o.visible = false; 藏.push(o); }
    圖.setRenderTarget(倒圖); 圖.clear(); 圖.render(景, 倒眼); for (const o of 藏) o.visible = true;
  }
  圖.setRenderTarget(目標); 圖.render(景, 鏡); 圖.setRenderTarget(null);
}
const _wh = new THREE.Vector2(), 量倒 = (w, h) => { 共.uS.value.set(w, h); 倒圖.setSize(Math.ceil(w / 3), Math.ceil(h / 3)); 倒髒 = true; };
function 量大小(r = 比例) {
  const w = innerWidth, h = innerHeight, 豎 = w < h; 蓋 = 豎 ? $('台').offsetHeight : h > 480 ? $('台').offsetHeight : 0; 圖.setPixelRatio(r); 圖.setSize(w, h, false); 圖.getDrawingBufferSize(_wh); 量倒(_wh.x, _wh.y); 眼.aspect = w / h;
  if (式 === '走動') { 眼.fov = 豎 ? 62 : 50; 眼.setViewOffset(w, h, 0, 0, w, h); }
  else if (式 === '拍照') { const k = 幕框(), F = 相.焦 / 36 * Math.max(k.w, k.h); 眼.fov = 2 * Math.atan(h / 2 / F) * 180 / Math.PI; 眼.setViewOffset(w, h, w / 2 - k.x - k.w / 2, h / 2 - k.y - k.h / 2, w, h); Object.assign($('幕').style, { left: k.x + 'px', top: k.y + 'px', width: k.w + 'px', height: k.h + 'px' }); }
  else { 眼.fov = 豎 ? 款 === 車表.轎車 ? 58 : 38 : 30; 眼.setViewOffset(w, h, 0, 蓋 / 2 - (豎 ? h * .03 : 0), w, h); }
  眼.updateProjectionMatrix(); 對鏡(); 倒髒 = 髒 = true;
}

// ── 拍照：先畫到貼圖（連深度），再用深度做背景模糊 ──
const 相 = { 焦: 50, 糊: 45, 亮: 0, 比: innerWidth < innerHeight ? '1:1' : '16:9', 格: false }, 比表 = { '16:9': [16, 9], '1:1': [1, 1], '9:16': [9, 16] };
function 幕框() {      // 照片在螢幕上的範圍；看車時就是按鈕上面那一塊
  const W = innerWidth, H = innerHeight; if (式 !== '拍照') return { x: 0, y: 0, w: W, h: H - 蓋 };
  const 上 = 64, 下 = $('台').offsetHeight + 8, 側 = 12, [a, b] = 比表[相.比], s = Math.min((W - 側 * 2) / a, Math.max(80, H - 上 - 下) / b), w = a * s, h = b * s; return { x: (W - w) / 2, y: 上 + (H - 上 - 下 - h) / 2, w, h };
}
const 後料 = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { tC: { value: null }, tD: { value: null }, uP: { value: new THREE.Vector4() }, uE: { value: new THREE.Vector4() } }, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `
  varying vec2 vU; uniform sampler2D tC, tD; uniform vec4 uP, uE;      // uP＝車子最近、最遠、模糊半徑（畫素）、亮度倍數；uE＝鏡頭近、遠、畫素大小
  float dep(vec2 u) { float z = textureLod(tD, u, 0.).r * 2. - 1.; return 2. * uE.x * uE.y / (uE.y + uE.x - z * (uE.y - uE.x)); }
  float coc(float d) { return clamp(d > uP.y ? (d - uP.y) / d * 1.15 : d < uP.x ? (uP.x - d) / d * .9 : 0., 0., 1.) * uP.z; }      // 整台車都在清楚的範圍裡，車後車前才糊
  vec3 lin(vec3 c) { c = clamp(c, 0., 1.); c = pow(c, vec3(2.2)); return c / (1.06 - .92 * max(c.r, max(c.g, c.b))); }      // 亮點還原得比白還亮，糊開才像鏡頭的光斑
  void main() {
    vec4 c0 = textureLod(tC, vU, 0.); vec3 c = c0.rgb;
    if (uP.z > .5) {
      float d0 = dep(vU), r0 = coc(d0), w = 1.; vec3 s = lin(c); float turn = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832;
      for (int i = 1; i < 72; i++) { float R = sqrt(float(i) / 72.) * uP.z, a = float(i) * 2.39996 + turn * .18; vec2 u = vU + vec2(cos(a), sin(a)) * R * uE.zw; float d = dep(u), r = coc(d); if (d > d0) r = min(r, r0 * 1.2); float m = smoothstep(R - 1.5, R + 1.5, r); s += lin(textureLod(tC, u, 0.).rgb) * m; w += m; }
      s /= w; float M = max(s.r, max(s.g, s.b)); s *= 1.06 / (1. + .92 * M); c = pow(max(s, 0.), vec3(1. / 2.2)); }
    vec3 q = pow(max(c, 0.), vec3(2.2)) * uP.w; float M = max(q.r, max(q.g, q.b)); if (M > .8) q *= (1. - .04 / (M - .8 + .2)) / M; c = pow(q, vec3(1. / 2.2));
    gl_FragColor = vec4(c, 1.); }` }), 後景 = new THREE.Scene(), 後眼 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), 後料); m.frustumCulled = false; 後景.add(m); }
let 暫 = null;
function 後製(鏡, w, h, 糊, 目標) {
  if (暫 && (暫.width !== w || 暫.height !== h)) { 暫.depthTexture.dispose(); 暫.dispose(); 暫 = null; }
  if (!暫) { 暫 = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType), colorSpace: THREE.SRGBColorSpace }); 暫.isXRRenderTarget = true; }      // 這個旗標讓 three 畫到貼圖時也做色調處理，跟平常看到的一樣
  畫到(鏡, 暫); let 近 = 1e9, 遠 = 0; const 向 = 鏡.getWorldDirection(_p);
  for (const x of [擋.x, 擋.z]) for (const y of [擋.y, 擋.w]) { const d = _v.set(x, y, 5).applyMatrix4(車組.matrix).sub(鏡.position).dot(向); 近 = Math.min(近, d); 遠 = Math.max(遠, d); }
  const 高 = 目標 ? h : h * 幕框().h / innerHeight, u = 後料.uniforms; u.tC.value = 暫.texture; u.tD.value = 暫.depthTexture; u.uP.value.set(Math.max(1.5, 近 - .5), Math.max(2, 遠 + .5), 糊 / 100 * 高 * .032 * Math.sqrt(相.焦 / 50), 2 ** (相.亮 / 50)); u.uE.value.set(鏡.near, 鏡.far, 1 / w, 1 / h);
  圖.setRenderTarget(目標); 圖.render(後景, 後眼); 圖.setRenderTarget(null);
}
async function 快門() {
  if ($('快門').disabled) return; if (移) 完移(); $('快門').disabled = true; $('照話').textContent = '';
  if (!靜.matches) { $('閃').className = ''; $('閃').offsetWidth; $('閃').className = '亮'; }
  try {
    await new Promise(r => setTimeout(r, 40)); const [a, b] = 比表[相.比], 長 = Math.min(matchMedia('(pointer: coarse)').matches ? 1920 : 2560, 圖.capabilities.maxTextureSize), k = 長 / Math.max(a, b), w = Math.round(a * k), h = Math.round(b * k);
    const 鏡 = new THREE.PerspectiveCamera(2 * Math.atan(b / Math.max(a, b) * 18 / 相.焦) * 180 / Math.PI, w / h, 眼.near, 眼.far); 鏡.up.set(0, 0, 1); 鏡.position.copy(眼.position); 鏡.quaternion.copy(眼.quaternion);
    const 出 = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }), 素 = new Uint8ClampedArray(w * h * 4); 量倒(w, h); 後製(鏡, w, h, 相.糊, 出); await 圖.readRenderTargetPixelsAsync(出, 0, 0, w, h, 素); 出.dispose(); 暫.depthTexture.dispose(); 暫.dispose(); 暫 = null; 量大小();
    const 布 = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = 布.getContext('2d'), 列 = w * 4, 正 = new Uint8ClampedArray(素.length); for (let y = 0; y < h; y++) 正.set(素.subarray((h - 1 - y) * 列, (h - y) * 列), y * 列);
    x.putImageData(new ImageData(正, w, h), 0, 0); const 字 = Math.round(長 / 90); x.font = `500 ${字}px "Noto Sans TC", "Microsoft JhengHei", sans-serif`; x.textAlign = 'right'; x.textBaseline = 'bottom'; x.shadowColor = 'rgba(0,0,0,.75)'; x.shadowBlur = 字 * .5; x.fillStyle = 'rgba(255,255,255,.92)'; x.fillText('© 尤達研究工作室（Yoda Research）', w - 字, h - 字 * .8);
    const 檔 = await new Promise((o, x) => 布.toBlob(b => b ? o(b) : x(new Error('存不了')), 'image/png')), 時 = new Date(), 補 = n => String(n).padStart(2, '0'), l = Object.assign(document.createElement('a'), { href: URL.createObjectURL(檔), download: `${款.名}照片_${補(時.getMonth() + 1)}${補(時.getDate())}_${補(時.getHours())}${補(時.getMinutes())}${補(時.getSeconds())}.png` }); l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 60000);
    $('照話').textContent = `存好了，在「下載」裡（${w}×${h}）`;
  } catch (e) { console.warn(e); 量大小(); $('照話').textContent = '這張沒拍成，請再按一次'; }
  $('快門').disabled = false; 髒 = true;
}

// ── 走動：眼睛離地 1.6 公尺，撞到牆和車會沿著邊滑開 ──
let 式 = '看車', 移 = false; const 人 = { x: 0, y: 0, 向: 0, 俯: 0, 階: 0, 桿: [0, 0] }, 鍵 = new Set(), 身 = 3.2;
const 界 = () => 界表[現景].走, 肩 = 2.2, 好人 = { x: 0, y: 0 };
const 卡 = (x, y) => 現景 === '騎樓' && 店資.撞.some(([a, b, c, d]) => Math.hypot(x - Math.min(c, Math.max(a, x)), y - Math.min(d, Math.max(b, y))) < 肩 - .01);      // 站在這裡會不會碰到牆、柱、桌台
const 煙近 = () => 店資.煙.some(p => _v.fromArray(p).distanceTo(眼.position) < 62 && _v.project(眼).z < 1 && Math.abs(_v.x) < 1.2 && Math.abs(_v.y) < 1.4);
function 守人() {
  守車(); if (現景 !== '騎樓') return;
  for (let k = 0; k < 3; k++) { for (const [a, b, c, d] of 店資.撞) { const x = Math.min(c, Math.max(a, 人.x)), y = Math.min(d, Math.max(b, 人.y)), dx = 人.x - x, dy = 人.y - y, L = Math.hypot(dx, dy); if (L >= 肩) continue; if (L > 0) { 人.x = x + dx / L * 肩; 人.y = y + dy / L * 肩; } else { const [, p, q] = [[人.x - a, a - 肩, 人.y], [c - 人.x, c + 肩, 人.y], [人.y - b, 人.x, b - 肩], [d - 人.y, 人.x, d + 肩]].sort((u, v) => u[0] - v[0])[0]; 人.x = p; 人.y = q; } } 守車(); }
  if (卡(人.x, 人.y)) {      // 夾在兩樣東西中間：退回上一步；上一步也不行（剛換場景、車移過來）就往外一圈一圈找空位
    const x = 人.x, y = 人.y, 行 = (p, q) => { 人.x = p; 人.y = q; 守車(); return 人.x === p && 人.y === q && !卡(p, q); };
    if (!行(好人.x, 好人.y)) 找: for (let r = 2; r < 200; r += 2) for (let i = 0; i < 16; i++) if (行(x + r * Math.cos(i * .3927), y + r * Math.sin(i * .3927))) break 找;
  }
  好人.x = 人.x; 好人.y = 人.y;
}
function 守車() {
  const [a, b, c, d] = 界(); 人.x = Math.min(b, Math.max(a, 人.x)); 人.y = Math.min(d, Math.max(c, 人.y)); const p = 車組.worldToLocal(_v.set(人.x, 人.y, 0)), x0 = 擋.x - 身, x1 = 擋.z + 身, y0 = 擋.y - 身, y1 = 擋.w + 身;
  if (p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1) {      // 從最近的一邊推出來；那一邊是牆就換下一邊
    const 出 = [[p.x - x0, x0, p.y], [x1 - p.x, x1, p.y], [p.y - y0, p.x, y0], [y1 - p.y, p.x, y1]].sort((a, b) => a[0] - b[0]); for (const [, x, y] of 出) { const q = _v.set(x, y, 0).applyMatrix4(車組.matrix); if (q.x >= a - .01 && q.x <= b + .01 && q.y >= c - .01 && q.y <= d + .01) { 人.x = q.x; 人.y = q.y; break; } }
  }
}
function 走(差) {
  const 按 = (...k) => k.some(x => 鍵.has(x)) ? 1 : 0; let 前 = 按('KeyW', 'ArrowUp') - 按('KeyS', 'ArrowDown') - 人.桿[1], 橫 = 按('KeyD', 'ArrowRight') - 按('KeyA', 'ArrowLeft') + 人.桿[0]; const L = Math.hypot(前, 橫);
  if (L > .05) { if (L > 1) { 前 /= L; 橫 /= L; } const 步 = 差 * 21, c = Math.cos(人.向), s = Math.sin(人.向); for (let i = 0; i < 3; i++) { 人.x += (前 * c + 橫 * s) * 步 / 3; 人.y += (前 * s - 橫 * c) * 步 / 3; 守人(); } 倒髒 = 髒 = true; }
  const 階 = 現景 === '騎樓' && 人.y > 33 && (人.x < 35.5 || 人.x > 104) ? .8 : 0, 高 = 階 - 人.階; if (高) { 人.階 = Math.abs(高) < .02 || 靜.matches ? 階 : 人.階 + 高 * Math.min(1, 差 * 9); 髒 = true; }      // 騎樓比馬路高八公分
  const z = 16 + 人.階; 眼.position.set(人.x, 人.y, z); 眼.lookAt(人.x + Math.cos(人.向) * Math.cos(人.俯), 人.y + Math.sin(人.向) * Math.cos(人.俯), z + Math.sin(人.俯));
}
function 守鏡() {      // 拍照時鏡頭不穿牆、不鑽地
  const [a, b, c, d, 低, 頂] = 界表[現景].鏡, p = 眼.position; if (現景 === '騎樓') return 讓牆(a, b, c, d, 低, 頂); const x = Math.min(b, Math.max(a, p.x)), y = Math.min(d, Math.max(c, p.y)), z = Math.min(頂, Math.max(低, p.z)); if (Math.abs(x - p.x) + Math.abs(y - p.y) + Math.abs(z - p.z) < .001) return false; p.set(x, y, z); 眼.lookAt(控.target); return true;
}
// 騎樓東西多：從車子往鏡頭拉一條線，碰到牆、柱、棚子就停在它前面；太擠就把鏡頭抬高
const 讓 = { 有: false, 原: new THREE.Vector3(), 後: new THREE.Vector3(), 靶: new THREE.Vector3(7.2, 0, 5.6) }, 寬盒 = 1.6;
const 在盒 = (p, b, m = 0) => p.x > b[0] - m && p.x < b[3] + m && p.y > b[1] - m && p.y < b[4] + m && p.z > b[2] - m && p.z < b[5] + m;
function 通到(T, d) {      // T 往 d 走，走到第幾成會碰到東西（1＝一路暢通）
  let 近 = 1; for (const b of 店資.擋) { if (在盒(T, b, 寬盒)) continue; let 進 = 0, 出 = 近; for (let k = 0; k < 3 && 進 <= 出; k++) { const o = T.getComponent(k), v = d.getComponent(k), lo = b[k] - 寬盒, hi = b[k + 3] + 寬盒; if (Math.abs(v) < 1e-9) { if (o < lo || o > hi) 出 = -1; continue; } const p = (lo - o) / v, q = (hi - o) / v; 進 = Math.max(進, Math.min(p, q)); 出 = Math.min(出, Math.max(p, q)); } if (進 <= 出) 近 = Math.min(近, 進); } return 近;
}
function 讓牆(a, b, c, d, 低, 頂) {
  const T = 控.target, p = 眼.position; 讓.原.copy(p); if (店資.擋.some(q => 在盒(T, q)) || T.x < a || T.x > b || T.y < c || T.y > d) { p.add(讓.靶).sub(T); T.copy(讓.靶); 讓.原.copy(p); } else 讓.靶.copy(T);
  p.set(Math.min(b, Math.max(a, p.x)), Math.min(d, Math.max(c, p.y)), Math.min(頂, Math.max(低, p.z))); const v = p.clone().sub(T), 長 = v.length(), 仰 = Math.asin(v.z / 長), 方 = Math.atan2(v.y, v.x), 要 = Math.min(長, Math.max(13, 款 === 車表.轎車 ? 控.minDistance : 0)); let k = 通到(T, v);
  if (k * 長 < 要) for (let e = 仰 + .1; e < 1.25; e += .1) { const w = _p.set(Math.cos(方) * Math.cos(e), Math.sin(方) * Math.cos(e), Math.sin(e)).multiplyScalar(長), j = 通到(T, w); if (j * 長 >= 要) { v.copy(w); k = j; break; } }
  p.copy(T).addScaledVector(v, k); 眼.lookAt(T); const 變 = p.distanceTo(讓.後) > .001; 讓.後.copy(p); 讓.有 = p.distanceTo(讓.原) > .001; return 變;
}
$('畫').addEventListener('wheel', () => { 讓.有 = false; }, { capture: true, passive: true });      // 滾輪從現在看到的位置開始縮放
function 換式(v) {
  if (v === 式) return; if (移) 完移(); 拍影(); 自動 = 開到 = 轉到 = null; 盤開 = null; const 舊 = 式; 式 = v; document.body.dataset.式 = v; 清 = false; $('照話').textContent = ''; 畫鈕(); 控.enabled = v !== '走動'; 控.enablePan = v === '拍照'; 控.minDistance = 0; 控.maxDistance = 1e4;
  if (v === '走動') { const c = 車心(new THREE.Vector3()), d = _p.copy(眼.position).sub(c).setZ(0).normalize(), r = (innerWidth < innerHeight ? 44 : 34) + 款.走遠; 人.x = c.x + d.x * r; 人.y = c.y + d.y * r; 守人(); 人.向 = Math.atan2(c.y - 人.y, c.x - 人.x); 人.俯 = -.22; 鍵.clear(); 量大小(); document.activeElement?.blur(); }
  else { 量大小(); 車心(控.target); if (v === '看車') { 站(36, 9); } else if (舊 === '看車') 站(32, 4); }      // 從走動切過來，就從你站的地方拍
  控.update(); if (v === '拍照') 守鏡(); 髒 = 倒髒 = true;
}

// ── 移車：直接在地上拖；放得下藍框，放不下紅框、放手就彈回上一個位置 ──
const 位 = { x: 7.2, y: 0, 角: 0 }, 線 = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ transparent: true, opacity: .95, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); 線.userData.地 = true; 線.visible = false; 線.position.z = .06; 線.matrixAutoUpdate = true; 線.renderOrder = 3; 景.add(線);
let 好位 = { ...位 };
const 四角 = () => [[擋.x, 擋.y], [擋.z, 擋.y], [擋.z, 擋.w], [擋.x, 擋.w]].map(([x, y]) => new THREE.Vector3(x, y, 0).applyMatrix4(車組.matrix));
function 撞店() {      // 車子的方框（可能斜著）有沒有壓到場景裡的東西：兩邊的四個方向都要量
  const p = 四角(), e = [[1, 0], [0, 1], [Math.cos(位.角), Math.sin(位.角)], [-Math.sin(位.角), Math.cos(位.角)]];
  return 店資.撞.some(([a, b, c, d]) => { const q = [[a, b], [c, b], [c, d], [a, d]]; return e.every(([x, y]) => { const m = p.map(v => v.x * x + v.y * y), n = q.map(([u, v]) => u * x + v * y); return Math.max(...m) > Math.min(...n) && Math.min(...m) < Math.max(...n); }); });
}
function 放得下() { const [a, b, c, d] = 界表[現景].車; if (四角().some(p => p.x < a || p.x > b || p.y < c || p.y > d) || 現景 === '騎樓' && 撞店()) return false; if (式 !== '走動') return true; const p = 車組.worldToLocal(_v.set(人.x, 人.y, 0)); return !(p.x > 擋.x - 1 && p.x < 擋.z + 1 && p.y > 擋.y - 1 && p.y < 擋.w + 1); }
function 放車(x, y, 角) {
  位.x = x; 位.y = y; 位.角 = 角; 車組.matrix.makeRotationZ(角).setPosition(x, y, 0).multiply(_m.makeTranslation(-款.心x, 0, 0)); 車組.matrixWorldNeedsUpdate = true; 車組.updateMatrixWorld(true); 共.uCar.value.set(x, y, Math.cos(角), Math.sin(角)); 對燈(); 畫框(); $('轉向').value = Math.round(角 * 180 / Math.PI); 倒髒 = 髒 = true;
}
function 畫框() {
  線.visible = 移; if (!移) return; const 行 = 放得下(), p = 四角(), 心 = p[0].clone().add(p[2]).multiplyScalar(.5), 外 = p.map(q => q.clone().addScaledVector(_p.copy(q).sub(心).normalize(), 1.5)), v = []; 線.material.color.set(行 ? 0x3aa0ff : 0xff3b30);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; for (const q of [p[i], 外[i], 外[j], p[i], 外[j], p[j]]) v.push(q.x, q.y, 0); } 線.geometry.dispose(); 線.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); 線.frustumCulled = false; $('移話').textContent = 行 ? '按住地面拖，車子跟著走' : '這裡放不下'; $('移話').className = 行 ? '' : '壞';
}
function 放手() { if (放得下()) 好位 = { ...位 }; else { 放車(好位.x, 好位.y, 好位.角); $('移話').textContent = '放不下，已退回剛才的位置'; } }
function 開移() { 移 = true; 盤開 = null; 好位 = { ...位 }; 控.enabled = false; 清 = false; 畫框(); 畫鈕(); 髒 = true; }
function 完移() { 放手(); 移 = false; 畫框(); 控.enabled = 式 !== '走動'; if (式 === '拍照') { 拍影(); 對鏡(); } 守人(); 畫鈕(); 倒髒 = 髒 = true; }
{ // 點一下車門或引擎蓋，單獨開關那一片；拖曳轉動不算
  const 射 = new THREE.Raycaster(), c = $('畫'); let 起 = null;
  c.addEventListener('pointerdown', e => { 起 = e.isPrimary && e.button === 0 && !盤開 && !移 && 款 === 車表.轎車 ? { x: e.clientX, y: e.clientY, 時: e.timeStamp } : null; }, true);
  c.addEventListener('pointerup', e => { const a = 起; 起 = null; if (!a || !e.isPrimary || e.timeStamp - a.時 > 500 || Math.hypot(e.clientX - a.x, e.clientY - a.y) > 7) return; const k = 點到(射, e.clientX, e.clientY); if (合[k]) 按開合(() => { 合[k].要 = 合[k].要 ? 0 : 1; }); });
}
function 點到(射, x, y) {      // 螢幕上這一點是哪個零件
  射.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), 眼); const h = 射.intersectObjects(批, false)[0]; return h && D.件[h.object.userData.件.find(([例]) => 例 === h.batchId)[1]].名;
}
{ // 畫面上的拖曳：移車時拖車，走動時轉頭
  const 射 = new THREE.Raycaster(), 平 = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), 指 = new Map(), c = $('畫');
  const 落地 = e => { 射.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), 眼); const p = 射.ray.intersectPlane(平, new THREE.Vector3()); return p && p.distanceTo(眼.position) < 260 ? p : null; };
  c.addEventListener('pointerdown', e => { if (盤開) { 盤開 = null; 畫鈕(); } if (!移 && 式 !== '走動') return; c.setPointerCapture(e.pointerId); 指.set(e.pointerId, { x: e.clientX, y: e.clientY, 地: 移 && 落地(e) }); });
  c.addEventListener('pointermove', e => { const p = 指.get(e.pointerId); if (!p) return;
    if (移) { const q = 落地(e); if (q && p.地 && 指.size === 1) 放車(位.x + q.x - p.地.x, 位.y + q.y - p.地.y, 位.角); p.地 = q; }
    else { const k = 眼.fov * Math.PI / 180 / innerHeight * 1.25; 人.向 += (e.clientX - p.x) * k; 人.俯 = Math.min(1.1, Math.max(-1.2, 人.俯 + (e.clientY - p.y) * k)); 倒髒 = 髒 = true; } p.x = e.clientX; p.y = e.clientY; });
  const 放 = e => { if (指.delete(e.pointerId) && 移 && !指.size) 放手(); }; c.addEventListener('pointerup', 放); c.addEventListener('pointercancel', 放);
  const 桿 = $('桿'), 頭 = 桿.firstElementChild, 推 = e => { const b = 桿.getBoundingClientRect(), R = b.width / 2; let x = (e.clientX - b.left - R) / (R * .7), y = (e.clientY - b.top - R) / (R * .7); const L = Math.max(1, Math.hypot(x, y)); 人.桿 = [x / L, y / L]; 頭.style.translate = `${人.桿[0] * R * .6}px ${人.桿[1] * R * .6}px`; }, 鬆 = () => { 人.桿 = [0, 0]; 頭.style.translate = '0 0'; };
  桿.addEventListener('pointerdown', e => { 桿.setPointerCapture(e.pointerId); 推(e); }); 桿.addEventListener('pointermove', e => 桿.hasPointerCapture(e.pointerId) && 推(e)); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) 桿.addEventListener(n, 鬆);
  addEventListener('keydown', e => { if (式 === '走動' && /^(Key[WASD]|Arrow)/.test(e.code) && !e.ctrlKey && !e.metaKey && e.target.type !== 'range') { 鍵.add(e.code); e.preventDefault(); } }); addEventListener('keyup', e => 鍵.delete(e.code)); addEventListener('blur', () => 鍵.clear());
}

// ── 按鈕 ──
let 盤開 = null; const 說 = s => { $('盤').hidden = false; $('盤').textContent = s; 盤開 = null; };
const 盤 = {
  顏色: () => Object.entries(色表).map(([k, c]) => { const b = document.createElement('button'), i = document.createElement('i'); b.className = '色'; i.style.background = c.圓; b.append(i, k); b.ariaPressed = k === 漆.名; b.onclick = () => 換色(k); return b; }),
  換車: () => Object.keys(車表).map(k => 選鈕(k, k === 款.名, () => 換車(k))),
  場景: () => [['展示間', '展示間'], ['戶外', '戶外公路'], ['騎樓', '騎樓小吃店']].map(([k, 名]) => 選鈕(名, k === 現景, () => 換景(k))),
  鏡頭: () => {
    const 滑 = (名, k, 小, 大, 步, 寫) => { const l = document.createElement('label'), i = Object.assign(document.createElement('input'), { type: 'range', min: 小, max: 大, step: 步, value: 相[k] }), o = document.createElement('output'); const 更 = () => { o.textContent = 寫(相[k]); i.setAttribute('aria-valuetext', o.textContent); }; i.oninput = () => { 相[k] = +i.value; 更(); 清 = false; 量大小(); }; 更(); l.className = '滑'; l.append(名, i, o); return l; };
    const 比 = document.createElement('div'); 比.className = '比'; 比.append(...Object.keys(比表).map(k => 選鈕(k, k === 相.比, () => { 相.比 = k; 量大小(); 站拍(); 畫鈕(); })), 選鈕('格線', 相.格, () => { 相.格 = !相.格; $('幕').classList.toggle('格', 相.格); 畫鈕(); }));
    const 說明 = document.createElement('p'); 說明.textContent = '轉動時先看清楚的，停下來才會出現背景模糊'; return [滑('焦段', '焦', 20, 135, 1, v => v + ' mm'), 滑('背景模糊', '糊', 0, 100, 1, v => v ? v + '%' : '關'), 滑('亮度', '亮', -100, 100, 5, v => (v > 0 ? '+' : '') + v), 比, 說明]; },
  天氣: () => Object.entries(天氣名).map(([k, 名]) => 選鈕(名, k === 天氣, () => 換景('戶外', k))),
};
const 站拍 = () => { const d = 眼.position.clone().sub(控.target), 長 = d.length(); 眼.position.copy(控.target).addScaledVector(d, 退 / 長); 守鏡(); 髒 = 倒髒 = true; };      // 換比例後退到整台剛好進得去
const 選鈕 = (名, 中, 做) => { const b = document.createElement('button'); b.textContent = 名; b.ariaPressed = 中; b.onclick = 做; return b; };
let 上盤 = '';
function 畫鈕() {
  $('播').ariaPressed = !!自動; const 轎 = 款 === 車表.轎車; $('播').ariaLabel = 自動 ? '暫停' : 轎 ? '播放開門動畫' : '播放拆開動畫'; for (const [i, 門, 名] of [['車門', true, '門'], ['引蓋', false, '引擎蓋']]) { const 開著 = 轎 && 門開著(門); $(i).ariaPressed = 開著; $(i).lastElementChild.textContent = (開著 ? '關' : 門 ? '開' : '') + 名; } $('現色').style.background = 色表[漆.名].圓; $('座墊').ariaPressed = 座開; $('座墊').lastElementChild.textContent = 座開 ? '蓋座墊' : '掀座墊';
  $('看').ariaPressed = 看 === '引擎'; $('看').lastElementChild.textContent = 看 === '引擎' ? '看整台' : '看引擎'; $('移列').hidden = !移; document.body.classList.toggle('讓', 移 || !!盤開);      // 有面板打開時搖桿先收起來
  for (const b of document.querySelectorAll('.移鈕')) b.ariaPressed = 移;
  for (const b of document.querySelectorAll('[data-式]')) b.ariaPressed = b.dataset.式 === 式;
  const 天鈕 = document.querySelector('[data-盤=天氣]'); 天鈕.hidden = 現景 !== '戶外'; if (天鈕.hidden && 盤開 === '天氣') 盤開 = null;
  for (const b of document.querySelectorAll('[data-盤]')) b.ariaExpanded = b.dataset.盤 === 盤開;
  const 新 = [盤開, 款.名, 漆.名, 現景, 天氣, 相.比, 相.格].join(); if (新 === 上盤) return; const 顆 = () => [...$('盤').querySelectorAll('button, input')], 焦 = 顆().indexOf(document.activeElement); 上盤 = 新; $('盤').hidden = !盤開; $('盤').replaceChildren(...盤開 ? 盤[盤開]() : []); if (焦 >= 0) 顆()[焦]?.focus();      // 重畫後鍵盤焦點留在原來那顆
}
for (const b of document.querySelectorAll('[data-盤]')) b.onclick = () => { 盤開 = 盤開 === b.dataset.盤 ? null : b.dataset.盤; 畫鈕(); };
for (const b of document.querySelectorAll('[data-式]')) b.onclick = () => 換式(b.dataset.式);
for (const b of document.querySelectorAll('.移鈕')) b.onclick = () => 移 ? 完移() : 開移();
$('看').onclick = () => 換看(看 === '引擎' ? '整台' : '引擎'); $('快門').onclick = 快門; $('歸位').onclick = () => { 放車(...停位()); 放手(); };
$('轉向').oninput = e => 放車(位.x, 位.y, e.target.value * Math.PI / 180); $('轉向').onchange = 放手;
$('車門').onclick = () => 按開合(() => 設門(true, 門開著(true) ? 0 : 1)); $('引蓋').onclick = () => 按開合(() => 設門(false, 門開著(false) ? 0 : 1)); $('播').onclick = 播; $('座墊').onclick = 按座墊;
$('開').oninput = e => { 自動 = 開到 = null; if (座開) { 座開 = false; } if (合.座墊.進) { 合.座墊.進 = 合.座墊.度 = 0; } 設開(e.target.value / 100); 畫鈕(); };
控.addEventListener('start', () => { 轉到 = null; if (盤開) { 盤開 = null; 畫鈕(); } });
addEventListener('keydown', e => {
  if (e.key === 'Escape' && 盤開) { const b = document.querySelector(`[data-盤=${盤開}]`); 盤開 = null; 畫鈕(); b.focus(); }
  const 轉 = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key]; if (e.target !== $('畫') || !轉 || 式 === '走動' || 移) return; e.preventDefault(); 轉到 = null;
  const d = _v.copy(眼.position).sub(控.target), 長 = d.length(), a = Math.atan2(d.x, -d.y) * 180 / Math.PI + 轉[0], g = Math.min(70, Math.max(-2, Math.asin(d.z / 長) * 180 / Math.PI + 轉[1])), 舊 = 退; 退 = 長; 站(a, g); 退 = 舊; 髒 = 倒髒 = true;
});
圖.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); 開場了 = false; $('載入').classList.remove('完'); 進(0, '畫面中斷了，請重新整理'); });

// ── 開場 ──
const 展 = { get 開() { return 開; }, get 自動() { return !!自動; }, get 批() { return 批; }, get 漆料() { return 漆料; }, get 合() { return 合; }, get 車() { return 款.名; }, get D() { return D; }, 換車, 播, 點到: (x, y) => 點到(new THREE.Raycaster(), x, y), 陣: () => 陣, 世界: () => 陣.map(m => new THREE.Matrix4().multiplyMatrices(車組.matrix, m)), get 比例() { return 比例; }, get 式() { return 式; }, 圖, 控, 眼, 站, 設開, 位, 人, 相, 擋, 車組, 換式, 放車, 放得下, 放手, 卡, 在盒, get 店資() { return 店資; }, get 現景() { return 現景; }, 量大小, 重畫() { 髒 = 倒髒 = true; }, get 倒() { return 倒圖; }, 換景, 換色, 換看, 按座墊, 停自動, get 忙() { return !!(自動 || 款 === 車表.轎車 && Object.values(合).some(h => h.進 !== h.要) || 漆.進 < 1 || 開到 !== null || 轉到 || $('影').className === '淡' && getComputedStyle($('影')).opacity > 0); }, 量格(n = 30) { const t = performance.now(), g = 圖.getContext(), x = new Uint8Array(4); for (let i = 0; i < n; i++) { 倒髒 = true; 畫一張(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, x); } return (performance.now() - t) / n; } };
if (問.has('test')) window.展 = 展;
try {
  const [a, b, 車] = await Promise.all([拿('規格.json').then(r => r.json()), 拿('車.json').then(r => r.json()), 收檔('車.glb', 8e6, p => 進(p * .8))]);
  規 = a; D = b; 質 = 規.質感; const 影數 = Math.max(質.地影.length, 轎車質.地影.length); 共.uG.value = Array.from({ length: 影數 }, () => new THREE.Vector4(0, 0, 1, 1)); 共.uGk.value = Array(影數).fill(0);
  Object.assign(車表.重機, { D, 質, 地影件: 質.地影.map(g => D.件.findIndex(p => p.名 === g.件)), 漆: { 名: '原色', 進: 1 }, 合: Object.fromEntries(Object.entries(座墊表).map(([k, 表]) => [k, { 表, 度: 0, 進: 0, 件: 表.件.map(n => D.件.findIndex(p => p.名 === n)) }])) });
  算 = new 排(D, 整理({ 標示: false, 散開: .62, 飄動: 0, 轉動: .5 }, 規), 規);
  const 列 = 部件(D, 規, '引擎'), 散 = 細看(列.map(i => D.件[i])), Q = new Float64Array(D.件.length * 4); for (let i = 0; i < D.件.length; i++) Q[i * 4] = 1;
  引擎 = { 列, 散, 有: new Set(列), P: new Float64Array(D.件.length * 3), Q, U: new Float64Array(D.件.length), 底: Math.min(...列.map((i, k) => 散.件[k].家[2] - D.件[i].尺[2] / 2)) };
  const cx = (Math.min(...列.map(i => D.件[i].家[0])) + Math.max(...列.map(i => D.件[i].家[0]))) / 2, 柱 = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.6, 引擎.底, 48).rotateX(Math.PI / 2).translate(cx, 0, 引擎.底 / 2), new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: .45, metalness: .3 })); 柱.castShadow = 柱.receiveShadow = true; 座.add(柱); 座.visible = false; 車組.add(座);
  進(.84, '組裝中'); await Promise.all([載車(車, 車表.重機), 蓋房(影數), 鋪路(影數)]); 用車('重機'); 放車(7.2, 0, 0);
  進(.93, '打燈中'); 眼.position.set(1, -1, .3); 控.target.set(0, 0, 0); 量大小(); 擺(); 站(36, 9); 退 = 眼.position.distanceTo(控.target); await 換景('展示間'); await 圖.compileAsync(景, 眼); 畫一張(); 進(1, '好了');
  const 塗原 = 色表.原色; 漆.從 = 漆.到 = { 色: 四色(塗原), 粉: 塗原.粉 }; 塗(1);
  addEventListener('resize', () => { 量大小(); }); new ResizeObserver(() => 量大小(清 ? 頂比 : 比例)).observe($('台'));
  開場了 = true; for (const i of ['台', '式']) $(i).inert = false; $('載入').classList.add('完'); setTimeout(() => $('載入').remove(), 900); 畫鈕(); requestAnimationFrame(跑);
  if (!靜.matches && !問.has('still')) setTimeout(() => { if (式 === '看車' && !自動 && 開 === 0 && !座開) 款 === 車表.重機 && 播(); }, 1800);
} catch (e) { 壞(e); }
