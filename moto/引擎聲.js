// S1000R 發動聲：只播 聲/ 裡的實車錄音，沒有檔就安靜，不合成。跟著 運轉.js 的「引擎」走，但一律照正常速度播，慢動作不影響聲音。
export const 聲檔 = { 發動: '聲/發動.mp3', 怠速: '聲/怠速.mp3', 補油: '聲/補油.mp3', 熄火: '聲/熄火.mp3' };
const 疊 = .4;      // 交叉淡化秒數

// 把尾巴疊進開頭（等功率），循環接點就連得起來
export function 接環(原, n) {
  const 長 = 原.length - n, 出 = 原.slice(0, 長);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI / 2; 出[i] = 原[i] * Math.sin(a) + 原[長 + i] * Math.cos(a); }
  return 出;
}

export class 引擎聲 {
  #境 = null; #音 = null; #響 = []; #段 = '停'; #靜 = false; #環 = false; 出 = null;
  // 一定要在「發動」的點擊事件裡呼叫：瀏覽器才准出聲，也是這時才去抓檔。重複呼叫沒關係
  開() {
    if (this.#境) return;
    try { this.#境 = new AudioContext(); } catch { return; }
    this.出 = this.#境.createGain(); this.出.gain.value = this.#靜 ? 0 : 1; this.出.connect(this.#境.destination);
    const 看頁 = () => { (document.hidden ? this.#境.suspend() : this.#境.resume()).catch(() => {}); }; document.addEventListener('visibilitychange', 看頁); 看頁();
    this.#載();
  }
  get 靜音() { return this.#靜; }
  set 靜音(v) { this.#靜 = !!v; if (this.出) this.出.gain.setTargetAtTime(v ? 0 : 1, this.#境.currentTime, .02); }
  // 每格動畫呼叫一次，歸位() 之後也要呼叫一次
  跟(機) {
    if (!this.#音 || 機.段 === this.#段) return;
    const 前 = this.#段, 段 = this.#段 = 機.段, 音 = this.#音;
    if (段 === '怠速') { if (!this.#環) this.#接怠速(this.#境.currentTime); }      // 發動、補油的錄音還沒播完時，怠速已經排好在它的結尾
    else if (段 === '停') { if (前 !== '熄火') this.#收(); }      // 熄火的錄音讓它自己播完
    else if (段 !== '補油' || 音.補油) { this.#收(); const 終 = this.#放(音[段], 機.秒); if (終 && 段 !== '熄火') this.#接怠速(終 - 疊); }
  }
  async #載() {
    const 音 = {}; await Promise.all(Object.entries(聲檔).map(async ([名, 址]) => { try { const r = await fetch(址); if (r.ok) 音[名] = await this.#境.decodeAudioData(await r.arrayBuffer()); } catch { /* 沒檔或壞檔：這段安靜 */ } }));
    if (音.怠速) { const b = 音.怠速, n = Math.floor(Math.min(疊 * b.sampleRate, b.length / 3)), 環 = 音.怠速 = this.#境.createBuffer(b.numberOfChannels, b.length - n, b.sampleRate); for (let c = 0; c < b.numberOfChannels; c++) 環.copyToChannel(接環(b.getChannelData(c), n), c); }
    this.#音 = 音;
  }
  #接怠速(起) { if (this.#音.怠速) { this.#環 = true; this.#放(this.#音.怠速, 0, 起, true); } }
  // 播一段，頭尾淡入淡出；回傳播完的時間，沒檔或已經過頭就回 0
  #放(音, 略 = 0, 起 = this.#境.currentTime, 環 = false) {
    if (!音 || !環 && 略 >= 音.duration - 疊) return 0;
    const 源 = this.#境.createBufferSource(), 進 = this.#境.createGain(), 退 = this.#境.createGain(), g = 進.gain, 終 = 起 + 音.duration - 略, 頭 = 環 || 略 > .05 ? 疊 : .01; 起 = Math.max(起, this.#境.currentTime);
    源.buffer = 音; 源.loop = 環; g.setValueAtTime(0, 起); g.linearRampToValueAtTime(1, 起 + 頭); if (!環) { g.setValueAtTime(1, Math.max(起 + 頭, 終 - 疊)); g.linearRampToValueAtTime(0, 終); }
    源.connect(進).connect(退).connect(this.出); 源.start(起, 略); const 響 = { 源, 退 }; this.#響.push(響); 源.onended = () => { this.#響 = this.#響.filter(x => x !== 響); 退.disconnect(); };
    return 終;
  }
  #收() { const t = this.#境.currentTime; for (const { 源, 退 } of this.#響) { 退.gain.setValueAtTime(1, t); 退.gain.linearRampToValueAtTime(0, t + 疊); 源.stop(t + 疊); } this.#響 = []; this.#環 = false; }
}
