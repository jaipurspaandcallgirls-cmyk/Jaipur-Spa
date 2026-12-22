export interface ServiceOption {
  minutes: number;
  priceInr: number;
}

export interface Service {
  slug: string;
  title: string;
  category: string;
  shortDescription: string;
  description: string;
  options: ServiceOption[];
  benefits: string[];
  whatToExpect: string[];
  preparation: string;
  idealFor: string;
}

// Indicative pricing and durations are sample content for launch.
// Confirm final rates, duration options, and service scope with the business before publishing.
export const services: Service[] = [
  {
    slug: "relaxation-massage",
    title: "Relaxation Massage",
    category: "Signature",
    shortDescription:
      "A gentle, unhurried full-body massage focused on easing everyday tension.",
    description:
      "Our signature relaxation massage uses slow, flowing strokes and light-to-medium pressure to calm the nervous system and release general muscle tightness. Performed in a quiet, private treatment room with warm oils and unhurried pacing, it is ideal for guests looking to reset after travel or a busy week in Jaipur.",
    options: [
      { minutes: 60, priceInr: 2200 },
      { minutes: 90, priceInr: 3200 },
    ],
    benefits: [
      "Eases general muscle tension and stiffness",
      "Encourages deeper rest and a calmer state of mind",
      "Supports healthy circulation and body awareness",
    ],
    whatToExpect: [
      "A brief consultation about comfort, pressure, and any areas to avoid",
      "Full-body massage with warm, skin-friendly oil",
      "Quiet recovery time and water after the session",
    ],
    preparation:
      "Arrive 10 minutes early, avoid heavy meals immediately before your session, and let your therapist know about any injuries or sensitivities.",
    idealFor: "First-time guests, frequent travellers, and everyday stress relief.",
  },
  {
    slug: "therapeutic-care",
    title: "Therapeutic Care",
    category: "Recovery",
    shortDescription:
      "Focused, deeper work for persistent tightness in the back, shoulders, and legs.",
    description:
      "A targeted bodywork session for guests with specific areas of discomfort, such as desk-related shoulder tension or tight calves. Your therapist assesses the area first, agrees on a comfortable pressure level, and works methodically rather than aggressively. Pressure is always adjusted to your feedback.",
    options: [
      { minutes: 60, priceInr: 2600 },
      { minutes: 90, priceInr: 3800 },
    ],
    benefits: [
      "Helps release chronic tightness in focused areas",
      "Supports postural comfort and freedom of movement",
      "Individualised pressure and pacing",
    ],
    whatToExpect: [
      "A short intake conversation about your concerns and medical history",
      "Focused work on agreed areas with regular pressure checks",
      "Simple after-care advice for stretching and hydration",
    ],
    preparation:
      "Wear comfortable clothing and mention any recent injuries, surgeries, or medical conditions during booking.",
    idealFor: "Desk workers, travellers, and guests with specific muscle tightness.",
  },
  {
    slug: "aromatherapy-massage",
    title: "Aromatherapy Massage",
    category: "Signature",
    shortDescription:
      "Relaxation massage paired with carefully selected essential oil blends.",
    description:
      "A soothing full-body massage combining gentle Swedish techniques with aromatic essential oil blends chosen with you at the start of the session. Lavender, eucalyptus, and citrus-based blends are commonly used for calm, clarity, or refreshment. All oils are diluted for topical use and patch-tested on request.",
    options: [
      { minutes: 60, priceInr: 2500 },
      { minutes: 90, priceInr: 3600 },
    ],
    benefits: [
      "Combines touch and scent for a calming ritual",
      "Personalised oil blend for relaxation or refreshment",
      "Gentle, adaptable pressure",
    ],
    whatToExpect: [
      "Choice of essential oil blend and scent preference",
      "Full-body relaxation massage",
      "Time to rest before returning to your day",
    ],
    preparation:
      "Let us know about fragrance sensitivities, allergies, or pregnancy when confirming your appointment.",
    idealFor: "Guests seeking a sensory, restorative experience.",
  },
  {
    slug: "abhyanga-oil-ritual",
    title: "Abhyanga Oil Ritual",
    category: "Ayurvedic",
    shortDescription:
      "A traditional warm-oil body ritual rooted in Ayurvedic wellness practice.",
    description:
      "Abhyanga is a traditional full-body massage using generous amounts of warm, herbal-infused oil applied with rhythmic strokes. The ritual is unhurried and grounding, followed by a warm shower to leave the skin soft and comfortable. Oils are selected according to your preference and skin sensitivity.",
    options: [
      { minutes: 75, priceInr: 2800 },
      { minutes: 90, priceInr: 3400 },
    ],
    benefits: [
      "Nourishes and softens the skin",
      "Deeply calming, grounding ritual",
      "Warm oil supports relaxed muscles",
    ],
    whatToExpect: [
      "Brief preference check for oil and pressure",
      "Warm oil application with rhythmic full-body strokes",
      "Warm shower and herbal tea afterwards",
    ],
    preparation:
      "Allow a little extra time for the oil ritual and shower. Please share any skin allergies in advance.",
    idealFor: "Guests interested in traditional Indian wellness rituals.",
  },
  {
    slug: "head-neck-shoulder",
    title: "Head, Neck & Shoulder Ritual",
    category: "Express",
    shortDescription:
      "A focused upper-body session for desk tension and travel fatigue.",
    description:
      "A compact, clothing-on or light-oil session concentrating on the scalp, neck, shoulders, and upper back. Ideal as a lunchtime reset or an add-on to a longer treatment, it targets the areas where stress and screen time accumulate most.",
    options: [
      { minutes: 30, priceInr: 1200 },
      { minutes: 45, priceInr: 1700 },
    ],
    benefits: [
      "Relieves stiffness around the neck and shoulders",
      "A quick, restorative break between commitments",
      "Can be booked as a standalone or add-on session",
    ],
    whatToExpect: [
      "Focused work on the scalp, neck, and shoulder line",
      "Gentle pressure tailored to your comfort",
      "No full undressing required",
    ],
    preparation: "No special preparation needed; simply arrive a few minutes early.",
    idealFor: "Busy schedules, office workers, and travellers.",
  },
  {
    slug: "hot-stone-therapy",
    title: "Hot Stone Therapy",
    category: "Signature",
    shortDescription:
      "Warm basalt stones combined with massage strokes for deep, soothing relief.",
    description:
      "Smooth, heated basalt stones are placed along the back, palms, and feet and used alongside massage strokes to encourage deep muscular relaxation. Temperature is checked carefully throughout, and stones are never applied to sensitive areas without consent.",
    options: [
      { minutes: 75, priceInr: 3200 },
      { minutes: 90, priceInr: 4000 },
    ],
    benefits: [
      "Warmth helps muscles ease into deeper relaxation",
      "Comforting, slow-paced experience",
      "Particularly pleasant in cooler months",
    ],
    whatToExpect: [
      "Temperature check and comfort confirmation",
      "Placement of warm stones alongside bodywork",
      "Quiet rest period at the end of the session",
    ],
    preparation:
      "Please mention any reduced heat sensitivity, circulation concerns, or pregnancy during booking.",
    idealFor: "Guests who enjoy deep warmth and slow, restorative bodywork.",
  },
];

export function getServiceBySlug(slug: string): Service | undefined {
  return services.find((service) => service.slug === slug);
}
