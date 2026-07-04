<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { forgotPassword } from "../services/api";

const router = useRouter();
const username = ref("");
const email = ref("");
const newPassword = ref("");
const confirmPassword = ref("");

const handleSubmit = async () => {
  if (newPassword.value !== confirmPassword.value) {
    alert("Konfirmasi password tidak cocok");
    return;
  }

  const res = await forgotPassword({
    username: username.value,
    email: email.value,
    newPassword: newPassword.value
  });

  alert(res.message);

  if (res.success) {
    router.push("/login");
  }
};
</script>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="auth-header">
        <div class="logo">FP</div>
        <h1>Lupa Password</h1>
        <p>Masukkan username dan email untuk reset password</p>
      </div>

      <div class="form">
        <input v-model="username" class="input-field" placeholder="Username" />
        <input v-model="email" class="input-field" placeholder="Email" />
        <input
          v-model="newPassword"
          type="password"
          class="input-field"
          placeholder="Password baru"
        />
        <input
          v-model="confirmPassword"
          type="password"
          class="input-field"
          placeholder="Konfirmasi password baru"
        />

        <button class="btn btn-primary full" @click="handleSubmit">
          Reset Password
        </button>

        <router-link to="/login" class="back-link">
          Kembali ke Login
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
  background: linear-gradient(135deg, #f97316, #ea580c);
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

.back-link {
  text-align: center;
  color: var(--primary);
  font-weight: 600;
  font-size: 0.9rem;
}
</style>
