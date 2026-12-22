import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Mail,
  MapPin,
  Phone,
  Play,
  QrCode,
  Snowflake,
  Sparkles,
  X,
} from 'lucide-react';
import { CREATOR_PROFILE, LEAD_MOCKUP_IMAGES } from '../data/portfolioData';
import { soundEngine } from '../game/audio';
import { GenerativeWireframeSculpture } from './GenerativeWireframeSculpture';

interface LuxuryWhiteCVPortfolioProps {
  onRegisterClick: () => void;
  onPortalEnter?: () => void;
  onSkipToPortfolio?: (projectId?: string) => void;
  reducedMotion?: boolean;
  activeSeasonId?: 'winter' | 'new_year' | 'none';
  seasonLabel?: string;
  seasonWindowLabel?: string;
  seasonalEnabled?: boolean;
  onToggleSeasonal?: () => void;
}

interface GalleryMediaSlide {
  label: string;
  imageUrl?: string;
  videoUrl?: string;
  embedUrl?: string;
}

interface FeaturedCaseStudy {
  id: string;
  portfolioProjectId: string;
  isLeadFocus?: boolean;
  indexNum: string;
  fibonacciSpan: 'lead' | 'tall' | 'wide' | 'standard';
  discipline: string;
  filterGroup: 'product_ar' | 'global_civic' | 'editorial_ppa' | 'brand_motion';
  title: string;
  organisation: string;
  timeframe: string;
  role: string;
  awardNote?: string;
  summary: string;
  uxChallenge?: string;
  uxProcess?: string;
  uxOutcome?: string;
  imageUrl?: string;
  specimenPlate?: {
    masthead: string;
    subhead: string;
    specLine: string;
    accentHex: string;
  };
  previewVideoUrl?: string;
  previewEmbedUrl?: string;
  videoUrl?: string;
  externalUrl?: string;
  secondaryExternalUrl?: { label: string; url: string };
  gallerySlides: GalleryMediaSlide[];
  metrics: { value: string; label: string }[];
  tagsLine: string;
  highlights: string[];
}

interface ExperienceRole {
  id: string;
  title: string;
  organisation: string;
  period: string;
  location: string;
  group: 'leadership' | 'global_civic' | 'editorial_brand';
  bullets: string[];
}

const FEATURED_CASE_STUDIES: FeaturedCaseStudy[] = [
  {
    id: 'heart-neuro',
    portfolioProjectId: 'heartneuro',
    isLeadFocus: true,
    indexNum: '01',
    fibonacciSpan: 'lead',
    discipline: 'Lead Product UI/UX · Sensory AI',
    filterGroup: 'product_ar',
    title: 'HeartNeuro — Sensory-First AI Dating UX',
    organisation: 'HeartNeuro (HeartNeuro.love)',
    timeframe: 'Jun 2026 – Present',
    role: 'Sole Creator · Lead Product Designer & Developer',
    awardNote: 'WCAG 2.2 AAA · 8-Vector AI',
    summary:
      'Designed an inclusive sensory-conscious dating product pairing neurodivergent singles across eight compatibility dimensions—eliminating swipe-burnout through calm contrast systems, sensory tolerance sliders, and verified quiet venues.',
    uxChallenge:
      'Mainstream dating apps induce sensory overload, social masking pressure, and Rejection Sensitive Dysphoria.',
    uxProcess:
      'Replaced rapid-fire swipe mechanics with an 8-vector sensory slider matrix, WCAG AAA calm-contrast UI cards, and explicit energy badges.',
    uxOutcome:
      'Full end-to-end responsive architecture anchored around psychological comfort, 60-minute date boundaries, and quiet venue discovery.',
    imageUrl: LEAD_MOCKUP_IMAGES.heartneuro,
    externalUrl: 'https://heartneuro.love',
    gallerySlides: [
      { label: 'Lead UX Case Study Mockup', imageUrl: LEAD_MOCKUP_IMAGES.heartneuro },
      { label: 'Mobile Discover Card', imageUrl: './assets/heartneuro/screenshot-discover.jpg' },
      { label: 'Responsive Web Landing Experience', imageUrl: './assets/heartneuro/screenshot-wide.jpg' },
      { label: 'Neural Heart Brand Key Visual', imageUrl: './assets/heartneuro/og-image.jpg' },
    ],
    metrics: [
      { value: '8-Vector', label: 'Sensory AI Model' },
      { value: 'WCAG AAA', label: 'Visual Compliance' },
      { value: '60-Min', label: 'Boundary Pacing' },
    ],
    tagsLine: 'Lead Product UX · Sensory Threshold UI · WCAG AAA',
    highlights: [
      'Matches Autistic, ADHD, AuDHD, and neurodivergent singles by real sound, light, and crowd thresholds.',
      'Replaces dopamine swipe loops with code-enforced 60-minute boundaries and calm asynchronous messaging.',
      'Ships live GPS date safety beacons and sensory-certified quiet coffee shop venue indices.',
    ],
  },
  {
    id: 'dietetics-ar',
    portfolioProjectId: 'dietetics-today',
    isLeadFocus: true,
    indexNum: '02',
    fibonacciSpan: 'tall',
    discipline: 'Augmented Reality & BDA One Blue Dot',
    filterGroup: 'product_ar',
    title: 'Dietetics Today — Sector-First AR & BDA One Blue Dot',
    organisation: 'British Dietetic Association (BDA) · Century One',
    timeframe: '2018 – 2019',
    role: 'Lead Editorial UX Designer & AR Pioneer',
    awardNote: '1st in UK Membership & Trade Union Sector',
    summary:
      'Directed the UK membership & trade union sector’s first-ever Augmented Reality magazine and visual storytelling for the British Dietetic Association—connecting print sustainability diagrams like BDA One Blue Dot to interactive digital overlays.',
    uxChallenge:
      'Bridge tactile print journalism and dense sustainable diet research ("One Blue Dot") into intuitive interactive mobile layers.',
    uxProcess:
      'Engineered scannable Blippar optical triggers inside modular editorial typography grids to launch tablet & phone AR overlays cleanly.',
    uxOutcome:
      'Delivered an industry-first AR membership edition for UK dietitians while structuring enduring One Blue Dot sustainability visuals.',
    imageUrl: LEAD_MOCKUP_IMAGES.dieteticsToday,
    externalUrl: 'https://www.bda.uk.com/resource-report/one-blue-dot.html',
    secondaryExternalUrl: {
      label: 'Watch AR Short (YouTube)',
      url: 'https://www.youtube.com/shorts/FWwvsqd4Gcg',
    },
    gallerySlides: [
      { label: 'One Blue Dot & AR Studio Mockup', imageUrl: LEAD_MOCKUP_IMAGES.dieteticsToday },
      {
        label: 'AR Live Demonstration (YouTube)',
        embedUrl:
          'https://www.youtube.com/embed/FWwvsqd4Gcg?autoplay=1&loop=1&playlist=FWwvsqd4Gcg&playsinline=1&rel=0',
      },
      { label: 'BDA One Blue Dot Toolkit', imageUrl: './assets/bda/bda_one_blue_dot_web.png' },
      { label: 'One Blue Dot Earth Cover', imageUrl: './videos/dtcover1-ar-thumb.png' },
      { label: 'Blippar AR Print & Spread', imageUrl: './portfolio/pages/page_02.png' },
    ],
    metrics: [
      { value: '1st in Sector', label: 'UK AR Magazine' },
      { value: 'One Blue Dot', label: 'BDA Sustainability' },
      { value: '15,000+', label: 'Audience Built' },
    ],
    tagsLine: 'Augmented Reality UX · One Blue Dot · Print-to-Mobile Systems',
    highlights: [
      'Pioneered the UK membership & trade union publishing sector’s first AR-enabled print cover.',
      'Translated BDA environmental nutrition guidance (One Blue Dot) into accessible visual frameworks.',
      'Merged physical magazine reading with instant 3D motion stories and video explainers.',
    ],
  },
  {
    id: 'commonwealth-secretariat',
    portfolioProjectId: 'commonwealth',
    isLeadFocus: true,
    indexNum: '03',
    fibonacciSpan: 'standard',
    discipline: 'Global Campaign & Digital UX',
    filterGroup: 'global_civic',
    title: 'Commonwealth Secretariat — Says No More!',
    organisation: 'Commonwealth Secretariat · Marlborough House',
    timeframe: 'Jul 2023 – Mar 2024',
    role: 'Digital Content & Campaign UX Designer',
    awardNote: '56 Member Nations · 45% Open Rate',
    summary:
      'Directed responsive campaign collateral and cross-device digital systems for "Commonwealth Says No More!" across 56 member nations alongside Royal Family assemblies and responsive Blue Charter newsletters.',
    uxChallenge:
      'Ensure urgent human-rights advocacy and diplomatic summit communications read with immediate clarity across diverse devices in 56 states.',
    uxProcess:
      'Authored mobile-first accessible HTML email frameworks, dignified campaign typography, and captioned motion explainer assets.',
    uxOutcome:
      'Sustained a verified 45% newsletter open rate across delegations and unified multi-channel visibility for Commonwealth Says No More!',
    imageUrl: LEAD_MOCKUP_IMAGES.commonwealth,
    externalUrl: 'https://thecommonwealth.org/our-work/commonwealth-says-no-more',
    secondaryExternalUrl: {
      label: 'Blue Charter Newsletter (Dec 2023)',
      url: 'https://mailchi.mp/0662d2c86c3c/commonwealth-blue-charter-newsletter-issue-5421570?e=%5bUNIQID%5d',
    },
    gallerySlides: [
      { label: 'Multi-Device Campaign UX Mockup', imageUrl: LEAD_MOCKUP_IMAGES.commonwealth },
      { label: 'Commonwealth Says NO MORE Hero', imageUrl: './assets/commonwealth/cw_says_no_more_hero.png' },
      { label: 'Campaign Identity & Action Controls', imageUrl: './assets/commonwealth/cw_says_no_more_brand.png' },
      { label: 'Blue Charter Newsletter (Dec 2023)', imageUrl: './assets/commonwealth/blue_charter_dec2023.png' },
    ],
    metrics: [
      { value: '45%', label: 'Email Open Rate' },
      { value: '56 Nations', label: 'Global Advocacy' },
      { value: 'Royal Events', label: 'Summit Systems' },
    ],
    tagsLine: 'Commonwealth Says NO MORE · Responsive HTML UX · Accessibility',
    highlights: [
      'Core campaign and visual design contributor to the 56-nation "Commonwealth Says No More!" initiative.',
      'Engineered responsive Commonwealth Blue Charter HTML email editions achieving 45% open rates.',
      'Produced accessible captioned video and visual collateral for Royal Family assemblies.',
    ],
  },
  {
    id: 'tfl-on-route',
    portfolioProjectId: 'tfl',
    isLeadFocus: true,
    indexNum: '04',
    fibonacciSpan: 'standard',
    discipline: 'Public-Sector WCAG & Editorial UX',
    filterGroup: 'global_civic',
    title: "TfL — 'On Route' Issue 25 & WCAG Accessibility",
    organisation: 'Transport for London (TfL)',
    timeframe: 'Jan 2022 – Mar 2022',
    role: 'Lead Designer · Full Issue 25',
    awardNote: 'Type · Vectors · Image Manipulation',
    summary:
      'Hired as lead designer for the entire Issue 25 of TfL’s On Route, collaborating closely with the Art Director and Editor. Responsible for the overall design of individual pages and spreads as well as compiling the full magazine, with pp. 22, 25 & 30 picked here to showcase typography, vectors, and image manipulation alongside Metro spreads.',
    uxChallenge:
      'Own the overall design of individual pages and spreads and compile the complete 32-page issue alongside editorial leadership while meeting strict WCAG 2.1 public-sector accessibility rules.',
    uxProcess:
      'Designed the individual pages and spreads and compiled the full magazine alongside the Art Director and Editor, featuring pp. 22, 25 & 30 for custom "ONRO UT3" image manipulation, vector infographics, and clean typography.',
    uxOutcome:
      'Published via official TfL API infrastructure as a full WCAG 2.1 tagged issue alongside Metro commuter newspaper spreads reaching 1M+ daily riders.',
    imageUrl: LEAD_MOCKUP_IMAGES.tfl,
    externalUrl: 'https://tfl.gov.uk/api/document/onrouteissue25.file?id=39f28cae-b1e2-48bd-9580-0eb6e77e83cd&type=document',
    gallerySlides: [
      { label: 'Portfolio Selection (pp. 22, 25, 30 · Type, Vectors & Retouching)', imageUrl: LEAD_MOCKUP_IMAGES.tfl },
      { label: 'Page 22 · Image Manipulation & Torn-Paper Retouch', imageUrl: './assets/tfl/onroute_25_p22.png' },
      { label: 'Page 25 · Vector EV Infographics & Typography', imageUrl: './assets/tfl/onroute_25_p25.png' },
      { label: 'Page 30 · Editorial Typography & Halftone Grid', imageUrl: './assets/tfl/onroute_25_p30.png' },
    ],
    metrics: [
      { value: 'Full Issue', label: 'Lead Compilation' },
      { value: 'WCAG 2.1', label: 'Tagged PDF Spec' },
      { value: 'pp. 22, 25, 30', label: 'Type · Vector · Retouch' },
    ],
    tagsLine: 'Full Issue Lead · Typography · Vectors · Image Manipulation',
    highlights: [
      'Lead designer responsible for designing and compiling the whole Issue 25 magazine alongside the Art Director and Editor.',
      'Owned the overall design of individual pages and spreads and compiled the full publication into a cohesive WCAG-compliant edition.',
      'Selected pp. 22, 25 & 30 for the portfolio to demonstrate typography, vector infographics, and custom image manipulation.',
    ],
  },
  {
    id: 'geoscientist-ppa',
    portfolioProjectId: 'geoscientist',
    isLeadFocus: true,
    indexNum: '05',
    fibonacciSpan: 'standard',
    discipline: 'Scientific Editorial & Data UX',
    filterGroup: 'editorial_ppa',
    title: 'Geoscientist — 28+ Issues & PPA Cover Finalist',
    organisation: 'Geological Society of London',
    timeframe: 'May 2015 – Dec 2017',
    role: 'Sole Editorial Art Director & Production Lead',
    awardNote: 'PPA Finalist · Cover of the Year 2017',
    summary:
      'Sole monthly art direction, scientific infographic systems, and colorblind-safe cartography for the Geological Society of London—shortlisted for PPA Cover of the Year (Business, 2017) across 29 archived PDF editions.',
    uxChallenge:
      'Make complex seismic telemetry, stratigraphy, and academic papers intuitive across both monthly Fellowship print and screen PDFs.',
    uxProcess:
      'Built modular proportional typography grids, colorblind-safe geological cartographic keys, and conceptual issue covers.',
    uxOutcome:
      'Shortlisted for PPA Cover of the Year (Business, 2017) for "Blowing Hot & Cold" alongside 29 live digital Fellowship PDFs.',
    imageUrl: LEAD_MOCKUP_IMAGES.geoscientist,
    externalUrl: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2017_27_04-May.pdf',
    gallerySlides: [
      { label: 'Geoscientist PPA UX Case Study Mockup', imageUrl: LEAD_MOCKUP_IMAGES.geoscientist },
      { label: 'Blowing Hot & Cold (PPA Nominee)', imageUrl: './assets/aistudio/IMG_5996_7f12e8e4.jpeg' },
      { label: 'Hardstoft First Oilfield', imageUrl: './portfolio/pages/page_06.png' },
      { label: 'Game of Drones Surveys', imageUrl: './portfolio/pages/page_07.png' },
      { label: 'UN Sustainable Futures', imageUrl: './portfolio/pages/page_09.png' },
      { label: '50+ Cover Retrospective', imageUrl: './assets/aistudio/Geoscientist_magazine_covers_as_cake_topper_sugarsheets_9180e218.jpeg' },
    ],
    metrics: [
      { value: 'PPA Finalist', label: 'Cover of the Year' },
      { value: '28+ Issues', label: 'Sole Art Direction' },
      { value: '29 PDFs', label: 'Digital Archives' },
    ],
    tagsLine: 'Editorial Grids · Scientific Cartography · PPA Shortlisted',
    highlights: [
      'Shortlisted for PPA Cover of the Year (Business, 2017) for "Blowing Hot & Cold".',
      'Translated dense seismic, glacial, and climate telemetry into clear visual narratives.',
      'Delivered 29 consecutive accessible digital PDF issues archived by the Fellowship.',
    ],
  },
  {
    id: 'dewalt-dragonfly',
    portfolioProjectId: 'dragonfly-dewalt-stanley',
    indexNum: '06',
    fibonacciSpan: 'wide',
    discipline: 'Global Licensing & 3D Motion',
    filterGroup: 'brand_motion',
    title: 'DeWalt & Stanley Workwear Launch & POS',
    organisation: 'Dragonfly Venture / WIP · St Albans',
    timeframe: 'Aug 2022 – Oct 2022',
    role: 'Digital Content Executive',
    summary:
      'Multi-channel retail launch assets for globally licensed power-tool apparel leaders DeWalt and Stanley Workwear—spanning 1080p 3D product animations, Howdens POS displays, and packaging engineering.',
    imageUrl: './assets/aistudio/dewalt_dragonfly_video_thumb.jpg',
    previewVideoUrl: './assets/aistudio/DeWalt_Dragonfly_95f16727.mp4',
    videoUrl: './assets/aistudio/DeWalt_Dragonfly_95f16727.mp4',
    gallerySlides: [
      { label: '3D Motion Commercial (1080p)', videoUrl: './assets/aistudio/DeWalt_Dragonfly_95f16727.mp4', imageUrl: './assets/aistudio/dewalt_dragonfly_video_thumb.jpg' },
      { label: 'Howdens Retail POS Display', imageUrl: './assets/aistudio/image_6d5c3406.jpeg' },
    ],
    metrics: [
      { value: 'Tier-1 Global', label: 'Licensed Brands' },
      { value: '1080p 3D', label: 'Launch Film' },
      { value: 'UK & EU', label: 'Trade Retail POS' },
    ],
    tagsLine: '3D Motion Direction · Point-of-Sale Displays · Vector Pre-Flight',
    highlights: [
      'Directed 1080p 3D launch motion highlighting steel-toe and midsole protection.',
      'Executed national retail POS merchandising headers and packaging artwork.',
      'Pre-flighted complex industrial photography and vector technical dielines.',
    ],
  },
  {
    id: 'scope-ppa',
    portfolioProjectId: 'scope-ipem',
    indexNum: '07',
    fibonacciSpan: 'tall',
    discipline: 'Membership Publishing',
    filterGroup: 'editorial_ppa',
    title: 'Scope Magazine — PPA Finalist Art Direction',
    organisation: 'Century One · IPEM Biomedical Engineering',
    timeframe: '2015 – 2019',
    role: 'Production & Editorial Designer',
    awardNote: 'PPA Finalist · Membership Magazine of the Year',
    summary:
      'Designed clinical oncology and biomedical engineering flagship editions for IPEM, bridging print craft with tablet editions—recognised as a PPA Awards Finalist for Membership Magazine of the Year (2016).',
    imageUrl: './assets/aistudio/c7josnyu0aiyfrb_cd4a47ae.jpeg',
    gallerySlides: [
      { label: 'PPA Finalist Print & Digital Edition', imageUrl: './assets/aistudio/c7josnyu0aiyfrb_cd4a47ae.jpeg' },
      { label: 'Clinical Brachytherapy Spread', imageUrl: './assets/aistudio/drabsdcxuaazuza-1_6f3fa271.jpeg' },
    ],
    metrics: [
      { value: 'PPA Finalist', label: 'Magazine of Year' },
      { value: 'Print + iPad', label: 'Dual Edition' },
      { value: 'Clinical', label: 'Research Clarity' },
    ],
    tagsLine: 'PPA Shortlisted · Biomedical Infographics · Tablet Publishing',
    highlights: [
      'Shortlisted at the 2016 PPA Awards for Membership Magazine of the Year.',
      'Structured peer-reviewed oncology tables and modular multi-column layouts.',
      'Unified tactile print typography with interactive digital tablet editions.',
    ],
  },
  {
    id: 'brent-civic',
    portfolioProjectId: 'brent-council',
    indexNum: '08',
    fibonacciSpan: 'standard',
    discipline: 'Civic Culture & Public Health',
    filterGroup: 'global_civic',
    title: 'London Borough of Brent — Civic & Mayoral',
    organisation: 'Brent Council · London Borough of Culture',
    timeframe: 'Jan 2020 – Mar 2020',
    role: 'Communications Graphic Designer',
    summary:
      'Delivered high-impact municipal campaigns for 330,000+ residents—spanning "Brent’s Reggae Roots" Borough of Culture spreads, Mayor of Brent Wembley Stadium ceremonial collateral, and public health campaigns.',
    imageUrl: './assets/aistudio/IMG_6001_6f94d77f.jpeg',
    gallerySlides: [
      { label: 'No Bass Like Home — Reggae Roots', imageUrl: './assets/aistudio/IMG_6001_6f94d77f.jpeg' },
      { label: 'Mayor of Brent Wembley VIP Invite', imageUrl: './assets/aistudio/image_e4980fe9.png' },
      { label: 'Shisha: The Facts Public Health', imageUrl: './assets/aistudio/shisha_campaign_cover.png' },
    ],
    metrics: [
      { value: '330K+', label: 'Residents Served' },
      { value: 'Culture 2020', label: 'Borough Editorial' },
      { value: 'Mayoral', label: 'Ceremonial Suite' },
    ],
    tagsLine: 'Civic Campaigns · Editorial Spreads · Mayoral Collateral',
    highlights: [
      'Designed double-page Borough of Culture editorial features celebrating musical heritage.',
      'Crafted ceremonial VIP invitations for the Office of the Mayor of Brent at Wembley.',
      'Produced high-legibility public health print and environmental awareness campaigns.',
    ],
  },
];

const EXPERIENCE_ROLES: ExperienceRole[] = [
  {
    id: 'role-heart-neuro',
    title: 'Founder & Lead Product Designer',
    organisation: 'Heart Neuro (heartneuro.love)',
    period: 'Jun 2026 – Present',
    location: 'London & Remote',
    group: 'leadership',
    bullets: [
      'Conducted neurodivergent user research and usability testing to replace high-fatigue swipe mechanics with calm, predictable dating workflows.',
      'Built a scalable Figma design system, wireframes, and interactive prototypes meeting WCAG 2.1 AA contrast, typography, and reduced-motion standards.',
      'Designed an 8-factor compatibility model (sensory thresholds, neuro-type, lifestyle, entertainment, music, dietary needs, culture, and core values) alongside 60-minute date timers and low-pressure meetup formats.',
    ],
  },
  {
    id: 'role-freelance-senior',
    title: 'Freelance Senior Graphic & Digital Designer',
    organisation: 'Commercial Clients & Charities',
    period: 'Mar 2024 – May 2026',
    location: 'London & Remote',
    group: 'leadership',
    bullets: [
      'Created brand identity systems, design guidelines, wireframes, and prototypes for commercial and charity websites aligned to WCAG 2.1 AA standards.',
      'Managed senior stakeholders from initial creative brief through production sign-off across print, web, and social channels.',
      'Lifted client campaign engagement by up to 45% and grew social channels by up to 32% using motion graphics and targeted multi-channel assets.',
    ],
  },
  {
    id: 'role-commonwealth',
    title: 'Digital Content Assistant',
    organisation: 'Commonwealth Secretariat',
    period: 'Jul 2023 – Mar 2024',
    location: 'Marlborough House, London',
    group: 'global_civic',
    bullets: [
      'Produced digital assets and event collateral for international summits attended by members of the Royal Family and Commonwealth High Commissioners.',
      'Supported global communications for the "Commonwealth Says No MORE" campaign and built responsive HTML Blue Charter newsletters reaching 45% open rates.',
      'Edited and captioned accessible video and photography for web, broadcast, and social media while applying institutional WCAG and SEO standards.',
      'Mentored junior colleagues in vector artworking, typography, and clean digital asset preparation.',
    ],
  },
  {
    id: 'role-dewalt',
    title: 'Digital Content Executive',
    organisation: 'Dragonfly Venture / WIP (DeWalt & Stanley Workwear)',
    period: 'Aug 2022 – Oct 2022',
    location: 'St Albans, Hertfordshire',
    group: 'editorial_brand',
    bullets: [
      'Delivered retail Point-of-Sale (POS) displays, packaging labels, HTML emails, and animated promo videos for DeWalt and Stanley licensed workwear.',
      'Worked alongside 3D designers and commercial stakeholders to storyboard and produce product motion campaigns.',
      'Retouched commercial product photography, converted raster artwork to clean print vectors, and pre-flighted retail packaging files.',
    ],
  },
  {
    id: 'role-tfl',
    title: 'Lead Graphic Designer (Freelance)',
    organisation: 'Transport for London (TfL)',
    period: 'Jan 2022 – Mar 2022',
    location: 'London',
    group: 'global_civic',
    bullets: [
      'Hired as Lead Designer for the whole of Issue 25 of On Route, working closely with the Art Director and Editor; owned the overall design of individual pages and spreads and compiled the full magazine.',
      'Partnered with accessibility specialists to engineer a fully WCAG-compliant tagged PDF edition (featuring spreads showcasing typography, vector graphics, and image manipulation).',
      'Designed TfL’s Metro commuter newspaper travel spreads viewed by hundreds of thousands of daily London riders.',
    ],
  },
  {
    id: 'role-daltec',
    title: 'Freelance Graphic Designer',
    organisation: 'Daltec Ltd',
    period: 'Apr 2022 – May 2022',
    location: 'Watford, Hertfordshire',
    group: 'editorial_brand',
    bullets: [
      'Designed responsive HTML email campaigns, retail packaging labels, and animated GIFs/motion graphics for automotive tech accessories.',
    ],
  },
  {
    id: 'role-brent',
    title: 'Communications Graphic Designer (Freelance)',
    organisation: 'Brent Council',
    period: 'Jan 2020 – Mar 2020',
    location: 'London Borough of Brent',
    group: 'global_civic',
    bullets: [
      'Designed civic publications including Library Services leaflets, Mayor of Brent ceremonial materials, Brent Magazine spreads, infographics, and public health campaigns (Shisha: The Facts).',
    ],
  },
  {
    id: 'role-motorsport',
    title: 'Marketing Graphic Designer',
    organisation: 'Motorsport Network',
    period: 'May 2019 – Nov 2019',
    location: 'Richmond upon Thames, London',
    group: 'editorial_brand',
    bullets: [
      'Created digital adverts (MPUs, banners, social assets), motion graphics, and print subscription campaigns across international motorsport titles.',
      'Ran A/B creative and usability testing on adverts and landing pages to improve click-through rates (CTR) and paid subscriptions.',
    ],
  },
  {
    id: 'role-century-one',
    title: 'Production / Editorial Graphic Designer',
    organisation: 'Century One Publishing',
    period: 'May 2015 – May 2019',
    location: 'St Albans, Hertfordshire',
    group: 'editorial_brand',
    bullets: [
      'Led layout, design systems, and pre-press production across trade union and membership magazines, including Geoscientist for the Geological Society of London.',
      'Developed the sector’s first Augmented Reality (AR) enabled membership magazine in 2018/19 and earned two PPA Awards Finalist nominations (2016 & 2017).',
      'Launched and grew the company’s Instagram and social channels to 15,000+ followers while mentoring junior design staff.',
    ],
  },
  {
    id: 'role-jt-holiday',
    title: 'Web / Graphic Designer',
    organisation: 'JT Holiday Group',
    period: 'Nov 2014 – May 2015',
    location: 'London',
    group: 'editorial_brand',
    bullets: [
      'Wireframed and reskinned corporate travel websites, built responsive HTML emails, and designed national press adverts and luxury brochures.',
    ],
  },
];

const EARLIER_CAREER = [
  { period: '2013', org: 'Save the Children', role: 'Event Data Collection Leaflet Project' },
  { period: '2010', org: 'Lastminute.com', role: 'Freelance Marketing Executive' },
  { period: '2009 – 2010', org: 'F1 (UK) Ltd.', role: 'Graphic Designer' },
  { period: '2008 – 2009', org: 'GS Partners', role: 'Graphic Designer' },
  { period: '2005', org: 'Kellmat Printers Ltd', role: 'Graphic Designer' },
  { period: '2001 – 2007', org: 'Authentic Real Music', role: 'Graphic Designer' },
  { period: '1999 – 2001', org: 'Eurographic, Wembley', role: 'Graphic Designer' },
  { period: '1998', org: 'Conrad Advertising', role: 'Graphic Designer' },
];

const HEART_NEURO_VECTORS = [
  {
    title: 'Sensory Needs',
    desc: 'Sound, light, touch & crowd thresholds',
    detail: 'Matches partners across acoustic, lighting, tactile, and social-density tolerances.',
  },
  {
    title: 'Neuro-Type',
    desc: 'Autism, ADHD, AuDHD, Dyspraxia, HSP',
    detail: 'Supports explicit communication preferences without forcing neurotypical masking.',
  },
  {
    title: 'Lifestyle Choices',
    desc: 'Sensory routines & low-stress dating',
    detail: 'Aligns recovery needs, daily rhythm, and quiet parallel-play meetup pacing.',
  },
  {
    title: 'Entertainment',
    desc: 'Special interests, hyperfixations & arts',
    detail: 'Celebrates deep-dive passions and shared curiosity over generic small talk.',
  },
  {
    title: 'Music Tastes',
    desc: 'Auditory comforts & acoustic pacing',
    detail: 'Curates compatible soundscapes and concert/venue volume boundaries.',
  },
  {
    title: 'Dietary Needs',
    desc: 'Sensory food textures & comfort foods',
    detail: 'Respects safe foods, texture sensitivities, and thoughtful restaurant selection.',
  },
  {
    title: 'Cultural Roots',
    desc: 'Shared traditions & background',
    detail: 'Honours family rhythms, cultural nuance, and lived community values.',
  },
  {
    title: 'Core Values',
    desc: 'Zero masking & mutual emotional safety',
    detail: 'Prioritises direct kindness, clear boundaries, and authentic long-term trust.',
  },
];

const KEY_ACHIEVEMENTS = [
  'Pioneered the UK membership publishing sector’s first Augmented Reality print integration at Century One Publishing, turning physical covers into scannable 3D motion experiences and earning two PPA Awards Finalist nominations.',
  'Executed a targeted, reverse-engineered R&D sprint for AR print—sourcing accessible tools, establishing technical feasibility, and turning a challenging brief into a benchmark industry milestone in 2.5 weeks.',
  'Designed and built Heart Neuro (heartneuro.love), a WCAG 2.1 AA sensory-safe neurodivergent dating platform replacing swipe mechanics with low-stimulation Figma design systems and an 8-factor compatibility model.',
  'Lifted client campaign engagement by 45% and grew social channels by over 30% during freelance senior contracts, managing senior stakeholders across commercial and charity sectors.',
  'Partnered with diplomatic and editorial leads at the Commonwealth Secretariat to deliver summit collateral, manage "Commonwealth Says No MORE" campaign assets, and build responsive HTML newsletters achieving 45% open rates.',
  'Executed retail POS displays, packaging labels, and animated promo videos for licensed brands DeWalt and Stanley (Dragonfly Venture), working alongside 3D designers.',
  'Led design and compilation of Transport for London’s On Route Issue 25 (WCAG 2.1 AA accessible PDF) alongside commuter travel pages for Metro reaching 1M+ daily readers.',
  'Led editorial layout, design systems, and pre-press production across trade union and membership magazines at Century One Publishing.',
  'Designed a groundbreaking AR event flyer for designer Romain Blaise, launching one of the first physical-to-digital AR deployments showcased across editorial social channels.',
];

const RevealBlock: React.FC<{
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  reducedMotion?: boolean;
}> = ({ children, className = '', delayMs = 0, reducedMotion = false }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -28px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  return (
    <div
      ref={ref}
      style={
        reducedMotion
          ? undefined
          : {
              transitionDelay: `${delayMs}ms`,
              transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
            }
      }
      className={`cv-reveal-item transition-all duration-700 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
      } ${className}`}
    >
      {children}
    </div>
  );
};

export const LuxuryWhiteCVPortfolio: React.FC<LuxuryWhiteCVPortfolioProps> = ({
  onRegisterClick,
  onPortalEnter,
  onSkipToPortfolio,
  reducedMotion = false,
  activeSeasonId = 'none',
  seasonLabel = 'Seasonal',
  seasonWindowLabel = '',
  seasonalEnabled = true,
  onToggleSeasonal,
}) => {
  const [inspectedStudyIds, setInspectedStudyIds] = useState<Record<string, boolean>>({});
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [heroStageTab, setHeroStageTab] = useState<'motion' | 'qr'>('motion');
  const [chromaUnlockedAll, setChromaUnlockedAll] = useState<boolean>(true);
  const [activeWorkFilter, setActiveWorkFilter] = useState<
    'lead_5' | 'all' | 'product_ar' | 'global_civic' | 'editorial_ppa' | 'brand_motion'
  >('lead_5');
  const [activeRoleFilter, setActiveRoleFilter] = useState<
    'all' | 'leadership' | 'global_civic' | 'editorial_brand'
  >('all');
  const [expandedRoles, setExpandedRoles] = useState<Record<string, boolean>>({
    'role-heart-neuro': true,
    'role-commonwealth': true,
    'role-century-one': true,
  });
  const [activeCaseStudy, setActiveCaseStudy] = useState<FeaturedCaseStudy | null>(null);
  const [activeSlideIdx, setActiveSlideIdx] = useState<number>(0);
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);
  const [selectedVectorIdx, setSelectedVectorIdx] = useState<number>(0);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const audioUnlockedOnceRef = useRef<boolean>(false);

  const ensureEntryAudio = () => {
    if (!audioUnlockedOnceRef.current) {
      audioUnlockedOnceRef.current = true;
      onPortalEnter?.();
    }
  };

  useEffect(() => {
    QRCode.toDataURL('https://jonnycoke.com/', {
      width: 240,
      margin: 1,
      color: {
        dark: '#0a0a0b',
        light: '#ffffff',
      },
    })
      .then(url => setQrCodeUrl(url))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      setScrollProgress(pct);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!activeCaseStudy) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveCaseStudy(null);
      } else if (e.key === 'ArrowRight') {
        const idx = FEATURED_CASE_STUDIES.findIndex(s => s.id === activeCaseStudy.id);
        const next = FEATURED_CASE_STUDIES[(idx + 1) % FEATURED_CASE_STUDIES.length];
        setActiveCaseStudy(next);
        setActiveSlideIdx(0);
      } else if (e.key === 'ArrowLeft') {
        const idx = FEATURED_CASE_STUDIES.findIndex(s => s.id === activeCaseStudy.id);
        const prev =
          FEATURED_CASE_STUDIES[(idx - 1 + FEATURED_CASE_STUDIES.length) % FEATURED_CASE_STUDIES.length];
        setActiveCaseStudy(prev);
        setActiveSlideIdx(0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCaseStudy]);

  const handleOpenStudy = (study: FeaturedCaseStudy) => {
    ensureEntryAudio();
    soundEngine.playClick();
    setInspectedStudyIds(prev => ({ ...prev, [study.id]: true }));
    setActiveCaseStudy(study);
    setActiveSlideIdx(0);
  };

  const handleCopy = (field: 'email' | 'phone', val: string) => {
    ensureEntryAudio();
    soundEngine.playClick();
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 2000);
  };

  const scrollToSection = (id: string) => {
    ensureEntryAudio();
    soundEngine.playClick();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const filteredStudies =
    activeWorkFilter === 'lead_5'
      ? FEATURED_CASE_STUDIES.filter(s => s.isLeadFocus)
      : activeWorkFilter === 'all'
      ? FEATURED_CASE_STUDIES
      : FEATURED_CASE_STUDIES.filter(s => s.filterGroup === activeWorkFilter);

  const filteredRoles =
    activeRoleFilter === 'all'
      ? EXPERIENCE_ROLES
      : EXPERIENCE_ROLES.filter(r => r.group === activeRoleFilter);

  const getFibonacciGridClass = (_study: FeaturedCaseStudy, index: number) => {
    if (activeWorkFilter === 'lead_5') {
      if (index === 0) return 'lg:col-span-7';
      if (index === 1) return 'lg:col-span-6';
      if (index === 2) return 'lg:col-span-5';
      if (index === 3) return 'lg:col-span-4';
      return 'lg:col-span-4';
    }
    if (activeWorkFilter !== 'all') {
      if (filteredStudies.length === 1) return 'lg:col-span-13';
      if (filteredStudies.length === 3) {
        return index === 1 ? 'lg:col-span-5' : 'lg:col-span-4';
      }
      return index % 2 === 0 ? 'lg:col-span-8' : 'lg:col-span-5';
    }
    if (index === 0) return 'lg:col-span-8';
    if (index === 1) return 'lg:col-span-5';
    if (index === 2) return 'lg:col-span-4';
    if (index === 3) return 'lg:col-span-5';
    if (index === 4) return 'lg:col-span-4';
    if (index === 5) return 'lg:col-span-5';
    if (index === 6) return 'lg:col-span-4';
    return 'lg:col-span-4';
  };

  const inspectedCount = Object.keys(inspectedStudyIds).length;
  const totalStudiesCount = filteredStudies.length;

  return (
    <div
      onClickCapture={e => {
        if ((e.target as HTMLElement)?.closest('[data-skip-trap="true"]')) return;
        ensureEntryAudio();
        onRegisterClick();
      }}
      className="min-h-screen w-full max-w-full bg-[#f8f8f6] text-[#0a0a0b] font-sans-clean antialiased selection:bg-[#ff4d00]/20 selection:text-[#0a0a0b] relative overflow-x-clip"
    >
      {/* Top Scroll Progress Hairline */}
      <div className="fixed top-0 left-0 right-0 h-[2px] z-50 bg-black/5 pointer-events-none">
        <div
          className="h-full origin-left bg-[#ff4d00] transition-transform duration-150"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* STRICT 3-ZONE ARCHITECTURAL HEADER */}
      <header className="sticky top-0 z-40 bg-[#f8f8f6]/95 border-b border-black/10">
        <div className="max-w-[1380px] mx-auto px-3 sm:px-8 lg:px-12 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-8 min-w-0">
          {/* Zone 1: Brand Wordmark & Official Monogram */}
          <button
            type="button"
            onClick={() => {
              ensureEntryAudio();
              soundEngine.playClick();
              window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
            }}
            className="group flex items-center gap-2 sm:gap-3 text-left min-w-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ff4d00]"
          >
            <img
              src="./image.png?v=3"
              alt="JC Logo"
              className="w-5 h-7 sm:w-7 sm:h-9 object-contain shrink-0 transition-transform duration-300 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <span className="font-architectural-display text-sm sm:text-xl font-extrabold tracking-[-0.03em] text-[#0a0a0b] truncate">
              jonnycoke.com
            </span>
          </button>

          {/* Zone 2: Minimal Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[#4a4a50]"
          >
            <button
              type="button"
              onClick={() => scrollToSection('cv-selected-works')}
              className="relative py-1 whitespace-nowrap shrink-0 hover:text-[#0a0a0b] transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-[#ff4d00] hover:after:w-full after:transition-all after:duration-200 cursor-pointer"
            >
              Selected Work
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('cv-heart-neuro')}
              className="relative py-1 whitespace-nowrap shrink-0 hover:text-[#0a0a0b] transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-[#ff4d00] hover:after:w-full after:transition-all after:duration-200 cursor-pointer"
            >
              Heart Neuro
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('cv-dossier')}
              className="relative py-1 whitespace-nowrap shrink-0 hover:text-[#0a0a0b] transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-[#ff4d00] hover:after:w-full after:transition-all after:duration-200 cursor-pointer"
            >
              Curriculum Vitae
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('cv-capabilities')}
              className="relative py-1 whitespace-nowrap shrink-0 hover:text-[#0a0a0b] transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-[#ff4d00] hover:after:w-full after:transition-all after:duration-200 cursor-pointer"
            >
              Credentials
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <a
              href={CREATOR_PROFILE.designedCvUrl}
              download="Jonny_Coke_Curriculum_Vitae.pdf"
              onClick={() => {
                ensureEntryAudio();
                soundEngine.playClick();
              }}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-5 sm:py-2.5 rounded-full bg-[#0a0a0b] hover:bg-[#ff4d00] text-white text-[11px] sm:text-xs font-semibold tracking-wide transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              <Download className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>Download CV</span>
            </a>
          </div>
        </div>

        {/* Compact Mobile Sub-Navigation */}
        <nav
          aria-label="Mobile sections"
          className="md:hidden border-t border-black/10 px-3 py-2 flex flex-wrap items-center justify-between gap-1 text-[11px] font-medium text-[#4a4a50]"
        >
          <button
            type="button"
            onClick={() => scrollToSection('cv-selected-works')}
            className="py-1 px-1.5 whitespace-nowrap shrink-0 hover:text-[#ff4d00]"
          >
            Work
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('cv-heart-neuro')}
            className="py-1 px-1.5 whitespace-nowrap shrink-0 hover:text-[#ff4d00]"
          >
            Heart Neuro
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('cv-dossier')}
            className="py-1 px-1.5 whitespace-nowrap shrink-0 hover:text-[#ff4d00]"
          >
            CV &amp; Portfolio
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('cv-capabilities')}
            className="py-1 px-1.5 whitespace-nowrap shrink-0 hover:text-[#ff4d00]"
          >
            Credentials
          </button>
        </nav>
      </header>

      <main className="w-full max-w-full">
        {/* SECTION 1: GENERATIVE 3D WIREFRAME HERO ARCHITECTURE */}
        <section className="relative w-full min-h-[calc(100dvh-5rem)] flex flex-col justify-between border-b border-black/10 overflow-hidden bg-[#f8f8f6]">
          {/* Ambient Atmospheric Background Film Layer */}
          {!reducedMotion && (
            <video
              aria-hidden="true"
              src="./assets/aistudio/background-loop_61a5c01d.mp4"
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 w-full h-full object-cover opacity-[0.14] mix-blend-multiply pointer-events-none select-none"
            />
          )}

          {/* Subtle Warm Radial Gradients */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 68% 42%, rgba(255, 77, 0, 0.14) 0%, rgba(255, 168, 102, 0.08) 32%, rgba(248, 248, 246, 0) 68%), radial-gradient(circle at 18% 82%, rgba(255, 115, 56, 0.07) 0%, transparent 52%)',
            }}
          />

          {/* Fine Vertical Structural Gridlines */}
          <div aria-hidden="true" className="absolute inset-0 max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 pointer-events-none">
            <div className="h-full w-full grid grid-cols-2 lg:grid-cols-4 border-x border-black/[0.06]">
              <div className="border-r border-black/[0.06]" />
              <div className="border-r border-black/[0.06] hidden lg:block" />
              <div className="border-r border-black/[0.06] hidden lg:block" />
            </div>
          </div>

          {/* LAYER 1: Mid-Depth Architectural Display Wordmark fading behind 3D sculpture */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-[14%] sm:top-[11%] lg:top-[8%] z-0 pointer-events-none select-none overflow-hidden px-4 sm:px-8 lg:px-12"
          >
            <div className="max-w-[1380px] mx-auto">
              <div
                style={{
                  maskImage: 'linear-gradient(180deg, rgba(0,0,0,0.92) 15%, rgba(0,0,0,0.18) 88%, rgba(0,0,0,0) 100%)',
                  WebkitMaskImage:
                    'linear-gradient(180deg, rgba(0,0,0,0.92) 15%, rgba(0,0,0,0.18) 88%, rgba(0,0,0,0) 100%)',
                }}
                className="font-architectural-display font-extrabold uppercase tracking-[-0.055em] leading-[0.84] text-[#0a0a0b]/[0.11] text-[15vw] sm:text-[13.5vw] lg:text-[9.2rem] xl:text-[10.8rem]"
              >
                JONNY
                <br />
                COKE
              </div>
            </div>
          </div>

          {/* LAYER 2: REAL-TIME THREE.JS GENERATIVE ORANGE WIREFRAME SCULPTURE */}
          <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center lg:justify-end">
            <div className="w-full h-[46vh] sm:h-[64vh] lg:w-[66%] lg:h-[82vh] max-w-[920px] -mt-28 sm:-mt-8 lg:mt-0 lg:mr-4 opacity-45 sm:opacity-100">
              <GenerativeWireframeSculpture
                mode="auto"
                scrollProgress={scrollProgress}
                reducedMotion={reducedMotion}
              />
            </div>
          </div>

          {/* LAYER 3: CRISP FOREGROUND EDITORIAL THESIS & BESPOKE INTERACTIVE CONTROLS */}
          <div className="relative z-20 max-w-[1380px] w-full mx-auto px-4 sm:px-8 lg:px-12 pt-8 sm:pt-12 pb-6 flex-1 flex flex-col justify-between gap-10 pointer-events-none">
            {/* Top Editorial Spec Line */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#4a4a50] pointer-events-auto">
              <span className="font-mono tracking-wide">
                Jonathan Coke · Lead UI/UX &amp; Digital Design Portfolio
              </span>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                <span className="font-mono tabular-nums text-[#0a0a0b]">
                  London, UK · 25+ Years
                </span>
                {onSkipToPortfolio && (
                  <button
                    id="intro-bow-out-top-btn"
                    type="button"
                    data-skip-trap="true"
                    onClick={() => onSkipToPortfolio()}
                    className="font-mono font-semibold text-[#ff4d00] hover:text-[#0a0a0b] underline underline-offset-4 transition-colors cursor-pointer text-left"
                  >
                    Bow Out · Skip to Portfolio →
                  </button>
                )}
              </div>
            </div>

            {/* Bottom Split: Dominant Display Headline + Distinct Work Reel & Fast-Track Bow Out */}
            <div className="pt-28 sm:pt-36 lg:pt-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-7 space-y-5 pointer-events-auto min-w-0">
                <h1
                  style={{ textWrap: 'balance' }}
                  className="font-architectural-display text-[2.15rem] sm:text-5xl lg:text-[3.75rem] font-extrabold tracking-[-0.04em] leading-[0.98] text-[#0a0a0b]"
                >
                  Visual systems shaped for{' '}
                  <span className="text-[#ff4d00]">perception</span>, motion &amp; clarity.
                </h1>

                <p className="text-sm sm:text-base text-[#3f3f46] leading-relaxed max-w-xl font-normal">
                  Curated around five high-impact case studies spanning HeartNeuro’s sensory AI product architecture,
                  Dietetics Today’s UK-first AR &amp; BDA One Blue Dot sustainability work, Commonwealth Says No More!,
                  TfL accessibility, and Geoscientist’s PPA-nominated editorial architecture.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToSection('cv-selected-works')}
                    className="group px-5 sm:px-6 py-3 rounded-full bg-[#0a0a0b] hover:bg-[#ff4d00] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2.5 transition-all duration-200 active:scale-[0.98] cursor-pointer sm:whitespace-nowrap max-w-full"
                  >
                    <span>Review 5 Lead Case Studies</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>

                  {onSkipToPortfolio && (
                    <button
                      id="intro-bow-out-hero-btn"
                      type="button"
                      data-skip-trap="true"
                      onClick={() => onSkipToPortfolio()}
                      className="px-5 py-3 rounded-full border border-black/20 bg-white/95 hover:bg-[#ff4d00] hover:border-[#ff4d00] text-[#0a0a0b] hover:text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] cursor-pointer sm:whitespace-nowrap max-w-full"
                    >
                      <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#ff4d00] group-hover:text-white" />
                      <span>Bow Out · Skip to Portfolio</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Right Column: Lead Focus Case Study Preview */}
              <div className="lg:col-span-5 flex flex-col lg:items-end justify-end gap-3.5 pointer-events-auto min-w-0">
                <button
                  type="button"
                  onClick={() => handleOpenStudy(FEATURED_CASE_STUDIES[0])}
                  className="group/peek hidden sm:flex items-center gap-3.5 p-2.5 pr-4 rounded-2xl bg-white/95 border border-black/10 hover:border-[#ff4d00] transition-all duration-200 cursor-pointer max-w-[340px] text-left"
                >
                  <div className="w-16 h-12 rounded-xl overflow-hidden bg-[#121214] shrink-0 border border-black/10">
                    <img
                      src={FEATURED_CASE_STUDIES[0].imageUrl}
                      alt={FEATURED_CASE_STUDIES[0].title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-mono text-[#ff4d00] font-semibold">
                      Lead Study · 01 HeartNeuro
                    </div>
                    <div className="text-xs font-bold text-[#0a0a0b] truncate">
                      Sensory-First Dating UI Mockup
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#71717a] group-hover/peek:text-[#ff4d00] shrink-0 transition-colors" />
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Full-Width Hairline Impact Ledger */}
          <div className="relative z-20 border-t border-black/10 bg-[#f8f8f6]/85">
            <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-black/10">
              {[
                { value: '25+ YRS', label: 'Graphic, Digital & Motion Craft' },
                { value: '2x Finalist', label: 'PPA Magazine Awards' },
                { value: '45%', label: 'Commonwealth Email Open Uplift' },
                { value: '1st in Sector', label: 'UK AR Print Publication' },
              ].map((stat, i) => (
                <div
                  key={stat.label}
                  className={`py-4 sm:py-5 ${i > 0 ? 'lg:pl-8' : ''} ${
                    i % 2 === 1 ? 'pl-4 border-l border-black/10 lg:border-l' : 'pr-4'
                  } min-w-0`}
                >
                  <div className="font-architectural-display text-lg sm:text-2xl font-extrabold tracking-tight text-[#0a0a0b] tabular-nums">
                    {stat.value}
                  </div>
                  <div className="text-xs text-[#52525b] mt-0.5 truncate">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* QUIET EDITORIAL MARQUEE DIVIDER */}
        <div className="py-3.5 border-b border-black/10 bg-white overflow-hidden select-none" aria-hidden="true">
          <div className="cv-marquee-track text-xs tracking-[0.18em] uppercase text-[#52525b] font-medium">
            {[0, 1].map(loop => (
              <div key={loop} className="flex items-center gap-8 pr-8 whitespace-nowrap">
                <span>Heart Neuro Sensory AI</span>
                <span className="text-[#ff4d00]">·</span>
                <span>PPA Cover of the Year Finalist</span>
                <span className="text-[#ff4d00]">·</span>
                <span>UK Sector-First AR Magazine</span>
                <span className="text-[#ff4d00]">·</span>
                <span>Commonwealth Secretariat</span>
                <span className="text-[#ff4d00]">·</span>
                <span>Transport for London</span>
                <span className="text-[#ff4d00]">·</span>
                <span>DeWalt &amp; Stanley Workwear</span>
                <span className="text-[#ff4d00]">·</span>
                <span>Geoscientist PPA Finalist</span>
                <span className="text-[#ff4d00]">·</span>
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 2: SELECTED WORKS EXHIBITION (ARCHITECTURAL BENTO + MONOCHROME-TO-CHROMA REVEAL) */}
        <section
          id="cv-selected-works"
          className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-16 sm:py-24 lg:py-28 border-b border-black/10 scroll-mt-20"
        >
          <RevealBlock reducedMotion={reducedMotion}>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10 sm:mb-14">
              <div className="space-y-3 max-w-2xl">
                <p className="text-xs font-mono tracking-wider text-[#ff4d00] font-semibold">
                  01 / Lead UI/UX Spotlight · {activeWorkFilter === 'lead_5' ? '5 Curated Case Studies' : `${filteredStudies.length} Commissions`}
                </p>
                <h2
                  style={{ textWrap: 'balance' }}
                  className="font-architectural-display text-2xl sm:text-5xl font-extrabold tracking-[-0.035em] text-[#0a0a0b]"
                >
                  Focused case studies for rapid review.
                </h2>
                <p className="text-sm sm:text-base text-[#52525b] leading-relaxed">
                  Edited for a decisive 60-minute portfolio review—leading with custom UI, AR, and multi-device
                  campaign mockups alongside measurable outcomes.
                </p>

                {/* Crisp Unboxed Portfolio Discovery Meter */}
                <div className="pt-2 max-w-sm space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono text-[#52525b] tabular-nums">
                    <span>
                      {inspectedCount >= totalStudiesCount
                        ? 'Spotlight Complete ✓'
                        : 'Case Study Review'}
                    </span>
                    <span className={inspectedCount > 0 ? 'text-[#ff4d00] font-semibold' : 'text-[#71717a]'}>
                      {Math.min(inspectedCount, totalStudiesCount)} / {totalStudiesCount} Inspected
                    </span>
                  </div>
                  <div className="h-[2px] w-full bg-black/10 overflow-hidden">
                    <div
                      className="h-full origin-left bg-[#ff4d00] transition-transform duration-500 ease-out"
                      style={{ transform: `scaleX(${Math.max(0.05, Math.min(1, inspectedCount / totalStudiesCount))})` }}
                    />
                  </div>
                </div>
              </div>

              {/* Filter Tabs + Monochrome/Chroma Toggle */}
              <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto max-w-full">
                <div className="flex flex-wrap items-center gap-1 p-1 bg-white rounded-full border border-black/10 max-w-full">
                  {[
                    { id: 'lead_5', label: 'Lead Focus (5)' },
                    { id: 'all', label: `All Works (${FEATURED_CASE_STUDIES.length})` },
                    { id: 'product_ar', label: 'HeartNeuro & AR' },
                    { id: 'global_civic', label: 'Commonwealth & TfL' },
                    { id: 'editorial_ppa', label: 'Geoscientist & Scope' },
                  ].map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        ensureEntryAudio();
                        soundEngine.playClick();
                        setActiveWorkFilter(tab.id as typeof activeWorkFilter);
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                        activeWorkFilter === tab.id
                          ? 'bg-[#0a0a0b] text-white'
                          : 'text-[#52525b] hover:text-[#0a0a0b]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    ensureEntryAudio();
                    soundEngine.playClick();
                    setChromaUnlockedAll(prev => !prev);
                  }}
                  className={`px-4 py-2 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                    chromaUnlockedAll
                      ? 'bg-[#ff4d00] border-[#ff4d00] text-white'
                      : 'bg-white border-black/15 text-[#0a0a0b] hover:border-[#ff4d00]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{chromaUnlockedAll ? 'Colour Active' : 'Illuminate Colour'}</span>
                </button>
              </div>
            </div>
          </RevealBlock>

          {/* FIBONACCI 13-COLUMN ARCHITECTURAL BENTO GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-13 gap-6 lg:gap-7">
            {filteredStudies.map((study, idx) => {
              const spanClass = getFibonacciGridClass(study, idx);
              const isLeadOrWide = study.fibonacciSpan === 'lead' || study.fibonacciSpan === 'wide';
              const isInspected = !!inspectedStudyIds[study.id];
              const isIlluminated = chromaUnlockedAll || isInspected;

              return (
                <RevealBlock
                  key={`${activeWorkFilter}-${study.id}`}
                  delayMs={(idx % 3) * 55}
                  reducedMotion={reducedMotion}
                  className={`${spanClass} min-w-0`}
                >
                  <article
                    onClick={() => handleOpenStudy(study)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleOpenStudy(study);
                      }
                    }}
                    className={`group h-full rounded-2xl border transition-all duration-500 ease-out overflow-hidden flex flex-col cursor-pointer hover:-translate-y-1 active:scale-[0.992] focus-visible:outline-2 focus-visible:outline-[#ff4d00] ${
                      isIlluminated
                        ? 'bg-white border-black/15 hover:border-[#ff4d00]/60 shadow-[0_24px_60px_-28px_rgba(10,10,11,0.16)]'
                        : 'bg-white border-black/10 hover:border-[#ff4d00]/50 hover:shadow-[0_24px_60px_-28px_rgba(10,10,11,0.16)]'
                    }`}
                  >
                    {/* Visual Media Frame */}
                    <div
                      className={`relative w-full overflow-hidden bg-[#121214] ${
                        isLeadOrWide ? 'aspect-[16/9]' : 'aspect-[16/10]'
                      }`}
                    >
                      {study.previewEmbedUrl ? (
                        <div
                          className={`relative w-full h-full bg-[#0a0a0b] overflow-hidden transition-all duration-700 ease-out ${
                            isIlluminated
                              ? 'grayscale-0 contrast-100'
                              : 'grayscale contrast-[1.06] group-hover:grayscale-0 group-hover:contrast-100 group-focus-visible:grayscale-0'
                          }`}
                        >
                          {study.imageUrl && (
                            <img
                              src={study.imageUrl}
                              alt={study.title}
                              loading="lazy"
                              className="w-full h-full object-cover object-top opacity-45"
                              referrerPolicy="no-referrer"
                            />
                          )}
                          <iframe
                            src={study.previewEmbedUrl}
                            title={study.title}
                            className="absolute inset-0 w-full h-full border-0 pointer-events-none scale-[1.08]"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                          />
                        </div>
                      ) : study.previewVideoUrl ? (
                        <video
                          src={study.previewVideoUrl}
                          poster={study.imageUrl}
                          autoPlay
                          loop
                          muted
                          playsInline
                          className={`w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.04] ${
                            isIlluminated
                              ? 'grayscale-0 contrast-100'
                              : 'grayscale contrast-[1.06] group-hover:grayscale-0 group-hover:contrast-100 group-focus-visible:grayscale-0'
                          }`}
                        />
                      ) : !study.imageUrl || failedImages[study.id] ? (
                        <div
                          className={`relative w-full h-full bg-[#0e1116] flex flex-col items-center justify-center px-6 pt-10 pb-24 text-center text-white overflow-hidden transition-all duration-700 ${
                            isIlluminated
                              ? 'grayscale-0'
                              : 'grayscale group-hover:grayscale-0 group-focus-visible:grayscale-0'
                          }`}
                        >
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 400 260"
                            className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
                          >
                            <circle
                              cx="200"
                              cy="110"
                              r="64"
                              fill="none"
                              stroke={study.specimenPlate?.accentHex || '#ff4d00'}
                              strokeWidth="12"
                            />
                            <rect
                              x="112"
                              y="100"
                              width="176"
                              height="20"
                              rx="2"
                              fill="#003688"
                            />
                            <line
                              x1="0"
                              y1="110"
                              x2="400"
                              y2="110"
                              stroke="rgba(255,255,255,0.14)"
                              strokeWidth="1"
                            />
                          </svg>
                          <div className="relative z-10 space-y-1 max-w-xs">
                            <div
                              className="text-xs font-mono tracking-wide font-semibold"
                              style={{ color: study.specimenPlate?.accentHex || '#ff4d00' }}
                            >
                              {study.specimenPlate?.subhead || study.organisation}
                            </div>
                            <div className="font-architectural-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                              {study.specimenPlate?.masthead || study.title}
                            </div>
                            <div className="text-[11px] font-mono text-white/70">
                              {study.specimenPlate?.specLine || study.discipline}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <img
                          src={study.imageUrl}
                          alt={study.title}
                          loading="lazy"
                          onError={() => setFailedImages(prev => ({ ...prev, [study.id]: true }))}
                          className={`w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.04] ${
                            isIlluminated
                              ? 'grayscale-0 contrast-100'
                              : 'grayscale contrast-[1.06] group-hover:grayscale-0 group-hover:contrast-100 group-focus-visible:grayscale-0'
                          }`}
                          referrerPolicy="no-referrer"
                        />
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

                      {/* Top Unboxed Metadata Row */}
                      <div className="absolute top-4 left-5 right-5 flex items-center justify-between text-xs text-white/90">
                        <span className="font-mono font-semibold tabular-nums tracking-wide">
                          {study.indexNum} · {study.timeframe}
                          {isInspected ? ' · Inspected ✓' : ''}
                        </span>
                        <span className="font-medium text-white/80">
                          {study.gallerySlides.length > 1
                            ? `${study.gallerySlides.length} Views`
                            : study.videoUrl || study.previewEmbedUrl
                            ? 'Motion Film'
                            : 'Case Study'}
                        </span>
                      </div>

                      {/* Bottom Title & Affordance Icon */}
                      <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4 text-white">
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-orange-200/95 truncate">
                            {study.discipline}
                            {study.awardNote ? ` · ${study.awardNote}` : ''}
                          </div>
                          <h3 className="font-architectural-display text-lg sm:text-xl font-bold tracking-tight mt-0.5 leading-snug">
                            {study.title}
                          </h3>
                        </div>
                        <span className="w-10 h-10 rounded-full bg-white/15 border border-white/25 flex items-center justify-center shrink-0 group-hover:bg-[#ff4d00] group-hover:border-[#ff4d00] group-hover:text-white transition-colors duration-300">
                          {study.videoUrl || study.previewEmbedUrl ? (
                            <Play className="w-4 h-4 fill-current" />
                          ) : (
                            <ArrowUpRight className="w-4 h-4" />
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Structural Copy & Metrics */}
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                      <div className="space-y-2">
                        <div
                          className={`text-xs font-semibold transition-colors duration-300 ${
                            isIlluminated
                              ? 'text-[#ff4d00]'
                              : 'text-[#52525b] group-hover:text-[#ff4d00]'
                          }`}
                        >
                          {study.organisation} · {study.role}
                        </div>
                        <p className="text-sm text-[#52525b] leading-relaxed">{study.summary}</p>
                      </div>

                      <div className="space-y-4">
                        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-black/10">
                          {study.metrics.map(m => (
                            <div key={m.label}>
                              <div className="text-sm sm:text-base font-bold text-[#0a0a0b] tabular-nums">
                                {m.value}
                              </div>
                              <div className="text-[11px] text-[#71717a] mt-0.5">{m.label}</div>
                            </div>
                          ))}
                        </div>

                        <div className="pt-3 border-t border-black/10 flex items-center justify-between gap-2 text-xs text-[#71717a]">
                          <span className="truncate">{study.tagsLine}</span>
                          <span className="font-semibold text-[#0a0a0b] group-hover:text-[#ff4d00] whitespace-nowrap shrink-0 transition-colors">
                            {isInspected ? 'Revisit Work →' : 'Inspect Monograph →'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                </RevealBlock>
              );
            })}
          </div>
        </section>

        {/* SECTION 3: HEART NEURO — PRODUCT ARCHITECTURE MATRIX */}
        <section
          id="cv-heart-neuro"
          className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-16 sm:py-24 border-b border-black/10 scroll-mt-20"
        >
          <RevealBlock reducedMotion={reducedMotion}>
            <div className="rounded-2xl border border-black/10 bg-gradient-to-br from-white via-[#fcfbf9] to-[#fff4ee] p-6 sm:p-10 lg:p-12 space-y-8 sm:space-y-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-black/10 pb-6">
                <div className="space-y-1.5">
                  <div className="text-xs font-mono font-semibold text-[#ff4d00]">
                    02 / Product &amp; AI Architecture · Jun 2026 – Present
                  </div>
                  <h2 className="font-architectural-display text-2xl sm:text-4xl font-extrabold text-[#0a0a0b] tracking-tight">
                    Heart Neuro · Sensory-First Compatibility
                  </h2>
                  <p className="text-sm text-[#52525b]">
                    Sole Product Designer &amp; Developer · 8-Vector Neurodivergent Dating System
                  </p>
                </div>
                <a
                  href="https://heartneuro.love"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0a0a0b] hover:text-[#ff4d00] whitespace-nowrap shrink-0 transition-colors"
                >
                  <span>heartneuro.love</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-13 gap-6 items-stretch">
                <div className="lg:col-span-5 min-w-0 rounded-xl bg-white border border-black/10 p-5 sm:p-6 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="text-xs font-mono font-semibold text-[#52525b]">
                      Architectural Thesis
                    </div>
                    <ul className="space-y-3 text-sm text-[#52525b]">
                      <li>
                        <span className="font-semibold text-[#0a0a0b]">× Generic Swipe Apps:</span> Bio
                        stickers induce swipe-burnout and Rejection Sensitive Dysphoria.
                      </li>
                      <li>
                        <span className="font-semibold text-[#ff4d00]">+ 8-Vector Sensory Matching:</span>{' '}
                        Pairs members via sound, light, touch, crowd thresholds, and neuro-type.
                      </li>
                      <li>
                        <span className="font-semibold text-[#ff4d00]">+ 60-Min Timer &amp; Parallel Play:</span>{' '}
                        Code-enforced boundaries relieving social stamina anxiety.
                      </li>
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenStudy(FEATURED_CASE_STUDIES[0])}
                    className="w-full py-2.5 px-4 rounded-full border border-black/15 bg-[#f8f8f6] hover:bg-[#0a0a0b] hover:text-white text-xs font-semibold text-[#0a0a0b] inline-flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <span>Inspect Live App UI Screens</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="lg:col-span-8 min-w-0 flex flex-col justify-between space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {HEART_NEURO_VECTORS.map((vec, i) => {
                      const isSelected = selectedVectorIdx === i;
                      return (
                        <button
                          key={vec.title}
                          type="button"
                          onClick={() => {
                            ensureEntryAudio();
                            soundEngine.playClick();
                            setSelectedVectorIdx(i);
                          }}
                          className={`text-left p-4 rounded-xl border transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                            isSelected
                              ? 'bg-white border-[#ff4d00] shadow-xs -translate-y-0.5'
                              : 'bg-white/80 border-black/10 hover:bg-white hover:border-black/25 hover:-translate-y-0.5'
                          }`}
                        >
                          <div className="text-xs font-bold text-[#0a0a0b]">{vec.title}</div>
                          <div className="text-xs text-[#52525b] mt-1 leading-snug">{vec.desc}</div>
                        </button>
                      );
                    })}
                  </div>

                  <div
                    key={selectedVectorIdx}
                    className="atelier-panel-swap p-4 rounded-xl bg-white border border-black/10 text-xs sm:text-sm text-[#3f3f46] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-semibold text-[#ff4d00]">
                        {HEART_NEURO_VECTORS[selectedVectorIdx].title}:
                      </span>{' '}
                      {HEART_NEURO_VECTORS[selectedVectorIdx].detail}
                    </div>
                    <span className="text-[11px] font-mono text-[#71717a] whitespace-nowrap shrink-0 tabular-nums">
                      Vector 0{selectedVectorIdx + 1} / 08
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </RevealBlock>
        </section>

        {/* SECTION 4: INTEGRATED CURRICULUM VITAE LEDGER & AR QR STAGE */}
        <section
          id="cv-dossier"
          className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-16 sm:py-24 border-b border-black/10 scroll-mt-20 space-y-14 sm:space-y-16"
        >
          {/* Profile Masthead + Monogram Motion / AR QR Split */}
          <RevealBlock reducedMotion={reducedMotion}>
            <div className="grid grid-cols-1 lg:grid-cols-13 gap-8 lg:gap-10 items-stretch">
              <div className="lg:col-span-8 min-w-0 flex flex-col justify-between space-y-6">
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border border-black/15 bg-white shrink-0">
                      <img
                        src="./assets/cv/cv_img_9.jpg"
                        alt="Jonathan Coke portrait"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs font-mono font-semibold text-[#ff4d00]">
                        03 / Curriculum Vitae · Integrated Dossier
                      </p>
                      <h2 className="font-architectural-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0a0a0b]">
                        Jonathan Coke
                      </h2>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#52525b]">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#71717a] shrink-0" />
                          Wembley, London, UK
                        </span>
                        <span aria-hidden="true">·</span>
                        <a
                          href="https://heartneuro.love"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-[#ff4d00] hover:underline"
                        >
                          heartneuro.love
                        </a>
                        <span aria-hidden="true">·</span>
                        <a
                          href={CREATOR_PROFILE.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-[#0a0a0b] hover:text-[#ff4d00] transition-colors"
                        >
                          linkedin.com/in/jonnycoke
                        </a>
                        <span aria-hidden="true">·</span>
                        <a
                          href="https://jonnycoke.com/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-[#0a0a0b] hover:text-[#ff4d00] transition-colors"
                        >
                          jonnycoke.com
                        </a>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-[#52525b] leading-relaxed max-w-3xl">
                    {CREATOR_PROFILE.bio}
                  </p>
                </div>

                {/* Recruiter Action & Direct Contact Row */}
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <a
                    href={CREATOR_PROFILE.designedCvUrl}
                    download="Jonny_Coke_Curriculum_Vitae.pdf"
                    onClick={() => {
                      ensureEntryAudio();
                      soundEngine.playClick();
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0a0a0b] hover:bg-[#ff4d00] text-white text-xs font-semibold transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download 4-Page PDF CV</span>
                  </a>

                  <a
                    href={CREATOR_PROFILE.plainTextCvUrl}
                    download="Jonathan_Coke_Plain_Text_CV.pdf"
                    onClick={() => {
                      ensureEntryAudio();
                      soundEngine.playClick();
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-black/15 bg-white hover:border-[#ff4d00] text-[#0a0a0b] hover:text-[#ff4d00] text-xs font-semibold transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Plain-Text / ATS CV</span>
                  </a>

                  <a
                    href="./portfolio/Jonny_Coke_Portfolio_2026.pdf"
                    download="Jonny_Coke_Portfolio_2026.pdf"
                    onClick={() => {
                      ensureEntryAudio();
                      soundEngine.playClick();
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#ff4d00] hover:bg-[#0a0a0b] text-white text-xs font-semibold transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Print-Ready Portfolio PDF</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopy('email', 'info@jonnycoke.com')}
                    className="px-4 py-2.5 rounded-full border border-black/15 bg-white hover:border-[#ff4d00] text-[#0a0a0b] text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    {copiedField === 'email' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Mail className="w-3.5 h-3.5 text-[#71717a]" />
                    )}
                    <span>{copiedField === 'email' ? 'Copied Email' : 'info@jonnycoke.com'}</span>
                    <Copy className="w-3 h-3 text-[#71717a]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy('phone', '07886 006469')}
                    className="px-4 py-2.5 rounded-full border border-black/15 bg-white hover:border-[#ff4d00] text-[#0a0a0b] text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer tabular-nums"
                  >
                    {copiedField === 'phone' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Phone className="w-3.5 h-3.5 text-[#71717a]" />
                    )}
                    <span>{copiedField === 'phone' ? 'Copied' : '07886 006469'}</span>
                  </button>
                </div>
              </div>

              {/* Fibonacci 5 Columns: Dietetics Today AR Edition & AR QR Plate */}
              <div className="lg:col-span-5 min-w-0 flex">
                <div className="w-full min-w-0 rounded-2xl border border-black/10 bg-white p-4 sm:p-5 flex flex-col justify-between gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-mono text-[#52525b] tabular-nums">
                      Dietetics Today AR &amp; QR
                    </span>
                    <div className="flex items-center gap-1 p-1 rounded-full bg-[#f8f8f6] border border-black/10">
                      <button
                        type="button"
                        onClick={() => {
                          ensureEntryAudio();
                          soundEngine.playClick();
                          setHeroStageTab('motion');
                        }}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          heroStageTab === 'motion'
                            ? 'bg-[#0a0a0b] text-white'
                            : 'text-[#52525b] hover:text-[#0a0a0b]'
                        }`}
                      >
                        DT AR Film
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          ensureEntryAudio();
                          soundEngine.playClick();
                          setHeroStageTab('qr');
                        }}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1 ${
                          heroStageTab === 'qr'
                            ? 'bg-[#0a0a0b] text-white'
                            : 'text-[#52525b] hover:text-[#0a0a0b]'
                        }`}
                      >
                        <QrCode className="w-3 h-3" />
                        <span>AR QR</span>
                      </button>
                    </div>
                  </div>

                  {heroStageTab === 'motion' ? (
                    <a
                      key="stage-motion"
                      href="https://www.youtube.com/shorts/FWwvsqd4Gcg"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        ensureEntryAudio();
                        soundEngine.playClick();
                      }}
                      className="atelier-panel-swap relative w-full min-w-0 h-[210px] sm:h-[230px] lg:flex-1 rounded-xl overflow-hidden border border-black/10 bg-[#0a0a0b] text-left cursor-pointer group/video focus-visible:outline-2 focus-visible:outline-[#ff4d00]"
                    >
                      <img
                        src="./portfolio/pages/page_02.png"
                        alt="Dietetics Today Augmented Reality Cover"
                        className="absolute inset-0 w-full h-full object-cover object-top opacity-45"
                        referrerPolicy="no-referrer"
                      />
                      <iframe
                        src="https://www.youtube.com/embed/FWwvsqd4Gcg?autoplay=1&mute=1&loop=1&playlist=FWwvsqd4Gcg&playsinline=1&controls=0&rel=0&modestbranding=1"
                        title="Dietetics Today Augmented Reality Cover Demonstration"
                        className="absolute inset-0 w-full h-full border-0 pointer-events-none scale-[1.08] transition-transform duration-700 ease-out group-hover/video:scale-[1.12]"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                      <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-3 text-white">
                        <div className="min-w-0">
                          <div className="text-[11px] font-medium text-orange-200 truncate">
                            Dietetics Today · YouTube Shorts
                          </div>
                          <div className="text-sm font-semibold mt-0.5 truncate">
                            Watch Sector-First AR Magazine
                          </div>
                        </div>
                        <span className="w-9 h-9 rounded-full bg-white/15 border border-white/30 flex items-center justify-center shrink-0 group-hover/video:bg-[#ff4d00] group-hover/video:border-[#ff4d00] transition-colors">
                          <ExternalLink className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </a>
                  ) : (
                    <div
                      key="stage-qr"
                      className="atelier-panel-swap w-full min-w-0 min-h-[210px] lg:flex-1 rounded-xl border border-black/10 bg-[#f8f8f6] p-5 flex flex-col items-center justify-center text-center"
                    >
                      <div className="p-2.5 rounded-xl border border-black/10 bg-white mb-3">
                        {qrCodeUrl ? (
                          <img
                            src={qrCodeUrl}
                            alt="QR Code for Jonathan Coke 3D AR Portfolio"
                            className="w-28 h-28 object-contain"
                          />
                        ) : (
                          <div className="w-28 h-28 bg-black/5 rounded-lg animate-pulse" />
                        )}
                      </div>
                      <div className="text-sm font-semibold text-[#ff4d00]">
                        3D AR Experience · Scan with Phone
                      </div>
                      <p className="text-xs text-[#52525b] mt-1">
                        Synced with CV Page 1 · jonnycoke.com
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </RevealBlock>

          {/* Key Career Achievements Ledger */}
          <RevealBlock reducedMotion={reducedMotion}>
            <div className="rounded-2xl border border-black/10 bg-white p-6 sm:p-8 space-y-4">
              <div className="text-xs font-mono font-semibold text-[#52525b]">
                Key Career Achievements
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                {KEY_ACHIEVEMENTS.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3 py-2 border-b border-black/10">
                    <span className="font-bold text-sm leading-6 shrink-0 text-[#ff4d00]">+</span>
                    <p className="text-sm text-[#52525b] leading-relaxed">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </RevealBlock>

          {/* Interactive 10-Role Experience Timeline */}
          <RevealBlock reducedMotion={reducedMotion}>
            <div className="space-y-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                  <p className="text-xs font-mono font-semibold text-[#ff4d00] tabular-nums">
                    2014 – Present
                  </p>
                  <h3 className="font-architectural-display text-2xl sm:text-3xl font-extrabold text-[#0a0a0b] tracking-tight mt-1">
                    Professional Experience &amp; Leadership
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-1 p-1 bg-white rounded-full border border-black/10 self-start md:self-auto">
                  {[
                    { id: 'all', label: 'All Roles (10)' },
                    { id: 'leadership', label: 'Leadership & Product' },
                    { id: 'global_civic', label: 'Global & Civic' },
                    { id: 'editorial_brand', label: 'Editorial & Brand' },
                  ].map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        ensureEntryAudio();
                        soundEngine.playClick();
                        setActiveRoleFilter(tab.id as typeof activeRoleFilter);
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                        activeRoleFilter === tab.id
                          ? 'bg-[#0a0a0b] text-white'
                          : 'text-[#52525b] hover:text-[#0a0a0b]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-black/10 border-t border-b border-black/10">
                {filteredRoles.map(role => {
                  const isOpen = !!expandedRoles[role.id];
                  return (
                    <div key={role.id} className="py-5 sm:py-6 transition-colors">
                      <button
                        type="button"
                        onClick={() => {
                          ensureEntryAudio();
                          soundEngine.playClick();
                          setExpandedRoles(prev => ({ ...prev, [role.id]: !prev[role.id] }));
                        }}
                        className="w-full text-left flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer group"
                      >
                        <div>
                          <h4 className="text-base sm:text-lg font-bold text-[#0a0a0b] group-hover:text-[#ff4d00] transition-colors">
                            {role.title}
                          </h4>
                          <div className="text-sm font-semibold text-[#52525b] mt-0.5">
                            {role.organisation}
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-xs text-[#71717a] shrink-0">
                          <span className="tabular-nums font-mono">
                            {role.period} · {role.location}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-[#71717a] transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-[#ff4d00]' : ''
                            }`}
                          />
                        </div>
                      </button>

                      <div
                        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <div className="overflow-hidden">
                          <ul className="mt-4 pl-4 space-y-2 text-sm text-[#52525b]">
                            {role.bullets.map((b, i) => (
                              <li key={i} className="leading-relaxed flex items-start gap-2.5">
                                <span className="text-[#ff4d00] font-bold">·</span>
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-8 border-t border-black/10 space-y-4">
                <div className="text-xs font-mono font-semibold text-[#52525b]">
                  Earlier Career &amp; Select Projects · 1998 – 2013
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 text-sm">
                  {EARLIER_CAREER.map(item => (
                    <div
                      key={`${item.org}-${item.period}`}
                      className="flex flex-wrap items-baseline justify-between gap-2 py-1.5 border-b border-black/[0.06]"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-[#0a0a0b]">{item.org}</span>
                        <span className="text-[#71717a] mx-1.5" aria-hidden="true">·</span>
                        <span className="text-[#52525b]">{item.role}</span>
                      </div>
                      <span className="font-mono text-xs text-[#71717a] tabular-nums shrink-0">
                        {item.period}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </RevealBlock>
        </section>

        {/* SECTION 5: CAPABILITIES & ACADEMIC CREDENTIALS */}
        <section
          id="cv-capabilities"
          className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-16 sm:py-24 scroll-mt-20 space-y-12"
        >
          <RevealBlock reducedMotion={reducedMotion}>
            <div className="space-y-8">
              <div>
                <p className="text-xs font-mono font-semibold text-[#ff4d00]">
                  04 / Craft &amp; Technical Architecture
                </p>
                <h2 className="font-architectural-display text-3xl sm:text-4xl font-extrabold text-[#0a0a0b] tracking-tight mt-1">
                  Core Expertise &amp; Academic Credentials
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {CREATOR_PROFILE.skills.map(skill => (
                  <div
                    key={skill.category}
                    className="p-6 sm:p-7 rounded-2xl border border-black/10 bg-white space-y-3"
                  >
                    <h3 className="text-sm font-bold text-[#0a0a0b]">{skill.category}</h3>
                    <p className="text-sm text-[#52525b] leading-relaxed">
                      {skill.items.join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </RevealBlock>

          <RevealBlock reducedMotion={reducedMotion}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-6 rounded-2xl border border-black/10 bg-white space-y-1.5">
                <div className="text-sm font-bold text-[#0a0a0b]">BA (Hons) Graphic Design</div>
                <div className="text-xs text-[#71717a] font-mono tabular-nums">
                  University of Bedfordshire (2001 – 2005)
                </div>
              </div>
              <div className="p-6 rounded-2xl border border-black/10 bg-white space-y-1.5">
                <div className="text-sm font-bold text-[#0a0a0b]">
                  BTEC National Diploma in Graphic Design
                </div>
                <div className="text-xs text-[#71717a] font-mono tabular-nums">
                  Camberwell College of Art (1996 – 1998)
                </div>
              </div>
              <div className="p-6 rounded-2xl border border-black/10 bg-white space-y-1.5">
                <div className="text-sm font-bold text-[#0a0a0b]">GNVQ Graphic Design</div>
                <div className="text-xs text-[#71717a] font-mono tabular-nums">
                  Uxbridge College (1995 – 1996)
                </div>
              </div>
              <div className="p-6 rounded-2xl border border-[#ff4d00]/30 bg-gradient-to-br from-white to-[#fff4ee] space-y-1.5">
                <div className="text-sm font-bold text-[#ff4d00]">PPA Awards Recognition</div>
                <div className="text-xs text-[#52525b]">
                  Finalist: Cover of the Year (Business, 2017) &amp; Membership Magazine of the Year (2016)
                </div>
              </div>
            </div>
          </RevealBlock>
        </section>

        {/* SECTION 6: UX ARCHITECTURE — DELIBERATE FRICTION AS STRATEGY */}
        <section
          id="cv-ux-rationale"
          data-skip-trap="true"
          className="border-t border-black/10 bg-white/70"
        >
          <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-16 sm:py-20 space-y-10">
            <RevealBlock reducedMotion={reducedMotion}>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
                <div className="lg:col-span-7 space-y-2">
                  <p className="text-xs font-mono font-semibold text-[#ff4d00]">
                    05 / Interaction Strategy &amp; Entry Architecture
                  </p>
                  <h2
                    style={{ textWrap: 'balance' }}
                    className="font-architectural-display text-3xl sm:text-4xl font-extrabold text-[#0a0a0b] tracking-tight"
                  >
                    Deliberate Friction as Architecture
                  </h2>
                </div>
                <p className="lg:col-span-5 text-sm text-[#52525b] leading-relaxed">
                  Rather than treating portfolio access as a passive default, this site uses deliberate friction to qualify attention and structure user intent before the full archive opens.
                </p>
              </div>
            </RevealBlock>

            <RevealBlock reducedMotion={reducedMotion}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 border-t border-b border-black/10 py-8 md:divide-x md:divide-black/10">
                <div className="md:pr-8 space-y-2.5">
                  <div className="font-mono text-xs font-semibold text-[#ff4d00] tabular-nums">
                    01 · Fast Two-Click Entry
                  </div>
                  <h3 className="text-base font-bold text-[#0a0a0b]">
                    Executive Bypass Without Dead Ends
                  </h3>
                  <p className="text-sm text-[#52525b] leading-relaxed">
                    Part of the intentional pattern of three: time-pressed hiring managers and creative directors can step straight past the interactive sequence in two deliberate clicks. Friction is offered as an opt-in lens, never a barrier to evaluation.
                  </p>
                </div>

                <div className="md:px-8 space-y-2.5">
                  <div className="font-mono text-xs font-semibold text-[#ff4d00] tabular-nums">
                    02 · Three-Step Gamified Funnel
                  </div>
                  <h3 className="text-base font-bold text-[#0a0a0b]">
                    Orientation, Challenge &amp; Clearance
                  </h3>
                  <p className="text-sm text-[#52525b] leading-relaxed">
                    Visitors who stay inside the experience progress through three purposeful stages—turning passive scrolling into active evaluation. By the time the case studies open, portfolio access is a conscious choice rather than an accidental click.
                  </p>
                </div>

                <div className="md:pl-8 space-y-2.5">
                  <div className="font-mono text-xs font-semibold text-[#ff4d00] tabular-nums">
                    03 · Paced Filters &amp; Design Tests
                  </div>
                  <h3 className="text-base font-bold text-[#0a0a0b]">
                    Intentional Gates, Not Technical Bugs
                  </h3>
                  <p className="text-sm text-[#52525b] leading-relaxed">
                    The graphic design tests and four-second skip thresholds are calibrated behavioral filters. They interrupt reflex skimming, demonstrate applied design craft inside the navigation itself, and engage visitors who care about how visual systems work.
                  </p>
                </div>
              </div>
            </RevealBlock>

            <RevealBlock reducedMotion={reducedMotion}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#52525b]">
                <span className="leading-relaxed">
                  Outcome: navigation serves as the portfolio&apos;s first case study—filtering casual skimmers while delivering focused readers into the archive with clear intent.
                </span>
                <span className="font-mono text-[#71717a] shrink-0">
                  Pattern of Three · Opt-In Depth
                </span>
              </div>
            </RevealBlock>
          </div>
        </section>
      </main>

      {/* QUIET ARCHITECTURAL FOOTER */}
      <footer className="border-t border-black/10 bg-white py-12">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6 text-xs text-[#71717a]">
          <div className="flex items-center gap-3.5">
            <img
              src="./image.png?v=3"
              alt="JC Logo"
              className="w-6 h-8 object-contain"
              referrerPolicy="no-referrer"
            />
            <div className="space-y-0.5">
              <div className="font-architectural-display text-sm font-bold text-[#0a0a0b]">jonnycoke.com</div>
              <div>Wembley, London, UK · info@jonnycoke.com · 07886 006469</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <a
              href={CREATOR_PROFILE.designedCvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0a0a0b] hover:text-[#ff4d00] font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>4-Page CV PDF</span>
            </a>
            <a
              href={CREATOR_PROFILE.plainTextCvUrl}
              download="Jonathan_Coke_Plain_Text_CV.pdf"
              className="text-[#0a0a0b] hover:text-[#ff4d00] font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Plain-Text CV</span>
            </a>
            <a
              href="./portfolio/Jonny_Coke_Portfolio_2026.pdf"
              download="Jonny_Coke_Portfolio_2026.pdf"
              className="text-[#0a0a0b] hover:text-[#ff4d00] font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Print Portfolio PDF (2026)</span>
            </a>
            <a
              href={CREATOR_PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0a0a0b] hover:text-[#ff4d00] font-semibold transition-colors"
            >
              LinkedIn
            </a>
            <a
              href="https://heartneuro.love"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0a0a0b] hover:text-[#ff4d00] font-semibold transition-colors"
            >
              heartneuro.love
            </a>
            <a
              href="https://jonnycoke.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0a0a0b] hover:text-[#ff4d00] font-semibold transition-colors"
            >
              jonnycoke.com
            </a>
            {activeSeasonId && activeSeasonId !== 'none' && onToggleSeasonal && (
              <button
                type="button"
                data-skip-trap="true"
                onClick={onToggleSeasonal}
                aria-pressed={seasonalEnabled}
                title={seasonWindowLabel ? `Seasonal theme active ${seasonWindowLabel}` : 'Toggle seasonal atmosphere'}
                className="text-[#52525b] hover:text-[#ff4d00] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#ff4d00]"
              >
                {activeSeasonId === 'winter' ? (
                  <Snowflake className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {seasonLabel || 'Seasonal'}: {seasonalEnabled ? 'On' : 'Off'}
                </span>
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* EXHIBITION LIGHTBOX MODAL (MULTI-SLIDE & VIDEO VIEWER) */}
      {activeCaseStudy && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveCaseStudy(null)}
          className="fixed inset-0 z-[70] bg-black/75 flex items-center justify-center p-2.5 sm:p-6 overflow-x-hidden"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="atelier-modal-in max-w-4xl w-full min-w-0 bg-white border border-black/15 rounded-2xl shadow-2xl overflow-hidden text-[#0a0a0b] max-h-[92vh] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-black/10 gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-mono font-semibold text-[#ff4d00]">
                  {activeCaseStudy.indexNum} · {activeCaseStudy.discipline} · {activeCaseStudy.timeframe}
                </div>
                <h3 className="font-architectural-display text-base sm:text-xl font-extrabold text-[#0a0a0b] mt-0.5 break-words">
                  {activeCaseStudy.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveCaseStudy(null)}
                className="p-2 rounded-full text-[#71717a] hover:text-[#0a0a0b] hover:bg-black/5 transition-colors cursor-pointer shrink-0"
                aria-label="Close case study modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="overflow-y-auto overflow-x-hidden p-4 sm:p-6 space-y-6">
              {(() => {
                const slides = activeCaseStudy.gallerySlides;
                const currentSlide = slides[activeSlideIdx] || slides[0];
                const resolvedImageUrl =
                  currentSlide?.imageUrl ?? (activeSlideIdx === 0 ? activeCaseStudy.imageUrl : undefined);
                return (
                  <div className="space-y-3">
                    <div
                      key={`${activeCaseStudy.id}-${activeSlideIdx}`}
                      className="atelier-panel-swap rounded-xl overflow-hidden border border-black/10 bg-[#0a0a0b] aspect-[16/9]"
                    >
                      {currentSlide?.embedUrl ? (
                        <div className="w-full h-full flex items-center justify-center bg-[#0a0a0b]">
                          <iframe
                            key={currentSlide.embedUrl}
                            src={currentSlide.embedUrl}
                            title={currentSlide.label || activeCaseStudy.title}
                            className="w-full max-w-[340px] h-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                          />
                        </div>
                      ) : currentSlide?.videoUrl ? (
                        <video
                          key={currentSlide.videoUrl}
                          src={currentSlide.videoUrl}
                          controls
                          autoPlay
                          muted
                          loop
                          playsInline
                          className="w-full h-full object-contain bg-black"
                        />
                      ) : resolvedImageUrl ? (
                        <img
                          src={resolvedImageUrl}
                          alt={currentSlide?.label || activeCaseStudy.title}
                          className="w-full h-full object-contain bg-[#0a0a0b]"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="relative w-full h-full bg-[#0e1116] flex flex-col items-center justify-center p-8 text-center text-white overflow-hidden">
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 400 240"
                            className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
                          >
                            <circle
                              cx="200"
                              cy="120"
                              r="78"
                              fill="none"
                              stroke={activeCaseStudy.specimenPlate?.accentHex || '#ff4d00'}
                              strokeWidth="14"
                            />
                            <rect
                              x="96"
                              y="108"
                              width="208"
                              height="24"
                              rx="2"
                              fill="#003688"
                            />
                          </svg>
                          <div className="relative z-10 space-y-3 max-w-lg">
                            <div
                              className="text-xs font-mono tracking-wide font-semibold"
                              style={{ color: activeCaseStudy.specimenPlate?.accentHex || '#ff4d00' }}
                            >
                              {activeCaseStudy.specimenPlate?.subhead || activeCaseStudy.organisation}
                            </div>
                            <div className="font-architectural-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
                              {activeCaseStudy.specimenPlate?.masthead || activeCaseStudy.title}
                            </div>
                            <p className="text-xs sm:text-sm font-mono text-white/75">
                              {activeCaseStudy.specimenPlate?.specLine || activeCaseStudy.discipline}
                            </p>
                            {activeCaseStudy.externalUrl && (
                              <div className="pt-2">
                                <a
                                  href={activeCaseStudy.externalUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-[#0a0a0b] hover:bg-[#ff4d00] hover:text-white text-xs font-semibold transition-colors"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  <span>Open Official TfL Issue 25 PDF</span>
                                </a>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {slides.length > 1 && (
                      <div className="flex flex-wrap items-center gap-2">
                        {slides.map((s, idx) => (
                          <button
                            key={s.label}
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              setActiveSlideIdx(idx);
                            }}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                              activeSlideIdx === idx
                                ? 'bg-[#0a0a0b] text-white border-[#0a0a0b]'
                                : 'bg-[#f8f8f6] text-[#52525b] border-black/10 hover:border-black/30'
                            }`}
                          >
                            {idx + 1}. {s.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 p-4 rounded-xl bg-[#f8f8f6] border border-black/10">
                {activeCaseStudy.metrics.map(m => (
                  <div key={m.label} className="min-w-0">
                    <div className="text-sm sm:text-base font-bold text-[#0a0a0b] tabular-nums break-words">{m.value}</div>
                    <div className="text-xs text-[#71717a]">{m.label}</div>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                {activeCaseStudy.uxChallenge && activeCaseStudy.uxProcess && activeCaseStudy.uxOutcome && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-[#f8f8f6] border border-black/10 space-y-1">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#71717a] font-semibold">
                        01 · Challenge
                      </div>
                      <p className="text-xs text-[#3f3f46] leading-relaxed">{activeCaseStudy.uxChallenge}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#fff6f2] border border-[#ff4d00]/25 space-y-1">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#ff4d00] font-semibold">
                        02 · Lead UX Approach
                      </div>
                      <p className="text-xs text-[#3f3f46] leading-relaxed">{activeCaseStudy.uxProcess}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-600/25 space-y-1">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 font-semibold">
                        03 · Outcome
                      </div>
                      <p className="text-xs text-[#3f3f46] leading-relaxed">{activeCaseStudy.uxOutcome}</p>
                    </div>
                  </div>
                )}

                <p className="text-sm text-[#3f3f46] leading-relaxed">{activeCaseStudy.summary}</p>
                <ul className="space-y-2 pt-2 border-t border-black/10 text-sm text-[#52525b]">
                  {activeCaseStudy.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#ff4d00] font-bold">+</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Footer */}
            <div className="px-4 sm:px-6 py-4 border-t border-black/10 bg-[#f8f8f6] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const idx = FEATURED_CASE_STUDIES.findIndex(s => s.id === activeCaseStudy.id);
                    const prev =
                      FEATURED_CASE_STUDIES[
                        (idx - 1 + FEATURED_CASE_STUDIES.length) % FEATURED_CASE_STUDIES.length
                      ];
                    handleOpenStudy(prev);
                  }}
                  className="px-3.5 py-1.5 rounded-full border border-black/15 bg-white hover:border-black/35 text-xs font-semibold text-[#0a0a0b] inline-flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const idx = FEATURED_CASE_STUDIES.findIndex(s => s.id === activeCaseStudy.id);
                    const next = FEATURED_CASE_STUDIES[(idx + 1) % FEATURED_CASE_STUDIES.length];
                    handleOpenStudy(next);
                  }}
                  className="px-3.5 py-1.5 rounded-full border border-black/15 bg-white hover:border-black/35 text-xs font-semibold text-[#0a0a0b] inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Next Work</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 max-w-full">
                {onSkipToPortfolio && (
                  <button
                    type="button"
                    data-skip-trap="true"
                    onClick={() => {
                      const targetId = activeCaseStudy.portfolioProjectId;
                      setActiveCaseStudy(null);
                      onSkipToPortfolio(targetId);
                    }}
                    className="px-4 py-2 rounded-full border border-black/20 bg-white hover:bg-[#ff4d00] hover:border-[#ff4d00] text-[#0a0a0b] hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 sm:whitespace-nowrap max-w-full transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>Inspect Full Interactive Case Study →</span>
                  </button>
                )}

                {activeCaseStudy.secondaryExternalUrl && (
                  <a
                    href={activeCaseStudy.secondaryExternalUrl.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-skip-trap="true"
                    className="px-4 py-2 rounded-full border border-black/15 bg-white hover:border-[#ff4d00] text-[#0a0a0b] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <Play className="w-3.5 h-3.5 text-[#ff4d00]" />
                    <span>{activeCaseStudy.secondaryExternalUrl.label}</span>
                  </a>
                )}

                {activeCaseStudy.externalUrl && (
                  <a
                    href={activeCaseStudy.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-skip-trap="true"
                    className="px-4 py-2 rounded-full bg-[#0a0a0b] hover:bg-[#ff4d00] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                  >
                    {activeCaseStudy.videoUrl || activeCaseStudy.previewEmbedUrl ? (
                      <Play className="w-3.5 h-3.5" />
                    ) : (
                      <ExternalLink className="w-3.5 h-3.5" />
                    )}
                    <span>Open Live Deliverable</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
