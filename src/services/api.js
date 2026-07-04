const BASE_URL = "http://localhost:3000";

export const getProduk = async () => {
  const res = await fetch(`${BASE_URL}/produk`);
  return res.json();
};

export const createTransaksi = async (data) => {
  const res = await fetch(`${BASE_URL}/transaksi`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return res.json();
};

export const holdTransaksi = async (data) => {
  const res = await fetch(`${BASE_URL}/transaksi/hold`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return res.json();
};

export const getHold = async () => {
  const res = await fetch(`${BASE_URL}/transaksi/hold`);
  return res.json();
};

export const recallHold = async (id) => {
  const res = await fetch(`${BASE_URL}/transaksi/hold/${id}`);
  return res.json();
};

export const getHistory = async () => {
  const res = await fetch(`${BASE_URL}/transaksi/history`);
  return res.json();
};

export const getDashboard = async () => {
  const res = await fetch(`${BASE_URL}/transaksi/dashboard`);
  return res.json();
};

export const getKas = async () => {
  const res = await fetch(`${BASE_URL}/transaksi/kas`);
  return res.json();
};

export const login = async (data) => {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return res.json();
};

export const register = async (data) => {
  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return res.json();
};

export const forgotPassword = async (data) => {
  const res = await fetch(`${BASE_URL}/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return res.json();
};

export const getShiftStatus = async () => {
  const res = await fetch(`${BASE_URL}/shift/status`);
  return res.json();
};

export const openShift = async (data) => {
  const res = await fetch(`${BASE_URL}/shift/open`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return res.json();
};

export const closeShift = async (data) => {
  const res = await fetch(`${BASE_URL}/shift/close`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return res.json();
};

export const getShiftHistory = async () => {
  const res = await fetch(`${BASE_URL}/shift/history`);
  return res.json();
};

export const createProduk = async (data) => {
  const res = await fetch(`${BASE_URL}/produk`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return res.json();
};

export const deleteProduk = async (id) => {
  const res = await fetch(`${BASE_URL}/produk/${id}`, {
    method: "DELETE"
  });
  return res.json();
};

export const updateProduk = async (id, data) => {
  const res = await fetch(`${BASE_URL}/produk/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return res.json();
};
