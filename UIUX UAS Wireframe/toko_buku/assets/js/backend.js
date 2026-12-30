/* Backend Wireframe Controller (B1 - B7 & Modal) - Toko Buku Kelompok 10 */

document.addEventListener("DOMContentLoaded", function () {
  const Store = window.TokoBukuStore;
  const adminToastAlert = document.getElementById("adminToastAlert");

  function showAdminMessage(msg) {
    if (!adminToastAlert) return;
    adminToastAlert.textContent = msg;
    adminToastAlert.classList.remove("d-none");
    setTimeout(function () {
      adminToastAlert.classList.add("d-none");
    }, 3000);
  }

  if (!Store) {
    showAdminMessage("File assets/js/store.js tidak terbaca. Pastikan path folder sudah benar.");
    return;
  }

  const PAGE_SIZE = 4;
  let bookPage = 1;
  let categoryPage = 1;
  let orderPage = 1;
  let pendingDelete = null;

  const adminSidebar = document.getElementById("adminSidebar");
  const sidebarButtons = document.querySelectorAll(".sidebar-menu-btn[data-admin-view]");
  const adminPanels = document.querySelectorAll(".admin-view-panel");
  const deleteModalEl = document.getElementById("deleteConfirmModal");

  const deleteModal =
    window.bootstrap && window.bootstrap.Modal
      ? new window.bootstrap.Modal(deleteModalEl)
      : {
          show: function () {
            deleteModalEl.classList.add("show", "d-block");
            deleteModalEl.style.backgroundColor = "rgba(0,0,0,0.4)";
          },
          hide: function () {
            deleteModalEl.classList.remove("show", "d-block");
            deleteModalEl.style.backgroundColor = "";
          }
        };

  document.getElementById("btnCancelDeleteModal").addEventListener("click", function () {
    pendingDelete = null;
    deleteModal.hide();
  });

  // Template SVG X-Box untuk reset preview sampul buku (B3)
  const XBOX_SVG = `
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <line x1="0" y1="0" x2="100" y2="100" stroke="#C8C8C8" stroke-width="1" vector-effect="non-scaling-stroke" />
      <line x1="100" y1="0" x2="0" y2="100" stroke="#C8C8C8" stroke-width="1" vector-effect="non-scaling-stroke" />
    </svg>
  `;

  // --- NAVIGASI VIEW B1 - B7 ---
  function switchAdminPanel(panelId, activeMenuKey) {
    adminPanels.forEach((p) => {
      p.classList.toggle("d-none", p.id !== "view-" + panelId);
    });

    const menuToHighlight = activeMenuKey || panelId;
    sidebarButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-admin-view") === menuToHighlight);
    });
  }

  sidebarButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      const target = this.getAttribute("data-admin-view");
      switchAdminPanel(target, target);
      if (target === "b1") renderDashboard();
      if (target === "b2") renderBooksTable();
      if (target === "b4") renderCategoriesTable();
      if (target === "b6") renderOrdersTable();
    });
  });

  document.getElementById("btnSidebarToggle").addEventListener("click", function () {
    adminSidebar.classList.toggle("collapsed");
  });

  document.getElementById("btnResetDemoData").addEventListener("click", function () {
    Store.resetDefault();
    bookPage = 1;
    categoryPage = 1;
    orderPage = 1;
    renderDashboard();
    renderBooksTable();
    renderCategoriesTable();
    renderOrdersTable();
    showAdminMessage("Data berhasil dikembalikan ke data awal.");
  });

  // --- B1: DASHBOARD ADMIN ---
  function renderDashboard() {
    const books = Store.getBooks();
    const categories = Store.getCategories();
    const orders = Store.getOrders();

    document.getElementById("statTotalBuku").textContent = 120 + books.length;
    document.getElementById("statTotalKategori").textContent = 2 + categories.length;
    document.getElementById("statPesananBaru").textContent = 38 + orders.length;
    document.getElementById("statPenjualanBulan").textContent = "Rp 5,2 jt";
  }

  // --- HELPER PAGINASI ---
  function renderPaginationBar(containerId, currentPage, totalPages, onPageChange) {
    const container = document.getElementById(containerId);
    const safeTotal = Math.max(1, totalPages);
    let pagesHtml = `<button type="button" class="wire-page-btn" data-page="${Math.max(1, currentPage - 1)}">&lsaquo;</button>`;

    for (let i = 1; i <= safeTotal; i++) {
      const cls = i === currentPage ? "wire-page-btn active" : "wire-page-btn";
      pagesHtml += `<button type="button" class="${cls}" data-page="${i}">${i}</button>`;
    }

    pagesHtml += `<button type="button" class="wire-page-btn" data-page="${Math.min(safeTotal, currentPage + 1)}">&rsaquo;</button>`;

    container.innerHTML = `<span>Halaman ${currentPage} dari ${safeTotal}</span> <span class="ms-1 d-inline-flex align-items-center gap-1">${pagesHtml}</span>`;

    container.querySelectorAll("button[data-page]").forEach((btn) => {
      btn.addEventListener("click", function () {
        onPageChange(Number(this.getAttribute("data-page")));
      });
    });
  }

  // =========================================================================
  // B2 & B3: CRUD DATA BUKU
  // =========================================================================
  function renderBooksTable() {
    const books = Store.getBooks();
    const q = document.getElementById("searchBookQuery").value.trim().toLowerCase();

    const filtered = books.filter(
      (b) =>
        b.kode.toLowerCase().includes(q) ||
        b.judul.toLowerCase().includes(q) ||
        b.penulis.toLowerCase().includes(q)
    );

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (bookPage > totalPages) bookPage = totalPages;

    const start = (bookPage - 1) * PAGE_SIZE;
    const slice = filtered.slice(start, start + PAGE_SIZE);

    const tbody = document.getElementById("tbodyBooks");
    tbody.innerHTML = slice.length
      ? slice
          .map(
            (b) => `
          <tr>
            <td>${b.kode}</td>
            <td>${b.judul}</td>
            <td>${b.penulis}</td>
            <td>${Store.formatRupiah(b.harga)}</td>
            <td>${b.stok}</td>
            <td class="text-nowrap">
              <button type="button" data-edit-book="${b.kode}" class="btn btn-wire-table-action me-2">Edit</button>
              <button type="button" data-del-type="book" data-del-id="${b.kode}" class="btn btn-wire-table-action">Hapus</button>
            </td>
          </tr>
        `
          )
          .join("")
      : '<tr><td colspan="6" class="text-center text-muted py-3">Data buku tidak ditemukan.</td></tr>';

    renderPaginationBar("paginationBooks", bookPage, totalPages, function (nextPage) {
      bookPage = nextPage;
      renderBooksTable();
    });
  }

  function populateBookCategorySelect(selectedName) {
    const cats = Store.getCategories();
    const select = document.getElementById("inputBookKategori");
    select.innerHTML =
      `<option value="" disabled ${selectedName ? "" : "selected"}>Pilih kategori</option>` +
      cats
        .map((c) => `<option value="${c.nama}" ${c.nama === selectedName ? "selected" : ""}>${c.nama}</option>`)
        .join("");
  }

  // Preview gambar opsional saat X-box Sampul Buku (B3) diklik
  const coverUploadPreview = document.getElementById("coverUploadPreview");
  const inputBookCoverFile = document.getElementById("inputBookCoverFile");

  function resetCoverPreview() {
    if (coverUploadPreview) coverUploadPreview.innerHTML = XBOX_SVG;
    if (inputBookCoverFile) inputBookCoverFile.value = "";
  }

  if (coverUploadPreview && inputBookCoverFile) {
    coverUploadPreview.addEventListener("click", function () {
      inputBookCoverFile.click();
    });
    coverUploadPreview.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        inputBookCoverFile.click();
      }
    });
    inputBookCoverFile.addEventListener("change", function () {
      const file = this.files && this.files[0];
      if (!file) {
        resetCoverPreview();
        return;
      }
      const reader = new FileReader();
      reader.onload = function (ev) {
        coverUploadPreview.innerHTML = `<img src="${ev.target.result}" alt="Preview Sampul Buku" />`;
      };
      reader.readAsDataURL(file);
    });
  }

  document.getElementById("btnOpenAddBook").addEventListener("click", function () {
    const books = Store.getBooks();
    document.getElementById("formCrudBook").reset();
    document.getElementById("bookFormMode").value = "add";
    document.getElementById("inputBookKode").value = "BK" + String(books.length + 1).padStart(3, "0");
    document.getElementById("inputBookKode").readOnly = false;
    populateBookCategorySelect("");
    resetCoverPreview();
    switchAdminPanel("b3", "b2");
  });

  document.getElementById("btnCancelBookForm").addEventListener("click", function () {
    switchAdminPanel("b2", "b2");
  });

  document.getElementById("formCrudBook").addEventListener("submit", function (e) {
    e.preventDefault();
    const books = Store.getBooks();
    const mode = document.getElementById("bookFormMode").value;
    const kode = document.getElementById("inputBookKode").value.trim();
    const judul = document.getElementById("inputBookJudul").value.trim();
    const penulis = document.getElementById("inputBookPenulis").value.trim();
    const kategori = document.getElementById("inputBookKategori").value;
    const harga = Number(document.getElementById("inputBookHarga").value);
    const stok = Number(document.getElementById("inputBookStok").value);

    if (mode === "edit") {
      const idx = books.findIndex((b) => b.kode === kode);
      if (idx !== -1) {
        books[idx] = { ...books[idx], judul, penulis, kategori, harga, stok };
      }
      showAdminMessage(`Data buku ${kode} berhasil diperbarui.`);
    } else {
      books.push({
        kode,
        judul,
        penulis,
        kategori,
        harga,
        stok,
        color: "#E5E5E5",
        deskripsi:
          "Sinopsis singkat buku ditampilkan di bagian ini, beserta informasi penerbit, tahun terbit, jumlah halaman, dan ISBN."
      });
      showAdminMessage(`Buku baru ${judul} berhasil ditambahkan.`);
    }

    Store.saveBooks(books);
    renderBooksTable();
    renderDashboard();
    switchAdminPanel("b2", "b2");
  });

  document.getElementById("btnSearchBook").addEventListener("click", function () {
    bookPage = 1;
    renderBooksTable();
  });
  document.getElementById("searchBookQuery").addEventListener("input", function () {
    bookPage = 1;
    renderBooksTable();
  });

  // =========================================================================
  // B4 & B5: CRUD DATA KATEGORI
  // =========================================================================
  function renderCategoriesTable() {
    const categories = Store.getCategories();
    const q = document.getElementById("searchCategoryQuery").value.trim().toLowerCase();

    const filtered = categories.filter(
      (c) =>
        c.kode.toLowerCase().includes(q) ||
        c.nama.toLowerCase().includes(q) ||
        c.deskripsi.toLowerCase().includes(q)
    );

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (categoryPage > totalPages) categoryPage = totalPages;

    const start = (categoryPage - 1) * PAGE_SIZE;
    const slice = filtered.slice(start, start + PAGE_SIZE);

    const tbody = document.getElementById("tbodyCategories");
    tbody.innerHTML = slice.length
      ? slice
          .map(
            (c) => `
          <tr>
            <td>${c.kode}</td>
            <td>${c.nama}</td>
            <td>${c.deskripsi}</td>
            <td>${c.jumlahBuku}</td>
            <td class="text-nowrap">
              <button type="button" data-edit-cat="${c.kode}" class="btn btn-wire-table-action me-2">Edit</button>
              <button type="button" data-del-type="category" data-del-id="${c.kode}" class="btn btn-wire-table-action">Hapus</button>
            </td>
          </tr>
        `
          )
          .join("")
      : '<tr><td colspan="5" class="text-center text-muted py-3">Data kategori tidak ditemukan.</td></tr>';

    renderPaginationBar("paginationCategories", categoryPage, totalPages, function (nextPage) {
      categoryPage = nextPage;
      renderCategoriesTable();
    });
  }

  document.getElementById("btnOpenAddCategory").addEventListener("click", function () {
    const cats = Store.getCategories();
    document.getElementById("formCrudCategory").reset();
    document.getElementById("catFormMode").value = "add";
    document.getElementById("inputCatKode").value = "KT" + String(cats.length + 1).padStart(2, "0");
    document.getElementById("inputCatKode").readOnly = false;
    switchAdminPanel("b5", "b4");
  });

  document.getElementById("btnCancelCategoryForm").addEventListener("click", function () {
    switchAdminPanel("b4", "b4");
  });

  document.getElementById("formCrudCategory").addEventListener("submit", function (e) {
    e.preventDefault();
    const cats = Store.getCategories();
    const mode = document.getElementById("catFormMode").value;
    const kode = document.getElementById("inputCatKode").value.trim();
    const nama = document.getElementById("inputCatNama").value.trim();
    const deskripsi = document.getElementById("inputCatDeskripsi").value.trim();

    if (mode === "edit") {
      const idx = cats.findIndex((c) => c.kode === kode);
      if (idx !== -1) {
        cats[idx] = { ...cats[idx], nama, deskripsi };
      }
      showAdminMessage(`Kategori ${kode} berhasil diperbarui.`);
    } else {
      cats.push({ kode, nama, deskripsi, jumlahBuku: 0 });
      showAdminMessage(`Kategori baru ${nama} berhasil ditambahkan.`);
    }

    Store.saveCategories(cats);
    renderCategoriesTable();
    renderDashboard();
    switchAdminPanel("b4", "b4");
  });

  document.getElementById("btnSearchCategory").addEventListener("click", function () {
    categoryPage = 1;
    renderCategoriesTable();
  });
  document.getElementById("searchCategoryQuery").addEventListener("input", function () {
    categoryPage = 1;
    renderCategoriesTable();
  });

  // =========================================================================
  // B6 & B7: CRUD DATA PESANAN
  // =========================================================================
  function renderOrdersTable() {
    const orders = Store.getOrders();
    const q = document.getElementById("searchOrderQuery").value.trim().toLowerCase();

    const filtered = orders.filter(
      (o) =>
        o.no.toLowerCase().includes(q) ||
        o.pelanggan.toLowerCase().includes(q) ||
        o.buku.toLowerCase().includes(q) ||
        o.status.toLowerCase().includes(q)
    );

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (orderPage > totalPages) orderPage = totalPages;

    const start = (orderPage - 1) * PAGE_SIZE;
    const slice = filtered.slice(start, start + PAGE_SIZE);

    const tbody = document.getElementById("tbodyOrders");
    tbody.innerHTML = slice.length
      ? slice
          .map(
            (o) => `
          <tr>
            <td>${o.no}</td>
            <td>${o.pelanggan}</td>
            <td>${o.buku}</td>
            <td>${Store.formatRupiah(o.total)}</td>
            <td>${o.status}</td>
            <td class="text-nowrap">
              <button type="button" data-edit-order="${o.no}" class="btn btn-wire-table-action me-2">Edit</button>
              <button type="button" data-del-type="order" data-del-id="${o.no}" class="btn btn-wire-table-action">Hapus</button>
            </td>
          </tr>
        `
          )
          .join("")
      : '<tr><td colspan="6" class="text-center text-muted py-3">Data pesanan tidak ditemukan.</td></tr>';

    renderPaginationBar("paginationOrders", orderPage, totalPages, function (nextPage) {
      orderPage = nextPage;
      renderOrdersTable();
    });
  }

  function populateOrderBookSelect(selectedTitle) {
    const books = Store.getBooks();
    const select = document.getElementById("inputOrderBuku");
    select.innerHTML =
      `<option value="" disabled ${selectedTitle ? "" : "selected"}>Pilih buku</option>` +
      books
        .map((b) => `<option value="${b.judul}" ${b.judul === selectedTitle ? "selected" : ""}>${b.judul}</option>`)
        .join("");
  }

  document.getElementById("btnOpenAddOrder").addEventListener("click", function () {
    document.getElementById("formCrudOrder").reset();
    document.getElementById("orderFormMode").value = "add";
    document.getElementById("inputOrderNo").value = Store.nextOrderCode();
    document.getElementById("inputOrderNo").readOnly = false;
    document.getElementById("inputOrderJumlah").value = 1;
    document.getElementById("inputOrderStatus").value = "";
    populateOrderBookSelect("");
    switchAdminPanel("b7", "b6");
  });

  document.getElementById("btnCancelOrderForm").addEventListener("click", function () {
    switchAdminPanel("b6", "b6");
  });

  document.getElementById("formCrudOrder").addEventListener("submit", function (e) {
    e.preventDefault();
    const orders = Store.getOrders();
    const books = Store.getBooks();
    const mode = document.getElementById("orderFormMode").value;

    const no = document.getElementById("inputOrderNo").value.trim();
    const pelanggan = document.getElementById("inputOrderPelanggan").value.trim();
    const bukuJudul = document.getElementById("inputOrderBuku").value;
    const jumlah = Math.max(1, Number(document.getElementById("inputOrderJumlah").value) || 1);
    const status = document.getElementById("inputOrderStatus").value || "Baru";

    const foundBook = books.find((b) => b.judul === bukuJudul);
    const unitPrice = foundBook ? Number(foundBook.harga) : 89000;
    const total = unitPrice * jumlah;

    if (mode === "edit") {
      const idx = orders.findIndex((o) => o.no === no);
      if (idx !== -1) {
        orders[idx] = { ...orders[idx], pelanggan, buku: bukuJudul, jumlah, total, status };
      }
      showAdminMessage(`Pesanan ${no} berhasil diperbarui.`);
    } else {
      orders.unshift({
        no,
        pelanggan,
        hp: "-",
        alamat: "-",
        buku: bukuJudul,
        jumlah,
        total,
        metode: "Transfer Bank",
        status
      });
      showAdminMessage(`Pesanan baru ${no} berhasil ditambahkan.`);
    }

    Store.saveOrders(orders);
    renderOrdersTable();
    renderDashboard();
    switchAdminPanel("b6", "b6");
  });

  document.getElementById("btnSearchOrder").addEventListener("click", function () {
    orderPage = 1;
    renderOrdersTable();
  });
  document.getElementById("searchOrderQuery").addEventListener("input", function () {
    orderPage = 1;
    renderOrdersTable();
  });

  // =========================================================================
  // EVENT DELEGATION: EDIT & MODAL KONFIRMASI HAPUS
  // =========================================================================
  document.addEventListener("click", function (e) {
    const editBookBtn = e.target.closest("[data-edit-book]");
    if (editBookBtn) {
      const kode = editBookBtn.getAttribute("data-edit-book");
      const book = Store.getBooks().find((b) => b.kode === kode);
      if (!book) return;

      document.getElementById("bookFormMode").value = "edit";
      document.getElementById("inputBookKode").value = book.kode;
      document.getElementById("inputBookKode").readOnly = true;
      document.getElementById("inputBookJudul").value = book.judul;
      document.getElementById("inputBookPenulis").value = book.penulis;
      populateBookCategorySelect(book.kategori);
      document.getElementById("inputBookHarga").value = book.harga;
      document.getElementById("inputBookStok").value = book.stok;
      resetCoverPreview();

      switchAdminPanel("b3", "b2");
      return;
    }

    const editCatBtn = e.target.closest("[data-edit-cat]");
    if (editCatBtn) {
      const kode = editCatBtn.getAttribute("data-edit-cat");
      const cat = Store.getCategories().find((c) => c.kode === kode);
      if (!cat) return;

      document.getElementById("catFormMode").value = "edit";
      document.getElementById("inputCatKode").value = cat.kode;
      document.getElementById("inputCatKode").readOnly = true;
      document.getElementById("inputCatNama").value = cat.nama;
      document.getElementById("inputCatDeskripsi").value = cat.deskripsi;

      switchAdminPanel("b5", "b4");
      return;
    }

    const editOrderBtn = e.target.closest("[data-edit-order]");
    if (editOrderBtn) {
      const no = editOrderBtn.getAttribute("data-edit-order");
      const order = Store.getOrders().find((o) => o.no === no);
      if (!order) return;

      document.getElementById("orderFormMode").value = "edit";
      document.getElementById("inputOrderNo").value = order.no;
      document.getElementById("inputOrderNo").readOnly = true;
      document.getElementById("inputOrderPelanggan").value = order.pelanggan;
      populateOrderBookSelect(order.buku);
      document.getElementById("inputOrderJumlah").value = order.jumlah || 1;
      document.getElementById("inputOrderStatus").value = order.status;

      switchAdminPanel("b7", "b6");
      return;
    }

    const delBtn = e.target.closest("[data-del-id]");
    if (delBtn) {
      pendingDelete = {
        type: delBtn.getAttribute("data-del-type"),
        id: delBtn.getAttribute("data-del-id")
      };
      deleteModal.show();
    }
  });

  document.getElementById("btnConfirmDeleteAction").addEventListener("click", function () {
    if (!pendingDelete) return;

    if (pendingDelete.type === "book") {
      const updated = Store.getBooks().filter((b) => b.kode !== pendingDelete.id);
      Store.saveBooks(updated);
      renderBooksTable();
      showAdminMessage(`Data buku ${pendingDelete.id} berhasil dihapus.`);
    } else if (pendingDelete.type === "category") {
      const updated = Store.getCategories().filter((c) => c.kode !== pendingDelete.id);
      Store.saveCategories(updated);
      renderCategoriesTable();
      showAdminMessage(`Kategori ${pendingDelete.id} berhasil dihapus.`);
    } else if (pendingDelete.type === "order") {
      const updated = Store.getOrders().filter((o) => o.no !== pendingDelete.id);
      Store.saveOrders(updated);
      renderOrdersTable();
      showAdminMessage(`Pesanan ${pendingDelete.id} berhasil dihapus.`);
    }

    renderDashboard();
    pendingDelete = null;
    deleteModal.hide();
  });

  // Render awal
  renderDashboard();
  renderBooksTable();
  renderCategoriesTable();
  renderOrdersTable();
});