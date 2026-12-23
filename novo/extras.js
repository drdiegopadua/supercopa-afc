/* ===== Supercopa · extras compartilhados (site e app): Retrospectiva 2026, Álbum de figurinhas e Busca rápida =====
   Mesmo arquivo nos dois repositórios (supercopa-app/novo/extras.js e supercopa-afc/novo/extras.js).
   Uso: SCX.retro(), SCX.album(nomeDoTime?), SCX.busca(). Links diretos: ?v=retro | ?v=album | ?v=busca
   Configuração opcional antes de carregar: window.SCX_CFG = { paginas:[[rotulo, sub, fn]], onJogo:fn(jogo) } */
(function () {
'use strict';
if (window.SCX) return;
var API = 'https://hngwasixgyvnvfanpuax.supabase.co/functions/v1/api';
var CFG = window.SCX_CFG || {};
var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
var slug = function (s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
var NOME = { 'ES VÔLEI': 'ES Vôlei', 'União vôlei': 'União Vôlei', 'RPB Volei': 'RPB Vôlei', 'Tiger volley': 'Tiger Volley', 'Ctv Aravôlei': 'CTV Aravôlei' };
var nm = function (t) { return NOME[t] || t; };
var escUrl = function (t) { return 'novo/escudos/' + slug(t) + '.png'; };
var escImg = function (t, cls) { return '<img class="' + (cls || '') + '" src="' + escUrl(t) + '" alt="" onerror="this.style.visibility=\'hidden\'">'; };
var vib = function (p) { if (navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} };
var fmt = function (n) { return Number(n).toLocaleString('pt-BR'); };

/* números fora de quadra (edição 2026 encerrada; fontes: relatório de patrocínio e avaliação dos atletas) */
var FIXO = { insta: '+299 mil', instaTxt: 'visualizações no Instagram', yt: 4321, nota: '9,54', melhor: 77,
  galera: ['Bruno Martins', 'RPB Vôlei', 75], quiz: ['Igor', '40 de 40 em 4min16s'] };

/* ---------- dados ---------- */
var _dados = null;
function getJ(q) { return fetch(API + '?action=' + q, { cache: 'no-store' }).then(function (r) { return r.json(); }); }
function dados() {
  if (_dados) return _dados;
  _dados = Promise.all([
    window.__TN && window.__TN.jogos ? Promise.resolve(window.__TN) : getJ('torneio&modalidade=volei'),
    getJ('timesPublicos').catch(function () { return { times: [] }; }),
    getJ('atletasTodos').catch(function () { return { atletas: [] }; })
  ]).then(function (r) { return monta(r[0], r[1].times || [], r[2].atletas || []); })
    .catch(function (e) { _dados = null; throw e; });
  return _dados;
}
function monta(T, times, atletas) {
  var J = (T.jogos || []).filter(function (j) { return j.status === 'finalizado' || j.status === 'wo'; });
  var by = {}; (T.jogos || []).forEach(function (j) { by[j.id] = j; });
  var eq = {};
  (T.equipes || []).forEach(function (e) { eq[e.nome] = { nome: e.nome, grupo: e.grupo, v: 0, d: 0, sp: 0, sc: 0, pp: 0, pc: 0, fase: 'Fase de grupos', ordem: 5, cidade: '', atletas: [] }; });
  times.forEach(function (t) { var k = Object.keys(eq).filter(function (n) { return slug(n) === slug(t.nome); })[0]; if (k) { eq[k].cidade = String(t.cidade || '').replace(/\s*-\s*([A-Z]{2})$/, ' · $1'); eq[k].insta = t.instagram || ''; } });
  atletas.forEach(function (a) { var k = Object.keys(eq).filter(function (n) { return slug(n) === slug(a.equipe); })[0]; if (k) eq[k].atletas.push(a); });
  var sets = 0, pts = 0, tie = 0, viradas = [], longo = null, alem = 0, elast = null;
  J.forEach(function (j) {
    var p = j.parciais || [], tot = 0, a = eq[j.casa], b = eq[j.visitante];
    p.forEach(function (s) {
      sets++; tot += s.a + s.b; if (Math.max(s.a, s.b) > (p.length === 3 && s === p[2] ? 15 : 25)) alem++;
      var dif = Math.abs(s.a - s.b); if (!elast || dif > elast.dif) elast = { dif: dif, s: s, j: j };
      if (a) { a.pp += s.a; a.pc += s.b; } if (b) { b.pp += s.b; b.pc += s.a; }
    });
    pts += tot; if (p.length === 3) tie++;
    if (!longo || tot > longo.tot) longo = { tot: tot, j: j };
    if (a) { a.sp += j.setsCasa || 0; a.sc += j.setsVisitante || 0; }
    if (b) { b.sp += j.setsVisitante || 0; b.sc += j.setsCasa || 0; }
    if (j.vencedor) { var w = eq[j.vencedor], l = eq[j.vencedor === j.casa ? j.visitante : j.casa]; if (w) w.v++; if (l) l.d++; }
    if (p.length > 1 && j.vencedor) { var s1 = p[0], ganhou1 = s1.a > s1.b ? j.casa : j.visitante; if (ganhou1 !== j.vencedor) viradas.push(j); }
  });
  function marca(ids, fase, ordem) { ids.forEach(function (id) { var j = by[id]; if (!j) return; [j.casa, j.visitante].forEach(function (n) { if (eq[n] && eq[n].ordem > ordem) { eq[n].fase = fase; eq[n].ordem = ordem; } }); }); }
  marca(['Q1', 'Q2', 'Q3', 'Q4'], 'Quartas de final', 4); marca(['SF1', 'SF2'], 'Semifinal', 3); marca(['FINAL'], 'Vice-campeão', 2);
  var camp = T.campeao; if (camp && eq[camp]) { eq[camp].fase = 'Campeão'; eq[camp].ordem = 1; }
  var lista = Object.keys(eq).map(function (k) { return eq[k]; }).sort(function (a, b) { return a.ordem - b.ordem || (b.v - a.v) || ((b.sp - b.sc) - (a.sp - a.sc)) || a.nome.localeCompare(b.nome); });
  lista.forEach(function (e, i) { e.num = i + 1; e.raro = e.ordem === 1 ? 'lendaria' : e.ordem === 2 ? 'epica' : e.ordem === 3 ? 'rara' : 'comum'; });
  var cid = {}, uf = {}; lista.forEach(function (e) { if (e.cidade) { cid[e.cidade.split(' · ')[0]] = 1; uf[(e.cidade.split(' · ')[1] || '').trim()] = 1; } });
  return { T: T, jogos: J, todos: T.jogos || [], eq: eq, lista: lista, campeao: camp, final: by.FINAL,
    n: { times: lista.length, cidades: Object.keys(cid).length, estados: Object.keys(uf).filter(Boolean).length,
      atletas: atletas.filter(function (a) { return !a.tipo || /atleta/i.test(a.tipo); }).length || atletas.length,
      jogos: J.length, sets: sets, pts: pts, tie: tie, alem: alem },
    viradas: viradas, longo: longo, elast: elast };
}

/* ---------- estilos ---------- */
var st = document.createElement('style');
st.textContent = [
'.scx-ov{position:fixed;inset:0;z-index:100000;font-family:Barlow,system-ui,sans-serif;color:#fff;-webkit-tap-highlight-color:transparent}',
'.scx-ov *{box-sizing:border-box}',
'.scx-x{position:absolute;z-index:6;top:calc(14px + env(safe-area-inset-top,0px));right:calc(14px + env(safe-area-inset-right,0px));width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;font:400 26px/1 Barlow,sans-serif;cursor:pointer;backdrop-filter:blur(6px)}',
'.scx-ld{position:absolute;inset:0;display:grid;place-items:center;font:700 13px Barlow;letter-spacing:2px;text-transform:uppercase;color:#f4c542}',
/* retrospectiva */
'#scxR{background:#050f36;display:flex;justify-content:center;animation:scxIn .35s ease both}',
'@keyframes scxIn{from{opacity:0;transform:scale(1.04)}to{opacity:1;transform:none}}',
'#scxR .rs{position:relative;width:min(100vw,calc(100vh * .5625 + 1px));max-width:520px;height:100%;overflow:hidden;background:radial-gradient(120% 70% at 50% 0%,#1b52e0 0%,#0b2a8f 45%,#050f36 100%)}',
'@media (min-width:600px){#scxR .rs{border-radius:22px;height:calc(100% - 40px);margin-top:20px;box-shadow:0 30px 80px rgba(0,0,0,.6)}}',
'#scxR .pg{position:absolute;z-index:5;top:calc(10px + env(safe-area-inset-top,0px));left:12px;right:12px;display:flex;gap:4px}',
'#scxR .pg i{flex:1;height:3px;border-radius:3px;background:rgba(255,255,255,.28);overflow:hidden}',
'#scxR .pg i b{display:block;height:100%;width:0;background:#fff}',
'#scxR .pg i.ok b{width:100%}#scxR .pg i.on b{animation:scxBar var(--t,6s) linear forwards}#scxR.pausa .pg i.on b{animation-play-state:paused}',
'@keyframes scxBar{to{width:100%}}',
'#scxR .hd{position:absolute;z-index:5;top:calc(22px + env(safe-area-inset-top,0px));left:14px;display:flex;align-items:center;gap:8px;font:700 11px Barlow;letter-spacing:1.5px;text-transform:uppercase;opacity:.85}',
'#scxR .hd img{height:22px}',
'#scxR .zl,#scxR .zr{position:absolute;z-index:4;top:0;bottom:0}#scxR .zl{left:0;width:32%}#scxR .zr{right:0;width:68%}',
'#scxR .sl{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:80px 26px 70px;gap:14px;text-align:left}',
'#scxR .sl>*{animation:scxUp .7s cubic-bezier(.2,.85,.25,1) both}',
'#scxR .sl>*:nth-child(2){animation-delay:.12s}#scxR .sl>*:nth-child(3){animation-delay:.24s}#scxR .sl>*:nth-child(4){animation-delay:.36s}#scxR .sl>*:nth-child(5){animation-delay:.48s}#scxR .sl>*:nth-child(6){animation-delay:.6s}',
'@keyframes scxUp{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:none}}',
'#scxR .k{font:700 12px Barlow;letter-spacing:2.5px;text-transform:uppercase;color:#f4c542}',
'#scxR .t{font:800 44px/.95 "Barlow Condensed",sans-serif;text-transform:uppercase;text-wrap:balance}',
'#scxR .t em{font-style:normal;color:#f4c542}',
'#scxR .big{font:800 112px/.85 "Barlow Condensed",sans-serif;color:#f4c542;letter-spacing:-2px}',
'#scxR .p{font:500 17px/1.4 Barlow;opacity:.88;max-width:34ch}',
'#scxR .gr{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
'#scxR .gr div{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:14px 12px}',
'#scxR .gr b{display:block;font:800 40px/1 "Barlow Condensed",sans-serif;color:#f4c542}',
'#scxR .gr small{display:block;margin-top:4px;font:600 12px Barlow;letter-spacing:.5px;text-transform:uppercase;opacity:.8}',
'#scxR .vs{display:flex;align-items:center;gap:12px;background:rgba(255,255,255,.08);border-radius:18px;padding:14px}',
'#scxR .vs img{width:54px;height:54px;object-fit:contain}#scxR .vs span{flex:1;font:800 20px/1.05 "Barlow Condensed",sans-serif;text-transform:uppercase}',
'#scxR .vs b{font:800 34px/1 "Barlow Condensed",sans-serif;color:#f4c542}',
'#scxR .pc{display:flex;gap:8px;flex-wrap:wrap}#scxR .pc span{background:#f4c542;color:#0b1f5c;border-radius:10px;padding:6px 10px;font:800 18px "Barlow Condensed",sans-serif}',
'#scxR .esc{width:150px;height:150px;object-fit:contain;filter:drop-shadow(0 14px 30px rgba(0,0,0,.5));animation:scxQ 1s cubic-bezier(.3,1.5,.5,1) both!important}',
'@keyframes scxQ{from{opacity:0;transform:scale(.3) rotate(-20deg)}to{opacity:1;transform:none}}',
'#scxR .tr{position:absolute;inset:-40%;z-index:-1;background:repeating-conic-gradient(from 0deg,rgba(244,197,66,.09) 0 8deg,transparent 8deg 22deg);animation:scxGira 30s linear infinite}',
'@keyframes scxGira{to{transform:rotate(360deg)}}',
'#scxR .cf{position:absolute;top:-10px;width:8px;height:14px;border-radius:2px;animation:scxCf linear forwards;z-index:0}',
'@keyframes scxCf{to{transform:translateY(110vh) rotate(720deg)}}',
'#scxR .bt{position:relative;z-index:5;display:flex;gap:10px;flex-wrap:wrap}',
'#scxR .bt button{border:0;border-radius:999px;padding:14px 20px;font:800 15px Barlow;letter-spacing:.5px;cursor:pointer}',
'#scxR .bt .a{background:#f4c542;color:#0b1f5c}#scxR .bt .b{background:rgba(255,255,255,.14);color:#fff}',
'#scxR .ft{position:absolute;bottom:calc(18px + env(safe-area-inset-bottom,0px));left:26px;right:26px;font:600 11px Barlow;letter-spacing:1.5px;text-transform:uppercase;opacity:.55;z-index:3}',
/* álbum de figurinhas */
'#scxA{background:radial-gradient(120% 60% at 50% 0%,#14307f,#050f36 70%);overflow:auto;overscroll-behavior:contain;animation:scxIn .3s ease both}',
'#scxA .in{max-width:1080px;margin:0 auto;padding:calc(24px + env(safe-area-inset-top,0px)) max(16px,env(safe-area-inset-right,0px)) calc(40px + env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px))}',
'#scxA h2{margin:6px 0 2px;font:800 38px/1 "Barlow Condensed",sans-serif;text-transform:uppercase}#scxA h2 em{font-style:normal;color:#f4c542}',
'#scxA .sub{font:500 14px Barlow;opacity:.75;margin:0 0 18px;max-width:60ch}',
'#scxA .k{font:700 11px Barlow;letter-spacing:2.5px;text-transform:uppercase;color:#f4c542}',
'#scxA .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:16px;perspective:900px}',
'.scx-fg{position:relative;aspect-ratio:63/88;border-radius:16px;cursor:pointer;transform-style:preserve-3d;transition:transform .2s ease-out;will-change:transform;border:0;padding:0;background:none;color:inherit;font:inherit;text-align:left;width:100%}',
'.scx-fg .xc{position:absolute;inset:0;border-radius:inherit;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;display:flex;flex-direction:column;padding:10px}',
'.scx-fg .xfr{background:linear-gradient(160deg,#2a63ff,#0b2a8f 60%,#071a5c);box-shadow:0 12px 26px rgba(0,0,0,.45),inset 0 0 0 2px rgba(255,255,255,.18)}',
'.scx-fg.lendaria .xfr{background:linear-gradient(160deg,#ffe58a,#f4c542 35%,#b8860b 75%,#7a5a08);color:#2b1d00;box-shadow:0 14px 34px rgba(244,197,66,.45),inset 0 0 0 2px rgba(255,255,255,.55)}',
'.scx-fg.epica .xfr{background:linear-gradient(160deg,#f4f7ff,#b9c6e0 40%,#7d8aa8 80%);color:#0b1f5c;box-shadow:0 14px 30px rgba(185,198,224,.35),inset 0 0 0 2px rgba(255,255,255,.7)}',
'.scx-fg.rara .xfr{background:linear-gradient(160deg,#58e1ff,#1b52e0 45%,#2a0b8f);box-shadow:0 14px 30px rgba(88,225,255,.3),inset 0 0 0 2px rgba(255,255,255,.35)}',
'.scx-fg .xn{display:flex;justify-content:space-between;align-items:center;font:800 15px "Barlow Condensed",sans-serif;opacity:.9}',
'.scx-fg .xn i{font-style:normal;font:700 9px Barlow;letter-spacing:1.4px;text-transform:uppercase;background:rgba(0,0,0,.22);padding:3px 7px;border-radius:999px}',
'.scx-fg .xe{flex:1;position:relative;min-height:0;margin:6px 0 8px}.scx-fg .xe img{position:absolute;left:8%;top:0;width:84%;height:100%;object-fit:contain;border-radius:12px;filter:drop-shadow(0 8px 14px rgba(0,0,0,.35));transform:translateZ(30px)}',
'.scx-fg .xb{font:800 18px/1 "Barlow Condensed",sans-serif;text-transform:uppercase}.scx-fg .xs{font:600 11px Barlow;opacity:.75;margin-top:3px}',
'.scx-fg .xf{margin-top:8px;padding-top:7px;border-top:1px solid currentColor;border-color:rgba(255,255,255,.25);display:flex;justify-content:space-between;font:700 10px Barlow;letter-spacing:1px;text-transform:uppercase}',
'.scx-fg .xho{position:absolute;inset:0;border-radius:inherit;pointer-events:none;mix-blend-mode:color-dodge;opacity:.0;transition:opacity .3s;background:linear-gradient(115deg,transparent 0%,rgba(255,0,140,.55) calc(var(--px,50%) - 30%),rgba(255,230,0,.55) calc(var(--px,50%) - 12%),rgba(0,255,190,.55) var(--px,50%),rgba(0,140,255,.55) calc(var(--px,50%) + 14%),transparent calc(var(--px,50%) + 34%)),repeating-linear-gradient(-45deg,rgba(255,255,255,.07) 0 2px,transparent 2px 6px);background-size:220% 220%,auto;background-position:var(--px,50%) var(--py,50%),0 0}',
'.scx-fg .xgl{position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(circle at var(--px,50%) var(--py,30%),rgba(255,255,255,.55),transparent 45%);mix-blend-mode:overlay;opacity:0;transition:opacity .3s}',
'.scx-fg.ativa .xho,.scx-fg:hover .xho{opacity:.75}.scx-fg.ativa .xgl,.scx-fg:hover .xgl{opacity:1}',
'.scx-fg.lendaria .xho{opacity:.45}',
'.scx-fg .xbk{transform:rotateY(180deg);background:linear-gradient(160deg,#0b2a8f,#050f36);box-shadow:0 12px 26px rgba(0,0,0,.45),inset 0 0 0 2px rgba(244,197,66,.6);padding:14px;gap:8px;overflow:auto}',
'.scx-fg .xbk h4{margin:0;font:800 20px/1 "Barlow Condensed",sans-serif;text-transform:uppercase;color:#f4c542}',
'.scx-fg .xbk dl{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:6px}.scx-fg .xbk dl div{background:rgba(255,255,255,.07);border-radius:10px;padding:7px 8px}',
'.scx-fg .xbk dt{font:700 9px Barlow;letter-spacing:1px;text-transform:uppercase;opacity:.7}.scx-fg .xbk dd{margin:2px 0 0;font:800 18px/1 "Barlow Condensed",sans-serif}',
'.scx-fg .xbk ul{list-style:none;margin:0;padding:0;columns:2;column-gap:10px;font:500 11px/1.5 Barlow}.scx-fg .xbk li b{display:inline-block;min-width:20px;color:#f4c542;font-weight:800}',
'.scx-fg .xv{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.3,1.3,.4,1);border-radius:inherit}',
'.scx-fg.virada .xv{transform:rotateY(180deg)}',
'#scxF{display:grid;place-items:center;background:rgba(3,9,30,.82);backdrop-filter:blur(8px);animation:scxIn .25s both;perspective:1100px;padding:20px}',
'#scxF .scx-fg{width:min(78vw,340px,calc((100vh - 140px) * .716));cursor:pointer}',
'#scxF .dica{position:absolute;bottom:calc(22px + env(safe-area-inset-bottom,0px));left:16px;right:16px;text-align:center;font:600 12px Barlow;letter-spacing:1.5px;text-transform:uppercase;opacity:.7}',
'#scxF .scx-fg .xb{font-size:30px}#scxF .scx-fg .xs{font-size:13px}#scxF .scx-fg .xn{font-size:22px}#scxF .scx-fg .xn i{font-size:11px}#scxF .scx-fg .xf{font-size:12px}',
'#scxF .scx-fg .xbk dd{font-size:26px}#scxF .scx-fg .xbk dt{font-size:10px}#scxF .scx-fg .xbk ul{font-size:12.5px}#scxF .scx-fg .xbk h4{font-size:26px}',
/* busca */
'#scxB{background:rgba(3,9,30,.6);backdrop-filter:blur(6px);animation:scxIn .2s both}',
'#scxB .bx{margin:calc(12px + env(safe-area-inset-top,0px)) auto 0;width:min(640px,calc(100% - 24px));max-height:calc(100% - 40px);display:flex;flex-direction:column;background:#fff;color:#0b1f5c;border-radius:20px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.45);animation:scxDn .3s cubic-bezier(.2,.9,.3,1.1) both}',
'@keyframes scxDn{from{opacity:0;transform:translateY(-20px) scale(.97)}to{opacity:1;transform:none}}',
'#scxB .if{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid #e6ecf7}',
'#scxB .if svg{width:20px;height:20px;flex-shrink:0;fill:none;stroke:#1b52e0;stroke-width:2.2;stroke-linecap:round}',
'#scxB input{flex:1;min-width:0;border:0;outline:0;font:600 18px Barlow;color:#0b1f5c;background:none}',
'#scxB .if button{border:0;background:#eef2fb;color:#0b1f5c;border-radius:10px;padding:7px 10px;font:700 12px Barlow;cursor:pointer}',
'#scxB .rs{overflow:auto;padding:6px 8px 12px}',
'#scxB h5{margin:12px 10px 4px;font:700 10px Barlow;letter-spacing:2px;text-transform:uppercase;color:#7a88a8}',
'#scxB a.r{display:flex;align-items:center;gap:12px;padding:10px;border-radius:12px;color:inherit;text-decoration:none;cursor:pointer}',
'#scxB a.r:hover,#scxB a.r.sel{background:#eef2fb}',
'#scxB a.r .ic{width:38px;height:38px;flex-shrink:0;border-radius:10px;background:#eef2fb;display:grid;place-items:center;font:800 15px "Barlow Condensed",sans-serif;color:#1b52e0;overflow:hidden}',
'#scxB a.r .ic img{width:30px;height:30px;object-fit:contain}',
'#scxB a.r>span:not(.ic){flex:1;min-width:0}#scxB a.r b{display:block;font:700 15px Barlow;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#scxB a.r small{display:block;font:500 12px Barlow;color:#6b7896}',
'#scxB a.r mark{background:#ffe9a8;color:inherit;border-radius:3px}',
'#scxB .vz{padding:26px 16px;text-align:center;font:500 14px Barlow;color:#6b7896}',
'#scxB .sug{display:flex;flex-wrap:wrap;gap:8px;padding:8px 10px}#scxB .sug button{border:1px solid #dbe3f4;background:#fff;color:#0b1f5c;border-radius:999px;padding:7px 12px;font:600 13px Barlow;cursor:pointer}',
'@media (prefers-reduced-motion:reduce){.scx-ov,.scx-ov *{animation-duration:.01s!important;transition-duration:.01s!important}}'
].join('\n');
document.head.appendChild(st);

function overlay(id) {
  var o = document.getElementById(id); if (o) o.remove();
  o = document.createElement('div'); o.id = id; o.className = 'scx-ov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
  document.body.appendChild(o);
  var ov = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
  o.fechar = function () { if (!o.isConnected) return; o.remove(); if (!document.querySelector('.scx-ov')) document.documentElement.style.overflow = ov === 'hidden' ? '' : ov; if (o.aoFechar) o.aoFechar(); };
  return o;
}
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') { var l = document.querySelectorAll('.scx-ov'); if (l.length) { l[l.length - 1].fechar(); e.preventDefault(); } }
});

/* =========================================================
   1. RETROSPECTIVA 2026 (stories)
   ========================================================= */
function slides(D) {
  var n = D.n, c = D.campeao, ce = D.eq[c] || {}, f = D.final, v = D.viradas, L = D.longo && D.longo.j, E = D.elast;
  var parc = function (j) { return (j.parciais || []).map(function (s) { return '<span>' + s.a + '–' + s.b + '</span>'; }).join(''); };
  var vs = function (j) { return '<div class="vs">' + escImg(j.casa) + '<span>' + esc(nm(j.casa)) + '<br><small style="font:600 12px Barlow;opacity:.7;text-transform:none">x ' + esc(nm(j.visitante)) + '</small></span><b>' + j.setsCasa + '–' + j.setsVisitante + '</b></div>'; };
  var S = [];
  S.push({ t: 5, h: '<div class="tr"></div><div class="k">Supercopa AFC · 6ª edição</div><div class="t">Retrospectiva<br><em>2026</em></div><p class="p">Dois dias, ' + n.jogos + ' jogos e uma campeã. Toque para avançar.</p>' });
  S.push({ h: '<div class="k">Quem veio jogar</div><div class="big">' + n.times + '</div><div class="t">equipes de <em>' + n.cidades + ' cidades</em> e ' + n.estados + ' estados</div><p class="p">' + n.atletas + ' atletas inscritos no maior campeonato de vôlei amador do Espírito Santo.</p>' });
  S.push({ h: '<div class="k">Em quadra</div><div class="gr"><div><b data-c="' + n.jogos + '">0</b><small>jogos</small></div><div><b data-c="' + n.sets + '">0</b><small>sets</small></div><div><b data-c="' + n.pts + '">0</b><small>pontos disputados</small></div><div><b data-c="' + n.tie + '">0</b><small>tie-breaks</small></div></div><p class="p">' + (n.alem ? n.alem + ' sets passaram do limite e foram decididos na vantagem de dois pontos.' : '') + '</p>' });
  if (v.length) S.push({ h: '<div class="k">Ninguém desistiu</div><div class="big">' + v.length + '</div><div class="t">viradas: <em>perdeu o 1º set e venceu o jogo</em></div>' + vs(v.filter(function (j) { return j.fase === 'semifinal'; })[0] || v.filter(function (j) { return j.fase !== 'grupos'; })[0] || v[0]) + '<p class="p">' + (v.some(function (j) { return j.fase === 'semifinal'; }) ? 'Uma delas valeu vaga na final, decidida no tie-break.' : 'Jogo é jogo até o último ponto.') + '</p>' });
  if (L) S.push({ h: '<div class="k">O jogo mais longo</div><div class="t">' + D.longo.tot + ' <em>pontos</em> em um só jogo</div>' + vs(L) + '<div class="pc">' + parc(L) + '</div>' });
  if (E) S.push({ h: '<div class="k">O set mais elástico</div><div class="big">' + Math.max(E.s.a, E.s.b) + '–' + Math.min(E.s.a, E.s.b) + '</div><div class="t">' + esc(nm(E.s.a > E.s.b ? E.j.casa : E.j.visitante)) + ' <em>sem dar chance</em></div><p class="p">Diferença de ' + E.dif + ' pontos contra ' + esc(nm(E.s.a > E.s.b ? E.j.visitante : E.j.casa)) + '.</p>' });
  if (c) S.push({ h: '<div class="k">A campanha da campeã</div><div class="t">' + esc(nm(c)) + ': <em>' + ce.v + ' vitórias' + (ce.d ? ', ' + ce.d + ' derrota' + (ce.d > 1 ? 's' : '') : ' em ' + ce.v + ' jogos') + '</em></div><div class="gr"><div><b>' + ce.sp + '–' + ce.sc + '</b><small>sets</small></div><div><b>' + (ce.pp - ce.pc > 0 ? '+' : '') + (ce.pp - ce.pc) + '</b><small>saldo de pontos</small></div></div>' + (ce.cidade ? '<p class="p">De ' + esc(ce.cidade.replace(' · ', ' (') + (ce.cidade.indexOf(' · ') > 0 ? ')' : '')) + ' para o topo da Supercopa.</p>' : '') });
  if (f) S.push({ h: '<div class="k">A grande final · 29/11</div>' + vs(f) + '<div class="pc">' + parc(f) + '</div><p class="p">' + esc(nm(f.vencedor)) + ' fechou em sets diretos.</p>' });
  S.push({ h: '<div class="k">A galera também jogou</div><div class="gr"><div><b>' + FIXO.galera[2] + '</b><small>votos para ' + esc(FIXO.galera[0]) + ' · Destaque da Galera</small></div><div><b>40/40</b><small>' + esc(FIXO.quiz[0]) + ' gabaritou o quiz</small></div></div><p class="p">' + esc(FIXO.galera[0]) + ' (' + esc(FIXO.galera[1]) + ') foi o mais votado pelo público.</p>' });
  S.push({ h: '<div class="k">Fora de quadra</div><div class="big" style="font-size:84px">' + FIXO.insta + '</div><div class="t">' + FIXO.instaTxt + '</div><div class="gr"><div><b>' + fmt(FIXO.yt) + '</b><small>visualizações das transmissões ao vivo</small></div><div><b>' + FIXO.nota + '</b><small>nota dos atletas · ' + FIXO.melhor + '% disseram “a melhor do ES”</small></div></div>' });
  S.push({ t: 9, fim: 1, h: '<div class="tr"></div><div class="k">Campeã Supercopa 2026</div>' + (c ? escImg(c, 'esc') : '') + '<div class="t">' + esc(nm(c || '')) + '</div><p class="p">Obrigado a cada atleta, torcedor e patrocinador. Nos vemos em 2027.</p><div class="bt"><button class="a" data-a="share" type="button">Compartilhar no story</button><button class="b" data-a="replay" type="button">Ver de novo</button></div>' });
  return S;
}
function contaNum(el) {
  el.querySelectorAll('[data-c]').forEach(function (b) {
    var to = +b.dataset.c, t0 = performance.now(), d = reduz ? 1 : 1300;
    (function f(t) { var k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 4); b.textContent = fmt(Math.round(to * e)); if (k < 1) requestAnimationFrame(f); })(t0);
  });
}
function confete(box) {
  if (reduz) return; var cores = ['#f4c542', '#fff', '#58a6ff', '#ff8a3d'];
  for (var i = 0; i < 46; i++) { var c = document.createElement('i'); c.className = 'cf'; c.style.left = Math.random() * 100 + '%'; c.style.background = cores[i % 4]; c.style.animationDuration = (2.4 + Math.random() * 2.4) + 's'; c.style.animationDelay = Math.random() * .8 + 's'; box.appendChild(c); }
}
function retro() {
  var o = overlay('scxR'); o.innerHTML = '<div class="rs"><div class="scx-ld">Montando a retrospectiva…</div></div><button class="scx-x" aria-label="Fechar" type="button">×</button>';
  o.querySelector('.scx-x').onclick = o.fechar;
  dados().then(function (D) {
    if (!o.isConnected) return;
    var S = slides(D), i = 0, tm = null, box = o.querySelector('.rs');
    box.innerHTML = '<div class="pg">' + S.map(function () { return '<i><b></b></i>'; }).join('') + '</div><div class="hd"><img src="novo/logo-branco.png" alt="">Retrospectiva 2026</div><div class="sl"></div><div class="zl"></div><div class="zr"></div><div class="ft">supercopaafc.com.br</div>';
    var sl = box.querySelector('.sl'), bars = box.querySelectorAll('.pg i');
    function vai(k) {
      if (k < 0) k = 0; if (k >= S.length) { return; }
      i = k; clearTimeout(tm); var s = S[i], dur = (s.t || 6) * 1000;
      bars.forEach(function (b, j) { b.className = j < i ? 'ok' : j === i ? 'on' : ''; b.style.setProperty('--t', dur + 'ms'); });
      var b = bars[i].querySelector('b'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
      sl.innerHTML = s.h; contaNum(sl); if (s.fim) confete(sl);
      box.querySelectorAll('.zl,.zr').forEach(function (z) { z.style.display = s.fim ? 'none' : ''; });
      if (s.fim) { box.querySelector('.zl').style.display = ''; box.querySelector('.zl').style.width = '18%'; } else box.querySelector('.zl').style.width = '';
      if (!s.fim) tm = setTimeout(function () { vai(i + 1); }, dur);
      vib(8);
    }
    var press = 0, pausado = false;
    function pausa(p) { pausado = p; o.classList.toggle('pausa', p); if (p) clearTimeout(tm); }
    box.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; press = Date.now(); setTimeout(function () { if (press && Date.now() - press >= 280) pausa(true); }, 300); });
    box.addEventListener('pointerup', function (e) {
      if (e.target.closest('button')) return; var longo = press && Date.now() - press >= 280; press = 0;
      if (pausado) { pausa(false); var s = S[i]; if (!s.fim) { var bb = bars[i].querySelector('b'), w = bb.getBoundingClientRect().width / bars[i].getBoundingClientRect().width; tm = setTimeout(function () { vai(i + 1); }, (s.t || 6) * 1000 * (1 - w)); } return; }
      if (longo) return;
      if (e.target.closest('.zl')) vai(i - 1); else if (e.target.closest('.zr')) vai(i + 1);
    });
    box.addEventListener('click', function (e) {
      var a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'replay') vai(0); else if (a.dataset.a === 'share') compartilhar(D, a);
    });
    o.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') vai(i + 1); if (e.key === 'ArrowLeft') vai(i - 1); });
    o.tabIndex = -1; o.focus();
    var sx = 0; box.addEventListener('touchstart', function (e) { sx = e.touches[0].clientY; }, { passive: true });
    box.addEventListener('touchend', function (e) { if (e.changedTouches[0].clientY - sx > 120) o.fechar(); }, { passive: true });
    o.aoFechar = function () { clearTimeout(tm); };
    vai(0);
  }).catch(function () { var l = o.querySelector('.scx-ld'); if (l) l.textContent = 'Sem conexão. Tente de novo.'; });
}
function carregaImg(src) { return new Promise(function (ok) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = src; }); }
function compartilhar(D, btn) {
  var txt = btn.textContent; btn.textContent = 'Gerando imagem…';
  var W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H; var x = cv.getContext('2d');
  Promise.all([carregaImg('novo/logo-branco.png'), carregaImg(escUrl(D.campeao)), document.fonts ? document.fonts.ready : 0]).then(function (im) {
    var g = x.createRadialGradient(W / 2, 0, 50, W / 2, 300, 1500); g.addColorStop(0, '#1b52e0'); g.addColorStop(.45, '#0b2a8f'); g.addColorStop(1, '#050f36'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.save(); x.translate(W / 2, 760); x.fillStyle = 'rgba(244,197,66,.08)'; for (var a = 0; a < 360; a += 22) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 1400, a * Math.PI / 180, (a + 8) * Math.PI / 180); x.closePath(); x.fill(); } x.restore();
    if (im[0]) { var lw = 380, lh = im[0].height * lw / im[0].width; x.drawImage(im[0], (W - lw) / 2, 130, lw, lh); }
    x.textAlign = 'center'; x.fillStyle = '#f4c542'; x.font = '700 38px Barlow, sans-serif'; x.fillText('R E T R O S P E C T I V A', W / 2, 470);
    x.fillStyle = '#fff'; x.font = '800 150px "Barlow Condensed", sans-serif'; x.fillText('2026', W / 2, 620);
    if (im[1]) x.drawImage(im[1], W / 2 - 150, 680, 300, 300);
    x.fillStyle = '#f4c542'; x.font = '700 34px Barlow, sans-serif'; x.fillText('CAMPEÃ', W / 2, 1040);
    x.fillStyle = '#fff'; x.font = '800 92px "Barlow Condensed", sans-serif'; x.fillText(nm(D.campeao || '').toUpperCase(), W / 2, 1130);
    var n = D.n, cel = [[n.times, 'equipes'], [n.jogos, 'jogos'], [fmt(n.pts), 'pontos'], [n.atletas, 'atletas'], [FIXO.insta, 'no Instagram'], [FIXO.nota, 'nota dos atletas']];
    cel.forEach(function (c, k) {
      var cx = 90 + (k % 3) * 310, cy = 1220 + Math.floor(k / 3) * 240;
      x.fillStyle = 'rgba(255,255,255,.08)'; if (x.roundRect) { x.beginPath(); x.roundRect(cx, cy, 280, 210, 28); x.fill(); } else x.fillRect(cx, cy, 280, 210);
      x.fillStyle = '#f4c542'; x.font = '800 84px "Barlow Condensed", sans-serif'; x.fillText(String(c[0]), cx + 140, cy + 115);
      x.fillStyle = 'rgba(255,255,255,.85)'; x.font = '600 30px Barlow, sans-serif'; x.fillText(c[1].toUpperCase(), cx + 140, cy + 168);
    });
    x.fillStyle = 'rgba(255,255,255,.7)'; x.font = '600 34px Barlow, sans-serif'; x.fillText('O maior campeonato de vôlei amador do ES', W / 2, 1765);
    x.fillStyle = '#fff'; x.font = '700 38px Barlow, sans-serif'; x.fillText('supercopaafc.com.br', W / 2, 1830);
    cv.toBlob(function (b) {
      btn.textContent = txt; if (!b) return;
      var f = new File([b], 'retrospectiva-supercopa-2026.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: 'Retrospectiva Supercopa 2026', text: 'Retrospectiva Supercopa AFC 2026 · supercopaafc.com.br' }).catch(function () {}); return; }
      var u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
    }, 'image/png');
  });
}

/* =========================================================
   2. ÁLBUM DE FIGURINHAS (cards holográficos)
   ========================================================= */
function curto(n) { var p = String(n || '').trim().split(/\s+/); return p.length > 2 ? p[0] + ' ' + p[p.length - 1] : p.join(' '); }
var RARO = { lendaria: 'Lendária', epica: 'Épica', rara: 'Rara', comum: 'Comum' };
function figura(e) {
  var at = e.atletas.filter(function (a) { return !a.tipo || /atleta/i.test(a.tipo); }).sort(function (a, b) { return (+a.numero || 99) - (+b.numero || 99); });
  return '<button type="button" class="scx-fg ' + e.raro + '" data-t="' + esc(e.nome) + '" aria-label="Figurinha ' + esc(nm(e.nome)) + '"><div class="xv">'
    + '<div class="xc xfr"><div class="xn">#' + (e.num < 10 ? '0' : '') + e.num + '<i>' + RARO[e.raro] + '</i></div><div class="xe">' + escImg(e.nome) + '</div><div class="xb">' + esc(nm(e.nome)) + '</div><div class="xs">' + esc(e.cidade) + '</div><div class="xf"><span>' + esc(e.fase) + '</span><span>' + e.v + 'V ' + e.d + 'D</span></div><div class="xho"></div><div class="xgl"></div></div>'
    + '<div class="xc xbk"><h4>' + esc(nm(e.nome)) + '</h4><dl><div><dt>Campanha</dt><dd>' + esc(e.fase) + '</dd></div><div><dt>Jogos</dt><dd>' + e.v + 'V · ' + e.d + 'D</dd></div><div><dt>Sets</dt><dd>' + e.sp + '–' + e.sc + '</dd></div><div><dt>Pontos</dt><dd>' + e.pp + '–' + e.pc + '</dd></div></dl>'
    + (at.length ? '<div style="font:700 10px Barlow;letter-spacing:1.4px;text-transform:uppercase;color:#f4c542;margin-top:2px">Elenco · ' + at.length + ' atletas</div><ul>' + at.map(function (a) { return '<li><b>' + esc(a.numero || '–') + '</b>' + esc(curto(a.nome)) + '</li>'; }).join('') + '</ul>' : '') + '</div>'
    + '</div></button>';
}
function inclina(card) {
  function set(px, py) {
    var rx = (py - .5) * -18, ry = (px - .5) * 22;
    card.style.transform = 'rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
    card.style.setProperty('--px', (px * 100) + '%'); card.style.setProperty('--py', (py * 100) + '%');
  }
  card.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch' && !card.closest('#scxF')) return; var r = card.getBoundingClientRect(); card.classList.add('ativa'); set((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
  card.addEventListener('pointerleave', function () { card.classList.remove('ativa'); card.style.transform = ''; });
  card.__set = set;
}
var giroOn = false, giroCard = null;
function giro(e) { if (!giroCard || !giroCard.isConnected || e.gamma == null) return; var px = Math.max(0, Math.min(1, .5 + e.gamma / 50)), py = Math.max(0, Math.min(1, .5 + (e.beta - 45) / 50)); giroCard.classList.add('ativa'); giroCard.__set(px, py); }
function ligaGiro() {
  if (giroOn) return; var add = function () { giroOn = true; addEventListener('deviceorientation', giro); };
  if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') DeviceOrientationEvent.requestPermission().then(function (p) { if (p === 'granted') add(); }).catch(function () {});
  else if (window.DeviceOrientationEvent) add();
}
function foco(D, nome, origem) {
  var e = D.eq[nome] || D.lista.filter(function (x) { return slug(x.nome) === slug(nome); })[0]; if (!e) return;
  var o = overlay('scxF'); o.innerHTML = figura(e) + '<button class="scx-x" aria-label="Fechar" type="button">×</button><div class="dica">' + (matchMedia('(pointer:fine)').matches ? 'Clique para virar · passe o mouse para ver o brilho' : 'Toque para virar · incline o celular para ver o brilho') + '</div>';
  var c = o.querySelector('.scx-fg'); inclina(c); giroCard = c; ligaGiro();
  if (origem && !reduz) { var r = origem.getBoundingClientRect(), r2 = c.getBoundingClientRect(); c.animate([{ transform: 'translate(' + (r.left + r.width / 2 - r2.left - r2.width / 2) + 'px,' + (r.top + r.height / 2 - r2.top - r2.height / 2) + 'px) scale(' + (r.width / r2.width) + ')' }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.9,.3,1.1)' }); }
  c.onclick = function () { c.classList.toggle('virada'); vib(10); };
  o.onclick = function (ev) { if (ev.target === o || ev.target.closest('.scx-x')) o.fechar(); };
}
function album(nome, origem) {
  var o = overlay('scxA'); o.innerHTML = '<div class="scx-ld">Abrindo o álbum…</div><button class="scx-x" aria-label="Fechar" type="button">×</button>';
  o.querySelector('.scx-x').onclick = o.fechar;
  dados().then(function (D) {
    if (!o.isConnected) return;
    o.innerHTML = '<button class="scx-x" aria-label="Fechar" type="button">×</button><div class="in"><div class="k">Supercopa 2026 · Vôlei</div><h2>Álbum de <em>figurinhas</em></h2><p class="sub">As ' + D.lista.length + ' equipes da edição. Passe o dedo ou o mouse para ver o brilho e toque para abrir e virar a figurinha.</p><div class="grid">' + D.lista.map(figura).join('') + '</div></div>';
    o.querySelector('.scx-x').onclick = o.fechar;
    o.querySelectorAll('.scx-fg').forEach(function (c, k) { inclina(c); if (!reduz) c.animate([{ opacity: 0, transform: 'translateY(30px) rotateY(-30deg)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: k * 50, easing: 'cubic-bezier(.2,.85,.25,1)', fill: 'backwards' }); c.onclick = function () { foco(D, c.dataset.t, c); }; });
    if (nome) foco(D, nome);
  }).catch(function () { var l = o.querySelector('.scx-ld'); if (l) l.textContent = 'Sem conexão. Tente de novo.'; });
}
function figurinha(nome, origem) { dados().then(function (D) { foco(D, nome, origem); }); }

/* =========================================================
   3. BUSCA RÁPIDA
   ========================================================= */
var tira = function (s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };
function realca(txt, q) { var t = String(txt), i = tira(t).indexOf(q); return i < 0 || !q ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length)); }
var FASE = { grupos: 'Fase de grupos', quartas: 'Quartas de final', semifinal: 'Semifinal', final: 'Final' };
function busca(ini) {
  var o = overlay('scxB');
  o.innerHTML = '<div class="bx"><div class="if"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input type="search" placeholder="Busque time, atleta, jogo…" aria-label="Buscar" autocomplete="off" enterkeyhint="search"><button type="button">Fechar</button></div><div class="rs"><div class="vz">Preparando a busca…</div></div></div>';
  var inp = o.querySelector('input'), rs = o.querySelector('.rs'), D = null, sel = 0, itens = [];
  o.querySelector('.if button').onclick = o.fechar; o.onclick = function (e) { if (e.target === o) o.fechar(); };
  setTimeout(function () { inp.focus(); }, 50);
  var pags = (CFG.paginas || []);
  function render() {
    var q = tira(inp.value.trim()); itens = [];
    if (!D) return;
    if (!q) {
      rs.innerHTML = '<h5>Sugestões</h5><div class="sug">' + ['Equipe UVI', 'Final', 'Afonso Cláudio', 'Retrospectiva', 'Figurinhas'].map(function (s) { return '<button type="button">' + s + '</button>'; }).join('') + '</div>';
      rs.querySelectorAll('.sug button').forEach(function (b) { b.onclick = function () { inp.value = b.textContent; render(); inp.focus(); }; }); return;
    }
    var G = [];
    var esp = [['Retrospectiva 2026', 'Os números da edição em stories', 'retro'], ['Álbum de figurinhas', 'As 12 equipes em cards holográficos', 'album']]
      .filter(function (p) { return tira(p[0] + ' ' + p[1] + ' stories figurinha card').indexOf(q) >= 0; })
      .map(function (p) { return { ic: '★', t: p[0], s: p[1], f: function () { o.fechar(); if (p[2] === 'retro') retro(); else album(); } }; });
    var tm = D.lista.filter(function (e) { return tira(e.nome + ' ' + nm(e.nome) + ' ' + e.cidade).indexOf(q) >= 0; }).slice(0, 6)
      .map(function (e) { return { im: e.nome, t: nm(e.nome), s: e.cidade + ' · ' + e.fase, f: function () { o.fechar(); figurinha(e.nome); } }; });
    var at = []; D.lista.forEach(function (e) { e.atletas.forEach(function (a) { if (tira(a.nome).indexOf(q) >= 0 || (q.length <= 2 && /^\d+$/.test(q) && String(a.numero) === q)) at.push({ ic: a.numero || '•', t: a.nome, s: (a.tipo && !/atleta/i.test(a.tipo) ? a.tipo + ' · ' : (a.numero ? 'Camisa ' + a.numero + ' · ' : '')) + nm(e.nome), f: function () { o.fechar(); figurinha(e.nome); } }); }); });
    at = at.slice(0, 8);
    var jg = D.todos.filter(function (j) { return tira([j.casa, j.visitante, nm(j.casa), nm(j.visitante), FASE[j.fase] || j.fase, j.id, j.quadra].join(' ')).indexOf(q) >= 0; }).slice(0, 6)
      .map(function (j) { return { ic: j.id, t: nm(j.casa) + ' ' + (j.setsCasa != null ? j.setsCasa + '–' + j.setsVisitante : 'x') + ' ' + nm(j.visitante), s: (FASE[j.fase] || j.fase) + (j.data ? ' · ' + j.data.split('-').reverse().slice(0, 2).join('/') + (j.hora ? ' ' + j.hora : '') : ''), f: function () { o.fechar(); if (CFG.onJogo) CFG.onJogo(j); } }; });
    var pg = pags.filter(function (p) { return tira(p[0] + ' ' + (p[1] || '')).indexOf(q) >= 0; }).slice(0, 5).map(function (p) { return { ic: '›', t: p[0], s: p[1] || '', f: function () { o.fechar(); p[2](); } }; });
    [['Destaques', esp], ['Times', tm], ['Atletas e comissão', at], ['Jogos', jg], ['Páginas', pg]].forEach(function (g) { if (g[1].length) G.push(g); });
    if (!G.length) { rs.innerHTML = '<div class="vz">Nada encontrado para “' + esc(inp.value) + '”.</div>'; return; }
    var h = ''; G.forEach(function (g) { h += '<h5>' + g[0] + '</h5>'; g[1].forEach(function (it) { var k = itens.push(it) - 1; h += '<a class="r" data-i="' + k + '"><span class="ic">' + (it.im ? escImg(it.im) : esc(it.ic)) + '</span><span><b>' + realca(it.t, q) + '</b><small>' + esc(it.s) + '</small></span></a>'; }); });
    rs.innerHTML = h; sel = 0; marca();
    rs.querySelectorAll('a.r').forEach(function (a) { a.onclick = function () { itens[+a.dataset.i].f(); }; });
  }
  function marca() { rs.querySelectorAll('a.r').forEach(function (a, k) { a.classList.toggle('sel', k === sel); if (k === sel) a.scrollIntoView({ block: 'nearest' }); }); }
  inp.addEventListener('input', render);
  inp.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { sel = Math.min(itens.length - 1, sel + 1); marca(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); marca(); e.preventDefault(); }
    else if (e.key === 'Enter' && itens[sel]) { itens[sel].f(); e.preventDefault(); }
  });
  dados().then(function (d) { D = d; if (ini) inp.value = ini; render(); }).catch(function () { rs.innerHTML = '<div class="vz">Sem conexão agora. Tente de novo.</div>'; });
}
document.addEventListener('keydown', function (e) {
  var t = e.target, editando = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !editando)) { if (!document.getElementById('scxB')) { e.preventDefault(); busca(); } }
});

window.SCX = { retro: retro, album: album, figurinha: figurinha, busca: busca, dados: dados };

/* links diretos ?v=retro | ?v=album | ?v=busca */
var v = new URLSearchParams(location.search).get('v');
if (v) (window.__spwFim || Promise.resolve()).then(function () { setTimeout(function () { if (v === 'retro') retro(); else if (v === 'album') album(); else if (v === 'busca') busca(); }, 400); });
})();
