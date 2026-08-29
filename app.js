/* ---------- Product catalog ---------- */
/* Each "photo" id is a real, free-to-use Unsplash photo id (images.unsplash.com/photo-<id>).
   Unsplash's license permits free use, including commercial, without attribution. */
const PRODUCTS = [
  { id:"p1", name:"Monstera Deliciosa", category:"statement", price:1899, light:"Bright, indirect light",
    photo:"1750341005643-e79d6ec30979",
    desc:"Split-leaf classic that keeps growing new fenestrations for years." },
  { id:"p2", name:"Fiddle Leaf Fig", category:"statement", price:2499, light:"Bright, indirect light",
    photo:"1755355761632-b0478d4edbad",
    desc:"Tall and architectural — give it one spot and don't move it." },
  { id:"p3", name:"Bird of Paradise", category:"statement", price:2199, light:"Full sun to bright light",
    photo:"1589467397946-cef51cf0f506",
    desc:"Broad tropical leaves that fan out as the plant matures." },
  { id:"p4", name:"Golden Pothos", category:"trailing", price:499, light:"Low to bright, indirect light",
    photo:"1534726955665-2cb2d145f2ad",
    desc:"Nearly impossible to kill. Trails beautifully from a shelf." },
  { id:"p5", name:"String of Pearls", category:"trailing", price:699, light:"Bright, indirect light",
    photo:"1536846826492-c51b3984bc96",
    desc:"Bead-like leaves cascade over the pot edge as it lengthens." },
  { id:"p6", name:"Heartleaf Philodendron", category:"trailing", price:549, light:"Medium, indirect light",
    photo:"1598880940080-ff9a29891b85",
    desc:"Fast-growing vines with glossy heart-shaped leaves." },
  { id:"p7", name:"Echeveria Rosette", category:"succulent", price:349, light:"Full sun",
    photo:"1509423350716-97f9360b4e09",
    desc:"Tight geometric rosette that blushes pink in strong light." },
  { id:"p8", name:"Zebra Haworthia", category:"succulent", price:299, light:"Bright, indirect light",
    photo:"1459156212016-c812468e2115",
    desc:"Striped, low, and happy to be forgotten for two weeks." },
  { id:"p9", name:"Ceramic Watering Can", category:"tools", price:899, light:"—",
    photo:"1650458703492-9aecbc1abe47",
    desc:"1-litre stoneware can with a narrow spout for tight corners." },
];

/* Builds an Unsplash image URL at a given size/crop from a photo id. */
function photoUrl(photoId, w, h){
  return `https://images.unsplash.com/photo-${photoId}?w=${w}&h=${h}&fit=crop&auto=format&q=80`;
}
/* Three differently-framed crops of the same source photo, standing in for
   "full / close-up / wide" shots since each product has one licensed photo. */
function photoViews(photoId){
  return [
    photoUrl(photoId, 800, 800),
    photoUrl(photoId, 700, 1000),
    photoUrl(photoId, 1000, 650),
  ];
}
const VIEW_LABELS = ["Full view", "Close-up", "Wide"];
const CATEGORY_BG = { statement:"#DCE7DA", trailing:"#E6E0C9", succulent:"#F1DCC9", tools:"#E3DCEE" };

/* ---------- State ---------- */
let cart = loadCart();
let activeFilter = "all";
let searchTerm = "";

function loadCart(){
  try{
    const raw = localStorage.getItem("fernway_cart");
    return raw ? JSON.parse(raw) : {};
  }catch(e){ return {}; }
}
function saveCart(){
  try{ localStorage.setItem("fernway_cart", JSON.stringify(cart)); }catch(e){ /* storage unavailable, cart stays in memory */ }
}

/* ---------- Rendering ---------- */
const grid = document.getElementById("productGrid");
const emptyState = document.getElementById("emptyState");

function renderGrid(){
  const term = searchTerm.trim().toLowerCase();
  const items = PRODUCTS.filter(p=>{
    const matchesFilter = activeFilter === "all" || p.category === activeFilter;
    const matchesSearch = !term || p.name.toLowerCase().includes(term);
    return matchesFilter && matchesSearch;
  });

  grid.innerHTML = items.map(p => `
    <article class="card">
      <div class="card-art" data-id="${p.id}" role="button" tabindex="0" aria-label="View ${p.name} photos" style="background:${CATEGORY_BG[p.category]}">
        <img src="${photoUrl(p.photo, 500, 400)}" alt="${p.name}" loading="lazy">
      </div>
      <div class="card-body">
        <span class="card-tag">${p.category} · ${p.light}</span>
        <h3 class="card-name card-name-link" data-id="${p.id}" role="button" tabindex="0">${p.name}</h3>
        <p class="card-desc">${p.desc}</p>
        <div class="card-foot">
          <span class="card-price">${formatPrice(p.price)}</span>
          <button class="add-btn" data-id="${p.id}">Add to basket</button>
        </div>
      </div>
    </article>
  `).join("");

  emptyState.hidden = items.length !== 0;

  grid.querySelectorAll(".add-btn").forEach(btn=>{
    btn.addEventListener("click", ()=> addToCart(btn.dataset.id, btn));
  });

  grid.querySelectorAll(".card-art, .card-name-link").forEach(el=>{
    el.addEventListener("click", ()=> openProductModal(el.dataset.id));
    el.addEventListener("keydown", (e)=>{
      if(e.key === "Enter" || e.key === " "){
        e.preventDefault();
        openProductModal(el.dataset.id);
      }
    });
  });
}

function formatPrice(n){
  return "₹" + n.toLocaleString("en-IN");
}

/* ---------- Cart logic ---------- */
function addToCart(id, btnEl){
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  updateCartUI();
  showToast("Added to basket");
  if(btnEl){
    btnEl.textContent = "Added";
    btnEl.classList.add("added");
    setTimeout(()=>{ btnEl.textContent = "Add to basket"; btnEl.classList.remove("added"); }, 1100);
  }
}
function changeQty(id, delta){
  if(!cart[id]) return;
  cart[id] += delta;
  if(cart[id] <= 0) delete cart[id];
  saveCart();
  updateCartUI();
}
function removeFromCart(id){
  delete cart[id];
  saveCart();
  updateCartUI();
  showToast("Removed from basket");
}
function cartCount(){
  return Object.values(cart).reduce((a,b)=>a+b,0);
}
function cartSubtotal(){
  return Object.entries(cart).reduce((sum,[id,qty])=>{
    const p = PRODUCTS.find(p=>p.id===id);
    return sum + (p ? p.price * qty : 0);
  },0);
}

const cartItemsEl = document.getElementById("cartItems");
const cartCountEl = document.getElementById("cartCount");
const cartSubtotalEl = document.getElementById("cartSubtotal");
const logoMark = document.getElementById("logoMark");

function updateCartUI(){
  const count = cartCount();
  cartCountEl.textContent = count;

  logoMark.classList.remove("grown-1","grown-2","grown-3","grown-4");
  if(count > 0){
    const stage = Math.min(4, Math.ceil(count/2));
    logoMark.classList.add("grown-" + stage);
  }

  const entries = Object.entries(cart);
  if(entries.length === 0){
    cartItemsEl.innerHTML = `<p class="drawer-empty">Your basket is empty. Go find something green.</p>`;
  } else {
    cartItemsEl.innerHTML = entries.map(([id, qty])=>{
      const p = PRODUCTS.find(p=>p.id===id);
      if(!p) return "";
      return `
        <div class="cart-line" data-id="${p.id}">
          <div class="cart-line-art" style="background:${CATEGORY_BG[p.category]}"><img src="${photoUrl(p.photo, 120, 120)}" alt="${p.name}" loading="lazy"></div>
          <div class="cart-line-info">
            <span class="cart-line-name">${p.name}</span>
            <span class="cart-line-price">${formatPrice(p.price)}</span>
            <div class="qty-row">
              <button class="qty-btn" data-action="dec" aria-label="Decrease quantity">–</button>
              <span class="qty-val">${qty}</span>
              <button class="qty-btn" data-action="inc" aria-label="Increase quantity">+</button>
              <button class="remove-link" data-action="remove">Remove</button>
            </div>
          </div>
        </div>`;
    }).join("");

    cartItemsEl.querySelectorAll(".cart-line").forEach(line=>{
      const id = line.dataset.id;
      line.querySelector('[data-action="inc"]').addEventListener("click", ()=>changeQty(id, 1));
      line.querySelector('[data-action="dec"]').addEventListener("click", ()=>changeQty(id, -1));
      line.querySelector('[data-action="remove"]').addEventListener("click", ()=>removeFromCart(id));
    });
  }

  const subtotal = cartSubtotal();
  cartSubtotalEl.textContent = formatPrice(subtotal);
  document.getElementById("modalTotal").textContent = formatPrice(subtotal);
}

/* ---------- Drawer ---------- */
const cartDrawer = document.getElementById("cartDrawer");
const drawerOverlay = document.getElementById("drawerOverlay");

function openDrawer(){
  cartDrawer.classList.add("open");
  drawerOverlay.classList.add("open");
}
function closeDrawer(){
  cartDrawer.classList.remove("open");
  drawerOverlay.classList.remove("open");
}
document.getElementById("cartToggle").addEventListener("click", openDrawer);
document.getElementById("cartClose").addEventListener("click", closeDrawer);
drawerOverlay.addEventListener("click", closeDrawer);

/* ---------- Filters + search ---------- */
document.getElementById("filterRow").addEventListener("click", (e)=>{
  const btn = e.target.closest(".pill");
  if(!btn) return;
  document.querySelectorAll(".pill").forEach(p=>{
    p.classList.remove("is-active");
    p.setAttribute("aria-selected","false");
  });
  btn.classList.add("is-active");
  btn.setAttribute("aria-selected","true");
  activeFilter = btn.dataset.filter;
  renderGrid();
});
document.getElementById("searchInput").addEventListener("input", (e)=>{
  searchTerm = e.target.value;
  renderGrid();
});

/* ---------- Checkout modal ---------- */
const checkoutOverlay = document.getElementById("checkoutOverlay");
const checkoutForm = document.getElementById("checkoutForm");
const confirmation = document.getElementById("confirmation");

document.getElementById("checkoutBtn").addEventListener("click", ()=>{
  if(cartCount() === 0){
    showToast("Your basket is empty");
    return;
  }
  closeDrawer();
  checkoutForm.hidden = false;
  confirmation.hidden = true;
  checkoutOverlay.classList.add("open");
});
document.getElementById("checkoutClose").addEventListener("click", closeCheckout);
checkoutOverlay.addEventListener("click", (e)=>{ if(e.target === checkoutOverlay) closeCheckout(); });
function closeCheckout(){ checkoutOverlay.classList.remove("open"); }

checkoutForm.addEventListener("submit", (e)=>{
  e.preventDefault();
  let valid = true;
  checkoutForm.querySelectorAll(".field-error").forEach(el=>el.textContent="");

  const nameField = checkoutForm.name;
  const emailField = checkoutForm.email;
  const addressField = checkoutForm.address;

  if(!nameField.value.trim()){
    setError(nameField, "Enter your name.");
    valid = false;
  }
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value.trim())){
    setError(emailField, "Enter a valid email address.");
    valid = false;
  }
  if(!addressField.value.trim()){
    setError(addressField, "Enter a delivery address.");
    valid = false;
  }
  if(!valid) return;

  const total = cartSubtotal();
  document.getElementById("confirmationDetail").textContent =
    `A confirmation would go to ${emailField.value.trim()} for ${formatPrice(total)}. This is a demo, so nothing was actually charged or shipped.`;
  checkoutForm.hidden = true;
  confirmation.hidden = false;

  cart = {};
  saveCart();
  updateCartUI();
  checkoutForm.reset();
});

function setError(field, message){
  const wrapper = field.closest("label");
  wrapper.querySelector(".field-error").textContent = message;
}

document.getElementById("confirmationClose").addEventListener("click", ()=>{
  closeCheckout();
});

/* ---------- Product detail modal ---------- */
const productOverlay = document.getElementById("productOverlay");
const thumbCol = document.getElementById("thumbCol");
const mainImage = document.getElementById("mainImage");
const modalQtyVal = document.getElementById("modalQtyVal");
let currentProductId = null;
let modalQty = 1;

function openProductModal(id){
  const p = PRODUCTS.find(p=>p.id===id);
  if(!p) return;
  currentProductId = id;
  modalQty = 1;
  modalQtyVal.textContent = modalQty;

  document.getElementById("productTag").textContent = `${p.category} · ${p.light}`;
  document.getElementById("productTitle").textContent = p.name;
  document.getElementById("productPrice").textContent = formatPrice(p.price);
  document.getElementById("productDesc").textContent = p.desc;
  document.getElementById("productLight").textContent = p.light !== "—" ? `Needs: ${p.light}` : "";

  const views = photoViews(p.photo);
  const bg = CATEGORY_BG[p.category];

  thumbCol.innerHTML = views.map((url, i)=>`
    <button class="thumb ${i===0 ? "is-active" : ""}" data-index="${i}" style="background:${bg}" aria-label="${VIEW_LABELS[i]} of ${p.name}">
      <img src="${url}" alt="${VIEW_LABELS[i]} of ${p.name}" loading="lazy">
    </button>
  `).join("");

  setMainImage(views[0], bg);

  thumbCol.querySelectorAll(".thumb").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      thumbCol.querySelectorAll(".thumb").forEach(t=>t.classList.remove("is-active"));
      btn.classList.add("is-active");
      setMainImage(views[Number(btn.dataset.index)], bg);
    });
  });

  productOverlay.classList.add("open");
}

function setMainImage(url, bg){
  mainImage.style.background = bg;
  mainImage.innerHTML = `<img src="${url}" alt="">`;
}

document.getElementById("productClose").addEventListener("click", ()=> productOverlay.classList.remove("open"));
productOverlay.addEventListener("click", (e)=>{ if(e.target === productOverlay) productOverlay.classList.remove("open"); });

document.getElementById("modalQtyDec").addEventListener("click", ()=>{
  modalQty = Math.max(1, modalQty - 1);
  modalQtyVal.textContent = modalQty;
});
document.getElementById("modalQtyInc").addEventListener("click", ()=>{
  modalQty += 1;
  modalQtyVal.textContent = modalQty;
});
document.getElementById("modalAddBtn").addEventListener("click", ()=>{
  if(!currentProductId) return;
  cart[currentProductId] = (cart[currentProductId] || 0) + modalQty;
  saveCart();
  updateCartUI();
  showToast(`Added ${modalQty} to basket`);
  productOverlay.classList.remove("open");
});

/* ---------- Toast ---------- */
const toastEl = document.getElementById("toast");
let toastTimer = null;
function showToast(message){
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=> toastEl.classList.remove("show"), 2200);
}

/* ---------- Init ---------- */
renderGrid();
updateCartUI();
