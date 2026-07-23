export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  return digits;
}

export function getPhoneLink(phone: string): string | null {
  const normalized = normalizePhone(phone);
  if (normalized.length < 10) return null;
  const raw = normalized.startsWith('+') ? normalized : `+${normalized}`;
  return `tel:${raw}`;
}

export function getWhatsAppLink(phone: string, message?: string): string | null {
  const normalized = normalizePhone(phone);
  if (normalized.length < 10) return null;
  const waNumber = normalized.startsWith('+') ? normalized.slice(1) : normalized;
  const url = `https://wa.me/${waNumber}`;
  return message ? `${url}?text=${encodeURIComponent(message)}` : url;
}
