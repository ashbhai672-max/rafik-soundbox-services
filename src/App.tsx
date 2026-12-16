/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  Phone,
  MessageCircle,
  MapPin,
  Star,
  Check,
  ChevronDown,
  ShieldCheck,
  Clock,
  Store,
  Headphones,
  Mail,
  ExternalLink,
} from 'lucide-react';

interface ReviewItem {
  id: string;
  name: string;
  shop: string;
  rating: number;
  comment: string;
  dateLabel: string;
}

const BUSINESS = {
  name: 'Rafik Sound Box Services',
  tagline: 'Payment Soundbox & QR Onboarding · Lucknow',
  phoneDisplay: '+91 7233896179',
  phoneDigits: '917233896179',
  address: 'Lucknow & Nearby Local Markets',
  timing: 'Subah 9:00 Baje se Raat 9:00 Baje Tak',
  logoSrc: '/assets/aistudio/logo_c65a3169.jpg',
  mapUrl: 'https://maps.google.com/?q=Lucknow+Uttar+Pradesh',
  social: {
    instagram: 'https://instagram.com/',
    facebook: 'https://facebook.com/',
    email: 'mailto:rafiksoundbox@gmail.com',
    youtube: 'https://youtube.com/',
  },
};

const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    name: 'Ramesh Verma',
    shop: 'Verma Kirana Store, Alambagh',
    rating: 5,
    comment:
      '20 minute mein dukaan par aakar naya soundbox chalu kar diya. Awaaz bilkul saaf hai aur service bahut fast hai.',
    dateLabel: 'Verified Merchant',
  },
  {
    id: 'rev-2',
    name: 'Salman Khan',
    shop: 'A-One Medical Hall, Aminabad',
    rating: 5,
    comment:
      'Mere purane soundbox mein network problem thi, Rafik ji ne same day solution kara diya. Bharosemand local support.',
    dateLabel: 'Verified Merchant',
  },
  {
    id: 'rev-3',
    name: 'Sandeep Gupta',
    shop: 'Gupta Sweets & Tea, Gomti Nagar',
    rating: 5,
    comment:
      'QR standee aur soundbox dono ek hi din mein lag gaya. Har UPI app ka payment turant bolkar batata hai.',
    dateLabel: 'Verified Merchant',
  },
];

const SERVICE_CARDS = [
  {
    num: '01',
    kicker: 'Voice Alert Device',
    title: 'Payment Soundbox Installation',
    description:
      'Dukaan aur counter par turant tez awaaz mein payment confirmation wala soundbox setup aur live activation, taaki rush hours mein bhi payment miss na ho.',
    image: '/src/assets/images/service_soundbox_setup_1797454516653.jpg',
    alt: 'Payment soundbox speaker installed on Indian retail shop counter',
    featured: true,
  },
  {
    num: '02',
    kicker: 'Instant Onboarding',
    title: 'Merchant QR Code Setup',
    description:
      'Naye merchants ke liye acrylic QR standee, counter sticker, bank account linking aur instant payment verification.',
    image: '/src/assets/images/service_qr_onboarding_1797454516138.jpg',
    alt: 'UPI QR payment standee and smartphone on shop counter',
    featured: false,
  },
  {
    num: '03',
    kicker: 'Local Repair & Help',
    title: 'Local Support & Troubleshooting',
    description:
      'Network, SIM connectivity, speaker volume, battery backup ya bank settlement se judi kisi bhi samasya ka tez local samadhan.',
    image: '/src/assets/images/service_local_support_1797454515699.jpg',
    alt: 'Local payment technician assisting shop owner with soundbox setup',
    featured: false,
  },
];

const SUPPORTED_PLATFORMS = [
  { name: 'Paytm Soundbox', detail: '4G / Wi-Fi Voice Alert' },
  { name: 'PhonePe SmartSpeaker', detail: 'Instant UPI Audio' },
  { name: 'Google Pay SoundPod', detail: 'Multi-Language Voice' },
  { name: 'BharatPe Speaker', detail: 'Zero-Confusion Setup' },
  { name: 'BHIM & All UPI Apps', detail: 'Universal QR Support' },
];

const SETUP_STEPS = [
  {
    num: '01',
    title: 'Call ya WhatsApp Karein',
    desc: 'Seedha call ya WhatsApp par apna naam, dukaan aur area bhejein.',
  },
  {
    num: '02',
    title: 'Dukaan Par Visit & KYC',
    desc: 'Hamare local representative aapki dukaan par aakar quick KYC aur bank linking verify karte hain.',
  },
  {
    num: '03',
    title: '15–30 Min Mein Chalu',
    desc: 'Live test payment karke aapka QR aur Soundbox counter par chalu kar diya jata hai.',
  },
];

const REQUIRED_DOCUMENTS = [
  'Aadhaar Card (Original ya saaf photo)',
  'PAN Card (Merchant KYC verification ke liye)',
  'Bank Account Passbook ya Cancelled Cheque',
  'Bank account se link active mobile number',
  'Dukaan / business counter ki live photo',
];

const WHY_CHOOSE_US = [
  'Lucknow mein 6,000+ active dukandaaron ka bharosa',
  'Saara paisa seedha aapke bank khate mein settlement',
  'Fake screenshot fraud se suraksha (tez voice alert)',
  'Technical dikkat par same-day local support & help',
  'Subah 9:00 baje se raat 9:00 baje tak phone sahayata',
];

const SERVICE_AREAS = [
  'Aminabad',
  'Hazratganj',
  'Alambagh',
  'Gomti Nagar',
  'Indira Nagar',
  'Chowk',
  'Charbagh',
  'Mahanagar',
  'Jankipuram',
  'Transport Nagar',
  'Nearby Markets',
];

const FAQS = [
  {
    q: 'Soundbox aur QR Code kitne time mein chalu ho jata hai?',
    a: 'KYC verification poori hone ke baad lagbhag 15 se 30 minute ke andar aapka QR aur soundbox chalu kar diya jata hai.',
  },
  {
    q: 'Kya payment seedha mere bank account mein aayega?',
    a: 'Haan, aapka QR aapke hi bank khate se link hota hai aur har customer ka payment seedha aapke account mein settle hota hai.',
  },
  {
    q: 'Agar soundbox ki battery, speaker ya network mein dikkat aaye to kya karein?',
    a: 'Aap +91 7233896179 par seedha call ya WhatsApp karein. Hamari local support team jald se jald troubleshooting ya replacement mein madad karti hai.',
  },
  {
    q: 'Kya naye dukandaar ya chhote stall wale bhi soundbox lagwa sakte hain?',
    a: 'Bilkul. Kirana store, chai/pan stall, medical hall, kapda dukaan, salon aur har tarah ke chhote-bade vyapari ye service le sakte hain.',
  },
];

const RATING_LABELS: Record<number, string> = {
  1: '1 / 5 · Theek Nahi',
  2: '2 / 5 · Average',
  3: '3 / 5 · Accha',
  4: '4 / 5 · Bahut Accha',
  5: '5 / 5 · Bahut Badhiya',
};

function ServiceImage({ src, alt, title }: { src: string; alt: string; title: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-6 text-center text-slate-600">
        <Store className="mb-2 h-8 w-8 text-[#0f4c81]" />
        <span className="text-sm font-semibold text-slate-800">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
}

export default function App() {
  const [logoError, setLogoError] = useState(false);
  const [reviews, setReviews] = useState<ReviewItem[]>(() => {
    try {
      const saved = localStorage.getItem('rafik_soundbox_reviews_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to initial verified merchant reviews
    }
    return INITIAL_REVIEWS;
  });

  // Rating Form State
  const [selectedRating, setSelectedRating] = useState<number>(5);
  const [revName, setRevName] = useState('');
  const [revShop, setRevShop] = useState('');
  const [revComment, setRevComment] = useState('');
  const [revNotice, setRevNotice] = useState('');
  const [revError, setRevError] = useState('');

  // WhatsApp Inquiry Form State
  const [custName, setCustName] = useState('');
  const [shopName, setShopName] = useState('');
  const [serviceType, setServiceType] = useState('Naya Soundbox Lagwana Hai');
  const [waInquiryLink, setWaInquiryLink] = useState('');
  const [formError, setFormError] = useState('');

  // FAQ State
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    try {
      localStorage.setItem('rafik_soundbox_reviews_v1', JSON.stringify(reviews));
    } catch {
      // Ignore storage quota errors
    }
  }, [reviews]);

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return '5.0';
    const total = reviews.reduce((acc, item) => acc + item.rating, 0);
    return (total / reviews.length).toFixed(1);
  }, [reviews]);

  const defaultWaLink = useMemo(() => {
    const msg = encodeURIComponent(
      `Namaste ${BUSINESS.name}, mujhe Sound Box service ke baare mein jaankari chahiye.`
    );
    return `https://wa.me/${BUSINESS.phoneDigits}?text=${msg}`;
  }, []);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRevError('');
    setRevNotice('');

    const cleanName = revName.trim();
    const cleanShop = revShop.trim();
    const cleanComment = revComment.trim();

    if (cleanName.length < 2 || cleanShop.length < 2 || cleanComment.length < 5) {
      setRevError('Kripya apna naam, dukaan/area aur kam se kam 5 akshar ka review likhein.');
      return;
    }

    const newItem: ReviewItem = {
      id: `rev-${Date.now()}`,
      name: cleanName,
      shop: cleanShop,
      rating: selectedRating,
      comment: cleanComment,
      dateLabel: 'Abhi Submit Kiya Gaya',
    };

    setReviews((prev) => [newItem, ...prev]);
    setRevName('');
    setRevShop('');
    setRevComment('');
    setSelectedRating(5);
    setRevNotice('Shukriya! Aapki rating aur review upar live list mein add ho gaya hai.');
  };

  const handleWhatsAppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanCust = custName.trim();
    const cleanShop = shopName.trim();

    if (cleanCust.length < 2 || cleanShop.length < 2) {
      setFormError('Kripya apna naam aur dukaan/area sahi se bharein.');
      return;
    }

    const text = encodeURIComponent(
      `Namaste ${BUSINESS.name},\nMera Naam: ${cleanCust}\nDukaan / Area: ${cleanShop}\nService: ${serviceType}`
    );
    setWaInquiryLink(`https://wa.me/${BUSINESS.phoneDigits}?text=${text}`);
  };

  const roundedStars = Math.round(Number(avgRating));

  return (
    <div className="min-h-screen bg-slate-50 pb-20 text-slate-900 md:pb-0">
      {/* Top Bar: Strict 3-zone contract */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Brand mark */}
          <a href="#top" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-sky-600 bg-[#093357] text-xs font-bold text-white">
              {!logoError ? (
                <img
                  src={BUSINESS.logoSrc}
                  alt="Rafik Sound Box Services Logo"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>RS</span>
              )}
            </div>
            <span className="font-display text-base font-extrabold tracking-tight text-[#093357] sm:text-lg">
              {BUSINESS.name}
            </span>
          </a>

          {/* Zone 2: Concise single-line nav links */}
          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <a
              href="#services"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#093357] hover:underline"
            >
              Services
            </a>
            <a
              href="#process"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#093357] hover:underline"
            >
              Setup Process
            </a>
            <a
              href="#ratings"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#093357] hover:underline"
            >
              Ratings
            </a>
            <a
              href="#contact"
              className="shrink-0 whitespace-nowrap transition-colors hover:text-[#093357] hover:underline"
            >
              Contact
            </a>
          </nav>

          {/* Zone 3: Primary action */}
          <div className="flex shrink-0 items-center">
            <a
              href={`tel:+${BUSINESS.phoneDigits}`}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0f4c81] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#093357] sm:text-sm"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>Call Now</span>
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main id="top">
        <section className="bg-gradient-to-br from-[#07243f] via-[#0f4c81] to-[#155e9c] px-4 py-12 text-white sm:px-6 lg:py-16">
          <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="mb-3 text-xs font-semibold tracking-wide text-sky-200 sm:text-sm">
                {BUSINESS.tagline} · 6,000+ Active Merchants
              </p>
              <h1
                className="font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                Apni Dukaan Ke Liye Fast Payment Soundbox &amp; QR Setup
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-100/90 sm:text-lg">
                Naya soundbox lagwana ho, merchant QR code activate karna ho, ya device mein koi
                technical dikkat ho — seedha call ya WhatsApp karein. Same-day shop visit aur
                15–30 minute mein activation.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={defaultWaLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] flex-1 basis-52 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#16a34a] px-6 py-3 text-base font-bold text-white shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#15803d] sm:flex-none"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span>WhatsApp Par Baat Karein</span>
                </a>
                <a
                  href={`tel:+${BUSINESS.phoneDigits}`}
                  className="inline-flex min-h-[48px] flex-1 basis-48 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-white px-6 py-3 text-base font-bold text-[#093357] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-slate-100 sm:flex-none"
                >
                  <Phone className="h-5 w-5" />
                  <span className="tabular-nums">Call: {BUSINESS.phoneDisplay}</span>
                </a>
              </div>
            </div>

            {/* Brand Visual Card */}
            <div className="flex justify-center lg:col-span-4 lg:justify-end">
              <div className="w-full max-w-[270px] rounded-2xl border border-white/20 bg-white/10 p-5 text-center backdrop-blur-sm">
                <div className="mx-auto h-36 w-36 overflow-hidden rounded-full border-4 border-white/90 bg-[#093357] shadow-lg">
                  {!logoError ? (
                    <img
                      src={BUSINESS.logoSrc}
                      alt="Rafik Sound Box Services Official Emblem"
                      referrerPolicy="no-referrer"
                      onError={() => setLogoError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center font-bold text-white">
                      <span className="text-3xl">RS</span>
                      <span className="text-xs text-amber-300">SOUND</span>
                    </div>
                  )}
                </div>
                <div className="mt-4 font-display text-lg font-bold text-white">
                  {BUSINESS.name}
                </div>
                <div className="mt-1 text-xs text-sky-100">
                  Trusted Local Merchant Onboarding Partner
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Full-Width 4-Column Proof Strip */}
        <section className="mx-auto -mt-6 max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-4">
            <div className="text-center">
              <div className="font-display text-2xl font-extrabold text-[#0f4c81] tabular-nums">
                6,000+
              </div>
              <div className="mt-1 text-xs font-medium text-slate-600">Active Merchants</div>
            </div>
            <div className="text-center">
              <div className="font-display text-2xl font-extrabold text-[#0f4c81] tabular-nums">
                15–30 Min
              </div>
              <div className="mt-1 text-xs font-medium text-slate-600">Fast Shop Activation</div>
            </div>
            <div className="text-center">
              <div className="font-display text-2xl font-extrabold text-[#0f4c81] tabular-nums">
                {avgRating} ★
              </div>
              <div className="mt-1 text-xs font-medium text-slate-600">
                {reviews.length} Customer Reviews
              </div>
            </div>
            <div className="text-center">
              <div className="font-display text-2xl font-extrabold text-[#0f4c81]">Same Day</div>
              <div className="mt-1 text-xs font-medium text-slate-600">Local Visit Support</div>
            </div>
          </div>
        </section>

        {/* 01. Services Asymmetric Grid */}
        <section id="services" className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
          <div className="mb-6 max-w-2xl">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#093357] sm:text-3xl">
              Hamari Services
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-base">
              Kirana, medical, kapda dukaan, salon aur showroom ke liye complete payment setup aur
              local support.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {SERVICE_CARDS.map((card) => (
              <article
                key={card.num}
                className={`group overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow duration-200 hover:shadow-md ${
                  card.featured ? 'md:col-span-2 md:grid md:grid-cols-12' : ''
                }`}
              >
                <div
                  className={`overflow-hidden bg-slate-100 ${
                    card.featured ? 'h-56 md:col-span-6 md:h-full' : 'h-52'
                  }`}
                >
                  <ServiceImage src={card.image} alt={card.alt} title={card.title} />
                </div>
                <div
                  className={`flex flex-col justify-center p-6 ${
                    card.featured ? 'md:col-span-6 md:p-8' : ''
                  }`}
                >
                  <div className="text-xs font-semibold text-[#0f4c81]">
                    <span>{card.num}</span>
                    <span className="mx-1.5 text-slate-400">·</span>
                    <span>{card.kicker}</span>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-bold text-[#093357]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                    {card.description}
                  </p>
                  <div className="mt-5">
                    <a
                      href={defaultWaLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0f4c81] hover:underline"
                    >
                      <span>Service Book Karein</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Supported Payment Platforms */}
        <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="mb-5">
              <h2 className="font-display text-xl font-extrabold text-[#093357] sm:text-2xl">
                Sabhi Major UPI &amp; Soundbox Brands Support
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Ek hi QR aur soundbox par har UPI app se instant voice confirmation
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {SUPPORTED_PLATFORMS.map((app) => (
                <div
                  key={app.name}
                  className="border-t border-slate-200 pt-3 sm:border-t-0 sm:border-l sm:pl-4 sm:pt-0 first:border-l-0 first:pl-0"
                >
                  <div className="font-display text-sm font-bold text-[#093357]">{app.name}</div>
                  <div className="mt-0.5 text-xs text-slate-500">{app.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Setup Process & Documents + Why Choose Us */}
        <section id="process" className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
          <div className="mb-6">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#093357] sm:text-3xl">
              Setup Kaise Hota Hai? (3 Aasan Steps)
            </h2>
            <p className="mt-1 text-sm text-slate-600 sm:text-base">
              Bina kisi jhanjhat ke aapki dukaan par aakar poora setup kiya jata hai
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {SETUP_STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="font-display text-sm font-extrabold text-[#0f4c81] tabular-nums">
                  Step {step.num}
                </div>
                <h3 className="mt-2 font-display text-lg font-bold text-[#093357]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid items-stretch gap-6 md:grid-cols-2">
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0f4c81]">
                  <ShieldCheck className="h-4 w-4" />
                  <span>KYC Verification</span>
                </div>
                <h3 className="mt-2 font-display text-xl font-bold text-[#093357]">
                  Zaroori Documents
                </h3>
                <ul className="mt-4 space-y-3">
                  {REQUIRED_DOCUMENTS.map((doc) => (
                    <li key={doc} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#16a34a]" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0f4c81]">
                  <Headphones className="h-4 w-4" />
                  <span>Local Merchant Support</span>
                </div>
                <h3 className="mt-2 font-display text-xl font-bold text-[#093357]">
                  Rafik Sound Box Services Hi Kyun?
                </h3>
                <ul className="mt-4 space-y-3">
                  {WHY_CHOOSE_US.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#16a34a]" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Live Customer Rating & Reviews */}
        <section id="ratings" className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#093357] sm:text-3xl">
                Customers Ki Rating &amp; Reviews
              </h2>
              <p className="mt-1 text-sm text-slate-600 sm:text-base">
                Hamari service use karne wale dukandaaron ke anubhav aur aapki apni rating
              </p>
            </div>
            <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3">
              <div className="font-display text-3xl font-extrabold text-[#093357] tabular-nums">
                {avgRating}
              </div>
              <div>
                <div className="flex items-center gap-0.5 text-amber-500">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`h-4 w-4 ${
                        idx < roundedStars ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
                      }`}
                    />
                  ))}
                </div>
                <div className="mt-0.5 text-xs font-medium text-slate-600 tabular-nums">
                  {reviews.length} Verified Reviews · 6,000+ Merchants
                </div>
              </div>
            </div>
          </div>

          {/* Reviews Grid */}
          <div className="grid gap-4 md:grid-cols-3">
            {reviews.map((rev) => (
              <article
                key={rev.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-display text-sm font-bold text-[#093357]">
                        {rev.name}
                      </div>
                      <div className="text-xs text-slate-500">{rev.shop}</div>
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5 text-amber-500">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`h-3.5 w-3.5 ${
                            idx < rev.rating ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">{rev.comment}</p>
                </div>
                <div className="mt-4 border-t border-slate-100 pt-2.5 text-xs text-slate-400">
                  {rev.dateLabel}
                </div>
              </article>
            ))}
          </div>

          {/* Interactive Rating Form */}
          <form
            onSubmit={handleReviewSubmit}
            className="mt-6 rounded-2xl border border-slate-200 bg-white p-6"
          >
            <h3 className="font-display text-lg font-bold text-[#093357]">
              Apni Rating &amp; Review Dein
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Stars select karke submit karein — aapka review turant upar dikhne lagega.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {[1, 2, 3, 4, 5].map((starVal) => {
                const active = starVal <= selectedRating;
                return (
                  <button
                    key={starVal}
                    type="button"
                    onClick={() => setSelectedRating(starVal)}
                    aria-label={`Rate ${starVal} stars`}
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border transition-colors ${
                      active
                        ? 'border-amber-400 bg-amber-50 text-amber-500'
                        : 'border-slate-200 bg-slate-50 text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    <Star className={`h-5 w-5 ${active ? 'fill-amber-400' : ''}`} />
                  </button>
                );
              })}
              <span className="ml-1 text-xs font-semibold text-slate-600">
                {RATING_LABELS[selectedRating]}
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                placeholder="Aapka Naam (e.g. Imran)"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#0f4c81] focus:ring-2 focus:ring-sky-100"
                required
              />
              <input
                type="text"
                value={revShop}
                onChange={(e) => setRevShop(e.target.value)}
                placeholder="Dukaan / Area (e.g. Kirana Store, Alambagh)"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#0f4c81] focus:ring-2 focus:ring-sky-100"
                required
              />
            </div>

            <textarea
              rows={2}
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder="Aapka anubhav kaisa raha? (2 line likhein)"
              className="mt-3 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#0f4c81] focus:ring-2 focus:ring-sky-100"
              required
            />

            {revError && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700">
                {revError}
              </div>
            )}

            {revNotice && (
              <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
                {revNotice}
              </div>
            )}

            <button
              type="submit"
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0f4c81] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#093357]"
            >
              Review Submit Karein
            </button>
          </form>
        </section>

        {/* Contact, Service Areas, Map Link & WhatsApp Inquiry Form */}
        <section id="contact" className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
          <div className="mb-6">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#093357] sm:text-3xl">
              Contact, Service Areas &amp; WhatsApp Inquiry
            </h2>
            <p className="mt-1 text-sm text-slate-600 sm:text-base">
              Lucknow aur aas-paas ke sabhi mukhya markets mein same-day shop visit
            </p>
          </div>

          <div className="grid items-stretch gap-6 md:grid-cols-2">
            {/* Left: Contact Info + Areas + Google Map Link */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6">
              <div>
                <h3 className="font-display text-lg font-bold text-[#093357]">
                  Contact &amp; Area Details
                </h3>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex flex-wrap justify-between gap-2 border-b border-slate-100 pb-2.5">
                    <dt className="font-semibold text-slate-500">Business Name</dt>
                    <dd className="font-bold text-[#093357]">{BUSINESS.name}</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 border-b border-slate-100 pb-2.5">
                    <dt className="font-semibold text-slate-500">Phone / WhatsApp</dt>
                    <dd className="font-bold text-[#093357] tabular-nums">
                      <a href={`tel:+${BUSINESS.phoneDigits}`} className="hover:underline">
                        {BUSINESS.phoneDisplay}
                      </a>
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 border-b border-slate-100 pb-2.5">
                    <dt className="font-semibold text-slate-500">Service Area</dt>
                    <dd className="font-semibold text-slate-800">{BUSINESS.address}</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 border-b border-slate-100 pb-2.5">
                    <dt className="flex items-center gap-1.5 font-semibold text-slate-500">
                      <Clock className="h-3.5 w-3.5" />
                      <span>Timing</span>
                    </dt>
                    <dd className="font-semibold text-slate-800">{BUSINESS.timing}</dd>
                  </div>
                </dl>

                <div className="mt-5">
                  <div className="text-xs font-semibold text-slate-500">
                    Mukhya Lucknow Service Areas
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                    {SERVICE_AREAS.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <a
                  href={BUSINESS.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#0f4c81] bg-white px-4 py-2.5 text-sm font-bold text-[#0f4c81] transition-colors hover:bg-sky-50"
                >
                  <MapPin className="h-4 w-4" />
                  <span>Google Maps Par Location Dekhein</span>
                </a>
              </div>
            </div>

            {/* Right: Direct WhatsApp Inquiry Form */}
            <form
              onSubmit={handleWhatsAppSubmit}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div>
                <h3 className="font-display text-lg font-bold text-[#093357]">
                  Seedha WhatsApp Inquiry Bhejein
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Apna naam aur dukaan likhein — aapka WhatsApp message turant taiyar ho jayega.
                </p>

                <div className="mt-4 space-y-3">
                  <div>
                    <label
                      htmlFor="custName"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Aapka Naam
                    </label>
                    <input
                      id="custName"
                      type="text"
                      value={custName}
                      onChange={(e) => {
                        setCustName(e.target.value);
                        setWaInquiryLink('');
                      }}
                      placeholder="Aapka Naam"
                      className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#0f4c81] focus:ring-2 focus:ring-sky-100"
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="shopName"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Dukaan / Business Ka Naam aur Area
                    </label>
                    <input
                      id="shopName"
                      type="text"
                      value={shopName}
                      onChange={(e) => {
                        setShopName(e.target.value);
                        setWaInquiryLink('');
                      }}
                      placeholder="e.g. Khan General Store, Aminabad"
                      className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#0f4c81] focus:ring-2 focus:ring-sky-100"
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="serviceType"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Kaun Si Service Chahiye?
                    </label>
                    <select
                      id="serviceType"
                      value={serviceType}
                      onChange={(e) => {
                        setServiceType(e.target.value);
                        setWaInquiryLink('');
                      }}
                      className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0f4c81] focus:ring-2 focus:ring-sky-100"
                    >
                      <option value="Naya Soundbox Lagwana Hai">Naya Soundbox Lagwana Hai</option>
                      <option value="QR Code Onboarding Chahiye">QR Code Onboarding Chahiye</option>
                      <option value="Soundbox Support / Repair">Soundbox Support / Repair</option>
                    </select>
                  </div>
                </div>

                {formError && (
                  <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700">
                    {formError}
                  </div>
                )}

                {waInquiryLink && (
                  <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                    <div className="text-xs font-bold text-emerald-900">
                      Inquiry message taiyar hai! Neeche button dabakar WhatsApp par bhejein:
                    </div>
                    <a
                      href={waInquiryLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2.5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#16a34a] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#15803d]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Open WhatsApp &amp; Send</span>
                    </a>
                  </div>
                )}
              </div>

              {!waInquiryLink && (
                <button
                  type="submit"
                  className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#16a34a] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#15803d]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp Par Request Bhejein</span>
                </button>
              )}
            </form>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
          <div className="mb-5">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#093357]">
              Aksar Puche Jaane Wale Sawal (FAQ)
            </h2>
          </div>

          <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex min-h-[52px] w-full items-center justify-between gap-4 px-5 py-4 text-left font-display text-sm font-bold text-[#093357] hover:bg-slate-50 sm:text-base"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#0f4c81] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm leading-relaxed text-slate-600">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Permanent 6,000+ Customer Trust Banner */}
        <section id="customer-trust" className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-gradient-to-br from-[#093357] to-[#0f4c81] p-6 text-white sm:p-8">
            <div>
              <div className="font-display text-3xl font-extrabold text-amber-300 tabular-nums sm:text-4xl">
                6,000+
              </div>
              <div className="mt-1 font-display text-base font-bold text-white sm:text-lg">
                6000 Customer Active
              </div>
              <p className="mt-1 max-w-xl text-sm text-slate-200">
                Dukaan, kirana, market aur local merchants ka bharosamand soundbox &amp; QR support.
              </p>
            </div>
            <a
              href={defaultWaLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#16a34a] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#15803d]"
            >
              <MessageCircle className="h-5 w-5" />
              <span>Aaj Hi Juden (WhatsApp)</span>
            </a>
          </div>
        </section>
      </main>

      {/* Footer with Social Links (Instagram, Facebook, Email, YouTube) */}
      <footer className="mt-12 bg-[#0b253c] px-4 py-10 text-slate-300 sm:px-6">
        <div className="mx-auto max-w-6xl text-center">
          <div className="font-display text-lg font-extrabold text-white">{BUSINESS.name}</div>
          <p className="mx-auto mt-1 max-w-lg text-xs text-slate-400 sm:text-sm">
            Payment Soundbox Installation, Merchant QR Code Onboarding &amp; Local Shop Support ·
            Lucknow
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {/* Instagram Link */}
            <a
              href={BUSINESS.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:text-sm"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2m0 2A3.75 3.75 0 0 0 4 7.75v8.5A3.75 3.75 0 0 0 7.75 20h8.5A3.75 3.75 0 0 0 20 16.25v-8.5A3.75 3.75 0 0 0 16.25 4h-8.5m9.5 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10m0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
              </svg>
              <span>Instagram</span>
            </a>

            {/* Facebook Link */}
            <a
              href={BUSINESS.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:text-sm"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
              </svg>
              <span>Facebook</span>
            </a>

            {/* Email Link */}
            <a
              href={BUSINESS.social.email}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:text-sm"
            >
              <Mail className="h-4 w-4" />
              <span>Email</span>
            </a>

            {/* YouTube Link */}
            <a
              href={BUSINESS.social.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:text-sm"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
              </svg>
              <span>YouTube</span>
            </a>
          </div>

          <div className="mt-7 border-t border-white/10 pt-5 text-xs text-slate-400">
            © {new Date().getFullYear()} {BUSINESS.name}. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Compact Mobile Bottom Action Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-slate-200 bg-white px-3 py-2 md:hidden">
        <a
          href={`tel:+${BUSINESS.phoneDigits}`}
          className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0f4c81] text-sm font-bold text-white"
        >
          <Phone className="h-4 w-4" />
          <span>Call Now</span>
        </a>
        <a
          href={defaultWaLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[42px] flex-[1.4] items-center justify-center gap-1.5 rounded-lg bg-[#16a34a] text-sm font-bold text-white"
        >
          <MessageCircle className="h-4 w-4" />
          <span>WhatsApp Karein</span>
        </a>
      </div>
    </div>
  );
}
