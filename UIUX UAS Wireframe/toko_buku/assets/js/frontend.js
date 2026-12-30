/* Frontend Controller (F1 - F6 Wireframe Grayscale + Wajib Akun) - Toko Buku Kelompok 10 */

document.addEventListener("DOMContentLoaded", function () {
  const Store = window.TokoBukuStore;

  let currentHeroSlide = 0;
  let currentActiveView = "f1";
  let activeCatalogCategory = "Semua";
  let selectedDetailBookKode = "BK001";
  let pendingRedirect = null;
  let pendingOrderBookKode = null;

  const BANNER_THEMES = ["banner-slide-1", "banner-slide-2", "banner-slide-3"];

  const mainNavbar = document.getElementById("mainNavbar");
  const mainFooter = document.getElementById("mainFooter");
  const mobileNavDrawer = document.getElementById("mobileNavDrawer");
  const views = document.querySelectorAll(".frontend-view");
  const navLinks = document.querySelectorAll(".nav-link-item");
  const promoVideoBox = document.getElementById("promoVideoBox");

  // Elemen F5 Auth
  const tabLoginBtn = document.getElementById("tabLoginBtn");
  const tabRegisterBtn = document.getElementById("tabRegisterBtn");
  const f5LoginForm = document.getElementById("f5LoginForm");
  const f5RegisterForm = document.getElementById("f5RegisterForm");
  const f5AuthNotice = document.getElementById("f5AuthNotice");
  const f5FormMessage = document.getElementById("f5FormMessage");

  // --- NAVIGASI ANTAR HALAMAN F1 - F6 ---
  function switchFrontendView(viewId) {
    currentActiveView = viewId;

    if (viewId !== "f1" && promoVideoBox) {
      const activeVideo = promoVideoBox.querySelector("video");
      if (activeVideo) activeVideo.pause();
    }

    views.forEach((v) => {
      v.classList.toggle("hidden", v.id !== "view-" + viewId);
    });

    if (viewId === "f5") {
      mainNavbar.classList.add("hidden");
      mainFooter.classList.add("hidden");
    } else if (viewId === "f6") {
      mainNavbar.classList.remove("hidden");
      mainFooter.classList.add("hidden");
    } else {
      mainNavbar.classList.remove("hidden");
      mainFooter.classList.remove("hidden");
    }

    navLinks.forEach((link) => {
      const target = link.getAttribute("data-nav");
      link.classList.toggle("active", target === viewId);
    });

    mobileNavDrawer.classList.add("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // --- HELPER AUTH (TAB, NOTICE, ERROR & GUARD PEMESANAN) ---
  function showAuthMessage(msg) {
    if (!msg) {
      f5FormMessage.textContent = "";
      f5FormMessage.classList.add("hidden");
      return;
    }
    f5FormMessage.textContent = msg;
    f5FormMessage.classList.remove("hidden");
  }

  function switchAuthTab(tabName) {
    const isRegister = tabName === "register";
    tabLoginBtn.classList.toggle("active", !isRegister);
    tabRegisterBtn.classList.toggle("active", isRegister);
    f5LoginForm.classList.toggle("hidden", isRegister);
    f5RegisterForm.classList.toggle("hidden", !isRegister);
    showAuthMessage("");
  }

  function openAuthView(options) {
    const opts = options || {};
    switchAuthTab(opts.tab || "login");

    if (opts.notice) {
      f5AuthNotice.textContent = opts.notice;
      f5AuthNotice.classList.remove("hidden");
    } else {
      f5AuthNotice.textContent = "";
      f5AuthNotice.classList.add("hidden");
    }

    switchFrontendView("f5");
  }

  function requireAuthForOrder(bookKode) {
    if (Store.getUser()) {
      const kode = bookKode || selectedDetailBookKode;
      selectedDetailBookKode = kode;
      prepareOrderForm(kode);
      switchFrontendView("f4");
      return;
    }

    pendingRedirect = "f4";
    pendingOrderBookKode = bookKode || selectedDetailBookKode;
    selectedDetailBookKode = pendingOrderBookKode;

    openAuthView({
      tab: "register",
      notice:
        "Untuk memesan buku, silakan buat akun terlebih dahulu (atau pindah ke tab Masuk jika sudah punya akun)."
    });
  }

  function completeAuthRedirect() {
    if (pendingRedirect === "f4") {
      const kode = pendingOrderBookKode || selectedDetailBookKode;
      pendingRedirect = null;
      pendingOrderBookKode = null;
      prepareOrderForm(kode);
      switchFrontendView("f4");
      return;
    }

    pendingRedirect = null;
    pendingOrderBookKode = null;
    switchFrontendView("f1");
  }

  // --- EVENT DELEGATION NAVIGASI & AKSI ---
  document.addEventListener("click", function (e) {
    const authTabTrigger = e.target.closest("[data-auth-tab]");
    if (authTabTrigger) {
      switchAuthTab(authTabTrigger.getAttribute("data-auth-tab"));
      return;
    }

    const navBtn = e.target.closest(".nav-trigger");
    if (navBtn) {
      const targetView = navBtn.getAttribute("data-nav");

      if (targetView === "f4") {
        requireAuthForOrder(selectedDetailBookKode);
        return;
      }

      if (targetView === "f5") {
        pendingRedirect = null;
        pendingOrderBookKode = null;
        openAuthView({ tab: "login", notice: "" });
        return;
      }

      if (targetView === "f1") {
        pendingRedirect = null;
        pendingOrderBookKode = null;
        renderBestSellerBooks();
      }

      if (targetView === "f2") {
        renderCatalogBooks();
      }

      switchFrontendView(targetView);
      return;
    }

    const detailTrigger = e.target.closest("[data-open-detail]");
    if (detailTrigger) {
      openBookDetail(detailTrigger.getAttribute("data-open-detail"));
      return;
    }

    const orderTrigger = e.target.closest("[data-quick-order]");
    if (orderTrigger) {
      requireAuthForOrder(orderTrigger.getAttribute("data-quick-order"));
    }
  });

  const btnMobileNav = document.getElementById("btnMobileNav");
  if (btnMobileNav) {
    btnMobileNav.addEventListener("click", function () {
      mobileNavDrawer.classList.toggle("hidden");
    });
  }

  // --- CAROUSEL PROMO 3 SLIDE (F1) ---
  const heroBannerWrapper = document.getElementById("heroBannerWrapper");
  const heroSlides = document.querySelectorAll(".hero-slide");
  const heroDots = document.querySelectorAll(".hero-dot");

  function showHeroSlide(index) {
    if (!heroSlides.length) return;
    currentHeroSlide = (index + heroSlides.length) % heroSlides.length;

    BANNER_THEMES.forEach((cls) => heroBannerWrapper.classList.remove(cls));
    heroBannerWrapper.classList.add(BANNER_THEMES[currentHeroSlide]);

    heroSlides.forEach((slide, i) => {
      const isActive = i === currentHeroSlide;
      slide.classList.toggle("active", isActive);
      slide.classList.toggle("hidden", !isActive);
    });

    heroDots.forEach((dot, i) => {
      if (i === currentHeroSlide) {
        dot.classList.remove("dot-inactive");
        dot.classList.add("dot-active");
      } else {
        dot.classList.remove("dot-active");
        dot.classList.add("dot-inactive");
      }
    });
  }

  document.getElementById("carouselPrevBtn").addEventListener("click", function () {
    showHeroSlide(currentHeroSlide - 1);
  });

  document.getElementById("carouselNextBtn").addEventListener("click", function () {
    showHeroSlide(currentHeroSlide + 1);
  });

  heroDots.forEach((dot) => {
    dot.addEventListener("click", function () {
      showHeroSlide(Number(this.getAttribute("data-slide-idx")));
    });
  });

  // --- VIDEO PROMOSI WIREFRAME ---
  function playLocalPromoVideo() {
    if (!promoVideoBox || promoVideoBox.dataset.playing === "true") return;
    promoVideoBox.dataset.playing = "true";
    promoVideoBox.classList.remove("cursor-pointer");
    promoVideoBox.removeAttribute("role");
    promoVideoBox.removeAttribute("tabindex");

    promoVideoBox.innerHTML = `
      <video
        class="w-full h-full object-contain bg-neutral-900"
        controls
        autoplay
        playsinline
      >
        <source src="assets/video/promo-toko-buku.mp4" type="video/mp4" />
        File video belum ditambahkan di assets/video/promo-toko-buku.mp4.
      </video>
    `;
  }

  if (promoVideoBox) {
    promoVideoBox.addEventListener("click", playLocalPromoVideo);
    promoVideoBox.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        playLocalPromoVideo();
      }
    });
  }

  // --- RENDER KARTU BUKU WIREFRAME (F1 & F2) ---
  function createBookCardHTML(book) {
    const coverBg = book.color || "#E5E5E5";
    return `
      <div class="book-card-item bg-white border border-neutral-300 rounded-xl p-3.5 flex flex-col justify-between">
        <div>
          <div data-open-detail="${book.kode}" style="background-color: ${coverBg};" class="book-hardcover aspect-[3/4] w-full mb-3 cursor-pointer text-base sm:text-lg">
            <span>${book.judul}</span>
          </div>
          <h3 data-open-detail="${book.kode}" class="font-bold text-sm text-neutral-900 cursor-pointer hover:underline">
            ${book.judul}
          </h3>
          <p class="text-xs text-neutral-500 mt-0.5">${book.penulis}</p>
          <p class="font-bold text-sm text-neutral-900 mt-1.5">${Store.formatRupiah(book.harga)}</p>
        </div>
        <button type="button" data-quick-order="${book.kode}" class="btn-wire-dark mt-3 w-full py-2 text-xs font-semibold rounded-md transition">
          Pesan
        </button>
      </div>
    `;
  }

  function renderBestSellerBooks() {
    const books = Store.getBooks().slice(0, 4);
    const grid = document.getElementById("bestSellerGrid");
    grid.innerHTML = books.map(createBookCardHTML).join("");
  }

  function renderCatalogBooks() {
    const books = Store.getBooks();
    const keyword = document.getElementById("catalogSearchInput").value.trim().toLowerCase();

    const filtered = books.filter((b) => {
      const matchCat = activeCatalogCategory === "Semua" || b.kategori === activeCatalogCategory;
      const matchSearch =
        b.judul.toLowerCase().includes(keyword) || b.penulis.toLowerCase().includes(keyword);
      return matchCat && matchSearch;
    });

    const grid = document.getElementById("catalogBookGrid");
    grid.innerHTML = filtered.length
      ? filtered.map(createBookCardHTML).join("")
      : '<div class="col-span-full text-center py-12 text-sm text-neutral-500">Buku tidak ditemukan.</div>';
  }

  document.getElementById("btnCatalogSearch").addEventListener("click", renderCatalogBooks);
  document.getElementById("catalogSearchInput").addEventListener("input", renderCatalogBooks);

  document.querySelectorAll(".cat-filter-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      activeCatalogCategory = this.getAttribute("data-cat");
      document.querySelectorAll(".cat-filter-btn").forEach((b) => b.classList.remove("active"));
      this.classList.add("active");
      renderCatalogBooks();
    });
  });

  // --- F3 - DETAIL BUKU ---
  function openBookDetail(kode) {
    const book = Store.getBooks().find((b) => b.kode === kode) || Store.getBooks()[0];
    if (!book) return;

    selectedDetailBookKode = book.kode;
    const coverBg = book.color || "#E5E5E5";
    document.getElementById("detailBookVisualContainer").innerHTML = `
      <div style="background-color: ${coverBg};" class="book-hardcover book-hardcover-lg aspect-[3/4] w-full text-2xl sm:text-3xl">
        <span>${book.judul}</span>
      </div>
    `;
    document.getElementById("detailBookTitle").textContent = book.judul;
    document.getElementById("detailBookMeta").textContent = `${book.penulis} · ${book.kategori}`;
    document.getElementById("detailBookPrice").textContent = Store.formatRupiah(book.harga);
    document.getElementById("detailBookStock").textContent = `Stok: ${book.stok}`;
    document.getElementById("detailBookDesc").textContent =
      book.deskripsi ||
      "Sinopsis singkat buku ditampilkan di bagian ini, beserta informasi penerbit, tahun terbit, jumlah halaman, dan ISBN.";

    switchFrontendView("f3");
  }

  document.getElementById("btnDetailOrderNow").addEventListener("click", function () {
    requireAuthForOrder(selectedDetailBookKode);
  });

  // --- F4 - FORM PEMESANAN ---
  function populateOrderBookDropdown(selectedKode) {
    const books = Store.getBooks();
    const select = document.getElementById("f4Buku");
    const targetKode = selectedKode || (books[0] ? books[0].kode : "");
    const defaultOption = '<option value="" disabled>Pilih buku</option>';
    const options = books
      .map(
        (b) =>
          `<option value="${b.kode}" ${b.kode === targetKode ? "selected" : ""}>${b.judul} (${Store.formatRupiah(b.harga)})</option>`
      )
      .join("");
    select.innerHTML = defaultOption + options;
  }

  function prepareOrderForm(selectedKode) {
    populateOrderBookDropdown(selectedKode);
    const user = Store.getUser();
    const badge = document.getElementById("f4ActiveUserBadge");
    const namaInput = document.getElementById("f4Nama");

    if (user) {
      badge.textContent = `Akun aktif: ${user.nama || user.email} (${user.email})`;
      badge.classList.remove("hidden");
      if (!namaInput.value.trim() && user.nama) {
        namaInput.value = user.nama;
      }
    } else {
      badge.textContent = "";
      badge.classList.add("hidden");
    }
  }

  document.getElementById("orderCheckoutForm").addEventListener("submit", function (e) {
    e.preventDefault();

    // Double guard jika user mencoba submit tanpa akun aktif
    if (!Store.getUser()) {
      requireAuthForOrder(document.getElementById("f4Buku").value || selectedDetailBookKode);
      return;
    }

    const books = Store.getBooks();
    const kodeBuku = document.getElementById("f4Buku").value;
    const selectedBook = books.find((b) => b.kode === kodeBuku) || books[0];
    if (!selectedBook) return;

    const jumlah = Math.max(1, parseInt(document.getElementById("f4Jumlah").value, 10) || 1);
    const nama = document.getElementById("f4Nama").value.trim();
    const hp = document.getElementById("f4Hp").value.trim();
    const alamat = document.getElementById("f4Alamat").value.trim();
    const metode = document.getElementById("f4Metode").value;

    const orderNo = Store.nextOrderCode();
    const totalHarga = selectedBook.harga * jumlah;

    const orders = Store.getOrders();
    orders.unshift({
      no: orderNo,
      pelanggan: nama,
      hp: hp,
      alamat: alamat,
      buku: selectedBook.judul,
      jumlah: jumlah,
      total: totalHarga,
      metode: metode,
      status: "Baru"
    });
    Store.saveOrders(orders);

    selectedBook.stok = Math.max(0, Number(selectedBook.stok) - jumlah);
    Store.saveBooks(books);

    document.getElementById("f6OrderNote").textContent =
      `No. Pesanan: ${orderNo}. Admin akan segera memproses pesanan Anda.`;

    this.reset();
    document.getElementById("f4Jumlah").value = 1;
    switchFrontendView("f6");
  });

  // --- F5 - RENDER NAVBAR, LOGIN & REGISTER ---
  function renderNavbarUser() {
    const user = Store.getUser();
    const desktopAuth = document.getElementById("navbarAuthContainer");
    const mobileAuth = document.getElementById("mobileAuthContainer");

    if (user) {
      desktopAuth.innerHTML = `
        <span class="user-display-label text-xs font-semibold text-neutral-700"></span>
        <button type="button" id="btnUserLogout" class="btn-wire-outline px-4 py-1.5 text-xs font-semibold rounded-md">
          Keluar
        </button>
      `;
      mobileAuth.innerHTML = `
        <div class="flex items-center justify-between">
          <span class="user-display-label text-xs font-semibold text-neutral-700"></span>
          <button type="button" id="btnUserLogoutMobile" class="btn-wire-outline px-3 py-1.5 text-xs font-semibold rounded">Keluar</button>
        </div>
      `;

      const labelText = user.nama || user.email;
      desktopAuth.querySelector(".user-display-label").textContent = labelText;
      mobileAuth.querySelector(".user-display-label").textContent = labelText;

      const handleLogout = function () {
        Store.logoutUser();
        renderNavbarUser();
        if (currentActiveView === "f4") {
          switchFrontendView("f1");
        }
      };

      document.getElementById("btnUserLogout").addEventListener("click", handleLogout);
      document.getElementById("btnUserLogoutMobile").addEventListener("click", handleLogout);
    } else {
      desktopAuth.innerHTML = `
        <button type="button" data-nav="f5" class="nav-trigger btn-wire-dark px-5 py-2 text-sm font-semibold rounded-md transition">
          Masuk
        </button>
      `;
      mobileAuth.innerHTML = `
        <button type="button" data-nav="f5" class="nav-trigger btn-wire-dark w-full py-2 text-sm font-semibold rounded-md">
          Masuk
        </button>
      `;
    }
  }

  f5LoginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const email = document.getElementById("f5LoginEmail").value.trim();
    const password = document.getElementById("f5LoginPassword").value;

    const result = Store.authenticateUser(email, password);
    if (!result.ok) {
      showAuthMessage(result.message);
      return;
    }

    Store.setUser(result.user);
    this.reset();
    showAuthMessage("");
    renderNavbarUser();
    completeAuthRedirect();
  });

  f5RegisterForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const nama = document.getElementById("f5RegNama").value.trim();
    const email = document.getElementById("f5RegEmail").value.trim();
    const password = document.getElementById("f5RegPassword").value;
    const confirmPassword = document.getElementById("f5RegConfirmPassword").value;

    if (password !== confirmPassword) {
      showAuthMessage("Konfirmasi password tidak cocok.");
      return;
    }

    const result = Store.registerAccount({ nama, email, password });
    if (!result.ok) {
      showAuthMessage(result.message);
      return;
    }

    Store.setUser(result.user);
    this.reset();
    showAuthMessage("");
    renderNavbarUser();
    completeAuthRedirect();
  });

  // Inisialisasi awal
  renderBestSellerBooks();
  renderCatalogBooks();
  populateOrderBookDropdown("BK001");
  renderNavbarUser();
});