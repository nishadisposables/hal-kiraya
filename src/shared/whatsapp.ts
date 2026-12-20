/**
 * Builds tel: links and pre-filled WhatsApp wa.me links for direct contact.
 */

export function directCallLink(phone: string): string {
  return `tel:${phone}`;
}

export function directWhatsAppLink(
  phone: string,
  message: string
): string {
  const cleaned = phone.replace(/\D/g, '');
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
}

export function callPhone(phone: string): void {
  window.location.href = directCallLink(phone);
}

export function openWhatsApp(phone: string, message: string): void {
  window.open(directWhatsAppLink(phone, message), '_blank');
}

export function prefillWhatsAppMessage(): string {
  return `अपनी दुकान का विज्ञापन यहाँ लगाएँ — WhatsApp करें। ${VITE_ADMIN_WHATSAPP}`;
}