<script setup>
import { ref, onMounted } from "vue";
import Swal from "sweetalert2";
import {
  getShiftStatus,
  openShift,
  closeShift,
  getShiftHistory,
  getDashboard
} from "../services/api";

const user = JSON.parse(localStorage.getItem("user") || "{}");
const isOpen = ref(false);
const shiftData = ref(null);
const history = ref([]);
const dashboard = ref(null);

const saldoAwal = ref("");
const catatanBuka = ref("");
const catatanTutup = ref("");

const refresh = async () => {
  const [statusRes, historyRes, dashRes] = await Promise.all([
    getShiftStatus(),
    getShiftHistory(),
    getDashboard()
  ]);

  isOpen.value = statusRes.isOpen;
  shiftData.value = statusRes.data;
  history.value = historyRes.data || [];

  if (dashRes.success) {
    dashboard.value = dashRes.data;
  }

  window.dispatchEvent(new Event("pos-refresh"));
};

onMounted(refresh);

const handleOpen = async () => {
  const res = await openShift({
    username: user.username,
    saldoAwal: Number(saldoAwal.value) || 0,
    catatan: catatanBuka.value
  });

  Swal.fire({
    icon: res.success ? "success" : "error",
    title: res.message
  });

  if (res.success) {
    saldoAwal.value = "";
    catatanBuka.value = "";
    refresh();
  }
};

const handleClose = async () => {
  const res = await closeShift({
    catatan: catatanTutup.value,
    pemasukanHariIni: dashboard.value?.pemasukanHariIni || 0
  });

  Swal.fire({
    icon: res.success ? "success" : "error",
    title: res.message
  });

  if (res.success) {
    catatanTutup.value = "";
    refresh();
  }
};
</script>

<template>
  <div class="shift-page">
    <h2 class="page-title">Manajemen Shift & Kasir</h2>
    <p class="page-subtitle">
      Buka dan tutup kasir untuk memulai/mengakhiri sesi kerja harian.
    </p>

    <div class="grid-2">
      <div class="card status-card" :class="isOpen ? 'open' : 'closed'">
        <h3>Status Kasir</h3>
        <div class="status-badge" :class="isOpen ? 'badge-open' : 'badge-closed'">
          {{ isOpen ? "TERBUKA" : "TERTUTUP" }}
        </div>

        <div v-if="isOpen && shiftData" class="shift-detail">
          <p><strong>Kasir:</strong> {{ shiftData.username }}</p>
          <p><strong>Waktu Buka:</strong> {{ new Date(shiftData.openedAt).toLocaleString("id-ID") }}</p>
          <p><strong>Saldo Awal:</strong> Rp {{ Number(shiftData.saldoAwal).toLocaleString("id-ID") }}</p>
          <p v-if="shiftData.catatanBuka"><strong>Catatan Buka:</strong> {{ shiftData.catatanBuka }}</p>
        </div>
      </div>

      <div class="card" v-if="!isOpen">
        <h3>Buka Kasir</h3>
        <div class="form-group">
          <label>Saldo Awal Kas</label>
          <input v-model="saldoAwal" type="number" class="input-field" placeholder="Contoh: 500000" />
        </div>
        <div class="form-group">
          <label>Catatan (opsional)</label>
          <input v-model="catatanBuka" class="input-field" placeholder="Catatan saat buka kasir" />
        </div>
        <button class="btn btn-success" @click="handleOpen">Buka Kasir</button>
      </div>

      <div class="card" v-else>
        <h3>Tutup Kasir</h3>
        <p class="info-line" v-if="dashboard">
          Pemasukan hari ini: <strong>Rp {{ Number(dashboard.pemasukanHariIni).toLocaleString("id-ID") }}</strong>
        </p>
        <div class="form-group">
          <label>Catatan Penutupan</label>
          <input v-model="catatanTutup" class="input-field" placeholder="Catatan saat tutup kasir" />
        </div>
        <button class="btn btn-danger" @click="handleClose">Tutup Kasir</button>
      </div>
    </div>

    <div class="card" style="margin-top: 1.5rem">
      <h3>Riwayat Shift</h3>

      <div v-if="history.length" class="history-list">
        <div v-for="h in history" :key="h.id + h.openedAt" class="history-item">
          <div>
            <strong>{{ h.username }}</strong>
            <p>Buka: {{ new Date(h.openedAt).toLocaleString("id-ID") }}</p>
            <p v-if="h.closedAt">Tutup: {{ new Date(h.closedAt).toLocaleString("id-ID") }}</p>
            <p v-if="h.catatanBuka">Catatan buka: {{ h.catatanBuka }}</p>
            <p v-if="h.catatanTutup">Catatan tutup: {{ h.catatanTutup }}</p>
          </div>
          <div class="history-meta">
            <span>Saldo awal: Rp {{ Number(h.saldoAwal).toLocaleString("id-ID") }}</span>
          </div>
        </div>
      </div>

      <p v-else class="empty">Belum ada riwayat shift.</p>
    </div>
  </div>
</template>

<style scoped>
.grid-2 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
}

.status-card.open {
  border-color: #86efac;
  background: linear-gradient(180deg, #f0fdf4, #ffffff);
}

.status-card.closed {
  border-color: #fca5a5;
  background: linear-gradient(180deg, #fef2f2, #ffffff);
}

.status-card h3,
.card h3 {
  margin-bottom: 1rem;
  color: var(--primary);
}

.status-badge {
  display: inline-block;
  padding: 0.5rem 1rem;
  border-radius: 999px;
  font-weight: 800;
  margin-bottom: 1rem;
}

.shift-detail p {
  margin-bottom: 0.4rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.4rem;
  font-weight: 600;
  font-size: 0.9rem;
}

.info-line {
  margin-bottom: 1rem;
  color: var(--text-muted);
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.history-item {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem;
  background: var(--bg-main);
  border-radius: 12px;
  flex-wrap: wrap;
}

.history-item p {
  font-size: 0.85rem;
  color: var(--text-muted);
  margin-top: 0.2rem;
}

.history-meta {
  text-align: right;
  font-weight: 600;
  color: var(--success);
}

.empty {
  color: var(--text-muted);
}
</style>
