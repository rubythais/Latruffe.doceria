/* ==========================================================================
   La Truffe Doceria Artesanal — app logic
   Static single-page menu + cart + WhatsApp checkout.

   COMO EDITAR O CARDÁPIO:
   Basta alterar o array MENU_DATA abaixo (nome, descrição, preço, categoria).
   As fotos usadas são de bancos de imagem livres (Wikimedia Commons) — troque
   o campo "img" de uma categoria pela foto real do produto quando tiver.
   ========================================================================== */

const WHATSAPP_NUMBER = '5584991225789';

const CATEGORY_IMG = {
  'brigadeiros': 'https://commons.wikimedia.org/wiki/Special:FilePath/Brigadeiro.jpg?width=800',
  'tortas':      'https://commons.wikimedia.org/wiki/Special:FilePath/Lemon_Meringue_Tart.jpg?width=800',
  'bolos':       'https://commons.wikimedia.org/wiki/Special:FilePath/Chocolate_cake_(1).jpg?width=800',
  'doces-finos': 'https://commons.wikimedia.org/wiki/Special:FilePath/Petits_fours_2.JPG?width=800',
  'trufas':      'https://commons.wikimedia.org/wiki/Special:FilePath/Chocolate_truffles.png?width=800',
};

const CATEGORIES = [
  { id: 'brigadeiros', name: 'Brigadeiros Gourmet' },
  { id: 'tortas',       name: 'Tortas' },
  { id: 'bolos',        name: 'Bolos' },
  { id: 'doces-finos',  name: 'Doces Finos' },
  { id: 'trufas',       name: 'Trufas' },
];

const MENU_DATA = [
  // Brigadeiros Gourmet
  { id: 'b1', categoryId: 'brigadeiros', name: 'Brigadeiro Tradicional', desc: 'Chocolate ao leite cremoso com granulado belga.', price: 5.00 },
  { id: 'b2', categoryId: 'brigadeiros', name: 'Brigadeiro de Pistache', desc: 'Recheio de pistache com finas lascas por cima.', price: 6.50 },
  { id: 'b3', categoryId: 'brigadeiros', name: 'Brigadeiro de Ninho com Nutella', desc: 'Leite ninho cremoso com coração de Nutella.', price: 6.50 },
  { id: 'b4', categoryId: 'brigadeiros', name: 'Brigadeiro de Churros', desc: 'Canela e doce de leite em cada mordida.', price: 6.00 },

  // Tortas
  { id: 't1', categoryId: 'tortas', name: 'Torta de Limão Siciliano', desc: 'Base amanteigada, creme de limão e merengue maçaricado. Fatia individual.', price: 12.00 },
  { id: 't2', categoryId: 'tortas', name: 'Torta de Ninho com Morango', desc: 'Camadas de leite ninho, morango fresco e chantilly. Fatia individual.', price: 13.00 },
  { id: 't3', categoryId: 'tortas', name: 'Torta Holandesa', desc: 'Biscoito, doce de leite e chocolate meio amargo. Fatia individual.', price: 12.50 },

  // Bolos
  { id: 'c1', categoryId: 'bolos', name: 'Bolo de Chocolate com Brigadeiro', desc: 'Massa fofinha de chocolate com cobertura de brigadeiro. Serve de 8 a 10 pessoas.', price: 68.00 },
  { id: 'c2', categoryId: 'bolos', name: 'Bolo Red Velvet', desc: 'Massa aveludada com recheio de cream cheese. Serve de 8 a 10 pessoas.', price: 78.00 },
  { id: 'c3', categoryId: 'bolos', name: 'Bolo Naked Cake de Frutas Vermelhas', desc: 'Camadas de chantilly, frutas vermelhas frescas e geleia. Serve de 10 a 12 pessoas.', price: 95.00 },

  // Doces Finos
  { id: 'd1', categoryId: 'doces-finos', name: 'Cajuzinho', desc: 'Docinho de amendoim com açúcar cristal.', price: 4.50 },
  { id: 'd2', categoryId: 'doces-finos', name: 'Beijinho Gourmet', desc: 'Coco fresco com toque de leite condensado.', price: 5.00 },
  { id: 'd3', categoryId: 'doces-finos', name: 'Bem-Casado', desc: 'Massa fofinha recheada com doce de leite.', price: 4.00 },

  // Trufas
  { id: 'r1', categoryId: 'trufas', name: 'Trufa de Chocolate Belga', desc: 'Ganache cremoso envolto em chocolate belga.', price: 7.00 },
  { id: 'r2', categoryId: 'trufas', name: 'Trufa de Maracujá', desc: 'Recheio azedinho com cobertura de chocolate branco.', price: 7.00 },
  { id: 'r3', categoryId: 'trufas', name: 'Trufa de Café', desc: 'Ganache de café com finalização em cacau em pó.', price: 7.50 },
];

function getItemImg(item){ return CATEGORY_IMG[item.categoryId]; }
function findItem(id){ return MENU_DATA.find(i => i.id === id); }
function findCategory(id){ return CATEGORIES.find(c => c.id === id); }
function fmtPrice(n){ return 'R$ ' + n.toFixed(2).replace('.', ','); }

/* ==========================================================================
   State
   ========================================================================== */
let cart = {};          // { itemId: qty }
let currentCategoryId = null;
let currentItemId = null;
let detailQty = 1;
let customerData = { nome: '', pagamento: '', entrega: '', endereco: '', obs: '' };
let viewStack = [];

/* ==========================================================================
   Persistence
   ========================================================================== */
function saveCart(){
  try{ localStorage.setItem('latruffe_cart', JSON.stringify(cart)); } catch(e){}
}
function loadCart(){
  try{
    const raw = localStorage.getItem('latruffe_cart');
    if(raw) cart = JSON.parse(raw);
  } catch(e){ cart = {}; }
}

/* ==========================================================================
   Navigation
   ========================================================================== */
const FLOATING_CART_VIEWS = ['categories', 'items', 'detail'];

function showView(viewId, opts){
  opts = opts || {};
  const current = document.querySelector('.view.active');
  if(current && !opts.replace){
    viewStack.push(current.id.replace('view-', ''));
  }

  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById('view-' + viewId).classList.add('active');

  const header = document.getElementById('app-header');
  if(viewId === 'splash'){
    header.classList.remove('show');
  } else {
    header.classList.add('show');
  }

  const backBtn = document.getElementById('btn-back');
  backBtn.classList.toggle('invisible', viewStack.length === 0);

  const floatingCart = document.getElementById('floating-cart');
  floatingCart.classList.toggle('hidden', !FLOATING_CART_VIEWS.includes(viewId));

  window.scrollTo(0, 0);
}

function goBack(){
  const prev = viewStack.pop();
  if(prev){
    showView(prev, { replace: true });
  } else {
    showView('splash', { replace: true });
  }
}

/* ==========================================================================
   Toast
   ========================================================================== */
let toastTimer = null;
function showToast(msg){
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
}

/* ==========================================================================
   Cart operations
   ========================================================================== */
function cartCount(){
  return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
}
function cartTotal(){
  return Object.entries(cart).reduce((sum, [id, qty]) => {
    const item = findItem(id);
    return item ? sum + item.price * qty : sum;
  }, 0);
}
function addToCart(itemId, qty){
  cart[itemId] = (cart[itemId] || 0) + qty;
  saveCart();
  updateCartBadge();
}
function setQty(itemId, qty){
  if(qty <= 0){ delete cart[itemId]; }
  else { cart[itemId] = qty; }
  saveCart();
  updateCartBadge();
}
function updateCartBadge(){
  document.getElementById('cart-badge').textContent = cartCount();
}

/* ==========================================================================
   Render: Categories
   ========================================================================== */
function renderCategories(){
  const grid = document.getElementById('category-grid');
  grid.innerHTML = '';
  CATEGORIES.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'category-card';
    btn.innerHTML = `
      <img src="${CATEGORY_IMG[cat.id]}" alt="" loading="lazy">
      <span class="category-card-label">${cat.name}</span>
    `;
    btn.addEventListener('click', () => openCategory(cat.id));
    grid.appendChild(btn);
  });
}

function openCategory(catId){
  currentCategoryId = catId;
  renderItems(catId);
  showView('items');
}

/* ==========================================================================
   Render: Items list
   ========================================================================== */
function renderItems(catId){
  const cat = findCategory(catId);
  document.getElementById('items-title').textContent = cat.name;
  document.getElementById('items-subtitle').textContent = 'Toque em um item para ver os detalhes';

  const list = document.getElementById('item-list');
  list.innerHTML = '';

  MENU_DATA.filter(i => i.categoryId === catId).forEach(item => {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.innerHTML = `
      <img class="item-card-img" src="${getItemImg(item)}" alt="" loading="lazy">
      <div class="item-card-body">
        <div class="item-card-name">${item.name}</div>
        <p class="item-card-desc">${item.desc}</p>
        <div class="item-card-row">
          <span class="price">${fmtPrice(item.price)}</span>
          <button class="qty-add-btn" aria-label="Adicionar ${item.name} ao carrinho">+</button>
        </div>
      </div>
    `;
    card.querySelector('.item-card-img').addEventListener('click', () => openDetail(item.id));
    card.querySelector('.item-card-name').addEventListener('click', () => openDetail(item.id));
    card.querySelector('.qty-add-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      addToCart(item.id, 1);
      showToast(`${item.name} adicionado ✓`);
    });
    list.appendChild(card);
  });
}

/* ==========================================================================
   Render: Item detail
   ========================================================================== */
function openDetail(itemId){
  currentItemId = itemId;
  detailQty = 1;
  renderDetail();
  showView('detail');
}

function renderDetail(){
  const item = findItem(currentItemId);
  const wrap = document.getElementById('detail-content');
  wrap.innerHTML = `
    <img class="detail-img" src="${getItemImg(item)}" alt="${item.name}">
    <h1 class="detail-name">${item.name}</h1>
    <p class="detail-desc">${item.desc}</p>
    <div class="detail-price">${fmtPrice(item.price)}</div>
    <div class="stepper">
      <button class="stepper-btn" id="detail-minus" aria-label="Diminuir quantidade">–</button>
      <span class="stepper-value" id="detail-qty">${detailQty}</span>
      <button class="stepper-btn" id="detail-plus" aria-label="Aumentar quantidade">+</button>
    </div>
    <button class="btn btn-primary btn-lg btn-full" id="detail-add">Adicionar ao carrinho</button>
  `;
  document.getElementById('detail-minus').addEventListener('click', () => {
    if(detailQty > 1){ detailQty--; document.getElementById('detail-qty').textContent = detailQty; }
  });
  document.getElementById('detail-plus').addEventListener('click', () => {
    detailQty++; document.getElementById('detail-qty').textContent = detailQty;
  });
  document.getElementById('detail-add').addEventListener('click', () => {
    addToCart(item.id, detailQty);
    showToast(`${item.name} adicionado ✓`);
    goBack();
  });
}

/* ==========================================================================
   Render: Cart
   ========================================================================== */
function renderCart(){
  const wrap = document.getElementById('cart-content');
  const entries = Object.entries(cart);

  if(entries.length === 0){
    wrap.innerHTML = `
      <div class="empty-state">
        <p>Seu carrinho está vazio.</p>
        <button class="btn btn-secondary" id="cart-empty-cta">Ver cardápio</button>
      </div>
    `;
    document.getElementById('cart-empty-cta').addEventListener('click', () => showView('categories'));
    return;
  }

  let html = '';
  entries.forEach(([id, qty]) => {
    const item = findItem(id);
    if(!item) return;
    html += `
      <div class="cart-item" data-id="${id}">
        <img class="cart-item-img" src="${getItemImg(item)}" alt="">
        <div class="cart-item-body">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-unit">${fmtPrice(item.price)} / un.</div>
          <div class="cart-item-row">
            <div class="mini-stepper">
              <button class="mini-stepper-btn" data-action="minus">–</button>
              <span class="mini-stepper-value">${qty}</span>
              <button class="mini-stepper-btn" data-action="plus">+</button>
            </div>
            <span class="price">${fmtPrice(item.price * qty)}</span>
            <button class="trash-btn" data-action="remove" aria-label="Remover ${item.name}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6h16Z"/></svg>
            </button>
          </div>
        </div>
      </div>
    `;
  });

  const total = cartTotal();
  html += `
    <div class="cart-summary">
      <div class="cart-summary-total"><span>Total</span><span>${fmtPrice(total)}</span></div>
    </div>
    <button class="btn btn-primary btn-lg btn-full" id="cart-checkout-btn">Finalizar pedido</button>
    <button class="link-btn" id="cart-continue-btn" style="display:block; margin: 12px auto 0; text-align:center;">Continuar comprando</button>
  `;

  wrap.innerHTML = html;

  wrap.querySelectorAll('.cart-item').forEach(row => {
    const id = row.dataset.id;
    row.querySelector('[data-action="minus"]').addEventListener('click', () => {
      setQty(id, (cart[id] || 0) - 1);
      renderCart();
    });
    row.querySelector('[data-action="plus"]').addEventListener('click', () => {
      setQty(id, (cart[id] || 0) + 1);
      renderCart();
    });
    row.querySelector('[data-action="remove"]').addEventListener('click', () => {
      setQty(id, 0);
      renderCart();
    });
  });

  document.getElementById('cart-checkout-btn').addEventListener('click', () => showView('checkout'));
  document.getElementById('cart-continue-btn').addEventListener('click', () => showView('categories'));
}

/* ==========================================================================
   Checkout form
   ========================================================================== */
function setupCheckoutForm(){
  const form = document.getElementById('checkout-form');
  const wrapEndereco = document.getElementById('wrap-endereco');
  const inputEndereco = document.getElementById('input-endereco');

  document.querySelectorAll('#group-entrega input[name="entrega"]').forEach(radio => {
    radio.addEventListener('change', () => {
      const isEntrega = radio.value === 'Entrega' && radio.checked;
      wrapEndereco.classList.toggle('hidden', !isEntrega);
      inputEndereco.required = isEntrega;
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nome = document.getElementById('input-nome').value.trim();
    const pagamento = form.querySelector('input[name="pagamento"]:checked');
    const entrega = form.querySelector('input[name="entrega"]:checked');
    const endereco = inputEndereco.value.trim();
    const obs = document.getElementById('input-obs').value.trim();

    if(!nome){ showToast('Por favor, informe seu nome'); return; }
    if(!pagamento){ showToast('Escolha a forma de pagamento'); return; }
    if(!entrega){ showToast('Escolha retirada ou entrega'); return; }
    if(entrega.value === 'Entrega' && !endereco){ showToast('Informe o endereço de entrega'); return; }

    customerData = {
      nome, pagamento: pagamento.value, entrega: entrega.value,
      endereco: entrega.value === 'Entrega' ? endereco : '',
      obs
    };

    renderConfirm();
    showView('confirm');
  });
}

/* ==========================================================================
   Confirm + WhatsApp message
   ========================================================================== */
function buildWhatsAppMessage(){
  const lines = [];
  lines.push('Olá! Gostaria de fazer um pedido na La Truffe Doceria Artesanal 🍫');
  lines.push('');
  lines.push('Itens:');
  Object.entries(cart).forEach(([id, qty]) => {
    const item = findItem(id);
    if(item) lines.push(`- ${qty}x ${item.name} – ${fmtPrice(item.price)}`);
  });
  lines.push('');
  lines.push(`Total: ${fmtPrice(cartTotal())}`);
  lines.push(`Nome: ${customerData.nome}`);
  lines.push(`Pagamento: ${customerData.pagamento}`);
  lines.push(`Retirada/Entrega: ${customerData.entrega}`);
  if(customerData.entrega === 'Entrega'){
    lines.push(`Endereço: ${customerData.endereco}`);
  }
  if(customerData.obs){
    lines.push(`Observações: ${customerData.obs}`);
  }
  return lines.join('\n');
}

function renderConfirm(){
  const wrap = document.getElementById('confirm-content');
  let itemsHtml = '';
  Object.entries(cart).forEach(([id, qty]) => {
    const item = findItem(id);
    if(!item) return;
    itemsHtml += `<div class="confirm-line"><span>${qty}x ${item.name}</span><span>${fmtPrice(item.price * qty)}</span></div>`;
  });

  let enderecoHtml = '';
  if(customerData.entrega === 'Entrega'){
    enderecoHtml = `<div class="confirm-line"><span>Endereço</span><span>${customerData.endereco}</span></div>`;
  }
  let obsHtml = '';
  if(customerData.obs){
    obsHtml = `<div class="confirm-line"><span>Observações</span><span>${customerData.obs}</span></div>`;
  }

  wrap.innerHTML = `
    <div class="confirm-block">
      <h2>Itens do pedido</h2>
      ${itemsHtml}
      <div class="confirm-line" style="font-weight:800; margin-top:6px; border-top:1px solid var(--cream-dark); padding-top:8px;">
        <span>Total</span><span>${fmtPrice(cartTotal())}</span>
      </div>
    </div>
    <div class="confirm-block">
      <h2>Seus dados</h2>
      <div class="confirm-line"><span>Nome</span><span>${customerData.nome}</span></div>
      <div class="confirm-line"><span>Pagamento</span><span>${customerData.pagamento}</span></div>
      <div class="confirm-line"><span>Retirada/Entrega</span><span>${customerData.entrega}</span></div>
      ${enderecoHtml}
      ${obsHtml}
    </div>
    <button class="btn btn-primary btn-lg btn-full whatsapp-btn" id="btn-send-whatsapp">
      <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.47 14.38c-.29-.15-1.71-.85-1.98-.94-.27-.1-.46-.15-.66.15-.2.29-.76.94-.93 1.13-.17.2-.34.22-.63.07-.29-.15-1.22-.45-2.32-1.44-.86-.76-1.44-1.7-1.61-1.99-.17-.29-.02-.45.13-.6.13-.13.29-.34.44-.51.15-.17.2-.29.29-.49.1-.2.05-.37-.02-.51-.07-.15-.66-1.59-.91-2.18-.24-.57-.48-.5-.66-.51-.17-.01-.37-.01-.56-.01-.2 0-.51.07-.78.37-.27.29-1.02 1-1.02 2.43 0 1.43 1.04 2.82 1.19 3.01.15.2 2.05 3.13 4.97 4.39.69.3 1.24.48 1.66.61.7.22 1.33.19 1.84.12.56-.08 1.71-.7 1.95-1.38.24-.68.24-1.26.17-1.38-.07-.12-.27-.2-.56-.34z"/><path d="M12.02 2C6.5 2 2 6.48 2 12c0 1.85.5 3.58 1.38 5.08L2 22l5.05-1.32A9.96 9.96 0 0 0 12.02 22c5.52 0 10-4.48 10-10S17.54 2 12.02 2zm0 18.2a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3 .78.8-2.93-.2-.3A8.2 8.2 0 1 1 20.2 12a8.2 8.2 0 0 1-8.18 8.2z"/></svg>
      Enviar pedido via WhatsApp
    </button>
    <button class="link-btn" id="confirm-back-btn" style="display:block; margin: 14px auto 0; text-align:center;">Voltar e editar dados</button>
  `;

  document.getElementById('btn-send-whatsapp').addEventListener('click', () => {
    const msg = buildWhatsAppMessage();
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');

    showToast('Pedido enviado! Iniciando novo pedido…');
    cart = {};
    customerData = { nome: '', pagamento: '', entrega: '', endereco: '', obs: '' };
    saveCart();
    updateCartBadge();
    document.getElementById('checkout-form').reset();
    document.getElementById('wrap-endereco').classList.add('hidden');
    viewStack = [];
    setTimeout(() => showView('splash', { replace: true }), 900);
  });

  document.getElementById('confirm-back-btn').addEventListener('click', () => goBack());
}

/* ==========================================================================
   Init
   ========================================================================== */
function init(){
  loadCart();
  updateCartBadge();
  renderCategories();
  setupCheckoutForm();

  document.getElementById('btn-ver-cardapio').addEventListener('click', () => showView('categories'));
  document.getElementById('btn-back').addEventListener('click', goBack);
  document.getElementById('floating-cart').addEventListener('click', () => {
    renderCart();
    showView('cart');
  });

  showView('splash', { replace: true });
}

document.addEventListener('DOMContentLoaded', init);
