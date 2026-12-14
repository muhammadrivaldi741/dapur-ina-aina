export function formatRupiah(value: number | string) {
  const number = Number(value);

  if (Number.isNaN(number)) {
    return "0";
  }

  return new Intl.NumberFormat("id-ID").format(number);
}

export function parseRupiah(value: string) {
  const cleaned = value.replace(/\D/g, "");

  if (!cleaned) {
    return 0;
  }

  return Number(cleaned);
}