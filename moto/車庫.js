// 我的車庫＋保養紀錄：資料、到期計算、匯出匯入、文字。不碰畫面，node 也能跑。里程一律存公里，日期存 YYYY-MM-DD。
// 資料 = { 版: 1, 單位: 'km'|'mi', 選: 車的id|null, 車: [{ id, 名, 年, 里程, 色, 改: { 排氣管, 後照鏡, 輪框 }, 提醒: { 項: { 里程, 月 } }, 紀錄: [{ id, 日, 里程, 項, 註 }] }] }；沒填的是 null
const 鍵 = '車庫', 壞鍵 = '車庫.壞檔', 哩 = 1.609344, 天 = 864e5;
export const 改裝欄 = ['排氣管', '後照鏡', '輪框'], 最大檔 = 1e6;
// 每個保養項目在車上是哪幾件（名字照 車.json）
export const 項目 = {
  機油濾芯: ['機油濾芯', '放油螺絲'],
  鏈條: ['鏈條'],
  煞車油: ['前煞車方形油杯', '前煞車主缸', '前煞車油管右', '前煞車油管左', '後煞車主缸'],
  煞車片: ['前來令片右', '前來令片左', '後來令片'],
  輪胎: ['前輪胎', '後輪胎'],
  冷卻液: ['水箱', '水箱蓋', '副水箱', '上水管', '下水管'],
  火星塞: ['火星塞1缸', '火星塞2缸', '火星塞3缸', '火星塞4缸'],
  空濾: ['空氣濾芯'],
  汽門間隙: ['進氣搖臂組', '排氣搖臂組', '進氣凸輪軸', '排氣凸輪軸'],
};

// ── 單位、地區 ──
export const 換出 = (公里, 單位) => 公里 === null ? null : Math.round(單位 === 'mi' ? 公里 / 哩 : 公里);
/** 表單字串 → 公里；沒改過就回傳原值，英里來回換才不會愈存愈偏 */
export const 換入 = (字, 單位, 舊 = null) => 字 === '' ? null : 舊 !== null && +字 === 換出(舊, 單位) ? 舊 : 單位 === 'mi' ? +字 * 哩 : +字;
const 全名 = 碼 => { try { return new Intl.Locale(碼).maximize(); } catch { return null; } };
/** 介面語言只有「英文」；從瀏覽器的語言清單找同語言的那個地區（en-GB、es-MX…），日期和數字才照當地寫法 */
export const 地區 = (語碼, 清單 = []) => { const a = 全名(語碼); return 清單.find(k => { const b = 全名(k); return b && b.language === a.language && b.script === a.script; }) ?? 語碼; };
export const 預設單位 = 清單 => ['US', 'GB', 'LR'].includes(全名(清單?.[0])?.region) ? 'mi' : 'km';
export const 寫里程 = (公里, 單位, 區) => new Intl.NumberFormat(區, { style: 'unit', unit: 單位 === 'mi' ? 'mile' : 'kilometer' }).format(換出(公里, 單位));
export const 寫日期 = (日, 區) => new Intl.DateTimeFormat(區, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(日));

// ── 驗證：存檔、讀檔、匯入都走這裡。只留認得的欄位，有一處不對就整份不收 ──
const 要 = 對 => { if (!對) throw new Error('壞檔'); };
const 物 = v => { 要(v && typeof v === 'object' && !Array.isArray(v)); return v; };
const 數 = (v, 小, 大) => { if (v === null || v === undefined) return null; 要(Number.isFinite(v) && v >= 小 && v <= 大); return v; };
const 文 = (v, 長) => { 要(typeof v === 'string' && v.length <= 長); return v; };
const 真日 = v => { 要(typeof v === 'string' && /^(19|20)\d\d-\d\d-\d\d$/.test(v)); const d = new Date(v); 要(!isNaN(d) && d.toISOString().slice(0, 10) === v); return v; };
const 不重複 = 列 => { 要(列.every(x => Number.isSafeInteger(x.id) && x.id > 0) && new Set(列.map(x => x.id)).size === 列.length); return 列; };
const 列 = (v, 多) => { 要(Array.isArray(v) && v.length <= 多); return v; };
export function 驗(料) {
  物(料); 要(料.版 === 1 && ['km', 'mi'].includes(料.單位));
  const 車 = 不重複(列(料.車, 20).map(c => {
    物(c); const 名 = 文(c.名, 40).trim(), 改 = 物(c.改), 提醒 = 物(c.提醒); 要(名);
    return {
      id: c.id, 名, 年: 數(c.年, 1900, 2100), 里程: 數(c.里程, 0, 2e6), 色: 文(c.色, 40),
      改: Object.fromEntries(改裝欄.map(k => [k, 改[k] == null ? null : 文(改[k], 40)])),
      提醒: Object.fromEntries(Object.keys(項目).filter(k => Object.hasOwn(提醒, k)).map(k => { const t = 物(提醒[k]), 月 = 數(t.月, 1, 240); 要(月 === null || Number.isInteger(月)); return [k, { 里程: 數(t.里程, 1, 2e6), 月 }]; })),
      紀錄: 不重複(列(c.紀錄, 2000).map(r => { 物(r); 要(Object.hasOwn(項目, r.項)); const 里程 = 數(r.里程, 0, 2e6); 要(里程 !== null); return { id: r.id, 日: 真日(r.日), 里程, 項: r.項, 註: 文(r.註, 200) }; })),
    };
  }));
  要(料.選 === null || 車.some(c => c.id === 料.選)); return { 版: 1, 單位: 料.單位, 選: 料.選 ?? 車[0]?.id ?? null, 車 };
}
export const 匯出 = 料 => JSON.stringify(驗(料), null, 1);
/** 壞檔會丟錯，不動現有資料 */
export function 匯入(字) { 要(字.length <= 最大檔); return 驗(JSON.parse(字)); }

// ── 儲存 ──
/** 儲＝localStorage（或同樣介面的東西）。每次改都先重讀一次，兩個分頁同時開才不會互相蓋掉 */
export class 車庫 {
  constructor(儲, 單位 = 'km') { this.儲 = 儲; this.空 = { 版: 1, 單位, 選: null, 車: [] }; this.料 = this.空; this.壞 = false; this.讀(); }
  讀() {
    let 字; try { 字 = this.儲.getItem(鍵); } catch { return this.料; }      // 瀏覽器不給存：只留在記憶體
    try { this.料 = 字 === null ? this.空 : 驗(JSON.parse(字)); this.壞 = false; }
    catch { this.壞 = true; this.料 = this.空; try { this.儲.setItem(壞鍵, 字); } catch { /* 沒空間就算了，原本那份還沒被蓋掉 */ } }      // 讀不懂的那份留一份，之後存檔才不會毀掉它
    return this.料;
  }
  /** 做(料) 直接改料；格式不對或存不進去就丟錯，畫面和存的都維持原樣 */
  改(做) { const 新 = structuredClone(this.讀()); 做(新); const 好 = 驗(新); this.儲.setItem(鍵, JSON.stringify(好)); this.料 = 好; this.壞 = false; }
  get 車() { return this.料.車.find(c => c.id === this.料.選) ?? null; }
}
export const 新號 = 列 => Math.max(0, ...列.map(x => x.id)) + 1;

// ── 到期 ──
export const 現里程 = 車 => { const v = [車.里程, ...車.紀錄.map(r => r.里程)].filter(x => x !== null); return v.length ? Math.max(...v) : null; };
/** 加幾個月；1/31 加一個月是 2 月底，不會跑到 3 月 */
export function 加月(日, 月) { const [y, m, d] = 日.split('-').map(Number), 底 = new Date(Date.UTC(y, m - 1 + 月 + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m - 1 + 月, Math.min(d, 底))).toISOString().slice(0, 10); }
/** 每一項的狀態：到期、快到（剩不到車主自己填的週期的一成）、正常、缺紀錄（填了週期、沒記過上次）、沒設 */
export function 查到期(車, 今) {
  const 現 = 現里程(車);
  return Object.keys(項目).map(項 => {
    const 上次 = 車.紀錄.filter(r => r.項 === 項).reduce((a, r) => !a || r.日 > a.日 || r.日 === a.日 && r.里程 >= a.里程 ? r : a, null), { 里程 = null, 月 = null } = 車.提醒[項] ?? {};
    if (里程 === null && 月 === null) return { 項, 上次, 下次: null, 狀態: '沒設' };
    if (!上次) return { 項, 上次, 下次: null, 狀態: '缺紀錄' };
    const 下次 = { 里程: 里程 === null ? null : 上次.里程 + 里程, 日: 月 === null ? null : 加月(上次.日, 月) };
    const 剩 = []; if (里程 !== null) 剩.push((下次.里程 - 現) / 里程); if (月 !== null) 剩.push((Date.parse(下次.日) - Date.parse(今)) / 天 / ((Date.parse(下次.日) - Date.parse(上次.日)) / 天));
    const 少 = Math.min(...剩); return { 項, 上次, 下次, 狀態: 少 <= 0 ? '到期' : 少 <= .1 ? '快到' : '正常' };
  });
}
/** 到期和快到的項目 → 要亮起來的零件名 */
export const 亮件名 = 列 => 列.filter(x => x.狀態 === '到期' || x.狀態 === '快到').flatMap(x => 項目[x.項]);

// ── 文字：格式同 語言.js，五欄 en、es、ja、zh-Hant、zh-Hans；車庫盤.js 會併進那邊的字典 ──
export const 車庫字 = {
  '車庫.我的車': ['My bike', 'Mi moto', 'マイバイク', '我的車', '我的车'],
  '車庫.保養': ['Maintenance', 'Mantenimiento', '整備記録', '保養紀錄', '保养记录'],
  '車庫.選車': ['Bike', 'Moto', 'バイク', '選車', '选车'],
  '車庫.新增車': ['Add bike', 'Añadir moto', '追加', '新增車', '添加车辆'],
  '車庫.車名': ['Bike name', 'Nombre de la moto', 'バイクの名前', '車名', '车名'],
  '車庫.別填': ['A nickname is enough. Leave out plate numbers, VINs and personal details.', 'Basta con un apodo. No pongas matrícula, número de bastidor ni datos personales.', 'ニックネームで十分です。ナンバー、車台番号、個人情報は入力しないでください', '取個暱稱就好，不要填車牌、車身號碼或個人資料', '取个昵称就好，不要填写车牌、车架号或个人信息'],
  '車庫.年份': ['Year', 'Año', '年式', '年份', '年份'],
  '車庫.里程': ['Odometer ({位})', 'Kilometraje ({位})', '走行距離（{位}）', '里程（{位}）', '里程（{位}）'],
  '車庫.單位': ['Distance unit', 'Unidad de distancia', '距離の単位', '里程單位', '里程单位'],
  '車庫.公里': ['Kilometers', 'Kilómetros', 'キロメートル', '公里', '公里'],
  '車庫.英里': ['Miles', 'Millas', 'マイル', '英里', '英里'],
  '改裝.排氣管': ['Exhaust', 'Escape', 'マフラー', '排氣管', '排气管'],
  '改裝.後照鏡': ['Mirrors', 'Espejos', 'ミラー', '後照鏡', '后视镜'],
  '改裝.輪框': ['Wheels', 'Llantas', 'ホイール', '輪框', '轮毂'],
  '改裝.輪框顏色': ['Wheel color', 'Color de llantas', 'ホイールの色', '輪框顏色', '轮毂颜色'],
  '車庫.關閉': ['Close garage', 'Cerrar garaje', 'ガレージを閉じる', '關閉車庫', '关闭车库'],
  '改裝.原廠': ['Stock', 'Serie', '純正', '原廠', '原厂'],
  '車庫.儲存': ['Save', 'Guardar', '保存', '儲存', '保存'],
  '車庫.取消': ['Cancel', 'Cancelar', 'キャンセル', '取消', '取消'],
  '車庫.刪車': ['Delete this bike', 'Eliminar esta moto', 'このバイクを削除', '刪除這台車', '删除这辆车'],
  '車庫.問刪車': ['Delete “{名}” and all its maintenance records? This can’t be undone.', '¿Eliminar «{名}» y todos sus registros de mantenimiento? No se puede deshacer.', '「{名}」と整備記録をすべて削除しますか？元に戻せません', '要刪除「{名}」和它所有的保養紀錄嗎？刪了就救不回來', '要删除“{名}”及其所有保养记录吗？删除后无法恢复'],
  '車庫.里程太低': ['A maintenance record already shows {數}. Enter that or higher.', 'Ya hay un registro con {數}. Introduce esa cifra o una mayor.', '整備記録に{數}があります。それ以上の値を入力してください', '保養紀錄裡已經有 {數}，請填一樣或更高的里程', '保养记录里已有 {數}，请填写相同或更高的里程'],
  '車庫.試裝': ['Preview. Save to keep it.', 'Vista previa. Guarda para conservarla.', 'プレビュー中です。残すには保存してください', '先試裝給你看，要留著請按儲存', '先试装预览，要保留请点保存'],
  '車庫.已存': ['Saved', 'Guardado', '保存しました', '存好了', '已保存'],
  '車庫.已刪': ['Deleted', 'Eliminado', '削除しました', '刪掉了', '已删除'],
  '車庫.存不了': ['Couldn’t save. This browser may be blocking storage or out of space.', 'No se pudo guardar. Puede que el navegador bloquee el almacenamiento o no quede espacio.', '保存できませんでした。ブラウザが保存を許可していないか、空き容量が足りない可能性があります', '存不進去，可能是瀏覽器不准存資料，或空間滿了', '无法保存，可能是浏览器禁止存储或空间已满'],
  '車庫.讀不懂': ['The saved garage couldn’t be read. Import a backup file to restore it.', 'No se pudo leer el garaje guardado. Importa una copia de seguridad para recuperarlo.', '保存済みのガレージを読み込めませんでした。バックアップを読み込んで復元してください', '之前存的車庫讀不出來，請匯入備份檔還原', '之前保存的车库无法读取，请导入备份文件恢复'],
  '車庫.需處理': ['Due now or soon', 'Pendiente o próximo', '時期が来た整備', '到期和快到期', '到期和即将到期'],
  '車庫.沒到期': ['Nothing due.', 'No hay nada pendiente.', '時期が来た整備はありません', '目前沒有到期的項目', '目前没有到期项目'],
  '車庫.亮': ['Show on the bike', 'Mostrar en la moto', '車体で表示', '在車上亮出來', '在车上高亮显示'],
  '狀態.到期': ['Due', 'Pendiente', '時期超過', '到期', '到期'],
  '狀態.快到': ['Due soon', 'Próximo', 'まもなく', '快到期', '即将到期'],
  '狀態.正常': ['OK', 'Al día', '良好', '還沒到', '未到期'],
  '狀態.缺紀錄': ['Add last service', 'Falta el último servicio', '前回を記録', '請補上次紀錄', '请补上次记录'],
  '狀態.沒設': ['No reminder', 'Sin aviso', '通知なし', '沒設提醒', '未设提醒'],
  '車庫.上次': ['Last done: {值}', 'Último: {值}', '前回：{值}', '上次：{值}', '上次：{值}'],
  '車庫.下次': ['Next: {值}', 'Próximo: {值}', '次回：{值}', '下次：{值}', '下次：{值}'],
  '車庫.沒做過': ['no record yet', 'sin registros', '記録なし', '還沒有紀錄', '暂无记录'],
  '車庫.或': ['{甲} or {乙}', '{甲} o {乙}', '{甲} または {乙}', '{甲} 或 {乙}', '{甲} 或 {乙}'],
  '車庫.項目表': ['Service items', 'Elementos', '整備項目', '保養項目', '保养项目'],
  '車庫.照手冊': ['Set intervals from your owner’s manual. Leave blank for no reminder. “Due soon” means less than 10% of the interval is left.', 'Usa los intervalos del manual de tu moto. Déjalo en blanco si no quieres aviso. «Próximo» significa que queda menos del 10 % del intervalo.', '間隔は取扱説明書に合わせて入力してください。空欄なら通知しません。「まもなく」は残りが間隔の10%以下のときです', '週期請照你的車主手冊填，空白就不提醒。剩不到週期的一成，就算快到期', '周期请按车主手册填写，留空则不提醒。剩余不足周期的一成即为即将到期'],
  '車庫.每里程': ['Every ({位})', 'Cada ({位})', '間隔（{位}）', '每隔（{位}）', '每隔（{位}）'],
  '車庫.每月': ['Every (months)', 'Cada (meses)', '間隔（か月）', '每隔（個月）', '每隔（个月）'],
  '車庫.記一筆': ['Add a record', 'Añadir un registro', '記録を追加', '新增一筆', '新增一条'],
  '車庫.項目': ['Item', 'Elemento', '項目', '項目', '项目'],
  '車庫.日期': ['Date', 'Fecha', '日付', '日期', '日期'],
  '車庫.備註': ['Notes', 'Notas', 'メモ', '備註', '备注'],
  '車庫.歷史': ['History', 'Historial', '履歴', '過去的紀錄', '历史记录'],
  '車庫.刪紀錄': ['Delete record: {值}', 'Eliminar registro: {值}', '記録を削除：{值}', '刪除紀錄：{值}', '删除记录：{值}'],
  '車庫.刪': ['Delete', 'Eliminar', '削除', '刪除', '删除'],
  '車庫.問刪紀錄': ['Delete this record? {值}', '¿Eliminar este registro? {值}', 'この記録を削除しますか？{值}', '要刪除這筆紀錄嗎？{值}', '要删除这条记录吗？{值}'],
  '車庫.備份': ['Backup', 'Copia de seguridad', 'バックアップ', '備份', '备份'],
  '車庫.只在這裡': ['Your garage is stored only on this device, in this browser. Clearing browser data erases it, so export a backup.', 'Tu garaje se guarda solo en este dispositivo y en este navegador. Si borras los datos del navegador, se pierde: exporta una copia.', 'ガレージのデータはこの端末のこのブラウザにだけ保存されます。閲覧データを消すと失われるので、書き出して保管してください', '資料只存在這台裝置的這個瀏覽器裡。清除瀏覽資料就會不見，請匯出檔案備份', '数据只保存在这台设备的这个浏览器中。清除浏览数据后会丢失，请导出文件备份'],
  '車庫.匯出': ['Export file', 'Exportar archivo', 'ファイルに書き出す', '匯出檔案', '导出文件'],
  '車庫.匯入': ['Import file', 'Importar archivo', 'ファイルを読み込む', '匯入檔案', '导入文件'],
  '車庫.問匯入': ['Replace everything in this garage with the backup? Bikes here now: {舊}. Bikes in the file: {新}.', '¿Sustituir todo el garaje por la copia? Motos actuales: {舊}. Motos en el archivo: {新}.', 'ガレージの内容をすべてバックアップに置き換えますか？現在：{舊}台、ファイル：{新}台', '要用備份蓋掉現在整個車庫嗎？現在有 {舊} 台，檔案裡有 {新} 台', '要用备份覆盖当前整个车库吗？现在有 {舊} 辆，文件中有 {新} 辆'],
  '車庫.匯入好': ['Backup restored', 'Copia restaurada', 'バックアップを復元しました', '備份還原好了', '备份已恢复'],
  '車庫.壞檔': ['That file isn’t a valid garage backup. Nothing was changed.', 'Ese archivo no es una copia válida. No se ha cambiado nada.', '有効なバックアップファイルではありません。データは変更していません', '這個檔不是車庫的備份檔，或內容壞了。現有資料沒有動', '该文件不是有效的车库备份，现有数据没有改动'],
  '保養.機油濾芯': ['Engine oil & filter', 'Aceite y filtro', 'エンジンオイルとフィルター', '機油與濾芯', '机油与机滤'],
  '保養.鏈條': ['Chain', 'Cadena', 'チェーン', '鏈條', '链条'],
  '保養.煞車油': ['Brake fluid', 'Líquido de frenos', 'ブレーキフルード', '煞車油', '制动液'],
  '保養.煞車片': ['Brake pads', 'Pastillas de freno', 'ブレーキパッド', '煞車片', '刹车片'],
  '保養.輪胎': ['Tires', 'Neumáticos', 'タイヤ', '輪胎', '轮胎'],
  '保養.冷卻液': ['Coolant', 'Refrigerante', '冷却水', '冷卻液', '冷却液'],
  '保養.火星塞': ['Spark plugs', 'Bujías', 'スパークプラグ', '火星塞', '火花塞'],
  '保養.空濾': ['Air filter', 'Filtro de aire', 'エアフィルター', '空濾', '空滤'],
  '保養.汽門間隙': ['Valve clearance check', 'Revisión del juego de válvulas', 'バルブクリアランス点検', '汽門間隙檢查', '气门间隙检查'],
};
