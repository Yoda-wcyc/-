// 計算.py 的 JS 版，算法一模一樣（改一邊就要改另一邊，再跑 python 調整台/比對.py）。不碰畫面，node 也能跑。
const S = .01, 焦 = 58 / 36 * 1920, 引擎組 = ['引擎殼', '引擎內'], 組序 = { 外殼: 0, 電裝冷卻: 1, 輪煞: 2, 底盤: 3, 引擎殼: 4, 引擎內: 5 };
const 夾 = (v, a, b) => Math.min(b, Math.max(a, v)), 弧 = Math.PI / 180;
const 數 = (v, 小, 大, 預) => typeof v === 'number' && Number.isFinite(v) ? 夾(v, 小, 大) : 預;
export const ss = x => { x = 夾(x, 0, 1); return x * x * x * (x * (6 * x - 15) + 10); };
const 比 = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; };
const 層序 = x => { const k = Math.floor(x * 100 + .5); return Math.floor(k / 100) * 100 - k % 100; };

export function 整理(原, 規) {
  原 = 原 && typeof 原 === 'object' && !Array.isArray(原) ? 原 : {}; const 出 = {};
  for (const o of 規.選項) {
    const v = Object.hasOwn(原, o.鍵) ? 原[o.鍵] : undefined, 預 = o.預設;
    出[o.鍵] = o.型 === '數' ? 數(v, o.小, o.大, 預) : o.型 === '選' ? (o.選.includes(v) ? v : 預) : o.型 === '開' ? (typeof v === 'boolean' ? v : 預)
      : o.型 === '多' ? 預.filter(x => Array.isArray(v) ? v.includes(x) : true) : typeof v === 'string' && (v === '無' || Object.hasOwn(規.配樂, v)) ? v : 預;
  }
  const 段 = ['整車秒', '拆開秒', '飄著秒', '裝回秒'], 小 = 段.map(k => 規.選項.find(o => o.鍵 === k).小), 和 = 段.reduce((a, k) => a + 出[k], 0), 小和 = 小.reduce((a, b) => a + b, 0), 可 = 出.總長 - 規.完成最少秒;
  if (和 > 可 + 1e-9) { const r = (可 - 小和) / (和 - 小和); 段.forEach((k, i) => 出[k] = 小[i] + (出[k] - 小[i]) * r); }
  let 點 = [];
  for (const p of Array.isArray(原.鏡頭點) ? 原.鏡頭點.slice(0, 40) : []) {
    if (!p || typeof p !== 'object' || Array.isArray(p)) continue;
    const 看 = Array.isArray(p.看) && p.看.length === 3 ? p.看 : [725, 0, 520];
    const q = { 秒: 數(p.秒, 0, 出.總長, null), 看: [數(看[0], -5000, 6000, 725), 數(看[1], -5000, 5000, 0), 數(看[2], 0, 4000, 520)], 方位: 數(p.方位, -3600, 3600, null), 仰角: 數(p.仰角, -5, 85, null), 距離: 數(p.距離, 8, 200, null) };
    if (Object.values(q).includes(null)) continue;
    點 = 點.filter(x => Math.abs(x.秒 - q.秒) >= .5); 點.push(q);
  }
  出.鏡頭點 = 點.sort((a, b) => a.秒 - b.秒).slice(0, 12);
  return 出;
}

export function 段落(設) { const a = 設.整車秒, b = a + 設.拆開秒, c = b + 設.飄著秒; return [0, a, b, c, c + 設.裝回秒, 設.總長]; }

// 單調平滑曲線
function 曲(ts, ys) {
  const n = ts.length, w = ys[0].length, h = [], m = ys.map(() => Array(w).fill(0));
  for (let i = 0; i < n - 1; i++) h.push(ts[i + 1] - ts[i]);
  for (let i = 1; i < n - 1; i++) for (let k = 0; k < w; k++) {
    const a = (ys[i][k] - ys[i - 1][k]) / h[i - 1], b = (ys[i + 1][k] - ys[i][k]) / h[i], w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1];
    m[i][k] = a * b > 0 ? (w1 + w2) / (w1 / a + w2 / b) : 0;
  }
  return t => {
    t = Math.min(ts[n - 1], Math.max(ts[0], t)); let i = 0; while (i < n - 2 && t >= ts[i + 1]) i++;
    const x = (t - ts[i]) / h[i], x2 = x * x, x3 = x2 * x, A = 2 * x3 - 3 * x2 + 1, B = (x3 - 2 * x2 + x) * h[i], C = -2 * x3 + 3 * x2, D = (x3 - x2) * h[i];
    return ys[i].map((y, k) => A * y + B * m[i][k] + C * ys[i + 1][k] + D * m[i + 1][k]);
  };
}

// 大部件細看（只有網頁用，不影響影片和正式算圖）
export const 部件 = (D, 名) => D.件.flatMap((p, i) => p.系 === 名 ? [i] : []);

// 一個部件自己散開：先沿每件原本拆下來的方向推一點，再平排在「面」上（右、上＝從預設角度看過去的兩個方向，扁＝畫面空白處的寬高比），正面看每一件都不重疊，又不會飛太遠。
// 件要有 {家（中心）, 橫, 直（在面上的半寬、半高）, 向, 層, 半}。回傳每件的 {家, c1, c2, 飄, 先（0＝最外面，先動）}
export function 細看(件, { 右, 上, 深, 扁 }) {
  const n = 件.length, 三 = [0, 1, 2], 點 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], 心 = 三.map(k => (Math.min(...件.map(p => p.家[k] - p.尺[k] / 2)) + Math.max(...件.map(p => p.家[k] + p.尺[k] / 2))) / 2);
  const 度 = Math.sqrt(件.reduce((a, p) => a + p.橫 * p.直 * 4, 0)), 隙 = 度 * .03, 推 = 件.map(p => [26, 22, 19, 15, 10, 5][夾(Math.floor(p.層) - 1, 0, 5)] + p.層 % 1 * 34), 底 = Math.min(...推), 頂 = Math.max(...推, 底 + 1);
  const Q = 件.map((p, i) => { const v = 三.map(k => (p.家[k] - 心[k]) * 1.2 + p.向[k] * 度 * (.1 + .35 * (推[i] - 底) / (頂 - 底))); return [點(v, 右), 點(v, 上), 點(v, 深) * .25]; });      // 前後壓扁一點，遠近差太多看起來又會疊在一起
  // 擺進一個跟畫面差不多寬高比的框：由大到小，每件找離原本方向最近的空位；放不完就把框放大一點重來
  const 序大 = 件.map((_, i) => i).sort((a, b) => 件[b].橫 * 件[b].直 - 件[a].橫 * 件[a].直), 想 = [0, 1].map(k => { const v = Q.map(q => q[k]), 小 = Math.min(...v), 大 = Math.max(...v, 小 + 1e-6), 名次 = v.map((_, i) => i).sort((a, b) => v[a] - v[b]); return v.map((x, i) => (x - 小) / (大 - 小) * .4 + 名次.indexOf(i) / Math.max(1, n - 1) * .6); });
  for (let 面積 = 度 * 度 * 1.35, 成 = false; !成; 面積 *= 1.08) {
    const 框 = [Math.max(Math.sqrt(面積 * 扁) / 2, ...件.map(p => p.橫)), Math.max(Math.sqrt(面積 / 扁) / 2, ...件.map(p => p.直))], 放 = []; 成 = 序大.every(i => {
      const p = 件[i], 限 = [框[0] - p.橫, 框[1] - p.直], 要 = [0, 1].map(k => (想[k][i] * 2 - 1) * 限[k]), 格 = [0, 1].map(k => Math.max(1, Math.min(48, Math.ceil(限[k] * 2 / (度 * .025))))); let 佳 = 1e9, 位; for (let x = 0; x <= 格[0]; x++) for (let y = 0; y <= 格[1]; y++) {
        const a = (x / 格[0] * 2 - 1) * 限[0], b = (y / 格[1] * 2 - 1) * 限[1], d = (a - 要[0]) ** 2 + (b - 要[1]) ** 2; if (d < 佳 && 放.every(([j, u, v]) => Math.abs(a - u) >= p.橫 + 件[j].橫 + 隙 || Math.abs(b - v) >= p.直 + 件[j].直 + 隙)) { 佳 = d; 位 = [a, b]; } }
      if (位) 放.push([i, ...位]); return !!位; });
    if (成) for (const [i, a, b] of 放) { Q[i][0] = a; Q[i][1] = b; }
  }
  const P = Q.map(q => 三.map(k => 心[k] + 右[k] * q[0] + 上[k] * q[1] + 深[k] * q[2])), 高 = Math.max(0, .6 - Math.min(...P.map((p, i) => p[2] - 件[i].尺[2] / 2))), 序 = 件.map(p => 層序(p.層)), 階 = [...new Set(序)].sort((a, b) => a - b);      // 高＝整組往上抬，散到最開也不會穿過地板
  return { 件: 件.map((p, i) => {
    const 家 = [...p.家], 飄 = [P[i][0], P[i][1], P[i][2] + 高], c1 = 家.map((h, k) => { const v = h + p.向[k] * Math.min(3, .8 + p.半 * .5); return k < 2 ? v : Math.max(v, Math.min(h, p.尺[2] / 2 + .3)); });
    return { 家, 飄, c1, c2: 飄.map((v, k) => v + (c1[k] - v) * .25), 先: 階.indexOf(序[i]) / Math.max(1, 階.length - 1) };
  }) };
}
export const 細位 = (e, 開) => { const u = ss(開 * 1.5 - e.先 * .5), v = 1 - u; return e.家.map((h, k) => h * v ** 3 + e.c1[k] * 3 * u * v * v + e.c2[k] * 3 * u * u * v + e.飄[k] * u ** 3); };

export class 排 {
  constructor(D, 設, 規) {
    Object.assign(this, { D, 設, 規 }); const 件 = D.件, n = this.n = 件.length;
    const 留 = { 全部拆開: [], 只拆外面: ['引擎內'], 整顆不拆: 引擎組 }[設.引擎];
    this.動 = 件.map(p => !留.includes(p.組));
    const T = this.T = 段落(設), [, a, b, c, d] = T;
    this.拆時 = Math.min(設.飛秒 * 3.2 / 2.3, 設.拆開秒 * .7); this.裝時 = Math.min(設.飛秒, 設.裝回秒 * .7);
    const 活 = 件.map((_, i) => i).filter(i => this.動[i]), 最 = Math.max(1, 活.length - 1), 順 = 設.順序;
    const 車頭 = i => -Math.floor(件[i].家[0] + .5), 序 = i => 組序[件[i].組] ?? 3, 引 = i => +引擎組.includes(件[i].組), 零 = () => 0;
    const 前拆 = { 從車頭到車尾: 車頭, 一組一組: 序 }[順] ?? 零, 前裝 = { 從車頭到車尾: 車頭, 一組一組: i => -序(i), 引擎最後壓軸: 引 }[順] ?? 零;
    const 斜 = { 平均: 1, 越來越快: 1.7, 越來越慢: .3 }[設.節奏]; this.t拆 = Array(n).fill(a); this.t裝 = Array(n).fill(c);
    const 排序 = 鍵 => 活.map(i => 鍵(i)).sort(比).map(k => Math.abs(k[3]));
    排序(i => [前拆(i), 層序(件[i].層), -件[i].遠, i]).forEach((i, r) => this.t拆[i] = a + r / 最 * (b - a - this.拆時));
    排序(i => [前裝(i), -層序(件[i].層), 件[i].遠, -i]).forEach((i, r) => { const x = r / 最; this.t裝[i] = c + x * (斜 + (1 - 斜) * x) * (d - c - this.裝時); });
    this.靜 = 件.map(p => {
      const 飄 = p.家.map((h, k) => { const 差 = p.飄[k] - h; return h + 差 * (k === 2 && 差 < 0 ? Math.min(1, 設.散開) : 設.散開); });
      const 近 = Math.min(6, 1.2 + p.半), c1 = p.家.map((h, k) => k < 2 ? h + p.向[k] * 近 : Math.max(h + p.向[k] * 近, Math.min(h, p.尺[2] / 2 + .3))), c2 = 飄.map((v, k) => v + (c1[k] - v) * .25);
      const ax = [3, 4, 5].map(k => p.亂[k] - .5), L = Math.hypot(...ax);
      return { 飄, c1, c2, ax: ax.map(v => v / L), 相: p.亂.slice(0, 3).map(v => v * 6.28) };
    });
    this.P = new Float64Array(n * 3); this.Q = new Float64Array(n * 4); this.U = new Float64Array(n);      // U＝每件拆開程度
    const 秒 = (k, f) => T[k] + (T[k + 1] - T[k]) * f;
    this.高 = 曲(規.抬高.map(([k, f]) => 秒(k, f)), 規.抬高.map(k => [k[2]]));
    this.#鏡(秒); this.#標();
  }
  // 全部零件在 t 秒的位置 P(n×3) 和四元數 Q(n×4，wxyz)；陣列會重複使用
  位(t) {
    const { n, P, Q, 設 } = this, 高 = this.高(t)[0] * S, 率 = [.55, .47, .62];
    for (let i = 0; i < n; i++) {
      const p = this.D.件[i], e = this.靜[i], u = !this.動[i] ? 0 : t < this.t裝[i] ? ss((t - this.t拆[i]) / this.拆時) : 1 - ss((t - this.t裝[i]) / this.裝時), v = 1 - u; this.U[i] = u;
      for (let k = 0; k < 3; k++) P[i * 3 + k] = p.家[k] * v * v * v + e.c1[k] * 3 * u * v * v + e.c2[k] * 3 * u * u * v + e.飄[k] * u * u * u + Math.sin(率[k] * t + e.相[k]) * .16 * 設.飄動 * u + (k === 2 ? 高 : 0);
      let h = p.轉 * 6.28318 * 設.轉動 * u / 2, s = Math.sin(h); const W = Math.cos(h), X = p.向[0] * s, Y = p.向[1] * s, Z = p.向[2] * s;
      h = (.10 + .05 * Math.sin(t * .4 + e.相[0])) * 設.轉動 * u / 2; s = Math.sin(h); const w = Math.cos(h), x = e.ax[0] * s, y = e.ax[1] * s, z = e.ax[2] * s;
      Q[i * 4] = w * W - x * X - y * Y - z * Z; Q[i * 4 + 1] = w * X + x * W + y * Z - z * Y; Q[i * 4 + 2] = w * Y - x * Z + y * W + z * X; Q[i * 4 + 3] = w * Z + x * Y - y * X + z * W;
    }
    return P;
  }
  #鏡(秒) {
    const { 設, 規, T } = this, M = 規.運鏡[設.運鏡], 終 = M.點.at(-1)[5];
    const 多 = 設.散開 - 1, 近 = M.點[0][7], 遠 = Math.max(...M.點.map(p => p[7])), 退 = D => 遠 > 近 && D > 近 ? (D - 近) / (遠 - 近) * 多 * (多 > 0 ? D * .92 : 遠 - 近) : 0;      // 散得越開鏡頭退得越遠；整車的時候不變
    let K = M.點.map(([k, f, x, y, z, az, el, D]) => { const t = 秒(k, f); return [t, x, y, z + 設.看高 * 10 + Math.max(0, 多) * 150, 終 + (az - 終) * 設.鏡快 - (M.圈 ?? 0) * 設.鏡快 * (1 - t / T[5]), 夾(el + 設.鏡高, -5, 85), (D + 退(D)) * 設.鏡遠]; });
    const 做 = () => 曲(K.map(k => k[0]), K.map(k => k.slice(1)));
    this.走 = 做();
    if (設.鏡頭點.length) {
      K = K.filter(k => 設.鏡頭點.every(q => Math.abs(k[0] - q.秒) >= 2.5));
      for (const q of 設.鏡頭點) K.push([q.秒, ...q.看, q.方位 + 360 * Math.floor((this.走(q.秒)[3] - q.方位) / 360 + .5), q.仰角, q.距離]);
      K.sort((a, b) => a[0] - b[0]); if (K.length === 1) K.push([K[0][0] + 1, ...K[0].slice(1)]);
      this.走 = 做();
    }
  }
  鏡頭(t) {
    const [X, Y, Z, a, e, D] = this.走(t), az = a * 弧, el = e * 弧; let d = [Math.sin(az) * Math.cos(el), -Math.cos(az) * Math.cos(el), Math.sin(el)];
    const 看 = [X * S, Y * S, Z * S], 位 = 看.map((v, k) => v + d[k] * D);
    if (位[2] < .4) { 位[2] = .4; d = 位.map((v, k) => v - 看[k]); const L = Math.hypot(...d); d = d.map(v => v / L); }
    return { 位, 看, d };
  }
  投影(P, i, 鏡) {
    const { 位, d } = 鏡, L = Math.hypot(d[0], d[1]), r = [-d[1] / L, d[0] / L, 0], u = [d[1] * r[2] - d[2] * r[1], d[2] * r[0] - d[0] * r[2], d[0] * r[1] - d[1] * r[0]];
    const v = [0, 1, 2].map(k => P[i * 3 + k] - 位[k]), 點 = q => v[0] * q[0] + v[1] * q[1] + v[2] * q[2], 深 = -點(d);
    return [960 + 焦 * 點(r) / 深, 540 - 焦 * 點(u) / 深, 深];
  }
  #標() {
    const { 設, 規, D, T } = this; this.標 = []; this.缺 = []; this.沒拍到 = []; let 剩 = [];
    if (!設.標示) return;
    for (const 名 of 設.標示項) {
      let 找 = []; for (const r of 規.標示規則[名]) { const R = new RegExp(r, 'u'); 找 = D.件.flatMap((p, i) => R.test(p.名) ? [i] : []); if (找.length) break; }
      if (!找.length) this.缺.push(名); else if (設.引擎 === '整顆不拆' && 引擎組.includes(D.件[找[0]].組)) this.沒拍到.push(名); else 剩.push([名, 找]);
    }
    const 對 = Math.ceil(剩.length / 2); if (!對) return;
    const [, , b, c, d] = T; let 始 = b - 1; const 長 = Math.max(1.8, (c + 1 - 始) / 對);
    while (剩.length && 始 + 長 <= d - 1 && this.標.length < 40) {
      const 中 = 始 + 長 / 2, P = this.位(中), 鏡 = this.鏡頭(中), 這對 = [];
      for (const [名, 找] of 剩) {
        const 候 = 找.map(i => { const [x, y, z] = this.投影(P, i, 鏡); return [z, i, x, y]; }).filter(([z, , x, y]) => z > 1 && x > 80 && x < 1840 && y > 80 && y < 1000).sort(比);
        if (!候.length || 這對.length === 2) continue;
        const [, i, x, y] = 候[0], 邊 = x < 360 ? 1 : x > 1560 ? -1 : x > 960 ? 1 : -1; let 上 = y > 200 ? -110 : 110;
        if (這對.length) {
          const o = 這對[0]; if (Math.hypot(o.中x - x, o.中y - y) < 120) continue;
          if (Math.abs(o.中x + o.邊 * 150 - x - 邊 * 150) < 360 && Math.abs(o.中y + o.上 - y - 上) < 70) 上 = -上;
        }
        這對.push({ 名, 件: i, 始, 終: 始 + 長, 邊, 上, 中x: x, 中y: y });
      }
      this.標.push(...這對); 剩 = 剩.filter(x => !這對.some(k => k.名 === x[0])); 始 += 長;
    }
    this.沒拍到.push(...剩.map(x => x[0]));
  }
  標示(t, P = this.位(t)) {
    const 鏡 = this.鏡頭(t);
    return this.標.filter(k => k.始 <= t && t < k.終).map(k => {
      const [x, y] = this.投影(P, k.件, 鏡);
      return { 名: k.名, 透: Math.min(1, (t - k.始) / .35, (k.終 - t) / .35), x, y, 字x: 夾(x + k.邊 * 150, 200, 1720), 字y: 夾(y + k.上, 50, 1030), 邊: k.邊 };
    });
  }
  聲() {
    const E = [], 出 = [];
    this.D.件.forEach((p, i) => { if (this.動[i]) E.push({ 秒: this.t裝[i] + this.裝時 * .92, 件: i, 級: /螺絲|螺帽|螺栓/.test(p.名) ? '鎖' : p.半 < .6 ? '小' : p.半 < 1.8 ? '中' : '大', 量: .3 + .7 * Math.min(1, Math.sqrt(p.半 / 4)) }); });
    E.sort((a, b) => (b.級 === '鎖') - (a.級 === '鎖') || b.量 - a.量 || a.件 - b.件);
    for (const e of E) if (出.filter(x => Math.abs(x.秒 - e.秒) < .35).length < this.規.音效密[this.設.音效風格]) 出.push(e);
    出.sort((a, b) => a.秒 - b.秒 || a.件 - b.件); const 數 = { 鎖: 0, 小: 0, 中: 0, 大: 0 };
    出.forEach((e, i) => { e.版 = 數[e.級]++ % this.規.音效版數 + 1; e.止 = i + 6 < 出.length ? 出[i + 6].秒 - e.秒 : 9; });
    return 出;
  }
  樂起點() {
    const m = this.規.配樂[this.設.配樂]; if (!m) return null;
    const 終 = this.T[4] - this.設.偏移; return (m.高點.find(h => h >= 終 - 2) ?? m.高點.at(-1)) - 終;
  }
}
