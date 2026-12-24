// The team's support number, for example '0300 1234567'. It is public in the app.
// While it is empty, the Contact page says that the number is coming soon.
export const SUPPORT_PHONE = ''

// Links for a Pakistani mobile number, or null when it is missing or wrong.
export function supportLinks(phone) {
  const digits = phone.replace(/\D/g, '').replace(/^(0092|92|0)/, '')
  return /^3\d{9}$/.test(digits) ? { call: `tel:+92${digits}`, whatsapp: `https://wa.me/92${digits}` } : null
}
