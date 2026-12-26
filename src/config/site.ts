export const siteConfig = {
  name: "Jaipur Spa",
  location: "Jaipur, Rajasthan",
  description:
    "Professional spa and massage services in Jaipur with trained therapists, private treatment rooms, transparent pricing, and respectful appointment enquiries.",
  whatsappNumber: "917065008164",
  telegramLink: "https://t.me/+917065008164",
  email: "",
  // Set to your live public domain before launch (custom domain or https://<project>.pages.dev).
  canonicalBase: "https://jaipur-spa.pages.dev",
};

export function getWhatsAppUrl(message = "Hello, I would like to enquire about a spa appointment in Jaipur.") {
  const number = siteConfig.whatsappNumber.replace(/\D/g, "");
  if (!number) return "";
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function getTelegramUrl() {
  return siteConfig.telegramLink || "";
}
