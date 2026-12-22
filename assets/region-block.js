// 屏蔽山西 IP 访问（前端简单屏蔽，2026-12-23 Lan 要求）
// 原理：页面打开时查访客 IP 所属省份，命中山西就遮住内容显示提示。
// 注意：这是前端遮挡，关 JS / 开 VPN 可绕过，不是服务器级拦截。
(function () {
  var BLOCKED = ['shanxi', '山西'];
  var KEY = 'region-block-shanxi';

  function isBlocked(country, region, regionCode) {
    if (country && country.toUpperCase() !== 'CN' && country !== 'China' && country !== '中国') return false;
    var r = (region || '').trim().toLowerCase();
    var code = (regionCode || '').trim().toUpperCase();
    if (code === 'SX' || code === 'CN-SX') return true;
    return BLOCKED.indexOf(r) !== -1 || r.indexOf('山西') !== -1;
  }

  function showBlocked() {
    document.documentElement.style.visibility = '';
    var render = function () {
      document.body.innerHTML =
        '<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;' +
        'font-family:system-ui,-apple-system,\'PingFang SC\',\'Microsoft YaHei\',sans-serif;padding:24px;box-sizing:border-box">' +
        '<div style="text-align:center;max-width:420px">' +
        '<h1 style="font-size:22px;margin:0 0 12px">该地区暂不开放访问</h1>' +
        '<p style="color:#666;line-height:1.7;margin:0">抱歉，你所在的地区暂时无法访问这个博客。</p>' +
        '</div></div>';
      document.title = '该地区暂不开放访问';
    };
    if (document.body) render();
    else document.addEventListener('DOMContentLoaded', render);
  }

  function reveal() {
    document.documentElement.style.visibility = '';
  }

  try {
    var cached = sessionStorage.getItem(KEY);
    if (cached === '1') { showBlocked(); return; }
    if (cached === '0') return;
  } catch (e) { /* 忽略 */ }

  // 检查完成前先隐藏页面，避免内容闪现；最多等 2.5 秒，超时就正常显示
  document.documentElement.style.visibility = 'hidden';
  var done = false;
  var timer = setTimeout(function () { if (!done) { done = true; reveal(); } }, 2500);

  function finish(blocked) {
    if (done) return;
    done = true;
    clearTimeout(timer);
    try { sessionStorage.setItem(KEY, blocked ? '1' : '0'); } catch (e) { /* 忽略 */ }
    if (blocked) showBlocked(); else reveal();
  }

  function getJSON(url) {
    return fetch(url, { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error(res.status);
      return res.json();
    });
  }

  getJSON('https://ipwho.is/')
    .then(function (d) {
      if (!d || d.success === false) throw new Error('ipwho failed');
      finish(isBlocked(d.country_code || d.country, d.region, d.region_code));
    })
    .catch(function () {
      return getJSON('https://get.geojs.io/v1/ip/geo.json').then(function (d) {
        finish(isBlocked(d.country_code || d.country, d.region, ''));
      });
    })
    .catch(function () {
      // 两个查询源都失败时不拦截，避免误伤正常访客
      finish(false);
    });
})();
