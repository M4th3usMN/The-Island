/* A Grande Ilha — FERRAMENTAS, REFINO, PODER, DURABILIDADE E MAESTRIA (fase 3 da economia, 12/2026).
   O servidor (worker.js) é quem conta o desgaste, a maestria e o fôlego e manda tudo em "prog".
   Item, receita ou número mudado aqui precisa mudar também no worker.js. */
(function () {
  'use strict';
  const J = window.IlhaJogo, K = window.IlhaComunidade, O = window.IlhaOficios, G = window.GrandeIlha, E = window.IlhaExpedicao;
  if (!J || !K || !O || !G || !E) return;
  const S = J.S, esc = K.esc, inv = () => (S.perfil && S.perfil.inv) || {};
  let P = { dur: {}, ma: {}, fol: 20 };
  const recebe = m => { if (m && m.prog) P = m.prog; };
  J.aoProg = recebe; J.aoMsg.push(recebe);

  // ---------------------------------------------------------------- itens e receitas
  const METAL = ['cobre', 'ferro', 'cobalto', 'mithril'], PAU = ['pinho', 'carvalho', 'mogno', 'ebano'];
  const PELE = [['couro', 'couro', 'Couro'], ['grosso', 'couro_grosso', 'Couro grosso'], ['escama', 'escama', 'Escama']], PELE_T = ['couro', 'couro', 'grosso', 'escama'];
  const nome = k => O.ITENS[k].n, faixa = (golpes, larg, txt) => ({ tipo: 'faixa', golpes, vel: 1.3 + golpes * 0.1, larg, txt });
  METAL.forEach((m, t) => {
    O.ITENS['barra_' + m] = { n: 'Barra de ' + nome(m).toLowerCase(), i: ['🟠', '⚙️', '🔵', '🧊'][t] };
    O.RECEITAS.push({ item: 'barra_' + m, quem: 'kasseki', onde: 'forja', verbo: 'FUNDIR', pede: Object.assign({ [m]: 2 }, t ? { ['barra_' + METAL[t - 1]]: 1 } : {}), xp: 8 + t * 6, fala: 'Metal bruto não vira lâmina. Primeiro a gente funde em barra.', jogo: faixa(2, 0.24 - t * 0.015, 'Despeje o metal na faixa') });
  });
  PAU.forEach((m, t) => {
    O.ITENS['prancha_' + m] = { n: 'Prancha de ' + nome(m).toLowerCase(), i: ['🟫', '🪑', '🚪', '🖤'][t] };
    O.RECEITAS.push({ item: 'prancha_' + m, quem: 'igor', onde: 'oficina', verbo: 'SERRAR', pede: Object.assign({ [m]: 2 }, t ? { ['prancha_' + PAU[t - 1]]: 1 } : {}), xp: 8 + t * 6, fala: 'Tronco torto não serve. Eu serro em prancha reta.', jogo: faixa(2, 0.24 - t * 0.015, 'Serre na faixa') });
  });
  PELE.forEach(([id, bruto, n], t) => {
    O.ITENS['curtido_' + id] = { n: n + ' curtido', i: ['🧶', '🎒', '🐲'][t] };
    if (id === 'escama') O.ITENS.curtido_escama.n = 'Escama curtida';
    O.RECEITAS.push({ item: 'curtido_' + id, quem: 'igor', onde: 'oficina', verbo: 'CURTIR', pede: Object.assign({ [bruto]: 2 }, t ? { ['curtido_' + PELE[t - 1][0]]: 1 } : {}), xp: 8 + t * 8, fala: 'Pele crua apodrece. Curtida, dura a vida toda.', jogo: faixa(2, 0.24 - t * 0.015, 'Estique a pele na faixa') });
  });
  const TOOL = { picareta: ['Picareta', '⛏️', 'kasseki', 'pedra'], machado: ['Machado', '🪓', 'igor', 'lenha'], foice: ['Foice', '🌾', 'kasseki', 'planta'], faca: ['Faca', '🔪', 'kasseki', 'pele'] };
  Object.entries(TOOL).forEach(([f, [n, i, quem]]) => METAL.forEach((m, t) => {
    const b = 'barra_' + m, p = 'prancha_' + PAU[t], k = f + '_' + (t + 1);
    O.ITENS[k] = { n: `${n} de ${nome(m).toLowerCase()}`, i };
    O.RECEITAS.push({ item: k, quem, onde: quem === 'igor' ? 'oficina' : 'forja', verbo: 'FORJAR', pede: f === 'faca' ? { [b]: 1, ['curtido_' + PELE_T[t]]: 1 } : { [b]: f === 'foice' ? 1 : 2, [p]: 1 }, xp: 20 + t * 20, fala: 'Ferramenta boa dobra o trabalho. Traga barra, e prancha ou couro curtido.', jogo: faixa(3, 0.22 - t * 0.01, 'Bata na ferramenta na faixa') });
  }));
  // as armas e os escudos agora pedem material refinado
  const NOVO = {
    espada_cobre: { barra_cobre: 2, prancha_pinho: 1 }, espada_bronze: { barra_cobre: 2, estanho: 2, curtido_couro: 1 },
    espada_ferro: { barra_ferro: 2, prancha_carvalho: 1, curtido_couro: 1 }, espada_prata: { prata: 3, barra_ferro: 1, prancha_carvalho: 1, curtido_couro: 1 },
    espada_cobalto: { barra_cobalto: 2, prancha_mogno: 1, curtido_grosso: 1 }, espada_ambar: { barra_cobalto: 2, ambar: 2, prancha_mogno: 1, curtido_grosso: 1 },
    espada_mithril: { barra_mithril: 2, prancha_ebano: 1, curtido_escama: 1 }, espada_rubi: { barra_mithril: 2, rubi: 2, prancha_ebano: 1, curtido_escama: 2 },
    escudo_pinho: { prancha_pinho: 2, barra_cobre: 1 }, escudo_carvalho: { prancha_carvalho: 2, barra_ferro: 1, curtido_couro: 1 },
    escudo_cobalto: { barra_cobalto: 2, prancha_mogno: 2, curtido_grosso: 1 }, escudo_mithril: { barra_mithril: 2, prancha_ebano: 2, curtido_escama: 1 }
  };
  O.RECEITAS.forEach(r => { if (NOVO[r.item]) { r.pede = NOVO[r.item]; r.fala = r.verbo === 'MONTAR' ? 'Escudo bom se monta com prancha e barra. Refine antes e traga para mim.' : 'Traga as barras, a prancha e o couro curtido que eu forjo.'; } });

  // ---------------------------------------------------------------- desgaste, maestria e poder
  const TIER = { espada_cobre: 1, espada_bronze: 1, espada_ferro: 2, espada_prata: 2, espada_cobalto: 3, espada_ambar: 3, espada_mithril: 4, espada_rubi: 4, escudo_pinho: 1, escudo_carvalho: 2, escudo_cobalto: 3, escudo_mithril: 4 };
  Object.keys(TOOL).forEach(f => [1, 2, 3, 4].forEach(t => { TIER[f + '_' + t] = t; }));
  const durMax = k => 100 + 50 * TIER[k], resta = k => Math.max(0, durMax(k) - (P.dur[k] || 0));
  const usavel = k => inv()[k] > 0 && (!TIER[k] || resta(k) > 0);
  const custo = k => Math.max(1, Math.ceil((P.dur[k] || 0) / durMax(k) * TIER[k] * 5));
  const mNv = f => Math.min(20, Math.floor(Math.sqrt((P.ma[f] || 0) / 12)));
  const tool = f => { for (let t = 4; t; t--) if (usavel(f + '_' + t)) return t; return 0; };
  const PODER = { espada_rubi: 520, espada_mithril: 460, espada_ambar: 370, espada_cobalto: 320, espada_prata: 240, espada_ferro: 200, espada_bronze: 130, espada_cobre: 100, lamina_enc: 60, lamina: 40 };
  const PODER_E = { escudo_mithril: 270, escudo_cobalto: 190, escudo_carvalho: 120, escudo_pinho: 60 };
  const melhor = l => Object.keys(l).reduce((m, k) => Math.max(m, usavel(k) ? l[k] : 0), 0);
  const poder = () => melhor(PODER) + melhor(PODER_E) + Object.keys(TOOL).reduce((s, f) => s + tool(f) * 10, 0) + mNv('espada') * 4 + mNv('escudo') * 3;
  const ferr = tipo => tipo === 'rocha' ? 'picareta' : 'machado';
  // usados por expedicao.js
  J.usavel = usavel; J.mNv = mNv; J.poder = poder; J.PODER_ILHA = { t1: 0, t2: 220, t3: 450, t4: 700 };
  J.faltaFerramenta = (tipo, tier) => { const f = ferr(tipo); return tool(f) >= tier - 1 ? '' : `Precisa de ${TOOL[f][0].toLowerCase()} de nível ${tier - 1} ou maior (inteira). Fabrique com o ${TOOL[f][2] === 'igor' ? 'Igor' : 'Kasseki'}.`; };

  const MA = { espada: ['Espada', '⚔️', '+1% de dano'], escudo: ['Escudo', '🛡️', '+0,5% de defesa'], pedra: ['Mineração', '⛏️', '+1% de coleta em dobro'], lenha: ['Lenha', '🪓', '+1% de coleta em dobro'], planta: ['Plantas', '🌾', '+1% de coleta em dobro'], pele: ['Peles', '🔪', '+1% de chance de pele'], refino: ['Refino', '🔥', '+0,75% de devolução'], ferraria: ['Criação', '🔨', '+0,5% de devolução'] };
  function aba() {
    if (!S.on) return;
    const gasto = Object.keys(TIER).filter(k => inv()[k] > 0);
    K.abrir('PODER E MAESTRIA', `
      <div class="tp-topo"><div class="tp-tic"><b>${poder()}</b><span>PODER</span></div><div class="tp-rep"><span>FÔLEGO DE HOJE</span><b>${P.fol}/20</b><small>Cada refino ou criação gasta 1 e aumenta a chance de devolver material. Volta todo dia e não é vendido.</small></div></div>
      <h3 class="of-h">EQUIPAMENTOS E FERRAMENTAS</h3><ul class="of-lista">${gasto.map(k => `<li><i>${O.ITENS[k].i}</i><div><b>${esc(nome(k))} · nível ${TIER[k]}</b><small>${resta(k) ? `Durabilidade ${resta(k)}/${durMax(k)}` : 'QUEBRADO: não funciona até consertar'}</small><div class="md-barra"><s style="width:${resta(k) / durMax(k) * 100}%"></s></div></div>${P.dur[k] ? `<button type="button" class="b-ouro ma-cons" data-k="${k}">CONSERTAR · ${custo(k)} TIC</button>` : ''}</li>`).join('') || '<li>Nenhum ainda. Fale com o Kasseki e com o Igor.</li>'}</ul>
      <p class="m-nota">Conserte perto da Forja ou da Oficina. Nada some ao quebrar. Para vender sua última peça, conserte antes.</p>
      <h3 class="of-h">MAESTRIA</h3><ul class="of-lista">${Object.entries(MA).map(([f, [n, i, d]]) => { const l = mNv(f), x = P.ma[f] || 0, a = 12 * l * l, b = 12 * (l + 1) * (l + 1); return `<li><i>${i}</i><div><b>${n} · ${l}/20</b><small>${d} por nível${l < 20 ? ` · faltam ${b - x}` : ''}</small><div class="md-barra"><s style="width:${l >= 20 ? 100 : (x - a) / (b - a) * 100}%"></s></div></div></li>`; }).join('')}</ul>
      <h3 class="of-h">FERRAMENTAS</h3><p class="m-nota">Picareta, machado e foice dão +5% de coleta em dobro por nível; a faca dá +6% de chance de pele e seda. Nas ilhas, o recurso de nível 2 pede ferramenta de nível 1, o de nível 3 pede nível 2, e o de nível 4 pede nível 3.</p>`, el => {
      el.querySelectorAll('.ma-cons').forEach(b => b.onclick = () => { b.disabled = true; J.moch('conserta', { item: b.dataset.k }, r => { if (r.erro) J.anuncia({ titulo: 'CONSERTO', texto: r.erro, dur: 5000 }); aba(); }); });
    });
  }
  let bP = null;
  setInterval(() => {
    const barra = document.querySelector('.jogo-barra');
    if (barra && !bP) { bP = document.createElement('button'); bP.type = 'button'; bP.className = 'jb'; bP.setAttribute('aria-label', 'Poder, ferramentas e maestria'); bP.innerHTML = '<i>⚔️</i><span></span>'; bP.onclick = aba; barra.insertBefore(bP, barra.querySelector('#jb-falar')); }
    if (bP) { bP.hidden = !S.on; if (S.on) bP.querySelector('span').textContent = 'PODER ' + poder(); }
  }, 500);
  // avisa quando algo quebra ou um material volta
  const quebrou = new Set();
  J.aoMsg.push(m => {
    if (!m.prog || !S.perfil) return;
    Object.keys(TIER).forEach(k => { if (inv()[k] > 0 && resta(k) <= 0) { if (!quebrou.has(k)) { quebrou.add(k); J.anuncia({ titulo: 'QUEBROU!', texto: `${nome(k)} precisa de conserto na Forja ou na Oficina.`, dur: 6000 }); } } else quebrou.delete(k); });
    const d = Object.entries(m.voltou || {}); if (d.length) J.anuncia({ titulo: 'MATERIAL DEVOLVIDO', texto: d.map(([k, n]) => `${n} ${O.ITENS[k].i} ${nome(k)}`).join(' · '), dur: 4000 });
  });
  window.IlhaMaestria = { abrir: aba, TIER, TOOL, PODER, poder, usavel, get prog() { return P; } };
})();
