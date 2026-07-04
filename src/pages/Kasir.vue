<template>
  <div class="kasir-layout">
    <div class="products-panel card">
      <div class="panel-header">
        <div>
          <h2>Menu Produk</h2>
          <p>Pilih produk untuk ditambahkan ke keranjang</p>
        </div>
        <input
          v-model="search"
          placeholder="Cari produk..."
          class="input-field search-input"
        />
      </div>

      <div class="admin-form" v-if="user?.role === 'admin'">
        <input v-model="namaProduk" placeholder="Nama produk" class="input-field" />
        <input v-model="hargaProduk" placeholder="Harga" class="input-field" type="number" />
        <input v-model="stokProduk" placeholder="Stok" class="input-field" type="number" />
        <button class="btn btn-success" @click="tambahProduk">+ Tambah</button>
      </div>

      <div class="admin-form" v-if="editId">
        <input v-model="editNama" placeholder="Nama produk" class="input-field" />
        <input v-model="editHarga" placeholder="Harga" class="input-field" type="number" />
        <input v-model="editStok" placeholder="Stok" class="input-field" type="number" />
        <button class="btn btn-primary" @click="simpanEdit">Simpan</button>
      </div>

      <div class="produk-grid">
        <div
          class="produk-card"
          v-for="p in filteredProduk"
          :key="p.id"
          @click="tambahKeKeranjang(p)"
        >
          <div class="produk-badge">Menu</div>
          <h3>{{ p.nama }}</h3>
          <p class="price">Rp {{ Number(p.harga).toLocaleString("id-ID") }}</p>
          <p class="stock">Stok: {{ p.stok }}</p>

          <div v-if="isAdmin" class="admin-action">
            <button class="btn-mini edit" @click.stop="mulaiEdit(p)">Edit</button>
            <button class="btn-mini delete" @click.stop="hapusProduk(p.id)">Hapus</button>
          </div>
        </div>
      </div>
    </div>

    <div class="cart-panel card">
      <div class="cart-header">
        <h2>Keranjang</h2>
        <span v-if="!shiftOpen" class="badge badge-closed">Shift Tertutup</span>
      </div>

      <div class="cart-list">
        <div v-if="!cart.length" class="empty-cart">
          Keranjang masih kosong
        </div>

        <div class="cart-item" v-for="item in cart" :key="item.id">
          <div>
            <h4>{{ item.nama }}</h4>
            <p>{{ item.qty }} x Rp {{ Number(item.harga).toLocaleString("id-ID") }}</p>
          </div>
          <strong>Rp {{ (item.qty * item.harga).toLocaleString("id-ID") }}</strong>
        </div>
      </div>

      <div class="total-box">
        <span>Total</span>
        <strong>Rp {{ Number(total).toLocaleString("id-ID") }}</strong>
      </div>

      <div class="payment-section">
        <label class="payment-label">Metode Pembayaran</label>
        <div class="method-grid">
          <button
            v-for="m in METODE_PEMBAYARAN"
            :key="m.value"
            type="button"
            class="method-btn"
            :class="{ active: metodePembayaran === m.value }"
            @click="metodePembayaran = m.value"
          >
            {{ m.label }}
          </button>
        </div>
      </div>

      <input
        v-if="metodePembayaran === 'cash'"
        v-model="bayar"
        class="input-field"
        placeholder="Input uang bayar"
        type="number"
      />

      <p v-else class="digital-note">
        Pembayaran {{ formatMetode(metodePembayaran) }} — nominal pas Rp {{ Number(total).toLocaleString("id-ID") }}
      </p>

      <button class="btn btn-success full" @click="checkout">
        Bayar Sekarang
      </button>

      <button class="btn btn-warning full" @click="hold">
        Hold Transaksi
      </button>

      <div class="hold-section">
        <h3>Hold ({{ holdData.length }})</h3>

        <div v-if="!holdData.length" class="empty-cart">
          Tidak ada transaksi hold
        </div>

        <div class="hold-item" v-for="h in holdData" :key="h.id">
          <div>
            <strong>Hold #{{ h.id }}</strong>
            <p>Rp {{ Number(h.total || 0).toLocaleString("id-ID") }}</p>
          </div>
          <button class="btn btn-primary mini" @click="recall(h.id)">
            Recall
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import Swal from "sweetalert2";
import {
  getProduk,
  createTransaksi,
  holdTransaksi,
  getHold,
  recallHold,
  createProduk,
  deleteProduk,
  updateProduk,
  getShiftStatus
} from "../services/api";
import { METODE_PEMBAYARAN, formatMetode } from "../utils/payment";

const produk = ref([]);
const cart = ref([]);
const total = ref(0);
const bayar = ref("");
const metodePembayaran = ref("cash");
const search = ref("");
const holdData = ref([]);
const shiftOpen = ref(false);

const namaProduk = ref("");
const hargaProduk = ref("");
const stokProduk = ref("");
const editId = ref(null);
const editNama = ref("");
const editHarga = ref("");
const editStok = ref("");

const user = JSON.parse(localStorage.getItem("user")) || {};
const isAdmin = user?.role === "admin";

const refreshShift = async () => {
  const res = await getShiftStatus();
  shiftOpen.value = res.isOpen;
};

onMounted(async () => {
  const resProduk = await getProduk();
  produk.value = resProduk.data;
  await loadHold();
  await refreshShift();
});

const loadHold = async () => {
  const res = await getHold();
  if (res.success) {
    holdData.value = res.data;
  }
};

const filteredProduk = computed(() => {
  return produk.value.filter((p) =>
    p.nama.toLowerCase().includes(search.value.toLowerCase())
  );
});

const tambahProduk = async () => {
  if (!namaProduk.value || !hargaProduk.value || !stokProduk.value) {
    return Swal.fire({ icon: "warning", title: "Lengkapi data produk" });
  }

  const res = await createProduk({
    nama: namaProduk.value,
    harga: Number(hargaProduk.value),
    stok: Number(stokProduk.value)
  });

  Swal.fire({ icon: res.success ? "success" : "error", title: res.message });

  if (res.success) {
    namaProduk.value = "";
    hargaProduk.value = "";
    stokProduk.value = "";
    const data = await getProduk();
    produk.value = data.data;
  }
};

const tambahKeKeranjang = (p) => {
  const existing = cart.value.find(i => i.id === p.id);

  if (existing) {
    existing.qty++;
  } else {
    cart.value.push({ ...p, qty: 1 });
  }

  hitungTotal();
};

const hitungTotal = () => {
  total.value = cart.value.reduce(
    (sum, item) => sum + item.harga * item.qty,
    0
  );
};

const checkout = async () => {
  if (!shiftOpen.value) {
    return Swal.fire({
      icon: "warning",
      title: "Kasir belum dibuka",
      text: "Buka shift terlebih dahulu di halaman Manajemen Shift"
    });
  }

  if (cart.value.length === 0) {
    return Swal.fire({ icon: "warning", title: "Keranjang kosong" });
  }

  if (metodePembayaran.value === "cash") {
    if (!bayar.value || Number(bayar.value) < total.value) {
      return Swal.fire({
        icon: "warning",
        title: "Uang bayar kurang",
        text: "Masukkan nominal cash yang cukup"
      });
    }
  }

  const items = cart.value.map(i => ({
    id: i.id,
    qty: i.qty,
    nama: i.nama,
    harga: i.harga
  }));

  Swal.fire({
    title: "Memproses...",
    allowOutsideClick: false,
    didOpen: () => Swal.showLoading()
  });

  try {
    const uangBayar = metodePembayaran.value === "cash"
      ? Number(bayar.value)
      : total.value;

    const res = await createTransaksi({
      items,
      bayar: uangBayar,
      metode_pembayaran: metodePembayaran.value
    });

    if (!res.success) {
      return Swal.fire({
        icon: "error",
        title: "Gagal",
        text: res.message
      });
    }

    const strukItems = cart.value.map(item => `
      <div style="display:flex;justify-content:space-between;margin:8px 0;">
        <span>${item.nama} x${item.qty}</span>
        <b>Rp ${(item.qty * item.harga).toLocaleString("id-ID")}</b>
      </div>
    `).join("");

    Swal.fire({
      width: 480,
      title: "Struk Pembelian",
      html: `
        <div style="text-align:left;background:#f0f9ff;padding:20px;border-radius:15px;">
          <div style="text-align:center;margin-bottom:16px;">
            <h3 style="color:#2563eb;">POINT OF SALE</h3>
            <p style="color:#64748b;">${new Date().toLocaleString("id-ID")}</p>
          </div>
          ${strukItems}
          <hr style="border:1px dashed #cbd5e1;margin:14px 0;">
          <div style="display:flex;justify-content:space-between;"><span>Total</span><b>Rp ${total.value.toLocaleString("id-ID")}</b></div>
          <div style="display:flex;justify-content:space-between;margin-top:8px;"><span>Metode</span><b>${formatMetode(metodePembayaran.value)}</b></div>
          <div style="display:flex;justify-content:space-between;margin-top:8px;"><span>Bayar</span><b>Rp ${uangBayar.toLocaleString("id-ID")}</b></div>
          ${metodePembayaran.value === "cash" ? `<div style="display:flex;justify-content:space-between;margin-top:8px;"><span>Kembalian</span><b>Rp ${(uangBayar - total.value).toLocaleString("id-ID")}</b></div>` : ""}
        </div>
      `,
      confirmButtonText: "Selesai"
    });

    cart.value = [];
    total.value = 0;
    bayar.value = "";
    metodePembayaran.value = "cash";
    window.dispatchEvent(new Event("pos-refresh"));
  } catch (err) {
    console.log(err);
    Swal.fire({ icon: "error", title: "Terjadi error" });
  }
};

const hold = async () => {
  if (cart.value.length === 0) {
    return Swal.fire({ icon: "warning", title: "Keranjang kosong" });
  }

  const items = cart.value.map(i => ({
    id: i.id,
    qty: i.qty,
    nama: i.nama,
    harga: i.harga
  }));

  const res = await holdTransaksi({ items });

  Swal.fire({
    icon: res.success ? "success" : "error",
    title: res.message
  });

  if (res.success) {
    cart.value = [];
    total.value = 0;
    loadHold();
  }
};

const recall = async (id) => {
  const res = await recallHold(id);

  if (!res.success) {
    return Swal.fire({
      icon: "error",
      title: res.message || "Gagal recall hold"
    });
  }

  cart.value = res.data.items.map(i => ({
    id: i.id,
    nama: i.nama,
    harga: Number(i.harga),
    qty: Number(i.qty)
  }));

  hitungTotal();

  Swal.fire({ icon: "success", title: "Hold dipanggil" });
  loadHold();
};

const hapusProduk = async (id) => {
  const res = await deleteProduk(id);
  Swal.fire({ icon: res.success ? "success" : "error", title: res.message });

  if (res.success) {
    const data = await getProduk();
    produk.value = data.data;
  }
};

const mulaiEdit = (p) => {
  editId.value = p.id;
  editNama.value = p.nama;
  editHarga.value = p.harga;
  editStok.value = p.stok;
};

const simpanEdit = async () => {
  const res = await updateProduk(editId.value, {
    nama: editNama.value,
    harga: editHarga.value,
    stok: editStok.value
  });

  Swal.fire({ icon: res.success ? "success" : "error", title: res.message });

  if (res.success) {
    editId.value = null;
    const data = await getProduk();
    produk.value = data.data;
  }
};
</script>

<style scoped>
.kasir-layout {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 1.25rem;
  align-items: start;
}

.products-panel,
.cart-panel {
  padding: 1.25rem;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1.25rem;
  flex-wrap: wrap;
}

.panel-header h2 {
  color: var(--primary);
}

.panel-header p {
  color: var(--text-muted);
  font-size: 0.9rem;
  margin-top: 0.25rem;
}

.search-input {
  max-width: 280px;
}

.admin-form {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
}

.produk-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 1rem;
}

.produk-card {
  background: linear-gradient(180deg, #ffffff, #f8fafc);
  border: 2px solid var(--border);
  border-radius: 16px;
  padding: 1rem;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s;
}

.produk-card:hover {
  transform: translateY(-3px);
  border-color: #93c5fd;
  box-shadow: 0 8px 24px rgba(37, 99, 235, 0.12);
}

.produk-badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  background: var(--primary-light);
  color: var(--primary);
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.produk-card h3 {
  font-size: 0.95rem;
  line-height: 1.3;
}

.price {
  margin-top: 0.5rem;
  color: var(--primary);
  font-weight: 700;
}

.stock {
  margin-top: 0.25rem;
  color: var(--text-muted);
  font-size: 0.85rem;
}

.admin-action {
  display: flex;
  gap: 0.35rem;
  margin-top: 0.75rem;
}

.btn-mini {
  flex: 1;
  border: none;
  border-radius: 8px;
  padding: 0.4rem;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  color: white;
}

.btn-mini.edit {
  background: var(--primary);
}

.btn-mini.delete {
  background: var(--danger);
}

.cart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.cart-header h2 {
  color: var(--primary);
}

.cart-list {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  max-height: 240px;
  overflow-y: auto;
  margin-bottom: 1rem;
}

.cart-item,
.hold-item {
  background: var(--bg-main);
  padding: 0.875rem;
  border-radius: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}

.cart-item h4 {
  font-size: 0.9rem;
}

.cart-item p {
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-top: 0.2rem;
}

.empty-cart {
  text-align: center;
  color: var(--text-muted);
  padding: 1.5rem 0;
}

.total-box {
  background: linear-gradient(135deg, #dcfce7, #bbf7d0);
  padding: 1rem 1.25rem;
  border-radius: 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.875rem;
}

.total-box strong {
  font-size: 1.5rem;
  color: var(--success);
}

.full {
  width: 100%;
  margin-top: 0.65rem;
}

.payment-section {
  margin-top: 0.875rem;
  margin-bottom: 0.5rem;
}

.payment-label {
  display: block;
  font-size: 0.85rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: var(--text-muted);
}

.method-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.4rem;
}

.method-btn {
  border: 2px solid var(--border);
  background: white;
  border-radius: 10px;
  padding: 0.5rem 0.35rem;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  color: var(--text-muted);
  transition: all 0.15s;
}

.method-btn.active {
  border-color: var(--primary);
  background: var(--primary-light);
  color: var(--primary);
}

.digital-note {
  margin-top: 0.75rem;
  padding: 0.75rem;
  background: var(--accent-light);
  border-radius: 10px;
  font-size: 0.85rem;
  color: var(--text);
}

.hold-section {
  margin-top: 1.25rem;
  padding-top: 1rem;
  border-top: 1px dashed var(--border);
}

.hold-section h3 {
  margin-bottom: 0.75rem;
  font-size: 1rem;
}

.btn.mini {
  padding: 0.5rem 0.875rem;
  font-size: 0.8rem;
}

@media (max-width: 960px) {
  .kasir-layout {
    grid-template-columns: 1fr;
  }
}
</style>
