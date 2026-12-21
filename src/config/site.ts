export const siteConfig = {
  name: "Jaipur Spa",
  location: "Jaipur, Rajasthan",
  description:
    "A premium wellness and appointment-enquiry experience in Jaipur.",
  whatsappNumber: "917065008164",
  telegramLink: "https://t.me/+917065008164",
  email: "",
  canonicalBase: "https://www.example.com",
};

export function getWhatsAppUrl(message = "Hello, I would like to enquire.") {
  const number = siteConfig.whatsappNumber.replace(/\D/g, "");
  if (!number) return "";
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function getTelegramUrl() {
  return siteConfig.telegramLink || "";
}
