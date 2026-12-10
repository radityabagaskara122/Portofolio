const NOMOR_WHATSAPP = "6287750641481";

const products = [
  {
    id: 1,
    name: "Cebol Basic",
    category: "Basic",
    price: 20000,
    image: "assets/cebol-basic.jpeg",
    description: "Gantungan kunci karakter dengan desain basic yang simpel dan lucu."
  },
  {
    id: 2,
    name: "Cebol Gaul",
    category: "Gaul",
    price: 20000,
    image: "assets/cebol-gaul.jpeg",
    description: "Gantungan kunci karakter dengan outfit gaul yang unik."
  },
  {
    id: 3,
    name: "Cebol PKL",
    category: "PKL",
    price: 20000,
    image: "assets/cebol-pkl.jpeg",
    description: "Gantungan kunci karakter dengan tema pakaian praktik kerja lapangan."
  },
  {
    id: 4,
    name: "Cebol Sekolah",
    category: "Sekolah",
    price: 20000,
    image: "assets/cebol-sekolah.jpeg",
    description: "Gantungan kunci karakter dengan seragam sekolah."
  }
];

const PILIHAN_UKURAN = ["S", "M", "L"];

let cart = [];
let selectedProduct = null;
let selectedQty = 1;

const rupiah = (number) => new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0
}).format(number);

function renderProducts() {
  const grid = document.getElementById("productGrid");

  grid.innerHTML = products.map(product => `
    <article class="product-card">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3>${product.name}</h3>
        <div class="product-bottom">
          <span class="product-price">${rupiah(product.price)}</span>
          <button class="detail-button" type="button" onclick="openProduct(${product.id})">
            Lihat Detail
          </button>
        </div>
      </div>
    </article>
  `).join("");
}

function openProduct(id) {
  selectedProduct = products.find(product => product.id === id);

  if (!selectedProduct) return;

  selectedQty = 1;
  document.getElementById("detailImage").src = selectedProduct.image;
  document.getElementById("detailImage").alt = selectedProduct.name;
  document.getElementById("detailCategory").textContent = selectedProduct.category;
  document.getElementById("detailName").textContent = selectedProduct.name;
  document.getElementById("detailPrice").textContent = rupiah(selectedProduct.price);
  document.getElementById("detailDescription").textContent = selectedProduct.description;
  document.getElementById("detailQty").textContent = selectedQty;

  showModal("productModal");
}

function showModal(id) {
  const modal = document.getElementById(id);
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
}

function hideModal(id) {
  const modal = document.getElementById(id);
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
}

function addSelectedProductToCart() {
  if (!selectedProduct) return;

  const existingItem = cart.find(item =>
    item.id === selectedProduct.id
  );

  if (existingItem) {
    existingItem.qty += selectedQty;
  } else {
    cart.push({
      ...selectedProduct,
      qty: selectedQty
    });
  }

  updateCart();
}

function createWhatsAppMessage(items, total, isDirectPurchase = false) {
  let message = isDirectPurchase
    ? "Halo Admin, saya ingin membeli produk berikut:\n\n"
    : "Halo Admin, saya ingin memesan:\n\n";

  items.forEach(item => {
    message += `- ${item.name} (${item.qty} pcs) = ${rupiah(item.price * item.qty)}\n`;
  });

  message += `\nTotal: ${rupiah(total)}\n\nNama:\nAlamat:`;
  return message;
}

function sendToWhatsApp(message) {
  const url = `https://wa.me/${NOMOR_WHATSAPP}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank");
}

document.getElementById("qtyMinus").addEventListener("click", () => {
  if (selectedQty > 1) {
    selectedQty--;
    document.getElementById("detailQty").textContent = selectedQty;
  }
});

document.getElementById("qtyPlus").addEventListener("click", () => {
  selectedQty++;
  document.getElementById("detailQty").textContent = selectedQty;
});

document.getElementById("addToCart").addEventListener("click", () => {
  if (!selectedProduct) return;

  addSelectedProductToCart();
  hideModal("productModal");
});

document.getElementById("buyNow").addEventListener("click", () => {
  if (!selectedProduct) return;

  const item = {
    ...selectedProduct,
    qty: selectedQty
  };

  const total = item.price * item.qty;
  const message = createWhatsAppMessage([item], total, true);

  sendToWhatsApp(message);
});

function updateCart() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById("cartCount").textContent = count;

  const container = document.getElementById("cartItems");

  if (cart.length === 0) {
    container.innerHTML = '<p class="empty-cart">Keranjang kamu masih kosong.</p>';
  } else {
    container.innerHTML = cart.map(item => `
      <div class="cart-row">
        <img src="${item.image}" alt="${item.name}">
        <div class="cart-row-info">
          <strong>${item.name}</strong>
          <small>${item.qty} × ${rupiah(item.price)}</small>
        </div>
        <button class="remove-item" type="button" onclick="removeFromCart(${item.id})">
          Hapus
        </button>
      </div>
    `).join("");
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  document.getElementById("cartTotal").textContent = rupiah(total);
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  updateCart();
}

document.getElementById("openCart").addEventListener("click", () => {
  updateCart();
  showModal("cartModal");
});

document.getElementById("checkout").addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Keranjang masih kosong. Pilih produk terlebih dahulu.");
    return;
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const message = createWhatsAppMessage(cart, total);
  sendToWhatsApp(message);
});

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => hideModal(button.dataset.close));
});

document.querySelectorAll(".modal-backdrop").forEach(backdrop => {
  backdrop.addEventListener("click", event => {
    if (event.target === backdrop) {
      hideModal(backdrop.id);
    }
  });
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    document.querySelectorAll(".modal-backdrop.show").forEach(modal => {
      hideModal(modal.id);
    });
  }
});

renderProducts();
updateCart();
