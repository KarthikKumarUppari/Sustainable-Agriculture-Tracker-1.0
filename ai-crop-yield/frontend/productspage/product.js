(function () {
  // ---------------- Globals ----------------
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
  let users = JSON.parse(localStorage.getItem("users")) || [];

  const products = [
    // 🌱 Seeds
    { id: 1, name: "Tomato Seeds", price: 3.5, img: "products/tomatoseed.png", rating: 4.5, desc: "High-quality tomato seeds for healthy yield.", category: "Seeds" },
    { id: 5, name: "Corn Seeds", price: 4.5, img: "products/cornseeds.png", rating: 4.2, desc: "Premium hybrid corn seeds for high yield.", category: "Seeds" },

    // 🌿 Fertilizers
    { id: 2, name: "Organic Fertilizer", price: 12.99, img: "products/compost.png", rating: 4.8, desc: "Eco-friendly organic compost fertilizer.", category: "Fertilizers" },
    { id: 8, name: "Potting Soil", price: 8, img: "products/pottingsoil.png", rating: 4.1, desc: "Nutrient-rich potting soil for plants.", category: "Fertilizers" },

    // 🛠 Tools
    { id: 3, name: "Shovel Tool", price: 18.5, img: "products/tools.jpg", rating: 4.3, desc: "Durable steel shovel for farming and gardening.", category: "Tools" },
    { id: 4, name: "Watering Can", price: 15, img: "products/watercan.png", rating: 4.6, desc: "Ergonomic watering can for easy irrigation.", category: "Tools" },
    { id: 6, name: "Hand Hoe", price: 10, img: "products/handhoe.png", rating: 4.4, desc: "Lightweight hand hoe for easy weeding.", category: "Tools" },
    { id: 7, name: "Sprayer Pump", price: 25, img: "products/sprayer.png", rating: 4.7, desc: "Pressure sprayer for fertilizers and pesticides.", category: "Tools" },

    // ✅ Newly added Seeds (last)
    { id: 9, name: "Rice Seeds", price: 5, img: "products/riceseeds.png", rating: 4.3, desc: "High-quality rice seeds for abundant harvests.", category: "Seeds" },
    { id: 10, name: "Soybean Seeds", price: 6, img: "products/soybean.png", rating: 4.4, desc: "Premium soybean seeds for protein-rich crops.", category: "Seeds" },

    // ✅ Newly added Fertilizers (last)
    { id: 11, name: "NPK Fertilizer", price: 14.5, img: "products/npk.png", rating: 4.6, desc: "Balanced NPK fertilizer for complete crop nutrition.", category: "Fertilizers" },
    { id: 12, name: "Urea Fertilizer", price: 9.5, img: "products/urea.png", rating: 4.5, desc: "Nitrogen-rich urea fertilizer for rapid plant growth.", category: "Fertilizers" }
  ];

  // ---------------- Helpers ----------------
  const showToast = (msg, type = "success") => {
    const container = document.getElementById("toastContainer") || (() => {
      const div = document.createElement("div");
      div.id = "toastContainer";
      div.className = "toast-container position-fixed top-0 end-0 p-3";
      document.body.appendChild(div);
      return div;
    })();
    const toast = document.createElement("div");
    toast.className = `toast align-items-center text-bg-${type} border-0 show`;
    toast.role = "alert";
    toast.innerHTML = `<div class="d-flex"><div class="toast-body">${msg}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  };

  const renderRating = (r) => "★".repeat(Math.floor(r)) + (r % 1 >= 0.5 ? "½" : "");

  // ---------------- Render Products ----------------
  const renderProducts = (listData = products) => {
    const list = document.getElementById("productList");
    if (!list) return;
    list.innerHTML = "";
    listData.forEach(p => {
      const liked = wishlist.some(w => w.id === p.id);
      const col = document.createElement("div");
      col.className = "col-sm-6 col-md-4 col-lg-3";
      col.innerHTML = `
        <div class="product-card shadow rounded text-center">
          <div class="product-img-wrapper">
            <img src="${p.img}" class="product-img" alt="${p.name}">
          </div>
          <h6 class="mt-2 text-truncate">${p.name}</h6>
          <div class="d-flex justify-content-between align-items-center">
            <span class="price m-3">$${p.price.toFixed(2)}</span>
            <span class="rating text-warning m-3">${renderRating(p.rating)}</span>
          </div>
          <div class="mt-2 d-flex gap-1 flex-wrap m-3">
            <button class="btn btn-sm btn-success flex-fill" data-id="${p.id}"><i class="bi bi-cart-plus"></i> Add</button>
            <button class="btn btn-sm ${liked ? "btn-danger " : "btn-outline-danger"} flex-fill" data-like-id="${p.id}">
              <i class="bi bi-heart${liked ? "-fill" : ""}"></i>
            </button>
            <button class="btn btn-sm btn-info text-white flex-fill" data-details-id="${p.id}">
              <i class="bi bi-info-circle"></i> Details
            </button>
          </div>
        </div>`;
      list.appendChild(col);
    });

    // Add events
    list.querySelectorAll("button[data-id]").forEach(btn => btn.onclick = () => addToCart(Number(btn.dataset.id)));
    list.querySelectorAll("button[data-like-id]").forEach(btn => btn.onclick = () => toggleWishlist(Number(btn.dataset.likeId)));
    list.querySelectorAll("button[data-details-id]").forEach(btn => btn.onclick = () => showDetails(Number(btn.dataset.detailsId)));
  };

  // ---------------- Cart ----------------
  const renderCart = () => {
    const list = document.getElementById("cartItems");
    const totalEl = document.getElementById("cartTotalDrawer");
    const countNav = document.getElementById("cartCount");
    if (!list || !totalEl) return;
    list.innerHTML = "";
    let total = 0;
    cart.forEach(p => {
      total += p.price * p.qty;
      const li = document.createElement("li");
      li.className = "list-group-item d-flex justify-content-between align-items-center";
      li.innerHTML = `
        <div>${p.name} <br><small>$${p.price.toFixed(2)} x 
          <button class="btn btn-sm btn-outline-secondary px-1 qty-minus" data-id="${p.id}">-</button>
          ${p.qty}
          <button class="btn btn-sm btn-outline-secondary px-1 qty-plus" data-id="${p.id}">+</button></small></div>
        <span>$${(p.price * p.qty).toFixed(2)}</span>`;
      list.appendChild(li);
    });
    list.querySelectorAll(".qty-minus").forEach(b => b.onclick = () => updateQty(Number(b.dataset.id), -1));
    list.querySelectorAll(".qty-plus").forEach(b => b.onclick = () => updateQty(Number(b.dataset.id), 1));
    totalEl.textContent = "$" + total.toFixed(2);
    if (countNav) countNav.textContent = cart.reduce((s, c) => s + c.qty, 0);
  };

  // ---------------- Wishlist ----------------
  const renderWishlist = () => {
    const list = document.getElementById("wishlistItems");
    const countNav = document.getElementById("wishlistCount");
    if (!list) return;
    list.innerHTML = "";
    wishlist.forEach(p => {
      const li = document.createElement("li");
      li.className = "list-group-item d-flex justify-content-between align-items-center";
      li.innerHTML = `
        <div>${p.name} <br><small>$${p.price.toFixed(2)}</small></div>
        <div class="d-flex gap-1">
          <button class="btn btn-sm btn-success add-from-wish" data-id="${p.id}">Add</button>
          <button class="btn btn-sm btn-danger remove-wish" data-id="${p.id}"><i class="bi bi-trash"></i></button>
        </div>`;
      list.appendChild(li);
    });
    list.querySelectorAll(".add-from-wish").forEach(b => b.onclick = () => addToCart(Number(b.dataset.id)));
    list.querySelectorAll(".remove-wish").forEach(b => b.onclick = () => removeFromWishlist(Number(b.dataset.id)));
    if (countNav) countNav.textContent = wishlist.length;
  };

  // ---------------- Cart/Wishlist Actions ----------------
  const addToCart = (id) => {
    const p = products.find(x => x.id === id); if (!p) return;
    const existing = cart.find(c => c.id === id);
    if (existing) existing.qty++; else cart.push({ ...p, qty: 1 });
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart(); showToast(`${p.name} added to cart!`);
  };
  const updateQty = (id, delta) => {
    const item = cart.find(c => c.id === id); if (!item) return;
    item.qty += delta; if (item.qty < 1) cart = cart.filter(c => c.id !== id);
    localStorage.setItem("cart", JSON.stringify(cart)); renderCart();
  };
  const toggleWishlist = (id) => {
    const idx = wishlist.findIndex(w => w.id === id);
    if (idx > -1) { wishlist.splice(idx, 1); showToast("Removed from wishlist", "danger"); }
    else { const p = products.find(x => x.id === id); if (!p) return; wishlist.push(p); showToast("Added to wishlist", "info"); }
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
    renderProducts(); renderWishlist();
  };
  const removeFromWishlist = (id) => { wishlist = wishlist.filter(w => w.id !== id); localStorage.setItem("wishlist", JSON.stringify(wishlist)); renderProducts(); renderWishlist(); };

  // ---------------- Product Details ----------------
  const showDetails = (id) => {
    const p = products.find(x => x.id === id); if (!p) return;
    document.getElementById("detailsTitle").textContent = p.name;
    document.getElementById("detailsName").textContent = p.name;
    document.getElementById("detailsPrice").textContent = "$" + p.price.toFixed(2);
    document.getElementById("detailsRating").textContent = "Rating: " + renderRating(p.rating);
    document.getElementById("detailsDesc").textContent = p.desc;
    document.getElementById("detailsImg").src = p.img;
    document.getElementById("detailsAddCart").onclick = () => addToCart(id);
    document.getElementById("detailsAddWishlist").onclick = () => toggleWishlist(id);
    new bootstrap.Modal(document.getElementById("productDetailsModal")).show();
  };

  // ---------------- Auth ----------------
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const authModalLabel = document.getElementById("authModalLabel");
  const toggleAuth = document.getElementById("toggleAuth");

  const switchToRegister = () => {
    loginForm.classList.add("d-none");
    registerForm.classList.remove("d-none");
    authModalLabel.textContent = "Register";
    toggleAuth.innerHTML = 'Already have an account? <a href="#" id="showLogin">Login</a>';
    document.getElementById("showLogin").onclick = (e) => { e.preventDefault(); switchToLogin(); };
  };
  const switchToLogin = () => {
    loginForm.classList.remove("d-none");
    registerForm.classList.add("d-none");
    authModalLabel.textContent = "Login";
    toggleAuth.innerHTML = 'Don’t have an account? <a href="#" id="showRegister">Register</a>';
    document.getElementById("showRegister").onclick = (e) => { e.preventDefault(); switchToRegister(); };
  };

  if (document.getElementById("showRegister")) {
    document.getElementById("showRegister").onclick = (e) => { e.preventDefault(); switchToRegister(); };
  }

  if (loginForm) {
    loginForm.onsubmit = (e) => {
      e.preventDefault();
      const email = document.getElementById("loginEmail").value;
      const pwd = document.getElementById("loginPassword").value;
      const user = users.find(u => u.email === email && u.password === pwd);
      if (user) {
        showToast("Login successful!");
        const authModal = bootstrap.Modal.getInstance(document.getElementById("authModal"));
        authModal.hide();
        document.getElementById("userSection").innerHTML = `<span class="text-light me-2">Hi, ${user.name}</span><button class="btn btn-outline-light btn-sm" id="logoutBtn">Logout</button>`;
        document.getElementById("logoutBtn").onclick = () => {
          document.getElementById("userSection").innerHTML = `<button class="btn btn-outline-light btn-sm" data-bs-toggle="modal" data-bs-target="#authModal"><i class="bi bi-person-circle"></i> Login</button>`;
        };
      } else { showToast("Invalid credentials", "danger"); }
    };
  }

  if (registerForm) {
    registerForm.onsubmit = (e) => {
      e.preventDefault();
      const name = document.getElementById("registerName").value;
      const email = document.getElementById("registerEmail").value;
      const pwd = document.getElementById("registerPassword").value;
      if (users.find(u => u.email === email)) { showToast("Email already registered", "danger"); return; }
      users.push({ name, email, password: pwd });
      localStorage.setItem("users", JSON.stringify(users));
      showToast("Registered successfully! You can login now");
      switchToLogin();
    };
  }

  // ---------------- Theme Toggle ----------------
  const themeToggle = document.getElementById("themeToggle");
  const html = document.documentElement;
  const savedTheme = localStorage.getItem("theme") || "light";
  html.setAttribute("data-bs-theme", savedTheme);
  if (themeToggle) {
    themeToggle.innerHTML = savedTheme === "light" ? '<i class="bi bi-moon"></i> Dark Mode' : '<i class="bi bi-sun"></i> Light Mode';
    themeToggle.onclick = () => {
      const current = html.getAttribute("data-bs-theme") || "light";
      const next = current === "light" ? "dark" : "light";
      html.setAttribute("data-bs-theme", next);
      localStorage.setItem("theme", next);
      themeToggle.innerHTML = next === "light" ? '<i class="bi bi-moon"></i> Dark Mode' : '<i class="bi bi-sun"></i> Light Mode';
    };
  }

  // ---------------- Checkout ----------------
  const checkoutBtn = document.getElementById("checkoutBtn");
  if (checkoutBtn) {
    checkoutBtn.onclick = () => {
      if (cart.length === 0) { showToast("Cart is empty", "danger"); return; }
      showToast("Payment successful!", "success");
      cart = [];
      localStorage.setItem("cart", JSON.stringify(cart));
      renderCart();
    };
  }

  // ---------------- Contact Form with EmailJS ----------------
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      emailjs.sendForm("service_phq0pua", "template_zzj81j5", this, "O7QIbdsPZtG2YXKp8")
        .then(() => {
          showToast("Message sent successfully!", "success");
          contactForm.reset();
        })
        .catch((err) => {
          showToast("Failed to send message. Try again.", "danger");
          console.error("EmailJS error:", err);
        });
    });
  }

  // ---------------- Search & Filter ----------------
  function filterProducts() {
    const category = document.getElementById("filterCategory")?.value || "";
    const min = Number(document.getElementById("minPrice")?.value) || 0;
    const max = Number(document.getElementById("maxPrice")?.value) || Infinity;
    const searchText = document.getElementById("searchInput")?.value.toLowerCase() || "";

    const filtered = products.filter(p => {
      const matchCategory = category === "" || p.category === category;
      const matchPrice = p.price >= min && p.price <= max;
      const matchSearch = p.name.toLowerCase().includes(searchText) || p.desc.toLowerCase().includes(searchText);
      return matchCategory && matchPrice && matchSearch;
    });

    renderProducts(filtered);
  }

  const searchBtn = document.getElementById("searchBtn");
  if (searchBtn) searchBtn.addEventListener("click", filterProducts);

  const clearBtn = document.getElementById("clearBtn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      document.getElementById("filterCategory").value = "";
      document.getElementById("minPrice").value = "";
      document.getElementById("maxPrice").value = "";
      document.getElementById("searchInput").value = "";
      renderProducts();
    });
  }

  // Optional: live filter when inputs change
  const filterCategory = document.getElementById("filterCategory");
  const minPrice = document.getElementById("minPrice");
  const maxPrice = document.getElementById("maxPrice");
  if (filterCategory && minPrice && maxPrice) {
    filterCategory.addEventListener("change", filterProducts);
    minPrice.addEventListener("input", filterProducts);
    maxPrice.addEventListener("input", filterProducts);
  }

  // ---------------- Init ----------------
  document.addEventListener("DOMContentLoaded", () => {
    renderProducts();
    renderCart();
    renderWishlist();
  });

})();
