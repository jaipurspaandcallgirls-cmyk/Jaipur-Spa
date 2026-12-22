// Local static image catalogue — no R2 bucket or external media domain required.
// To switch to R2/CDN later, replace the `src` values with the media URLs returned by the API
// and set `mode` to "remote" in src/config/media.ts.

export interface LocalImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Original filename from D:\Himmat\images, kept for traceability. */
  original: string;
}

export interface LocalModel {
  slug: string;
  title: string;
  description: string;
  images: LocalImage[];
}

const model_1Images: LocalImage[] = [
  { src: "/images/models/model-1/01.jpg", alt: "Model 1 photo 1", width: 1024, height: 1536, original: "WhatsApp Image 2026-12-21 at 8.34.10 PM (1).jpeg" },
  { src: "/images/models/model-1/02.jpg", alt: "Model 1 photo 2", width: 1024, height: 1536, original: "WhatsApp Image 2026-12-21 at 8.34.10 PM.jpeg" },
  { src: "/images/models/model-1/03.jpg", alt: "Model 1 photo 3", width: 1086, height: 1448, original: "WhatsApp Image 2026-12-21 at 8.34.11 PM (1).jpeg" },
  { src: "/images/models/model-1/04.jpg", alt: "Model 1 photo 4", width: 1086, height: 1448, original: "WhatsApp Image 2026-12-21 at 8.34.11 PM.jpeg" },
  { src: "/images/models/model-1/05.jpg", alt: "Model 1 photo 5", width: 1086, height: 1448, original: "WhatsApp Image 2026-12-21 at 8.34.12 PM (1).jpeg" },
];

const model_2Images: LocalImage[] = [
  { src: "/images/models/model-2/01.jpg", alt: "Model 2 photo 1", width: 480, height: 640, original: "WhatsApp Image 2026-12-21 at 8.34.36 PM.jpeg" },
  { src: "/images/models/model-2/02.jpg", alt: "Model 2 photo 2", width: 1385, height: 1497, original: "WhatsApp Image 2026-12-21 at 8.34.37 PM (1).jpeg" },
  { src: "/images/models/model-2/03.jpg", alt: "Model 2 photo 3", width: 236, height: 314, original: "WhatsApp Image 2026-12-21 at 8.34.37 PM (2).jpeg" },
  { src: "/images/models/model-2/04.jpg", alt: "Model 2 photo 4", width: 462, height: 662, original: "WhatsApp Image 2026-12-21 at 8.34.38 PM.jpeg" },
];

const model_3Images: LocalImage[] = [
  { src: "/images/models/model-3/01.jpg", alt: "Model 3 photo 1", width: 720, height: 1280, original: "WhatsApp Image 2026-12-21 at 8.34.22 PM.jpeg" },
  { src: "/images/models/model-3/02.jpg", alt: "Model 3 photo 2", width: 720, height: 1280, original: "WhatsApp Image 2026-12-21 at 8.34.23 PM (1).jpeg" },
  { src: "/images/models/model-3/03.jpg", alt: "Model 3 photo 3", width: 720, height: 1280, original: "WhatsApp Image 2026-12-21 at 8.34.23 PM (2).jpeg" },
  { src: "/images/models/model-3/04.jpg", alt: "Model 3 photo 4", width: 720, height: 1280, original: "WhatsApp Image 2026-12-21 at 8.34.23 PM.jpeg" },
];

const model_4Images: LocalImage[] = [
  { src: "/images/models/model-4/01.jpg", alt: "Model 4 photo 1", width: 497, height: 616, original: "WhatsApp Image 2026-12-21 at 8.34.24 PM (1).jpeg" },
  { src: "/images/models/model-4/02.jpg", alt: "Model 4 photo 2", width: 495, height: 619, original: "WhatsApp Image 2026-12-21 at 8.34.24 PM (2).jpeg" },
  { src: "/images/models/model-4/03.jpg", alt: "Model 4 photo 3", width: 736, height: 920, original: "WhatsApp Image 2026-12-21 at 8.34.24 PM.jpeg" },
  { src: "/images/models/model-4/04.jpg", alt: "Model 4 photo 4", width: 495, height: 619, original: "WhatsApp Image 2026-12-21 at 8.34.25 PM (1).jpeg" },
  { src: "/images/models/model-4/05.jpg", alt: "Model 4 photo 5", width: 387, height: 516, original: "WhatsApp Image 2026-12-21 at 8.34.25 PM.jpeg" },
];

const model_5Images: LocalImage[] = [
  { src: "/images/models/model-5/01.jpg", alt: "Model 5 photo 1", width: 768, height: 1364, original: "WhatsApp Image 2026-12-21 at 8.34.12 PM (2).jpeg" },
  { src: "/images/models/model-5/02.jpg", alt: "Model 5 photo 2", width: 1122, height: 1402, original: "WhatsApp Image 2026-12-21 at 8.34.12 PM.jpeg" },
  { src: "/images/models/model-5/03.jpg", alt: "Model 5 photo 3", width: 1080, height: 1440, original: "WhatsApp Image 2026-12-21 at 8.34.13 PM (1).jpeg" },
  { src: "/images/models/model-5/04.jpg", alt: "Model 5 photo 4", width: 864, height: 1184, original: "WhatsApp Image 2026-12-21 at 8.34.13 PM (2).jpeg" },
];

const model_6Images: LocalImage[] = [
  { src: "/images/models/model-6/01.jpg", alt: "Model 6 photo 1", width: 507, height: 605, original: "WhatsApp Image 2026-12-21 at 8.34.26 PM (1).jpeg" },
  { src: "/images/models/model-6/02.jpg", alt: "Model 6 photo 2", width: 447, height: 447, original: "WhatsApp Image 2026-12-21 at 8.34.26 PM.jpeg" },
  { src: "/images/models/model-6/03.jpg", alt: "Model 6 photo 3", width: 480, height: 639, original: "WhatsApp Image 2026-12-21 at 8.34.27 PM (1).jpeg" },
  { src: "/images/models/model-6/04.jpg", alt: "Model 6 photo 4", width: 495, height: 619, original: "WhatsApp Image 2026-12-21 at 8.34.27 PM (2).jpeg" },
  { src: "/images/models/model-6/05.jpg", alt: "Model 6 photo 5", width: 399, height: 501, original: "WhatsApp Image 2026-12-21 at 8.34.27 PM.jpeg" },
];

export const galleryImages: LocalImage[] = [
  { src: "/images/gallery/01.jpg", alt: "Jaipur Spa gallery photo 1", width: 900, height: 1600, original: "WhatsApp Image 2026-12-21 at 8.34.13 PM.jpeg" },
  { src: "/images/gallery/02.jpg", alt: "Jaipur Spa gallery photo 2", width: 864, height: 1184, original: "WhatsApp Image 2026-12-21 at 8.34.14 PM (1).jpeg" },
  { src: "/images/gallery/03.jpg", alt: "Jaipur Spa gallery photo 3", width: 1086, height: 1448, original: "WhatsApp Image 2026-12-21 at 8.34.14 PM.jpeg" },
  { src: "/images/gallery/04.jpg", alt: "Jaipur Spa gallery photo 4", width: 399, height: 501, original: "WhatsApp Image 2026-12-21 at 8.34.25 PM (2).jpeg" },
  { src: "/images/gallery/05.jpg", alt: "Jaipur Spa gallery photo 5", width: 474, height: 647, original: "WhatsApp Image 2026-12-21 at 8.34.28 PM (1).jpeg" },
  { src: "/images/gallery/06.jpg", alt: "Jaipur Spa gallery photo 6", width: 474, height: 843, original: "WhatsApp Image 2026-12-21 at 8.34.28 PM (2).jpeg" },
  { src: "/images/gallery/07.jpg", alt: "Jaipur Spa gallery photo 7", width: 474, height: 762, original: "WhatsApp Image 2026-12-21 at 8.34.28 PM.jpeg" },
  { src: "/images/gallery/08.jpg", alt: "Jaipur Spa gallery photo 8", width: 736, height: 920, original: "WhatsApp Image 2026-12-21 at 8.34.29 PM (1).jpeg" },
  { src: "/images/gallery/09.jpg", alt: "Jaipur Spa gallery photo 9", width: 474, height: 584, original: "WhatsApp Image 2026-12-21 at 8.34.29 PM.jpeg" },
  { src: "/images/gallery/10.jpg", alt: "Jaipur Spa gallery photo 10", width: 900, height: 1200, original: "WhatsApp Image 2026-12-21 at 8.34.30 PM (1).jpeg" },
  { src: "/images/gallery/11.jpg", alt: "Jaipur Spa gallery photo 11", width: 721, height: 1280, original: "WhatsApp Image 2026-12-21 at 8.34.30 PM.jpeg" },
  { src: "/images/gallery/12.jpg", alt: "Jaipur Spa gallery photo 12", width: 1024, height: 1280, original: "WhatsApp Image 2026-12-21 at 8.34.31 PM (1).jpeg" },
  { src: "/images/gallery/13.jpg", alt: "Jaipur Spa gallery photo 13", width: 576, height: 1280, original: "WhatsApp Image 2026-12-21 at 8.34.31 PM (2).jpeg" },
  { src: "/images/gallery/14.jpg", alt: "Jaipur Spa gallery photo 14", width: 720, height: 983, original: "WhatsApp Image 2026-12-21 at 8.34.31 PM.jpeg" },
  { src: "/images/gallery/15.jpg", alt: "Jaipur Spa gallery photo 15", width: 590, height: 1280, original: "WhatsApp Image 2026-12-21 at 8.34.32 PM (1).jpeg" },
  { src: "/images/gallery/16.jpg", alt: "Jaipur Spa gallery photo 16", width: 736, height: 981, original: "WhatsApp Image 2026-12-21 at 8.34.32 PM.jpeg" },
  { src: "/images/gallery/17.jpg", alt: "Jaipur Spa gallery photo 17", width: 960, height: 1280, original: "WhatsApp Image 2026-12-21 at 8.34.33 PM (1).jpeg" },
  { src: "/images/gallery/18.jpg", alt: "Jaipur Spa gallery photo 18", width: 266, height: 333, original: "WhatsApp Image 2026-12-21 at 8.34.33 PM.jpeg" },
  { src: "/images/gallery/19.jpg", alt: "Jaipur Spa gallery photo 19", width: 714, height: 1599, original: "WhatsApp Image 2026-12-21 at 8.34.34 PM.jpeg" },
  { src: "/images/gallery/20.jpg", alt: "Jaipur Spa gallery photo 20", width: 1080, height: 1440, original: "WhatsApp Image 2026-12-21 at 8.34.35 PM.jpeg" },
  { src: "/images/gallery/21.jpg", alt: "Jaipur Spa gallery photo 21", width: 720, height: 960, original: "WhatsApp Image 2026-12-21 at 8.36.49 PM (1).jpeg" },
  { src: "/images/gallery/22.jpg", alt: "Jaipur Spa gallery photo 22", width: 1200, height: 1600, original: "WhatsApp Image 2026-12-21 at 8.36.49 PM (2).jpeg" },
  { src: "/images/gallery/23.jpg", alt: "Jaipur Spa gallery photo 23", width: 1280, height: 1280, original: "WhatsApp Image 2026-12-21 at 8.36.49 PM.jpeg" },
  { src: "/images/gallery/24.jpg", alt: "Jaipur Spa gallery photo 24", width: 720, height: 1280, original: "WhatsApp Image 2026-12-21 at 8.36.50 PM (1).jpeg" },
  { src: "/images/gallery/25.jpg", alt: "Jaipur Spa gallery photo 25", width: 605, height: 1902, original: "WhatsApp Image 2026-12-21 at 8.36.50 PM (2).jpeg" },
  { src: "/images/gallery/26.jpg", alt: "Jaipur Spa gallery photo 26", width: 899, height: 1599, original: "WhatsApp Image 2026-12-21 at 8.36.50 PM.jpeg" },
  { src: "/images/gallery/27.jpg", alt: "Jaipur Spa gallery photo 27", width: 720, height: 1280, original: "WhatsApp Image 2026-12-21 at 8.36.51 PM (1).jpeg" },
  { src: "/images/gallery/28.jpg", alt: "Jaipur Spa gallery photo 28", width: 728, height: 1280, original: "WhatsApp Image 2026-12-21 at 8.36.51 PM (2).jpeg" },
  { src: "/images/gallery/29.jpg", alt: "Jaipur Spa gallery photo 29", width: 872, height: 1280, original: "WhatsApp Image 2026-12-21 at 8.36.51 PM (3).jpeg" },
  { src: "/images/gallery/30.jpg", alt: "Jaipur Spa gallery photo 30", width: 899, height: 1599, original: "WhatsApp Image 2026-12-21 at 8.36.51 PM.jpeg" },
  { src: "/images/gallery/31.jpg", alt: "Jaipur Spa gallery photo 31", width: 630, height: 1120, original: "WhatsApp Image 2026-12-21 at 8.36.52 PM (1).jpeg" },
  { src: "/images/gallery/32.jpg", alt: "Jaipur Spa gallery photo 32", width: 720, height: 1280, original: "WhatsApp Image 2026-12-21 at 8.36.52 PM.jpeg" },
];

export const models: LocalModel[] = [
  {
    slug: "model-1",
    title: "Model 1",
    description: "A calm, appointment-only gallery. Contact the team to confirm availability, services, and boundaries.",
    images: model_1Images,
  },
  {
    slug: "model-2",
    title: "Model 2",
    description: "A calm, appointment-only gallery. Contact the team to confirm availability, services, and boundaries.",
    images: model_2Images,
  },
  {
    slug: "model-3",
    title: "Model 3",
    description: "A calm, appointment-only gallery. Contact the team to confirm availability, services, and boundaries.",
    images: model_3Images,
  },
  {
    slug: "model-4",
    title: "Model 4",
    description: "A calm, appointment-only gallery. Contact the team to confirm availability, services, and boundaries.",
    images: model_4Images,
  },
  {
    slug: "model-5",
    title: "Model 5",
    description: "A calm, appointment-only gallery. Contact the team to confirm availability, services, and boundaries.",
    images: model_5Images,
  },
  {
    slug: "model-6",
    title: "Model 6",
    description: "A calm, appointment-only gallery. Contact the team to confirm availability, services, and boundaries.",
    images: model_6Images,
  },
];

export function getModelBySlug(slug: string): LocalModel | undefined {
  return models.find((model) => model.slug === slug);
}
