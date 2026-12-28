// Foto do elenco como fundo da abertura + botões "História do clube" e "Hino do clube"
(() => {
  const h1 = document.querySelector('h1');
  if (!h1) return;
  const hero = h1.closest('section, header') || h1.parentElement;
  const css = `body{overflow-x:clip}
.oz-hero{position:relative;isolation:isolate}
.oz-fundo{position:absolute;z-index:-1;top:0;bottom:0;left:50%;width:100vw;transform:translateX(-50%);overflow:hidden;background:#09090b;pointer-events:none}
.oz-fundo img{position:absolute;inset:0;width:100%;height:100%;max-width:none;margin:0;object-fit:cover;object-position:center 25%;opacity:.6;filter:saturate(1.1)}
.oz-fundo i{position:absolute;width:70%;height:65%;border-radius:50%;filter:blur(50px)}
.oz-fundo i:nth-of-type(1){left:-20%;bottom:-10%;background:radial-gradient(closest-side,rgba(220,38,38,.55),transparent)}
.oz-fundo i:nth-of-type(2){right:-20%;bottom:-5%;background:radial-gradient(closest-side,rgba(153,27,27,.6),transparent)}
.oz-fundo i:nth-of-type(3){left:15%;bottom:-25%;background:radial-gradient(closest-side,#000,transparent)}
.oz-fundo::after{content:"";position:absolute;inset:0;background:linear-gradient(to bottom,rgba(9,9,11,.35),rgba(9,9,11,.15) 40%,#09090b),radial-gradient(ellipse at center,rgba(9,9,11,.5),rgba(9,9,11,.55))}
.oz-hero h1,.oz-hero p{text-shadow:0 2px 12px #000}
.oz-botoes{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;padding:24px 16px}
.oz-botoes a{padding:12px 24px;border-radius:999px;border:1px solid #dc2626;color:#fff;font-weight:700;text-decoration:none;background:#18181b}
.oz-botoes a:first-child,.oz-botoes a:hover{background:#dc2626}
@media (prefers-reduced-motion:no-preference){
.oz-fundo i{animation:oz-fumaca 14s ease-in-out infinite alternate}
.oz-fundo i:nth-of-type(2){animation-delay:-7s}
.oz-fundo i:nth-of-type(3){animation-duration:19s}
@keyframes oz-fumaca{to{transform:translate(18%,-18%) scale(1.25);opacity:.6}}}`;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);

  hero.classList.add('oz-hero');
  hero.insertAdjacentHTML('afterbegin', '<div class="oz-fundo" aria-hidden="true"><img src="elenco.webp" alt=""><i></i><i></i><i></i></div>');

  const botoes = document.createElement('div');
  botoes.className = 'oz-botoes';
  botoes.innerHTML = '<a href="historia.html">História do clube</a><a href="hino.mp4">Hino do clube</a>';
  hero.after(botoes);

  // Enquanto o hino.mp4 não existir, avisa em vez de abrir uma página de erro
  botoes.lastElementChild.addEventListener('click', async e => {
    e.preventDefault();
    const link = e.currentTarget;
    try {
      if ((await fetch('hino.mp4', { method: 'HEAD', cache: 'no-store' })).ok) return void (location.href = 'hino.mp4');
    } catch {}
    link.textContent = 'Hino em breve';
  });
})();
