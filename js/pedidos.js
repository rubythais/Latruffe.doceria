/* PEDIDOS: cardápio, carrinho e mensagem do WhatsApp */
window.Pedidos = (() => {
  const $ = id => document.getElementById(id);
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CHAVE = 'latruffe_cart', RASCUNHO = 'latruffe_dados';
  let carrinho = {};
  const guardar = (loja, k, v) => { try { loja().setItem(k, JSON.stringify(v)); } catch (e) {} };
  const buscar = (loja, k) => { try { return JSON.parse(loja().getItem(k)) || {}; } catch (e) { return {}; } };
  const local = () => localStorage, sessao = () => sessionStorage;

  const item = id => ITENS.find(i => i.id === id);
  const lista = () => ITENS.filter(i => carrinho[i.id]);
  const quantos = () => lista().reduce((s, i) => s + carrinho[i.id], 0);
  const total = () => lista().reduce((s, i) => s + i.preco * carrinho[i.id], 0);

  const controle = i => `<div class="qtd"><button type="button" data-a="-" data-id="${i.id}" aria-label="Tirar um: ${i.nome}">−</button><span aria-label="Quantidade">${carrinho[i.id]}</span><button type="button" data-a="+" data-id="${i.id}" aria-label="Colocar mais um: ${i.nome}">+</button></div>`;

  function montarCardapio() {
    $('abas').innerHTML = CATEGORIAS.map(c => `<a href="#g-${c.id}" data-g="${c.id}">${c.nome}</a>`).join('');
    $('cardapio').innerHTML = CATEGORIAS.map(c => `<section class="grupo" id="g-${c.id}"><h2>${c.nome}</h2><div class="itens">${
      ITENS.filter(i => i.cat === c.id).map(i => `<article class="item" style="--cor:${c.cor}"><div class="prato"><img src="assets/fotos/${i.id}.webp" alt="" loading="lazy" width="196" height="196"></div><h3>${i.nome}</h3><p>${i.desc}</p><footer><span class="preco">${reais(i.preco)}</span><span id="ctl-${i.id}"></span></footer></article>`).join('')
    }</div></section>`).join('');
  }

  function desenhar() {
    ITENS.forEach(i => {
      $('ctl-' + i.id).innerHTML = carrinho[i.id] ? controle(i) : `<button type="button" class="add" data-a="+" data-id="${i.id}" aria-label="Adicionar ${i.nome}">Adicionar</button>`;
    });
    const n = quantos();
    $('selo').hidden = $('barra').hidden = !n;
    $('selo').textContent = n;
    $('barra').innerHTML = `<span>Ver pedido (${n})</span><span>${reais(total())}</span>`;
    $('form').hidden = !n;
    $('linhas').innerHTML = n
      ? lista().map(i => `<div class="linha"><img src="assets/fotos/${i.id}.webp" alt=""><b>${i.nome}</b><span>${reais(i.preco * carrinho[i.id])}</span>${controle(i)}<button type="button" class="tira" data-a="x" data-id="${i.id}" aria-label="Remover ${i.nome}">Remover</button></div>`).join('') + `<div class="total"><span>Total, sem entrega</span><b>${reais(total())}</b></div>`
      : '<p class="vazio">Ainda não tem nada aqui. Toque em Adicionar no doce que quiser.</p>';
    guardar(local, CHAVE, carrinho);
    $('depois').hidden = true;
    ligarEnvio();
  }

  let relogio;
  function recado(texto, desfazer) {
    const r = $('recado');
    r.textContent = texto;
    if (desfazer) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = 'Desfazer';
      b.onclick = () => { desfazer(); r.classList.remove('on'); };
      r.append(b);
    }
    r.classList.add('on');
    clearTimeout(relogio);
    relogio = setTimeout(() => r.classList.remove('on'), desfazer ? 5000 : 1800);
  }

  // o doce voa do prato até o pedido
  function voar(botao) {
    const img = botao.closest('.item')?.querySelector('img');
    const alvo = [$('barra'), $('com-tit')].find(e => e.offsetParent !== null || getComputedStyle(e).position === 'fixed' && getComputedStyle(e).display !== 'none') || $('selo');
    if (!img || calmo) return;
    const a = img.getBoundingClientRect(), b = alvo.getBoundingClientRect();
    const v = img.cloneNode();
    v.className = 'voa';
    v.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(v);
    const dx = b.left + Math.min(80, b.width / 2) - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    gsap.timeline({ onComplete: () => v.remove() })
      .to(v, { x: dx, duration: 0.65, ease: 'power1.in' }, 0)
      .to(v, { y: dy, duration: 0.65, ease: 'back.in(1.4)' }, 0)
      .to(v, { scale: 0.2, rotation: 200, duration: 0.65, ease: 'power2.in' }, 0);
  }

  function clique(e) {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const { id, a } = b.dataset, i = item(id), antes = carrinho[id] || 0;
    const noCarrinho = !!b.closest('.comanda');
    if (a === '+') { if (!antes) voar(b); carrinho[id] = antes + 1; }
    else if (a === '-' && antes > 1) carrinho[id] = antes - 1;
    else {
      delete carrinho[id];
      recado(`${i.nome} saiu do pedido.`, () => { carrinho[id] = antes; desenhar(); });
    }
    desenhar();
    // devolve o foco para quem usa teclado
    const onde = noCarrinho ? $('linhas') : $('ctl-' + id);
    (onde.querySelector(`[data-id="${id}"][data-a="${a}"]`) || onde.querySelector(`[data-id="${id}"]`) || $('com-tit')).focus({ preventScroll: true });
  }

  /* ---------- formulário ---------- */
  const dados = () => Object.fromEntries(new FormData($('form')));
  function mensagem() {
    const d = dados();
    return [
      'Olá! Gostaria de fazer um pedido na La Truffe.', '',
      ...lista().map(i => `${carrinho[i.id]}x ${i.nome}: ${reais(i.preco * carrinho[i.id])}`), '',
      `Total: ${reais(total())}`, `Nome: ${d.nome.trim()}`, `Pagamento: ${d.pagamento || ''}`, `Recebimento: ${d.entrega || ''}`,
      ...(d.entrega === 'Entrega' ? [`Endereço: ${d.endereco.trim()}`] : []),
      ...(d.obs.trim() ? [`Observações: ${d.obs.trim()}`] : [])
    ].join('\n');
  }
  const ligarEnvio = () => ($('enviar').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem())}`);

  const REGRAS = {
    nome: d => !d.nome.trim() && 'Escreva seu nome para a loja saber de quem é o pedido.',
    entrega: d => !d.entrega && 'Escolha retirada ou entrega.',
    endereco: d => d.entrega === 'Entrega' && !d.endereco.trim() && 'Escreva rua, número e bairro.',
    pagamento: d => !d.pagamento && 'Escolha uma forma de pagamento.'
  };
  function conferir(campo) {
    const erro = REGRAS[campo](dados()) || '';
    $('e-' + campo).textContent = erro;
    if ($(campo)) $(campo).setAttribute('aria-invalid', !!erro);
    return !erro;
  }
  function mudou(e) {
    $('cx-end').hidden = dados().entrega !== 'Entrega';
    if (e && REGRAS[e.target.name] && $('e-' + e.target.name).textContent) conferir(e.target.name);
    guardar(sessao, RASCUNHO, dados());
    ligarEnvio();
  }

  function abrir(sim) {
    const c = $('comanda');
    const gaveta = getComputedStyle($('fechar')).display !== 'none';
    c.classList.toggle('aberta', sim);
    if (!gaveta) return;
    document.documentElement.style.overflow = sim ? 'hidden' : '';
    if (sim) $('com-tit').focus({ preventScroll: true });
    else if (!$('barra').hidden) $('barra').focus({ preventScroll: true });
  }

  function iniciar() {
    const salvo = buscar(local, CHAVE);
    ITENS.forEach(i => { const n = parseInt(salvo[i.id], 10); if (n > 0) carrinho[i.id] = n; });
    montarCardapio();
    const d = buscar(sessao, RASCUNHO);
    ['nome', 'endereco', 'obs'].forEach(k => { if (typeof d[k] === 'string') $(k).value = d[k]; });
    document.querySelectorAll('#form [type=radio]').forEach(x => (x.checked = d[x.name] === x.value));
    mudou();
    desenhar();
    $('pag-pedidos').addEventListener('click', clique);
    $('form').addEventListener('input', mudou);
    $('form').addEventListener('submit', e => { e.preventDefault(); $('enviar').click(); });
    $('barra').onclick = () => abrir(true);
    $('fechar').onclick = () => abrir(false);
    addEventListener('keydown', e => e.key === 'Escape' && $('comanda').classList.contains('aberta') && abrir(false));
    $('enviar').addEventListener('click', e => {
      const ruins = Object.keys(REGRAS).filter(k => !conferir(k));
      if (ruins.length) {
        e.preventDefault();
        ($(ruins[0]) || $('f-' + ruins[0]).querySelector('input')).focus();
        return;
      }
      ligarEnvio();
      $('depois').hidden = false;
    });
    $('novo').onclick = () => {
      const antes = { ...carrinho };
      carrinho = {};
      desenhar();
      abrir(false);
      recado('Pedido limpo.', () => { carrinho = antes; desenhar(); });
    };
    // marca na barra a categoria que está na tela
    const obs = new IntersectionObserver(es => es.forEach(x => {
      if (!x.isIntersecting) return;
      document.querySelectorAll('#abas a').forEach(a => {
        const eu = 'g-' + a.dataset.g === x.target.id;
        eu ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
        if (eu) $('abas').scrollTo({ left: a.offsetLeft - 40, behavior: calmo ? 'auto' : 'smooth' });
      });
    }), { rootMargin: '-25% 0px -70%' });
    document.querySelectorAll('.grupo').forEach(g => obs.observe(g));
  }
  return { iniciar, abrir };
})();
