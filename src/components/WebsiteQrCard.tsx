import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { QrCode, Download, Copy, Check, Share2 } from 'lucide-react';

interface WebsiteQrCardProps {
  bizName: string;
  phoneDisplay: string;
  siteUrl?: string;
}

const DEFAULT_LIVE_URL = 'https://www.rafiksoundboxservices.co.in';

export const WebsiteQrCard: React.FC<WebsiteQrCardProps> = ({
  bizName,
  phoneDisplay,
  siteUrl = DEFAULT_LIVE_URL,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(siteUrl, {
      width: 360,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#093357',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [siteUrl]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(siteUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadPoster = async () => {
    try {
      const qrHighRes = await QRCode.toDataURL(siteUrl, {
        width: 560,
        margin: 2,
        errorCorrectionLevel: 'H',
        color: {
          dark: '#093357',
          light: '#ffffff',
        },
      });

      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 760;
        canvas.height = 960;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Top Navy Header Band
        ctx.fillStyle = '#093357';
        ctx.fillRect(0, 0, canvas.width, 190);

        // Business Name
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.font = 'bold 38px sans-serif';
        ctx.fillText(bizName.slice(0, 34), canvas.width / 2, 86);

        ctx.fillStyle = '#bae6fd';
        ctx.font = '600 22px sans-serif';
        ctx.fillText('Payment Soundbox & QR Code Services · Lucknow', canvas.width / 2, 134);

        // Outer Frame around QR
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 3;
        ctx.strokeRect(110, 230, 540, 540);

        // Draw QR Code
        ctx.drawImage(img, 130, 250, 500, 500);

        // Footer CTA
        ctx.fillStyle = '#093357';
        ctx.font = 'bold 28px sans-serif';
        ctx.fillText('Scan Karein & Website Kholein', canvas.width / 2, 830);

        ctx.fillStyle = '#16a34a';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText(`Call / WhatsApp: ${phoneDisplay}`, canvas.width / 2, 875);

        ctx.fillStyle = '#64748b';
        ctx.font = '500 18px sans-serif';
        ctx.fillText(siteUrl.replace('https://', ''), canvas.width / 2, 918);

        const link = document.createElement('a');
        link.download = 'rafik-soundbox-website-qr.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
      };
      img.src = qrHighRes;
    } catch {
      // Ignore canvas failures
    }
  };

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `${bizName} - Soundbox aur Merchant QR Code lagwane ke liye hamari website dekhein: ${siteUrl}`
  )}`;

  return (
    <div className="mt-6 flex flex-col items-center justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row">
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
        <div className="shrink-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`${bizName} Website QR Code`}
              className="h-36 w-36 rounded-lg object-contain sm:h-40 sm:w-40"
            />
          ) : (
            <div className="flex h-36 w-36 items-center justify-center rounded-lg bg-slate-50 text-slate-400 sm:h-40 sm:w-40">
              <QrCode className="h-12 w-12" />
            </div>
          )}
        </div>

        <div className="text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0f4c81]">
            <QrCode className="h-4 w-4" />
            <span>Scan &amp; Open Website</span>
          </div>
          <h3 className="mt-1 font-display text-lg font-extrabold text-[#093357]">
            QR Code Scan Karke Website Kholein
          </h3>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-600">
            Apni dukaan ya visiting card par lagane ke liye is QR code ka poster download karein —
            koi bhi customer camera se scan karke seedha website khol sakta hai.
          </p>
          <div className="mt-2 text-xs font-semibold text-slate-500">
            {siteUrl.replace('https://', '')}
          </div>
        </div>
      </div>

      <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:min-w-[220px]">
        <button
          type="button"
          onClick={handleDownloadPoster}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0f4c81] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#093357]"
        >
          <Download className="h-4 w-4" />
          <span>QR Poster Download Karein</span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#16a34a]" />
                <span className="text-[#16a34a]">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Link</span>
              </>
            )}
          </button>

          <a
            href={whatsappShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-[#15803d] transition-colors hover:bg-emerald-100"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Share</span>
          </a>
        </div>
      </div>
    </div>
  );
};
