export const METODE_PEMBAYARAN = [
  { value: "cash", label: "Cash" },
  { value: "qris", label: "QRIS" },
  { value: "dana", label: "DANA" },
  { value: "gopay", label: "GoPay" },
  { value: "ovo", label: "OVO" }
];

export const formatMetode = (value) => {
  const found = METODE_PEMBAYARAN.find(
    (m) => m.value === (value || "cash").toLowerCase()
  );
  return found?.label || value || "Cash";
};
