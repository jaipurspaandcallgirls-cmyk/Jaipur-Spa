// Illustrative sample team details for the six local image folders (model-1 ... model-6).
// Replace names, experience, languages, and training notes with verified staff information
// and documented photo consent before publishing this site to customers.
export interface TeamProfile {
  /** Matches the slug in src/data/localImages.ts and the folder in public/images/models/. */
  slug: string;
  displayName: string;
  role: string;
  experienceYears: number;
  languages: string[];
  specialties: string[];
  /** Slugs from src/data/services.ts */
  serviceSlugs: string[];
  bio: string;
  approach: string;
}

export const teamProfiles: TeamProfile[] = [
  {
    slug: "model-1",
    displayName: "Ananya Sharma",
    role: "Senior Wellness Therapist",
    experienceYears: 6,
    languages: ["Hindi", "English"],
    specialties: ["Relaxation Massage", "Aromatherapy", "Hot Stone Therapy"],
    serviceSlugs: ["relaxation-massage", "aromatherapy-massage", "hot-stone-therapy"],
    bio: "Ananya focuses on calm, unhurried bodywork for guests balancing travel, work, and rest. Her sessions are known for steady pacing and an attentive approach to pressure and comfort.",
    approach: "Every session starts with a short conversation so the treatment can be tailored to how you are feeling that day.",
  },
  {
    slug: "model-2",
    displayName: "Meera Verma",
    role: "Therapeutic Bodywork Specialist",
    experienceYears: 5,
    languages: ["Hindi", "English"],
    specialties: ["Therapeutic Care", "Deep Tissue", "Recovery Bodywork"],
    serviceSlugs: ["therapeutic-care", "relaxation-massage"],
    bio: "Meera works with guests who carry tension in the back, neck, and shoulders. She combines methodical assessment with clear communication about pressure throughout the session.",
    approach: "Firm where helpful, gentle where needed — always guided by your feedback rather than a fixed routine.",
  },
  {
    slug: "model-3",
    displayName: "Kavya Nair",
    role: "Ayurvedic Ritual Therapist",
    experienceYears: 4,
    languages: ["Hindi", "English", "Malayalam"],
    specialties: ["Abhyanga Oil Ritual", "Relaxation Massage", "Head & Shoulder"],
    serviceSlugs: ["abhyanga-oil-ritual", "head-neck-shoulder", "relaxation-massage"],
    bio: "Kavya specialises in traditional warm-oil rituals and grounding, slow-paced treatments. She takes care to select oils suited to your skin and scent preferences.",
    approach: "Warmth, rhythm, and quiet attention create a restorative ritual without unnecessary rush.",
  },
  {
    slug: "model-4",
    displayName: "Riya Patel",
    role: "Wellness & Recovery Therapist",
    experienceYears: 5,
    languages: ["Hindi", "English", "Gujarati"],
    specialties: ["Therapeutic Care", "Sports Recovery", "Express Rituals"],
    serviceSlugs: ["therapeutic-care", "head-neck-shoulder", "hot-stone-therapy"],
    bio: "Riya supports guests with active routines and long working hours, focusing on tight legs, shoulders, and postural comfort with practical after-care advice.",
    approach: "Clear intake, comfortable pressure, and simple stretches you can continue at home.",
  },
  {
    slug: "model-5",
    displayName: "Sneha Gupta",
    role: "Aromatherapy & Relaxation Therapist",
    experienceYears: 3,
    languages: ["Hindi", "English"],
    specialties: ["Aromatherapy Massage", "Relaxation Massage", "Head & Shoulder"],
    serviceSlugs: ["aromatherapy-massage", "relaxation-massage", "head-neck-shoulder"],
    bio: "Sneha creates gentle, scent-led relaxation sessions for guests seeking a calm break from a busy schedule. She is attentive to fragrance sensitivities and pressure preferences.",
    approach: "A soothing blend, soft lighting, and slow, flowing strokes for an unhurried reset.",
  },
  {
    slug: "model-6",
    displayName: "Priya Joshi",
    role: "Senior Spa Therapist",
    experienceYears: 7,
    languages: ["Hindi", "English"],
    specialties: ["Swedish Massage", "Hot Stone Therapy", "Abhyanga"],
    serviceSlugs: ["relaxation-massage", "hot-stone-therapy", "abhyanga-oil-ritual"],
    bio: "Priya brings seven years of spa experience to signature relaxation and warm-stone sessions. She is particularly mindful of first-time guests and helps them feel at ease from check-in onwards.",
    approach: "A welcoming consultation, careful temperature and pressure checks, and a composed, respectful environment.",
  },
];

export function getTeamProfile(slug: string): TeamProfile | undefined {
  return teamProfiles.find((profile) => profile.slug === slug);
}
