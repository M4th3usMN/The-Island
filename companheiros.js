/* A Grande Ilha — companheiros que andam junto com um morador (ex.: o touro do Guilherme).
   Desenhados ao lado do dono, na mesma posição da rotina, só quando o dono está visível. */
(function () {
  'use strict';
  const G = window.GrandeIlha;
  if (!G || !G.hooks) return;
  function touro(c, x, y, lado, passo) {
    const P = (dx, dy, w, h, cor) => { c.fillStyle = cor; c.fillRect(Math.round(x + (lado < 0 ? -dx - w : dx)), Math.round(y + dy), w, h); };
    const p = passo ? 1 : 0;
    P(-6, -7, 11, 5, '#5a3a24'); P(-6, -7, 11, 1, '#7a5232');           // corpo
    P(5, -9, 4, 4, '#5a3a24'); P(8, -7, 2, 2, '#c89a7a');                  // cabeça e focinho
    P(5, -10, 1, 1, '#f1ead8'); P(8, -10, 1, 1, '#f1ead8');                // chifres
    P(7, -8, 1, 1, '#140c08');                                             // olho
    P(-5, -2, 2, 2 + p, '#3a2418'); P(-1, -2, 2, 3 - p, '#3a2418'); P(2, -2, 2, 2 + p, '#3a2418'); // patas
    P(-7, -7, 1, 4, '#3a2418');                                            // rabo
    P(-4, -9, 6, 2, '#4a4e58'); P(-3, -10, 4, 1, '#6a6e7a');               // oficina portátil nas costas
  }
  // passarinho que voa em volta do Jester (o flautista)
  function ave(c, x, y, lado, passo, sec) {
    const a = sec * 2.2, bx = Math.round(x + Math.cos(a) * 9), by = Math.round(y - 16 + Math.sin(a * 2) * 3);
    c.fillStyle = '#e8483a'; c.fillRect(bx, by, 2, 1); c.fillStyle = '#3a6ac8'; c.fillRect(bx - 1, by - (Math.floor(sec * 8) % 2), 1, 1); c.fillRect(bx + 2, by - (Math.floor(sec * 8) % 2), 1, 1);
  }
  // Mick, o gato GIGANTE do Felk: amarelo com manchas de fogo, listras nas orelhas e gola de pelos bege
  function mick(c, x, y, lado, passo, sec) {
    const P = (dx, dy, w, h, cor) => { c.fillStyle = cor; c.fillRect(Math.round(x + (lado < 0 ? -dx - w : dx)), Math.round(y + dy), w, h); };
    const p = passo ? 1 : 0, w = Math.round(Math.sin(sec * 3));
    P(-9, 0, 18, 2, 'rgba(0,0,0,0.3)');
    P(-11, -12 + w, 2, 7, '#e8a030'); P(-11, -13 + w, 2, 2, '#d8502a'); P(-11, -9 + w, 2, 1, '#d8502a'); P(-10, -6, 3, 2, '#e8a030'); // cauda
    P(-8, -4, 3, 4 - p, '#c9842a'); P(-3, -4, 3, 3 + p, '#c9842a'); P(1, -4, 3, 4 - p, '#c9842a'); P(4, -4, 3, 3 + p, '#c9842a'); // patas
    P(-8, -1 - p, 3, 1, '#8a5a30'); P(1, -1 - p, 3, 1, '#8a5a30');
    P(-9, -10, 15, 7, '#e8a030'); P(-8, -11, 13, 1, '#f4c050'); P(-9, -4, 15, 1, '#c9842a');       // corpo
    P(-6, -11, 2, 3, '#d8502a'); P(-5, -8, 1, 1, '#d8502a'); P(-2, -11, 2, 3, '#d8502a'); P(-1, -8, 1, 1, '#d8502a'); P(-8, -7, 2, 1, '#d8502a'); // fogo
    P(3, -10, 5, 6, '#ead8ae'); P(4, -5, 3, 2, '#d8c292');                                         // gola de pelos
    P(3, -16, 8, 7, '#e8a030'); P(3, -16, 8, 1, '#f4c050');                                        // cabeça
    P(3, -18, 2, 2, '#e8a030'); P(9, -18, 2, 2, '#e8a030'); P(4, -18, 1, 1, '#d8502a'); P(9, -18, 1, 1, '#d8502a'); // orelhas
    P(6, -16, 2, 2, '#d8502a'); P(5, -13, 1, 2, '#2a8a3a'); P(9, -13, 1, 2, '#2a8a3a');            // testa e olhos
    P(6, -11, 4, 2, '#f6ead0'); P(7, -11, 2, 1, '#c05a5a');                                        // focinho
  }
  // Hiro, o corvo negro da Morgana: voa em volta dela
  function corvo(c, x, y, lado, passo, sec) {
    const a = sec * 1.6, bx = Math.round(x + Math.cos(a) * 10), by = Math.round(y - 17 + Math.sin(a * 2) * 2), s = Math.sin(a) > 0 ? -1 : 1, asa = Math.floor(sec * 7) % 2;
    const P = (dx, dy, w, h, cor) => { c.fillStyle = cor; c.fillRect(s > 0 ? bx + dx : bx - dx - w, by + dy, w, h); };
    P(-2, 0, 4, 2, '#1a1622'); P(2, -1, 2, 2, '#1a1622'); P(4, 0, 1, 1, '#c9a14a'); P(3, -1, 1, 1, '#b58aff'); P(-4, 0, 2, 1, '#1a1622');
    if (asa) P(-2, -3, 3, 3, '#2e2740'); else P(-2, 1, 3, 2, '#2e2740');
  }
  const COMP = { guilherme: { dx: -11, dy: 2, draw: touro }, jester: { dx: 0, dy: 0, draw: ave }, felk: { dx: -15, dy: 1, draw: mick }, morgana: { dx: 0, dy: 0, draw: corvo } };
  G.hooks.push((objs, c, info) => {
    Object.keys(COMP).forEach(id => {
      const m = G.BY[id]; if (!m || (G.jogados && G.jogados.has(id))) return;
      const q = G.posAt(m, info.t); if (!q || q.hidden || q.sleeping) return;
      const q2 = G.posAt(m, info.t - 400) || q, lado = q.x < q2.x ? -1 : 1, k = COMP[id];
      const x = q.x + k.dx * lado, y = q.y + k.dy - (q.voando ? 16 : 0);
      objs.push({ y: y + (id === 'jester' || id === 'morgana' ? 20 : 0), f: () => k.draw(c, x, y, lado, q.walking && Math.floor(info.sec * 6) % 2, info.sec) });
    });
  });
})();
