export interface SiteConfigData {
  bizName: string;
  tagline: string;
  phone: string;
  address: string;
  timing: string;
  mapUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  emailAddress: string;
  youtubeUrl: string;
  activeCustomerCount: string;
}

export type PhotoCategory = 'brand' | 'service' | 'gallery';

export interface SitePhotoItem {
  slotId: string;
  category: PhotoCategory;
  title: string;
  caption: string;
  imageData: string;
}

export interface ReviewItem {
  id: string;
  name: string;
  shop: string;
  rating: number;
  comment: string;
  status: 'published';
  isDefault?: boolean;
  dateLabel?: string;
}

export interface AdminEmailRecord {
  email: string;
  addedByUid: string;
}

export const DEFAULT_SITE_CONFIG: SiteConfigData = {
  bizName: 'Rafik Sound Box Services',
  tagline: 'Payment Soundbox & QR Onboarding · Lucknow',
  phone: '917233896179',
  address: 'Lucknow & Nearby Local Markets',
  timing: 'Subah 9:00 Baje se Raat 9:00 Baje Tak',
  mapUrl: 'https://maps.google.com/?q=Lucknow+Uttar+Pradesh',
  instagramUrl: 'https://instagram.com/',
  facebookUrl: 'https://facebook.com/',
  emailAddress: 'rafiksoundbox@gmail.com',
  youtubeUrl: 'https://youtube.com/',
  activeCustomerCount: '6,000+',
};

export const DEFAULT_PHOTOS: Record<string, string> = {
  logo: '/assets/aistudio/logo_c65a3169.jpg',
  service1: '/src/assets/images/service_soundbox_setup_1797454516653.jpg',
  service2: '/src/assets/images/service_qr_onboarding_1797454516138.jpg',
  service3: '/src/assets/images/service_local_support_1797454515699.jpg',
};

export const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: 'default-rev-1',
    name: 'Ramesh Verma',
    shop: 'Verma Kirana Store, Alambagh',
    rating: 5,
    comment:
      '20 minute mein dukaan par aakar naya soundbox chalu kar diya. Awaaz bilkul saaf hai aur service bahut fast hai.',
    status: 'published',
    isDefault: true,
    dateLabel: 'Verified Merchant',
  },
  {
    id: 'default-rev-2',
    name: 'Salman Khan',
    shop: 'A-One Medical Hall, Aminabad',
    rating: 5,
    comment:
      'Mere purane soundbox mein network problem thi, Rafik ji ne same day solution kara diya. Bharosemand local support.',
    status: 'published',
    isDefault: true,
    dateLabel: 'Verified Merchant',
  },
  {
    id: 'default-rev-3',
    name: 'Sandeep Gupta',
    shop: 'Gupta Sweets & Tea, Gomti Nagar',
    rating: 5,
    comment:
      'QR standee aur soundbox dono ek hi din mein lag gaya. Har UPI app ka payment turant bolkar batata hai.',
    status: 'published',
    isDefault: true,
    dateLabel: 'Verified Merchant',
  },
];
