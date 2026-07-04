import { createRouter, createWebHistory } from "vue-router";
import Login from "../pages/Login.vue";
import ForgotPassword from "../pages/ForgotPassword.vue";
import AppLayout from "../components/AppLayout.vue";
import Dashboard from "../pages/Dashboard.vue";
import Kasir from "../pages/Kasir.vue";
import History from "../pages/History.vue";
import Shift from "../pages/Shift.vue";

const routes = [
  {
    path: "/login",
    name: "Login",
    component: Login,
    meta: { guest: true }
  },
  {
    path: "/forgot-password",
    name: "ForgotPassword",
    component: ForgotPassword,
    meta: { guest: true }
  },
  {
    path: "/",
    component: AppLayout,
    meta: { requiresAuth: true },
    children: [
      { path: "", name: "Dashboard", component: Dashboard },
      { path: "kasir", name: "Kasir", component: Kasir },
      { path: "riwayat", name: "History", component: History },
      { path: "shift", name: "Shift", component: Shift }
    ]
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem("token");

  if (to.meta.requiresAuth && !token) {
    next("/login");
    return;
  }

  if (to.meta.guest && token) {
    next("/");
    return;
  }

  next();
});

export default router;
