// 介面文字：一行一個鍵，五欄照「語言」的順序。加新字就加一行，展.js 用 語('鍵')、index.html 用 data-語="鍵"
export const 語言 = { en: 'English', es: 'Español', ja: '日本語', 'zh-Hant': '繁體中文', 'zh-Hans': '简体中文' };
export const 字典 = {
  語言: ['Language', 'Idioma', '言語', '語言', '语言'],
  標題: ['Motorcycle Teardown Viewer', 'Moto desmontada en 3D', 'バイク分解ビューア', '重機拆解展示', '摩托车拆解展示'],
  模型說明: ['Rotatable 3D motorcycle model. Arrow keys also rotate it.', 'Modelo 3D giratorio de una moto. También se gira con las flechas.', '回転できるバイクの3Dモデル。矢印キーでも回せます', '可以轉動的重機立體模型，方向鍵也能轉', '可旋转的摩托车三维模型，方向键也能转'],
  封面說明: ['Motorcycle parked in a showroom', 'Moto en una sala de exposición', 'ショールームに置かれたバイク', '重機停在展示間裡', '停在展厅里的摩托车'],
  版權: ['© Yoda Research. All rights reserved.', '© Yoda Research. Todos los derechos reservados.', '© Yoda Research. All rights reserved.', '© 尤達研究工作室（Yoda Research）版權所有', '© 尤达研究工作室（Yoda Research）版权所有'],
  浮水印: ['© Yoda Research', '© Yoda Research', '© Yoda Research', '© 尤達研究工作室（Yoda Research）', '© 尤达研究工作室（Yoda Research）'],
  // 載入
  載入進度: ['Loading progress', 'Progreso de carga', '読み込みの進行状況', '載入進度', '加载进度'],
  載入中: ['Loading…', 'Cargando…', '読み込み中', '載入中', '加载中'],
  組裝中: ['Assembling…', 'Montando la moto…', '組み立て中', '組裝中', '组装中'],
  打燈中: ['Setting up the lights…', 'Preparando las luces…', 'ライティング中', '打燈中', '布光中'],
  好了: ['Ready', 'Listo', '準備完了', '好了', '准备就绪'],
  不支援立體: ['This browser can’t display 3D. Please use Chrome or Safari.', 'Este navegador no puede mostrar 3D. Usa Chrome o Safari.', 'このブラウザは3D表示に対応していません。ChromeかSafariをお使いください', '這個瀏覽器不支援立體畫面，請換 Chrome 或 Safari', '此浏览器不支持三维画面，请改用 Chrome 或 Safari'],
  載入失敗: ['Couldn’t load. Please refresh the page.', 'No se pudo cargar. Recarga la página.', '読み込めませんでした。ページを再読み込みしてください', '載不進來，請重新整理', '加载失败，请刷新页面'],
  畫面中斷: ['The display was interrupted. Please refresh the page.', 'Se interrumpió la imagen. Recarga la página.', '表示が中断されました。ページを再読み込みしてください', '畫面中斷了，請重新整理', '画面中断，请刷新页面'],
  場景載入失敗: ['Couldn’t load the scene. Please tap it again.', 'No se pudo cargar la escena. Vuelve a pulsarla.', 'シーンを読み込めませんでした。もう一度押してください', '場景載不進來，請再按一次', '场景加载失败，请再点一次'],
  場景載入中: ['Building the scene…', 'Preparando la escena…', 'シーンを準備中', '場景準備中', '场景准备中'],
  騎樓載入中: ['Loading street eatery…', 'Cargando el local de comida…', '軒下の食堂を読み込み中', '騎樓小吃店載入中', '骑楼小吃店加载中'],
  騎樓載入進度: ['Street eatery loading progress', 'Progreso de carga del local de comida', '軒下の食堂の読み込み状況', '騎樓小吃店載入進度', '骑楼小吃店加载进度'],
  // 模式
  模式: ['Mode', 'Modo', 'モード', '模式', '模式'],
  看車: ['View', 'Ver', '見る', '看車', '看车'],
  走動: ['Walk', 'Caminar', '歩く', '走動', '走动'],
  拍照: ['Photo', 'Foto', '撮影', '拍照', '拍照'],
  走動說明: ['W A S D to walk, drag to look around', 'W A S D para caminar, arrastra para mirar', 'W A S Dで移動、ドラッグで見回す', 'W A S D 走動，按住拖曳轉頭', 'W A S D 走动，按住拖动转头'],
  // 下面那排按鈕
  外觀: ['Appearance', 'Apariencia', '外観', '外觀', '外观'],
  拆開: ['Disassemble', 'Desmontar', '分解', '拆開', '拆解'],
  拆開多少: ['{數}% disassembled', '{數} % desmontada', '{數}%分解', '拆開百分之{數}', '拆解 {數}%'],
  播放拆開動畫: ['Play disassembly animation', 'Reproducir la animación de desmontaje', '分解アニメーションを再生', '播放拆開動畫', '播放拆解动画'],
  暫停: ['Pause', 'Pausar', '一時停止', '暫停', '暂停'],
  顏色: ['Color', 'Color', 'カラー', '顏色', '颜色'],
  更多: ['More', 'Más', 'その他', '更多', '更多'],
  場景: ['Scene', 'Escena', 'シーン', '場景', '场景'],
  天氣: ['Weather', 'Clima', '天気', '天氣', '天气'],
  系統: ['Systems', 'Sistemas', 'システム', '看系統', '看系统'],
  看整台: ['Full vehicle', 'Vehículo completo', '車両全体', '整台', '整车'],
  掀座墊: ['Open seat', 'Abrir asiento', 'シートを開く', '掀座墊', '打开座垫'],
  蓋座墊: ['Close seat', 'Cerrar asiento', 'シートを閉じる', '蓋座墊', '合上座垫'],
  // 換車、轎車的門和引擎蓋
  換車: ['Vehicle', 'Vehículo', '車両', '換車', '换车'],
  '車.重機': ['Motorcycle', 'Moto', 'バイク', '重機', '摩托车'],
  '車.轎車': ['Sedan', 'Sedán', 'セダン', '轎車', '轿车'],
  轎車說明: ['Rotatable 3D sedan model. Arrow keys also rotate it.', 'Modelo 3D giratorio de un sedán. También se gira con las flechas.', '回転できるセダンの3Dモデル。矢印キーでも回せます', '可以轉動的轎車立體模型，方向鍵也能轉', '可旋转的轿车三维模型，方向键也能转'],
  轎車載入中: ['Loading sedan…', 'Cargando el sedán…', 'セダンを読み込み中', '轎車載入中', '轿车加载中'],
  轎車載入進度: ['Sedan loading progress', 'Progreso de carga del sedán', 'セダンの読み込み状況', '轎車載入進度', '轿车加载进度'],
  轎車載入失敗: ['Couldn’t load the sedan. Please tap it again.', 'No se pudo cargar el sedán. Vuelve a pulsarlo.', 'セダンを読み込めませんでした。もう一度押してください', '轎車載不進來，請再按一次', '轿车加载失败，请再点一次'],
  點門說明: ['Tap a door or the hood to open it', 'Toca una puerta o el capó para abrirlo', 'ドアやボンネットを押すと開きます', '點車門或引擎蓋，可以單獨開關', '点车门或引擎盖，可以单独开关'],
  開門: ['Open doors', 'Abrir puertas', 'ドア開', '開門', '开门'],
  關門: ['Close doors', 'Cerrar puertas', 'ドア閉', '關門', '关门'],
  開引擎蓋: ['Open hood', 'Abrir capó', 'ボンネット', '引擎蓋', '引擎盖'],
  關引擎蓋: ['Close hood', 'Cerrar capó', 'ボンネット閉', '關引擎蓋', '关引擎盖'],
  播放開門動畫: ['Play door animation', 'Reproducir la animación de las puertas', 'ドアの開閉アニメーションを再生', '播放開門動畫', '播放开门动画'],
  // 移車
  移車: ['Move', 'Mover', '車両移動', '移車', '挪车'],
  轉向: ['Rotate', 'Girar', '向き', '轉向', '转向'],
  放回原位: ['Reset', 'Restablecer', '元の位置へ', '放回原位', '放回原位'],
  拖地移車: ['Drag on the ground to move the vehicle', 'Arrastra sobre el suelo para mover el vehículo', '地面をドラッグすると車両が動きます', '按住地面拖，車子跟著走', '按住地面拖动，车会跟着走'],
  放不下: ['It doesn’t fit here', 'Aquí no cabe', 'ここには置けません', '這裡放不下', '这里放不下'],
  退回原位: ['It didn’t fit, so it went back to its last spot', 'No cabía: volvió a su lugar anterior', '置けないため、前の位置に戻しました', '放不下，已退回剛才的位置', '放不下，已退回刚才的位置'],
  // 拍照
  調整: ['Adjust', 'Ajustar', '調整', '調整', '调整'],
  焦段: ['Focal length', 'Focal', '焦点距離', '焦段', '焦距'],
  背景模糊: ['Blur', 'Desenfoque', '背景ぼかし', '背景模糊', '背景虚化'],
  亮度: ['Brightness', 'Brillo', '明るさ', '亮度', '亮度'],
  格線: ['Grid', 'Cuadrícula', 'グリッド', '格線', '网格线'],
  關: ['Off', 'No', 'オフ', '關', '关'],
  模糊說明: ['Everything stays sharp while you turn. Background blur appears when you stop.', 'Al girar todo se ve nítido. El desenfoque aparece al detenerte.', '動かしている間はくっきり表示し、止めると背景がぼけます', '轉動時先看清楚的，停下來才會出現背景模糊', '转动时画面保持清晰，停下后才会出现背景虚化'],
  存好了: ['Saved to Downloads ({寬}×{高})', 'Guardada en Descargas ({寬}×{高})', '「ダウンロード」に保存しました（{寬}×{高}）', '存好了，在「下載」裡（{寬}×{高}）', '已保存到“下载”（{寬}×{高}）'],
  沒拍成: ['That photo didn’t save. Please try again.', 'No se pudo guardar la foto. Inténtalo de nuevo.', '撮影できませんでした。もう一度押してください', '這張沒拍成，請再按一次', '这张没拍成，请再按一次'],
  照片檔名: ['motorcycle', 'moto', 'バイク写真', '重機照片', '摩托车照片'],
  轎車照片檔名: ['sedan', 'sedan', 'セダン写真', '轎車照片', '轿车照片'],
  // 車身顏色：手機一排七顆，每個字要很短
  '顏色.原色': ['Stock', 'Serie', '純正', '原色', '原色'],
  '顏色.赤紅': ['Red', 'Rojo', '赤', '赤紅', '赤红'],
  '顏色.深藍': ['Blue', 'Azul', '紺', '深藍', '深蓝'],
  '顏色.墨綠': ['Green', 'Verde', '深緑', '墨綠', '墨绿'],
  '顏色.亮橘': ['Orange', 'Naranja', '橙', '亮橘', '亮橙'],
  '顏色.槍灰': ['Gray', 'Gris', '灰', '槍灰', '枪灰'],
  '顏色.白色': ['White', 'Blanco', '白', '白色', '白色'],
  '顏色.銀灰': ['Silver', 'Plata', '銀', '銀灰', '银灰'],
  '顏色.曜黑': ['Black', 'Negro', '黒', '曜黑', '曜黑'],
  '天氣.晴': ['Sunny', 'Soleado', '晴れ', '晴天', '晴天'],
  '天氣.陰': ['Cloudy', 'Nublado', '曇り', '陰天', '阴天'],
  '天氣.雨': ['Rain', 'Lluvia', '雨', '下雨', '下雨'],
  '天氣.夜': ['Night', 'Noche', '夜', '晚上', '夜晚'],
  '場景.展示間': ['Showroom', 'Sala de exposición', 'ショールーム', '展示間', '展厅'],
  '場景.戶外': ['Open Road', 'Carretera', '郊外の道路', '戶外公路', '户外公路'],
  '場景.騎樓': ['Street Eatery', 'Local de comida', '軒下の食堂', '騎樓小吃店', '骑楼小吃店'],
  '類.實景': ['Real photo places', 'Lugares reales', '実写の場所', '實景照片', '实景照片'],
  '場景.修車廠': ['Auto Workshop', 'Taller mecánico', '整備工場', '修車廠', '修车厂'],
  '場景.地下停車場': ['Parking Garage', 'Aparcamiento subterráneo', '地下駐車場', '地下停車場', '地下停车场'],
  '場景.頂樓暮光': ['Rooftop at Dusk', 'Azotea al anochecer', '夕暮れの屋上', '頂樓暮光', '屋顶暮光'],
  '場景.山路護欄': ['Mountain Road', 'Carretera de montaña', '山の道路', '高山彎道', '高山弯道'],
  '場景.荒野公路': ['Desert Highway', 'Carretera del desierto', '荒野の一本道', '荒野公路', '荒野公路'],
  '場景.河岸夜景': ['Riverside Night', 'Ribera de noche', '川辺の夜景', '河岸夜景', '河岸夜景'],
  '類.賽道': ['Circuits', 'Circuitos', 'サーキット', '賽道', '赛道'],
  '類.公路': ['Roads', 'Carreteras', '道路と山道', '公路山路', '公路山路'],
  '類.城市': ['City', 'Ciudad', '街', '城市', '城市'],
  '類.特殊': ['Special', 'Especiales', '特別な場所', '特殊', '特殊'],
  '場景.海濱賽道': ['Seaside Circuit', 'Circuito costero', '海辺のサーキット', '海濱賽道', '海滨赛道'],
  '場景.森林賽道': ['Forest Circuit', 'Circuito del bosque', '森のサーキット', '森林賽道', '森林赛道'],
  '場景.橢圓賽道': ['Oval Track', 'Circuito oval', 'オーバルコース', '橢圓賽道', '椭圆赛道'],
  '場景.高架夜都': ['Elevated City Night', 'Autopista elevada de noche', '夜の都市高架', '高架夜都', '都市高架夜景'],
  '場景.石板舊城': ['Cobblestone Old Town', 'Casco antiguo empedrado', '石畳の旧市街', '石板舊城', '石板老城'],
  '場景.地中海岸路': ['Mediterranean Coast Road', 'Carretera mediterránea', '地中海の海岸道路', '地中海岸路', '地中海滨海公路'],
  '場景.街道賽': ['Street Circuit', 'Circuito urbano', '市街地コース', '街道賽', '街道赛'],
  '場景.紅岩沙漠': ['Red Rock Desert', 'Desierto de roca roja', '赤い岩の砂漠', '紅岩沙漠', '红岩沙漠'],
  '場景.碎石林道': ['Gravel Forest Road', 'Camino forestal de grava', '砂利の林道', '碎石林道', '砂石林道'],
  '場景.雪湖': ['Snowy Lake', 'Lago nevado', '雪の湖', '雪湖', '雪湖'],
  '場景.雪夜': ['Snowy Night', 'Noche nevada', '雪の夜', '雪夜', '雪夜'],
  '場景.高山隘口': ['Mountain Pass', 'Paso de montaña', '高山の峠道', '高山隘口', '高山垭口'],
  '場景.沙漠電塔': ['Desert Solar Tower', 'Torre solar del desierto', '砂漠の太陽光タワー', '沙漠光電塔', '沙漠光热塔'],
  '場景.維修區': ['Pit Lane', 'Boxes', 'ピットレーン', '維修區', '维修区'],
  '場景.發車格': ['Starting Grid', 'Parrilla de salida', 'スターティンググリッド', '發車格', '发车格'],
  '場景.夜間耐力': ['Night Endurance', 'Resistencia nocturna', '夜の耐久レース', '夜間耐力', '夜间耐力赛'],
  '場景.山中隧道': ['Mountain Tunnel', 'Túnel de montaña', '山のトンネル', '山中隧道', '山间隧道'],
  '場景.測試跑道': ['Test Track', 'Pista de pruebas', 'テストコース', '測試跑道', '测试跑道'],
  '場景.櫻花山路': ['Cherry Blossom Road', 'Camino de los cerezos', '桜の山道', '櫻花山路', '樱花山路'],
  '場景.月球': ['The Moon', 'La Luna', '月面', '月球', '月球'],
  // 引擎運轉
  發動: ['Start engine', 'Arrancar', '始動', '發動', '启动'],
  熄火: ['Stop engine', 'Apagar', '停止', '熄火', '熄火'],
  補油: ['Rev', 'Acelerar', '吹かす', '補油', '补油'],
  靜音: ['Mute', 'Silenciar', '消音', '靜音', '静音'],
  顯示外殼: ['Show covers', 'Ver carcasa', 'カバー表示', '顯示外殼', '显示外壳'],
  隱藏外殼: ['Hide covers', 'Quitar carcasa', 'カバー非表示', '隱藏外殼', '隐藏外壳'],
  '速度.看清楚': ['Slowest', 'Mínima', '最遅', '看清楚', '看清楚'],
  '速度.慢': ['Slow', 'Lenta', '遅い', '慢', '慢'],
  '速度.中': ['Medium', 'Media', '中', '中', '中'],
  '速度.實際': ['Real', 'Real', '実速', '實際', '实际'],
  運轉速度: ['Speed', 'Velocidad', '速度', '速度', '速度'],
  '行程.進氣': ['Intake', 'Admisión', '吸気', '進氣', '进气'],
  '行程.壓縮': ['Compression', 'Compresión', '圧縮', '壓縮', '压缩'],
  '行程.爆發': ['Power', 'Explosión', '燃焼', '爆發', '做功'],
  '行程.排氣': ['Exhaust', 'Escape', '排気', '排氣', '排气'],
  // 看系統的選單：只列這台車有的
  '系統.引擎': ['Engine', 'Motor', 'エンジン', '引擎', '发动机'],
  '系統.進氣供油': ['Intake & fuel', 'Admisión y combustible', '吸気と燃料', '進氣供油', '进气供油'],
  '系統.馬達': ['Electric motor', 'Motor eléctrico', '駆動モーター', '馬達', '电机'],
  '系統.電池': ['Battery', 'Batería', 'バッテリー', '電池', '电池'],
  '系統.變速箱': ['Transmission', 'Caja de cambios', 'トランスミッション', '變速箱', '变速箱'],
  '系統.傳動': ['Drivetrain', 'Transmisión final', '駆動系', '傳動', '传动'],
  '系統.懸吊': ['Suspension', 'Suspensión', 'サスペンション', '懸吊', '悬架'],
  '系統.煞車': ['Brakes', 'Frenos', 'ブレーキ', '煞車', '制动'],
  '系統.輪胎輪圈': ['Wheels & tires', 'Ruedas y neumáticos', 'ホイールとタイヤ', '輪胎輪圈', '轮胎轮毂'],
  '系統.轉向': ['Steering', 'Dirección', 'ステアリング', '轉向', '转向'],
  '系統.底盤': ['Chassis', 'Chasis', 'シャシー', '底盤', '底盘'],
  '系統.排氣': ['Exhaust', 'Escape', '排気系', '排氣', '排气'],
  '系統.冷卻': ['Cooling', 'Refrigeración', '冷却系', '冷卻', '冷却'],
  '系統.電系燈具': ['Electrical & lights', 'Electricidad y luces', '電装と灯火類', '電系燈具', '电气与灯具'],
  '系統.車身': ['Bodywork', 'Carrocería', '外装', '車身', '车身'],
  '系統.內裝': ['Interior', 'Interior', '内装', '內裝', '内饰'],
  車庫: ['Garage', 'Garaje', 'ガレージ', '車庫', '车库'],
  聲明: ['Independent product. Not made, authorized or endorsed by BMW. Model names are used only to identify the motorcycle.', 'Producto independiente. No está fabricado, autorizado ni respaldado por BMW. Los nombres de modelo solo sirven para identificar la moto.', '独立した製品です。BMWが製造、許諾、推奨するものではありません。車種名は車両を示すためだけに使用しています。', '本產品為獨立製作，非原廠授權，與 BMW 無關。車型名稱僅用來說明車款。', '本产品为独立制作，非原厂授权，与 BMW 无关。车型名称仅用于说明车款。'],
  // 方案和還沒買的功能
  出圖: ['Poster & video', 'Póster y vídeo', 'ポスター・動画', '海報影片', '海报视频'],
  '方案.single': ['Single bike', 'Una moto', '1台プラン', '單台車', '单台车'],
  '方案.keepsake': ['Keepsake', 'Recuerdo', '記念版', '紀念版', '纪念版'],
  在方案裡: ['{項}: included in the {案} plan', '{項}: incluido en el plan {案}', '「{項}」は「{案}」に含まれます', '「{項}」包含在「{案}」方案裡', '“{項}”包含在“{案}”方案中'],
  要購買: ['Requires a paid plan', 'Requiere un plan de pago', '有料プランで使えます', '付費方案才有', '付费方案才有'],
  看方案: ['See plans', 'Ver planes', 'プランを見る', '看方案', '查看方案'],
  免費十秒: ['The free version runs the engine for 10 seconds.', 'La versión gratuita mantiene el motor en marcha 10 segundos.', '無料版でエンジンを動かせるのは10秒までです', '免費版可以看引擎運轉 10 秒', '免费版可以看发动机运转 10 秒'],
  完整運轉: ['Full engine running', 'Motor en marcha sin límite', 'エンジンのフル再生', '引擎完整運轉', '发动机完整运转'],
  慢動作: ['Slow motion', 'Cámara lenta', 'スロー', '慢動作', '慢动作'],
  高畫質照片: ['High-quality photos', 'Fotos de alta calidad', '高画質の写真', '高畫質照片', '高画质照片'],
  去浮水印: ['Remove watermark', 'Quitar marca de agua', '透かしを消す', '去掉浮水印', '去除水印'],
  零件說明: ['Part details', 'Detalles de las piezas', '部品の説明', '零件說明', '零件说明'],
  零件鎖: ['What it does, signs of trouble and when to check it are in the paid plans.', 'Para qué sirve, señales de avería y cuándo revisarla: en los planes de pago.', '役割、不調のサイン、点検の目安は有料プランで見られます', '做什麼用、壞掉的徵兆、什麼時候該檢查，付費方案都看得到', '作用、故障征兆、什么时候该检查，付费方案都能看到'],
  付款打不開: ['Couldn’t open the plans. Please tap it again.', 'No se pudieron abrir los planes. Vuelve a pulsar.', 'プランを開けませんでした。もう一度押してください', '方案打不開，請再按一次', '方案打不开，请再按一次'],
  出圖打不開: ['Couldn’t open this. Please tap it again.', 'No se pudo abrir. Vuelve a pulsar.', '開けませんでした。もう一度押してください', '打不開，請再按一次', '打不开，请再按一次'],
  關閉: ['Close', 'Cerrar', '閉じる', '關閉', '关闭'],
  // 改裝件
  '改裝件.短版碳纖筒': ['Short carbon', 'Carbono corto', 'カーボン', '短版碳纖', '短款碳纤'],
  '改裝件.鈦色六角筒': ['Titanium look', 'Color titanio', 'チタンカラー', '鈦色六角', '钛色六角'],
  '改裝件.端子鏡': ['Bar-end', 'De puño', 'バーエンド', '端子鏡', '把端镜'],
  '改裝件.折疊小鏡': ['Folding', 'Plegables', '可倒式', '折疊小鏡', '折叠小镜'],
  '改裝件.十輻鍛造': ['Ten-spoke', 'Diez radios', '10本スポーク', '十輻鍛造', '十辐锻造'],
  '改裝件.五雙輻': ['Twin-spoke', 'Radios dobles', 'ツインスポーク', '五雙輻', '五组双辐'],
  '改裝件.霧黑': ['Matte black', 'Negro mate', 'マットブラック', '霧黑', '哑光黑'],
  '改裝件.金': ['Gold', 'Dorado', 'ゴールド', '金色', '金色'],
  '系統.座墊腳踏': ['Seat & footpegs', 'Asiento y estriberas', 'シートとステップ', '座墊與腳踏', '座垫与脚踏'],
};

const 欄 = Object.keys(語言);
const 認 = 碼 => { const s = String(碼).toLowerCase(); return /^zh\b/.test(s) ? /hant|-(tw|hk|mo)\b/.test(s) && !/hans/.test(s) ? 'zh-Hant' : 'zh-Hans' : 欄.find(k => s === k || s.startsWith(k + '-')); };
const 記得 = () => { try { return localStorage.getItem('語言'); } catch { return null; } };      // 無痕或封鎖儲存時會丟錯
export let 現在的語言 = [new URLSearchParams(location.search).get('lang'), 記得(), 'zh-Hant'].map(認).find(Boolean) ?? 'en';

export function 語(鍵, 參數 = {}) {
  const 字 = 字典[鍵]?.[欄.indexOf(現在的語言)]; if (!字) { console.warn('沒有翻譯：' + 鍵); return 鍵; }
  return 字.replace(/\{(.+?)\}/g, (_, k) => 參數[k]);
}
/** 會留在畫面上的訊息用這個寫，換語言時才跟著換 */
export function 寫(e, 鍵, 參數 = {}) { e.dataset.語 = 鍵; e.dataset.參 = JSON.stringify(參數); e.textContent = 語(鍵, 參數); }

function 填() {
  document.documentElement.lang = 現在的語言; document.title = 語('標題');
  for (const e of document.querySelectorAll('[data-語]')) if (e.textContent) e.textContent = 語(e.dataset.語, JSON.parse(e.dataset.參 ?? '{}'));      // 空的＝訊息已經清掉，不能又冒出來
  for (const e of document.querySelectorAll('[data-語屬]')) { const [屬, 鍵] = e.dataset.語屬.split(':'); e.setAttribute(屬, 語(鍵)); }
}
export function 換語言(碼) {
  現在的語言 = 認(碼) ?? 'en'; try { localStorage.setItem('語言', 現在的語言); } catch { /* 存不了就只換這一次 */ }
  const u = new URL(location); if (u.searchParams.has('lang')) { u.searchParams.set('lang', 現在的語言); history.replaceState(history.state, '', u); }      // 不改的話，重新整理會被網址蓋回去
  填(); dispatchEvent(new Event('換語言'));
}

const 選 = document.getElementById('語'); 選.append(...欄.map(k => Object.assign(new Option(語言[k], k), { lang: k }))); 選.value = 現在的語言; 選.onchange = () => 換語言(選.value);
選.onkeydown = e => { if (e.key.startsWith('Arrow')) e.stopPropagation(); };      // 走動模式會把方向鍵拿去走路
填();
