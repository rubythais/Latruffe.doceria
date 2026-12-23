/* NAVEGAÇÃO, SCROLL SUAVE E TEXTOS ANIMADOS */
{
  const $ = id => document.getElementById(id);
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  history.scrollRestoration = 'manual';

  /* Lenis suaviza a roda do mouse; o GSAP dita o ritmo para tudo andar junto */
  let lenis = null;
  if (!calmo) {
    lenis = new Lenis({ lerp: 0.09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const irPara = (y, ja) => (lenis ? lenis.scrollTo(y, { immediate: !!ja, force: true, duration: 1.4 }) : scrollTo(0, typeof y === 'number' ? y : y.getBoundingClientRect().top + scrollY));

  /* ---------- vitrine: textos de cada categoria ---------- */
  $('sabores').innerHTML = CATEGORIAS.map(c => {
    const min = Math.min(...ITENS.filter(i => i.cat === c.id).map(i => i.preco));
    return `<article class="sabor"><h3>${c.nome}</h3><p>${c.texto} A partir de ${reais(min).replace(' ', '\u00a0')}.</p><a class="botao" href="#g-${c.id}">Pedir ${c.nome.toLowerCase()}</a></article>`;
  }).join('');
  const NOMES = { brigadeiros: 'Brigadeiros em forminhas', tortas: 'Torta com merengue maçaricado', bolos: 'Bolo com chantilly e framboesas', finos: 'Docinhos de festa em um prato', trufas: 'Trufas e bombons vistos de cima' };
  $('fotos').innerHTML = CATEGORIAS.map(c => `<figure><img src="assets/fotos/${c.id}.webp" alt="${NOMES[c.id]}"></figure>`).join('');
  const fotos = [...$('fotos').children];
  $('pontos').innerHTML = CATEGORIAS.map((c, i) => `<button type="button" data-i="${i}" aria-label="${c.nome}">${c.nome}</button>`).join('');
  const sabores = [...document.querySelectorAll('.sabor')], pontos = [...$('pontos').children];
  let atual = -1;
  function mostrarSabor(i) {
    if (i === atual) return;
    const desce = i > atual;
    sabores.forEach((s, k) => {
      gsap.killTweensOf([s, s.children]);
      if (k === i) {
        gsap.set(s, { autoAlpha: 1 });
        gsap.fromTo(s.children, { y: desce ? 60 : -60, opacity: 0 }, { y: 0, opacity: 1, duration: calmo ? 0 : 0.5, stagger: 0.06, ease: 'power3.out' });
      } else gsap.to(s, { autoAlpha: 0, duration: calmo ? 0 : 0.18 });
      k === i ? pontos[k].setAttribute('aria-current', 'true') : pontos[k].removeAttribute('aria-current');
    });
    atual = i;
  }
  Cena.aoMudar = (i, p, giro) => {
    // cada foto sobe por cima da anterior como uma cortina, enquanto a imagem recua
    fotos.forEach((f, k) => {
      const r = k ? Math.min(1, Math.max(0, giro - k + 1)) : 1;
      f.style.clipPath = `inset(${(1 - r) * 100}% 0 0 0)`;
      f.style.visibility = r > 0 && giro - k < 1 ? 'visible' : 'hidden';
      const vida = Math.min(1, Math.max(0, p * 5 - k + 0.4));
      f.firstChild.style.transform = `translateY(${(1 - r) * 22}%) scale(${1.24 - 0.2 * vida})`;
    });
    mostrarSabor(i);
    pontos.forEach((b, k) => b.style.setProperty('--p', Math.min(1, Math.max(0, p * 5 - k)).toFixed(3)));
  };
  $('pontos').onclick = e => { const b = e.target.closest('button'); if (b) irPara(Cena.alvoVitrine(+b.dataset.i)); };

  /* ---------- história: palavras acendem com o scroll ---------- */
  const fala = $('fala');
  fala.innerHTML = fala.textContent.split(' ').map(p => `<i>${p}</i>`).join(' ');
  gsap.to('#fala i', { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '#historia', start: 'top 20%', end: 'bottom 130%', scrub: true } });

  /* ---------- mascote: surge atrás do balcão e chovem brigadeiros ---------- */
  const queda = () => -innerHeight * 0.95;
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#historia', start: 'top 60%', end: 'bottom 125%', scrub: true, invalidateOnRefresh: true } })
    .fromTo('#dono', { yPercent: 104, rotation: -5 }, { yPercent: 0, rotation: 0, duration: 3, ease: 'power2.out' }, 0)
    // um cai na bandeja e ele balança com o peso
    .fromTo('#cai-bandeja', { y: queda, rotation: -300 }, { y: 0, rotation: 0, duration: 2, ease: 'power1.in' }, 3.2)
    .to('#dono', { rotation: -1.6, duration: 0.3, ease: 'power1.out' }, 5.2)
    .to('#dono', { rotation: 0, duration: 0.6, ease: 'power1.inOut' }, 5.5)
    // os outros quicam no balcão
    .fromTo('.solto', { y: queda, rotation: 260 }, { y: 0, rotation: 0, duration: 1.8, ease: 'power1.in', stagger: 1 }, 5.4)
    .to('.solto', { y: -46, rotation: -14, duration: 0.45, ease: 'power1.out', stagger: 1 }, 7.2)
    .to('.solto', { y: 0, rotation: 0, duration: 0.45, ease: 'power1.in', stagger: 1 }, 7.65);
  // no celular o balcão tem a altura do texto
  const medirBalcao = () => $('historia').style.setProperty('--conto', $('conto').offsetHeight + 'px');
  addEventListener('resize', medirBalcao);

  /* ---------- textos que respondem ao scroll ---------- */
  const mover = (alvo, de, ate, st) => gsap.fromTo(alvo, de, { ...ate, ease: 'none', scrollTrigger: { scrub: true, ...st } });
  mover('.abre-pe', { opacity: 1, y: 0 }, { opacity: 0, y: -80 }, { trigger: '#abertura', start: 'top top', end: '45% top' });
  mover('#corte-tit', { opacity: 0 }, { opacity: 1 }, { trigger: '#corte', start: '14% top', end: '24% top' });
  mover('#faixa-a', { x: 0 }, { x: () => -innerWidth * 0.7 }, { trigger: '.faixa', start: 'top bottom', end: 'bottom top', invalidateOnRefresh: true });
  mover('#faixa-b', { x: 0 }, { x: () => innerWidth * 0.55 }, { trigger: '.faixa', start: 'top bottom', end: 'bottom top', invalidateOnRefresh: true });
  // serviços: a linha enche de cor quando passa pelo meio da tela e esvazia ao sair
  document.querySelectorAll('.servicos li').forEach(li =>
    gsap.timeline({ scrollTrigger: { trigger: li, start: 'top 82%', end: 'bottom 12%', scrub: true } })
      .fromTo(li, { '--c': 0 }, { '--c': 1, duration: 3, ease: 'none' })
      .to(li, { '--c': 1, duration: 4 })
      .to(li, { '--c': 0, duration: 3, ease: 'none' }));
  mover('.final p', { scale: 0.6 }, { scale: 1 }, { trigger: '.final', start: 'top bottom', end: 'top 30%' });

  /* ---------- menu some ao descer e volta ao subir ---------- */
  let yMenu = 0;
  addEventListener('scroll', () => {
    if (Math.abs(scrollY - yMenu) < 6) return;
    $('topo').classList.toggle('some', scrollY > yMenu && scrollY > 160);
    yMenu = scrollY;
  }, { passive: true });

  /* ---------- duas páginas pelo #endereço ---------- */
  const com3d = Cena.iniciar();
  if (!com3d) Cena.aoMudar(0, 0, 0);
  let pagina = null, yInicio = 0;

  function trocar(nova, alvo) {
    pagina = nova;
    document.body.dataset.pagina = nova;
    $('pag-inicio').hidden = nova !== 'inicio';
    $('pag-pedidos').hidden = nova !== 'pedidos';
    document.querySelectorAll('[data-nav]').forEach(a => (a.dataset.nav === nova ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    document.title = nova === 'inicio' ? 'La Truffe Doceria Artesanal' : 'Fazer pedido | La Truffe';
    Pedidos.abrir(false);
    if (lenis) lenis.resize();
    Cena.ligar(nova === 'inicio');
    medirBalcao();
    ScrollTrigger.refresh();
    irPara(alvo || (nova === 'inicio' ? yInicio : 0), true);
    yMenu = scrollY;
    $('topo').classList.remove('some');
  }

  function rota() {
    const h = location.hash.slice(1);
    const nova = h === 'pedidos' || h.startsWith('g-') ? 'pedidos' : 'inicio';
    const alvo = h.startsWith('g-') ? $(h) : null;
    if (nova === pagina) return alvo ? irPara(alvo) : h ? irPara(0) : null;
    if (pagina === 'inicio') yInicio = scrollY;
    if (pagina === null || calmo) return trocar(nova, alvo);
    // cortina de chocolate entre as páginas
    gsap.timeline()
      .fromTo('#cortina', { yPercent: -101 }, { yPercent: 0, duration: 0.45, ease: 'power3.in' })
      .add(() => trocar(nova, alvo))
      .to('#cortina', { yPercent: 101, duration: 0.55, ease: 'power3.out' }, '+=0.05')
      .set('#cortina', { yPercent: -101 });
  }
  // links com # são tratados aqui, inclusive quando o endereço já é o mesmo
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href') !== '#conteudo') {
      e.preventDefault();
      if (location.hash !== a.getAttribute('href')) location.hash = a.getAttribute('href');
      else rota();
    }
    const b = e.target.closest('[data-ir]');
    if (b) irPara($(b.dataset.ir).offsetTop + innerHeight * 1.7);
  });
  addEventListener('hashchange', rota);

  Pedidos.iniciar();
  rota();
  document.fonts.ready.then(() => { medirBalcao(); Cena.medir(); ScrollTrigger.refresh(); });
}
