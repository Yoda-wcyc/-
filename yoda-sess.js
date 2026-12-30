/* 會員登入憑證（會員專區、report-shell 共用）。瀏覽器只存有期限的憑證，不存密碼。
   yoda_jwt：開報告的票，最長 12 小時。
   yoda_sess：{t:憑證, e:email, r:1|0}，30 天；改密碼後失效，不能開報告，只能到 member-dashboard 換 yoda_jwt。
     r=1 勾了「記住我」：會員專區自動登入，每次用都延長。
     r=0 舊版沒勾但一直能自動開報告的人：只給 report-shell 用，30 天到就重新登入。 */
(function () {
  var API = 'https://yoda-research-next.vercel.app', JWT = 'yoda_jwt', SESS = 'yoda_sess';
  var OLD = ['yoda_member_email', 'yoda_member_pw', 'yoda_mpw_h'], OLD_TAB = 'yoda_mpw';   // 舊版存密碼的鍵：只讀、只刪，不再寫
  function get(k, s) { try { return (s || localStorage).getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function del(k, s) { try { (s || localStorage).removeItem(k); } catch (e) {} }
  function tab() { try { return sessionStorage; } catch (e) { return null; } }
  function parse(s) { try { return JSON.parse(s) || null; } catch (e) { return null; } }
  function post(path, body) {
    var c = 'AbortController' in window ? new AbortController() : null, t = c && setTimeout(function () { c.abort(); }, 30000);
    return fetch(API + path, { method: 'POST', body: JSON.stringify(body), signal: c ? c.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (d) { clearTimeout(t); return d; }, function (e) { clearTimeout(t); throw e; });
  }
  function sess() { var s = parse(get(SESS)); return s && s.t ? s : null; }
  function dropOld() { OLD.forEach(function (k) { del(k); }); if (tab()) del(OLD_TAB, tab()); }
  // 舊密碼可能不只一組（改密碼時舊版只更新其中一個鍵），都試
  function oldList() {
    var h = parse(get('yoda_mpw_h')) || {}, out = [], seen = {};
    [{ e: get('yoda_member_email'), p: get('yoda_member_pw'), r: 1 }, { e: h.e, p: h.p, r: 0 }, { e: h.e, p: tab() && get(OLD_TAB, tab()), r: 0 }].forEach(function (x) {
      var k = x.e + '\n' + x.p;
      if (x.p && !seen[k]) { seen[k] = 1; out.push({ e: x.e || '', p: x.p, r: x.r }); }
    });
    return out;
  }
  var S = window.YodaSess = {
    jwt: function () { return get(JWT); },
    sess: sess,
    // 登入成功：清掉舊密碼，存新憑證。沒勾記住我＝只有 12 小時的票
    save: function (d, email, r) {
      dropOld();
      if (d.token) set(JWT, d.token); else del(JWT);
      if (d.session) set(SESS, JSON.stringify({ t: d.session, e: email, r: r })); else del(SESS);
    },
    clear: function () { dropOld(); del(JWT); del(SESS); },
    clearJwt: function () { del(JWT); },
    // 舊密碼換憑證。回 {state:'none'|'ok'|'fail'|'retry', email}；retry（斷線、忙線、暫停登入）留著舊密碼下次再換
    migrate: function () {
      var list = oldList(), email = (list[0] || {}).e || '', retry = false;
      if (!list.length) return Promise.resolve({ state: 'none' });
      var remember = list.some(function (x) { return x.r; }) ? 1 : 0;
      return (function next(i) {
        if (i === list.length) {
          if (!retry) S.clear();
          return { state: retry ? 'retry' : 'fail', email: email };
        }
        return post('/api/member-login', { email: list[i].e, password: list[i].p, remember: true }).then(function (d) {
          if (!oldList().length) return { state: 'none' };   // 等回應時別的分頁登出或換好了：不要再寫回去
          if (d && d.allow) { S.save(d, list[i].e, remember); return { state: 'ok', email: list[i].e }; }
          if (!d || !d.reason) retry = true;                  // 有 reason 才是確定不行（密碼不對、訂閱失效）
          return next(i + 1);
        }, function () { retry = true; return next(i + 1); });
      })(0);
    },
    // 用憑證換新票。回 {state:'none'|'ok'|'fail'|'retry', email, data}
    renew: function () {
      var s = sess();
      if (!s) return Promise.resolve({ state: 'none' });
      return post('/api/member-dashboard', { session: s.t }).then(function (d) {
        var now = sess();
        if (!now || now.t !== s.t) return now ? S.renew() : { state: 'none' };   // 別的分頁換過或登出了
        if (d && d.auth) {
          if (d.token) set(JWT, d.token);
          if (s.r && d.session) set(SESS, JSON.stringify({ t: d.session, e: s.e, r: 1 }));
          return { state: 'ok', email: s.e, data: d };
        }
        if (!d || !d.reason) return { state: 'retry', email: s.e };
        S.clear();
        return { state: 'fail', email: s.e, error: d.error };
      }, function () { return { state: 'retry', email: s.e }; });
    }
  };
})();
