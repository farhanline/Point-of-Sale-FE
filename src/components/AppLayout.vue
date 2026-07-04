<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { getKas, getShiftStatus } from "../services/api";

const router = useRouter();
const route = useRoute();

const kas = ref(0);
const shiftOpen = ref(false);
const user = ref(JSON.parse(localStorage.getItem("user") || "null"));

const menuItems = [
  { path: "/", label: "Dashboard" },
  { path: "/kasir", label: "Kasir" },
  { path: "/riwayat", label: "Riwayat" },
  { path: "/shift", label: "Manajemen Shift" }
];

const pageTitle = computed(() => {
  const item = menuItems.find(m => m.path === route.path);
  return item?.label || "POS Kasir";
});

const loadData = async () => {
  try {
    const [kasRes, shiftRes] = await Promise.all([
      getKas(),
      getShiftStatus()
    ]);
    kas.value = kasRes.kas || 0;
    shiftOpen.value = shiftRes.isOpen;
  } catch (err) {
    console.log(err);
  }
};

onMounted(loadData);

window.addEventListener("pos-refresh", loadData);

const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  router.push("/login");
};
</script>

<template>
  <div class="layout">
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-logo">POS</div>
        <div>
          <h2>POS Kasir</h2>
          <p>Sistem Kasir Modern</p>
        </div>
      </div>

      <nav class="nav">
        <router-link
          v-for="item in menuItems"
          :key="item.path"
          :to="item.path"
          class="nav-link"
          :class="{ active: route.path === item.path }"
        >
          {{ item.label }}
        </router-link>
      </nav>

      <div class="sidebar-footer">
        <div class="user-box" v-if="user">
          <div class="avatar">{{ user.username?.charAt(0)?.toUpperCase() }}</div>
          <div>
            <strong>{{ user.username }}</strong>
            <small>{{ user.role }}</small>
          </div>
        </div>
        <button class="btn btn-danger logout-btn" @click="logout">
          Keluar
        </button>
      </div>
    </aside>

    <main class="main">
      <header class="topbar">
        <div>
          <h1>{{ pageTitle }}</h1>
          <p class="topbar-sub">Kas hari ini direset otomatis pukul 00:00</p>
        </div>

        <div class="topbar-stats">
          <div class="kas-chip">
            <small>Kas Hari Ini</small>
            <strong>Rp {{ Number(kas).toLocaleString("id-ID") }}</strong>
          </div>
          <div
            class="shift-chip"
            :class="shiftOpen ? 'open' : 'closed'"
          >
            {{ shiftOpen ? "Shift Terbuka" : "Shift Tertutup" }}
          </div>
        </div>
      </header>

      <section class="content">
        <router-view />
      </section>
    </main>
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 260px;
  background: white;
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  padding: 1.25rem;
  position: sticky;
  top: 0;
  height: 100vh;
}

.brand {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  margin-bottom: 2rem;
  padding: 0.5rem;
}

.brand-logo {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
  display: grid;
  place-items: center;
  font-weight: 800;
  font-size: 0.75rem;
}

.brand h2 {
  font-size: 1.1rem;
  color: var(--primary);
}

.brand p {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.nav {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem 1rem;
  border-radius: 12px;
  color: var(--text-muted);
  font-weight: 600;
  transition: all 0.2s;
}

.nav-link:hover,
.nav-link.active {
  background: var(--primary-light);
  color: var(--primary);
}

.sidebar-footer {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.user-box {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  background: var(--bg-main);
  border-radius: 12px;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6, #8b5cf6);
  color: white;
  display: grid;
  place-items: center;
  font-weight: 700;
}

.user-box small {
  display: block;
  color: var(--text-muted);
  text-transform: capitalize;
}

.logout-btn {
  width: 100%;
}

.main {
  flex: 1;
  min-width: 0;
}

.topbar {
  background: white;
  border-bottom: 1px solid var(--border);
  padding: 1.25rem 1.75rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.topbar h1 {
  font-size: 1.5rem;
}

.topbar-sub {
  color: var(--text-muted);
  font-size: 0.85rem;
  margin-top: 0.25rem;
}

.topbar-stats {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  flex-wrap: wrap;
}

.kas-chip {
  background: linear-gradient(135deg, #dcfce7, #bbf7d0);
  padding: 0.75rem 1.25rem;
  border-radius: 14px;
  text-align: right;
}

.kas-chip small {
  display: block;
  color: var(--text-muted);
  font-size: 0.75rem;
}

.kas-chip strong {
  font-size: 1.25rem;
  color: var(--success);
}

.shift-chip {
  padding: 0.6rem 1rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
}

.shift-chip.open {
  background: var(--success-light);
  color: var(--success);
}

.shift-chip.closed {
  background: var(--danger-light);
  color: var(--danger);
}

.content {
  padding: 1.5rem 1.75rem;
}
</style>
