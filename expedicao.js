/* A Grande Ilha — EXPEDIÇÕES (ilhas de tier, inspiradas no sistema de zonas e tiers de MMOs sandbox).
   No cais, o capitão Bordon leva o jogador (pago em TIC, cobrado no servidor) para uma ilha distante.
   Lá o jogador anda em tempo real, luta com monstros (eles atacam depois de um "preparo" que dá para
   esquivar), perde vida e coleta recursos que só existem nessas ilhas, cada um com o seu minijogo.
   Tudo o que for coletado vai numa bolsa: só entra na mochila quando o jogador volta pelo barco.
   Se a vida zerar: na T1 ele volta com tudo; na T2 perde metade da bolsa.
   Com os materiais novos, os moradores fabricam espadas, escudos, poções e a casa de pedra e carvalho. */
(function () {
  'use strict';
  const G = window.GrandeIlha, SP = window.IlhaSprites, K = window.IlhaComunidade, J = window.IlhaJogo, O = window.IlhaOficios;
  if (!G || !SP || !K || !J || !O) return;
  const S = J.S, esc = K.esc;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const nivel = xp => 1 + Math.floor(Math.sqrt(Math.max(0, xp) / 150));

  // ---------------------------------------------------------------- itens e receitas novos
  Object.assign(O.ITENS, {
    cobre: { n: 'Cobre', i: '🟠' }, pinho: { n: 'Pinho', i: '🌲' }, ferro: { n: 'Ferro', i: '⚙️' }, carvalho: { n: 'Carvalho', i: '🌳' },
    couro: { n: 'Couro', i: '🟫' }, seda: { n: 'Seda de aranha', i: '🕸️' },
    espada_cobre: { n: 'Espada de cobre', i: '⚔️' }, espada_ferro: { n: 'Espada de ferro', i: '🔪' },
    escudo_pinho: { n: 'Escudo de pinho', i: '🛡️' }, escudo_carvalho: { n: 'Escudo de carvalho', i: '🔰' }, pocao: { n: 'Poção de vida', i: '🍷' },
    estanho: { n: 'Estanho', i: '🔘' }, prata: { n: 'Prata', i: '🥈' }, cobalto: { n: 'Cobalto', i: '🔷' }, mogno: { n: 'Mogno', i: '🟥' }, ambar: { n: 'Âmbar', i: '🔶' },
    mithril: { n: 'Mithril', i: '💠' }, ebano: { n: 'Ébano', i: '⬛' }, rubi: { n: 'Rubi', i: '♦️' }, couro_grosso: { n: 'Couro grosso', i: '🥾' }, escama: { n: 'Escama de brasa', i: '🔥' },
    espada_bronze: { n: 'Espada de bronze', i: '🥉' }, espada_prata: { n: 'Espada de prata', i: '🗡️' }, espada_cobalto: { n: 'Espada de cobalto', i: '🔹' }, espada_ambar: { n: 'Lâmina de âmbar', i: '🟧' },
    espada_mithril: { n: 'Espada de mithril', i: '❄️' }, espada_rubi: { n: 'Lâmina de rubi', i: '🩸' }, escudo_cobalto: { n: 'Escudo de cobalto', i: '🟦' }, escudo_mithril: { n: 'Escudo de mithril', i: '💎' },
    pocao_forte: { n: 'Poção forte', i: '🧉' }
  });
  O.RECEITAS.push(
    { item: 'espada_cobre', quem: 'kasseki', onde: 'forja', verbo: 'FORJAR', pede: { cobre: 3, pinho: 1 }, xp: 30, fala: 'Cobre da Ilhota das Gaivotas? Me traz 3 e um pinho para o cabo que eu te faço uma espada.', jogo: { tipo: 'faixa', golpes: 3, vel: 1.6, larg: 0.22, txt: 'Bata no cobre 3 vezes quando o marcador passar na faixa' } },
    { item: 'espada_ferro', quem: 'kasseki', onde: 'forja', verbo: 'FORJAR', pede: { ferro: 3, carvalho: 1, couro: 1 }, xp: 50, fala: 'Ferro do Bosque Sombrio, carvalho para o cabo e couro para a empunhadura.', jogo: { tipo: 'faixa', golpes: 4, vel: 1.8, larg: 0.2, txt: 'Ferro é duro: 4 golpes certeiros na faixa' } },
    { item: 'escudo_pinho', quem: 'igor', onde: 'oficina', verbo: 'MONTAR', pede: { pinho: 4, cobre: 1 }, xp: 25, fala: '4 pinhos e um aro de cobre: escudo leve para as ilhas.', jogo: { tipo: 'faixa', golpes: 3, vel: 1.3, larg: 0.24, txt: 'Pregue as tábuas do escudo na faixa' } },
    { item: 'escudo_carvalho', quem: 'igor', onde: 'oficina', verbo: 'MONTAR', pede: { carvalho: 4, ferro: 2, couro: 1 }, xp: 45, fala: 'Carvalho com reforço de ferro aguenta mordida de lobo.', jogo: { tipo: 'faixa', golpes: 4, vel: 1.5, larg: 0.2, txt: 'Encaixe as placas de ferro na faixa' } },
    { item: 'pocao', quem: 'daniel', onde: 'laboratorio', verbo: 'PREPARAR', pede: { erva: 2, seda: 1 }, xp: 20, fala: 'A seda das aranhas do bosque segura a cura no corpo. 2 ervas e 1 seda.', jogo: { tipo: 'cores', golpes: 3, txt: 'Misture só quando o caldeirão ficar VERDE' } },
    { item: 'espada_bronze', quem: 'kasseki', onde: 'forja', verbo: 'FORJAR', pede: { cobre: 3, estanho: 2, couro: 1 }, xp: 40, fala: 'Estanho de ravina com cobre vira bronze. Esse corta de verdade.', jogo: { tipo: 'faixa', golpes: 3, vel: 1.7, larg: 0.22, txt: 'Misture os metais: 3 golpes na faixa' } },
    { item: 'espada_prata', quem: 'kasseki', onde: 'forja', verbo: 'FORJAR', pede: { prata: 3, ferro: 1, carvalho: 1, couro: 2 }, xp: 70, fala: 'Prata da ravina do bosque. Pesada, linda e perigosa.', jogo: { tipo: 'faixa', golpes: 4, vel: 1.8, larg: 0.2, txt: '4 golpes certeiros na prata' } },
    { item: 'espada_cobalto', quem: 'kasseki', onde: 'forja', verbo: 'FORJAR', pede: { cobalto: 4, mogno: 1, couro_grosso: 2 }, xp: 95, fala: 'Cobalto do Pântano das Brumas pede fogo alto e mão firme.', jogo: { tipo: 'faixa', golpes: 4, vel: 1.9, larg: 0.19, txt: 'O cobalto esfria rápido: 4 golpes' } },
    { item: 'espada_ambar', quem: 'kasseki', onde: 'forja', verbo: 'FORJAR', pede: { cobalto: 3, ambar: 2, mogno: 1, couro_grosso: 2 }, xp: 125, fala: 'O âmbar da ravina guarda a luz antiga. Vou prender essa luz na lâmina.', jogo: { tipo: 'faixa', golpes: 5, vel: 1.9, larg: 0.18, txt: 'Prenda a luz do âmbar: 5 golpes' } },
    { item: 'espada_mithril', quem: 'kasseki', onde: 'forja', verbo: 'FORJAR', pede: { mithril: 4, ebano: 1, escama: 2 }, xp: 160, fala: 'Sessenta anos de forja e só vi mithril duas vezes.', jogo: { tipo: 'faixa', golpes: 5, vel: 2, larg: 0.17, txt: 'Mithril não perdoa: 5 golpes' } },
    { item: 'espada_rubi', quem: 'kasseki', onde: 'forja', verbo: 'FORJAR', pede: { mithril: 3, rubi: 2, ebano: 1, escama: 3 }, xp: 220, fala: 'Rubi do fundo do Pico da Brasa. Será a minha obra-prima.', jogo: { tipo: 'faixa', golpes: 6, vel: 2, larg: 0.17, txt: 'A obra-prima: 6 golpes' } },
    { item: 'escudo_cobalto', quem: 'igor', onde: 'oficina', verbo: 'MONTAR', pede: { cobalto: 3, mogno: 4, couro_grosso: 1 }, xp: 85, fala: 'Mogno não racha, e o cobalto segura a pancada.', jogo: { tipo: 'faixa', golpes: 4, vel: 1.7, larg: 0.19, txt: 'Encaixe as placas de cobalto' } },
    { item: 'escudo_mithril', quem: 'igor', onde: 'oficina', verbo: 'MONTAR', pede: { mithril: 3, ebano: 4, escama: 2 }, xp: 150, fala: 'Ébano por dentro, mithril por fora. Dragão nenhum entorta.', jogo: { tipo: 'faixa', golpes: 5, vel: 1.8, larg: 0.18, txt: 'Encaixe o mithril no ébano' } },
    { item: 'pocao_forte', quem: 'daniel', onde: 'laboratorio', verbo: 'PREPARAR', pede: { erva: 3, seda: 2, ambar: 1 }, xp: 45, fala: 'Com âmbar a cura fica três vezes mais forte.', jogo: { tipo: 'cores', golpes: 4, txt: 'Misture só quando o caldeirão ficar VERDE' } }
  );
  const ARMAS = [['espada_rubi', 44], ['espada_mithril', 36], ['espada_ambar', 29], ['espada_cobalto', 24], ['espada_prata', 19], ['espada_ferro', 15], ['espada_bronze', 12], ['espada_cobre', 10], ['lamina_enc', 8], ['lamina', 6]];
  const ESCUDOS = [['escudo_mithril', 0.5], ['escudo_cobalto', 0.42], ['escudo_carvalho', 0.35], ['escudo_pinho', 0.2]];
  const COMIDAS = [['pocao_forte', 130], ['pocao', 70], ['remedio', 45], ['pao', 20]];

  // ---------------------------------------------------------------- as ilhas
  const ILHAS = {
    t1: { id: 't1', tier: 1, nome: 'Ilhota das Gaivotas', tic: 10, lv: 1, chao: ['#5f9a4a', '#6aa652', '#57904a'], areia: '#d8c48a', morte: 'nada',
      desc: 'Praias e capim baixo. Bom para começar.', recursos: ['cobre', 'pinho'], monstros: { caranguejo: 6, javali: 4 }, chefe: 'rei_caranguejo',
      ravina: { nome: 'Ravina das Gaivotas', rico: 'cobre', raro: 'estanho', monstros: { morcego: 10, javali: 4 }, pedra: ['#4a4038', '#3e362f', '#574b40'], brilho: '#ffb060', perde: 0.5 } },
    t2: { id: 't2', tier: 2, nome: 'Bosque Sombrio', tic: 20, lv: 3, chao: ['#2f5636', '#365f3c', '#2a4c30'], areia: '#a89a6a', morte: 'metade',
      desc: 'Mata fechada, lobos em bando e aranhas nas árvores.', recursos: ['ferro', 'carvalho'], monstros: { lobo: 6, aranha: 5 }, chefe: 'lobo_alfa',
      ravina: { nome: 'Ravina Sombria', rico: 'ferro', raro: 'prata', monstros: { esqueleto: 10, aranha: 5 }, pedra: ['#34383e', '#2a2e34', '#40454c'], brilho: '#9ac0ff', perde: 0.75 } },
    t3: { id: 't3', tier: 3, nome: 'Pântano das Brumas', tic: 35, lv: 6, chao: ['#46562e', '#536436', '#3a4828'], areia: '#6e6444', morte: 'metade',
      desc: 'Água parada, névoa e bichos que saem do lodo.', recursos: ['cobalto', 'mogno'], monstros: { sapo: 7, serpente: 5 }, chefe: 'serpe_brejo',
      ravina: { nome: 'Ravina do Lodo', rico: 'cobalto', raro: 'ambar', monstros: { fungo: 11, serpente: 5 }, pedra: ['#3a3e2a', '#303422', '#464b34'], brilho: '#9aff8a', perde: 0.75 } },
    t4: { id: 't4', tier: 4, nome: 'Pico da Brasa', tic: 60, lv: 10, chao: ['#4a3430', '#573e38', '#3c2a28'], areia: '#2e2626', morte: 'metade',
      desc: 'Um vulcão aceso. Só para quem já tem boa arma e bom escudo.', recursos: ['mithril', 'ebano'], monstros: { salamandra: 7, golem: 5 }, chefe: 'senhor_brasa',
      ravina: { nome: 'Garganta de Fogo', rico: 'mithril', raro: 'rubi', monstros: { espectro: 11, golem: 5 }, pedra: ['#3a2224', '#2e1a1c', '#482a2a'], brilho: '#ff6a3a', perde: 0.75 } }
  };
  const RECURSO = {
    cobre: { tipo: 'rocha', cor: '#c97a3a', jogo: { tipo: 'reacao', golpes: 2, janela: 850 }, verbo: 'MINERAR', xp: 4 },
    pinho: { tipo: 'pinheiro', cor: '#2f6a3a', jogo: { tipo: 'faixa', golpes: 3, vel: 1.3, larg: 0.26 }, verbo: 'CORTAR', xp: 4 },
    ferro: { tipo: 'rocha', cor: '#8aa0b8', jogo: { tipo: 'reacao', golpes: 3, janela: 650 }, verbo: 'MINERAR', xp: 7 },
    carvalho: { tipo: 'carvalho', cor: '#3f6a2a', jogo: { tipo: 'faixa', golpes: 3, vel: 1.6, larg: 0.2 }, verbo: 'CORTAR', xp: 7 },
    cobalto: { tipo: 'rocha', cor: '#3a6ae0', jogo: { tipo: 'reacao', golpes: 3, janela: 580 }, verbo: 'MINERAR', xp: 11 },
    mogno: { tipo: 'carvalho', cor: '#6a3a2e', jogo: { tipo: 'faixa', golpes: 4, vel: 1.7, larg: 0.19 }, verbo: 'CORTAR', xp: 11 },
    mithril: { tipo: 'rocha', cor: '#9af0ff', jogo: { tipo: 'reacao', golpes: 4, janela: 520 }, verbo: 'MINERAR', xp: 16 },
    ebano: { tipo: 'carvalho', cor: '#2a2230', jogo: { tipo: 'faixa', golpes: 4, vel: 1.9, larg: 0.18 }, verbo: 'CORTAR', xp: 16 },
    estanho: { tipo: 'rocha', cor: '#e6e6f0', jogo: { tipo: 'reacao', golpes: 2, janela: 750 }, verbo: 'MINERAR', xp: 8 },
    prata: { tipo: 'rocha', cor: '#cfe0f4', jogo: { tipo: 'reacao', golpes: 3, janela: 600 }, verbo: 'MINERAR', xp: 12 },
    ambar: { tipo: 'rocha', cor: '#ffa02a', jogo: { tipo: 'reacao', golpes: 4, janela: 540 }, verbo: 'MINERAR', xp: 18 },
    rubi: { tipo: 'rocha', cor: '#ff2a4a', jogo: { tipo: 'reacao', golpes: 5, janela: 480 }, verbo: 'MINERAR', xp: 26 }
  };
  const MONSTRO = {
    caranguejo: { nome: 'Caranguejo', hp: 18, dano: 4, vel: 14, aggro: 40, alcance: 10, cd: 1400, prep: 480, xp: 8, drop: ['cobre', 0.5, 1] },
    javali: { nome: 'Javali', hp: 30, dano: 7, vel: 22, aggro: 55, alcance: 11, cd: 1600, prep: 520, xp: 14, drop: ['couro', 0.6, 1] },
    lobo: { nome: 'Lobo', hp: 40, dano: 9, vel: 30, aggro: 70, alcance: 11, cd: 1150, prep: 400, xp: 20, drop: ['couro', 0.7, 2] },
    aranha: { nome: 'Aranha', hp: 32, dano: 8, vel: 24, aggro: 60, alcance: 12, cd: 1250, prep: 430, xp: 18, drop: ['seda', 0.7, 1] },
    sapo: { nome: 'Sapo do brejo', hp: 70, dano: 13, vel: 26, aggro: 60, alcance: 12, cd: 1300, prep: 460, xp: 30, drop: ['couro_grosso', 0.7, 1] },
    serpente: { nome: 'Serpente', hp: 85, dano: 15, vel: 30, aggro: 65, alcance: 12, cd: 1150, prep: 400, xp: 34, drop: ['couro_grosso', 0.6, 1] },
    salamandra: { nome: 'Salamandra', hp: 120, dano: 20, vel: 32, aggro: 70, alcance: 12, cd: 1150, prep: 400, xp: 46, drop: ['escama', 0.7, 1] },
    golem: { nome: 'Golem de lava', hp: 190, dano: 26, vel: 18, aggro: 60, alcance: 14, cd: 1700, prep: 620, xp: 60, drop: ['escama', 0.8, 1] },
    // monstros das ravinas
    morcego: { nome: 'Morcego', hp: 24, dano: 6, vel: 34, aggro: 50, alcance: 10, cd: 1300, prep: 420, xp: 12, drop: ['couro', 0.4, 1] },
    esqueleto: { nome: 'Esqueleto', hp: 55, dano: 11, vel: 24, aggro: 60, alcance: 12, cd: 1250, prep: 450, xp: 26, drop: ['ferro', 0.5, 1] },
    fungo: { nome: 'Fungo venenoso', hp: 95, dano: 16, vel: 20, aggro: 55, alcance: 13, cd: 1300, prep: 480, xp: 40, drop: ['seda', 0.5, 1] },
    espectro: { nome: 'Espectro', hp: 150, dano: 23, vel: 30, aggro: 65, alcance: 12, cd: 1150, prep: 420, xp: 58, drop: ['mithril', 0.4, 1] },
    // CHEFES: um por ilha, na toca do norte. Muita vida, golpe forte e, a cada 3 golpes, uma pancada em área.
    rei_caranguejo: { nome: 'Rei Caranguejo', chefe: true, hp: 450, dano: 16, vel: 16, aggro: 70, alcance: 16, cd: 1500, prep: 650, xp: 160, area: 30,
      saque: { cobre: 6, couro: 2, pinho: 3 } },
    lobo_alfa: { nome: 'Lobo Alfa Sombrio', chefe: true, hp: 800, dano: 24, vel: 30, aggro: 85, alcance: 16, cd: 1250, prep: 560, xp: 320, area: 34,
      saque: { ferro: 6, couro: 4, seda: 3, carvalho: 3 } },
    serpe_brejo: { nome: 'Serpe do Brejo', base: 'serpente', chefe: true, hp: 1400, dano: 32, vel: 28, aggro: 85, alcance: 17, cd: 1250, prep: 560, xp: 560, area: 36,
      saque: { cobalto: 6, couro_grosso: 5, mogno: 3, ambar: 1 } },
    senhor_brasa: { nome: 'Senhor da Brasa', base: 'golem', chefe: true, hp: 2400, dano: 42, vel: 22, aggro: 85, alcance: 18, cd: 1400, prep: 620, xp: 900, area: 40,
      saque: { mithril: 6, escama: 5, ebano: 3, rubi: 1 } }
  };
  const TOCA = { x: 160, y: 58 };
  const DURACAO = 10 * 60e3, BOLSA_MAX = 30, W = 320, H = 320, DOCA = { x: 160, y: 292 };

  // ---------------------------------------------------------------- vida
  const attr = () => (S.perfil && S.perfil.attr) || {};
  const hpMax = () => 100 + Math.min(10, attr().for | 0) * 5;
  function vida() {
    const p = S.perfil; if (!p) return 0;
    if (typeof p.hp !== 'number') { p.hp = hpMax(); p.hpT = Date.now(); }
    if (!X) { // na ilha principal a vida volta devagar: 1 ponto a cada 20 s
      const n = Math.floor((Date.now() - (p.hpT || Date.now())) / 20e3);
      if (n > 0) { p.hp = Math.min(hpMax(), p.hp + n); p.hpT = (p.hpT || Date.now()) + n * 20e3; }
      if (p.hp >= hpMax()) p.hpT = Date.now();
    }
    return p.hp = clamp(p.hp, 0, hpMax());
  }
  const inv = () => { const p = S.perfil; if (!p.inv) p.inv = {}; return p.inv; };
  const arma = () => { const v = inv(); const a = ARMAS.find(([k]) => v[k] > 0 && (!J.usavel || J.usavel(k))); return a ? { id: a[0], dano: Math.round(a[1] * (1 + (J.mNv ? J.mNv('espada') : 0) * 0.01)) } : { id: null, dano: 3 }; };
  const escudo = () => { const v = inv(); const a = ESCUDOS.find(([k]) => v[k] > 0 && (!J.usavel || J.usavel(k))); return a ? { id: a[0], def: Math.min(0.62, a[1] + (J.mNv ? J.mNv('escudo') : 0) * 0.005) } : { id: null, def: 0 }; };
  function comer() {
    const v = inv(), c = COMIDAS.find(([k]) => v[k] > 0); if (!c) return false;
    if (vida() >= hpMax()) return false;
    v[c[0]]--; J.moch('comer', { item: c[0] }); S.perfil.hp = Math.min(hpMax(), S.perfil.hp + c[1]); J.salvar();
    if (X) numero(X.eu.x, X.eu.y - 18, '+' + c[1], '#4ac07a');
    return c;
  }

  // ---------------------------------------------------------------- mapa da ilha (gerado pela semente do tier)
  function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function geraIlha(def) {
    const r = rng(def.tier * 7919 + 13), ondas = Array.from({ length: 5 }, () => [r() * 6, 0.05 + r() * 0.08]);
    const raio = a => 128 + ondas.reduce((s, [f, k], i) => s + Math.sin(a * (i + 2) + f) * 128 * k / (i + 1), 0);
    const terra = (x, y) => { const dx = x - 160, dy = y - 156; return Math.hypot(dx, dy) < raio(Math.atan2(dy, dx)) || (Math.abs(x - DOCA.x) < 4 && y > 270 && y < 300); };
    const borda = (x, y) => { const dx = x - 160, dy = y - 156; return Math.hypot(dx, dy) > raio(Math.atan2(dy, dx)) - 9; };
    // chão desenhado uma vez só
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
    c.fillStyle = '#1d3d5c'; c.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!terra(x, y)) { if (r() < 0.01) { c.fillStyle = '#2a5276'; c.fillRect(x, y, 2, 1); } continue; }
      const n = (Math.sin(x * 0.11) + Math.cos(y * 0.13) + Math.sin((x + y) * 0.05)) / 3;
      c.fillStyle = borda(x, y) ? def.areia : def.chao[n > 0.25 ? 1 : n < -0.25 ? 2 : 0]; c.fillRect(x, y, 1, 1);
    }
    c.fillStyle = '#6a4a2a'; c.fillRect(DOCA.x - 3, 270, 7, 30); c.fillStyle = '#8a643a'; for (let y = 271; y < 300; y += 3) c.fillRect(DOCA.x - 3, y, 7, 1);
    // nós de recurso e enfeites, longe da doca
    const livre = (x, y, l, d) => terra(x, y) && !borda(x, y) && Math.hypot(x - DOCA.x, y - 262) > 30 && l.every(o => Math.hypot(o.x - x, o.y - y) > d);
    const nos = [], enfeites = [];
    def.recursos.forEach(k => { let n = 0, t = 0; while (n < 9 && t++ < 900) { const x = 20 + r() * 280, y = 20 + r() * 260; if (livre(x, y, nos, 22)) { nos.push({ k, x, y, usos: 3, volta: 0 }); n++; } } });
    for (let t = 0; t < 600 && enfeites.length < 60; t++) { const x = 10 + r() * 300, y = 10 + r() * 280; if (livre(x, y, nos.concat(enfeites), 10)) enfeites.push({ x, y, k: r() < 0.6 ? 'mato' : 'pedrinha', v: r() }); }
    // boca da ravina: longe do cais, da toca do chefe e dos recursos
    let boca = null;
    if (def.ravina) for (const folga of [34, 26, 18, 8, 0]) {
      for (let t = 0; t < 500 && !boca; t++) { const x = 40 + r() * 240, y = 60 + r() * 170; if (livre(x, y, nos, folga) && Math.hypot(x - TOCA.x, y - TOCA.y) > 75 && !borda(x - 16, y) && !borda(x + 16, y) && terra(x - 16, y) && terra(x + 16, y)) boca = { x: Math.round(x), y: Math.round(y) }; }
      if (boca) break;
    }
    return { def, chao: cv, terra, borda, nos, enfeites: boca ? enfeites.filter(f => Math.hypot(f.x - boca.x, f.y - boca.y) > 18) : enfeites, r, boca };
  }
  // interior da ravina: salas ligadas por passagens, do fundo da corda (embaixo) até os veios (em cima). Mesmo formato sempre para cada tier.
  const SAIDA = { x: 160, y: 286 };
  function geraRavina(def) {
    const R = def.ravina, r = rng(def.tier * 104729 + 71);
    const salas = [{ x: 160, y: 276, r: 24 }, { x: 160 + (r() - 0.5) * 50, y: 218, r: 32 }, { x: 78 + r() * 16, y: 190, r: 30 }, { x: 226 + r() * 18, y: 178, r: 32 },
      { x: 152 + r() * 18, y: 138, r: 34 }, { x: 70 + r() * 16, y: 104, r: 31 }, { x: 238 + r() * 16, y: 92, r: 32 }, { x: 150 + r() * 20, y: 58, r: 36 }];
    const liga = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [4, 5], [4, 6], [5, 7], [6, 7]], G1 = new Uint8Array(W * H);
    const on = Array.from({ length: 8 }, () => r() * 6.28);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let d = 1e9;
      salas.forEach((s, i) => { const a = Math.atan2(y - s.y, x - s.x); d = Math.min(d, Math.hypot(x - s.x, y - s.y) - s.r * (1 + 0.1 * Math.sin(a * 3 + on[i]) + 0.06 * Math.sin(a * 7 + on[i] * 2))); });
      liga.forEach(([i, j]) => { const A = salas[i], C = salas[j], vx = C.x - A.x, vy = C.y - A.y, k = clamp(((x - A.x) * vx + (y - A.y) * vy) / (vx * vx + vy * vy), 0, 1); d = Math.min(d, Math.hypot(x - A.x - vx * k, y - A.y - vy * k) - 11 - Math.sin((x + y) * 0.2 + i)); });
      if (d < 0 && x > 6 && x < W - 6 && y > 14 && y < H - 8) G1[y * W + x] = 1;
    }
    const terra = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < W && y < H && G1[y * W + x] === 1; };
    const borda = (x, y) => !terra(x, y) || !terra(x - 6, y) || !terra(x + 6, y) || !terra(x, y - 6) || !terra(x, y + 6);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.fillStyle = '#07060c'; c.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = r();
      if (terra(x, y)) { const n = (Math.sin(x * 0.13) + Math.cos(y * 0.15) + Math.sin((x - y) * 0.07)) / 3; c.fillStyle = v < 0.02 ? '#15121a' : R.pedra[n > 0.25 ? 2 : n < -0.25 ? 1 : 0]; c.fillRect(x, y, 1, 1); if (!terra(x, y - 2)) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x, y, 1, 1); } }
      else for (let k = 1; k <= 12; k++) if (terra(x, y + k)) { c.fillStyle = k > 10 ? R.pedra[2] : v < 0.12 ? '#120e16' : k > 6 ? '#2a2226' : '#1c171d'; c.fillRect(x, y, 1, 1); break; }
    }
    const nos = [], enfeites = [], livre = (x, y, l, d) => terra(x, y) && !borda(x, y) && l.every(o => Math.hypot(o.x - x, o.y - y) > d);
    const poe = (k, rico, quais, total) => { let n = 0; for (let t = 0; t < 3000 && n < total; t++) { const s = salas[quais[Math.floor(r() * quais.length)]], a = r() * 6.28, q = Math.sqrt(r()) * s.r, x = s.x + Math.cos(a) * q, y = s.y + Math.sin(a) * q; if (livre(x, y, nos, 17)) { nos.push({ k, x, y, usos: 3, volta: 0, rico }); n++; } } };
    poe(R.raro, 1, [5, 6, 7], 6); poe(R.rico, 2, [2, 3, 4, 5, 6, 7], 8);
    for (let t = 0; t < 900 && enfeites.length < 26; t++) { const x = 10 + r() * 300, y = 16 + r() * 290; if (livre(x, y, nos.concat(enfeites), 13) && Math.hypot(x - SAIDA.x, y - SAIDA.y) > 22) enfeites.push({ x, y, k: r() < 0.5 ? 'cristal' : 'pedrinha', v: r() }); }
    return { def, ravina: R, chao: cv, terra, borda, nos, enfeites, r, boca: null };
  }

  // ---------------------------------------------------------------- estado da expedição
  let X = null; // null = na ilha principal
  const ov = document.createElement('div'); ov.id = 'expedicao'; ov.hidden = true; ov.className = 'px';
  ov.innerHTML = `<canvas></canvas>
    <div class="ex-hud"><b class="ex-nome"></b><span class="ex-tempo"></span><div class="ex-vida"><s></s><em></em></div><span class="ex-bolsa"></span></div>
    <div class="ex-aviso" hidden></div>
    <div class="ex-bts"><button type="button" class="ex-b ex-comer"><i>🍞</i><span>COMER</span></button><button type="button" class="ex-b ex-coletar" hidden><i>⛏️</i><span>COLETAR</span></button><button type="button" class="ex-b ex-ravina" hidden><i>🕳️</i><span>ENTRAR</span></button><button type="button" class="ex-b ex-voltar" hidden><i>⛵</i><span>VOLTAR</span></button><button type="button" class="ex-b ex-atacar"><i>⚔️</i><span>ATACAR</span></button></div>
    <div class="ex-dica">Mexa: setas/WASD ou arraste o dedo · Atacar: Espaço · Coletar: E · Ravina: F · Comer: Q</div>`;
  document.body.appendChild(ov);
  const cv = ov.querySelector('canvas'), ctx = cv.getContext('2d');
  const css = document.createElement('style');
  css.textContent = `#expedicao{position:fixed;inset:0;z-index:60;background:#0b1626;touch-action:none;user-select:none;-webkit-user-select:none}
  #expedicao canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
  .ex-hud{position:absolute;left:10px;right:10px;top:10px;display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;background:rgba(17,26,34,.88);border:3px solid #2c3b38;padding:8px 10px;color:#f1ead8;font-size:12px}
  .ex-nome{font-family:Silkscreen,monospace;color:#ffd046;font-size:13px}.ex-tempo{font-family:Silkscreen,monospace;color:#a9b3a6}
  .ex-vida{position:relative;flex:1;min-width:120px;height:14px;background:#3a1010;border:2px solid #000}.ex-vida s{position:absolute;inset:0;right:auto;background:#c8433a;text-decoration:none}
  .ex-vida em{position:absolute;inset:0;text-align:center;font:9px/10px Silkscreen,monospace;color:#fff;font-style:normal}.ex-bolsa{color:#d3a55a}
  .ex-aviso{position:absolute;left:50%;top:76px;transform:translateX(-50%);background:#111a22;border:3px solid #ffd046;color:#f1ead8;padding:8px 12px;font-size:13px;max-width:86vw;text-align:center}
  .ex-bts{position:absolute;right:10px;bottom:14px;display:flex;flex-direction:column;gap:8px;align-items:flex-end}
  .ex-b{display:flex;align-items:center;gap:6px;background:#111a22;border:3px solid #2c3b38;color:#f1ead8;font:11px Silkscreen,monospace;padding:10px 12px;min-width:110px}
  .ex-b i{font-style:normal;font-size:18px}.ex-atacar{border-color:#c8433a;padding:16px 14px;font-size:13px}.ex-b.pulsa{border-color:#ffd046}
  .ex-dica{position:absolute;left:10px;bottom:10px;max-width:46vw;color:#a9b3a6;font-size:11px;background:rgba(11,22,38,.7);padding:4px 6px}
  @media (max-width:700px){.ex-dica{display:none}}`;
  document.head.appendChild(css);
  const $ = s => ov.querySelector(s);

  function embarca(def) {
    const mapa = geraIlha(def), r = mapa.r;
    const monstros = [];
    Object.entries(def.monstros).forEach(([k, n]) => { for (let i = 0; i < n; i++) monstros.push(novoMonstro(mapa, k)); });
    if (def.chefe) monstros.push(novoChefe(mapa, def.chefe));
    X = { def, mapa, monstros, t0: Date.now(), fim: Date.now() + DURACAO, bolsa: {}, eu: { x: DOCA.x, y: 262, side: 1, dir: 'up', atk: 0, inv: 0, anda: false },
      nums: [], jogo: null, abates: 0, avisou: false, golpes: [] };
    S.eu.emote = { txt: '⛵ Expedição!', ate: Date.now() + 4000 };
    ov.hidden = false; resize(); aviso(`${def.nome} · Tier ${def.tier}. O Bordon espera no cais por 10 minutos. ${def.morte === 'nada' ? 'Aqui, se cair, você volta com tudo.' : 'Cuidado: se cair, perde metade da bolsa.'}`, 6000);
    numeraNos(mapa); J.salvar(); requestAnimationFrame(loop);
  }
  // cada veio tem um número por recurso: é assim que o servidor sabe quais já foram usados
  function numeraNos(mapa) { const q = {}; mapa.nos.forEach(n => { n.i = q[n.k] = (q[n.k] === undefined ? -1 : q[n.k]) + 1; }); }
  // entrar e sair da ravina: guarda a ilha como estava e troca o mapa. O barco continua contando o tempo.
  const pertoBoca = () => X && (X.mapa.ravina ? Math.hypot(X.eu.x - SAIDA.x, X.eu.y - SAIDA.y) < 15 : X.mapa.boca && Math.hypot(X.eu.x - X.mapa.boca.x, X.eu.y - X.mapa.boca.y) < 20);
  function usaBoca() {
    if (!pertoBoca()) return; X.jogo = null; X.nums = []; J.moch('exp_ravina', { dentro: !X.mapa.ravina });
    if (X.mapa.ravina) { X.dentro = { mapa: X.mapa, monstros: X.monstros }; X.mapa = X.fora.mapa; X.monstros = X.fora.monstros; X.eu.x = X.fora.x; X.eu.y = X.fora.y; X.eu.inv = Date.now() + 1500; aviso('De volta à ilha. O barco está no cais, ao sul.', 3000); return; }
    const R = X.def.ravina; X.fora = { mapa: X.mapa, monstros: X.monstros, x: X.eu.x, y: X.eu.y };
    if (X.dentro) { X.mapa = X.dentro.mapa; X.monstros = X.dentro.monstros; }
    else { X.mapa = geraRavina(X.def); numeraNos(X.mapa); X.monstros = []; Object.entries(R.monstros).forEach(([k, n]) => { for (let i = 0; i < n; i++) X.monstros.push(novoMonstro(X.mapa, k)); }); }
    X.eu.x = SAIDA.x; X.eu.y = SAIDA.y - 8; X.eu.inv = Date.now() + 1500;
    aviso(`${R.nome}: veios ricos e ${O.ITENS[R.raro].n} no fundo. Se cair aqui, perde ${R.perde * 100}% da bolsa.`, 6000);
  }
  function novoMonstro(mapa, k) {
    const r = mapa.r; let x, y, t = 0;
    do { x = 20 + r() * 280; y = 20 + r() * 250; t++; } while ((!mapa.terra(x, y) || mapa.borda(x, y) || Math.hypot(x - DOCA.x, y - 262) < 70 || (X && dist({ x, y }, X.eu) < 80)) && t < 400);
    const d = MONSTRO[k]; return { k, d, x, y, sx: x, sy: y, hp: d.hp, est: 'vaga', alvo: null, prox: 0, prepAte: 0, cdAte: 0, flash: 0, side: 1, morto: 0 };
  }
  function novoChefe(mapa, k) {
    let x = TOCA.x, y = TOCA.y; for (let t = 0; t < 200 && !(mapa.terra(x, y) && !mapa.borda(x, y)); t++) y += 2;
    const d = MONSTRO[k]; return { k, d, x, y, sx: x, sy: y, hp: d.hp, est: 'vaga', alvo: null, prox: 0, prepAte: 0, cdAte: 0, flash: 0, side: 1, morto: 0, golpes: 0, chefe: true };
  }
  function volta(motivo) {
    if (!X) return;
    // a perda e a bolsa são contadas no servidor; aqui só se fecha a tela e se mostra o resultado
    const p = S.perfil; p.exp = p.exp || { viagens: 0, abates: 0 }; p.exp.viagens++; p.exp.abates += X.abates;
    if (motivo === 'caiu') { p.hp = Math.round(hpMax() * 0.25); p.hpT = Date.now(); } else p.hpT = Date.now();
    X = null; ov.hidden = true; J.salvar();
    J.moch('exp_volta', { motivo }, r => {
      if (r.erro || !r.viagem) { J.anuncia({ titulo: 'EXPEDIÇÃO', texto: r.erro || 'A viagem terminou.', dur: 5000 }); return; }
      contaViagem(r.viagem);
    });
  }
  function contaViagem(v) {
    const lista = o => Object.entries(o || {}).filter(([, n]) => n > 0).map(([k, n]) => `${n} ${O.ITENS[k].i}`).join(' ');
    const trouxe = lista(v.trouxe) || 'nada', perda = lista(v.perdeu), perdeu = perda ? ' Perdeu: ' + perda + '.' : '';
    J.anuncia({ titulo: v.motivo === 'caiu' ? 'VOCÊ CAIU!' : 'DE VOLTA À ILHA', texto: v.motivo === 'caiu'
      ? `O Bordon te puxou para o barco. Trouxe: ${trouxe}.${perdeu} Coma algo para recuperar a vida.`
      : v.motivo === 'sumiu' ? `A conexão caiu no meio da viagem e o Bordon te trouxe de volta. Trouxe: ${trouxe}.${perdeu}`
      : `${v.motivo === 'tempo' ? 'O tempo acabou e o Bordon zarpou. ' : ''}Trouxe para a mochila: ${trouxe}.`, dur: 9000 });
  }
  J.aoViagem = contaViagem;

  // ---------------------------------------------------------------- controles
  const teclas = new Set(); let stick = null;
  window.addEventListener('keydown', e => {
    if (!X || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.repeat) return;
    if (e.code === 'Space' || e.code === 'KeyJ') { if (X.jogo) apertaJogo(); else ataca(); return; }
    if (e.code === 'KeyE') { if (X.jogo) apertaJogo(); else if (noPerto()) coleta(); else usaBoca(); return; }
    if (e.code === 'KeyF') { usaBoca(); return; }
    if (e.code === 'KeyQ') { comer(); return; }
    if (e.code === 'KeyR' && pertoDoca()) { volta('barco'); return; }
    teclas.add(e.code);
  }, true);
  window.addEventListener('keyup', e => { if (X) { teclas.delete(e.code); e.stopImmediatePropagation(); } }, true);
  cv.addEventListener('pointerdown', e => { if (!X) return; cv.setPointerCapture(e.pointerId); stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY }; });
  cv.addEventListener('pointermove', e => { if (stick && e.pointerId === stick.id) { stick.x = e.clientX; stick.y = e.clientY; } });
  const solta = e => { if (stick && e.pointerId === stick.id) stick = null; };
  cv.addEventListener('pointerup', solta); cv.addEventListener('pointercancel', solta);
  $('.ex-atacar').onclick = () => { if (X && X.jogo) apertaJogo(); else ataca(); };
  $('.ex-coletar').onclick = () => { if (X && X.jogo) apertaJogo(); else coleta(); };
  $('.ex-comer').onclick = () => { if (!comer()) aviso(vida() >= hpMax() ? 'Sua vida já está cheia.' : 'Sem comida! Traga pão, remédio ou poção na mochila.', 2500); };
  $('.ex-ravina').onclick = () => { if (X) usaBoca(); };
  $('.ex-voltar').onclick = () => volta('barco');
  function direcao() {
    let dx = 0, dy = 0;
    if (teclas.has('ArrowLeft') || teclas.has('KeyA')) dx--; if (teclas.has('ArrowRight') || teclas.has('KeyD')) dx++;
    if (teclas.has('ArrowUp') || teclas.has('KeyW')) dy--; if (teclas.has('ArrowDown') || teclas.has('KeyS')) dy++;
    if (stick) { const sx = stick.x - stick.x0, sy = stick.y - stick.y0, m = Math.hypot(sx, sy); if (m > 8) { dx = sx / Math.max(m, 40); dy = sy / Math.max(m, 40); } }
    const m = Math.hypot(dx, dy); return m > 1 ? [dx / m, dy / m] : [dx, dy];
  }
  const pertoDoca = () => X && !X.mapa.ravina && Math.hypot(X.eu.x - DOCA.x, X.eu.y - 272) < 18;
  const noPerto = () => X && X.mapa.nos.find(n => n.usos > 0 && dist(n, X.eu) < 15);
  const andavel = (x, y) => X.mapa.terra(x, y) && !X.mapa.nos.some(n => n.usos > 0 && Math.hypot(n.x - x, n.y - 2 - y) < 6);

  // empurra um monstro sem nunca deixá-lo sair da terra (antes dava para jogar o chefe no mar e ele travava)
  const empurra = (m, dx, dy) => { if (X.mapa.terra(m.x + dx, m.y + dy)) { m.x += dx; m.y += dy; } else if (X.mapa.terra(m.x + dx, m.y)) m.x += dx; else if (X.mapa.terra(m.x, m.y + dy)) m.y += dy; };
  // ---------------------------------------------------------------- combate
  function ataca() {
    const e = X.eu, agora = Date.now(); if (agora < e.atk) return;
    e.atk = agora + 450; e.golpe = agora;
    const a = arma(), dano = a.dano + Math.min(10, attr().for | 0), fx = e.side;
    let acertou = 0;
    X.monstros.forEach(m => {
      if (m.morto) return;
      const dx = m.x - e.x, dy = m.y - e.y, d = Math.hypot(dx, dy);
      if (d < 9 || (d < 20 && dx * fx > -4)) {
        const crit = Math.random() < 0.1, v = Math.round(dano * (crit ? 1.5 : 1) * (0.85 + Math.random() * 0.3));
        m.hp -= v; m.flash = agora; m.est = 'caca'; acertou++;
        const k = 7 / Math.max(1, d); empurra(m, dx * k, dy * k);
        numero(m.x, m.y - 14, (crit ? '!' : '') + v, crit ? '#ffd046' : '#fff');
        if (m.hp <= 0) mata(m);
      }
    });
    bip(acertou ? 300 : 200, 0.05);
  }
  function mata(m) {
    m.morto = Date.now(); X.abates++; J.ganhaXp(m.d.xp);
    J.moch('exp_mata', { k: m.k }, recebeBolsa);
    if (m.d.saque) { aviso(`Você derrotou o ${m.d.nome}! O saque foi para a bolsa. Ele volta em 10 minutos.`, 6000); const p = S.perfil; p.chefes = p.chefes || {}; p.chefes[m.k] = (p.chefes[m.k] || 0) + 1; J.salvar(); }
    numero(m.x, m.y - 22, '+' + m.d.xp + ' XP', '#bea0ff');
  }
  // o servidor sorteia o que caiu e devolve a bolsa certa
  function recebeBolsa(r) {
    if (!X) return;
    if (r.bolsa) X.bolsa = r.bolsa;
    if (r.erro && r.acabou) { X = null; ov.hidden = true; J.anuncia({ titulo: 'EXPEDIÇÃO', texto: r.erro, dur: 5000 }); return; }
    if (r.erro) { if (/bolsa/.test(r.erro)) aviso('A bolsa está cheia (30). Volte ao barco para guardar na mochila.', 3500); else if (/respondeu|Precisa/.test(r.erro)) aviso(r.erro, 2500); return; }
    Object.entries(r.ganhou || {}).forEach(([k, n], i) => numero(X.eu.x, X.eu.y - 26 - i * 8, `+${n} ${O.ITENS[k].i}`, '#d3a55a'));
  }
  function apanha(m, mult) {
    const e = X.eu, agora = Date.now(); if (agora < e.inv) return;
    const v = Math.max(1, Math.round(m.d.dano * (mult || 1) * (1 - escudo().def) * (0.85 + Math.random() * 0.3)));
    S.perfil.hp = vida() - v; e.inv = agora + 350; e.flash = agora;
    numero(e.x, e.y - 20, '-' + v, '#ff4a3a'); bip(120, 0.12);
    if (X.jogo) { X.jogo = null; aviso('Atacado! O minijogo foi interrompido.', 2000); }
    if (S.perfil.hp <= 0) volta('caiu');
  }
  function numero(x, y, txt, cor) { if (X) X.nums.push({ x, y, txt, cor, t: Date.now() }); }

  // ---------------------------------------------------------------- coleta com minijogo (no estilo da pesca)
  function coleta() {
    const n = noPerto(); if (!n) return;
    const tot = Object.values(X.bolsa).reduce((s, v) => s + v, 0); if (tot >= BOLSA_MAX) { aviso('A bolsa está cheia (30). Volte ao barco.', 3000); return; }
    const falta = J.faltaFerramenta && J.faltaFerramenta(RECURSO[n.k].tipo, X.def.tier); if (falta) { aviso(falta, 4500); return; }
    const R = RECURSO[n.k], fx = J.bonus ? J.bonus.faixa() : 1;
    X.jogo = Object.assign({}, R.jogo, { no: n, t0: Date.now(), hits: 0, falhas: 0, x: X.eu.x, y: X.eu.y, larg0: (R.jogo.larg || 0.25) * fx, z0: 0.2 + Math.random() * 0.5, fase: 'espera', prox: Date.now() + 800 + Math.random() * 1500 });
  }
  const cursor = j => { const u = ((Date.now() - j.t0) / 1000 * j.vel) % 2; return u < 1 ? u : 2 - u; };
  function apertaJogo() {
    const j = X.jogo; if (!j) return;
    const ok = j.tipo === 'faixa' ? (cursor(j) >= j.z0 && cursor(j) <= j.z0 + j.larg0) : j.fase === 'agora';
    if (ok) {
      j.hits++; bip(880, 0.06); j.flash = Date.now();
      if (j.tipo === 'faixa') { j.larg0 = Math.max(0.1, j.larg0 * 0.8); j.z0 = 0.05 + Math.random() * (0.9 - j.larg0); }
      else { j.fase = 'espera'; j.prox = Date.now() + 800 + Math.random() * 1500; }
      if (j.hits >= j.golpes) {
        const n = j.no;
        X.jogo = null; J.moch('exp_no', { k: n.k, i: n.i }, recebeBolsa); J.ganhaXp(RECURSO[n.k].xp);
        if (--n.usos <= 0) n.volta = Date.now() + 60e3;
      }
    } else {
      j.falhas++; bip(150, 0.15);
      if (j.tipo === 'reacao') { j.fase = 'espera'; j.prox = Date.now() + 900 + Math.random() * 1500; }
      if (j.falhas >= 3) { X.jogo = null; aviso('Não foi dessa vez.', 1500); }
    }
  }

  // ---------------------------------------------------------------- simulação
  let ult = 0;
  function passo(dt) {
    const e = X.eu, agora = Date.now();
    // jogador
    const [dx, dy] = X.jogo ? [0, 0] : direcao(), vel = 46 * (J.bonus ? J.bonus.vel() : 1);
    e.anda = !!(dx || dy);
    if (e.anda) {
      const nx = e.x + dx * vel * dt, ny = e.y + dy * vel * dt;
      if (andavel(nx, e.y)) e.x = nx; if (andavel(e.x, ny)) e.y = ny;
      if (dx) e.side = dx > 0 ? 1 : -1; e.dir = dy < -0.5 ? 'up' : 'down';
    }
    const j = X.jogo;
    if (j && j.tipo === 'reacao') {
      if (j.fase === 'espera' && agora > j.prox) { j.fase = 'agora'; j.prox = agora + j.janela; bip(520, 0.04); }
      else if (j.fase === 'agora' && agora > j.prox) { j.falhas++; j.fase = 'espera'; j.prox = agora + 900 + Math.random() * 1500; bip(150, 0.15); if (j.falhas >= 3) { X.jogo = null; aviso('Demorou demais.', 1500); } }
    }
    // monstros
    X.monstros.forEach((m, i) => {
      if (m.morto) { if (agora - m.morto > (m.chefe ? 600e3 : 45e3)) X.monstros[i] = m.chefe ? novoChefe(X.mapa, m.k) : novoMonstro(X.mapa, m.k); return; }
      const d = dist(m, e), D = m.d;
      if (m.est === 'prepara') {
        if (agora >= m.prepAte) { const area = m.chefe && m.emArea; m.est = 'caca'; m.cdAte = agora + D.cd; m.golpe = agora; m.pancada = area ? agora : 0; if (dist(m, e) < (area ? D.area : D.alcance + 4)) apanha(m, area ? 1.4 : 1); }
        return;
      }
      if (m.est === 'vaga' && d < D.aggro) m.est = 'caca';
      if (m.est === 'caca' && (d > D.aggro * 2 || Math.hypot(m.x - m.sx, m.y - m.sy) > (m.chefe ? 80 : 120))) { m.est = 'vaga'; m.alvo = { x: m.sx, y: m.sy }; if (m.chefe) m.hp = Math.min(D.hp, m.hp + D.hp * 0.25); }
      let tx, ty, v = D.vel;
      if (m.est === 'caca') {
        if (d < D.alcance && agora > m.cdAte) { m.est = 'prepara'; m.golpes = (m.golpes || 0) + 1; m.emArea = m.chefe && m.golpes % 3 === 0; m.prepAte = agora + D.prep * (m.emArea ? 1.4 : 1); return; }
        tx = e.x; ty = e.y; if (d < D.alcance - 2) v = 0;
      } else {
        if (!m.alvo || agora > m.prox) { const r = m.chefe ? 20 : 50; m.alvo = { x: m.sx + (Math.random() - 0.5) * r, y: m.sy + (Math.random() - 0.5) * r }; m.prox = agora + 2000 + Math.random() * 3000; }
        tx = m.alvo.x; ty = m.alvo.y; v *= 0.4;
      }
      const ddx = tx - m.x, ddy = ty - m.y, dd = Math.hypot(ddx, ddy);
      if (dd > 1 && v) { const nx = m.x + ddx / dd * v * dt, ny = m.y + ddy / dd * v * dt; if (X.mapa.terra(nx, ny)) { m.x = nx; m.y = ny; } m.side = ddx > 0 ? 1 : -1; m.anda = true; } else m.anda = false;
    });
    // monstros não se empilham
    for (let a = 0; a < X.monstros.length; a++) for (let b = a + 1; b < X.monstros.length; b++) {
      const p = X.monstros[a], q = X.monstros[b]; if (p.morto || q.morto) continue;
      const R0 = p.chefe || q.chefe ? 16 : 8, d = dist(p, q); if (d < R0 && d > 0) { const k = (R0 - d) / d / 2, ex = (q.x - p.x) * k, ey = (q.y - p.y) * k; empurra(p, -ex, -ey); empurra(q, ex, ey); }
    }
    X.mapa.nos.forEach(n => { if (n.usos <= 0 && agora > n.volta) n.usos = 3; });
    X.nums = X.nums.filter(n => agora - n.t < 1100);
    if (!X.avisou && X.fim - agora < 60e3) { X.avisou = true; aviso('Falta 1 minuto! Volte ao barco ou o Bordon leva o que você tiver na bolsa.', 5000); }
    if (agora >= X.fim) volta('tempo');
  }

  // ---------------------------------------------------------------- desenho
  let dpr = 1, esc2 = 3;
  function resize() { dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); esc2 = clamp(Math.round(Math.min(innerWidth, innerHeight) / 105), 3, 7); }
  window.addEventListener('resize', () => { if (X) resize(); });
  const P = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  function desenhaNo(n, t) {
    const x = Math.round(n.x), y = Math.round(n.y), R = RECURSO[n.k], vazio = n.usos <= 0;
    P(x - 6, y, 12, 2, 'rgba(0,0,0,.25)');
    if (R.tipo === 'rocha') {
      P(x - 6, y - 7, 12, 7, vazio ? '#5a5650' : '#7d7a76'); P(x - 5, y - 9, 9, 3, vazio ? '#6a6660' : '#9a968e'); P(x + 5, y - 6, 1, 6, '#5e5b57');
      if (!vazio) { P(x - 3, y - 5, 2, 2, R.cor); P(x + 2, y - 7, 2, 1, R.cor); P(x, y - 3, 1, 1, R.cor); if (n.rico) { P(x - 4, y - 8, 2, 2, R.cor); P(x + 3, y - 4, 2, 2, R.cor); if (Math.floor(t / 300 + n.x) % 4 === 0) P(x - 4, y - 8, 1, 1, '#fff'); } }
    } else if (R.tipo === 'pinheiro') {
      P(x - 1, y - 4, 3, 4, '#5a3a22');
      if (vazio) { P(x - 2, y - 2, 5, 2, '#7a5a32'); return; }
      [[0, 7], [4, 5], [8, 3]].forEach(([dy, w]) => P(x - w, y - 9 - dy, w * 2 + 1, 5, R.cor)); P(x, y - 21, 1, 2, R.cor);
    } else {
      P(x - 1, y - 6, 3, 6, '#5a3a22');
      if (vazio) { P(x - 3, y - 2, 7, 2, '#7a5a32'); return; }
      P(x - 7, y - 16, 15, 10, R.cor); P(x - 5, y - 18, 11, 3, R.cor); P(x - 6, y - 15, 4, 3, n.k === 'carvalho' ? '#4f7a36' : n.k === 'mogno' ? '#8a5040' : '#40364a'); P(x + 2, y - 11, 4, 2, n.k === 'carvalho' ? '#2f5a22' : n.k === 'mogno' ? '#4e281e' : '#1a1420');
    }
  }
  function desenhaMonstro(m, t) {
    if (m.chefe) return desenhaChefe(m, t);
    const x = Math.round(m.x), y = Math.round(m.y), s = m.side, pisca = t - m.flash < 120, prep = m.est === 'prepara';
    const b = m.anda ? Math.round(Math.sin(t / 90)) : 0;
    P(x - 6, y, 12, 2, 'rgba(0,0,0,.3)');
    const cor = (c) => pisca ? '#ffffff' : c;
    if (m.k === 'caranguejo') {
      P(x - 5, y - 5 + b, 10, 4, cor('#d0582a')); P(x - 4, y - 6 + b, 8, 1, cor('#e87a44'));
      P(x - 8, y - 6, 3, 2, cor('#d0582a')); P(x + 5, y - 6, 3, 2, cor('#d0582a')); P(x - 3, y - 8 + b, 1, 2, '#111'); P(x + 2, y - 8 + b, 1, 2, '#111');
      for (let i = -1; i <= 1; i++) { P(x - 6, y - 2 + i, 1, 1, '#a04020'); P(x + 5, y - 2 + i, 1, 1, '#a04020'); }
    } else if (m.k === 'javali') {
      P(x - 7, y - 7 + b, 13, 6, cor('#6a4a32')); P(x - 7, y - 8 + b, 11, 1, cor('#4a3222'));
      P(x + (s > 0 ? 5 : -9), y - 6 + b, 4, 4, cor('#7a5a3e')); P(x + (s > 0 ? 8 : -9), y - 3 + b, 1, 2, '#f1ead8'); P(x + (s > 0 ? 6 : -7), y - 6 + b, 1, 1, '#111');
      P(x - 6, y - 1, 2, 2, '#3a2a1a'); P(x + 3, y - 1, 2, 2, '#3a2a1a');
    } else if (m.k === 'lobo') {
      P(x - 7, y - 7 + b, 12, 5, cor('#6e737c')); P(x - 7, y - 8 + b, 10, 1, cor('#8a8f98'));
      const hx = x + (s > 0 ? 4 : -9); P(hx, y - 10 + b, 5, 5, cor('#7c818a')); P(hx + (s > 0 ? 1 : 3), y - 12 + b, 1, 2, cor('#5a5f68')); P(hx + (s > 0 ? 3 : 1), y - 12 + b, 1, 2, cor('#5a5f68'));
      P(hx + (s > 0 ? 3 : 1), y - 8 + b, 1, 1, prep ? '#ff3a2a' : '#ffd046');
      P(x + (s > 0 ? -9 : 5), y - 8 + b, 4, 2, cor('#5a5f68'));
      P(x - 6, y - 2, 1, 2, '#4a4f58'); P(x - 3, y - 2, 1, 2, '#4a4f58'); P(x + 1, y - 2, 1, 2, '#4a4f58'); P(x + 3, y - 2, 1, 2, '#4a4f58');
    } else if (m.k === 'sapo') {
      P(x - 6, y - 6 + b, 12, 5, cor('#5a7a32')); P(x - 5, y - 8 + b, 10, 2, cor('#6e9040')); P(x - 5, y - 10 + b, 3, 3, cor('#6e9040')); P(x + 2, y - 10 + b, 3, 3, cor('#6e9040')); P(x - 4, y - 9 + b, 1, 1, '#ffd046'); P(x + 3, y - 9 + b, 1, 1, '#ffd046');
      P(x - 4, y - 4 + b, 8, 1, '#33481c'); P(x - 8, y - 2, 4, 2, cor('#46622a')); P(x + 4, y - 2, 4, 2, cor('#46622a')); P(x - 1, y - 7 + b, 2, 1, '#8fb04c');
    } else if (m.k === 'serpente') {
      for (let i = 0; i < 6; i++) P(x - s * (i * 3 - 4) - 1, y - 3 - Math.round(Math.sin(t / 140 + i)), 4, 3, cor(i % 2 ? '#3a6a4a' : '#4e8a5c'));
      const hx = x + (s > 0 ? 4 : -9); P(hx, y - 9, 5, 4, cor('#5a9a68')); P(hx + (s > 0 ? 0 : 3), y - 6, 2, 4, cor('#4e8a5c')); P(hx + (s > 0 ? 3 : 1), y - 8, 1, 1, '#ff3a2a'); P(hx + (s > 0 ? 5 : -2), y - 6, 2, 1, '#e0405a');
    } else if (m.k === 'salamandra') {
      P(x - 7, y - 5 + b, 12, 4, cor('#c8432a')); P(x - 6, y - 6 + b, 9, 1, cor('#ff8a3a')); P(x + (s > 0 ? 4 : -9), y - 7 + b, 5, 5, cor('#d8582e')); P(x + (s > 0 ? 7 : -8), y - 6 + b, 1, 1, '#ffe27a'); P(x + (s > 0 ? -11 : 5), y - 4 + b, 5, 2, cor('#a8341e'));
      P(x - 6, y - 1, 2, 2, '#7a2416'); P(x + 2, y - 1, 2, 2, '#7a2416'); P(x - 3, y - 8 - (Math.floor(t / 130) % 2), 2, 2, '#ffd046');
    } else if (m.k === 'golem') {
      P(x - 6, y - 13 + b, 12, 9, cor('#4a3c3a')); P(x - 3, y - 17 + b, 6, 4, cor('#5a4a46')); P(x - 9, y - 12 + b, 3, 8, cor('#3e3230')); P(x + 6, y - 12 + b, 3, 8, cor('#3e3230')); P(x - 5, y - 4, 4, 4, cor('#3e3230')); P(x + 1, y - 4, 4, 4, cor('#3e3230'));
      P(x - 2, y - 15 + b, 1, 1, '#ffb03a'); P(x + 1, y - 15 + b, 1, 1, '#ffb03a'); P(x - 4, y - 10 + b, 1, 4, '#ff6a2a'); P(x - 3, y - 8 + b, 4, 1, '#ff6a2a'); P(x + 2, y - 11 + b, 1, 3, '#ff8a3a');
    } else if (m.k === 'morcego') {
      const a = Math.floor(t / 110) % 2, v = y - 12; P(x - 2, v, 4, 4, cor('#3a2e44')); P(x - 2, v - 2, 1, 2, cor('#3a2e44')); P(x + 1, v - 2, 1, 2, cor('#3a2e44')); P(x - 8, v + (a ? -2 : 1), 6, 2, cor('#54425f')); P(x + 2, v + (a ? -2 : 1), 6, 2, cor('#54425f')); P(x - 1, v + 1, 1, 1, '#ff5a4a'); P(x + 1, v + 1, 1, 1, '#ff5a4a');
    } else if (m.k === 'esqueleto') {
      P(x - 3, y - 15 + b, 6, 5, cor('#e4dcc4')); P(x - 2, y - 13 + b, 1, 2, '#141014'); P(x + 1, y - 13 + b, 1, 2, '#141014'); P(x - 1, y - 10 + b, 2, 6, cor('#cfc6ac')); for (let i = 0; i < 3; i++) P(x - 3, y - 9 + i * 2 + b, 6, 1, cor('#dcd3b8'));
      P(x - 3, y - 4, 2, 4, cor('#cfc6ac')); P(x + 1, y - 4, 2, 4, cor('#cfc6ac')); P(x + (s > 0 ? 4 : -5), y - 13 + b, 1, 10, '#9aa0aa'); P(x + (s > 0 ? 3 : -6), y - 5 + b, 3, 1, '#6a4a2a');
    } else if (m.k === 'fungo') {
      P(x - 3, y - 7, 6, 7, cor('#d8ccb0')); P(x - 7, y - 12 + b, 14, 4, cor('#7a3a8a')); P(x - 5, y - 14 + b, 10, 2, cor('#944aa6')); P(x - 4, y - 12 + b, 2, 2, '#e8c8f0'); P(x + 2, y - 13 + b, 2, 2, '#e8c8f0'); P(x - 2, y - 5, 1, 1, '#111'); P(x + 1, y - 5, 1, 1, '#111'); P(x - 8 + (t / 90 | 0) % 16, y - 16, 1, 1, '#9aff8a');
    } else if (m.k === 'espectro') {
      ctx.globalAlpha = 0.8; P(x - 4, y - 15 + b, 8, 11, cor('#8a3a4a')); P(x - 3, y - 17 + b, 6, 3, cor('#a84a58')); P(x - 5, y - 5 + b, 3, 3, cor('#8a3a4a')); P(x, y - 4 + b, 3, 3, cor('#8a3a4a')); ctx.globalAlpha = 1; P(x - 2, y - 14 + b, 1, 2, '#ffe27a'); P(x + 1, y - 14 + b, 1, 2, '#ffe27a');
    } else {
      P(x - 4, y - 7 + b, 8, 6, cor('#2a2030')); P(x - 3, y - 9 + b, 6, 2, cor('#3a2a44'));
      for (let i = 0; i < 4; i++) { const k = i % 2 ? b : -b; P(x - 8, y - 6 + i * 2 + k, 4, 1, '#1a1420'); P(x + 4, y - 6 + i * 2 - k, 4, 1, '#1a1420'); }
      P(x - 2, y - 8 + b, 1, 1, prep ? '#ff3a2a' : '#c8433a'); P(x + 1, y - 8 + b, 1, 1, prep ? '#ff3a2a' : '#c8433a'); P(x - 1, y - 5 + b, 2, 1, '#a04ad0');
    }
    if (prep) { const u = 1 - (m.prepAte - t) / m.d.prep; ctx.globalAlpha = 0.35 + 0.4 * u; P(x - 1, y - 18, 2, 4, '#ff3a2a'); P(x - 1, y - 13, 2, 1, '#ff3a2a'); ctx.globalAlpha = 1; }
    if (m.hp < m.d.hp) { P(x - 6, y - 15, 12, 2, '#3a1010'); P(x - 6, y - 15, Math.max(1, Math.round(12 * m.hp / m.d.hp)), 2, '#c8433a'); }
  }
  function desenhaChefe(m, t) {
    // o chefe é o monstro base desenhado em escala 2, com coroa/juba e barra de vida grande
    const base = m.d.base || (m.k === 'rei_caranguejo' ? 'caranguejo' : 'lobo'), x = Math.round(m.x), y = Math.round(m.y);
    if (m.pancada && t - m.pancada < 400) { const u = (t - m.pancada) / 400; ctx.globalAlpha = 0.5 * (1 - u); ctx.fillStyle = '#ff3a2a'; ctx.beginPath(); ctx.ellipse(x, y - 2, m.d.area * u, m.d.area * u * 0.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
    if (m.est === 'prepara' && m.emArea) { ctx.globalAlpha = 0.18 + 0.15 * Math.sin(t / 60); ctx.fillStyle = '#ff3a2a'; ctx.beginPath(); ctx.ellipse(x, y - 2, m.d.area, m.d.area * 0.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.save(); ctx.translate(x, y); ctx.scale(2, 2); ctx.translate(-x, -y);
    desenhaMonstro(Object.assign({}, m, { k: base, chefe: false, hp: 1, d: Object.assign({}, MONSTRO[base], { hp: 1 }) }), t);
    ctx.restore();
    if (m.k === 'rei_caranguejo') { P(x - 5, y - 20, 10, 2, '#ffd046'); P(x - 5, y - 23, 2, 3, '#ffd046'); P(x - 1, y - 24, 2, 4, '#ffd046'); P(x + 3, y - 23, 2, 3, '#ffd046'); P(x - 1, y - 22, 2, 1, '#c8433a'); }
    else if (m.k === 'serpe_brejo') { P(x - 6, y - 23, 12, 2, '#8a6ad0'); P(x - 4, y - 26, 2, 3, '#b08af0'); P(x + 2, y - 26, 2, 3, '#b08af0'); }
    else if (m.k === 'senhor_brasa') { P(x - 9, y - 38, 3, 5, '#1a1010'); P(x + 6, y - 38, 3, 5, '#1a1010'); P(x - 4, y - 37 - (Math.floor(t / 120) % 2), 3, 4, '#ffb03a'); P(x + 1, y - 38 + (Math.floor(t / 120) % 2), 3, 4, '#ff6a2a'); }
    else { P(x - 3, y - 26, 2, 3, '#1a1c22'); P(x + 2, y - 27, 2, 4, '#1a1c22'); P(x - 8, y - 21, 16, 3, '#3a3d44'); P(x + (m.side > 0 ? 9 : -11), y - 17, 2, 2, '#ff3a2a'); }
    const yb = m.k === 'senhor_brasa' ? y - 44 : y - 32;
    P(x - 14, yb, 28, 3, '#3a1010'); P(x - 14, yb, Math.max(1, Math.round(28 * m.hp / m.d.hp)), 3, '#ff4a3a'); P(x - 14, yb - 1, 28, 1, '#000');
  }
  function desenhaBarco(bb) { P(DOCA.x + 6, 292 + bb, 18, 3, '#5a3a1e'); P(DOCA.x + 8, 295 + bb, 14, 2, '#3e2814'); P(DOCA.x + 16, 278 + bb, 1, 14, '#3e2814'); P(DOCA.x + 11, 279 + bb, 5, 9, '#c9bfa4'); }
  function desenhaCorda(t) { // a subida da ravina: luz que desce e a escada de corda
    ctx.globalAlpha = 0.13 + 0.03 * Math.sin(t / 500); ctx.fillStyle = '#fff2c8'; ctx.beginPath(); ctx.ellipse(SAIDA.x, SAIDA.y, 16, 9, 0, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1;
    P(SAIDA.x - 4, SAIDA.y - 26, 1, 27, '#c8a878'); P(SAIDA.x + 4, SAIDA.y - 26, 1, 27, '#c8a878'); for (let y = -24; y < 1; y += 4) P(SAIDA.x - 4, SAIDA.y + y, 9, 1, '#8a6234');
  }
  function desenhaBoca(o, t, cor) { // fenda no chão da ilha, com brilho no fundo e escada
    const x = o.x, y = o.y; for (let j = -7; j <= 7; j++) { const m = Math.round(14 * Math.sqrt(1 - (j / 7.6) ** 2) + Math.sin(j * 2.1)); P(x - m - 1, y + j - 2, m * 2 + 2, 1, j < -4 ? '#8a7a68' : '#5a4c40'); }
    for (let j = -6; j <= 6; j++) { const m = Math.round(12 * Math.sqrt(1 - (j / 6.6) ** 2) + Math.sin(j * 2.1)); P(x - m, y + j - 2, m * 2, 1, j < -3 ? '#4a3e36' : j < -1 ? '#2a221f' : '#0a0810'); }
    ctx.globalAlpha = 0.25 + 0.12 * Math.sin(t / 400); P(x - 8, y + 1, 5, 2, cor); P(x + 3, y + 2, 6, 2, cor); ctx.globalAlpha = 1;
    P(x - 3, y - 9, 1, 13, '#c8a878'); P(x + 3, y - 9, 1, 13, '#c8a878'); for (let k = -7; k < 4; k += 3) P(x - 3, y + k, 7, 1, '#8a6234');
  }
  function desenha() {
    const e = X.eu, t = Date.now(), s = esc2 * dpr, vw = cv.width / s, vh = cv.height / s;
    const ox = Math.round(clamp(e.x - vw / 2, -40, W + 40 - vw)), oy = Math.round(clamp(e.y - 8 - vh / 2, -40, H + 40 - vh));
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
    const rav = X.mapa.ravina; ctx.fillStyle = rav ? '#07060c' : '#1d3d5c'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(s, 0, 0, s, -ox * s, -oy * s);
    ctx.drawImage(X.mapa.chao, 0, 0);
    // ondas na borda
    if (!rav) for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2 + t / 4000, rx = 160 + Math.cos(a) * 150, ry = 156 + Math.sin(a) * 146; if (!X.mapa.terra(rx, ry)) P(rx, ry, 3, 1, 'rgba(200,220,240,.35)'); }
    // barco na doca
    const bb = Math.round(Math.sin(t / 600)); if (!rav) desenhaBarco(bb); else desenhaCorda(t);
    const objs = [];
    if (X.mapa.boca) objs.push({ y: X.mapa.boca.y - 12, f: () => desenhaBoca(X.mapa.boca, t, X.def.ravina.brilho) });
    X.mapa.enfeites.forEach(f => objs.push({ y: f.y, f: () => f.k === 'cristal' ? (ctx.globalAlpha = 0.18 + 0.08 * Math.sin(t / 450 + f.v * 9), ctx.fillStyle = rav.brilho, ctx.beginPath(), ctx.arc(f.x + 1, f.y - 3, 7, 0, 6.2832), ctx.fill(), ctx.globalAlpha = 1, P(f.x - 1, f.y - 6, 2, 6, rav.brilho), P(f.x + 1, f.y - 4, 2, 4, rav.brilho), P(f.x - 1, f.y - 6, 1, 2, '#fff')) : f.k === 'mato' ? (P(f.x, f.y - 2, 1, 2, '#2a5a2a'), P(f.x + 1, f.y - 3, 1, 3, '#3a7a3a'), P(f.x + 2, f.y - 2, 1, 2, '#2a5a2a')) : P(f.x, f.y - 1, 3, 2, '#8a8680') }));
    X.mapa.nos.forEach(n => objs.push({ y: n.y, f: () => desenhaNo(n, t) }));
    X.monstros.forEach(m => { if (!m.morto) objs.push({ y: m.y, f: () => desenhaMonstro(m, t) }); });
    const vis = (S.eu && (S.eu.mor ? S.eu.mor.visual : S.eu.look)) || { tipo: 'humano' };
    objs.push({ y: e.y, f: () => {
      if (t - (e.flash || 0) < 150) ctx.globalAlpha = 0.5;
      SP.drawCharacter(ctx, Math.round(e.x), Math.round(e.y), vis, { t: t / 1000, walking: e.anda, side: e.side, dir: e.dir });
      ctx.globalAlpha = 1;
      if (t - (e.golpe || 0) < 160) { const u = (t - e.golpe) / 160; for (let i = 0; i < 5; i++) { const a = -1 + i * 0.5; P(e.x + e.side * (6 + Math.cos(a) * 9 * (0.6 + u)), e.y - 8 + Math.sin(a) * 9, 2, 1, '#f1ead8'); } }
    } });
    objs.sort((a, b) => a.y - b.y).forEach(o => o.f());
    // escuro da ravina: só se enxerga perto do jogador
    if (rav) { const gx = e.x, gy = e.y - 8, gr = ctx.createRadialGradient(gx, gy, 26, gx, gy, 104); gr.addColorStop(0, 'rgba(4,3,8,0)'); gr.addColorStop(0.55, 'rgba(4,3,8,.45)'); gr.addColorStop(1, 'rgba(4,3,8,.86)'); ctx.fillStyle = gr; ctx.fillRect(ox - 2, oy - 2, vw + 4, vh + 4); }
    // névoa no bosque
    else if (X.def.tier >= 2) { ctx.fillStyle = 'rgba(20,30,40,.18)'; ctx.fillRect(ox, oy, vw, vh); }
    // números e minijogo (em coordenadas da tela)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const scr = (x, y) => [(x - ox) * esc2, (y - oy) * esc2];
    ctx.textAlign = 'center'; ctx.font = `bold ${Math.max(11, esc2 * 4)}px Silkscreen, monospace`;
    X.nums.forEach(n => { const u = (t - n.t) / 1100, [x, y] = scr(n.x, n.y - u * 10); ctx.globalAlpha = 1 - u; ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.strokeText(n.txt, x, y); ctx.fillStyle = n.cor; ctx.fillText(n.txt, x, y); }); ctx.globalAlpha = 1;
    X.monstros.forEach(m => { if (!m.chefe || m.morto) return; const [x, y] = scr(m.x, m.y - (m.k === 'senhor_brasa' ? 48 : 36)); ctx.font = `bold ${Math.max(10, esc2 * 3)}px Silkscreen, monospace`; ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.strokeText(m.d.nome.toUpperCase(), x, y); ctx.fillStyle = '#ff6a4a'; ctx.fillText(m.d.nome.toUpperCase(), x, y); });
    if (pertoBoca() && !X.jogo) { const o = X.mapa.boca || SAIDA, [x, y] = scr(o.x, o.y - 20); ctx.font = `${Math.max(12, esc2 * 4)}px sans-serif`; ctx.fillText(X.mapa.ravina ? '🪜' : '🕳️', x, y + Math.round(Math.sin(t / 250) * 3)); }
    const no = noPerto();
    if (no && !X.jogo) { const [x, y] = scr(no.x, no.y - 24); ctx.font = `${Math.max(12, esc2 * 4)}px sans-serif`; ctx.fillText(RECURSO[no.k].tipo === 'rocha' ? '⛏️' : '🪓', x, y + Math.round(Math.sin(t / 250) * 3)); }
    const j = X.jogo;
    if (j) {
      const [px, py] = scr(e.x, e.y - 30), Wb = 120, Hb = 14, x0 = px - Wb / 2, y0 = py - Hb;
      ctx.fillStyle = 'rgba(10,12,16,.9)'; ctx.fillRect(x0 - 4, y0 - 4, Wb + 8, Hb + 8);
      if (j.tipo === 'faixa') { ctx.fillStyle = '#3a3f4a'; ctx.fillRect(x0, y0, Wb, Hb); ctx.fillStyle = '#ffd046'; ctx.fillRect(x0 + j.z0 * Wb, y0, j.larg0 * Wb, Hb); ctx.fillStyle = '#fff'; ctx.fillRect(x0 + cursor(j) * Wb - 1.5, y0 - 3, 3, Hb + 6); }
      else { const ok = j.fase === 'agora'; ctx.fillStyle = ok ? '#ffd046' : '#3a3f4a'; ctx.fillRect(x0, y0, Wb, Hb); ctx.fillStyle = ok ? '#1a1410' : '#cfd3da'; ctx.font = 'bold 11px Silkscreen, monospace'; ctx.fillText(ok ? 'AGORA!' : 'espere a rocha rachar...', px, y0 + Hb - 3); }
      for (let i = 0; i < j.golpes; i++) { ctx.fillStyle = i < j.hits ? '#4ac07a' : 'rgba(255,255,255,.3)'; ctx.fillRect(px - j.golpes * 6 + i * 12, y0 + Hb + 6, 9, 4); }
      for (let i = 0; i < 3; i++) { ctx.fillStyle = i < j.falhas ? '#c8433a' : 'rgba(255,255,255,.15)'; ctx.fillRect(px + Wb / 2 - 24 + i * 8, y0 - 12, 5, 4); }
    }
  }
  function hud() {
    const resta = Math.max(0, X.fim - Date.now()), mm = Math.floor(resta / 60e3), ss = Math.floor(resta / 1000) % 60, hp = vida(), mx = hpMax();
    $('.ex-nome').textContent = `T${X.def.tier} · ${(X.mapa.ravina ? X.mapa.ravina.nome : X.def.nome).toUpperCase()}`;
    $('.ex-tempo').textContent = `⛵ ${mm}:${String(ss).padStart(2, '0')}`;
    $('.ex-vida s').style.width = (hp / mx * 100) + '%'; $('.ex-vida em').textContent = `VIDA ${hp}/${mx}`;
    const tot = Object.values(X.bolsa).reduce((s, v) => s + v, 0);
    $('.ex-bolsa').textContent = `🎒 ${tot}/${BOLSA_MAX} ` + Object.entries(X.bolsa).filter(([, n]) => n).map(([k, n]) => `${O.ITENS[k].i}${n}`).join(' ');
    const no = noPerto(), bc = $('.ex-coletar'), bv = $('.ex-voltar');
    bc.hidden = !no && !X.jogo;
    if (X.jogo) { const pronto = X.jogo.tipo === 'reacao' && X.jogo.fase === 'agora'; bc.innerHTML = `<i>${pronto ? '❗' : '👆'}</i><span>${pronto ? 'AGORA!' : 'TOCAR'} ${X.jogo.hits}/${X.jogo.golpes}</span>`; bc.classList.toggle('pulsa', pronto); }
    else if (no) { bc.innerHTML = `<i>${RECURSO[no.k].tipo === 'rocha' ? '⛏️' : '🪓'}</i><span>${RECURSO[no.k].verbo} ${O.ITENS[no.k].n.toUpperCase()}</span>`; bc.classList.remove('pulsa'); }
    bv.hidden = !pertoDoca();
    const br = $('.ex-ravina'); br.hidden = !pertoBoca(); if (!br.hidden) br.innerHTML = X.mapa.ravina ? '<i>🪜</i><span>SUBIR</span>' : '<i>🕳️</i><span>ENTRAR NA RAVINA</span>';
    const c = COMIDAS.find(([k]) => inv()[k] > 0); $('.ex-comer').innerHTML = c ? `<i>${O.ITENS[c[0]].i}</i><span>COMER (+${c[1]}) · ${inv()[c[0]]}</span>` : '<i>🍞</i><span>SEM COMIDA</span>';
    $('.ex-atacar span').textContent = `ATACAR · ${arma().dano + Math.min(10, attr().for | 0)}`;
  }
  let avisoAte = 0;
  function aviso(txt, dur) { const a = $('.ex-aviso'); a.textContent = txt; a.hidden = false; avisoAte = Date.now() + (dur || 3000); }
  function loop(ts) {
    if (!X) return;
    const dt = Math.min(0.05, ult ? (ts - ult) / 1000 : 0.016); ult = ts;
    passo(dt); if (!X) { ult = 0; return; }
    desenha(); hud();
    if (Date.now() > avisoAte) $('.ex-aviso').hidden = true;
    requestAnimationFrame(loop);
  }
  let audio = null;
  function bip(f, d) { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime; o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(0.04, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + d); } catch (e) { } }

  // ---------------------------------------------------------------- o cais: escolher a ilha e pagar o barco
  const CAIS = { x: G.LUG.cais.sx, y: G.LUG.cais.sy };
  const ticAgora = () => { const T = window.IlhaTemporada && window.IlhaTemporada.T; return T && T.eco ? T.eco.tic : 0; };
  let esperando = null;
  function abrir() {
    if (!S.on) { J.anuncia({ titulo: 'EXPEDIÇÕES', texto: 'Toque em JOGAR e entre com o seu @ para viajar com o Bordon.', dur: 5000 }); return; }
    const lv = nivel(S.perfil.xp), hp = vida(), mx = hpMax(), a = arma(), es = escudo(), tic = ticAgora();
    const lista = Object.values(ILHAS).map(d => {
      const pode = lv >= d.lv, paga = tic >= d.tic;
      return `<li class="${pode ? 'pode' : ''}"><i>${['🏝️', '🌲', '🐸', '🌋'][d.tier - 1]}</i><div><b>T${d.tier} · ${esc(d.nome)}</b><small>${J.poder ? `Poder recomendado ${J.PODER_ILHA[d.id]} (você: ${J.poder()}). ` : ''}${esc(d.desc)} Recursos: ${d.recursos.map(k => O.ITENS[k].i + ' ' + O.ITENS[k].n).join(', ')}. Monstros: ${Object.keys(d.monstros).map(k => MONSTRO[k].nome).join(', ')}. Chefe: ${MONSTRO[d.chefe].nome} (${MONSTRO[d.chefe].hp} de vida). ${d.ravina ? `Ravina: ${O.ITENS[d.ravina.raro].i} ${O.ITENS[d.ravina.raro].n} e ${O.ITENS[d.ravina.rico].n} em dobro (se cair lá dentro, perde ${d.ravina.perde * 100}%). ` : ''}Se cair: ${d.morte === 'nada' ? 'volta com tudo' : 'perde metade da bolsa'}.${pode ? '' : ` Precisa do nível ${d.lv}.`}</small></div><button type="button" class="b-ouro ex-ir" data-id="${d.id}" ${pode && paga ? '' : 'disabled'}>${d.tic} TIC</button></li>`;
    }).join('');
    K.abrir('⛵ EXPEDIÇÕES COM O BORDON', `<p>O capitão Bordon leva você para ilhas distantes, com monstros e materiais que não existem aqui. Você tem <b>10 minutos</b> em cada viagem, e o que coletar só entra na mochila quando você voltar pelo barco.</p>
      <div class="tp-topo"><div class="tp-tic"><b>${tic}</b><span>TIC</span></div><div class="tp-rep"><span>SUA VIDA</span><b style="color:${hp < mx * 0.4 ? '#c8433a' : '#4ac07a'}">${hp}/${mx}</b><small>Arma: ${a.id ? O.ITENS[a.id].n : 'os punhos'} (dano ${a.dano}) · Defesa: ${es.id ? O.ITENS[es.id].n + ' (-' + Math.round(es.def * 100) + '%)' : 'nenhuma'}</small></div></div>
      <ul class="of-lista">${lista}</ul>
      <p class="m-nota">A vida volta sozinha devagar na ilha principal, ou na hora comendo pão (+20), remédio (+45) poção de vida (+70) ou poção forte (+130). Em cada ilha há uma <b>ravina</b> (🕳️): entre nela para achar veios ricos e minério raro, mas lá há mais monstros e você perde mais se cair. Os monstros piscam um sinal vermelho antes de atacar: saia de perto para escapar. Refine o que trouxer: o Kasseki funde barras e forja espadas e ferramentas, o Igor serra pranchas, curte couro e monta escudos, o Daniel prepara poções e você ergue a casa de pedra e carvalho.</p>`, el => {
      el.querySelectorAll('.ex-ir').forEach(b => b.onclick = () => {
        const d = ILHAS[b.dataset.id]; if (vida() < 15) { J.anuncia({ titulo: 'EXPEDIÇÃO', texto: 'Você está muito ferido. Coma algo antes de embarcar.', dur: 4000 }); return; }
        esperando = d.id; b.disabled = true; b.textContent = '...'; J.envia({ t: 'barco', ilha: d.id });
        setTimeout(() => { if (esperando === d.id) { esperando = null; J.anuncia({ titulo: 'EXPEDIÇÃO', texto: 'O Bordon não respondeu. Tente de novo.', dur: 4000 }); } }, 8000);
      });
    });
  }
  J.aoMsg.push(m => {
    if (m.t !== 'barco') return;
    const id = esperando; esperando = null;
    if (m.erro) { J.anuncia({ titulo: 'EXPEDIÇÃO', texto: m.erro, dur: 5000 }); return; }
    if (m.ok && ILHAS[m.ilha] && id === m.ilha) { K.fechar(); embarca(ILHAS[m.ilha]); }
  });

  // botão no cais
  let bE = null;
  setInterval(() => {
    const barra = document.querySelector('.jogo-barra');
    if (barra && !bE) { bE = document.createElement('button'); bE.type = 'button'; bE.className = 'jb jb-acao'; bE.hidden = true; bE.innerHTML = '<i>⛵</i><span>EXPEDIÇÃO</span>'; bE.onclick = abrir; barra.insertBefore(bE, barra.querySelector('#jb-falar')); }
    if (bE) bE.hidden = !(S.on && S.eu && !X && Math.hypot(S.eu.x - CAIS.x, S.eu.y - CAIS.y) < 28);
    if (!S.on && X) { X = null; ov.hidden = true; }
  }, 250);
  // marcador ⛵ no cais
  window.IlhaTexto.push((c, scr, fs, info) => {
    if (!S.on || X) return; const [sx, sy] = scr(CAIS.x + 14, CAIS.y - 10); c.font = `${fs + 2}px sans-serif`; c.textAlign = 'center'; c.fillText('⛵', sx, sy + Math.round(Math.sin(info.t / 260) * 2));
  });
  setTimeout(() => { const F = window.IlhaFeed; if (F) F.push({ k: 'chegada', html: '<b>Novidade: expedições!</b> No cais, o Bordon leva você para ilhas com monstros e materiais novos. Toque em JOGAR e vá até o ⛵.', dur: 16000 }); }, 22000);

  window.IlhaExpedicao = { abrir, ILHAS, MONSTRO, vida, hpMax, get emExpedicao() { return !!X; }, _embarca: embarca };
})();
