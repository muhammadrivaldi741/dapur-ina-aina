
"use client";

export default function PrintBilling() {
  function handlePrint() {
    window.print();
  }

  return (
    <button
      type="button"
      onClick={handlePrint}
      className="rounded-lg bg-black px-5 py-2.5 font-medium text-white hover:bg-gray-800"
    >
      Cetak Billing
    </button>
  );
}
