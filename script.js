/* Alir — script.js */
// Sample product data (max 5 terlaris)
const products = [
  {id:1, name:'Velvet Purple Tumbler', price:129000, img:'assets/product1.svg'},
  {id:2, name:'Dusty Mauve Tumbler', price:119000, img:'assets/product2.svg'},
  {id:3, name:'Cream Rose Tumbler', price:135000, img:'assets/product3.svg'},
  {id:4, name:'Charcoal Matte Tumbler', price:145000, img:'assets/product4.svg'},
  {id:5, name:'Limited Rose Gold Tumbler', price:199000, img:'assets/product5.svg'}
];

const slider = document.getElementById('product-slider');
const cartBtn = document.getElementById('cart-btn');
const cartEl = document.getElementById('cart');
const closeCart = document.getElementById('close-cart');
const cartCount = document.getElementById('cart-count');
const cartItemsEl = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout-btn');

let cart = JSON.parse(localStorage.getItem('alir_cart') || '[]');

function formatRp(n){
  return 'Rp ' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function renderProducts(){
  slider.innerHTML = '';
  products.forEach(p=>{
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${p.img}" alt="${p.name}" data-id="${p.id}">
      <h4>${p.name}</h4>
      <p class="price">${formatRp(p.price)}</p>
      <button class="btn add" data-id="${p.id}">Tambah ke keranjang</button>
    `;
    slider.appendChild(card);
  });

  // attach click for image -> meloncat animation
  slider.querySelectorAll('img').forEach(img=>{
    img.addEventListener('click', (e)=> {
      const id = +e.target.dataset.id;
      addToCart(id, true);
    });
  });
  slider.querySelectorAll('.add').forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      const id = +e.target.dataset.id;
      addToCart(id, false);
    });
  });
}

function saveCart(){
  localStorage.setItem('alir_cart', JSON.stringify(cart));
}

function updateCartUI(){
  cartCount.textContent = cart.reduce((s,i)=>s+i.qty,0);
  cartItemsEl.innerHTML = '';
  let total=0;
  cart.forEach(item=>{
    total += item.qty * item.price;
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <img src="${item.img}" alt="${item.name}">
      <div style="flex:1">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <strong>${item.name}</strong>
          <small class="price">${formatRp(item.price)}</small>
        </div>
        <div style="display:flex;gap:8px;margin-top:6px;align-items:center">
          <button class="btn qty-dec" data-id="${item.id}">-</button>
          <span>${item.qty}</span>
          <button class="btn qty-inc" data-id="${item.id}">+</button>
          <button class="btn remove" data-id="${item.id}">Hapus</button>
        </div>
      </div>
    `;
    cartItemsEl.appendChild(div);
  });

  cartTotalEl.textContent = formatRp(total);
  saveCart();
}

function addToCart(id, animate){
  const p = products.find(x=>x.id===id);
  const found = cart.find(x=>x.id===id);
  if(found){
    found.qty++;
  } else {
    cart.push({...p, qty:1});
  }
  updateCartUI();
  showToast('Ditambahkan ke keranjang');

  if(animate){
    // meloncat animation: clone image and fly to cart
    const img = document.querySelector(`img[data-id='${id}']`);
    if(!img) return;
    const fly = img.cloneNode(true);
    fly.style.position='fixed';
    const r = img.getBoundingClientRect();
    fly.style.left = r.left + 'px';
    fly.style.top = r.top + 'px';
    fly.style.width = r.width + 'px';
    fly.style.height = r.height + 'px';
    fly.style.transition = 'transform 700ms cubic-bezier(.2,.9,.3,1), opacity 700ms';
    fly.style.zIndex = 9999;
    document.body.appendChild(fly);
    const cartRect = cartBtn.getBoundingClientRect();
    const dx = cartRect.left + cartRect.width/2 - (r.left + r.width/2);
    const dy = cartRect.top + cartRect.height/2 - (r.top + r.height/2);
    fly.style.transform = `translate(${dx}px, ${dy}px) scale(.2) rotate(20deg)`;
    fly.style.opacity = '0.6';
    setTimeout(()=> fly.remove(), 800);
    // small bounce on cart
    cartBtn.animate([{transform:'scale(1)'},{transform:'scale(1.15)'},{transform:'scale(1)'}], {duration:450, easing:'ease-out'});
  }
}

cartBtn.addEventListener('click', ()=> cartEl.classList.toggle('open'));
closeCart.addEventListener('click', ()=> cartEl.classList.remove('open'));

cartItemsEl.addEventListener('click', (e)=> {
  const id = +e.target.dataset.id;
  if(e.target.classList.contains('qty-inc')){
    const item = cart.find(x=>x.id===id);
    if(item){ item.qty++; updateCartUI(); }
  } else if(e.target.classList.contains('qty-dec')){
    const item = cart.find(x=>x.id===id);
    if(item){ item.qty = Math.max(1, item.qty-1); updateCartUI(); }
  } else if(e.target.classList.contains('remove')){
    cart = cart.filter(x=>x.id!==id);
    updateCartUI();
  }
});

checkoutBtn.addEventListener('click', ()=> {
  if(cart.length===0){ showToast('Keranjang kosong!'); return; }
  document.getElementById('checkout-modal').showModal();
});

document.getElementById('cancel-checkout').addEventListener('click', ()=> {
  document.getElementById('checkout-modal').close();
});

// Simple interactive "game-like" progress bar
const progressFill = document.getElementById('progress-fill');
const spinBtn = document.getElementById('spin-btn');
const nextStep = document.getElementById('next-step');
let progress = 0;
spinBtn.addEventListener('click', ()=> {
  // random boost 5-30%
  const boost = Math.floor(Math.random()*26)+5;
  progress = Math.min(100, progress + boost);
  progressFill.style.width = progress + '%';
  showToast('Boost +'+boost+'%');
});
nextStep.addEventListener('click', ()=> {
  progress = Math.min(100, progress + 20);
  progressFill.style.width = progress + '%';
  if(progress>=100){
    showToast('Progress penuh! Dapatkan voucher 10% (simulasi).');
  }
});

// confirm pay clears cart (simulasi)
document.getElementById('confirm-pay').addEventListener('click', ()=> {
  cart = [];
  updateCartUI();
  document.getElementById('checkout-modal').close();
  progress = 0;
  progressFill.style.width = '0%';
  showToast('Pembayaran terkonfirmasi — (simulasi). Terima kasih!');
});

// Testimonials: load/save to localStorage
const testiList = document.getElementById('testi-list');
const testiForm = document.getElementById('testi-form');
let testimonials = JSON.parse(localStorage.getItem('alir_testimonials') || '[]');

function renderTestimonials(){
  testiList.innerHTML = '';
  testimonials.slice().reverse().forEach(t=>{
    const div = document.createElement('div');
    div.className = 'testi';
    div.innerHTML = `<h5>${t.name}</h5><p>${t.message}</p>`;
    testiList.appendChild(div);
  });
}

testiForm.addEventListener('submit', (e)=>{
  e.preventDefault();
  const name = document.getElementById('testi-name').value.trim();
  const msg = document.getElementById('testi-message').value.trim();
  if(!name || !msg) return;
  testimonials.push({name, message: msg, date: Date.now()});
  localStorage.setItem('alir_testimonials', JSON.stringify(testimonials));
  document.getElementById('testi-name').value='';
  document.getElementById('testi-message').value='';
  renderTestimonials();
  showToast('Terima kasih atas testimoni!');
});

document.getElementById('feedback-form').addEventListener('submit', (e)=>{
  e.preventDefault();
  // in real app, we'd send to server. Here we just acknowledge.
  document.getElementById('fb-email').value='';
  document.getElementById('fb-message').value='';
  showToast('Terima kasih! Kritik & saran Anda telah dikirim (simulasi).');
});

// toast util
function showToast(msg, ms=2200){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.hidden = false;
  setTimeout(()=> t.hidden = true, ms);
}

// initialize
renderProducts();
updateCartUI();
renderTestimonials();
