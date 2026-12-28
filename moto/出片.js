// 15 秒直式短影片：一格一格算好再編碼，跟電腦快慢無關。介面在 出圖盤.js，主程式的東西由「接」傳進來。
// 編碼順序：瀏覽器內建 WebCodecs（H.264）→ 自己包成 MP4；沒有就先把每格存成 JPEG，再照真實速度播一遍給 MediaRecorder 錄；再沒有就說不能輸出。
import * as THREE from './lib/three.module.js';
import { 借用, 喘, 新布, 放掉, 淨, 寫字, 蓋印, 角點, 向量, 擺鏡 } from './出圖.js';

export const 寬 = 1080, 高 = 1920, 率 = 30, 秒 = 15, 總格 = 率 * 秒;
const 時基 = 90000, 碼率 = 12e6, 緩 = x => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };

// ── MP4：只有一條影像軌，索引放前面，網頁和手機可以邊下載邊播 ──
const 併 = 們 => { const o = new Uint8Array(們.reduce((a, b) => a + b.length, 0)); let i = 0; for (const b of 們) { o.set(b, i); i += b.length; } return o; };
const 數 = (...v) => { const b = new Uint8Array(v.length * 4), d = new DataView(b.buffer); v.forEach((n, i) => d.setUint32(i * 4, n)); return b; }, 短 = (...v) => Uint8Array.from(v.flatMap(n => [n >> 8 & 255, n & 255])), 文 = s => Uint8Array.from(s, c => c.charCodeAt(0));
const 盒 = (名, ...內) => { const b = 併(內); return 併([數(b.length + 8), 文(名), b]); }, 矩陣 = 數(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);
/** 格們＝[{ 料: Uint8Array, 鍵, 時: 微秒 }]（解碼順序）；描＝avcC */
export function 包MP4(格們, 描, w, h, fps, 色 = {}) {
  const 每 = 時基 / fps, 全 = 格們.length * 每, n = 格們.length, 差 = 格們.map((g, i) => Math.round(g.時 * 時基 / 1e6) - i * 每), 色號 = (表, k, 預) => 表[k] ?? 預;
  const 原色 = 色號({ bt709: 1, smpte170m: 6, bt470bg: 5 }, 色.primaries, 1), 轉 = 色號({ bt709: 1, smpte170m: 6, 'iec61966-2-1': 13 }, 色.transfer, 1), 陣 = 色號({ bt709: 1, smpte170m: 6, bt470bg: 5, rgb: 0 }, 色.matrix, 1);
  const avc1 = 盒('avc1', 數(0), 短(0, 1), new Uint8Array(16), 短(w, h), 數(0x480000, 0x480000, 0), 短(1), new Uint8Array(32), 短(24, 0xffff), 盒('avcC', 描), 盒('colr', 文('nclx'), 短(原色, 轉, 陣), Uint8Array.of(色.fullRange ? 128 : 0)));
  const 表 = 位 => 盒('stbl', 盒('stsd', 數(0, 1), avc1), 盒('stts', 數(0, 1, n, 每)), ...差.some(d => d) ? [盒('ctts', 數(0x01000000, n), 數(...差.flatMap(d => [1, d])))] : [], 盒('stss', 數(0, 格們.filter(g => g.鍵).length), 數(...格們.flatMap((g, i) => g.鍵 ? [i + 1] : []))), 盒('stsc', 數(0, 1, 1, n, 1)), 盒('stsz', 數(0, 0, n), 數(...格們.map(g => g.料.length))), 盒('stco', 數(0, 1, 位)));
  const 頭 = 盒('ftyp', 文('isom'), 數(512), 文('isomiso2avc1mp41')), 索引 = 位 => 盒('moov', 盒('mvhd', 數(0, 0, 0, 時基, 全, 0x10000), 短(0x100), new Uint8Array(10), 矩陣, new Uint8Array(24), 數(2)),
    盒('trak', 盒('tkhd', 數(3, 0, 0, 1, 0, 全, 0, 0, 0, 0), 矩陣, 數(w << 16, h << 16)), 盒('mdia', 盒('mdhd', 數(0, 0, 0, 時基, 全), 短(0x55c4, 0)), 盒('hdlr', 數(0, 0), 文('vide'), new Uint8Array(12), 文('Video\0')), 盒('minf', 盒('vmhd', 數(1, 0, 0)), 盒('dinf', 盒('dref', 數(0, 1), 盒('url ', 數(1)))), 表(位)))));
  const 位 = 頭.length + 索引(0).length + 8, 大 = 格們.reduce((a, g) => a + g.料.length, 8); return new Blob([頭, 索引(位), 數(大), 文('mdat'), ...格們.map(g => g.料)], { type: 'video/mp4' });
}

// ── 編碼 ──
async function 選編碼() {
  if (globalThis.VideoEncoder) for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.420028']) {
    const 設 = { codec, width: 寬, height: 高, bitrate: 碼率, framerate: 率, avc: { format: 'avc' }, latencyMode: 'quality' }; try { if ((await VideoEncoder.isConfigSupported(設)).supported) return { 類: 'WebCodecs', 設 }; } catch { /* 換下一個 */ }
  }
  const 型 = globalThis.MediaRecorder && HTMLCanvasElement.prototype.captureStream && ['video/mp4;codecs=avc1.640028', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)); return 型 ? { 類: 'MediaRecorder', 型 } : null;
}
export const 能出片 = async () => (await 選編碼())?.類 ?? null;
function 編碼器(設) {
  const 格們 = []; let 描, 色, 壞 = null; const e = new VideoEncoder({ output: (塊, 附) => { const c = 附?.decoderConfig; if (c?.description) { const d = c.description; 描 = ArrayBuffer.isView(d) ? new Uint8Array(d.buffer, d.byteOffset, d.byteLength).slice() : new Uint8Array(d).slice(); 色 = c.colorSpace; } const 料 = new Uint8Array(塊.byteLength); 塊.copyTo(料); 格們.push({ 料, 鍵: 塊.type === 'key', 時: 塊.timestamp }); }, error: x => { 壞 = x; } }); e.configure(設);
  return {
    async 加(布, n, 訊) { while (!壞 && e.encodeQueueSize > 6) await 喘(訊); if (壞) throw 壞; const f = new VideoFrame(布, { timestamp: Math.round(n * 1e6 / 率), duration: Math.round(1e6 / 率) }); try { e.encode(f, { keyFrame: n % 率 === 0 }); } finally { f.close(); } },
    async 完() { await e.flush(); if (壞) throw 壞; if (格們.length !== 總格 || !描) throw new Error(`編碼少了格 ${格們.length}`); return 包MP4(格們, 描, 寬, 高, 率, 色?.toJSON?.() ?? 色 ?? {}); },
    關() { if (e.state !== 'closed') e.close(); },
  };
}
function 錄影器(型) {      // 退路：先存每一格，最後照真實速度播一遍來錄
  const 存 = [], 台 = 新布(寬, 高), x = 台.getContext('2d'); let 錄;
  return {
    async 加(布) { 存.push(await new Promise((o, 不) => 布.toBlob(b => b ? o(b) : 不(new Error('存不了')), 'image/jpeg', .92))); },
    async 完(訊, 報) {
      const 流 = 台.captureStream(率), 塊 = []; 錄 = new MediaRecorder(流, { mimeType: 型, videoBitsPerSecond: 碼率 }); 錄.ondataavailable = e => e.data.size && 塊.push(e.data); const 停 = new Promise((o, 不) => { 錄.onstop = o; 錄.onerror = e => 不(e.error ?? new Error('錄影失敗')); });
      let 次 = await createImageBitmap(存[0]); x.drawImage(次, 0, 0); let 開了 = false; 錄.onstart = () => { 開了 = true; }; 錄.start(); for (const 限 = performance.now() + 5000; !開了 && performance.now() < 限;) { x.drawImage(次, 0, 0); await new Promise(r => setTimeout(r, 30)); }      // 有的瀏覽器要收到新畫面才真的開錄，所以一直補同一格
      const 始 = performance.now();
      for (let n = 0; n < 總格;) { x.drawImage(次, 0, 0); 次.close(); 報(n / 總格); let 下 = n + 1; do { await 喘(訊); 下 = Math.max(n + 1, Math.floor((performance.now() - 始) * 率 / 1000)); } while (performance.now() - 始 < (n + 1) * 1000 / 率); 次 = 下 < 總格 ? await createImageBitmap(存[下]) : null; n = 下; }      // 跟著時鐘走：電腦來不及就跳過幾格，長度還是 15 秒
      錄.stop(); await 停; 流.getTracks().forEach(t => t.stop()); return new Blob(塊, { type: 型.split(';')[0] });
    },
    關() { if (錄?.state === 'recording') 錄.stop(); 存.length = 0; 放掉(台); },
  };
}

// ── 分鏡 ──
const 段 = { 轉: 4, 拆完: 7.2, 切入: 7.8, 切回: 11.2, 裝完: 13.4 }, 溶 = 12;      // 秒；溶＝換鏡頭時新舊畫面疊幾格
const 中心 = 點們 => [0, 1, 2].map(k => { const v = 點們.map(p => p[k]); return (Math.min(...v) + Math.max(...v)) / 2; }), 內 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** 繞著一點轉，整段路都框得住要離多遠；離太遠會穿出展示間的牆，所以改把視角放寬 */
function 繞(點們, 起, 訖, 仰, 滿, 最遠 = 70) {
  const 靶 = 中心(點們), q = 點們.map(p => p.map((v, k) => v - 靶[k])); for (let 視角 = 32; ; 視角 += 2) { const ty = Math.tan(視角 * Math.PI / 360) * 滿, tx = ty * 寬 / 高; let 距 = 0; for (let i = 0; i <= 12; i++) { const m = 向量(起 + (訖 - 起) * i / 12, 仰); for (const p of q) 距 = Math.max(距, Math.max(Math.abs(內(p, m.右)) / tx, Math.abs(內(p, m.上)) / ty) + 內(p, m.深)); } if (距 <= 最遠 || 視角 >= 80) return { 靶, 距, 視角 }; }
}
/** 回傳 畫格(n, x)：把第 n 格畫到 2D 畫布上 */
export function 備分鏡(接, { 名, 句, 預設, 浮水印 }) {
  接.佈景(true); const 鏡 = new THREE.PerspectiveCamera(30, 寬 / 高, 1, 1600), 舊 = 新布(寬, 高), 舊x = 舊.getContext('2d'), 題 = 淨(名, 40) || 預設, 副 = 淨(句, 60); let 上 = '', 上開 = -1;
  接.擺成('整台', 1); const 拆 = 繞(角點(接), 36, 64, 12, .94); 接.擺成('整台', 0); const 整 = 繞(角點(接), 216, 20, 8, .9); 接.擺成('引擎', 0, 0); const 引 = 繞(角點(接), 150, 110, 14, .86);
  const 站 = (方, 仰, { 靶, 距, 視角 }) => { const m = 向量(方, 仰); 鏡.fov = 視角; 鏡.updateProjectionMatrix(); 擺鏡(鏡, m, 靶.map((v, k) => v + m.深[k] * 距)); }, 混 = (a, b, k) => ({ 靶: a.靶.map((v, i) => v + (b.靶[i] - v) * k), 距: a.距 + (b.距 - a.距) * k, 視角: a.視角 + (b.視角 - a.視角) * k });
  return { 畫格(n, x) {
    const t = n / 率, 景名 = t >= 段.切入 && t < 段.切回 ? '引擎' : t < 段.切入 ? '前' : '後', 切 = 上 && 景名 !== 上; 接.圖.toneMappingExposure = 景名 === '引擎' ? 1.4 : 1; if (切) 舊x.drawImage(x.canvas, 0, 0); 上 = 景名;      // 換鏡頭：留住上一格來疊
    if (景名 === '引擎') { const u = t - 段.切入, 角 = u * 240; if (切 || !n) 接.擺成('引擎', 0, 角); else 接.轉引擎(角); 上開 = -1; 站(150 - 40 * u / (段.切回 - 段.切入), 14, 引); }      // 一秒轉 240 度：看得清活塞，也不會糊
    else {
      const 開 = 景名 === '前' ? 緩((t - 段.轉 + .3) / (段.拆完 - 段.轉 + .3)) : 1 - 緩((t - 段.切回 - .3) / (段.裝完 - 段.切回 - .3)); if (開 !== 上開) { 接.擺成('整台', 開); 上開 = 開; }
      const 方 = 景名 === '前' ? t < 段.轉 ? 216 - 180 * 緩轉(t / 段.轉) : 36 + 14 * 緩((t - 段.轉) / (段.切入 - 段.轉)) : 64 - 44 * 緩((t - 段.切回) / (秒 - 段.切回)); 站(方, 8 + 4 * 開, 混(整, 拆, 開));
    }
    接.畫(鏡, 寬, 高, null); x.globalAlpha = 1; x.drawImage(接.圖.domElement, 0, 0, 寬, 高);
    for (const c of [段.切入, 段.切回]) { const k = n - Math.ceil(c * 率 - 1e-6); if (k >= 0 && k < 溶) { x.globalAlpha = 1 - (k + 1) / (溶 + 1); x.drawImage(舊, 0, 0); x.globalAlpha = 1; } }
    const 現 = 緩((t - 段.裝完 + .5) / .8); if (現 > 0) {
      x.globalAlpha = 現; const g = x.createLinearGradient(0, 0, 0, 高 * .42); g.addColorStop(0, 'rgba(8,10,13,.86)'); g.addColorStop(.6, 'rgba(8,10,13,.6)'); g.addColorStop(1, 'rgba(8,10,13,0)'); x.fillStyle = g; x.fillRect(0, 0, 寬, 高 * .42);
      const 起 = (1 - 現) * 24; 寫字(x, 題, 寬 / 2, 高 * .215 + 起, 寬 * .82, 118, { 粗: 800, 色: '#f5f6f8', 齊: 'center', 往上: true }); x.fillStyle = '#ffc46b'; x.fillRect(寬 / 2 - 44, 高 * .24 + 起, 88, 6); 寫字(x, 副, 寬 / 2, 高 * .285 + 起, 寬 * .78, 46, { 色: '#c9ced6', 齊: 'center' }); x.globalAlpha = 1;
    }
    蓋印(x, 寬, 高, 浮水印);
  }, 丟() { 放掉(舊); } };
}
const 緩轉 = x => x * x * (3 - 2 * x);

/** 回傳 { 檔, 寬, 高, 格, 用 }；瀏覽器做不到就丟出 碼＝'不支援' 的錯誤 */
export async function 做片(接, 話, { 訊, 報 = () => {}, 看 = null, 強制 = null } = {}) {      // 看＝要不要把正在算的畫面秀在某張畫布上；強制＝測試退路用
  const 選 = 強制 ?? await 選編碼(); if (!選) throw Object.assign(new Error('這個瀏覽器不能輸出影片'), { 碼: '不支援' });
  const 錄 = 選.類 === 'WebCodecs', 器 = 錄 ? 編碼器(選.設) : 錄影器(選.型), 布 = 新布(寬, 高), x = 布.getContext('2d', { alpha: false }), 份 = 錄 ? .98 : .7, 看x = 看?.getContext('2d');
  try {
    await 借用(接, async () => { const 鏡 = 備分鏡(接, 話); try { for (let n = 0; n < 總格; n++) { await 喘(訊); 鏡.畫格(n, x); await 器.加(布, n, 訊); if (看x && n % 5 === 0) 看x.drawImage(布, 0, 0, 看.width, 看.height); 報((n + 1) / 總格 * 份); } } finally { 鏡.丟(); } });
    const 檔 = await 器.完(訊, k => 報(份 + (1 - 份) * k)); 訊?.throwIfAborted(); 報(1); return { 檔, 寬, 高, 格: 總格, 用: 選.類 };
  } finally { 器.關(); 放掉(布); }
}
