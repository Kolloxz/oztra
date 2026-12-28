// Foto do elenco na parte inicial do site, logo antes da seção "Último Jogo"
(() => {
  const css = `.oz-foto{position:relative;max-width:1100px;margin:32px auto;width:calc(100% - 24px);border-radius:16px;overflow:hidden;
border:1px solid rgba(220,38,38,.6);box-shadow:0 0 50px rgba(220,38,38,.3),0 20px 40px rgba(0,0,0,.6);background:#09090b}
.oz-foto img{display:block;width:100%;height:auto}
.oz-foto::after{content:"";position:absolute;inset:0;pointer-events:none;
background:linear-gradient(to top,rgba(9,9,11,.95),rgba(9,9,11,0) 30%),radial-gradient(ellipse at center,transparent 60%,rgba(0,0,0,.55)),linear-gradient(110deg,rgba(220,38,38,.18),transparent 40%,transparent 65%,rgba(220,38,38,.18))}
.oz-foto figcaption{position:absolute;left:0;right:0;bottom:0;z-index:1;padding:3% 16px;text-align:center;color:#fff;font-weight:900;letter-spacing:.08em;font-size:clamp(.8rem,3vw,1.8rem);text-shadow:0 2px 8px #000}
.oz-foto figcaption span{color:#ef4444}
@media (prefers-reduced-motion:no-preference){
.oz-foto{opacity:0;transform:translateY(30px);transition:opacity .9s,transform .9s}
.oz-foto.oz-vista{opacity:1;transform:none}
.oz-foto img{transform:scale(1.06);transition:transform 2.5s ease-out}
.oz-foto.oz-vista img{transform:none}
.oz-foto.oz-vista:hover img{transform:scale(1.03);transition-duration:.8s}}`;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);

  const foto = document.createElement('figure');
  foto.className = 'oz-foto';
  foto.innerHTML = '<img src="elenco.webp" width="1479" height="1063" alt="Elenco do Oztra posado no gramado, com o uniforme vermelho e preto"><figcaption>ELENCO OZTRA · <span>#GIGANTERUBRONEGRO</span></figcaption>';
  const alvo = document.getElementById('ultimo-jogo');
  if (!alvo) return;
  alvo.before(foto);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((itens, obs) => {
      if (itens[0].isIntersecting) { foto.classList.add('oz-vista'); obs.disconnect(); }
    }, { threshold: 0.1 }).observe(foto);
  } else foto.classList.add('oz-vista');
})();
