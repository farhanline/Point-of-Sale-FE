<script setup>
import { ref, onMounted } from "vue";
import { getHistory } from "../services/api";
import { formatMetode } from "../utils/payment";

const history = ref([]);
const loading = ref(true);

onMounted(async () => {
  try {
    const res = await getHistory();
    history.value = res.data || [];
  } catch (err) {
    console.log(err);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="history-page">
    <h2 class="page-title">Riwayat Transaksi</h2>
    <p class="page-subtitle">Daftar semua transaksi yang tercatat di sistem.</p>

    <div v-if="loading" class="card empty">Memuat riwayat...</div>

    <div v-else-if="history.length" class="history-list">
      <div v-for="h in history" :key="h.id" class="card history-card">
        <div class="history-top">
          <div>
            <strong>Transaksi #{{ h.id }}</strong>
            <span class="metode-badge">{{ formatMetode(h.metode_pembayaran) }}</span>
          </div>
          <span class="total">Rp {{ Number(h.total).toLocaleString("id-ID") }}</span>
        </div>
        <p v-if="h.created_at">
          {{ new Date(h.created_at).toLocaleString("id-ID") }}
        </p>
        <div class="meta">
          <span v-if="h.metode_pembayaran === 'cash' && h.bayar">
            Bayar: Rp {{ Number(h.bayar).toLocaleString("id-ID") }}
          </span>
          <span v-if="h.metode_pembayaran === 'cash' && h.kembalian != null">
            Kembalian: Rp {{ Number(h.kembalian).toLocaleString("id-ID") }}
          </span>
          <span v-if="h.metode_pembayaran && h.metode_pembayaran !== 'cash'">
            Pembayaran digital (nominal pas)
          </span>
        </div>
      </div>
    </div>

    <div v-else class="card empty">
      Belum ada riwayat transaksi.
    </div>
  </div>
</template>

<style scoped>
.history-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.history-card {
  padding: 1rem 1.25rem;
}

.history-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.metode-badge {
  display: inline-block;
  margin-left: 0.5rem;
  padding: 0.15rem 0.5rem;
  background: var(--primary-light);
  color: var(--primary);
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
}

.total {
  color: var(--success);
  font-size: 1.1rem;
  font-weight: 700;
}

.history-card p {
  color: var(--text-muted);
  font-size: 0.85rem;
  margin-top: 0.35rem;
}

.meta {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  margin-top: 0.5rem;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.empty {
  color: var(--text-muted);
  text-align: center;
}
</style>
