// 1. PRODUCT RACK DATABASE INTERFACE STORAGE OBJECTS 
const PRODUCTS = [
  { id: 1, name: "Oversized Heavyweight Hoodie", price: 4500, category: "Tops", tag: "New", image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=500&q=80" },
  { id: 2, name: "Relaxed Fit Utility Cargo Pants", price: 5200, category: "Bottoms", tag: "Trending", image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=500&q=80" },
  { id: 3, name: "Classic Boxy Cotton Tee", price: 2200, category: "Tops", tag: "Essential", image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500&q=80" },
  { id: 4, name: "Waterproof Ripstop Windbreaker", price: 6800, category: "Outerwear", tag: "New", image: "https://images.unsplash.com/photo-1548883354-7622d03aca27?w=500&q=80" },
  { id: 5, name: "Vintage Wash Denim Jacket", price: 5900, category: "Outerwear", tag: "Classic", image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500&q=80" },
  { id: 6, name: "Premium Fleece Sweatshorts", price: 2800, category: "Bottoms", tag: "Essential", image: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=500&q=80" }
];

// 2. TRANSACTION GLOBAL APP INITIAL STATES
let cart = [];
let activeCategory = "All";
const PROFILE_STORAGE_KEY = "thread_user_profile";

// DOM Node Cache Mappings
const productGrid = document.getElementById("productGrid");
const productCount = document.getElementById("productCount");
const cartItemsList = document.getElementById("cartItemsList");
const cartFooter = document.getElementById("cartFooter");
const cartTotalPrice = document.getElementById("cartTotalPrice");
const cartCountBadge = document.getElementById("cartCountBadge");
const cartDrawer = document.getElementById("cartDrawer");
const mobileMenu = document.getElementById("mobileMenu");
const profileForm = document.getElementById("profileForm");
const statusMessage = document.getElementById("statusMessage");

// 3. RENDER ENGINE AND DISPLAY COMPONENT SCHEMAS
function renderProducts() {
  const filtered = activeCategory === "All" ? PRODUCTS : PRODUCTS.filter(p => p.category === activeCategory);
  productCount.textContent = `${filtered.length} Item${filtered.length === 1 ? '' : 's'} Available`;

  productGrid.innerHTML = filtered.map(prod => `
    <article class="group relative flex flex-col bg-white rounded-lg overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-all">
      <div class="aspect-[4/5] bg-gray-100 relative overflow-hidden">
        <img src="${prod.image}" alt="${prod.name}" class="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105" loading="lazy">
        <span class="absolute top-3 left-3 bg-white text-black text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded shadow-sm">${prod.tag}</span>
      </div>
      <div class="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <p class="text-[10px] uppercase font-mono text-gray-400 tracking-wider mb-1">${prod.category}</p>
          <h3 class="font-semibold text-sm text-gray-800">${prod.name}</h3>
        </div>
        <div class="flex items-center justify-between pt-2">
          <span class="font-mono font-bold text-sm text-gray-900">Rs ${prod.price.toLocaleString()}</span>
          <button onclick="addToCart(${prod.id})" class="bg-black text-white text-[11px] uppercase tracking-wider font-bold px-4 py-2 hover:bg-gray-800 transition-colors rounded">
            Add to Bag
          </button>
        </div>
      </div>
    </article>
  `).join('');
}

function renderCart() {
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  
  if (totalCount > 0) {
    cartCountBadge.textContent = totalCount;
    cartCountBadge.classList.remove("hidden");
    cartFooter.classList.remove("hidden");
  } else {
    cartCountBadge.classList.add("hidden");
    cartFooter.classList.add("hidden");
    cartItemsList.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center text-gray-400 space-y-2 py-20">
        <p class="text-sm font-medium uppercase tracking-wide">Your active bag is empty</p>
      </div>`;
    return;
  }

  cartItemsList.innerHTML = cart.map(item => `
    <div class="flex py-4 space-x-4 items-center">
      <img src="${item.image}" alt="${item.name}" class="w-14 h-16 object-cover rounded border shrink-0">
      <div class="flex-1 min-w-0">
        <h4 class="text-xs font-bold text-gray-800 truncate">${item.name}</h4>
        <p class="text-xs text-gray-400 font-mono mt-0.5">Rs ${item.price.toLocaleString()}</p>
        <div class="flex items-center justify-between mt-2">
          <div class="flex items-center border border-gray-200 rounded font-mono text-xs bg-white">
            <button class="px-2 py-0.5 hover:bg-gray-100" onclick="updateQty(${item.id}, -1)">−</button>
            <span class="px-2 font-semibold">${item.qty}</span>
            <button class="px-2 py-0.5 hover:bg-gray-100" onclick="updateQty(${item.id}, 1)">+</button>
          </div>
          <button onclick="removeFromCart(${item.id})" class="text-[10px] uppercase font-bold text-red-500 hover:underline">Remove</button>
        </div>
      </div>
    </div>
  `).join('');

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  cartTotalPrice.textContent = `Rs ${cartTotal.toLocaleString()}`;
}

// 4. DELIVERY PROFILE PRE-FILL LOGIC
function hydrateProfileForm() {
  const cachedData = localStorage.getItem(PROFILE_STORAGE_KEY);
  if (!cachedData) return;

  try {
    const profile = JSON.parse(cachedData);
    if (profile.fullName) document.getElementById("fullName").value = profile.fullName;
    if (profile.phoneNumber) document.getElementById("phoneNumber").value = profile.phoneNumber;
    if (profile.emailAddress) document.getElementById("emailAddress").value = profile.emailAddress;
    if (profile.streetAddress) document.getElementById("streetAddress").value = profile.streetAddress;
    if (profile.cityName) document.getElementById("cityName").value = profile.cityName;
    if (profile.postalCode) document.getElementById("postalCode").value = profile.postalCode;
    if (profile.topSize) document.getElementById("topSize").value = profile.topSize;
    if (profile.bottomSize) document.getElementById("bottomSize").value = profile.bottomSize;
  } catch (error) {
    console.error("Profile state recovery failed:", error);
  }
}

// 5. ACTION HOOK TRANSACTION OPERATIONS PIPELINES
window.addToCart = function(id) {
  const product = PRODUCTS.find(p => p.id === id);
  const existingItem = cart.find(item => item.id === id);

  if (existingItem) {
    existingItem.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  renderCart();
};

window.removeFromCart = function(id) {
  cart = cart.filter(item => item.id !== id);
  renderCart();
};

window.updateQty = function(id, delta) {
  const item = cart.find(item => item.id === id);
  if (item) {
    item.qty += delta;
    if (item.qty <= 0) removeFromCart(id);
    else renderCart();
  }
};

function changeCategory(category) {
  activeCategory = category;
  
  document.querySelectorAll('[data-filter]').forEach(btn => {
    if (btn.getAttribute('data-filter') === category) {
      btn.classList.add('active-nav', 'font-bold', 'text-black');
    } else {
      btn.classList.remove('active-nav', 'font-bold', 'text-black');
    }
  });

  mobileMenu.classList.add("hidden");
  renderProducts();
}

// 6. EVENT BINDINGS INITIALIZATION
document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  renderCart();
  hydrateProfileForm();

  // Open / Close Drawer Event Listeners
  document.getElementById("cartToggleBtn").addEventListener("click", () => cartDrawer.classList.remove("hidden"));
  document.getElementById("cartCloseBtn").addEventListener("click", () => cartDrawer.classList.add("hidden"));
  document.getElementById("cartBackdrop").addEventListener("click", () => cartDrawer.classList.add("hidden"));
  document.getElementById("mobileMenuBtn").addEventListener("click", () => mobileMenu.classList.toggle("hidden"));

  // Handle Profile Form Submission
  if (profileForm) {
    profileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const profilePayload = {
        fullName: document.getElementById("fullName").value.trim(),
        phoneNumber: document.getElementById("phoneNumber").value.trim(),
        emailAddress: document.getElementById("emailAddress").value.trim(),
        streetAddress: document.getElementById("streetAddress").value.trim(),
        cityName: document.getElementById("cityName").value.trim(),
        postalCode: document.getElementById("postalCode").value.trim(),
        topSize: document.getElementById("topSize").value,
        bottomSize: document.getElementById("bottomSize").value,
        timestamp: new Date().toISOString()
      };

      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profilePayload));

      if (statusMessage) {
        statusMessage.classList.remove("hidden");
        setTimeout(() => statusMessage.classList.add("hidden"), 3000);
      }
    });
  }

  // Filter Click Routing Delegation
  document.body.addEventListener("click", (e) => {
    const filterBtn = e.target.closest("[data-filter]");
    if (filterBtn) {
      e.preventDefault();
      changeCategory(filterBtn.getAttribute("data-filter"));
    }
  });
});
