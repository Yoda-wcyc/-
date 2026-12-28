// 「我的車庫」面板。用法（展.js 的 盤 表加一行、index.html 加一顆 data-盤="車庫" 的按鈕）：
//   const 庫盤 = 造車庫盤({ 色表: 重機色, 選配, 套用: ({ 色, 改 }) => {…}, 亮件: 名們 => {…} });   盤.車庫 = () => [庫盤.元素];
//   模型和漆都載好以後叫一次 庫盤.套用()，把上次選的那台套回畫面（太早叫，漆還不在，會壞）
// 選配 = { 排氣管: [{ 鍵: '存檔用的代號', 字: '字典的鍵' }], 後照鏡: […], 輪框: [{ …, 色: { 代號: { 圓: '#色', 字 } } }] }，有色的存成「款/色」；沒給或空的欄位先不顯示；原廠是 null，自動排第一個。
import { 字典, 語, 寫, 現在的語言 } from './語言.js';
import { 車庫, 車庫字, 項目, 改裝欄, 最大檔, 換出, 換入, 地區, 預設單位, 寫里程, 寫日期, 現里程, 查到期, 亮件名, 新號, 匯出, 匯入 } from './車庫.js';
Object.assign(字典, 車庫字);

// 頁面的安全規則不准 <style>，所以用 CSSStyleSheet
const 樣 = new CSSStyleSheet(); 樣.replaceSync(`
#車庫 { width: 100%; max-height: min(48dvh, 520px); overflow-y: auto; overscroll-behavior: contain; scroll-padding-top: 60px; padding: 0 6px 6px; font-size: 15px; text-align: start; }
#車庫 p { width: auto; text-align: start; font-size: 13px; color: var(--淡); }
#車庫 #車庫訊 { position: sticky; top: 0; z-index: 1; font-size: 15px; color: #1a1409; background: var(--亮); border-radius: 10px; } #車庫 #車庫訊:not(:empty) { padding: 8px 12px; margin-bottom: 8px; } #車庫 #車庫訊.壞 { background: #ff9d96; }
#車庫 h2 { font-size: 15px; margin: 16px 0 6px; }
#車庫 .列 { display: flex; flex-wrap: wrap; gap: 8px; align-items: end; margin-top: 8px; } #車庫 .列 > * { flex: 1 1 130px; min-width: 0; }
#車庫 label { display: grid; gap: 3px; font-size: 13px; color: var(--淡); }
#車庫 :is(input:not([type=radio]), select) { width: 100%; min-height: 44px; padding: 0 10px; font-size: 16px; color: var(--字); background: rgb(255 255 255 / .08); border: 1px solid var(--線); border-radius: 12px; } #車庫 option { color: #f5f6f8; background: #14161a; }
#車庫 button { border: 1px solid var(--線); } #車庫 button.主 { background: var(--亮); color: #1a1409; font-weight: 700; border-color: var(--亮); } #車庫 button.主:hover { background: #ffd491; } #車庫 button.刪 { color: #ff9d96; }
#車庫 .頁 { display: flex; gap: 6px; margin-top: 8px; } #車庫 .頁 button { flex: 1; } #車庫 button[aria-pressed=true] { background: rgb(255 196 107 / .18); color: #ffd491; border-color: var(--亮); }
#車庫 .頁 { align-items: center; margin-top: 0; } #車庫 .頁 button { flex: 1 1 auto; min-width: 0; padding: 0 3px; } #車庫 .頁 h2 { flex: 1; margin: 0; } #車庫 .頁 button.關 { flex: none; width: 44px; padding: 0; font-size: 24px; line-height: 1; border: 0; } #車庫 .關::before { content: '×'; }
#車庫 .改 { display: grid; grid-template-columns: 52px 1fr; align-items: center; margin-top: 4px; } #車庫 .項 { font-size: 13px; color: var(--淡); } #車庫 .款們 { display: flex; flex-wrap: wrap; gap: 4px 3px; } #車庫 .款 { position: relative; display: flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; padding: 0 7px; font-size: 14px; color: var(--字); border: 1px solid var(--線); border-radius: 12px; cursor: pointer; }
#車庫 .框色 { display: flex; } #車庫 .框色 label { position: relative; width: 44px; height: 44px; place-content: center; border: 2px solid transparent; border-radius: 12px; cursor: pointer; } #車庫 .框色 i { width: 26px; height: 26px; border-radius: 50%; border: 2px solid rgb(255 255 255 / .75); } #車庫 :is(.款, .框色) input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
#車庫 :is(.款, .改:not(:has([value=""]:checked)) .框色 label):has(:checked) { border-color: var(--亮); background: rgb(255 196 107 / .18); } #車庫 :is(.款, .框色 label):has(:focus-visible) { outline: 3px solid var(--亮); outline-offset: 1px; }
#車庫 .存 { position: sticky; bottom: -6px; z-index: 1; align-items: center; padding: 6px 0; background: #14161a; } #車庫 .存 #庫試 { flex: 2 1 150px; color: var(--亮); } #車庫 .存 #庫試:empty { display: none; }
#車庫 fieldset { border: 0; padding: 0; margin-top: 6px; min-width: 0; } #車庫 legend { font-size: 13px; color: var(--淡); padding: 0; } #車庫 .色們 { display: grid; grid-template-columns: repeat(auto-fit, minmax(42px, 1fr)); }
#車庫 .色們 label { position: relative; justify-items: center; align-content: center; min-height: 54px; color: var(--字); cursor: pointer; border-radius: 12px; border: 2px solid transparent; } #車庫 .色們 input { position: absolute; inset: 0; opacity: 0; width: 100%; height: 100%; cursor: pointer; } #車庫 .色們 i { width: 28px; height: 28px; border-radius: 50%; border: 2px solid rgb(255 255 255 / .75); }
#車庫 .色們 label:has(:checked) { border-color: var(--亮); } #車庫 .色們 label:has(:focus-visible) { outline: 3px solid var(--亮); outline-offset: 1px; }
#車庫 ul { list-style: none; padding: 0; } #車庫 li { border-top: 1px solid var(--線); } #車庫 .筆 { display: flex; gap: 8px; align-items: center; padding: 6px 0; } #車庫 .筆 > div { flex: 1; min-width: 0; overflow-wrap: anywhere; }
#車庫 summary { min-height: 48px; display: flex; align-items: center; gap: 8px; cursor: pointer; border-radius: 10px; } #車庫 summary::before { content: "▸"; color: var(--淡); } #車庫 [open] > summary::before { rotate: 90deg; } #車庫 summary span:first-child { flex: 1; } #車庫 details { padding-bottom: 2px; } #車庫 details form { padding-bottom: 10px; }
#車庫 .態 { font-size: 13px; padding: 2px 9px; border-radius: 9px; color: var(--淡); border: 1px solid var(--線); white-space: nowrap; } #車庫 .態.到期 { background: #ff9d96; color: #2a0906; border-color: #ff9d96; font-weight: 700; } #車庫 .態.快到 { background: var(--亮); color: #1a1409; border-color: var(--亮); font-weight: 700; }
`); document.adoptedStyleSheets.push(樣);

// 文字一律走 textContent／屬性，客人打的字不會變成網頁
const 造 = (標, 屬 = {}, ...子) => { const e = document.createElement(標); for (const [k, v] of Object.entries(屬)) if (k in e) e[k] = v; else e.setAttribute(k, v); e.append(...子); return e; };
const 欄 = (字, 入) => 造('label', {}, 字, 入);
const 今天 = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };

// 看近(類 或 null)＝點了哪一類改裝件，讓鏡頭靠過去；關＝按 × 要做的事
export function 造車庫盤({ 色表, 選配 = {}, 套用 = () => {}, 亮件 = () => {}, 看近 = () => {}, 關 = () => {}, 儲 }) {
  try { 儲 ??= localStorage; } catch { 儲 = { getItem: () => null, setItem() { throw new Error('不能存'); } }; }      // 封鎖儲存時，連讀 localStorage 都會丟錯
  const 庫 = new 車庫(儲, 預設單位(navigator.languages)), 訊 = 造('p', { id: '車庫訊', role: 'status' }), 身 = 造('div'), 元素 = 造('section', { id: '車庫' }, 訊, 身);
  let 頁 = '我的車', 新增 = false, 亮 = false, 上亮 = '', 試 = false;
  const 區 = () => 地區(現在的語言, navigator.languages), 位 = () => 庫.料.單位, 程 = v => 寫里程(v, 位(), 區()), 期 = v => 寫日期(v, 區()), 筆 = r => `${期(r.日)} · ${程(r.里程)}`;
  let 鐘; const 說 = (鍵, 參, 壞 = false) => { clearTimeout(鐘); 訊.textContent = ''; if (!鍵) return; 寫(訊, 鍵, 參); 訊.classList.toggle('壞', 壞); if (!壞) 鐘 = setTimeout(() => { 訊.textContent = ''; }, 5000); };
  const 改 = (做, 好 = '車庫.已存') => { try { 庫.改(做); } catch (e) { console.warn(e); 說('車庫.存不了', {}, true); return false; } 說(好); return true; };
  const 這台 = 料 => 料.車.find(c => c.id === 料.選), 套 = () => { const c = 庫.車; 試 = false; 套用({ 色: c?.色, 改: { ...c?.改 } }); };
  const 送亮 = () => { const 名 = 亮 && 庫.車 ? 亮件名(查到期(庫.車, 今天())) : []; if (名.join() !== 上亮) { 上亮 = 名.join(); 亮件(名); } };
  const 鈕 = (鍵, 做, 屬 = {}) => 造('button', { type: 'button', id: '庫鈕' + 鍵, textContent: 語(鍵), onclick: 做, ...屬 });
  const 送出 = 鍵 => 造('button', { type: 'submit', className: '主', textContent: 語(鍵) });
  const 程欄 = (名, 值, 屬 = {}) => 造('input', { name: 名, type: 'number', inputMode: 'numeric', min: 0, max: 999999, step: 1, value: 換出(值, 位()) ?? '', ...屬 });
  const 表單 = (id, 做, ...子) => 造('form', { id, onsubmit: e => { e.preventDefault(); 做(e.target.elements); } }, ...子);

  function 車頁() {
    const c = 新增 ? null : 庫.車, 現 = c && 現里程(c), 單 = 語(位() === 'mi' ? '車庫.英里' : '車庫.公里');
    // 讀表單現在選的：輪框這種有顏色的，存成「款/色」
    const 讀改 = f => Object.fromEntries(改裝欄.map(k => [k, f[k]?.value ? [f[k].value, ...f[k].value.includes('/') || !選配[k]?.find(o => o.鍵 === f[k].value)?.色 ? [] : [f[k + '色'].value]].join('/') : null]));
    const 選們 = 改裝欄.filter(k => 選配[k]?.length || c?.改[k]).map(k => { const 有 = [...選配[k] ?? []], 值 = c?.改[k] ?? '', [款, 款色] = 值.split('/'), 中 = 有.some(o => o.鍵 === 款 && (o.色 ? 款色 in o.色 : !款色)) ? 款 : 值; if (值 && 中 === 值 && !有.some(o => o.鍵 === 值)) 有.push({ 鍵: 值 });      // 備份裡有、這版沒有的改裝件，照留不丟
      const 顆 = (鍵, 字) => 造('label', { className: '款' }, 造('input', { type: 'radio', name: k, value: 鍵, defaultChecked: 鍵 === 中 }), 造('span', { textContent: 字 })), 色們 = 有.find(o => o.色)?.色;
      return 造('div', { className: '改', role: 'radiogroup', ariaLabel: 語('改裝.' + k) }, 造('span', { className: '項', textContent: 語('改裝.' + k) }), 造('div', { className: '款們' }, 顆('', 語('改裝.原廠')), ...有.map(o => 顆(o.鍵, o.字 ? 語(o.字) : o.鍵)),
        ...色們 ? [造('span', { className: '框色', role: 'radiogroup', ariaLabel: 語('改裝.輪框顏色') }, ...Object.entries(色們).map(([鍵, v], n) => { const i = 造('i'); i.style.background = v.圓; return 造('label', { title: 語(v.字) }, 造('input', { type: 'radio', name: k + '色', value: 鍵, defaultChecked: 中 === 款 && 款色 in 色們 ? 鍵 === 款色 : !n, ariaLabel: 語(v.字) }), i); }))] : [])); });
    const 色 = c && 色表[c.色] ? c.色 : Object.keys(色表)[0];
    const 試話 = 造('p', { id: '庫試', role: 'status' }), 表 = 表單('庫車表', f => {
      const 里程 = 換入(f.里程.value, 位(), 現), 錄 = c?.紀錄.length ? Math.max(...c.紀錄.map(r => r.里程)) : 0, 名 = f.車名.value.trim();
      if (!名) { f.車名.value = ''; f.車名.reportValidity(); return; }
      if (里程 !== null && 里程 < 錄) { 說('車庫.里程太低', { 數: 程(錄) }, true); f.里程.focus(); return; }
      const 新 = { 名, 年: f.年份.value ? +f.年份.value : null, 里程, 色: f.車色.value, 改: 讀改(f) };
      if (改(料 => { if (c) Object.assign(料.車.find(x => x.id === c.id), 新); else { const id = 新號(料.車); 料.車.push({ id, ...新, 提醒: {}, 紀錄: [] }); 料.選 = id; } })) { 新增 = false; 套(); 畫('庫鈕車庫.我的車'); }
    },
      造('fieldset', {}, 造('legend', { className: '藏', textContent: 語('顏色') }), 造('div', { className: '色們' }, ...Object.entries(色表).map(([k, v]) => { const i = 造('i'); i.style.background = v.圓; return 造('label', {}, 造('input', { type: 'radio', name: '車色', value: k, checked: k === 色 }), i, 語('顏色.' + k)); }))),
      ...選們,
      造('div', { className: '列' }, 欄(語('車庫.車名'), 造('input', { name: '車名', id: '庫車名', required: true, maxLength: 40, autocomplete: 'off', value: c?.名 ?? '', 'aria-describedby': '庫別填' }))),
      造('p', { id: '庫別填', textContent: 語('車庫.別填') }),
      造('div', { className: '列' }, 欄(語('車庫.年份'), 造('input', { name: '年份', type: 'number', inputMode: 'numeric', min: 1900, max: 2100, step: 1, value: c?.年 ?? '' })), 欄(語('車庫.里程', { 位: 單 }), 程欄('里程', 現))),
      造('div', { className: '列 存' }, 送出('車庫.儲存'), 試話, ...新增 && 庫.料.車.length ? [鈕('車庫.取消', () => { 新增 = false; 畫('庫選'); })] : []), ...c ? [造('div', { className: '列' }, 鈕('車庫.刪車', () => {
        if (confirm(語('車庫.問刪車', { 名: c.名 })) && 改(料 => { 料.車 = 料.車.filter(x => x.id !== c.id); 料.選 = 料.車[0]?.id ?? null; }, '車庫.已刪')) { 套(); 畫(庫.車 ? '庫選' : '庫車名'); } }, { className: '刪' }))] : []);
    表.onchange = ({ target: { name } }) => { const 類 = 改裝欄.find(k => name === k || name === k + '色'); if (!類 && name !== '車色') return; const f = 表.elements; if (name === 類 + '色' && !f[類].value) f[類].value = 選配[類][0].鍵;      // 還是原廠就點顏色：直接換上第一款
      試 = true; 看近(類 ?? null); 套用({ 色: f.車色.value, 改: 讀改(f) }); 寫(試話, '車庫.試裝'); };
    return [表];
  }

  function 保養頁() {
    const c = 庫.車, 列 = 查到期(c, 今天()), 急 = 列.filter(x => x.狀態 === '到期' || x.狀態 === '快到').sort((a, b) => (b.狀態 === '到期') - (a.狀態 === '到期')), 單 = 語(位() === 'mi' ? '車庫.英里' : '車庫.公里');
    const 下次 = x => { const a = x.下次.里程 !== null && 程(x.下次.里程), b = x.下次.日 && 期(x.下次.日); return 語('車庫.下次', { 值: a && b ? 語('車庫.或', { 甲: a, 乙: b }) : a || b }); }, 態 = x => 造('span', { className: '態 ' + x.狀態, textContent: 語('狀態.' + x.狀態) });
    return [
      造('h2', { textContent: 語('車庫.需處理') }),
      ...急.length ? [造('ul', {}, ...急.map(x => 造('li', { className: '筆' }, 造('div', {}, 語('保養.' + x.項), 造('p', { textContent: 下次(x) })), 態(x)))), 鈕('車庫.亮', () => { 亮 = !亮; 畫('庫鈕車庫.亮'); }, { ariaPressed: 亮 })] : [造('p', { textContent: 語('車庫.沒到期') })],
      造('h2', { textContent: 語('車庫.記一筆') }),
      表單('庫錄表', f => {
        const r = { 日: f.日期.value, 里程: 換入(f.里程.value, 位()), 項: f.項目.value, 註: f.備註.value.trim() };
        if (改(料 => { const 錄 = 這台(料).紀錄; 錄.push({ id: 新號(錄), ...r }); })) 畫('庫項');
      },
        造('div', { className: '列' }, 欄(語('車庫.項目'), 造('select', { name: '項目', id: '庫項' }, ...Object.keys(項目).map(k => new Option(語('保養.' + k), k))))),
        造('div', { className: '列' }, 欄(語('車庫.日期'), 造('input', { name: '日期', type: 'date', required: true, min: '1980-01-01', max: 今天(), value: 今天() })), 欄(語('車庫.里程', { 位: 單 }), 程欄('里程', 現里程(c), { required: true }))),
        造('div', { className: '列' }, 欄(語('車庫.備註'), 造('input', { name: '備註', maxLength: 200, autocomplete: 'off' }))), 造('div', { className: '列' }, 送出('車庫.記一筆'))),
      造('h2', { textContent: 語('車庫.項目表') }), 造('p', { textContent: 語('車庫.照手冊') }),
      造('ul', {}, ...列.map(x => 造('li', {}, 造('details', { id: '庫細' + x.項 }, 造('summary', { id: '庫題' + x.項 }, 造('span', { textContent: 語('保養.' + x.項) }), 態(x)),
        造('p', { textContent: 語('車庫.上次', { 值: x.上次 ? 筆(x.上次) : 語('車庫.沒做過') }) }), ...x.下次 ? [造('p', { textContent: 下次(x) })] : [],
        表單('庫醒' + x.項, f => {
          const 舊 = c.提醒[x.項]?.里程 ?? null, t = { 里程: 換入(f.每里程.value, 位(), 舊), 月: f.每月.value ? +f.每月.value : null };
          if (改(料 => { 這台(料).提醒[x.項] = t; })) 畫('庫題' + x.項);
        }, 造('div', { className: '列' }, 欄(語('車庫.每里程', { 位: 單 }), 程欄('每里程', c.提醒[x.項]?.里程 ?? null, { min: 1 })), 欄(語('車庫.每月'), 造('input', { name: '每月', type: 'number', inputMode: 'numeric', min: 1, max: 240, step: 1, value: c.提醒[x.項]?.月 ?? '' })), 送出('車庫.儲存'))))))),
      ...c.紀錄.length ? [造('h2', { textContent: 語('車庫.歷史') }), 造('ul', {}, ...c.紀錄.toSorted((a, b) => b.日.localeCompare(a.日) || b.里程 - a.里程 || b.id - a.id).map(r => { const 話 = `${語('保養.' + r.項)} · ${筆(r)}`;
        return 造('li', { className: '筆' }, 造('div', {}, 語('保養.' + r.項), 造('p', { textContent: 筆(r) }), ...r.註 ? [造('p', { textContent: r.註 })] : []), 鈕('車庫.刪', () => {
          if (confirm(語('車庫.問刪紀錄', { 值: 話 })) && 改(料 => { const t = 這台(料); t.紀錄 = t.紀錄.filter(y => y.id !== r.id); }, '車庫.已刪')) 畫('庫項'); }, { id: '庫刪' + r.id, className: '刪', ariaLabel: 語('車庫.刪紀錄', { 值: 話 }) })); }))] : [],
    ];
  }

  function 備份() {
    const 檔 = 造('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => {
      const f = 檔.files[0]; 檔.value = ''; if (!f) return; let 新;
      try { if (f.size > 最大檔) throw new Error('太大'); 新 = 匯入(await f.text()); } catch (e) { console.warn(e); 說('車庫.壞檔', {}, true); return; }
      const 舊 = 庫.讀().車.length; if (舊 && !confirm(語('車庫.問匯入', { 舊, 新: 新.車.length }))) return;
      if (改(料 => Object.assign(料, 新), '車庫.匯入好')) { 新增 = false; 套(); 畫(); }
    } });
    const 換 = 造('select', { id: '庫單位', onchange: () => { if (改(料 => { 料.單位 = 換.value; }, '')) 畫('庫單位'); else 換.value = 位(); } }, ...[['km', '公里'], ['mi', '英里']].map(([k, 字]) => new Option(語('車庫.' + 字), k, false, k === 位())));
    return [造('h2', { textContent: 語('車庫.備份') }), 造('p', { textContent: 語('車庫.只在這裡') }), 造('div', { className: '列' },
      鈕('車庫.匯出', () => { const u = URL.createObjectURL(new Blob([匯出(庫.讀())], { type: 'application/json' })); 造('a', { href: u, download: `s1000r-garage-${今天()}.json` }).click(); setTimeout(() => URL.revokeObjectURL(u), 6e4); }), 鈕('車庫.匯入', () => 檔.click()), 檔, 欄(語('車庫.單位'), 換))];
  }

  /** 重畫；焦＝畫完把鍵盤焦點放到哪個 id，沒給就留在原來那個 */
  function 畫(焦 = 元素.contains(document.activeElement) ? document.activeElement.id : '') {
    if (試) 套();      // 試裝沒存就重畫了：車子跟著回到存的樣子
    const 開 = [...身.querySelectorAll('details[open]')].map(e => e.id), 車 = 庫.料.車, 高 = 元素.scrollTop; if (!車.length) { 新增 = true; 頁 = '我的車'; }
    元素.setAttribute('aria-label', 語('車庫'));
    身.replaceChildren(
      造('div', { className: '頁' }, ...車.length ? ['我的車', '保養'].map(k => 鈕('車庫.' + k, () => { 頁 = k; 新增 = false; 畫(); }, { ariaPressed: k === 頁 && !新增 })) : [造('h2', { textContent: 語('車庫') })], 造('button', { type: 'button', className: '關', ariaLabel: 語('車庫.關閉'), onclick: 關 })),
      ...頁 === '保養' ? 保養頁() : 車頁(),
      ...車.length ? [造('div', { className: '列' }, 欄(語('車庫.選車'), 造('select', { id: '庫選', onchange: e => { const id = +e.target.value; if (改(料 => { 料.選 = id; }, '')) { 新增 = false; 套(); } 畫('庫選'); } }, ...車.map(c => new Option(c.名, c.id, false, c.id === 庫.料.選)))), 鈕('車庫.新增車', () => { 新增 = true; 頁 = '我的車'; 畫('庫車名'); }, { ariaPressed: 新增 }))] : [], ...備份());
    for (const id of 開) { const e = 身.querySelector('#' + CSS.escape(id)); if (e) e.open = true; }
    元素.scrollTop = 高; if (焦) 身.querySelector('#' + CSS.escape(焦))?.focus(); 送亮();
  }

  元素.addEventListener('keydown', e => { if (e.key !== 'Escape') e.stopPropagation(); });      // 走動模式會把 W A S D 拿去走路，打字就打不出來
  addEventListener('換語言', () => 畫());
  addEventListener('storage', e => { if (e.key === '車庫') { 庫.讀(); 畫(); } });      // 另一個分頁改了
  畫(''); if (庫.壞) 說('車庫.讀不懂', {}, true);
  return { 元素, 套用: 套 };
}
