export const money = (n: number) =>
  (isFinite(n) ? n : 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const money0 = (n: number) =>
  (isFinite(n) ? n : 0).toLocaleString("en-US", { maximumFractionDigits: 0 });
export const uid = () => Math.random().toString(36).slice(2, 10);
