export interface FaqItem {
  question: string;
  answer: string;
}

export const faqs: FaqItem[] = [
  {
    question: "How do I book an appointment?",
    answer:
      "Send a WhatsApp or Telegram enquiry with your preferred service, duration, and day. Our team will confirm availability, the final price, and the treatment room before your visit. An enquiry is not a confirmed booking until you receive confirmation.",
  },
  {
    question: "What are the indicative prices?",
    answer:
      "Sessions typically range from ₹1,200 for a 30-minute express ritual to ₹4,000 for a 90-minute signature treatment. Rates shown on the service pages are indicative sample pricing and are confirmed with you at the time of enquiry.",
  },
  {
    question: "What should I expect during a spa appointment?",
    answer:
      "Every session begins with a short consultation about your comfort, pressure preference, and any areas to avoid. Treatment takes place in a clean, private room with professional boundaries, and you are welcome to pause or stop at any point.",
  },
  {
    question: "What should I wear, and do I need to bring anything?",
    answer:
      "Wear comfortable, loose clothing. Most massages are performed with appropriate draping and only the area being worked on uncovered; express head, neck, and shoulder sessions can be done fully clothed. We provide towels, oils, and drinking water.",
  },
  {
    question: "How early should I arrive?",
    answer:
      "Please arrive about 10 minutes before your scheduled time for a calm check-in and consultation. Arriving late may shorten the treatment time so that the next guest is not delayed.",
  },
  {
    question: "Are treatments suitable during pregnancy or with medical conditions?",
    answer:
      "Some techniques and oils are not suitable during pregnancy, after recent surgery, or with certain medical conditions. Please disclose relevant health information when enquiring so we can advise appropriately or recommend a gentler option.",
  },
  {
    question: "How are hygiene and privacy handled?",
    answer:
      "Treatment rooms, linens, and tools are cleaned between sessions, and fresh towels are used for every guest. Enquiries are handled discreetly and only the information needed to confirm your appointment is collected.",
  },
  {
    question: "What is the cancellation policy?",
    answer:
      "Please give at least 4 hours' notice if you need to reschedule or cancel so the slot can be offered to another guest. The exact policy for your booking is shared at confirmation.",
  },
];
