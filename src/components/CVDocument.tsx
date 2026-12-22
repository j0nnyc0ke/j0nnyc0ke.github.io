import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { CREATOR_PROFILE } from '../data/portfolioData';
import { EmbeddedUrlModal } from './EmbeddedUrlModal';
import {
  Briefcase,
  GraduationCap,
  Award,
  CheckCircle2,
  Printer,
  ExternalLink,
  Mail,
  Phone,
  MapPin,
  Sparkles,
  ArrowLeft,
  FileText,
  ShieldCheck,
  PlusCircle,
  Monitor,
  QrCode,
  Layers,
  ChevronRight,
  Download,
  Eye,
} from 'lucide-react';

interface CVDocumentProps {
  onBack: () => void;
  onSelectProject: (projectId: string) => void;
  onOpenAssetManager?: () => void;
  onLaunchAR?: () => void;
  roleFilter?: string;
}

export const CVDocument: React.FC<CVDocumentProps> = ({
  onBack,
  onSelectProject,
  onOpenAssetManager,
  onLaunchAR,
  roleFilter = 'all',
}) => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [embeddedPreview, setEmbeddedPreview] = useState<{ url: string; title: string } | null>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [qrGenerating, setQrGenerating] = useState<boolean>(true);

  useEffect(() => {
    QRCode.toDataURL('https://jonnycoke.com/', {
      errorCorrectionLevel: 'H',
      margin: 1,
      width: 400,
      color: {
        dark: '#070709',
        light: '#ffffff',
      },
    })
      .then(url => {
        setQrCodeDataUrl(url);
        setQrGenerating(false);
      })
      .catch(err => {
        console.warn('QR code generation note:', err);
        setQrGenerating(false);
      });
  }, []);

  const handleDownloadQR = () => {
    if (!qrCodeDataUrl) return;
    const a = document.createElement('a');
    a.href = qrCodeDataUrl;
    a.download = 'jonny_coke_portfolio_qr.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(CREATOR_PROFILE.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(CREATOR_PROFILE.phone);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-6 animate-in fade-in duration-300">
      {/* Action Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4 print:hidden">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-zinc-400 hover:text-[#ff4d00] transition group self-start cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to 3D Stage
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          {onLaunchAR && (
            <button
              type="button"
              onClick={onLaunchAR}
              className="px-4 py-2 rounded-full text-xs font-semibold bg-[#ff4d00] text-white hover:bg-[#ff621f] transition flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Launch Augmented Reality Mode
            </button>
          )}

          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2 rounded-full text-xs font-semibold bg-white text-[#0a0a0b] hover:bg-[#ff4d00] hover:text-white transition flex items-center gap-1.5 cursor-pointer"
            title="Print or Save as Clean PDF Document"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Main Printed / Digital CV Container */}
      <div className="bg-[#0c0c10] border border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden print:bg-white print:text-black print:border-none print:shadow-none print:p-0">
        {/* Subtle Accents */}
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-[#ff4d00]/10 rounded-full blur-3xl pointer-events-none print:hidden" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-white/[0.03] rounded-full blur-3xl pointer-events-none print:hidden" />

        {/* 1. Header with Monogram Logo & Contact Details */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 border-b border-white/10 print:border-neutral-300 pb-8 relative z-10">
          <div className="flex items-start gap-4">
            {/* Prominent Monogram Logo */}
            <div className="w-20 h-28 sm:w-24 sm:h-32 shrink-0 flex items-center justify-center">
              <img
                src="./image.png?v=3"
                alt="JC Logo"
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>

            <div>
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.16em] text-[#ff4d00] mb-2 print:text-neutral-700">
                <ShieldCheck className="w-3.5 h-3.5" />
                {CREATOR_PROFILE.title}
              </div>
              <h1 className="font-architectural-display text-3xl sm:text-4xl font-extrabold text-white print:text-black tracking-tight">
                {CREATOR_PROFILE.name}
              </h1>
              <p className="text-sm sm:text-base text-zinc-300 print:text-neutral-700 font-medium mt-1">
                25+ Years of Industry Leadership · Print, Digital, Motion &amp; Product UI/UX
              </p>
              <p className="text-xs sm:text-sm text-zinc-400 print:text-neutral-700 max-w-2xl mt-3 leading-relaxed">
                {CREATOR_PROFILE.bio}
              </p>
            </div>
          </div>

          {/* Contact Details Card */}
          <div className="flex flex-col gap-2.5 bg-[#08080b] print:bg-neutral-50 p-4 sm:p-5 rounded-2xl border border-white/10 print:border-neutral-300 text-xs w-full md:w-auto md:min-w-[260px] self-start">
            <div className="flex items-center gap-2 text-zinc-300 print:text-neutral-800">
              <MapPin className="w-4 h-4 text-[#ff4d00] print:text-neutral-600 shrink-0" />
              <span>{CREATOR_PROFILE.location}</span>
            </div>
            <button
              type="button"
              onClick={handleCopyPhone}
              className="flex items-center justify-between text-zinc-300 print:text-neutral-800 hover:text-[#ff4d00] text-left transition group cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#ff4d00] print:text-neutral-600 shrink-0" />
                <span>{CREATOR_PROFILE.phone}</span>
              </span>
              <span className="text-[10px] text-zinc-500 group-hover:text-[#ff4d00] font-mono print:hidden">
                {copiedPhone ? 'Copied!' : 'Copy'}
              </span>
            </button>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="flex items-center justify-between text-zinc-300 print:text-neutral-800 hover:text-[#ff4d00] text-left transition group cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#ff4d00] print:text-neutral-600 shrink-0" />
                <span>{CREATOR_PROFILE.email}</span>
              </span>
              <span className="text-[10px] text-zinc-500 group-hover:text-[#ff4d00] font-mono print:hidden">
                {copiedEmail ? 'Copied!' : 'Copy'}
              </span>
            </button>
            <a
              href={CREATOR_PROFILE.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-zinc-300 print:text-neutral-800 hover:text-[#ff4d00] transition"
            >
              <ExternalLink className="w-4 h-4 text-[#ff4d00] print:text-neutral-600 shrink-0" />
              <span>jonnycoke.com</span>
            </a>
            <a
              href={CREATOR_PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-zinc-300 print:text-neutral-800 hover:text-[#ff4d00] transition"
            >
              <ExternalLink className="w-4 h-4 text-[#ff4d00] print:text-neutral-600 shrink-0" />
              <span>linkedin.com/in/jonnycoke</span>
            </a>
            <a
              href="https://heartneuro.love"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-zinc-300 print:text-neutral-800 hover:text-[#ff4d00] transition"
            >
              <Sparkles className="w-4 h-4 text-[#ff4d00] print:text-neutral-600 shrink-0" />
              <span>heartneuro.love</span>
            </a>

            {/* Embedded Live Scannable QR Code Card */}
            <div className="mt-2 pt-3 border-t border-white/10 print:border-neutral-300 flex flex-col items-center gap-2 text-center bg-black/50 print:bg-white p-3 rounded-xl border border-white/10 print:border-neutral-200">
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#ff4d00] print:text-neutral-800 font-bold uppercase tracking-wider">
                <QrCode className="w-3.5 h-3.5" />
                <span>Live Portfolio &amp; AR QR Code</span>
              </div>
              {qrCodeDataUrl ? (
                <div className="relative group p-1.5 bg-white rounded-lg shadow-md border border-neutral-300">
                  <img
                    src={qrCodeDataUrl}
                    alt="Scannable QR Code for Jonny Coke Portfolio & AR CV"
                    className="w-24 h-24 object-contain"
                  />
                  {/* Subtle centered brand dot in QR */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-5 h-5 rounded-full bg-[#070709] border border-[#ff4d00] flex items-center justify-center p-0.5 shadow">
                      <img src="./image.png?v=3" alt="" className="w-full h-full object-contain" />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="w-24 h-24 bg-white/10 rounded-lg flex items-center justify-center text-[10px] font-mono text-zinc-400">
                  Generating QR...
                </div>
              )}
              <span className="text-[10px] text-zinc-400 print:text-neutral-600 max-w-[190px] leading-tight">
                Scan with any smartphone to open mobile AR CV &amp; portfolio
              </span>
              <div className="flex items-center gap-1.5 mt-1 print:hidden">
                <button
                  type="button"
                  onClick={handleDownloadQR}
                  className="px-3 py-1 rounded-full bg-white/[0.06] hover:bg-[#ff4d00] text-zinc-200 hover:text-white border border-white/10 text-[10px] font-mono flex items-center gap-1 transition cursor-pointer"
                  title="Download PNG for print or phone"
                >
                  <Download className="w-3 h-3" />
                  Save QR
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 1.5 Dedicated Quick-Action Banner: View CV & QR Code Direct Access */}
        <div className="my-6 p-4 sm:p-5 rounded-2xl bg-[#08080b] border border-white/10 print:hidden flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-white p-1 shrink-0 shadow-md">
              {qrCodeDataUrl ? (
                <img src={qrCodeDataUrl} alt="QR Code" className="w-full h-full object-contain" />
              ) : (
                <QrCode className="w-full h-full text-black" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-mono font-bold text-[#ff4d00] uppercase tracking-[0.14em]">
                  Verified Executive CV &amp; AR QR Target
                </span>
                <span className="text-[10px] font-mono text-zinc-400">
                  · Print &amp; Spatial Ready
                </span>
              </div>
              <p className="text-xs text-zinc-300 mt-1">
                Official CV document updated with complete 25+ year leadership timeline, recent freelance consultancy, and AR publishing milestones.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 w-full sm:w-auto">
            <a
              href={CREATOR_PROFILE.designedCvUrl}
              download="Jonny_Coke_Curriculum_Vitae.pdf"
              className="flex-1 sm:flex-none px-4 py-2 rounded-full bg-[#ff4d00] hover:bg-[#ff621f] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5" />
              4-Page CV PDF
            </a>
            <a
              href={CREATOR_PROFILE.plainTextCvUrl}
              download="Jonathan_Coke_Plain_Text_CV.pdf"
              className="flex-1 sm:flex-none px-4 py-2 rounded-full bg-white/[0.04] hover:bg-white/[0.1] text-white text-xs font-semibold border border-white/15 flex items-center justify-center gap-1.5 transition"
            >
              <FileText className="w-3.5 h-3.5 text-[#ff4d00]" />
              Plain-Text / ATS CV
            </a>
            <a
              href="./portfolio/Jonny_Coke_Portfolio_2026.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-none px-4 py-2 rounded-full bg-white/[0.04] hover:bg-white/[0.1] text-white text-xs font-semibold border border-white/15 flex items-center justify-center gap-1.5 transition"
            >
              <Eye className="w-3.5 h-3.5 text-[#ff4d00]" />
              Portfolio PDF
            </a>
            <button
              type="button"
              onClick={handleDownloadQR}
              className="flex-1 sm:flex-none px-4 py-2 rounded-full bg-white hover:bg-[#ff4d00] text-[#0a0a0b] hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              QR Code
            </button>
          </div>
        </div>

        {/* 2. Key Accreditations & Honors */}
        <div className="py-8 border-b border-white/10 print:border-neutral-300 relative z-10">
          <h2 className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#ff4d00] print:text-neutral-700 mb-4 flex items-center gap-2">
            <Award className="w-4 h-4" />
            Distinguished Career Milestones &amp; Honors
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {CREATOR_PROFILE.awards.map(award => (
              <div
                key={award}
                className="p-4 rounded-2xl bg-[#08080b] print:bg-white border border-white/10 print:border-neutral-300 flex items-start gap-2.5 text-xs text-zinc-200 print:text-neutral-800"
              >
                <CheckCircle2 className="w-4 h-4 text-[#ff4d00] print:text-neutral-700 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{award}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Core Competencies Matrix */}
        <div className="py-8 border-b border-white/10 print:border-neutral-300 relative z-10">
          <h2 className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#ff4d00] print:text-neutral-700 mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Core Technical &amp; Creative Competencies
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CREATOR_PROFILE.skills.map(group => (
              <div
                key={group.category}
                className="p-4 rounded-2xl bg-[#08080b] print:bg-white border border-white/10 print:border-neutral-300"
              >
                <h3 className="font-architectural-display text-xs font-bold text-white print:text-neutral-900 uppercase tracking-wider mb-3">
                  {group.category}
                </h3>
                <ul className="text-xs text-zinc-300 print:text-neutral-800 space-y-1.5">
                  {group.items.map(item => (
                    <li key={item} className="flex items-start gap-1.5">
                      <span className="text-[#ff4d00] print:text-neutral-400 shrink-0">·</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Complete Professional Experience Timeline */}
        <div className="py-8 border-b border-white/10 print:border-neutral-300 relative z-10">
          <div className="flex items-center justify-between gap-4 mb-6">
            <h2 className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#ff4d00] print:text-neutral-700 flex items-center gap-2">
              <Briefcase className="w-4 h-4" />
              Comprehensive Professional Experience Timeline
            </h2>
          </div>

          <div className="space-y-8">
            {/* Role 0 - Heart Neuro */}
            <div className="relative pl-6 border-l border-white/15 print:border-neutral-400 pb-2">
              <div className="absolute -left-[6px] top-1 w-3 h-3 rounded-full bg-[#ff4d00] ring-4 ring-[#0c0c10] print:ring-white" />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                <div>
                  <span className="font-architectural-display text-sm sm:text-base font-bold text-white print:text-black">
                    Founder &amp; Lead Product Designer
                  </span>
                  <span className="text-xs text-[#ff4d00] print:text-neutral-700 font-semibold sm:ml-2 block sm:inline">
                    Heart Neuro (heartneuro.love) – London &amp; Remote
                  </span>
                </div>
                <span className="text-xs font-mono text-zinc-400 print:text-neutral-600 tabular-nums">
                  Jun 2026 – Present
                </span>
              </div>
              <p className="text-xs text-zinc-300 print:text-neutral-800 leading-relaxed">
                Conducted neurodivergent user research and usability testing to replace high-fatigue swipe mechanics with calm, predictable dating workflows. Built a scalable Figma design system, wireframes, and interactive prototypes meeting WCAG 2.1 AA contrast, typography, and reduced-motion standards. Designed an 8-factor compatibility model alongside 60-minute date timers and low-pressure meetup formats.
              </p>
            </div>

            {/* Role 1 */}
            <div className="relative pl-6 border-l border-white/15 print:border-neutral-400 pb-2">
              <div className="absolute -left-[6px] top-1 w-3 h-3 rounded-full bg-[#ff4d00] ring-4 ring-[#0c0c10] print:ring-white" />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                <div>
                  <span className="font-architectural-display text-sm sm:text-base font-bold text-white print:text-black">
                    Freelance Senior Graphic &amp; Digital Designer
                  </span>
                  <span className="text-xs text-[#ff4d00] print:text-neutral-700 font-semibold sm:ml-2 block sm:inline">
                    Commercial Clients &amp; Charities – London &amp; Remote
                  </span>
                </div>
                <span className="text-xs font-mono text-zinc-400 print:text-neutral-600 tabular-nums">
                  Mar 2024 – May 2026
                </span>
              </div>
              <p className="text-xs text-zinc-300 print:text-neutral-800 leading-relaxed">
                Created brand identity systems, design guidelines, wireframes, and prototypes for commercial and charity websites aligned to WCAG 2.1 AA standards. Managed senior stakeholders from brief through sign-off across print, web, and social channels. Lifted client campaign engagement by up to 45% and grew social channels by up to 32% using motion graphics and targeted multi-channel assets.
              </p>
            </div>

            {/* Role 2 */}
            <div className="relative pl-6 border-l border-white/15 print:border-neutral-400 pb-2">
              <div className="absolute -left-[6px] top-1 w-3 h-3 rounded-full bg-[#ff4d00] ring-4 ring-[#0c0c10] print:ring-white" />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                <div>
                  <span className="font-architectural-display text-sm sm:text-base font-bold text-white print:text-black">
                    Digital Content Assistant
                  </span>
                  <span className="text-xs text-[#ff4d00] print:text-neutral-700 font-semibold sm:ml-2 block sm:inline">
                    Commonwealth Secretariat – London
                  </span>
                </div>
                <span className="text-xs font-mono text-zinc-400 print:text-neutral-600 tabular-nums">
                  Jul 2023 – Mar 2024
                </span>
              </div>
              <p className="text-xs text-zinc-300 print:text-neutral-800 leading-relaxed mb-3">
                Assisted staff in coordinating international assemblies attended by members of the Royal Family and distinguished High Commissioners.
                Collaborated on the global &quot;Commonwealth Says NO MORE&quot; campaign tackling domestic and sexual violence.
                Compiled responsive HTML editions of the Commonwealth Blue Charter newsletters achieving 45% email open rates.
                Produced videos with accessible captions, social media content, analytics, and digital graphics.
              </p>
              <div className="flex flex-wrap gap-2 text-[11px] print:hidden">
                <button
                  type="button"
                  onClick={() => onSelectProject('commonwealth')}
                  className="px-3.5 py-1.5 rounded-full bg-[#ff4d00]/15 text-[#ff8c42] hover:bg-[#ff4d00] hover:text-white border border-[#ff4d00]/40 transition flex items-center gap-1.5 font-semibold cursor-pointer"
                >
                  <Briefcase className="w-3 h-3" />
                  View Commonwealth Case Study
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEmbeddedPreview({
                      url: 'https://thecommonwealth.org/our-work/commonwealth-says-no-more',
                      title: 'The Commonwealth — Commonwealth Says NO MORE Campaign',
                    })
                  }
                  className="px-3.5 py-1.5 rounded-full bg-[#08080b] hover:bg-white/[0.08] text-zinc-300 hover:text-white border border-white/10 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Monitor className="w-3 h-3 text-[#ff4d00]" />
                  Embedded Commonwealth Campaign
                </button>
              </div>
            </div>

            {/* Role 3 */}
            <div className="relative pl-6 border-l border-white/15 print:border-neutral-400 pb-2">
              <div className="absolute -left-[6px] top-1 w-3 h-3 rounded-full bg-[#ff4d00] ring-4 ring-[#0c0c10] print:ring-white" />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                <div>
                  <span className="font-architectural-display text-sm sm:text-base font-bold text-white print:text-black">
                    Digital Content Executive
                  </span>
                  <span className="text-xs text-[#ff4d00] print:text-neutral-700 font-semibold sm:ml-2 block sm:inline">
                    Dragonfly Venture / WIP (DeWalt &amp; Stanley Workwear) – St Albans
                  </span>
                </div>
                <span className="text-xs font-mono text-zinc-400 print:text-neutral-600 tabular-nums">
                  Aug 2022 – Oct 2022
                </span>
              </div>
              <p className="text-xs text-zinc-300 print:text-neutral-800 leading-relaxed mb-3">
                Managed creative assets for digital marketing of licensed global power brands (DeWalt &amp; Stanley Workwear).
                Created Point of Sale (POS) retail store displays, HTML emails, branded packaging labels, and collaborated directly with 3D designers and stakeholders to produce promotional videos and animations.
              </p>
            </div>

            {/* Role 4 */}
            <div className="relative pl-6 border-l border-white/15 print:border-neutral-400 pb-2">
              <div className="absolute -left-[6px] top-1 w-3 h-3 rounded-full bg-[#ff4d00] ring-4 ring-[#0c0c10] print:ring-white" />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                <div>
                  <span className="font-architectural-display text-sm sm:text-base font-bold text-white print:text-black">
                    Freelance Graphic Designer
                  </span>
                  <span className="text-xs text-[#ff4d00] print:text-neutral-700 font-semibold sm:ml-2 block sm:inline">
                    Daltec Ltd – Watford
                  </span>
                </div>
                <span className="text-xs font-mono text-zinc-400 print:text-neutral-600 tabular-nums">
                  Apr 2022 – May 2022
                </span>
              </div>
              <p className="text-xs text-zinc-300 print:text-neutral-800 leading-relaxed">
                Branded packaging labels, social media campaigns, promotional motion graphics, and structured HTML emails for vehicle electronics distributor.
              </p>
            </div>

            {/* Role 5 */}
            <div className="relative pl-6 border-l border-white/15 print:border-neutral-400 pb-2">
              <div className="absolute -left-[6px] top-1 w-3 h-3 rounded-full bg-[#ff4d00] ring-4 ring-[#0c0c10] print:ring-white" />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                <div>
                  <span className="font-architectural-display text-sm sm:text-base font-bold text-white print:text-black">
                    Lead Designer (Freelance)
                  </span>
                  <span className="text-xs text-[#ff4d00] print:text-neutral-700 font-semibold sm:ml-2 block sm:inline">
                    Transport for London (TfL) – London
                  </span>
                </div>
                <span className="text-xs font-mono text-zinc-400 print:text-neutral-600 tabular-nums">
                  Jan 2022 – Mar 2022
                </span>
              </div>
              <p className="text-xs text-zinc-300 print:text-neutral-800 leading-relaxed mb-3">
                Hired as lead designer for the whole Issue 25 of On Route, TfL&apos;s magazine serving London&apos;s Taxi and Private Hire trade.
                Working closely with the Art Director and Editor, I owned the overall design of individual pages and spreads and compiled the complete magazine with WCAG-accessible PDF tagging (spotlighting typography, vectors, and image manipulation).
                Additionally designed TfL&apos;s official travel editorial spreads for Metro commuter newspaper.
              </p>
              <div className="flex flex-wrap gap-2 text-[11px] print:hidden">
                <button
                  type="button"
                  onClick={() =>
                    setEmbeddedPreview({
                      url: 'https://tfl.gov.uk/api/document/onrouteissue25.file?id=39f28cae-b1e2-48bd-9580-0eb6e77e83cd&type=document',
                      title: 'Transport for London — On Route Magazine (Issue 25)',
                    })
                  }
                  className="px-3.5 py-1.5 rounded-full bg-[#ff4d00]/15 text-[#ff8c42] hover:bg-[#ff4d00] hover:text-white border border-[#ff4d00]/40 transition flex items-center gap-1.5 font-semibold cursor-pointer"
                >
                  <FileText className="w-3 h-3" />
                  View Embedded TfL On Route Issue 25
                </button>
              </div>
            </div>

            {/* Role 6 */}
            <div className="relative pl-6 border-l border-white/15 print:border-neutral-400 pb-2">
              <div className="absolute -left-[6px] top-1 w-3 h-3 rounded-full bg-[#ff4d00] ring-4 ring-[#0c0c10] print:ring-white" />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                <div>
                  <span className="font-architectural-display text-sm sm:text-base font-bold text-white print:text-black">
                    Communications Graphic Designer (Freelance)
                  </span>
                  <span className="text-xs text-[#ff4d00] print:text-neutral-700 font-semibold sm:ml-2 block sm:inline">
                    Brent Council – London
                  </span>
                </div>
                <span className="text-xs font-mono text-zinc-400 print:text-neutral-600 tabular-nums">
                  Jan 2020 – Mar 2020
                </span>
              </div>
              <p className="text-xs text-zinc-300 print:text-neutral-800 leading-relaxed mb-3">
                Designed public health campaign literature (&quot;Shisha: The facts&quot;), Brent Magazine editorial spreads, library service collateral, Mayor of Brent ceremonial presentations, pull-up banners, and civic infographics.
              </p>
              <div className="flex flex-wrap gap-2 text-[11px] print:hidden">
                <button
                  type="button"
                  onClick={() =>
                    setEmbeddedPreview({
                      url: './assets/aistudio/7904_Shisha_Leaflet_A5_v12_0497d3ed.pdf',
                      title: 'Brent Council "Shisha: The Facts" Public Health A5 Leaflet',
                    })
                  }
                  className="px-3.5 py-1.5 rounded-full bg-[#08080b] hover:bg-white/[0.08] text-zinc-300 hover:text-white border border-white/10 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-3 h-3 text-[#ff4d00]" />
                  Verified A5 Campaign Leaflet (PDF)
                </button>
              </div>
            </div>

            {/* Role 7 */}
            <div className="relative pl-6 border-l border-white/15 print:border-neutral-400 pb-2">
              <div className="absolute -left-[6px] top-1 w-3 h-3 rounded-full bg-[#ff4d00] ring-4 ring-[#0c0c10] print:ring-white" />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                <div>
                  <span className="font-architectural-display text-sm sm:text-base font-bold text-white print:text-black">
                    Marketing Graphic Designer
                  </span>
                  <span className="text-xs text-[#ff4d00] print:text-neutral-700 font-semibold sm:ml-2 block sm:inline">
                    Motorsport Network – Richmond upon Thames
                  </span>
                </div>
                <span className="text-xs font-mono text-zinc-400 print:text-neutral-600 tabular-nums">
                  May 2019 – Nov 2019
                </span>
              </div>
              <p className="text-xs text-zinc-300 print:text-neutral-800 leading-relaxed">
                Created digital adverts (MPUs, banners, social assets), motion graphics, and print subscription campaigns across international motorsport titles. Ran A/B creative and usability testing on adverts and landing pages to improve click-through rates (CTR) and paid subscriptions.
              </p>
            </div>

            {/* Role 8 - Century One AR Pioneer */}
            <div className="relative pl-6 border-l border-white/15 print:border-neutral-400 pb-2">
              <div className="absolute -left-[6px] top-1 w-3 h-3 rounded-full bg-[#ff4d00] ring-4 ring-[#0c0c10] print:ring-white" />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                <div>
                  <span className="font-architectural-display text-sm sm:text-base font-bold text-white print:text-black">
                    Production / Editorial Graphic Designer
                  </span>
                  <span className="text-xs text-[#ff4d00] print:text-neutral-700 font-semibold sm:ml-2 block sm:inline">
                    Century One Publishing – St Albans
                  </span>
                </div>
                <span className="text-xs font-mono text-zinc-400 print:text-neutral-600 tabular-nums">
                  May 2015 – May 2019 (4 Years)
                </span>
              </div>
              <p className="text-xs text-zinc-300 print:text-neutral-800 leading-relaxed mb-3">
                Led publication design and production across trade union and membership organisations. In 2018/19, created the sector&apos;s first-ever Augmented Reality (AR) version of a trade union publication. Finalist for PPA Awards (Cover of the Year &amp; Membership Magazine of the Year). Grew social media channels to 15,000+ followers. Sole production designer on Geoscientist magazine (Geological Society of London) across 28+ monthly issues.
              </p>
              <div className="flex flex-wrap gap-2 text-[11px] print:hidden">
                <button
                  type="button"
                  onClick={() => onSelectProject('geoscientist')}
                  className="px-3.5 py-1.5 rounded-full bg-[#08080b] hover:bg-[#ff4d00] text-zinc-200 hover:text-white border border-white/10 hover:border-[#ff4d00] transition flex items-center gap-1.5 font-semibold cursor-pointer"
                >
                  <FileText className="w-3 h-3 text-[#ff4d00]" />
                  Geoscientist (29 Issues Archive)
                </button>
                <button
                  type="button"
                  onClick={() => onSelectProject('scope-ipem')}
                  className="px-3.5 py-1.5 rounded-full bg-[#08080b] hover:bg-[#ff4d00] text-zinc-200 hover:text-white border border-white/10 hover:border-[#ff4d00] transition flex items-center gap-1.5 font-semibold cursor-pointer"
                >
                  <Award className="w-3 h-3 text-[#ff4d00]" />
                  Scope (PPA Finalist · 7 Artwork Pieces)
                </button>
                <button
                  type="button"
                  onClick={() => onSelectProject('taxi-ltda')}
                  className="px-3.5 py-1.5 rounded-full bg-[#08080b] hover:bg-[#ff4d00] text-zinc-200 hover:text-white border border-white/10 hover:border-[#ff4d00] transition flex items-center gap-1.5 font-semibold cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-[#ff4d00]" />
                  TAXI Magazine (LTDA · 3 Artwork Pieces)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEmbeddedPreview({
                      url: './portfolio/pages/page_02.png',
                      title: 'Dietetics Today AR Project Cover Archive',
                    })
                  }
                  className="px-3.5 py-1.5 rounded-full bg-[#08080b] hover:bg-white/[0.08] text-zinc-300 hover:text-white border border-white/10 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Monitor className="w-3 h-3 text-[#ff4d00]" />
                  Dietetics Today AR Cover
                </button>
                <a
                  href="https://www.youtube.com/shorts/FWwvsqd4Gcg"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 rounded-full bg-[#ff4d00]/15 hover:bg-[#ff4d00] text-[#ff8c42] hover:text-white border border-[#ff4d00]/40 transition flex items-center gap-1.5 font-semibold"
                >
                  <ExternalLink className="w-3 h-3" />
                  YouTube AR Video Demo
                </a>
              </div>
            </div>

            {/* Role 9 */}
            <div className="relative pl-6 border-l border-white/15 print:border-neutral-400 pb-2">
              <div className="absolute -left-[6px] top-1 w-3 h-3 rounded-full bg-[#ff4d00] ring-4 ring-[#0c0c10] print:ring-white" />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                <div>
                  <span className="font-architectural-display text-sm sm:text-base font-bold text-white print:text-black">
                    Web &amp; Graphic Designer
                  </span>
                  <span className="text-xs text-[#ff4d00] print:text-neutral-700 font-semibold sm:ml-2 block sm:inline">
                    JT Holiday Group (Jetline) – London
                  </span>
                </div>
                <span className="text-xs font-mono text-zinc-400 print:text-neutral-600 tabular-nums">
                  Nov 2014 – May 2015
                </span>
              </div>
              <p className="text-xs text-zinc-300 print:text-neutral-800 leading-relaxed mb-3">
                Wireframed and reskinned corporate travel websites, built responsive HTML emails, and designed national press adverts and luxury brochures.
              </p>
            </div>

            {/* Earlier Career & Select Projects */}
            <div className="pt-4 border-t border-white/10 print:border-neutral-300">
              <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#ff4d00] print:text-neutral-700 mb-3">
                Earlier Career &amp; Select Projects (1998 – 2013)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1.5 text-xs text-zinc-300 print:text-neutral-800">
                <div><strong>Save the Children</strong> (2013) · Event Data Collection Leaflet Project</div>
                <div><strong>Lastminute.com</strong> (2010) · Freelance Marketing Executive</div>
                <div><strong>F1 (UK) Ltd.</strong> (2009 – 2010) · Graphic Designer</div>
                <div><strong>GS Partners</strong> (2008 – 2009) · Graphic Designer</div>
                <div><strong>Kellmat Printers Ltd</strong> (2005) · Graphic Designer</div>
                <div><strong>Authentic Real Music</strong> (2001 – 2007) · Graphic Designer</div>
                <div><strong>Eurographic, Wembley</strong> (1999 – 2001) · Graphic Designer</div>
                <div><strong>Conrad Advertising</strong> (1998) · Graphic Designer</div>
              </div>
            </div>
          </div>
        </div>

        {/* 5. Formal Education & Qualifications */}
        <div className="py-8 relative z-10">
          <h2 className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#ff4d00] print:text-neutral-700 mb-4 flex items-center gap-2">
            <GraduationCap className="w-4 h-4" />
            Education &amp; Formal Design Credentials
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {CREATOR_PROFILE.education.map(edu => (
              <div
                key={edu.degree}
                className="p-4 rounded-2xl bg-[#08080b] print:bg-white border border-white/10 print:border-neutral-300"
              >
                <div className="font-architectural-display text-sm font-bold text-white print:text-black mb-1">
                  {edu.degree}
                </div>
                <div className="text-xs text-[#ff4d00] print:text-neutral-700 font-semibold">
                  {edu.institution}
                </div>
                <div className="text-[11px] font-mono text-zinc-400 print:text-neutral-600 mt-2">
                  {edu.period}
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-zinc-500 print:text-neutral-600 mt-6 italic">
            * References and verified academic portfolios available upon request.
          </p>
        </div>
      </div>

      {/* Embedded In-App Preview Modal */}
      {embeddedPreview && (
        <EmbeddedUrlModal
          url={embeddedPreview.url}
          title={embeddedPreview.title}
          onClose={() => setEmbeddedPreview(null)}
        />
      )}
    </div>
  );
};
