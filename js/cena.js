/* ==========================================================================
   CENA 3D GUIADA PELO SCROLL
   Ideia central: um único <canvas> fixo na tela. A cada quadro lemos onde a
   página está e calculamos, para cada seção, três números de 0 a 1:
     entra = a seção subindo para a tela
     p     = progresso enquanto o quadro está preso (sticky)
     sai   = a seção indo embora por cima
   Tudo (posição, giro, abertura) é função desses números. Por isso a animação
   anda para frente ao descer e volta igualzinha ao subir.
   ========================================================================== */
window.Cena = (() => {
  const T = THREE;
  const $ = id => document.getElementById(id);
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const faixa = (p, a, b) => limitar((p - a) / (b - a));           // recorta um trecho do progresso
  const suave = t => t * t * (3 - 2 * t);
  const mistura = (a, b, t) => a + (b - a) * t;

  let r, cena, cam, secoes = {}, V = {}, ativo = false, sujo = true, wIni = 0;
  let trufa, brig;
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const cores = CATEGORIAS.map(c => new T.Color(c.cor));
  const cFundo = new T.Color(), cAux = new T.Color();
  const COR = { verde: new T.Color('#547c30'), choc: new T.Color('#2e1710'), pist: new T.Color('#cfe29a'), mata: new T.Color('#2c4519') };

  function medir() {
    const w = innerWidth, h = $('palco3d').clientHeight || innerHeight;
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    r.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    V.h = 2 * Math.tan((cam.fov * Math.PI) / 360) * cam.position.z;
    V.w = V.h * cam.aspect;
    V.pe = w <= 760 || w / h <= 0.9;             // tela em pé (celular)
    V.tela = innerHeight;
    V.canvas = h;
    ['abertura', 'corte', 'rolar', 'vitrine', 'historia'].forEach(id => {
      const b = $(id).getBoundingClientRect();
      secoes[id] = { topo: b.top + scrollY, alt: b.height };
    });
    sujo = true;
  }

  function ler(id) {
    const s = secoes[id], y = scrollY, h = V.tela;
    return {
      entra: limitar((y + h - s.topo) / h),
      p: limitar((y - s.topo) / Math.max(1, s.alt - h)),
      sai: limitar((y - (s.topo + s.alt - h)) / h)
    };
  }
  // acompanha a página: sobe junto com a seção ao entrar e ao sair
  const deriva = s => (s.sai - (1 - s.entra)) * V.h;

  /* ---------- cada cena ---------- */
  function cenaTrufa(a, c, t) {
    const visivel = c.sai < 1;
    trufa.visible = visivel;
    if (!visivel) return;
    const abre = suave(faixa(c.p, 0.16, 0.6));
    const junta = a.p;                           // 0 a 1 durante a abertura do site
    const raio0 = V.pe ? V.w * 0.29 : V.h * 0.235;
    const raio1 = V.pe ? V.w * 0.2 : V.h * 0.15;
    const cresce = Math.sin(Math.PI * faixa(a.p, 0, 1)) * 0.25;
    const e = mistura(raio0 * (1 + cresce), raio1, suave(faixa(c.p, 0, 0.35)));
    trufa.scale.setScalar(e);
    const x1 = V.pe ? -V.w * 0.2 : V.w * 0.045;
    trufa.position.set(
      mistura(0, x1, suave(faixa(c.p, 0, 0.35))),
      mistura(V.pe ? -V.h * 0.07 : -V.h * 0.1, V.pe ? -V.h * 0.04 : 0, suave(junta)) + c.sai * V.h + (calmo ? 0 : Math.sin(t * 1.1) * 0.05 * (1 - abre)),
      0
    );
    const { topo, base, ganache } = trufa.userData;
    trufa.rotation.set(0.28 + mouse.sy * 0.2, -0.5 + a.p * 2.4 + c.p * 3.4 + mouse.sx * 0.35, mistura(-0.22, 0, abre));
    topo.position.y = abre * 1.25;
    base.position.y = -abre * 1.25;
    topo.rotation.z = -abre * 0.16;
    ganache.rotation.y = c.p * 5;
    const pulsa = suave(faixa(c.p, 0.3, 0.6));
    ganache.scale.setScalar(1 + pulsa * 0.12);
  }

  let grudadosAntes = -1;
  function cenaRolar(s) {
    brig.visible = s.entra > 0 && s.sai < 1;
    if (!brig.visible) return;
    const e = V.pe ? V.w * 0.23 : V.h * 0.24;
    const x0 = -V.w / 2 - e * 0.2, x1 = V.pe ? V.w * 0.08 : V.w * 0.2;
    const x = mistura(x0, x1, s.p);
    brig.scale.setScalar(e);
    brig.position.set(x, deriva(s) - V.h * 0.02, 0);
    // rolar sem patinar: ângulo = distância / raio
    brig.rotation.z = -(x - x0) / e * 1.6;
    brig.rotation.x = 0.25;
    const n = brig.userData.cobrir(s.p * 1.02);
    if (n !== grudadosAntes) $('conta').textContent = grudadosAntes = n;
  }

  // vitrine: qual foto está à mostra (0 a 4). A troca acontece só no fim de cada trecho
  let indice = 0;
  function trocaVitrine(p) {
    const f = p * 5, i = Math.min(4, Math.floor(f)), resto = f - i;
    const giro = i >= 4 ? 4 : i + suave(faixa(resto, 0.6, 1));
    indice = Math.min(4, Math.round(giro));
    return giro;
  }

  /* ---------- fundo, letras e calda ---------- */
  function camadas(a, c, ro, v, h, giro) {
    // letras da marca se abrem para dar passagem à trufa
    const k = suave(a.p);
    const letras = $('letras').style;
    letras.visibility = c.p > 0.2 ? 'hidden' : 'visible';
    if (c.p <= 0.2) {
      const d = k * innerWidth * 0.3;
      $('l-la').style.transform = V.pe ? `translateX(${-d}px)` : `translateX(${-d * 0.7}px) scaleY(1.22)`;
      $('l-truffe').style.transform = V.pe ? `translateX(${d}px)` : `translateX(${d}px) scaleY(1.22)`;
    }
    // calda de chocolate escorre de cima até cobrir a tela
    const desce = faixa(a.p * 0.45 + c.p, 0.12, 0.62);
    const cheia = desce >= 1;
    $('calda').style.transform = `translateY(${mistura(-134, 0, desce)}%)`;
    $('calda').style.visibility = cheia || desce <= 0 ? 'hidden' : 'visible';

    // cor do fundo
    if (!cheia) cFundo.copy(COR.verde);
    else {
      cFundo.copy(COR.choc).lerp(COR.pist, suave(faixa(ro.entra, 0.1, 0.75)));
      if (v.entra > 0) {
        const i = Math.floor(giro), f = giro - i;
        cAux.copy(cores[i]).lerp(cores[Math.min(4, i + 1)], suave(f));
        cFundo.lerp(cAux, suave(faixa(v.entra, 0.1, 0.75)));
      }
      if (h.entra > 0) cFundo.lerp(COR.mata, suave(faixa(h.entra, 0.1, 0.75)));
    }
    $('fundo').style.backgroundColor = cFundo.getStyle();

    // frase gigante passa no sentido contrário ao brigadeiro
    const l = $('letreiro');
    const mostra = Math.min(faixa(ro.entra, 0.6, 1), 1 - faixa(ro.sai, 0, 0.5));
    l.style.opacity = mostra;
    if (mostra > 0) l.style.transform = `translateX(${mistura(innerWidth * 0.9, -l.scrollWidth * 0.93, ro.p * 0.86 + ro.entra * 0.07 + ro.sai * 0.07)}px)`;
  }

  // etiquetas da trufa: a altura vem da posição 3D de cada parte
  const pto = new T.Vector3();
  function etiquetas(c) {
    const lis = $('etiquetas').children;
    const partes = [[trufa.userData.topo, 0.55], [trufa.userData.ganache, 0], [trufa.userData.base, -0.55]];
    partes.forEach(([o, dy], i) => {
      const li = lis[i];
      const m = faixa(c.p, 0.42 + i * 0.09, 0.54 + i * 0.09);
      li.style.opacity = m;
      li.style.setProperty('--l', m);
      if (!m) return;
      pto.set(0, dy, 0);
      o.localToWorld(pto);
      pto.y -= c.sai * V.h;
      pto.project(cam);
      li.style.top = ((1 - pto.y) / 2) * V.canvas - 20 + 'px';
    });
  }

  /* ---------- quadro a quadro ---------- */
  let yAntes = -1, tinha = true;
  function quadro(ms) {
    if (!ativo) return;
    const t = ms / 1000;
    mouse.sx += (mouse.x - mouse.sx) * 0.07;
    mouse.sy += (mouse.y - mouse.sy) * 0.07;
    const h = ler('historia');
    // depois da história o fundo branco cobre tudo: não gasta bateria à toa
    if (h.sai >= 1 && !sujo) return;
    const parado = Math.abs(scrollY - yAntes) < 0.5 && Math.abs(mouse.x - mouse.sx) + Math.abs(mouse.y - mouse.sy) < 0.002;
    if (calmo && parado && !sujo) return;
    yAntes = scrollY;
    sujo = false;
    const a = ler('abertura'), c = ler('corte'), ro = ler('rolar'), v = ler('vitrine');
    cenaTrufa(a, c, t);
    cenaRolar(ro);
    const giro = trocaVitrine(v.p);
    camadas(a, c, ro, v, h, giro);
    if (c.entra > 0 && c.sai < 1) { cena.updateMatrixWorld(); etiquetas(c); }
    if (api.aoMudar) api.aoMudar(indice, v.p, giro);
    // só desenha o 3D enquanto houver doce na tela
    const tem = trufa.visible || brig.visible;
    if (tem || tinha) r.render(cena, cam);
    tinha = tem;
  }

  function iniciar() {
    try {
      r = new T.WebGLRenderer({ canvas: $('palco3d'), alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch (e) {
      document.documentElement.classList.add('sem3d');
      return false;
    }
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFSoftShadowMap;
    cena = new T.Scene();
    cam = new T.PerspectiveCamera(26, 1, 0.1, 100);
    cam.position.z = 20;
    cena.environment = Doces.estudio(r);
    Doces.luzes(cena, innerWidth < 760 ? 1024 : 2048);
    trufa = Doces.trufaAberta();
    brig = Doces.brigadeiroVivo(innerWidth < 760 ? 320 : 460);
    cena.add(trufa, brig);
    r.compile(cena, cam);                       // evita engasgo quando cada doce aparece
    medir();
    addEventListener('resize', () => {
      // no celular a barra do navegador muda só a altura: ignora para não pular
      if (innerWidth === wIni && matchMedia('(pointer: coarse)').matches) return;
      wIni = innerWidth;
      if (ativo) medir();
    });
    wIni = innerWidth;
    if (!calmo && matchMedia('(pointer: fine)').matches)
      addEventListener('pointermove', e => { mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = (e.clientY / innerHeight) * 2 - 1; });
    r.setAnimationLoop(quadro);
    return true;
  }

  const api = {
    iniciar,
    ligar(s) { ativo = s; if (s && r) medir(); },
    medir: () => r && medir(),
    aoMudar: null,
    // ponto da página em que a categoria i está de frente
    alvoVitrine: i => { const s = secoes.vitrine; return s.topo + (s.alt - V.tela) * ((i + 0.3) / 5); }
  };
  return api;
})();
