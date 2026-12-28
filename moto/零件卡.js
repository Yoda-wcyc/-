// 零件小卡：造零件卡(D.件, 鎖內) 會自己掛到 body；.開(索引, 語言) 顯示那一件，換語言時再叫一次就換字，.關() 收掉。鎖內＝免費版（說明帶 鎖）時名稱下面放什麼
import { 標, 欄, 零件說明 } from './零件說明.js';

const 樣 = new CSSStyleSheet();      // 不用 <style>：server.py 的 CSP 會擋
樣.replaceSync(`
.零件卡 { position: fixed; z-index: 5; right: max(12px, env(safe-area-inset-right)); top: 76px; width: 340px; max-height: calc(100dvh - 100px); overflow-y: auto; overscroll-behavior: contain; padding: 14px 16px 16px; color: #f5f6f8; background: rgb(18 20 24 / .94); border: 1px solid rgb(255 255 255 / .16); border-radius: 18px; font-size: 16px; line-height: 1.55; }
.零件卡 header { position: sticky; top: -14px; margin: -14px -16px 0; padding: 8px 8px 6px 16px; display: flex; align-items: center; gap: 8px; background: rgb(18 20 24); }
.零件卡 h2 { flex: 1; min-width: 0; font-size: 19px; line-height: 1.3; overflow-wrap: anywhere; }
.零件卡 button { flex: none; width: 44px; height: 44px; font-size: 24px; line-height: 1; }
.零件卡 dt { margin-top: 10px; font-size: 14px; font-weight: 700; color: #ffc46b; }
.零件卡 dd { margin: 0; }
.零件卡 p { margin: 12px 0 0; padding: 8px 12px; border-radius: 12px; background: rgb(255 157 150 / .14); color: #ffc9c4; font-size: 15px; }
@media (max-width: 600px) { .零件卡 { inset: auto 8px max(8px, env(safe-area-inset-bottom)); width: auto; max-height: 56dvh; } }
@media (max-height: 480px) and (min-width: 601px) { .零件卡 { top: 8px; max-height: calc(100dvh - 16px); } }`);

const 做 = (標籤, 字) => Object.assign(document.createElement(標籤), { textContent: 字 });

export function 造零件卡(件, 鎖內) {
  if (!document.adoptedStyleSheets.includes(樣)) document.adoptedStyleSheets.push(樣);
  const 卡 = document.createElement('section'); let 前焦 = null; 卡.className = '零件卡'; 卡.hidden = true; document.body.append(卡);
  const 關 = () => { if (卡.hidden) return; const 在內 = 卡.contains(document.activeElement); 卡.hidden = true; if (在內) 前焦?.focus(); };
  const 開 = (索引, 語言) => {
    const 說 = 件[索引] && 零件說明(件[索引].名, 語言); if (!說) return 關();
    const i = Math.max(0, 欄.indexOf(語言)), 原 = document.activeElement, 新開 = 卡.hidden, 頭 = document.createElement('header'), 鈕 = 做('button', '×'), 表 = document.createElement('dl'), 名 = 做('h2', 說.名);
    if (新開) 前焦 = 原; 卡.lang = 欄[i]; 卡.ariaLabel = 說.名; 鈕.type = 'button'; 鈕.ariaLabel = 標.關[i]; 鈕.onclick = 關; 頭.append(名, 鈕);
    if (!說.鎖) for (const k of ['用', '徵', '時']) 表.append(做('dt', 標[k][i]), 做('dd', 說[k]));
    卡.replaceChildren(頭, ...說.鎖 ? 鎖內() : [表], ...說.提 ? [做('p', 說.提)] : []); 卡.hidden = false; 卡.scrollTop = 0; 鈕.focus({ preventScroll: true });
  };
  卡.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); 關(); } });
  return { 元: 卡, 開, 關 };
}
