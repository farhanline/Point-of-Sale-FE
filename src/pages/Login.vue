<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { login, register } from "../services/api";

const router = useRouter();
const isRegister = ref(false);
const username = ref("");
const email = ref("");
const password = ref("");

const handleSubmit = async () => {
  if (isRegister.value) {
    const res = await register({
      username: username.value,
      email: email.value,
      password: password.value
    });

    alert(res.message);

    if (res.success) {
      isRegister.value = false;
    }
    return;
  }

  const res = await login({
    username: username.value,
    password: password.value
  });

  if (res.success) {
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("user", JSON.stringify(res.data.user));
    router.push("/");
  } else {
    alert(res.message);
  }
};
</script>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="auth-header">
        <div class="logo">POS</div>
        <h1>{{ isRegister ? "Daftar Akun" : "Masuk POS Kasir" }}</h1>
        <p>Sistem kasir modern dengan dashboard harian</p>
      </div>

      <div class="form">
        <input v-model="username" class="input-field" placeholder="Username" />

        <input
          v-if="isRegister"
          v-model="email"
          class="input-field"
          placeholder="Email"
        />

        <input
          v-model="password"
          type="password"
          class="input-field"
          placeholder="Password"
        />

        <button class="btn btn-primary full" @click="handleSubmit">
          {{ isRegister ? "Daftar Sekarang" : "Login" }}
        </button>

        <p class="switch" @click="isRegister = !isRegister">
          {{
            isRegister
              ? "Sudah punya akun? Login"
              : "Belum punya akun? Daftar"
          }}
        </p>

        <router-link v-if="!isRegister" to="/forgot-password" class="forgot-link">
          Lupa password?
        </router-link>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 1.5rem;
  background:
    radial-gradient(circle at top left, #bfdbfe, transparent 40%),
    radial-gradient(circle at bottom right, #fed7aa, transparent 40%),
    var(--bg-main);
}

.auth-card {
  width: 100%;
  max-width: 420px;
  background: white;
  border-radius: 24px;
  padding: 2rem;
  box-shadow: var(--shadow);
  border: 1px solid var(--border);
}

.auth-header {
  text-align: center;
  margin-bottom: 1.5rem;
}

.logo {
  width: 64px;
  height: 64px;
  margin: 0 auto;
  border-radius: 16px;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
  display: grid;
  place-items: center;
  font-weight: 800;
  font-size: 1.1rem;
}

.auth-header h1 {
  margin-top: 0.5rem;
  color: var(--primary);
}

.auth-header p {
  color: var(--text-muted);
  margin-top: 0.35rem;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
}

.full {
  width: 100%;
  margin-top: 0.5rem;
}

.switch {
  text-align: center;
  color: var(--primary);
  cursor: pointer;
  font-weight: 600;
  font-size: 0.9rem;
}

.forgot-link {
  text-align: center;
  color: var(--accent);
  font-size: 0.9rem;
  font-weight: 600;
}
</style>
