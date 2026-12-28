// Integração Oztra x ManaFoot: preenche as seções #ultimo-jogo e #partidas e cria a #classificacao
(() => {
  const FONTES = ['https://raw.githubusercontent.com/Kolloxz/oztra/main/dados.json', 'dados.json'];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const quando = d => new Date(d).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  // Escudos: usa a imagem enviada; sem ela, desenha a partir das opções do editor (aproximação)
  const cor = (c, p) => /^#[0-9a-f]{6}$/i.test(c) ? c : p;
  const FORMAS = {
    classico: 'M12 8H88V52Q88 80 50 96Q12 80 12 52Z', pontudo: 'M10 6L50 14L90 6V55L50 97L10 55Z',
    redondo: 'M50 5A45 45 0 1 1 49.9 5Z', pipa: 'M50 3L90 32L50 97L10 32Z', distintivo: 'M20 6H80L92 22L82 72L50 96L18 72L8 22Z',
    diamante: 'M50 3L95 50L50 97L5 50Z', quadrado: 'M10 10H90V90H10Z', hexagono: 'M50 3L91 27V73L50 97L9 73V27Z',
    triangulo: 'M5 10H95L50 96Z', vshield: 'M8 8H92L50 96Z' };
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const PADROES = {
    liso: () => '', faixa: c => `<path d="M0 38H100V60H0Z" fill="${c}"/>`,
    'tres-faixas': c => rep(3, i => `<path d="M0 ${24 + i * 22}H100v10H0Z" fill="${c}"/>`),
    barra: c => `<path d="M-5 80L80 -5L105 20L20 105Z" fill="${c}"/>`,
    diagonal: c => `<path d="M0 0L100 100V0Z" fill="${c}"/>`,
    chevron: c => `<path d="M0 30L50 58L100 30V52L50 80L0 52Z" fill="${c}"/>`,
    cruz: c => `<path d="M40 0H60V100H40ZM0 36H100V56H0Z" fill="${c}"/>`,
    circulo: c => `<circle cx="50" cy="48" r="28" fill="${c}"/>`,
    aros: c => `<circle cx="50" cy="48" r="32" fill="none" stroke="${c}" stroke-width="8"/><circle cx="50" cy="48" r="16" fill="none" stroke="${c}" stroke-width="6"/>`,
    'listras-v': c => rep(4, i => `<path d="M${10 + i * 24} 0h12V100h-12Z" fill="${c}"/>`),
    'listras-h': c => rep(4, i => `<path d="M0 ${12 + i * 24}H100v12H0Z" fill="${c}"/>`),
    quartos: c => `<path d="M50 0H100V50H50ZM0 50H50V100H0Z" fill="${c}"/>`,
    meio: c => `<path d="M50 0H100V100H50Z" fill="${c}"/>`,
    raios: c => rep(8, i => `<path d="M50 50L42 -30H58Z" fill="${c}" transform="rotate(${i * 45} 50 50)"/>`),
    degrade: (c, id) => `<linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}"/></linearGradient><path d="M0 0H100V100H0Z" fill="url(#${id}g)"/>` };
  const estrela = (x, y, r, c, pontas = 5) => `<path fill="${c}" d="M${rep(pontas * 2, i => {
    const a = Math.PI * i / pontas - Math.PI / 2, k = i % 2 ? r * .45 : r;
    return `${(x + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)} `; })}Z"/>`;
  const MASCOTES = {
    estrela: c => estrela(50, 46, 22, c), estrela8: c => estrela(50, 46, 22, c, 8),
    chama: c => `<path fill="${c}" d="M52 22C66 38 70 48 66 58A17 17 0 0 1 34 56C34 46 42 42 42 34C48 38 48 44 48 46C56 40 54 30 52 22Z"/>`,
    coroa: c => `<path fill="${c}" d="M30 62L26 32L40 46L50 26L60 46L74 32L70 62Z"/>`,
    bola: c => `<circle cx="50" cy="46" r="19" fill="${c}"/>${estrela(50, 46, 11, '#111111')}`,
    diamante: c => `<path fill="${c}" d="M36 32H64L74 44L50 70L26 44Z"/>`,
    relampago: c => `<path fill="${c}" d="M56 20L32 50H47L42 74L68 41H52Z"/>`,
    'raio-duplo': c => `<path fill="${c}" d="M46 22L28 48H39L35 70L56 42H44ZM68 22L50 48H61L57 70L78 42H66Z"/>`,
    tridente: c => `<path fill="none" stroke="${c}" stroke-width="6" d="M32 26V44Q32 54 50 54Q68 54 68 44V26M50 22V74"/>`,
    louros: c => `<path fill="none" stroke="${c}" stroke-width="7" stroke-dasharray="8 3" d="M40 68C22 58 22 36 32 24M60 68C78 58 78 36 68 24"/>`,
    ancora: c => `<path fill="none" stroke="${c}" stroke-width="6" d="M50 32V70M38 40H62M28 54Q30 70 50 70Q70 70 72 54"/><circle cx="50" cy="26" r="6" fill="none" stroke="${c}" stroke-width="5"/>`,
    castelo: c => `<path fill="${c}" d="M28 68V30H36V38H45V30H55V38H64V30H72V68H56V54H44V68Z"/>` };
  let n = 0;
  function desenho(t) {
    const d = t.desenho || { forma: 'classico', padrao: 'liso', texto: t.sigla, cor1: t.cor, cor2: t.cor2 };
    const id = 'mfc' + n++, forma = FORMAS[d.forma] || FORMAS.classico;
    const c1 = cor(d.cor1, '#c8102e'), c2 = cor(d.cor2, '#111111'), borda = d.borda === 'ouro' ? '#d4af37' : cor(d.contorno, '#0b0f0d');
    const masc = MASCOTES[d.mascote], texto = String(d.texto ?? t.sigla ?? '').slice(0, 5);
    const tam = Math.min(30, 24 * (Number(d.tamanhoTexto) || 1), 80 / Math.max(texto.length, 1));
    const faixa = String(d.faixa || '').slice(0, 16), estrelas = Math.min(5, Math.max(0, Number(d.estrelas) || 0));
    return `<svg class="mf-esc" viewBox="0 0 100 100" aria-hidden="true"><clipPath id="${id}"><path d="${forma}"/></clipPath>
<g clip-path="url(#${id})"><path d="M0 0H100V100H0Z" fill="${c1}"/>${(PADROES[d.padrao] || PADROES.liso)(c2, id)}</g>
<path d="${forma}" fill="none" stroke="${borda}" stroke-width="4"/>${masc ? masc(cor(d.corMascote, c2)) : ''}
${texto ? `<text x="50" y="${masc ? 78 : 56}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="${masc ? tam * .65 : tam}" fill="${cor(d.corTexto, '#ffffff')}" stroke="#000" stroke-opacity=".45" stroke-width="2.5" paint-order="stroke">${esc(texto)}</text>` : ''}
${faixa ? `<path d="M6 10H94V25H6Z" fill="${cor(d.corFaixa, '#0b0f0d')}"/><text x="50" y="21" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="${Math.min(10, 140 / faixa.length)}" fill="${cor(d.corTextoFaixa, '#ffffff')}">${esc(faixa)}</text>` : ''}
${rep(estrelas, i => estrela(50 + (i - (estrelas - 1) / 2) * 11, faixa ? 32 : 17, 5, '#f0c23a'))}</svg>`;
  }
  const escudo = t => t.escudo && t.escudo.startsWith('/api/escudos/')
    ? `<img class="mf-esc" src="https://manafoot.com.br${esc(t.escudo)}" alt="" loading="lazy">`
    : desenho(t);
  const mando = j => j.neutro ? 'Campo neutro' : j.emCasa ? 'Em casa' : 'Fora de casa';
  const info = j => `${esc(j.competicao)} · ${esc(j.detalhe)} · ${quando(j.apito)} · ${mando(j)}`;
  const RES = { V: 'Vitória', E: 'Empate', D: 'Derrota' };

  const css = `.mf{max-width:900px;margin:0 auto;padding:48px 16px;color:#f4f4f5;text-align:center}
.mf h2{margin:0 0 20px;font-size:1.8rem;color:#fff}
.mf-card{background:#18181b;border:1px solid #3f3f46;border-top:3px solid #dc2626;border-radius:12px;padding:16px;margin-bottom:12px}
.mf small{color:#a1a1aa}
.mf-jogo{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px;margin:12px 0;font-weight:700}
.mf-placar{font-size:2rem}
.mf-esc{width:48px;height:48px;object-fit:contain;display:inline-flex;align-items:center;justify-content:center;font-size:.7rem;font-weight:700}
.mf-jogo .mf-esc{display:flex;margin:0 auto 6px}
.mf-hoje{position:relative;z-index:2;box-sizing:border-box;width:min(300px,calc(100% - 24px));margin:20px auto;padding:14px;border-radius:14px;background:rgba(9,9,11,.82);border:1px solid #dc2626;box-shadow:0 0 24px rgba(220,38,38,.35);color:#fff;text-align:center;line-height:1.4}
.mf-hoje b{display:block;color:#ef4444;letter-spacing:.1em;font-size:.8rem}
.mf-hoje .mf-esc{width:40px;height:40px;vertical-align:middle}
.mf-hoje strong{display:block;font-size:1.4rem}
@media (min-width:1200px){.mf-hoje{position:absolute;top:16px;right:calc(50% - 50vw + 24px);width:240px;margin:0}}
.mf-rolagem{overflow-x:auto}
.mf table{width:100%;border-collapse:collapse;background:#18181b;font-size:.9rem;white-space:nowrap}
.mf th,.mf td{padding:8px 6px;border-bottom:1px solid #27272a;text-align:center}
.mf td.mf-nome{text-align:left}
.mf td .mf-esc{width:22px;height:22px;font-size:.5rem;vertical-align:middle;margin-right:6px}
.mf tr.mf-nos{background:#991b1b;font-weight:700}`;

  function montar(id, html, depois) {
    let secao = document.getElementById(id);
    if (!secao) {
      secao = document.createElement('section');
      secao.id = id;
      const ref = document.getElementById(depois);
      ref ? ref.after(secao) : document.body.append(secao);
    }
    let caixa = secao.querySelector(':scope > .mf');
    if (!caixa) {
      [...secao.children].forEach(f => f.style.setProperty('display', 'none', 'important'));
      caixa = document.createElement('div');
      caixa.className = 'mf';
      secao.append(caixa);
    }
    caixa.innerHTML = html;
  }

  const dia = d => new Date(d).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  const hora = d => new Date(d).toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' });

  function jogoDeHoje(d) {
    const h1 = document.querySelector('h1');
    if (!h1) return;
    const hero = h1.closest('section, header') || h1.parentElement;
    let box = hero.querySelector('.mf-hoje');
    if (!box) { box = document.createElement('aside'); box.className = 'mf-hoje'; hero.append(box); }
    const hoje = dia(Date.now());
    const jogos = [...d.proximos, ...d.resultados].filter(j => dia(j.apito) === hoje);
    box.innerHTML = '<b>JOGO DE HOJE</b>' + (jogos.map(j => `<div>${escudo(j.adversario)} ${esc(j.adversario.nome)}</div>
<strong>${j.placar ? `${esc(j.placar[0])} x ${esc(j.placar[1])}` : hora(j.apito)}</strong>
<small>${esc(j.competicao)} · ${mando(j)}${j.placar ? ' · encerrado' : ' · horário de Brasília'}</small>`).join('') || '<div>Sem jogo marcado para hoje</div>');
  }

  function desenhar(d) {
    jogoDeHoje(d);
    const u = d.resultados[0];
    montar('ultimo-jogo', `<h2>Última Partida</h2>` + (u ? `<div class="mf-card"><small>${info(u)}</small>
<div class="mf-jogo"><div>${escudo(d.clube)}${esc(d.clube.nome)}</div>
<div class="mf-placar">${esc(u.placar[0])} x ${esc(u.placar[1])}</div>
<div>${escudo(u.adversario)}${esc(u.adversario.nome)}</div></div>
<strong>${RES[u.resultado] || ''}</strong>${u.penaltis ? ' (decidido nos pênaltis)' : ''}</div>` +
      d.resultados.slice(1).map(j => `<div class="mf-card">${RES[j.resultado] || ''}: ${esc(d.clube.nome)} <strong>${esc(j.placar[0])} x ${esc(j.placar[1])}</strong> ${esc(j.adversario.nome)}<br><small>${info(j)}</small></div>`).join('')
      : '<p>Nenhuma partida disputada ainda.</p>'));

    montar('partidas', `<h2>Próximos Confrontos</h2>` + (d.proximos.map(j => `<div class="mf-card">${escudo(j.adversario)}<br>
<strong>${esc(j.adversario.nome)}</strong><br><small>${info(j)}</small></div>`).join('') || '<p>Nenhum jogo marcado.</p>'), 'ultimo-jogo');

    montar('classificacao', `<h2>Classificação · ${esc(d.divisao)}</h2><div class="mf-rolagem"><table>
<thead><tr>${['#', 'Clube', 'P', 'J', 'V', 'E', 'D', 'GP', 'GC', 'SG'].map(t => `<th>${t}</th>`).join('')}</tr></thead><tbody>
${d.tabela.map(t => `<tr${t.id === d.clube.id ? ' class="mf-nos"' : ''}><td>${esc(t.pos)}</td><td class="mf-nome">${escudo(t)}${esc(t.nome)}</td>
${['p', 'j', 'v', 'e', 'd', 'gp', 'gc', 'sg'].map(k => `<td>${esc(t[k])}</td>`).join('')}</tr>`).join('')}
</tbody></table></div><p><small>Dados do ManaFoot · última mudança em ${quando(d.atualizadoEm)}</small></p>`, 'partidas');
  }

  async function carregar() {
    for (const url of FONTES) {
      try {
        const r = await fetch(url, { cache: 'no-store' });
        if (r.ok) return desenhar(await r.json());
      } catch (e) { console.warn('ManaFoot:', e); }
    }
  }
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
  carregar();
  setInterval(carregar, 5 * 60 * 1000);
})();
