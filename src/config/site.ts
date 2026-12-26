export const siteConfig = {
  name: "Jaipur Spa Center and Services",
  location: "Sanganer, Jaipur, Rajasthan",
  description:
    "Professional spa and massage services in Jaipur with trained therapists, private treatment rooms, transparent pricing, and respectful appointment enquiries.",
  whatsappNumber: "917065008164",
  telegramLink: "https://t.me/+917065008164",
  email: "",
  address: {
    line1: "RR82+33M, Tonk Rd, near hotel druv, Sanganer, Shiv Nagar",
    city: "Jaipur",
    region: "Rajasthan",
    postalCode: "302029",
    country: "IN",
  },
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

export function getPhoneDisplay() {
  const n = siteConfig.whatsappNumber.replace(/\D/g, "");
  if (n.length === 12 && n.startsWith("91")) return `+91 ${n.slice(2, 7)} ${n.slice(7)}`;
  return n ? `+${n}` : "";
}

export function getFullAddress() {
  const a = siteConfig.address;
  return `${a.line1}, ${a.city}, ${a.region} ${a.postalCode}`;
}
