// 海報、桌布。只算圖，不碰介面；要用到的主程式東西由「接」傳進來（展.js 的 出接，寫法見 出圖盤.js 檔頭）。
// 大圖一律切成小塊算再拼，顯示卡記憶體才不會爆，也不會一次佔住顯示卡太久。
import * as THREE from './lib/three.module.js';

export const 紙 = [3508, 4961], 桌布表 = { 手機: [1440, 3120], 電腦: [2560, 1440], '4K': [3840, 2160] };      // 紙＝A3 直式 300 dpi
const 塊 = 1536, 邊 = 64;      // 邊＝每塊多算一圈再裁掉，地板倒影的模糊才不會在接縫露出線
const 頻 = new MessageChannel(), 等著 = []; 頻.port1.onmessage = () => 等著.shift()?.(); 頻.port1.unref?.();
export const 喘 = 訊 => new Promise(r => { 等著.push(r); 頻.port2.postMessage(0); }).then(() => 訊?.throwIfAborted());      // 讓瀏覽器更新進度、收到取消；分頁在背景時 setTimeout 會被拖慢，這個不會
export const 新布 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const 放掉 = c => { c.width = c.height = 0; };      // Safari 要這樣才馬上還記憶體

// ── 字 ──
const 日 = '"Noto Sans JP", "Hiragino Sans", "Yu Gothic UI", Meiryo', 繁 = '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei"', 簡 = '"Noto Sans SC", "PingFang SC", "Microsoft YaHei"';
let 繁字;      // Big5 有的字；漢字不在裡面就當簡體
const 有簡 = 字 => { 繁字 ??= new Set(new TextDecoder('big5').decode(Uint8Array.from({ length: 0x59 * 157 * 2 }, (_, i) => { const n = i >> 1, 尾 = n % 157; return i & 1 ? 尾 < 63 ? 尾 + 0x40 : 尾 + 0x62 : (n / 157 | 0) + 0xa1; }))); return [...字].some(c => /[\u4e00-\u9fff]/.test(c) && !繁字.has(c)); };
const 字型 = 字 => { const 語 = document.documentElement.lang, 序 = /[\u3040-\u30ff]/.test(字) || 語 === 'ja' ? [日, 繁, 簡] : 語 === 'zh-Hans' || 有簡(字) ? [簡, 繁, 日] : [繁, 簡, 日]; return 序.join() + ', system-ui, sans-serif'; };      // 三套都列：客人打的字不一定跟介面同語言，缺的字才不會換成粗細不同的字型
/** 客人打的字：只留一行純文字，去掉控制字元和會改變文字方向的隱形字元 */
export const 淨 = (s, 長 = 60) => [...String(s ?? '').normalize('NFC').replace(/[\p{Cc}\u2028\u2029\u200e\u200f\u202a-\u202e\u2066-\u2069]+/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, 長).join('');
const 分粒 = 字 => Intl.Segmenter ? [...new Intl.Segmenter().segment(字)].map(s => s.segment) : [...字];
/** 寫字，太寬就縮小；要縮到一半以下時改排兩行（往上＝多的那行往上長）；還是放不下才截掉加「…」。回傳實際字級 */
export function 寫字(x, 字, X, Y, 寬, 級, { 粗 = 400, 色 = '#fff', 齊 = 'left', 往上 = false } = {}) {
  if (!字) return 0; const 族 = 字型(字), 設 = n => { x.font = `${粗} ${n}px ${族}`; }, 量 = s => x.measureText(s).width; x.textAlign = 齊; x.textBaseline = 'alphabetic'; x.fillStyle = 色; 設(級); let 行 = [字];
  if (量(字) > 寬 * 1.9) {      // 從最靠近中間的空格斷開；中日文沒有空格就從正中間
    const 粒 = 分粒(字), 中 = 粒.length / 2, 空 = 粒.flatMap((s, i) => s === ' ' && Math.abs(i - 中) < 中 * .5 ? [i] : []).sort((a, b) => Math.abs(a - 中) - Math.abs(b - 中))[0] ?? Math.ceil(中); 行 = [粒.slice(0, 空).join(''), 粒.slice(空).join('').trim()]; }
  const 有 = Math.max(...行.map(量)), 大 = 有 > 寬 ? Math.max(級 * .25, 級 * 寬 / 有 * .995) : 級; 設(大);
  行.forEach((s, i) => { if (量(s) > 寬) { const 粒 = 分粒(s); while (粒.length > 1 && 量(粒.join('') + '…') > 寬) 粒.pop(); s = 粒.join('') + '…'; } x.fillText(s, X, Y + (往上 ? i - 行.length + 1 : i) * 大 * 1.22); }); return 大;
}
/** 免費版浮水印：中間偏下，淡淡一行，外圍描深色邊，淺底深底都看得到 */
export function 蓋印(x, w, h, 字) {
  if (!字) return; x.save(); let 級 = w * .075; x.font = `700 ${級}px ${字型(字)}`; 級 *= Math.min(1.3, w * .66 / x.measureText(字).width); x.font = `700 ${級}px ${字型(字)}`;
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 級 * .06; x.strokeStyle = 'rgba(0,0,0,.34)'; x.fillStyle = 'rgba(255,255,255,.46)'; x.strokeText(字, w / 2, h * .6); x.fillText(字, w / 2, h * .6); x.restore();
}

// ── 鏡頭 ──
/** 現在看得到的零件，每件八個角（車子座標） */
export function 角點(接) {
  const 出 = [], v = new THREE.Vector3(), 看過 = new Set();
  for (const b of 接.批) for (const [例, i] of b.userData.件) {
    if (看過.has(i) || !b.getVisibleAt(例)) continue; 看過.add(i); const p = 接.D.件[i], 心 = p.心 ?? p.家;
    for (let k = 0; k < 8; k++) 出.push(v.set(...[0, 1, 2].map(a => 心[a] - p.家[a] + (k >> a & 1 ? .5 : -.5) * p.尺[a])).applyMatrix4(接.陣[i]).toArray());
  }
  return 出;
}
const 點 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export function 向量(方, 仰) { const a = 方 * Math.PI / 180, e = 仰 * Math.PI / 180, s = Math.sin, c = Math.cos; return { 右: [c(a), s(a), 0], 上: [-s(a) * s(e), c(a) * s(e), c(e)], 深: [s(a) * c(e), -c(a) * c(e), s(e)] }; }      // 跟 展.js 的 站 同一套角度；深＝從車子往鏡頭
export function 擺鏡(鏡, { 右, 上, 深 }, 位) { 鏡.up.set(0, 0, 1); 鏡.matrix.makeBasis(new THREE.Vector3(...右), new THREE.Vector3(...上), new THREE.Vector3(...深)); 鏡.quaternion.setFromRotationMatrix(鏡.matrix); 鏡.position.set(...位); 鏡.updateMatrixWorld(); return 鏡; }
/** 從某個角度看，剛好把所有點框進畫面（滿＝佔寬、高各幾成） */
export function 取景(點們, 方, 仰, w, h, 視角 = 20, 滿 = .94) {
  const 面 = 向量(方, 仰), ty = Math.tan(視角 * Math.PI / 360), tx = ty * w / h, 算 = (軸, t) => { let A = -1e9, B = -1e9; for (const q of 點們) { const s = 點(q, 軸), n = 點(q, 面.深) * t * 滿; A = Math.max(A, s + n); B = Math.max(B, n - s); } return [(A - B) / 2, (A + B) / 2 / (t * 滿)]; };
  const [cx, d1] = 算(面.右, tx), [cy, d2] = 算(面.上, ty), d = Math.max(d1, d2); return 擺鏡(new THREE.PerspectiveCamera(視角, w / h, 1, 1600), 面, [0, 1, 2].map(k => 面.右[k] * cx + 面.上[k] * cy + 面.深[k] * d));
}

// ── 算一張：切塊畫，拼到 x 這張畫布的 (X, Y)。底透明，所以可以疊在紙上 ──
export async function 算圖(接, 鏡, w, h, x, X, Y, 訊, 報 = () => {}) {
  const 靶 = new THREE.WebGLRenderTarget(塊 + 邊 * 2, 塊 + 邊 * 2, { samples: 4, colorSpace: THREE.SRGBColorSpace, internalFormat: 'RGBA8' }); 靶.isXRRenderTarget = true;      // 這個旗標讓 three 畫到貼圖時也做色調處理（展.js 的 後製 同一招）
  const 小 = 新布(塊, 塊), y2 = 小.getContext('2d'), W = 塊 + 邊 * 2, 素 = new Uint8Array(W * W * 4), 列 = Math.ceil(h / 塊), 行 = Math.ceil(w / 塊);
  try {
    for (let j = 0; j < 列; j++) for (let i = 0; i < 行; i++) {
      await 喘(訊); const a = i * 塊, b = j * 塊, tw = Math.min(塊, w - a), th = Math.min(塊, h - b); 鏡.setViewOffset(w, h, a - 邊, b - 邊, W, W); 接.畫(鏡, W, W, 靶); await 接.圖.readRenderTargetPixelsAsync(靶, 0, 0, W, W, 素);
      const 像 = y2.createImageData(tw, th), o = 像.data; for (let y = 0; y < th; y++) { let s = ((W - 1 - 邊 - y) * W + 邊) * 4, d = y * tw * 4; for (let k = 0; k < tw; k++, s += 4, d += 4) { const A = 素[s + 3]; o[d + 3] = A; if (A === 255) { o[d] = 素[s]; o[d + 1] = 素[s + 1]; o[d + 2] = 素[s + 2]; } else if (A) { const f = 255 / A; o[d] = 素[s] * f; o[d + 1] = 素[s + 1] * f; o[d + 2] = 素[s + 2] * f; } } }      // 上下翻正；顯示卡給的顏色已經乘過透明度，要除回來
      y2.clearRect(0, 0, 塊, 塊); y2.putImageData(像, 0, 0); x.drawImage(小, 0, 0, tw, th, X + a, Y + b, tw, th); 報((j * 行 + i + 1) / (列 * 行));
    }
  } finally { 靶.dispose(); 放掉(小); 鏡.clearViewOffset(); }
}

// ── 存檔 ──
const 轉檔 = (布, 型, 質) => new Promise((o, x) => 布.toBlob(b => b ? o(b) : x(new Error('存不了')), 型, 質));
const 碼表 = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n; });
const 校 = b => { let c = -1; for (const v of b) c = 碼表[(c ^ v) & 255] ^ c >>> 8; return ~c >>> 0; };
/** PNG，補上解析度，印表機才知道這張是 A3 */
export async function 成PNG(布, dpi) {
  const 檔 = await 轉檔(布, 'image/png'); if (!dpi) return 檔; const b = new Uint8Array(21), v = new DataView(b.buffer), n = Math.round(dpi / .0254); v.setUint32(0, 9); b.set([112, 72, 89, 115], 4); v.setUint32(8, n); v.setUint32(12, n); b[16] = 1; v.setUint32(17, 校(b.subarray(4, 17)));
  return new Blob([檔.slice(0, 33), b, 檔.slice(33)], { type: 'image/png' });      // 前 33 個位元組＝檔頭和 IHDR
}
/** PDF：一頁 A3，裡面就是一張 JPEG */
export async function 成PDF(布) {
  const 圖檔 = await 轉檔(布, 'image/jpeg', .93), 頁 = [841.89, 1190.55], 畫 = `q ${頁[0]} 0 0 ${頁[1]} 0 0 cm /I Do Q`, 塊們 = ['%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n'].map(s => Uint8Array.from(s, c => c.charCodeAt(0))), 位 = []; let 長 = 塊們[0].length;
  const 加 = s => { 塊們.push(s); 長 += s.size ?? s.length; }, 物 = (...s) => { 位.push(長); 加(`${位.length} 0 obj\n`); s.forEach(加); 加('\nendobj\n'); };
  物('<</Type/Catalog/Pages 2 0 R>>'); 物('<</Type/Pages/Kids[3 0 R]/Count 1>>'); 物(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${頁.join(' ')}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>`);
  物(`<</Type/XObject/Subtype/Image/Width ${布.width}/Height ${布.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${圖檔.size}>>stream\n`, 圖檔, '\nendstream'); 物(`<</Length ${畫.length}>>stream\n${畫}\nendstream`);
  const 表 = 長; 加(`xref\n0 6\n0000000000 65535 f \n${位.map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size 6/Root 1 0 R>>\nstartxref\n${表}\n%%EOF\n`); return new Blob(塊們, { type: 'application/pdf' });
}
/** 開工、做、收工；中間出錯或取消也一定還原主畫面 */
export async function 借用(接, 做) { 接.開工(); try { return await 做(); } finally { 接.收工(); } }

// ── 海報 ──
const 版型 = {
  深: { 底: ['#1b1f26', '#0d0f13'], 字: '#f5f6f8', 淡: '#9aa3af', 線: 'rgba(255,255,255,.18)', 亮: '#ffc46b', 影: .55 },
  淺: { 底: ['#f7f5f1', '#e6e3dc'], 字: '#17191d', 淡: '#666c75', 線: 'rgba(0,0,0,.18)', 亮: '#b8741a', 影: .3 },
};
export const 重點 = ['引擎', '變速箱', '懸吊', '排氣'];
/** 字＝{ 名, 句, 版權, 重點: 四個名稱 }；回傳 { 檔, 寬, 高 } */
export async function 做海報(接, { 版 = '深', 格式 = 'PNG', 字, 浮水印 = '' }, { 訊, 報 = () => {} } = {}) {
  let [W, H] = 紙, 布 = 新布(W, H), x = 布.getContext('2d', { alpha: false }); const 撐得住 = () => { x.fillStyle = '#ff0000'; x.fillRect(W - 1, H - 1, 1, 1); return x.getImageData(W - 1, H - 1, 1, 1).data[0] > 200; };
  if (!撐得住()) { 放掉(布); H = 4096; W = 2896; 布 = 新布(W, H); x = 布.getContext('2d', { alpha: false }); if (!撐得住()) throw new Error('畫布開不了這麼大'); }      // 有些手機的畫布上限約一千六百萬畫素，A3 剛好超過一點點
  const s = W / 紙[0], 色 = 版型[版], 左 = 260 * s, 寬 = W - 左 * 2, 名 = 淨(字.名, 40) || 字.預設, 句 = 淨(字.句, 60);
  const 影料 = new THREE.ShadowMaterial({ opacity: 色.影 }), 影面 = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).translate(7.2, 0, 0), 影料); 影面.receiveShadow = true; 影面.visible = false;
  try {
    const 底 = x.createRadialGradient(W / 2, H * .42, 0, W / 2, H * .42, H * .75); 色.底.forEach((c, i) => 底.addColorStop(i, c)); x.fillStyle = 底; x.fillRect(0, 0, W, H);
    await 借用(接, async () => {
      接.佈景(false); 接.景.add(影面);
      const 放 = async (方, 仰, X, Y, w, h, 起, 份, 視角 = 20) => { const 鏡 = 取景(角點(接), 方, 仰, w, h, 視角, .98); await 算圖(接, 鏡, Math.round(w), Math.round(h), x, Math.round(X), Math.round(Y), 訊, k => 報(起 + 份 * k)); };
      接.擺成('整台', 1); await 放(36, 12, 左 * .4, 1330 * s, W - 左 * .8, 2180 * s, 0, .4);
      接.擺成('整台', 0); 影面.visible = true; await 放(20, 7, W * .47, 360 * s, W * .465, 1000 * s, .4, .2); 影面.visible = false;
      const 格 = (寬 - 3 * 90 * s) / 4; for (const [k, 系] of 重點.entries()) { 接.擺成(系, 0); await 放(系 === '變速箱' ? 66 : 36, 9, 左 + k * (格 + 90 * s), 3660 * s, 格, 560 * s, .6 + k * .08, .08); }
    });
    寫字(x, 名, 左, 640 * s, W * .375, 250 * s, { 粗: 800, 色: 色.字, 往上: true }); x.fillStyle = 色.亮; x.fillRect(左, 740 * s, 150 * s, 12 * s); 寫字(x, 句, 左, 880 * s, W * .36, 78 * s, { 色: 色.淡 });
    const 格 = (寬 - 3 * 90 * s) / 4; 重點.forEach((_, k) => { const X = 左 + k * (格 + 90 * s); x.fillStyle = 色.線; x.fillRect(X, 4310 * s, 格, 3 * s); 寫字(x, 字.重點[k], X, 4400 * s, 格, 58 * s, { 粗: 600, 色: 色.字 }); });
    寫字(x, 字.版權, W / 2, H - 230 * s, 寬, 44 * s, { 色: 色.淡, 齊: 'center' }); 蓋印(x, W, H, 浮水印); await 喘(訊);
    const 檔 = 格式 === 'PDF' ? await 成PDF(布) : await 成PNG(布, 300 * s); 訊?.throwIfAborted(); 報(1); return { 檔, 寬: W, 高: H };
  } finally { 影面.removeFromParent(); 影料.dispose(); 影面.geometry.dispose(); 放掉(布); }
}

// ── 桌布：鏡頭站的位置不動，只轉正、調視角，讓整台剛好進得了這個比例 ──
export async function 做桌布(接, { 款 = '電腦', 浮水印 = '' }, { 訊, 報 = () => {} } = {}) {
  const [W, H] = 桌布表[款], 布 = 新布(W, H), x = 布.getContext('2d', { alpha: false });
  try {
    await 借用(接, () => 算圖(接, 桌布鏡(接, W, H), W, H, x, 0, 0, 訊, 報)); 蓋印(x, W, H, 浮水印); const 檔 = await 成PNG(布); 訊?.throwIfAborted(); return { 檔, 寬: W, 高: H };
  } finally { 放掉(布); }
}
function 桌布鏡(接, W, H) {
  const 原 = 接.眼, 鏡 = new THREE.PerspectiveCamera(原.fov, W / H, 原.near, 原.far), 滿 = W > H ? .72 : .9, 點們 = 角點(接).map(q => new THREE.Vector3(...q).applyMatrix4(接.車組.matrix)); 鏡.up.set(0, 0, 1); 鏡.position.copy(原.position); 鏡.quaternion.copy(原.quaternion); 鏡.updateMatrixWorld();
  const v = new THREE.Vector3(), 盒 = new THREE.Box3().setFromPoints(點們), 前 = 盒.getCenter(new THREE.Vector3()); if (盒.distanceToPoint(鏡.position) < 3) return 鏡;      // 走動時貼著車站：照原本看到的畫
  let 半 = 0; for (let 次 = 0; 次 < 4; 次++) {
    鏡.lookAt(前); 鏡.updateMatrixWorld(); const 逆 = 鏡.matrixWorldInverse.copy(鏡.matrixWorld).invert(); let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of 點們) { v.copy(p).applyMatrix4(逆); const X = v.x / -v.z, Y = v.y / -v.z; a = Math.min(a, X); b = Math.max(b, X); c = Math.min(c, Y); d = Math.max(d, Y); }
    半 = Math.max((d - c) / 2, (b - a) / 2 * H / W) / 滿; 前.copy(v.set((a + b) / 2, (c + d) / 2, -1).multiplyScalar(20).applyMatrix4(鏡.matrixWorld));
  }
  鏡.fov = Math.min(95, 2 * Math.atan(半) * 180 / Math.PI); 鏡.updateProjectionMatrix(); return 鏡;
}
