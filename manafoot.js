// Integração Oztra x ManaFoot: preenche as seções #ultimo-jogo e #partidas e cria a #classificacao
(() => {
  const FONTES = ['https://raw.githubusercontent.com/Kolloxz/oztra/main/dados.json', 'dados.json'];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const quando = d => new Date(d).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const escudo = t => t.escudo && t.escudo.startsWith('/api/escudos/')
    ? `<img class="mf-esc" src="https://manafoot.com.br${esc(t.escudo)}" alt="" loading="lazy">`
    : `<span class="mf-esc">${esc(t.sigla)}</span>`;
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

  function desenhar(d) {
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
