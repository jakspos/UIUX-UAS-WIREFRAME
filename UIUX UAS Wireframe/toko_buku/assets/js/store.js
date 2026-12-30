/* Shared Store - Toko Buku Kelompok 10 (Wireframe Grayscale + Auth) */

(function () {
  const KEYS = {
    BOOKS: "tb_kel10_books_wireframe_v1",
    CATEGORIES: "tb_kel10_categories_wireframe_v1",
    ORDERS: "tb_kel10_orders_wireframe_v1",
    USER: "tb_kel10_user_wireframe_v1",
    ACCOUNTS: "tb_kel10_accounts_wireframe_v1"
  };

  const DEFAULT_BOOKS = [
    {
      kode: "BK001",
      judul: "Laskar Pelangi",
      penulis: "Andrea Hirata",
      kategori: "Novel",
      harga: 89000,
      stok: 24,
      color: "#E5E5E5",
      deskripsi:
        "Sinopsis singkat buku ditampilkan di bagian ini, beserta informasi penerbit, tahun terbit, jumlah halaman, dan ISBN."
    },
    {
      kode: "BK002",
      judul: "Bumi",
      penulis: "Tere Liye",
      kategori: "Novel",
      harga: 99000,
      stok: 21,
      color: "#D4D4D4",
      deskripsi:
        "Petualangan Raib, Seli, dan Ali menjelajahi dunia paralel penuh misteri. Penerbit Gramedia Pustaka Utama, 440 halaman."
    },
    {
      kode: "BK003",
      judul: "Filosofi Teras",
      penulis: "Henry Manampiring",
      kategori: "Pengembangan Diri",
      harga: 98000,
      stok: 18,
      color: "#DEDEDE",
      deskripsi:
        "Filsafat Yunani-Romawi kuno yang relevan untuk mengendalikan emosi negatif di masa kini. Penerbit Kompas, 346 halaman."
    },
    {
      kode: "BK004",
      judul: "Atomic Habits",
      penulis: "James Clear",
      kategori: "Pengembangan Diri",
      harga: 108000,
      stok: 15,
      color: "#CCCCCC",
      deskripsi:
        "Perubahan kecil yang memberikan hasil luar biasa dalam membentuk kebiasaan baik dan menghilangkan kebiasaan buruk."
    },
    {
      kode: "BK005",
      judul: "Algoritma & Web",
      penulis: "Budi Raharjo",
      kategori: "Pendidikan",
      harga: 115000,
      stok: 30,
      color: "#E5E5E5",
      deskripsi:
        "Buku referensi perkuliahan Informatika membahas HTML5, CSS3, JavaScript, dan perancangan sistem informasi berbasis web."
    },
    {
      kode: "BK006",
      judul: "Detektif Conan",
      penulis: "Gosho Aoyama",
      kategori: "Komik",
      harga: 45000,
      stok: 40,
      color: "#D4D4D4",
      deskripsi:
        "Edisi spesial kisah detektif legendaris Shinichi Kudo dalam memecahkan kasus-kasus rumit."
    },
    {
      kode: "BK007",
      judul: "Desain UI/UX",
      penulis: "Rina Kartika",
      kategori: "Pendidikan",
      harga: 95000,
      stok: 22,
      color: "#DEDEDE",
      deskripsi:
        "Panduan praktis menyusun wireframe, user flow, dan prototype interaktif menggunakan Figma."
    },
    {
      kode: "BK008",
      judul: "Doraemon",
      penulis: "Fujiko F. Fujio",
      kategori: "Komik",
      harga: 40000,
      stok: 35,
      color: "#CCCCCC",
      deskripsi:
        "Kisah persahabatan Nobita dan Doraemon dengan berbagai alat canggih dari abad ke-22."
    }
  ];

  const DEFAULT_CATEGORIES = [
    { kode: "KT01", nama: "Novel", deskripsi: "Fiksi dan sastra", jumlahBuku: 54 },
    { kode: "KT02", nama: "Pendidikan", deskripsi: "Buku pelajaran", jumlahBuku: 38 },
    { kode: "KT03", nama: "Pengembangan Diri", deskripsi: "Motivasi dan produktivitas", jumlahBuku: 21 },
    { kode: "KT04", nama: "Komik", deskripsi: "Komik dan manga", jumlahBuku: 15 },
    { kode: "KT05", nama: "Teknologi", deskripsi: "Pemrograman dan web", jumlahBuku: 19 },
    { kode: "KT06", nama: "Sejarah", deskripsi: "Sejarah nasional dan dunia", jumlahBuku: 12 }
  ];

  const DEFAULT_ORDERS = [
    {
      no: "TB-0012",
      pelanggan: "Siti",
      hp: "081234567890",
      alamat: "Jl. Margonda Raya No. 12, Depok",
      buku: "Laskar Pelangi",
      jumlah: 1,
      total: 89000,
      metode: "Transfer Bank / COD",
      status: "Baru"
    },
    {
      no: "TB-0011",
      pelanggan: "Budi",
      hp: "081298765432",
      alamat: "Jl. Lenteng Agung No. 45, Jakarta Selatan",
      buku: "Bumi",
      jumlah: 2,
      total: 198000,
      metode: "Transfer Bank",
      status: "Diproses"
    },
    {
      no: "TB-0010",
      pelanggan: "Rina",
      hp: "085711223344",
      alamat: "Kelapa Dua, Cimanggis, Depok",
      buku: "Atomic Habits",
      jumlah: 1,
      total: 108000,
      metode: "COD",
      status: "Dikirim"
    },
    {
      no: "TB-0009",
      pelanggan: "Andi",
      hp: "082199887766",
      alamat: "Beji Timur, Kota Depok",
      buku: "Filosofi Teras",
      jumlah: 1,
      total: 98000,
      metode: "Transfer Bank",
      status: "Selesai"
    }
  ];

  function init() {
    if (!localStorage.getItem(KEYS.BOOKS)) {
      localStorage.setItem(KEYS.BOOKS, JSON.stringify(DEFAULT_BOOKS));
    }
    if (!localStorage.getItem(KEYS.CATEGORIES)) {
      localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
    }
    if (!localStorage.getItem(KEYS.ORDERS)) {
      localStorage.setItem(KEYS.ORDERS, JSON.stringify(DEFAULT_ORDERS));
    }
    if (!localStorage.getItem(KEYS.ACCOUNTS)) {
      localStorage.setItem(KEYS.ACCOUNTS, JSON.stringify([]));
    }
  }

  init();

  window.TokoBukuStore = {
    getBooks: function () {
      return JSON.parse(localStorage.getItem(KEYS.BOOKS) || "[]");
    },
    saveBooks: function (list) {
      localStorage.setItem(KEYS.BOOKS, JSON.stringify(list));
    },
    getCategories: function () {
      return JSON.parse(localStorage.getItem(KEYS.CATEGORIES) || "[]");
    },
    saveCategories: function (list) {
      localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(list));
    },
    getOrders: function () {
      return JSON.parse(localStorage.getItem(KEYS.ORDERS) || "[]");
    },
    saveOrders: function (list) {
      localStorage.setItem(KEYS.ORDERS, JSON.stringify(list));
    },
    getAccounts: function () {
      return JSON.parse(localStorage.getItem(KEYS.ACCOUNTS) || "[]");
    },
    saveAccounts: function (list) {
      localStorage.setItem(KEYS.ACCOUNTS, JSON.stringify(list));
    },
    registerAccount: function (data) {
      const nama = String(data.nama || "").trim();
      const email = String(data.email || "").trim().toLowerCase();
      const password = String(data.password || "");

      if (!nama || !email || !password) {
        return { ok: false, message: "Semua kolom pendaftaran wajib diisi." };
      }
      if (password.length < 6) {
        return { ok: false, message: "Password minimal 6 karakter." };
      }

      const accounts = this.getAccounts();
      const exists = accounts.some((acc) => acc.email.toLowerCase() === email);
      if (exists) {
        return {
          ok: false,
          message: "Email sudah terdaftar. Silakan masuk lewat tab Masuk."
        };
      }

      accounts.push({
        nama: nama,
        email: email,
        password: password,
        createdAt: new Date().toISOString()
      });
      this.saveAccounts(accounts);

      return { ok: true, user: { nama: nama, email: email } };
    },
    authenticateUser: function (emailInput, passwordInput) {
      const email = String(emailInput || "").trim().toLowerCase();
      const password = String(passwordInput || "");
      const accounts = this.getAccounts();

      const found = accounts.find((acc) => acc.email.toLowerCase() === email);
      if (!found) {
        return {
          ok: false,
          message: "Akun belum terdaftar. Silakan buat akun dulu di tab Daftar Akun."
        };
      }
      if (found.password !== password) {
        return {
          ok: false,
          message: "Password salah. Silakan periksa kembali."
        };
      }

      return { ok: true, user: { nama: found.nama, email: found.email } };
    },
    getUser: function () {
      const raw = localStorage.getItem(KEYS.USER);
      return raw ? JSON.parse(raw) : null;
    },
    setUser: function (user) {
      localStorage.setItem(KEYS.USER, JSON.stringify(user));
    },
    logoutUser: function () {
      localStorage.removeItem(KEYS.USER);
    },
    formatRupiah: function (num) {
      return "Rp " + Number(num || 0).toLocaleString("id-ID");
    },
    nextOrderCode: function () {
      const orders = this.getOrders();
      let maxNum = 12;
      orders.forEach((o) => {
        const match = String(o.no).match(/(\d+)/);
        if (match) {
          const n = parseInt(match[1], 10);
          if (n > maxNum) maxNum = n;
        }
      });
      return "TB-" + String(maxNum + 1).padStart(4, "0");
    },
    resetDefault: function () {
      localStorage.setItem(KEYS.BOOKS, JSON.stringify(DEFAULT_BOOKS));
      localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
      localStorage.setItem(KEYS.ORDERS, JSON.stringify(DEFAULT_ORDERS));
    }
  };
})();