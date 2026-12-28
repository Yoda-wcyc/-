// 「帶走」選單：海報、桌布、短影片。自己帶樣式和五種語言，跟 展.css 同一組顏色變數。
// 接法（展.js）：const 出盤 = 裝出圖盤(出接, { 可: 類 => 這個方案能不能做, 買: 類 => 打開付款卡 });  出盤.開()
// 出接 要有：圖、景、眼、車組、車、D、陣、批、開工()、收工()、佈景(底)、擺成(看, 開, 角)、轉引擎(角)、畫(鏡, 寬, 高, 目標)。出片.js 只有紀念版拿得到，所以要用到才載入。
import { 字典, 語 } from './語言.js';
import { 做海報, 做桌布, 桌布表, 重點 } from './出圖.js';
const 片 = () => import('./出片.js');

Object.assign(字典, {
  '出.標題': ['Posters, wallpapers & video', 'Pósters, fondos y vídeo', 'ポスター・壁紙・動画', '海報、桌布、短影片', '海报、壁纸、短视频'],
  '出.關閉': ['Close', 'Cerrar', '閉じる', '關閉', '关闭'],
  '出.類別': ['Type', 'Tipo', '種類', '類別', '类别'],
  '出.海報': ['Poster', 'Póster', 'ポスター', '海報', '海报'],
  '出.桌布': ['Wallpaper', 'Fondo', '壁紙', '桌布', '壁纸'],
  '出.影片': ['Video', 'Vídeo', '動画', '短影片', '短视频'],
  '出.車名': ['Name of your bike', 'Nombre de tu moto', 'バイクの名前', '車名', '车名'],
  '出.一行': ['One line of text', 'Una línea de texto', 'ひとこと', '一行字', '一行字'],
  '出.可不填': ['Optional', 'Opcional', '任意', '可以不填', '可不填'],
  '出.版型': ['Style', 'Estilo', 'デザイン', '版型', '版式'],
  '出.深': ['Dark', 'Oscuro', 'ダーク', '深色', '深色'],
  '出.淺': ['Light', 'Claro', 'ライト', '淺色', '浅色'],
  '出.格式': ['File type', 'Formato', 'ファイル形式', '檔案格式', '文件格式'],
  '出.大小': ['Size', 'Tamaño', 'サイズ', '尺寸', '尺寸'],
  '出.手機': ['Phone', 'Móvil', 'スマホ', '手機', '手机'],
  '出.電腦': ['Computer', 'Ordenador', 'パソコン', '電腦', '电脑'],
  '出.4K': ['4K', '4K', '4K', '4K', '4K'],
  '出.海報說明': ['A3 portrait, 300 dpi, with your color and custom parts', 'A3 vertical, 300 ppp, con tu color y tus accesorios', 'A3縦・300 dpi。選んだカラーとカスタムパーツで作成します', 'A3 直式、300 dpi，用你選的車色和改裝件', 'A3 竖版、300 dpi，使用你选的车色和改装件'],
  '出.桌布說明': ['Uses the current scene, color and angle', 'Usa la escena, el color y el ángulo actuales', '今のシーン・カラー・角度で作成します', '用現在的場景、車色和角度', '使用当前的场景、车色和角度'],
  '出.影片說明': ['15 seconds, 1080 × 1920, no sound', '15 segundos, 1080 × 1920, sin sonido', '15秒・1080 × 1920・音声なし', '15 秒、1080 × 1920、沒有聲音', '15 秒、1080 × 1920、无声音'],
  '出.開始': ['Create', 'Crear', '作成', '開始製作', '开始制作'],
  '出.取消': ['Cancel', 'Cancelar', 'キャンセル', '取消', '取消'],
  '出.下載': ['Download', 'Descargar', 'ダウンロード', '下載', '下载'],
  '出.再做': ['Make another', 'Crear otro', 'もう一度作成', '再做一個', '再做一个'],
  '出.進度': ['Creating… {數}%', 'Creando… {數} %', '作成中 {數}%', '製作中 {數}%', '制作中 {數}%'],
  '出.完成': ['Done. {寬} × {高}, {大} MB', 'Listo. {寬} × {高}, {大} MB', '完成しました。{寬} × {高}、{大} MB', '做好了，{寬} × {高}，{大} MB', '已完成，{寬} × {高}，{大} MB'],
  '出.已取消': ['Canceled', 'Cancelado', 'キャンセルしました', '已取消', '已取消'],
  '出.失敗': ['Something went wrong. Close other tabs and try again.', 'Algo salió mal. Cierra otras pestañas e inténtalo de nuevo.', '作成できませんでした。ほかのタブを閉じて、もう一度お試しください', '沒做成。請關掉其他分頁再試一次', '制作失败，请关闭其他标签页后重试'],
  '出.不能影片': ['This browser can’t create videos. Please use the latest Chrome, Edge or Safari.', 'Este navegador no puede crear vídeos. Usa la última versión de Chrome, Edge o Safari.', 'このブラウザでは動画を作成できません。最新のChrome、Edge、Safariをお使いください', '這個瀏覽器不能輸出影片，請用最新版的 Chrome、Edge 或 Safari', '此浏览器无法导出视频，请使用最新版 Chrome、Edge 或 Safari'],
  '出.限重機': ['Posters and videos are only available for the motorcycle.', 'Los pósters y vídeos solo están disponibles para la moto.', 'ポスターと動画はバイクのみ対応しています', '海報和短影片只有重機能做', '海报和短视频仅支持摩托车'],
  '出.要紀念版': ['{項}: included in the Keepsake plan', '{項}: incluido en el plan Recuerdo', '「{項}」は「記念版」に含まれます', '「{項}」包含在「紀念版」方案裡', '“{項}”包含在“纪念版”方案中'],
  '出.預覽': ['Preview', 'Vista previa', 'プレビュー', '預覽', '预览'],
});

const 樣式 = `
#出盤 { margin: auto; width: min(440px, calc(100vw - 24px)); max-height: calc(100dvh - 24px); padding: 18px; overflow-y: auto; overscroll-behavior: contain; color: var(--字); background: #14161a; border: 1px solid var(--線); border-radius: 18px; }
#出盤::backdrop { background: rgb(0 0 0 / .62); }
#出盤 form { display: grid; gap: 14px; } #出盤 header { display: flex; align-items: center; justify-content: space-between; gap: 12px; } #出盤 h2 { font-size: 19px; line-height: 1.3; }
#出盤 .關 { flex: none; display: grid; place-items: center; } #出盤 svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; }
#出盤 fieldset { border: 0; padding: 0; min-width: 0; } #出盤 legend, #出盤 .欄 > span { padding: 0; margin-bottom: 6px; font-size: 14px; color: var(--淡); }
#出盤 .選 { display: flex; padding: 3px; border: 1px solid var(--線); border-radius: 15px; } #出盤 .選 label { flex: 1; min-width: 0; position: relative; display: grid; place-items: center; min-height: 44px; padding: 0 6px; border-radius: 12px; text-align: center; color: var(--淡); cursor: pointer; }
#出盤 .選 input { position: absolute; inset: 0; opacity: 0; cursor: pointer; } #出盤 .選 label:has(:checked) { background: #f5f6f8; color: #14161a; font-weight: 700; } #出盤 .選 label:has(:focus-visible) { outline: 3px solid var(--亮); outline-offset: 2px; }
#出盤 .欄 { display: grid; } #出盤 .欄 input { width: 100%; min-height: 46px; padding: 0 14px; background: rgb(255 255 255 / .06); border: 1px solid var(--線); border-radius: 12px; } #出盤 .欄 input::placeholder { color: #8d95a1; }
#出盤 .說 { font-size: 14px; color: var(--淡); } #出盤 .大 { display: grid; place-items: center; width: 100%; min-height: 50px; border-radius: 14px; background: var(--亮); color: #1a1409; font-weight: 700; text-decoration: none; } #出盤 .大:hover { background: #ffd491; } #出盤 .大:disabled { opacity: .45; cursor: default; } #出盤 .次 { background: none; color: var(--字); border: 1px solid var(--線); } #出盤 .次:hover { background: rgb(255 255 255 / .08); }
#出盤 .果 { display: grid; gap: 12px; } #出盤 .果:empty { display: none; } #出盤 progress { width: 100%; height: 8px; accent-color: var(--亮); } #出盤 [role=status] { font-size: 15px; text-align: center; } #出盤 .看 { display: block; margin: 0 auto; max-width: 100%; max-height: min(44dvh, 420px); border-radius: 12px; }`;

/** 按「鈕」打開選單 */
export function 裝出圖盤(接, { 可 = () => true, 買 = () => {}, 浮水印 = () => '' }) {
  const 張 = new CSSStyleSheet(); 張.replaceSync(樣式); document.adoptedStyleSheets.push(張);      // 用這個寫法，網站禁止內嵌樣式也能用
  const 造 = (名, 屬 = {}, ...子) => { const e = Object.assign(document.createElement(名), 屬); e.append(...子); return e; };
  const 字 = (名, 鍵, 屬) => { const e = 造(名, 屬, 語(鍵)); e.dataset.語 = 鍵; return e; };      // data-語：換語言時 語言.js 會自己更新
  const 選組 = (名, 鍵, 們, 藏標) => { const l = 字('legend', 鍵, { className: 藏標 ? '藏' : '' }); return 造('fieldset', {}, l, 造('div', { className: '選' }, ...們.map(([值, k], i) => 造('label', {}, 造('input', { type: 'radio', name: 名, value: 值, defaultChecked: !i }), k ? 字('span', k) : 值)))); };
  const 填 = (名, 鍵, 長) => { const i = 造('input', { name: 名, type: 'text', maxLength: 長, autocomplete: 'off', placeholder: 語('出.可不填') }); i.dataset.語屬 = 'placeholder:出.可不填'; return 造('label', { className: '欄' }, 字('span', 鍵), i); };
  const 關 = 造('button', { type: 'button', className: '關', ariaLabel: 語('出.關閉') }); 關.dataset.語屬 = 'aria-label:出.關閉'; 關.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const 題 = 字('h2', '出.標題', { id: '出題' }), 名 = 填('名', '出.車名', 40), 句 = 填('句', '出.一行', 60), 版 = 選組('版', '出.版型', [['深', '出.深'], ['淺', '出.淺']]), 式 = 選組('式', '出.格式', [['PNG'], ['PDF']]), 款 = 選組('款', '出.大小', Object.keys(桌布表).map(k => [k, '出.' + k])), 說 = 造('p', { className: '說' });
  const 鈕 = 字('button', '出.開始', { className: '大' }), 停 = 字('button', '出.取消', { type: 'button', className: '大 次' }), 再 = 字('button', '出.再做', { type: 'button', className: '大 次' }), 條 = 造('progress', { max: 100 }), 話 = 造('p', { role: 'status' }), 果 = 造('div', { className: '果' }), 設 = 造('div', {}, 選組('類', '出.類別', [['海報', '出.海報'], ['桌布', '出.桌布'], ['影片', '出.影片']], true)), 表 = 造('form', { method: 'dialog' }, 造('header', {}, 題, 關), 設, 名, 句, 版, 式, 款, 說, 果, 條, 話, 鈕, 停, 再), 盤 = 造('dialog', { id: '出盤' }, 表);
  盤.setAttribute('aria-labelledby', '出題'); 條.dataset.語屬 = 'aria-label:出.標題'; 條.ariaLabel = 語('出.標題'); document.body.append(盤);
  let 手 = null, 址 = null, 能 = null; const 值 = k => new FormData(表).get(k), 說話 = (鍵, 參 = {}) => { 話.dataset.語 = 鍵; 話.dataset.參 = JSON.stringify(參); 話.textContent = 鍵 && 語(鍵, 參); };
  const 清果 = () => { if (址) URL.revokeObjectURL(址); 址 = null; 果.replaceChildren(); 話.textContent = ''; };
  const 畫 = () => {
    const 類 = 值('類') ?? 上類, 鎖 = !可(類), 忙 = !!手, 好 = !!址, 收 = 忙 || 好; for (const [e, 們] of [[名, ['海報', '影片']], [句, ['海報', '影片']], [版, ['海報']], [式, ['海報']], [款, ['桌布']]]) e.hidden = 收 || 鎖 || !們.includes(類);
    const 轎 = 接.車 !== '重機' && 類 !== '桌布', 不能 = 類 === '影片' && 能 === false, 鍵 = 鎖 ? '出.要紀念版' : 轎 ? '出.限重機' : 不能 ? '出.不能影片' : `出.${類}說明`; const 參 = { 項: 語('出.' + 類) }; 說.dataset.語 = 鍵; 說.dataset.參 = JSON.stringify(參); 說.textContent = 語(鍵, 參); 鈕.dataset.語 = 鎖 ? '看方案' : '出.開始'; 鈕.textContent = 語(鈕.dataset.語); 設.hidden = 說.hidden = 鈕.hidden = 收; 再.hidden = !好; 鈕.disabled = !鎖 && (轎 || 不能); 條.hidden = 停.hidden = !忙; 上類 = 類;
  };
  let 上類 = '海報';
  async function 做() {
    if (手) return; 清果(); const 類 = 值('類'), 選 = Object.fromEntries(new FormData(表)); 手 = new AbortController(); 條.value = 0; 畫(); 停.focus(); let 上 = -1, 成 = null, 看 = null;
    if (類 === '影片') { 看 = 造('canvas', { className: '看', width: 270, height: 480, role: 'img', ariaLabel: 語('出.預覽') }); 果.append(看); }
    const 做法 = { 訊: 手.signal, 看, 報: k => { const v = Math.floor(k * 100); if (v !== 上) { 上 = 條.value = v; 說話('出.進度', { 數: v }); } } }, 印 = 浮水印(), 預設 = 語('車.重機');
    try {
      說話('出.進度', { 數: 0 });
      成 = 類 === '海報' ? await 做海報(接, { 版: 選.版, 格式: 選.式, 浮水印: 印, 字: { 名: 選.名, 句: 選.句, 預設, 版權: 語('浮水印'), 重點: 重點.map(k => 語('系統.' + k)) } }, 做法) : 類 === '桌布' ? await 做桌布(接, { 款: 選.款, 浮水印: 印 }, 做法) : await (await 片()).做片(接, { 名: 選.名, 句: 選.句, 預設, 浮水印: 印 }, 做法);
    } catch (e) { 果.replaceChildren(); if (e.name === 'AbortError') 說話('出.已取消'); else { console.warn(e); 說話(e.碼 === '不支援' ? '出.不能影片' : '出.失敗'); } }
    手 = null; if (!成) { 畫(); return void 鈕.focus(); }
    const 副 = { 'image/png': 'png', 'application/pdf': 'pdf', 'video/mp4': 'mp4', 'video/webm': 'webm' }[成.檔.type]; 址 = URL.createObjectURL(成.檔); 畫(); const 載 = 字('a', '出.下載', { className: '大', href: 址, download: `${語('出.' + 類)}_${成.寬}x${成.高}.${副}` });
    const 影 = 副 === 'png' ? 造('img', { className: '看', src: 址, alt: 語('出.預覽') }) : 類 === '影片' ? 造('video', { className: '看', src: 址, controls: true, loop: true, muted: true, playsInline: true, ariaLabel: 語('出.預覽'), onerror() { this.remove(); } }) : '';      // 網站沒開放 media-src blob: 時預覽放不出來，下載照樣能用
     果.replaceChildren(...影 ? [影] : [], 載); 說話('出.完成', { 寬: 成.寬, 高: 成.高, 大: (成.檔.size / 1048576).toFixed(1) }); 載.focus();
  }
  表.onsubmit = e => { e.preventDefault(); if (!可(值('類'))) return 買(值('類')); 做(); }; 設.onchange = () => { 清果(); 畫(); }; 再.onclick = () => { 清果(); 畫(); 鈕.focus(); }; 停.onclick = () => 手?.abort(); 關.onclick = () => { 手?.abort(); 盤.close(); };
  盤.oncancel = e => { if (手) { e.preventDefault(); 手.abort(); } }; 盤.onclose = 清果; 盤.onkeydown = e => e.stopPropagation(); 盤.onkeyup = e => e.stopPropagation();      // 打字時不要讓走動模式收到 WASD
  addEventListener('換語言', 畫);
  if (!可('海報')) 設.querySelector('[value=桌布]').checked = true;
  return { 開() { 清果(); 畫(); 盤.showModal(); if (能 === null && 可('影片')) 片().then(m => m.能出片()).then(k => { 能 = !!k; 畫(); }, e => console.warn(e)); } };
}
