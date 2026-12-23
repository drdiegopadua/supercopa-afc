/* ===== Supercopa · site "cinema": troca de páginas com View Transitions, escudo que voa até o time, cards com
   efeito 3D, busca rápida no topo, Retrospectiva/Figurinhas e botão "Instalar o app" com passo a passo ===== */
(function () {
'use strict';
var APP = 'https://drdiegopadua.github.io/supercopa-app/';
var $ = function (s, r) { return (r || document).querySelector(s); };
var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
var VT = !!document.startViewTransition && !reduz;
var ehIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
var ehAndroid = /Android/i.test(navigator.userAgent);
var celular = ehIOS || ehAndroid;
var vaiPara = function (h) { return function () { location.hash = h; }; };

/* configuração da busca (lida pelo extras.js) */
window.SCX_CFG = {
  onJogo: function () { location.hash = '#jogos'; },
  paginas: [
    ['Início', 'Página inicial', vaiPara('#inicio')], ['Resultado 2026', 'Equipe UVI campeã e placares', vaiPara('#resultado')],
    ['Jogos e classificação', 'Placar, tabela e mata-mata', vaiPara('#jogos')], ['Times', 'As equipes da Supercopa', vaiPara('#times')],
    ['Reprises', 'Reveja os jogos no YouTube', vaiPara('#transmissao')], ['Galeria', 'Fotos oficiais do evento', vaiPara('#galeria')],
    ['Destaque da Galera', 'Os mais votados pelo público', vaiPara('#destaque')], ['Regulamento', 'Regras e PDF para baixar', vaiPara('#regulamento')],
    ['Downloads', 'Wallpapers e regulamentos', vaiPara('#downloads')], ['História', 'Edições e campeões', vaiPara('#historia')],
    ['Números da Supercopa', 'Crescimento, impacto e audiência', vaiPara('#numeros')], ['Patrocinadores', 'Quem apoia a Supercopa', vaiPara('#patrocinadores')],
    ['Supercopa 2027', 'Inscrições em breve', vaiPara('#2027')], ['Feedback', 'Conte como foi', vaiPara('#feedback')],
    ['Instalar o app', 'Supercopa no seu celular', function () { instalar(); }]
  ]
};

var css = document.createElement('style');
css.textContent = [
/* troca de páginas: a antiga desce e some, a nova sobe; o topo fica parado */
'#top{view-transition-name:sc-topo}',
'::view-transition-old(root){animation:scvSai .32s cubic-bezier(.4,0,1,1) both}',
'::view-transition-new(root){animation:scvEntra .5s cubic-bezier(.2,.85,.25,1) both}',
'@keyframes scvSai{to{opacity:0;transform:translateY(-24px) scale(.985)}}',
'@keyframes scvEntra{from{opacity:0;transform:translateY(46px)}}',
'::view-transition-group(sc-esc){animation-duration:.55s;animation-timing-function:cubic-bezier(.2,.9,.3,1.1)}',
'::view-transition-group(sc-topo){animation:none}',
'@supports (view-transition-name:a){#wipe{display:none!important}}',
/* lupa no topo */
'#scxLupaS{width:46px;height:46px;flex-shrink:0;border:1.5px solid #cfdcf3;background:#fff;display:grid;place-items:center;cursor:pointer;margin-left:auto;border-radius:0;transition:background .2s,border-color .2s}',
'#scxLupaS:hover{background:#eef3ff;border-color:#1b52e0}',
'#scxLupaS svg{width:20px;height:20px;fill:none;stroke:#0b2a8f;stroke-width:2.3;stroke-linecap:round}',
'#scxLupaS kbd{display:none}',
'@media (min-width:1061px){#scxLupaS{order:3;width:auto;padding:0 12px;gap:8px;display:flex;align-items:center;height:40px;font:600 13px Barlow,sans-serif;color:#5a6a8c}#scxLupaS kbd{display:inline-block;font:700 11px Barlow;border:1px solid #cfdcf3;border-bottom-width:2px;border-radius:5px;padding:1px 6px;color:#0b2a8f}.bar>#nav{order:2}}',
'@media (max-width:1060px){.bar>.logo{margin-right:auto}#scxLupaS{margin-left:0}}',
/* efeito 3D nos cards (mouse) */
'.sc3d{transition:transform .25s ease-out,box-shadow .25s!important;transform-style:preserve-3d;will-change:transform}',
'.sc3d.on{transition:transform .06s linear,box-shadow .25s!important;box-shadow:0 22px 44px rgba(11,42,143,.22)!important}',
'.sc3d .sc3g{position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at var(--gx,50%) var(--gy,0%),rgba(255,255,255,.55),transparent 55%);opacity:0;transition:opacity .25s;mix-blend-mode:soft-light;border-radius:inherit}',
'.sc3d.on .sc3g{opacity:1}',
/* faixa Retrospectiva + Figurinhas na home */
'#scxBand{padding-block:54px;background:linear-gradient(180deg,#f4f7ff,#fff)}',
'#scxBand .wrap{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:18px}',
'#scxBand button{position:relative;overflow:hidden;border:0;min-height:240px;padding:26px;text-align:left;cursor:pointer;display:flex;flex-direction:column;justify-content:flex-end;gap:6px;color:#fff;font-family:inherit}',
'#scxBand small{position:relative;font:700 12px Barlow,sans-serif;letter-spacing:2px;text-transform:uppercase;opacity:.85}',
'#scxBand b{position:relative;font:800 40px/.95 "Barlow Condensed",sans-serif;text-transform:uppercase}',
'#scxBand span.d{position:relative;font:500 15px/1.4 Barlow,sans-serif;opacity:.85;max-width:38ch}',
'#scxBand em{position:relative;font-style:normal;font:700 13px Barlow;letter-spacing:1.5px;text-transform:uppercase;margin-top:8px;display:inline-flex;gap:6px;align-items:center}',
'#scxBand .r{background:radial-gradient(120% 100% at 20% 0%,#2f6bff,#0b2a8f 55%,#050f36)}',
'#scxBand .r i{position:relative;flex-shrink:0;margin-bottom:auto;width:58px;height:58px;border-radius:50%;padding:3px;background:conic-gradient(#f4c542,#ff8a3d,#ff4d8d,#f4c542)}',
'#scxBand .r i:after{content:"26";position:absolute;inset:3px;border-radius:50%;background:#0b2a8f;display:grid;place-items:center;font:800 22px "Barlow Condensed",sans-serif;color:#f4c542}',
'#scxBand .r:before{content:"";position:absolute;right:-60px;top:-60px;width:260px;height:260px;background:repeating-conic-gradient(rgba(244,197,66,.12) 0 8deg,transparent 8deg 22deg);border-radius:50%;animation:scvGira 24s linear infinite}',
'@keyframes scvGira{to{transform:rotate(360deg)}}',
'#scxBand .a{background:linear-gradient(150deg,#ffe58a,#f4c542 40%,#b8860b);color:#2b1d00}',
'#scxBand .a:before{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.75) 45%,rgba(0,255,190,.35) 52%,transparent 65%);background-size:250% 100%;animation:scvHolo 3.4s ease-in-out infinite;mix-blend-mode:overlay}',
'@keyframes scvHolo{0%{background-position:120% 0}60%,100%{background-position:-120% 0}}',
'#scxBand .a .cs{position:absolute;top:22px;right:26px;width:74px;height:100px}',
'#scxBand .a .cs i{position:absolute;inset:0;border-radius:9px;background:linear-gradient(160deg,#2a63ff,#0b2a8f);box-shadow:0 10px 20px rgba(0,0,0,.25);border:2px solid rgba(255,255,255,.6)}',
'#scxBand .a .cs i:nth-child(1){transform:rotate(-14deg) translateX(-26px)}#scxBand .a .cs i:nth-child(2){transform:rotate(-4deg) translateX(-10px);background:linear-gradient(160deg,#f4f7ff,#9aa7c4)}#scxBand .a .cs i:nth-child(3){transform:rotate(8deg);background:linear-gradient(160deg,#ffe58a,#b8860b)}',
'#scxBand button:hover .cs i:nth-child(1){transform:rotate(-22deg) translateX(-40px)}#scxBand button:hover .cs i:nth-child(3){transform:rotate(16deg) translateX(10px)}#scxBand .cs i{transition:transform .4s cubic-bezier(.3,1.4,.5,1)}',
/* botão "ver figurinha" no modal do time */
'.scxVerFig{margin-top:16px;width:100%;border:0;padding:13px 16px;background:linear-gradient(120deg,#f4c542,#ffd96a);color:#0b1f5c;font:800 14px Barlow,sans-serif;letter-spacing:1px;text-transform:uppercase;cursor:pointer}',
/* instalar o app */
'#scxInst{position:fixed;z-index:100001;inset:0;display:grid;place-items:center;padding:16px;background:rgba(5,13,36,.7);backdrop-filter:blur(6px);font-family:Barlow,sans-serif;animation:scvFade .25s both}',
'@keyframes scvFade{from{opacity:0}}',
'#scxInst .bx{position:relative;width:min(460px,100%);max-height:calc(100% - 20px);overflow:auto;background:#fff;color:#0b1f5c;padding:26px 22px 22px;box-shadow:0 30px 80px rgba(0,0,0,.4);animation:scvSobe .35s cubic-bezier(.2,.9,.3,1.15) both}',
'@keyframes scvSobe{from{opacity:0;transform:translateY(30px) scale(.97)}}',
'#scxInst .x{position:absolute;top:10px;right:10px;width:38px;height:38px;border:0;background:#eef2fb;font:400 24px/1 Barlow;color:#0b1f5c;cursor:pointer}',
'#scxInst .hd{display:flex;gap:14px;align-items:center;margin-bottom:16px}',
'#scxInst .hd img{width:64px;height:64px;border-radius:16px;box-shadow:0 8px 18px rgba(11,42,143,.25)}',
'#scxInst h3{margin:0;font:800 28px/1 "Barlow Condensed",sans-serif;text-transform:uppercase}#scxInst .hd p{margin:4px 0 0;font:500 14px Barlow;color:#5a6a8c}',
'#scxInst ol{list-style:none;margin:0;padding:0;display:grid;gap:10px;counter-reset:p}',
'#scxInst li{counter-increment:p;display:flex;gap:12px;align-items:flex-start;background:#f4f7ff;padding:12px;font:500 15px/1.4 Barlow}',
'#scxInst li:before{content:counter(p);flex-shrink:0;width:28px;height:28px;display:grid;place-items:center;background:#1b52e0;color:#fff;font:800 15px "Barlow Condensed",sans-serif}',
'#scxInst li svg{width:18px;height:18px;vertical-align:-3px;fill:none;stroke:#1b52e0;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
'#scxInst .tabs{display:flex;gap:6px;margin-bottom:12px}#scxInst .tabs button{flex:1;border:1.5px solid #cfdcf3;background:#fff;padding:9px;font:700 13px Barlow;color:#0b1f5c;cursor:pointer}#scxInst .tabs button.on{background:#0b2a8f;border-color:#0b2a8f;color:#fff}',
'#scxInst .go{display:block;margin-top:16px;text-align:center;padding:15px;background:#1b52e0;color:#fff;text-decoration:none;font:800 15px Barlow;letter-spacing:1px;text-transform:uppercase}',
'#scxInst .qr{display:flex;gap:16px;align-items:center;margin-top:16px;padding:14px;border:1.5px dashed #cfdcf3}#scxInst .qr img{width:120px;height:120px;flex-shrink:0;image-rendering:pixelated}#scxInst .qr p{margin:0;font:500 14px/1.4 Barlow;color:#5a6a8c}',
'#scxInst .ok{margin-top:12px;font:600 13px Barlow;color:#5a6a8c;text-align:center}',
'#scxPill{position:fixed;z-index:50;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:10px;padding:10px 10px 10px 12px;background:#0b2a8f;color:#fff;box-shadow:0 14px 34px rgba(5,15,54,.35);font-family:Barlow,sans-serif;animation:scvSobe .5s 1.2s cubic-bezier(.2,.9,.3,1.15) both}',
'#scxPill img{width:38px;height:38px;border-radius:10px}#scxPill span{flex:1;min-width:0;font:600 13px/1.25 Barlow}#scxPill span b{display:block;font:800 16px "Barlow Condensed",sans-serif;text-transform:uppercase}',
'#scxPill .i{border:0;background:#f4c542;color:#0b1f5c;padding:10px 14px;font:800 13px Barlow;text-transform:uppercase;cursor:pointer}#scxPill .f{border:0;background:none;color:#fff;opacity:.7;font:400 22px/1 Barlow;padding:4px 6px;cursor:pointer}',
'@media (min-width:761px){#scxPill{display:none}}',
'@media (prefers-reduced-motion:reduce){::view-transition-old(root),::view-transition-new(root){animation:none}}'
].join('\n');
document.head.appendChild(css);

/* ---------- Retrospectiva / Figurinhas pelos links do menu (#retrospectiva, #figurinhas) ---------- */
function abreEsp(h) { if (!window.SCX) return false; if (h === '#retrospectiva') { SCX.retro(); return true; } if (h === '#figurinhas') { SCX.album(); return true; } return false; }
document.addEventListener('click', function (e) {
  var a = e.target.closest('a[href]'); if (!a) return;
  var h = a.getAttribute('href');
  if (h === '#retrospectiva' || h === '#figurinhas') { e.preventDefault(); e.stopPropagation(); fechaMenu(); abreEsp(h); return; }
  if (a.dataset.k === 'app' || /supercopa-app\/?$/.test(a.href) && a.closest('#nav,.foot')) { e.preventDefault(); e.stopPropagation(); fechaMenu(); instalar(); }
}, true);
function fechaMenu() { var b = $('#navbtn'), n = $('#nav'); if (b) b.classList.remove('open'); if (n) n.classList.remove('open'); document.querySelectorAll('#nav .dd.open').forEach(function (d) { d.classList.remove('open'); }); }
if (/^#(retrospectiva|figurinhas)$/.test(location.hash)) { var h0 = location.hash; history.replaceState(null, '', location.pathname + location.search + '#inicio'); setTimeout(function () { abreEsp(h0); }, 500); }

/* ---------- lupa no topo ---------- */
function lupa() {
  var bar = $('#top .bar'); if (!bar || $('#scxLupaS')) return;
  var b = document.createElement('button'); b.id = 'scxLupaS'; b.type = 'button'; b.setAttribute('aria-label', 'Buscar no site');
  b.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><span class="t" style="display:none">Buscar</span><kbd>/</kbd>';
  if (matchMedia('(min-width:1061px)').matches) b.querySelector('.t').style.display = '';
  b.onclick = function () { fechaMenu(); window.SCX && SCX.busca(); };
  var nb = $('#navbtn'); bar.insertBefore(b, nb || null);
}

/* ---------- escudo que voa até o modal do time + botão "ver figurinha" ---------- */
var ultCard = null;
document.addEventListener('click', function (e) { ultCard = e.target.closest && e.target.closest('.tcard'); }, true);
function liga() {
  if (typeof window.openTeam !== 'function' || window.openTeam.__scx) return !!(window.openTeam && window.openTeam.__scx);
  var orig = window.openTeam;
  var novo = function (kind, i) {
    var btn = ultCard && ultCard.isConnected ? ultCard : null; ultCard = null;
    var src = btn && btn.querySelector('.tesc');
    var depois = function () {
      var m = $('#tmodal'); if (!m) return; var box = m.querySelector('.tbox');
      if (kind !== 'b' && box && !box.querySelector('.scxVerFig')) {
        var nome = (box.querySelector('h3') || {}).textContent || '';
        var vb = document.createElement('button'); vb.type = 'button'; vb.className = 'scxVerFig'; vb.textContent = 'Ver figurinha do time ✦';
        vb.onclick = function () { m.classList.remove('on'); window.SCX && SCX.figurinha(nome); };
        box.appendChild(vb);
      }
    };
    if (!VT || !src) { orig(kind, i); depois(); return; }
    src.style.viewTransitionName = 'sc-esc';
    var t = document.startViewTransition(function () {
      src.style.viewTransitionName = ''; orig(kind, i); depois();
      var m = $('#tmodal'); if (m) { m.classList.add('on'); var d = m.querySelector('.thead .tesc'); if (d) d.style.viewTransitionName = 'sc-esc'; }
    });
    t.finished.finally(function () { var d = $('#tmodal .thead .tesc'); if (d) d.style.viewTransitionName = ''; });
  };
  novo.__scx = 1; window.openTeam = novo;
  return true;
}

/* ---------- efeito 3D nos cards (só com mouse) ---------- */
var SEL3D = '.card,.stat,.tcard,.game,.rk,.dk';
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !reduz) {
  document.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest(SEL3D); if (!c || c.closest('#tmodal,.scx-ov')) return;
    if (c.classList.contains('rv') && !c.classList.contains('in')) return;
    if (!c.__3d) { c.__3d = 1; c.classList.add('sc3d'); if (getComputedStyle(c).position === 'static') c.style.position = 'relative'; var g = document.createElement('i'); g.className = 'sc3g'; c.appendChild(g);
      c.addEventListener('pointerleave', function () { c.classList.remove('on'); c.style.transform = ''; }); }
    var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    var k = Math.min(1, 320 / Math.max(r.width, 1));
    c.classList.add('on'); c.style.transform = 'perspective(800px) rotateX(' + ((.5 - py) * 9 * k).toFixed(2) + 'deg) rotateY(' + ((px - .5) * 11 * k).toFixed(2) + 'deg) translateZ(0)';
    c.style.setProperty('--gx', (px * 100) + '%'); c.style.setProperty('--gy', (py * 100) + '%');
  }, { passive: true });
}

/* ---------- faixa Retrospectiva + Figurinhas no início e no resultado ---------- */
function faixa() {
  var k = (location.hash || '#inicio').slice(1); if (k !== 'inicio' && k !== 'resultado') return;
  var page = $('#page'); if (!page || $('#scxBand')) return;
  var s = document.createElement('section'); s.id = 'scxBand';
  s.innerHTML = '<div class="wrap"><button type="button" class="r"><i></i><small>Stories · 11 telas</small><b>Retrospectiva 2026</b><span class="d">Viradas, o jogo mais longo, a campanha da campeã e os números fora de quadra.</span><em>Assistir ›</em></button>'
    + '<button type="button" class="a"><span class="cs"><i></i><i></i><i></i></span><small>12 cards holográficos</small><b>Álbum de figurinhas</b><span class="d">Cada equipe da edição em uma figurinha que brilha e vira, com campanha e elenco.</span><em>Abrir o álbum ›</em></button></div>';
  s.querySelector('.r').onclick = function () { window.SCX && SCX.retro(); };
  s.querySelector('.a').onclick = function () { window.SCX && SCX.album(); };
  var alvo = page.querySelector('section.sc');
  var ref = alvo && alvo.nextElementSibling && alvo.nextElementSibling.classList.contains('fxmq') ? alvo.nextElementSibling : alvo;
  if (ref && ref.nextSibling) page.insertBefore(s, ref.nextSibling); else page.appendChild(s);
}

/* ---------- instalar o app ---------- */
var IC_SHARE = '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 12v8h14v-8"/></svg>';
var IC_MAIS = '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/></svg>';
var IC_DOTS = '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="12" cy="19" r="1.3"/></svg>';
var PASSOS = {
  iphone: ['Abra o link do app no <b>Safari</b> (no Chrome do iPhone também funciona).', 'Toque em <b>Compartilhar</b> ' + IC_SHARE + ' na barra de baixo.', 'Role e toque em <b>Adicionar à Tela de Início</b> ' + IC_MAIS + '.', 'Toque em <b>Adicionar</b>. O ícone da Supercopa aparece junto com seus apps.'],
  android: ['Abra o link do app no <b>Chrome</b>.', 'Toque em <b>Instalar</b> no aviso do app ou no menu ' + IC_DOTS + ' do Chrome.', 'Escolha <b>Instalar app</b> (ou <b>Adicionar à tela inicial</b>).', 'Pronto: o ícone da Supercopa fica na tela inicial e abre em tela cheia.']
};
function qr(url) {
  try { if (window.qrcode) { var q = qrcode(0, 'M'); q.addData(url); q.make(); return q.createDataURL(5, 2); } } catch (e) {}
  return '';
}
function instalar() {
  var o = $('#scxInst'); if (o) o.remove();
  o = document.createElement('div'); o.id = 'scxInst'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
  var so = ehIOS ? 'iphone' : 'android', url = APP + '?instalar=1';
  o.innerHTML = '<div class="bx"><button class="x" type="button" aria-label="Fechar">×</button><div class="hd"><img src="novo/apple-touch-icon.png" alt=""><div><h3>Supercopa no seu celular</h3><p>Grátis, sem loja de apps e leve: placar ao vivo, tabela, quiz e notificações.</p></div></div>'
    + '<div class="tabs"><button type="button" data-s="iphone">iPhone</button><button type="button" data-s="android">Android</button></div><ol></ol>'
    + (celular ? '<a class="go" href="' + url + '" target="_blank" rel="noopener">Abrir o app para instalar</a>' : '<div class="qr"></div>')
    + '<div class="ok">Já instalou? Procure o ícone azul da Supercopa na tela inicial.</div></div>';
  document.body.appendChild(o);
  function mostra(s) { o.querySelectorAll('.tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.s === s); }); o.querySelector('ol').innerHTML = PASSOS[s].map(function (p) { return '<li><span>' + p + '</span></li>'; }).join(''); }
  o.querySelectorAll('.tabs button').forEach(function (b) { b.onclick = function () { mostra(b.dataset.s); }; });
  mostra(so);
  var box = o.querySelector('.qr');
  if (box) { var d = qr(url); box.innerHTML = (d ? '<img src="' + d + '" alt="QR Code do app">' : '') + '<p><b style="color:#0b1f5c">Aponte a câmera do celular</b> para o código e siga os passos acima.<br><a href="' + url + '" target="_blank" rel="noopener" style="color:#1b52e0;font-weight:700">ou abra o app neste computador ›</a></p>'; }
  var fecha = function () { o.remove(); };
  o.querySelector('.x').onclick = fecha; o.onclick = function (e) { if (e.target === o) fecha(); };
  document.addEventListener('keydown', function f(e) { if (e.key === 'Escape') { fecha(); document.removeEventListener('keydown', f); } });
}
window.scInstalarApp = instalar;
function pilula() {
  if (!celular || window.matchMedia('(display-mode: standalone)').matches || $('#scxPill')) return;
  try { if (localStorage.getItem('sc-pill-off')) return; } catch (e) {}
  var p = document.createElement('div'); p.id = 'scxPill';
  p.innerHTML = '<img src="novo/apple-touch-icon.png" alt=""><span><b>App da Supercopa</b>Instale em 3 toques, sem loja</span><button class="i" type="button">Instalar</button><button class="f" type="button" aria-label="Dispensar">×</button>';
  p.querySelector('.i').onclick = instalar;
  p.querySelector('.f').onclick = function () { p.remove(); try { localStorage.setItem('sc-pill-off', '1'); } catch (e) {} };
  document.body.appendChild(p);
}

/* ---------- liga tudo ---------- */
function tudo() { lupa(); liga(); faixa(); }
tudo();
var pg = $('#page'); if (pg) new MutationObserver(function () { faixa(); }).observe(pg, { childList: true });
addEventListener('load', function () { tudo(); setTimeout(pilula, 2500); });
})();
