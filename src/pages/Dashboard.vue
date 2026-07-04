<script setup>
import { ref, onMounted } from "vue";
import { getDashboard, getShiftStatus } from "../services/api";
import { formatMetode } from "../utils/payment";

const dashboard = ref(null);
const shiftOpen = ref(false);
const shiftData = ref(null);
const loading = ref(true);

const refresh = async () => {
  loading.value = true;
  try {
    const [dashRes, shiftRes] = await Promise.all([
      getDashboard(),
      getShiftStatus()
    ]);

    if (dashRes.success) {
      dashboard.value = dashRes.data;
    }

    shiftOpen.value = shiftRes.isOpen;
    shiftData.value = shiftRes.data;
  } catch (err) {
    console.log(err);
  } finally {
    loading.value = false;
  }
};

onMounted(refresh);
</script>

<template>
  <div class="dashboard">
    <div class="welcome-banner">
      <div>
        <h2 class="page-title">Selamat Datang</h2>
        <p class="page-subtitle" v-if="dashboard">
          {{ dashboard.catatanHarian }}
        </p>
      </div>
      <span class="badge" :class="shiftOpen ? 'badge-open' : 'badge-closed'">
        {{ shiftOpen ? "Kasir Aktif" : "Kasir Nonaktif" }}
      </span>
    </div>

    <div class="stat-grid" v-if="dashboard">
      <div class="stat-card green">
        <div class="stat-label">Pemasukan Hari Ini</div>
        <div class="stat-value">
          Rp {{ Number(dashboard.pemasukanHariIni).toLocaleString("id-ID") }}
        </div>
      </div>

      <div class="stat-card blue">
        <div class="stat-label">Jumlah Transaksi</div>
        <div class="stat-value">{{ dashboard.jumlahTransaksi }}</div>
      </div>

      <div class="stat-card orange">
        <div class="stat-label">Tanggal</div>
        <div class="stat-value date-value">{{ dashboard.tanggal }}</div>
      </div>

      <div class="stat-card yellow">
        <div class="stat-label">Info Sesi</div>
        <div class="stat-value small-value">{{ dashboard.resetInfo }}</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <h3>Catatan Harian</h3>
        <p class="note-text" v-if="dashboard">
          Total pemasukan hari ini (<strong>{{ dashboard.tanggal }}</strong>)
          sebesar <strong>Rp {{ Number(dashboard.pemasukanHariIni).toLocaleString("id-ID") }}</strong>
          dari <strong>{{ dashboard.jumlahTransaksi }}</strong> transaksi.
        </p>
        <p class="note-text muted">
          Kas direset setiap pukul 00:00. Data yang ditampilkan hanya transaksi hari ini.
        </p>
      </div>

      <div class="card">
        <h3>Status Shift</h3>
        <div v-if="shiftOpen && shiftData" class="shift-info">
          <p><strong>Kasir:</strong> {{ shiftData.username }}</p>
          <p><strong>Dibuka:</strong> {{ new Date(shiftData.openedAt).toLocaleString("id-ID") }}</p>
          <p><strong>Saldo Awal:</strong> Rp {{ Number(shiftData.saldoAwal).toLocaleString("id-ID") }}</p>
          <p v-if="shiftData.catatanBuka"><strong>Catatan:</strong> {{ shiftData.catatanBuka }}</p>
        </div>
        <p v-else class="note-text muted">
          Shift belum dibuka. Buka kasir di halaman Manajemen Shift sebelum melayani pelanggan.
        </p>
        <router-link to="/shift" class="btn btn-primary link-btn">
          Kelola Shift
        </router-link>
      </div>
    </div>

    <div class="card" style="margin-top: 1.5rem">
      <h3>Transaksi Hari Ini</h3>

      <div v-if="loading" class="empty">Memuat data...</div>

      <div
        v-else-if="dashboard?.transaksiHariIni?.length"
        class="tx-list"
      >
        <div
          v-for="tx in dashboard.transaksiHariIni"
          :key="tx.id"
          class="tx-item"
        >
          <div>
            <strong>Transaksi #{{ tx.id }}</strong>
            <p>{{ new Date(tx.created_at).toLocaleString("id-ID") }}</p>
            <p class="tx-metode">{{ formatMetode(tx.metode_pembayaran) }}</p>
          </div>
          <strong class="tx-total">
            Rp {{ Number(tx.total).toLocaleString("id-ID") }}
          </strong>
        </div>
      </div>

      <div v-else class="empty">
        Belum ada transaksi hari ini.
      </div>
    </div>
  </div>
</template>

<style scoped>
.welcome-banner {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 0.5rem;
  flex-wrap: wrap;
}

.grid-2 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1rem;
}

.card h3 {
  margin-bottom: 1rem;
  color: var(--primary);
}

.note-text {
  line-height: 1.6;
  margin-bottom: 0.75rem;
}

.note-text.muted {
  color: var(--text-muted);
  font-size: 0.9rem;
}

.shift-info p {
  margin-bottom: 0.5rem;
}

.link-btn {
  display: inline-block;
  margin-top: 1rem;
}

.date-value {
  font-size: 1.1rem !important;
}

.small-value {
  font-size: 0.95rem !important;
  font-weight: 600 !important;
}

.tx-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.tx-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.875rem 1rem;
  background: var(--bg-main);
  border-radius: 12px;
}

.tx-item p {
  font-size: 0.85rem;
  color: var(--text-muted);
  margin-top: 0.25rem;
}

.tx-metode {
  display: inline-block;
  margin-top: 0.35rem !important;
  padding: 0.15rem 0.5rem;
  background: var(--primary-light);
  color: var(--primary);
  border-radius: 6px;
  font-weight: 600;
  font-size: 0.75rem !important;
}

.tx-total {
  color: var(--success);
}

.empty {
  color: var(--text-muted);
  padding: 1rem 0;
}
</style>
