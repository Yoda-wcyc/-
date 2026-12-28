// 公開版用：還沒開賣，只列出各方案有什麼。沒有價錢、沒有付款，也不收任何資料
import { 欄, 字典 } from './文字.js';
const 樣 = new CSSStyleSheet();
樣.replaceSync(`
.付款盤 { box-sizing: border-box; width: min(100%, 560px); margin: 0 auto; padding: 16px; color: #f5f6f8; background: #14161a; border: 1px solid rgb(255 255 255 / .16); border-radius: 18px; font-size: 16px; line-height: 1.5; overflow-wrap: anywhere; }
.付款盤 * { box-sizing: border-box; margin: 0; } .付款盤 h2 { font-size: 21px; color: #ffc46b; } .付款盤 p { margin-top: 4px; }
.付款盤 table { width: 100%; margin-top: 12px; border-collapse: collapse; table-layout: fixed; font-size: 14px; line-height: 1.35; }
.付款盤 :is(th, td) { padding: 8px 4px; text-align: center; border-top: 1px solid rgb(255 255 255 / .16); } .付款盤 thead th { border: 0; }
.付款盤 th:first-child { width: 37%; text-align: start; } .付款盤 tbody th { font-weight: 400; }`);
const 對照 = [
  ['比.整台', true, true, true],
  ['比.場景', '一個', '全部', '全部'],
  ['比.引擎', '十秒', '完整慢動作', '完整慢動作'],
  ['比.照片', '有浮水印', '高畫質', '高畫質'],
  ['比.部件', false, true, true],
  ['比.說明', false, true, true],
  ['比.車庫', false, true, true],
  ['比.海報', false, false, true],
  ['比.影片', false, false, true],
];
const 造 = (標, 字, ...子) => { const e = document.createElement(標); if (字) e.textContent = 字; e.append(...子); return e; };
export function 造付款盤() {
  if (!document.adoptedStyleSheets.includes(樣)) document.adoptedStyleSheets.push(樣);
  const 元 = document.createElement('section'); 元.className = '付款盤';
  const 開 = async 碼 => {
    const 語 = 鍵 => 字典[鍵][Math.max(0, 欄.indexOf(碼))], 格 = v => { const t = 造('td', typeof v === 'string' ? 語(v) : v ? '✓' : '–'); if (typeof v !== 'string') t.setAttribute('aria-label', 語(v ? '有這項' : '沒這項')); return t; };
    元.replaceChildren(造('h2', 語('即將')), 造('p', 語('即將說明')), 造('table', '', 造('thead', '', 造('tr', '', ...['功能', '免費', 'single', 'keepsake'].map(k => 造('th', 語(k))))), 造('tbody', '', ...對照.map(([k, ...值]) => 造('tr', '', 造('th', 語(k)), ...值.map(格))))));
  };
  return { 元, 開 };
}
