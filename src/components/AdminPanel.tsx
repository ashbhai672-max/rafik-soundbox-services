import React, { useEffect, useState } from 'react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  X,
  LogIn,
  LogOut,
  Image as ImageIcon,
  Settings,
  Star,
  UserPlus,
  Trash2,
  Upload,
  Check,
} from 'lucide-react';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  BOOTSTRAP_ADMIN_EMAILS,
  db,
  getResolvedUserEmail,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  AdminEmailRecord,
  DEFAULT_PHOTOS,
  PhotoCategory,
  ReviewItem,
  SiteConfigData,
  SitePhotoItem,
} from '../types';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  resolvedEmail?: string | null;
  isAdmin: boolean;
  authChecking: boolean;
  authErrorMsg?: string;
  onRetryAuthCheck?: () => void;
  config: SiteConfigData;
  photosMap: Record<string, SitePhotoItem>;
  reviews: ReviewItem[];
  onDataUpdated: () => Promise<void>;
}

type AdminTab = 'photos' | 'details' | 'reviews' | 'access';

async function compressImageToDataUrl(file: File, maxDim = 820, maxChars = 195000): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Photo read karne mein samasya aayi.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.78;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > maxChars && quality > 0.32) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        if (dataUrl.length > maxChars) {
          const smaller = document.createElement('canvas');
          smaller.width = Math.round(width * 0.7);
          smaller.height = Math.round(height * 0.7);
          const sCtx = smaller.getContext('2d');
          if (sCtx) {
            sCtx.drawImage(canvas, 0, 0, smaller.width, smaller.height);
            dataUrl = smaller.toDataURL('image/jpeg', 0.65);
          }
        }

        if (dataUrl.length > maxChars) {
          reject(new Error('Photo size bahut badi hai, kripya chhoti photo chunein.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isOpen,
  onClose,
  user,
  resolvedEmail,
  isAdmin,
  authChecking,
  authErrorMsg,
  onRetryAuthCheck,
  config,
  photosMap,
  reviews,
  onDataUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('photos');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  // Business Details Form State
  const [formConfig, setFormConfig] = useState<SiteConfigData>(config);

  // Gallery New Photo State
  const [galleryTitle, setGalleryTitle] = useState('');
  const [galleryCaption, setGalleryCaption] = useState('');
  const [galleryUrlInput, setGalleryUrlInput] = useState('');

  // Co-Admin Emails State
  const [adminEmails, setAdminEmails] = useState<AdminEmailRecord[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState('');

  useEffect(() => {
    setFormConfig(config);
  }, [config]);

  useEffect(() => {
    if (!isOpen || !isAdmin || activeTab !== 'access') return;
    let cancelled = false;

    async function loadAdminEmails() {
      try {
        const snap = await getDocs(collection(db, 'adminEmails'));
        if (!cancelled) {
          const list: AdminEmailRecord[] = snap.docs.map((d) => ({
            email: String(d.data().email || d.id),
            addedByUid: String(d.data().addedByUid || ''),
          }));
          setAdminEmails(list);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'adminEmails');
      }
    }

    void loadAdminEmails();
    return () => {
      cancelled = true;
    };
  }, [isOpen, isAdmin, activeTab]);

  if (!isOpen) return null;

  const clearAlerts = () => {
    setStatusMsg('');
    setErrorMsg('');
  };

  const handleGoogleSignIn = async () => {
    clearAlerts();
    setBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code || '')
          : '';
      if (code === 'auth/popup-blocked') {
        setErrorMsg(
          'Browser ne Google login popup block kar diya hai. Chrome settings me Pop-ups allow karein aur dobara try karein.'
        );
      } else if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setErrorMsg('Login popup band ho gaya. Dobara "Sign in with Google" par tap karein.');
      } else if (code === 'auth/unauthorized-domain') {
        setErrorMsg(
          'Ye domain Firebase Authorized Domains me add nahi hai. Kripya domain add karke retry karein.'
        );
      } else if (code === 'auth/network-request-failed') {
        setErrorMsg('Internet connection slow/offline hai. Network check karke dobara try karein.');
      } else {
        setErrorMsg(
          error instanceof Error
            ? `Login error (${code || 'unknown'}): ${error.message}`
            : 'Google login mein dikkat aayi, dobara try karein.'
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    clearAlerts();
    await signOut(auth);
  };

  const savePhotoSlot = async (
    slotId: string,
    category: PhotoCategory,
    title: string,
    caption: string,
    imageData: string
  ) => {
    if (!user) return;
    clearAlerts();
    setBusy(true);
    const cleanTitle = title.trim().slice(0, 80) || 'Shop Photo';
    const cleanCaption = caption.trim().slice(0, 160);
    const ref = doc(db, 'sitePhotos', slotId);

    try {
      const existingSnap = await getDoc(ref);
      if (existingSnap.exists()) {
        await updateDoc(ref, {
          title: cleanTitle,
          caption: cleanCaption,
          imageData,
          updatedAt: serverTimestamp(),
          updatedByUid: user.uid,
        });
      } else {
        await setDoc(ref, {
          slotId,
          category,
          title: cleanTitle,
          caption: cleanCaption,
          imageData,
          updatedAt: serverTimestamp(),
          updatedByUid: user.uid,
        });
      }
      await onDataUpdated();
      setStatusMsg(`"${cleanTitle}" photo live website par save ho gayi hai!`);
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Photo save nahi ho payi.');
      handleFirestoreError(error, OperationType.WRITE, `sitePhotos/${slotId}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSlotFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    slotId: string,
    category: PhotoCategory,
    title: string
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    clearAlerts();
    setBusy(true);
    try {
      const compressed = await compressImageToDataUrl(file);
      await savePhotoSlot(slotId, category, title, '', compressed);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Photo process karne mein error aaya.');
      setBusy(false);
    }
  };

  const handleAddGalleryFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    clearAlerts();
    setBusy(true);
    try {
      const compressed = await compressImageToDataUrl(file);
      const slotId = `gallery_${Date.now()}`;
      const title = galleryTitle.trim() || 'Soundbox & QR Setup';
      const caption = galleryCaption.trim() || 'Local merchant installation';
      await savePhotoSlot(slotId, 'gallery', title, caption, compressed);
      setGalleryTitle('');
      setGalleryCaption('');
      setGalleryUrlInput('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gallery photo upload nahi ho payi.');
      setBusy(false);
    }
  };

  const handleAddGalleryUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = galleryUrlInput.trim();
    if (url.length < 8) {
      setErrorMsg('Sahi image URL daalein ya gallery se photo upload karein.');
      return;
    }
    const slotId = `gallery_${Date.now()}`;
    const title = galleryTitle.trim() || 'Soundbox & QR Setup';
    const caption = galleryCaption.trim() || 'Local merchant installation';
    await savePhotoSlot(slotId, 'gallery', title, caption, url);
    setGalleryTitle('');
    setGalleryCaption('');
    setGalleryUrlInput('');
  };

  const handleDeletePhoto = async (slotId: string) => {
    clearAlerts();
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'sitePhotos', slotId));
      await onDataUpdated();
      setStatusMsg('Photo delete ho gayi hai.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `sitePhotos/${slotId}`);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    clearAlerts();

    const cleanPhone = formConfig.phone.replace(/\D/g, '');
    const normalizedPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    if (normalizedPhone.length < 10 || normalizedPhone.length > 15) {
      setErrorMsg('Phone number 10 se 15 digits ka hona chahiye.');
      return;
    }

    setBusy(true);
    const payload: SiteConfigData & { updatedAt: unknown; updatedByUid: string } = {
      bizName: formConfig.bizName.trim().slice(0, 80) || 'Rafik Sound Box Services',
      tagline: formConfig.tagline.trim().slice(0, 120) || 'Payment Soundbox & QR Onboarding',
      phone: normalizedPhone,
      address: formConfig.address.trim().slice(0, 140) || 'Lucknow & Nearby Local Markets',
      timing: formConfig.timing.trim().slice(0, 100) || 'Subah 9:00 Baje se Raat 9:00 Baje Tak',
      mapUrl: formConfig.mapUrl.trim().slice(0, 300) || 'https://maps.google.com/?q=Lucknow',
      instagramUrl: formConfig.instagramUrl.trim().slice(0, 200),
      facebookUrl: formConfig.facebookUrl.trim().slice(0, 200),
      emailAddress: formConfig.emailAddress.trim().slice(0, 120),
      youtubeUrl: formConfig.youtubeUrl.trim().slice(0, 200),
      activeCustomerCount: formConfig.activeCustomerCount.trim().slice(0, 20) || '6,000+',
      updatedAt: serverTimestamp(),
      updatedByUid: user.uid,
    };

    try {
      await setDoc(doc(db, 'siteConfig', 'main'), payload);
      await onDataUpdated();
      setStatusMsg('Business details aur social links save ho gaye hain!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'siteConfig/main');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    clearAlerts();
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
      await onDataUpdated();
      setStatusMsg('Review hata diya gaya hai.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reviews/${reviewId}`);
    } finally {
      setBusy(false);
    }
  };

  const handleAddAdminEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    clearAlerts();
    const cleanEmail = newAdminEmail.trim().toLowerCase();
    if (!cleanEmail.includes('@') || cleanEmail.length < 5 || cleanEmail.length > 120) {
      setErrorMsg('Sahi Gmail address daalein (e.g. rafik@gmail.com).');
      return;
    }

    setBusy(true);
    try {
      await setDoc(doc(db, 'adminEmails', cleanEmail), {
        email: cleanEmail,
        addedByUid: user.uid,
        createdAt: serverTimestamp(),
      });
      setAdminEmails((prev) =>
        prev.some((x) => x.email === cleanEmail)
          ? prev
          : [...prev, { email: cleanEmail, addedByUid: user.uid }]
      );
      setNewAdminEmail('');
      setStatusMsg(`${cleanEmail} ko admin access mil gaya hai! Ab wo apne Google login se photos badal sakte hain.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `adminEmails/${cleanEmail}`);
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveAdminEmail = async (email: string) => {
    clearAlerts();
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'adminEmails', email));
      setAdminEmails((prev) => prev.filter((item) => item.email !== email));
      setStatusMsg(`${email} ka admin access hata diya gaya.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `adminEmails/${email}`);
    } finally {
      setBusy(false);
    }
  };

  const galleryPhotos = Object.values(photosMap).filter((p) => p.category === 'gallery');
  const coreSlots = [
    { slotId: 'logo', category: 'brand' as PhotoCategory, title: 'Brand Logo' },
    { slotId: 'service1', category: 'service' as PhotoCategory, title: 'Photo 1 · Soundbox Setup' },
    { slotId: 'service2', category: 'service' as PhotoCategory, title: 'Photo 2 · QR Code Setup' },
    { slotId: 'service3', category: 'service' as PhotoCategory, title: 'Photo 3 · Local Support' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Admin Panel"
    >
      <div className="my-6 w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Top Modal Bar */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#093357]">
              Admin Panel · Website Manager
            </h2>
            <p className="text-xs text-slate-500">
              Photos, Logo, Business Details aur Reviews live manage karein
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Admin Panel"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {/* Auth Gate */}
          {authChecking ? (
            <div className="py-10 text-center text-sm text-slate-600">
              Account verify kiya ja raha hai...
            </div>
          ) : !user ? (
            <div className="mx-auto max-w-md py-8 text-center">
              <h3 className="font-display text-xl font-bold text-[#093357]">
                Owner / Admin Login
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Photos aur details change karne ke liye apne authorized Google account se login
                karein.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleSignIn}
                className="mt-5 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#0f4c81] px-6 py-3 text-sm font-bold text-white hover:bg-[#093357] disabled:opacity-60"
              >
                <LogIn className="h-4 w-4" />
                <span>Sign in with Google</span>
              </button>
              {errorMsg && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
                  {errorMsg}
                </div>
              )}
            </div>
          ) : !isAdmin ? (
            <div className="mx-auto max-w-md py-8 text-center">
              <h3 className="font-display text-lg font-bold text-red-700">
                {authErrorMsg ? 'Login Check Poora Nahi Hua' : 'Admin Access Nahi Hai'}
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                {authErrorMsg ? (
                  authErrorMsg
                ) : (
                  <>
                    Aap{' '}
                    <strong>
                      {resolvedEmail ||
                        getResolvedUserEmail(user) ||
                        user.displayName ||
                        'is Google account'}
                    </strong>{' '}
                    se logged in hain, lekin is email ko admin permission nahi mili hai. Main Admin (
                    {BOOTSTRAP_ADMIN_EMAIL}) se is email ko allow karwayein.
                  </>
                )}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                {onRetryAuthCheck && (
                  <button
                    type="button"
                    onClick={onRetryAuthCheck}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0f4c81] px-5 py-2 text-sm font-bold text-white hover:bg-[#093357]"
                  >
                    <span>Dobara Check Karein</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Doosre Account Se Login Karein</span>
                </button>
              </div>
            </div>
          ) : (
            <div>
              {/* Signed-in Bar */}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
                <div>
                  <span className="text-slate-500">Logged in as: </span>
                  <span className="font-bold text-[#093357]">
                    {resolvedEmail || getResolvedUserEmail(user) || user.displayName || user.uid}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 font-bold text-slate-700 hover:text-red-700"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Logout</span>
                </button>
              </div>

              {/* Navigation Tabs */}
              <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 sm:grid-cols-4">
                <button
                  type="button"
                  onClick={() => {
                    clearAlerts();
                    setActiveTab('photos');
                  }}
                  className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                    activeTab === 'photos'
                      ? 'bg-white text-[#093357] shadow-sm'
                      : 'text-slate-600 hover:text-[#093357]'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  <span>Photos</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearAlerts();
                    setActiveTab('details');
                  }}
                  className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                    activeTab === 'details'
                      ? 'bg-white text-[#093357] shadow-sm'
                      : 'text-slate-600 hover:text-[#093357]'
                  }`}
                >
                  <Settings className="h-3.5 w-3.5" />
                  <span>Details &amp; Links</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearAlerts();
                    setActiveTab('reviews');
                  }}
                  className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                    activeTab === 'reviews'
                      ? 'bg-white text-[#093357] shadow-sm'
                      : 'text-slate-600 hover:text-[#093357]'
                  }`}
                >
                  <Star className="h-3.5 w-3.5" />
                  <span>Reviews ({reviews.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearAlerts();
                    setActiveTab('access');
                  }}
                  className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                    activeTab === 'access'
                      ? 'bg-white text-[#093357] shadow-sm'
                      : 'text-slate-600 hover:text-[#093357]'
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Customer Access</span>
                </button>
              </div>

              {statusMsg && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
                  <Check className="h-4 w-4 shrink-0" />
                  <span>{statusMsg}</span>
                </div>
              )}
              {errorMsg && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
                  {errorMsg}
                </div>
              )}

              {/* TAB 1: PHOTOS & GALLERY */}
              {activeTab === 'photos' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#093357]">
                      Logo aur Service Photos Badlein
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Phone gallery se koi bhi photo chunein — wo turant live website par dikhne
                      lagegi.
                    </p>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {coreSlots.map((slot) => {
                        const currentImg =
                          photosMap[slot.slotId]?.imageData || DEFAULT_PHOTOS[slot.slotId];
                        return (
                          <div
                            key={slot.slotId}
                            className="flex items-center gap-3 rounded-xl border border-slate-200 p-3"
                          >
                            <img
                              src={currentImg}
                              alt={slot.title}
                              referrerPolicy="no-referrer"
                              className="h-16 w-16 shrink-0 rounded-lg border border-slate-200 object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-xs font-bold text-[#093357]">
                                {slot.title}
                              </div>
                              <div className="mt-2 flex flex-wrap gap-2">
                                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#0f4c81] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#093357]">
                                  <Upload className="h-3 w-3" />
                                  <span>Upload Photo</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    disabled={busy}
                                    onChange={(e) =>
                                      handleSlotFileUpload(e, slot.slotId, slot.category, slot.title)
                                    }
                                    className="hidden"
                                  />
                                </label>
                                {photosMap[slot.slotId] && (
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => handleDeletePhoto(slot.slotId)}
                                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                  >
                                    Reset
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Add Extra Work Gallery Photos */}
                  <div className="border-t border-slate-200 pt-5">
                    <h3 className="font-display text-base font-bold text-[#093357]">
                      Nayi Work Gallery Photo Daalein (Asli Kaam Ki Photos)
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Customer apni marzi se jitni chaahe dukaan/soundbox ki photos website par
                      gallery mein add ya delete kar sakta hai.
                    </p>

                    <div className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          value={galleryTitle}
                          onChange={(e) => setGalleryTitle(e.target.value)}
                          placeholder="Photo Title (e.g. Sharma Kirana Setup)"
                          className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0f4c81]"
                        />
                        <input
                          type="text"
                          value={galleryCaption}
                          onChange={(e) => setGalleryCaption(e.target.value)}
                          placeholder="Chhota Note (e.g. Alambagh Market, Lucknow)"
                          className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0f4c81]"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-[#16a34a] px-4 py-2 text-xs font-bold text-white hover:bg-[#15803d]">
                          <Upload className="h-4 w-4" />
                          <span>Gallery Se Photo Upload Karein</span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={busy}
                            onChange={handleAddGalleryFile}
                            className="hidden"
                          />
                        </label>
                      </div>

                      <form onSubmit={handleAddGalleryUrl} className="flex gap-2">
                        <input
                          type="url"
                          value={galleryUrlInput}
                          onChange={(e) => setGalleryUrlInput(e.target.value)}
                          placeholder="Ya direct Image URL paste karein (https://...)"
                          className="min-h-[40px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0f4c81]"
                        />
                        <button
                          type="submit"
                          disabled={busy}
                          className="rounded-lg bg-[#0f4c81] px-4 py-2 text-xs font-bold text-white hover:bg-[#093357] disabled:opacity-60"
                        >
                          Add URL
                        </button>
                      </form>
                    </div>

                    {galleryPhotos.length > 0 && (
                      <div className="mt-4 grid gap-3 sm:grid-cols-3">
                        {galleryPhotos.map((item) => (
                          <div
                            key={item.slotId}
                            className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                          >
                            <img
                              src={item.imageData}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              className="h-28 w-full object-cover"
                            />
                            <div className="flex items-center justify-between gap-2 p-2.5">
                              <div className="min-w-0">
                                <div className="truncate text-xs font-bold text-[#093357]">
                                  {item.title}
                                </div>
                                {item.caption && (
                                  <div className="truncate text-[11px] text-slate-500">
                                    {item.caption}
                                  </div>
                                )}
                              </div>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleDeletePhoto(item.slotId)}
                                aria-label={`Delete ${item.title}`}
                                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: BUSINESS DETAILS & SOCIAL LINKS */}
              {activeTab === 'details' && (
                <form onSubmit={handleSaveConfig} className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Business Name
                      </label>
                      <input
                        type="text"
                        value={formConfig.bizName}
                        onChange={(e) => setFormConfig({ ...formConfig, bizName: e.target.value })}
                        className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Phone / WhatsApp (10 ya 12 digits)
                      </label>
                      <input
                        type="text"
                        value={formConfig.phone}
                        onChange={(e) => setFormConfig({ ...formConfig, phone: e.target.value })}
                        className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Tagline
                      </label>
                      <input
                        type="text"
                        value={formConfig.tagline}
                        onChange={(e) => setFormConfig({ ...formConfig, tagline: e.target.value })}
                        className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Active Customer Count
                      </label>
                      <input
                        type="text"
                        value={formConfig.activeCustomerCount}
                        onChange={(e) =>
                          setFormConfig({ ...formConfig, activeCustomerCount: e.target.value })
                        }
                        className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Service Area / Address
                      </label>
                      <input
                        type="text"
                        value={formConfig.address}
                        onChange={(e) => setFormConfig({ ...formConfig, address: e.target.value })}
                        className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Timing
                      </label>
                      <input
                        type="text"
                        value={formConfig.timing}
                        onChange={(e) => setFormConfig({ ...formConfig, timing: e.target.value })}
                        className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        required
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Google Maps Link
                      </label>
                      <input
                        type="url"
                        value={formConfig.mapUrl}
                        onChange={(e) => setFormConfig({ ...formConfig, mapUrl: e.target.value })}
                        className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Instagram Link
                      </label>
                      <input
                        type="text"
                        value={formConfig.instagramUrl}
                        onChange={(e) =>
                          setFormConfig({ ...formConfig, instagramUrl: e.target.value })
                        }
                        className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Facebook Link
                      </label>
                      <input
                        type="text"
                        value={formConfig.facebookUrl}
                        onChange={(e) =>
                          setFormConfig({ ...formConfig, facebookUrl: e.target.value })
                        }
                        className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={formConfig.emailAddress}
                        onChange={(e) =>
                          setFormConfig({ ...formConfig, emailAddress: e.target.value })
                        }
                        className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        YouTube Link
                      </label>
                      <input
                        type="text"
                        value={formConfig.youtubeUrl}
                        onChange={(e) =>
                          setFormConfig({ ...formConfig, youtubeUrl: e.target.value })
                        }
                        className="min-h-[42px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="mt-2 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0f4c81] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#093357] disabled:opacity-60"
                  >
                    Save Business Details
                  </button>
                </form>
              )}

              {/* TAB 3: REVIEWS MODERATION */}
              {activeTab === 'reviews' && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-500">
                    Customers dwara submit kiye gaye reviews yahan se delete kar sakte hain.
                  </p>
                  {reviews.filter((r) => !r.isDefault).length === 0 ? (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-center text-xs text-slate-500">
                      Abhi tak koi naya customer review database mein nahi aaya hai. (Default 3
                      sample reviews dikh rahe hain.)
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {reviews
                        .filter((r) => !r.isDefault)
                        .map((rev) => (
                          <div
                            key={rev.id}
                            className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 p-3.5"
                          >
                            <div>
                              <div className="text-sm font-bold text-[#093357]">
                                {rev.name} · {rev.rating}★
                              </div>
                              <div className="text-xs text-slate-500">{rev.shop}</div>
                              <p className="mt-1 text-xs text-slate-700">{rev.comment}</p>
                            </div>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleDeleteReview(rev.id)}
                              aria-label="Delete review"
                              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: CUSTOMER ADMIN ACCESS */}
              {activeTab === 'access' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#093357]">
                      Customer Ko Admin Access Dein
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Customer ki Gmail ID yahan add karein — uske baad wo apne phone par Google
                      login karke khud photos aur details change kar sakenge.
                    </p>
                  </div>

                  <form onSubmit={handleAddAdminEmail} className="flex flex-wrap gap-2">
                    <input
                      type="email"
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      placeholder="Customer ki Gmail (e.g. rafik@gmail.com)"
                      className="min-h-[42px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0f4c81]"
                      required
                    />
                    <button
                      type="submit"
                      disabled={busy}
                      className="min-h-[42px] rounded-lg bg-[#0f4c81] px-5 py-2 text-xs font-bold text-white hover:bg-[#093357] disabled:opacity-60"
                    >
                      Add Admin Email
                    </button>
                  </form>

                  <div className="space-y-2">
                    {BOOTSTRAP_ADMIN_EMAILS.map((ownerEmail) => (
                      <div
                        key={ownerEmail}
                        className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs"
                      >
                        <span className="font-bold text-[#093357]">{ownerEmail}</span>
                        <span className="font-semibold text-slate-500">Verified Owner</span>
                      </div>
                    ))}
                    {adminEmails
                      .filter(
                        (rec) =>
                          !(BOOTSTRAP_ADMIN_EMAILS as readonly string[]).includes(
                            rec.email.toLowerCase()
                          )
                      )
                      .map((rec) => (
                        <div
                          key={rec.email}
                          className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-2.5 text-xs"
                        >
                          <span className="font-semibold text-slate-800">{rec.email}</span>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleRemoveAdminEmail(rec.email)}
                            className="font-bold text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
