/**
 * Concertix Standard Formatters
 */

/**
 * Format number to Indonesian Rupiah (e.g. "Rp 150.000")
 * @param {number|string} amount 
 * @returns {string}
 */
export function formatCurrency(amount) {
  if (amount === undefined || amount === null || isNaN(Number(amount))) {
    return "Rp 0";
  }
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

/**
 * Format date string to Indonesian long date (e.g. "20 September 2026")
 * @param {string|Date} dateStr 
 * @param {boolean} withDayName 
 * @returns {string}
 */
export function formatDate(dateStr, withDayName = false) {
  if (!dateStr) return "TBA";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return String(dateStr);

    return d.toLocaleDateString("id-ID", {
      weekday: withDayName ? "long" : undefined,
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return String(dateStr);
  }
}

/**
 * Format time string to WIB standard (e.g. "19:00 WIB")
 * @param {string} timeStr 
 * @returns {string}
 */
export function formatTime(timeStr) {
  if (!timeStr) return "";
  const clean = String(timeStr).slice(0, 5);
  return `${clean} WIB`;
}

export default {
  formatCurrency,
  formatDate,
  formatTime,
};
