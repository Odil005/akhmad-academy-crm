export function salaryEntry(planned: number, paid: number, note: string) {
  if (!Number.isFinite(planned) || planned <= 0 || !Number.isFinite(paid) || paid < 0)
    throw new Error("Oylik musbat, olingan summa manfiy bo‘lmasligi kerak");
  if (note.length > 1000) throw new Error("Izoh 1000 belgidan oshmasin");
  return { paid_amount: paid, note: note.trim() || null, status: paid >= planned ? "paid" : "pending" };
}
