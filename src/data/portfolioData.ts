import mockupHeartNeuro from '../assets/images/mockup_heartneuro_ux.jpg';
import mockupDieteticsAR from '../assets/images/mockup_dietetics_ar_bda_1796769001912.jpg';
import mockupCommonwealth from '../assets/images/mockup_commonwealth_nomore_1796769002285.jpg';
import mockupTflAccess from '../assets/images/mockup_tfl_accessible_ux_1796769001984.jpg';
import mockupGeoscientistPPA from '../assets/images/mockup_geoscientist_ppa_ux.jpg';

export const LEAD_MOCKUP_IMAGES = {
  heartneuro: mockupHeartNeuro,
  dieteticsToday: mockupDieteticsAR,
  commonwealth: mockupCommonwealth,
  tfl: mockupTflAccess,
  geoscientist: mockupGeoscientistPPA,
};

export interface PortfolioArtworkPiece {
  id: string;
  title: string;
  filename: string;
  category: string;
  dimensions: string;
  description: string;
  previewUrl: string;
  videoUrl?: string;
  specs?: string[];
}

export interface LeadUxCaseStudy {
  roleScope: string;
  challenge: string;
  uxApproach: string;
  outcome: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  organisation: string;
  category: string;
  unlockScore: number;
  harmonicTier: number;
  isLeadShowcase?: boolean;
  mockupImage?: string;
  leadCaseStudy?: LeadUxCaseStudy;
  subtitle: string;
  summary: string;
  keyHighlights: string[];
  externalUrl?: string;
  sampleUrl?: string;
  videoUrl?: string;
  additionalUrls?: { label: string; url: string }[];
  tags: string[];
  color: string;
  accentColor: string;
  featuredQuote?: string;
  metrics?: { label: string; value: string }[];
  timeframe?: string;
  isPlaceholder?: boolean;
  artworkPieces?: PortfolioArtworkPiece[];
  coverImage?: string;
}

export interface AuthenticSubpageImage {
  id: string;
  title: string;
  sourcePage: string;
  sourceUrl: string;
  imageUrl: string;
  videoUrl?: string;
  isVideo?: boolean;
  pdfUrl?: string;
  category: string;
  description: string;
}

export const AUTHENTIC_JONNYCOKE_IMAGES: AuthenticSubpageImage[] = [
  {
    id: 'dt-ar-cover',
    title: 'Dietetics Today Augmented Reality Cover (BDA)',
    sourcePage: 'Dietetics Today AR Publication Suite (Century One & BDA)',
    sourceUrl: 'https://www.youtube.com/shorts/FWwvsqd4Gcg',
    imageUrl: './portfolio/pages/page_02.png',
    videoUrl: 'https://www.youtube.com/shorts/FWwvsqd4Gcg',
    isVideo: true,
    category: 'Augmented Reality & Publishing',
    description: 'The UK trade union and membership publishing sector’s first-ever Augmented Reality magazine cover, engineered by Jonny Coke with Blippar. Scanning the physical cover activates 3D planetary models, video playback, and live digital resources.',
  },
  {
    id: 'geo-mag-cover',
    title: 'Geoscientist Magazine Cover (PPA Cover of the Year Nominee)',
    sourcePage: 'Geological Society Fellowship Archive (May 2017 Vol 27 No 4 - PPA Cover of the Year Nominee)',
    sourceUrl: './assets/aistudio/IMG_5996_7f12e8e4.jpeg',
    imageUrl: './assets/aistudio/IMG_5996_7f12e8e4.jpeg',
    category: 'Scientific Publishing & Editorial Art Direction',
    description: 'PPA Award Cover of the Year nominated flagship fellowship publication cover of the Geological Society of London ("Blowing hot & cold: The history of climate-change science from 1750 to the dawn of the 20th Century", Vol 27 No 4, May 2017). Solely art-directed and typeset by Jonny Coke.',
  },
  {
    id: 'brent-shisha-campaign',
    title: 'Brent Council "Shisha: The Facts" Public Health Campaign',
    sourcePage: 'Brent Council Public Health A5 Leaflet Archive (Ref: 7904_v12)',
    sourceUrl: './assets/aistudio/7904_Shisha_Leaflet_A5_v12_0497d3ed.pdf',
    imageUrl: './assets/aistudio/shisha_campaign_cover.png',
    pdfUrl: './assets/aistudio/7904_Shisha_Leaflet_A5_v12_0497d3ed.pdf',
    category: 'Civic Communications & Public Health',
    description: 'High-impact public health campaign dispelling shisha smoke toxicity myths ("The Fact, Shisha as addictive and toxic as cigarettes - Shisha smoked for 45 minutes = 100 cigarettes worth of smoke") for 330,000+ residents in London Borough of Brent.',
  },
  {
    id: 'tfl-onroute-25',
    title: 'Transport for London · On Route (Issue 25 · Pages 22, 25, 30)',
    sourcePage: 'TfL Taxi & Private Hire Official Accessible Publication',
    sourceUrl: 'https://tfl.gov.uk/api/document/onrouteissue25.file?id=39f28cae-b1e2-48bd-9580-0eb6e77e83cd&type=document',
    imageUrl: './assets/tfl/onroute_25_p22.png',
    pdfUrl: 'https://tfl.gov.uk/api/document/onrouteissue25.file?id=39f28cae-b1e2-48bd-9580-0eb6e77e83cd&type=document',
    category: 'Public Transit & Accessible Documents',
    description: 'Hired as lead designer for the whole of TfL On Route Issue 25, collaborating closely with the Art Director and Editor. Responsible for the overall design of individual pages and spreads as well as compiling the full magazine—pages 22, 25 & 30 are featured here for their typography, vectors, and image manipulation.',
  },
  {
    id: 'drivewise-fleet-identity',
    title: 'DriveWise Automotive Fleet & Brand Identity System',
    sourcePage: 'Blaize Carr Holdings (Commercial Portfolio Archive)',
    sourceUrl: './portfolio/JCokePortfolio181219.pdf',
    imageUrl: './portfolio/JCokePortfolio181219.pdf',
    category: 'Fleet & Brand Architecture',
    description: 'Complete brand creation, vector logomark engineering, and vehicle livery for driver education network.',
  },
  {
    id: 'jetline-travel-brochure',
    title: 'Jetline Luxury Ocean Cruise Travel Publication',
    sourcePage: 'Jetline Cruise (Commercial Portfolio Archive)',
    sourceUrl: './portfolio/JCokePortfolio181219.pdf',
    imageUrl: './portfolio/JCokePortfolio181219.pdf',
    category: 'Travel Direct Marketing',
    description: 'Direct response national press advertising and multi-page worldwide luxury travel brochures.',
  },
  {
    id: 'msb-organic-packaging',
    title: 'MySheaButter Organic Cosmetics Jar Packaging & Label',
    sourcePage: 'My Shea Butter (Commercial Portfolio Archive)',
    sourceUrl: './portfolio/JCokePortfolio181219.pdf',
    imageUrl: './portfolio/JCokePortfolio181219.pdf',
    category: 'Packaging & E-Commerce',
    description: 'Tactile cosmetic jar label and botanical identity engineered for organic unrefined skincare.',
  },
  {
    id: 'cmd-childminder-signage',
    title: 'CMD Childcare Center Identity & Outdoor Signage',
    sourcePage: 'CMD Childcare (Commercial Portfolio Archive)',
    sourceUrl: './portfolio/JCokePortfolio181219.pdf',
    imageUrl: './portfolio/JCokePortfolio181219.pdf',
    category: 'Early Years Brand Identity',
    description: 'Protective, friendly brand identity and weatherproof outdoor signage for registered early years childcare.',
  },
  {
    id: 'dewalt-pos-display',
    title: 'DeWalt Woodridge Retail Point of Sale (POS) Display',
    sourcePage: 'Dragonfly Ventures / WIP (Howdens DeWalt Licensed Footwear)',
    sourceUrl: './assets/aistudio/image_6d5c3406.jpeg',
    imageUrl: './assets/aistudio/image_6d5c3406.jpeg',
    category: 'Retail Point-of-Sale & Brand Packaging',
    description: 'Point of sale display box and promotional header card for DeWalt Woodridge premium nubuck leather work boots (Special Purchase £41.99, Howdens trade merchant rollout).',
  },
  {
    id: 'daltec-minibar-label',
    title: 'DalTec Mini Light Bar Commercial Packaging Label',
    sourcePage: 'DalTec Ltd (Vehicle Warning Lighting & Electronics)',
    sourceUrl: './assets/aistudio/IMG_5997_142faf3b.jpeg',
    imageUrl: './assets/aistudio/IMG_5997_142faf3b.jpeg',
    category: 'Automotive Product Packaging & Technical Labelling',
    description: 'Technical commercial product label for DalTec Mini Light Bar vehicle warning beacon with ECE R65 compliance, amber LED specifications, and IP67 rating.',
  },
  {
    id: 'daltec-wide-label',
    title: 'DalTec Full-Size Light Bar Chassis & Packaging Label',
    sourcePage: 'DalTec Ltd (Vehicle Warning Lighting & Electronics)',
    sourceUrl: './assets/aistudio/IMG_5998_05c1c3c4.jpeg',
    imageUrl: './assets/aistudio/IMG_5998_05c1c3c4.jpeg',
    category: 'Automotive Warning Lighting Packaging',
    description: 'Wide-format technical packaging label engineered for DalTec full-size vehicle light bars, incorporating barcode whiteout window, voltage ratings, and thermal tolerance ranges.',
  },
  {
    id: 'brent-mag-reggae-roots',
    title: 'Your Brent Magazine Spread: "No Bass Like Home: Brent\'s Reggae Roots"',
    sourcePage: 'Brent Council (Your Brent Magazine Spring 2020 Issue)',
    sourceUrl: './assets/aistudio/IMG_6001_6f94d77f.jpeg',
    imageUrl: './assets/aistudio/IMG_6001_6f94d77f.jpeg',
    category: 'Civic Magazine Editorial Spreads',
    description: 'Double-page Arts & Culture editorial feature celebrating Brent\'s rich reggae music heritage for London Borough of Culture, profiling Lovers Rock icon Carroll Thompson, DJ Shy One, and Culture Fund initiatives.',
  },
  {
    id: 'brent-mag-grime-crime',
    title: 'Your Brent Magazine: "WANTED! For crimes against your streets"',
    sourcePage: 'Brent Council (Your Brent Magazine Spring 2020 Issue)',
    sourceUrl: './assets/aistudio/IMG_5999_15e8dad9.jpeg',
    imageUrl: './assets/aistudio/IMG_5999_15e8dad9.jpeg',
    category: 'Civic Enforcement & Environmental Campaign',
    description: 'High-impact civic enforcement feature and public awareness campaign tackling fly-tipping and grime crime across the borough, integrating CCTV appeal evidence and "Love Where You Live" municipal branding.',
  },
  {
    id: 'brent-mayor-wembley-tour',
    title: 'Mayor of Brent Exclusive Wembley Stadium Tour VIP Invitation',
    sourcePage: 'Brent Council (Office of the Mayor of Brent)',
    sourceUrl: './assets/aistudio/image_e4980fe9.png',
    imageUrl: './assets/aistudio/image_e4980fe9.png',
    category: 'Mayoral Ceremonial & VIP Event Collateral',
    description: 'Official ceremonial VIP invitation for Mayor of Brent Cllr Ernest Ezeajughi hosting an exclusive tour of Wembley Stadium, incorporating the iconic Wembley Arch photography, mayoral chains of office portrait, and Brent civic identity.',
  },
  {
    id: 'scope-ppa-finalist-showcase',
    title: 'Scope Magazine PPA Awards 2016 Finalist Editorial Presentation',
    sourcePage: 'Scope Magazine (Institute of Physics and Engineering in Medicine)',
    sourceUrl: './assets/aistudio/c7josnyu0aiyfrb_cd4a47ae.jpeg',
    imageUrl: './assets/aistudio/c7josnyu0aiyfrb_cd4a47ae.jpeg',
    category: 'PPA Award Finalist • Editorial & Digital Publishing',
    description: 'PPA Awards 2016 Finalist presentation for Membership Magazine of the Year: Scope March 2017 Vol 26 Issue 1, bridging printed tactile publication with digital iPad edition and high-density computing research articles.',
  },
  {
    id: 'scope-brachytherapy-showcase',
    title: 'Scope Magazine Brachytherapy Oncology Research Spread',
    sourcePage: 'Scope Magazine (Vol 26 Issue 4, December 2017)',
    sourceUrl: './assets/aistudio/drabsdcxuaazuza-1_6f3fa271.jpeg',
    imageUrl: './assets/aistudio/drabsdcxuaazuza-1_6f3fa271.jpeg',
    category: 'Clinical Oncology & Biomedical Layout',
    description: 'Flagship cover and double-page clinical spread on prostate brachytherapy practices and radiosensitivity models, engineered with accessible data tables and peer-reviewed clarity.',
  },
  {
    id: 'scope-year-of-eng-showcase',
    title: 'Scope Magazine "Year of Engineering" 3D Cover Feature',
    sourcePage: 'Scope Magazine (Vol 27 Issue 3, September 2018)',
    sourceUrl: './assets/aistudio/photo-7_56c88fea.jpg',
    imageUrl: './assets/aistudio/photo-7_56c88fea.jpg',
    category: '3D Concept Art Direction & Magazine Cover',
    description: 'Cover art direction for the UK national "Year of Engineering" initiative, featuring precision 3D interlocking mechanical gears for research, biomedical, and clinical engineering disciplines.',
  },
  {
    id: 'taxi-uber-pie-showcase',
    title: 'TAXI Magazine: "Shameless Uber Ramps Up The Licence Sweeteners"',
    sourcePage: 'TAXI Magazine (Licensed Taxi Drivers\' Association - Issue 417)',
    sourceUrl: './assets/aistudio/dch7rf8wsaevm06_85c7cf60.jpeg',
    imageUrl: './assets/aistudio/dch7rf8wsaevm06_85c7cf60.jpeg',
    category: 'Trade Union Satire & Tabloid Cover Art Direction',
    description: 'Front cover art direction and custom satirical cartoon of Uber CEO Dara Khosrowshahi crashing through a brick wall bearing an "Uber Pie" bribe, addressing London black cab licensing and Westminster policy.',
  },
  {
    id: 'taxi-congestion-crisis-showcase',
    title: 'TAXI Magazine: "Congestion Crisis Campaign Launch" & Mobile Van Fleet',
    sourcePage: 'TAXI Magazine (Licensed Taxi Drivers\' Association - Issues 380 & 381)',
    sourceUrl: './assets/aistudio/cwvknjkweaiiqfm-800x400_264d6cd2.jpeg',
    imageUrl: './assets/aistudio/cwvknjkweaiiqfm-800x400_264d6cd2.jpeg',
    category: 'Public Policy Campaign & Multi-Format Press Rollout',
    description: 'Integrated multimedia campaign launch pairing bi-weekly newspaper print distribution with mobile digital ad-van fleet across central London ("Congestion is Killing London - Keep London Alive").',
  },
  {
    id: 'taxi-pinocchio-meter-showcase',
    title: 'TAXI Magazine: "LTDA Demands Probe Into False Taximeter Evidence"',
    sourcePage: 'TAXI Magazine (Licensed Taxi Drivers\' Association - Issue 409)',
    sourceUrl: './assets/aistudio/blog-5-800x550_a6aa1a39.jpg',
    imageUrl: './assets/aistudio/blog-5-800x550_a6aa1a39.jpg',
    category: 'Investigative Editorial Cover & Photo Manipulation',
    description: 'Investigative newspaper front cover and interior double-page spread exposing TfL regulatory evidence and court testimony through iconic satirical photo-manipulation.',
  },
  {
    id: 'bch-exec-services-showcase',
    title: 'Executive Services London: "Accelerate YOUR Passion" Prestige Fleet Brochure',
    sourcePage: 'Blaize Carr Holdings (Executive Services London Ltd)',
    sourceUrl: './assets/aistudio/Blaaize_Carr-03_de6d5a0e.jpg',
    imageUrl: './assets/aistudio/Blaaize_Carr-03_de6d5a0e.jpg',
    category: 'Prestige Automotive & Corporate Publication Design',
    description: 'Prestige automotive hire brochure design for Executive Services London Ltd (Blaize Carr Holdings), featuring metallic brand palette, Rolls-Royce Spirit of Ecstasy emblem, and luxury fleet positioning.',
  },
  {
    id: 'msb-multivariant-showcase',
    title: 'MySheaButter Organic Cosmetics: Full Packaging Labels & 3D Jars Suite',
    sourcePage: 'MySheaButter Organic Skincare Line',
    sourceUrl: './assets/aistudio/Mysheabutter5_e4736a88.png',
    imageUrl: './assets/aistudio/Mysheabutter5_e4736a88.png',
    category: 'Cosmetics Packaging & 3D Render Art Direction',
    description: 'Complete multi-variant packaging label system (Tropical Cool, Sweet Cherry, Tropical Sweetness, Baby Powder, So Natural, Parisienne Vanilla) with regulatory QR codes, Halal/Vegan marks, and 3D studio product renders.',
  },
  {
    id: 'madison-lifestyle-showcase',
    title: 'Madison: High-Fashion & Luxury Lifestyle Editorial Layout',
    sourcePage: 'Madison Brand Identity & Editorial Systems',
    sourceUrl: './assets/aistudio/archive_extracted/Madisson/a-portfolio-12.png',
    imageUrl: './assets/aistudio/archive_extracted/Madisson/a-portfolio-12.png',
    category: 'Fashion & Lifestyle Editorial Art Direction',
    description: 'Sophisticated editorial spread pacing and typographic scale balancing luxury minimalism with bold visual hierarchy for Madison.',
  },
  {
    id: 'geoscientist-recruitment-showcase',
    title: 'Geoscientist Jobs: Recruitment Advertising & Career Portal Banners',
    sourcePage: 'Geoscientist Magazine & Geological Society of London',
    sourceUrl: './assets/aistudio/Geoscience_Jobs_Geoscientist1_080283c9.jpeg',
    imageUrl: './assets/aistudio/Geoscience_Jobs_Geoscientist1_080283c9.jpeg',
    category: 'Scientific Recruitment Advertising & Campaign Design',
    description: 'Targeted recruitment display campaign and career portal banners designed for Geoscientist Jobs, connecting energy, academic, and seismic institutions with earth science fellows.',
  },
  {
    id: 'commonwealth-says-no-more-showcase',
    title: 'Commonwealth Secretariat: Commonwealth Says NO MORE & Blue Charter',
    sourcePage: 'Commonwealth Secretariat · Marlborough House, London',
    sourceUrl: 'https://thecommonwealth.org/our-work/commonwealth-says-no-more',
    imageUrl: './assets/commonwealth/cw_says_no_more_hero.png',
    category: 'Diplomacy & Global Public Service',
    description: 'Global advocacy campaign assets across 56 member nations alongside Royal Family assemblies and 45% open-rate responsive Blue Charter newsletters.',
  },
  {
    id: 'nsfw-vault-showcase',
    title: 'National Storage for Wills: Vault Security & Legal Protection Leaflet',
    sourcePage: 'National Storage for Wills',
    sourceUrl: './assets/extracted_new/national_storage_for_wills/NSFW_leaflets_01_p01.png',
    imageUrl: './assets/extracted_new/national_storage_for_wills/NSFW_leaflets_01_p01.png',
    category: 'Legal Document Security & Client Guidance Collateral',
    description: 'Bank-grade vault visual architecture, confidentiality guarantees, QR code integration, and retrieval fee waiver promotions for National Storage for Wills.',
  },
  {
    id: 'sath-schedule-showcase',
    title: 'Sport At The Heart (SatH): Term-Time Community Sessions Schedule',
    sourcePage: 'Sport At The Heart (Registered Charity CIO 1168659)',
    sourceUrl: './assets/extracted_new/sath/SatH Leaflet JAN-APR Digital/SatH_Leaflet__JAN-APR_Digital_A4_p01.png',
    imageUrl: './assets/extracted_new/sath/SatH Leaflet JAN-APR Digital/SatH_Leaflet__JAN-APR_Digital_A4_p01.png',
    category: 'Community Sports & Wellbeing Communications',
    description: 'Inclusive weekly timetable design ("CONNECT. GROW. THRIVE.") delivered across Brent community centres in partnership with Brent Council, John Lyon\'s Charity, City Bridge Foundation, and Wembley National Stadium Trust.',
  },
  {
    id: 'bhp-strategy-showcase',
    title: 'Brent Housing Partnership: Income Management Strategy 2006-2009 Multi-Page Spread',
    sourcePage: 'Brent Housing Partnership (BHP) / Brent Council',
    sourceUrl: './assets/extracted_new/brent_housing_partnership/a-portfolio-17-2000x1377.png',
    imageUrl: './assets/extracted_new/brent_housing_partnership/a-portfolio-17-2000x1377.png',
    category: 'Civic Housing Strategy & Financial Analytics',
    description: 'Comprehensive municipal publication design featuring 3D demographic pie charts, rent collection trends, ethnic monitoring analysis, and tenant roadshow editorial coverage.',
  },
  {
    id: 'bch-airport-fleet-showcase',
    title: 'Executive Services London: Luxury Fleet & Airport Meet & Greet Editorial Spread',
    sourcePage: 'Blaize Carr Holdings / Executive Services London',
    sourceUrl: './portfolio/pages/page_32.png',
    imageUrl: './portfolio/pages/page_32.png',
    category: 'Luxury Automotive & Corporate Publication Design',
    description: 'High-gloss editorial spreads profiling Porsche GT2 performance, Cayenne Airport Meet & Greet services for Luton & Gatwick, and six-tier vehicle hire fleet categorization.',
  },
  {
    id: 'msb-zen-stone-showcase',
    title: 'MySheaButter: Organic Body Cream & Jar Lid Zen Stone Balancing Studio Shoot',
    sourcePage: 'MySheaButter Organic Skincare Line',
    sourceUrl: './assets/aistudio/MySheaButter11_20d88012.jpg',
    imageUrl: './assets/aistudio/MySheaButter11_20d88012.jpg',
    category: 'Product Studio Photography & Cosmetics Advertising',
    description: 'Clean minimalist still life composition featuring 200ml pump lotion bottle, botanical heart emblem jar lid, and natural balanced river stones.',
  },
  {
    id: 'geo-sugar-sheets-showcase',
    title: 'Geoscientist: 50+ Covers Commemorative Sugar Sheets & Rock Hammers Retrospective',
    sourcePage: 'Geoscientist Magazine / Geological Society of London',
    sourceUrl: './assets/aistudio/Geoscientist_magazine_covers_as_cake_topper_sugarsheets_9180e218.jpeg',
    imageUrl: './assets/aistudio/Geoscientist_magazine_covers_as_cake_topper_sugarsheets_9180e218.jpeg',
    category: 'Editorial Retrospective & Historical Milestone',
    description: 'Over 50 published Geoscientist covers art-directed by Jonny Coke, rendered onto edible sugar sheets alongside Estwing geological rock hammers and field equipment.',
  },
  {
    id: 'dewalt-1080p-video-showcase',
    title: 'DeWalt Workwear: 3D Product Launch Video Animation (Full HD 1080p)',
    sourcePage: 'Dragonfly Ventures / DeWalt & Stanley Workwear',
    sourceUrl: './assets/aistudio/DeWalt_Dragonfly_95f16727.mp4',
    imageUrl: './assets/aistudio/dewalt_dragonfly_video_thumb.jpg',
    videoUrl: './assets/aistudio/DeWalt_Dragonfly_95f16727.mp4',
    isVideo: true,
    category: '3D Motion Graphics & Broadcast Commercial Video',
    description: 'Broadcast commercial 3D footwear launch animation produced for DeWalt Workwear, showcasing safety engineering: Steel Toe Cap, Steel Midsole underfoot protection, and Water Resistant Leather Upper.',
  },
  {
    id: 'aqua4life-brand-showcase',
    title: 'Aqua 4 Life: Atmospheric Water Generators Corporate Brand Identity',
    sourcePage: 'Aqua 4 Life Clean Technology Brand Suite',
    sourceUrl: './assets/aqua4life/aqua4life_logo_brand.png',
    imageUrl: './assets/aqua4life/aqua4life_logo_brand.png',
    category: 'CleanTech & Environmental Brand Identity',
    description: 'Corporate brand identity and typography system for Aqua 4 Life Atmospheric Water Generators, communicating pure ecological water generation on a vibrant ocean cyan background.',
  },
  {
    id: 'l2r-caskets-showcase',
    title: 'Laying to Rest: Handcrafted Sustainable Solid Wood Caskets',
    sourcePage: 'Laying to Rest Memorial Collection',
    sourceUrl: './assets/laying_to_rest/images/L2R2.png',
    imageUrl: './assets/laying_to_rest/images/L2R2.png',
    isVideo: false,
    category: 'Sustainable Craftsmanship & Memorial Product Design',
    description: 'Suite of four bespoke handcrafted solid wood memorial caskets (Pine, Walnut, Oak, and Cedar) designed with OpenDyslexic accessible literature, natural beeswax finishes, and sustainable forestry principles.',
  },
  {
    id: 'l2r-casket-video-motion',
    title: 'Laying to Rest: 3D Casket Joinery & Beeswax Studio Render',
    sourcePage: 'Laying to Rest Memorial Media Production',
    sourceUrl: './assets/laying_to_rest/videos/casket_showcase_thumb.jpg',
    imageUrl: './assets/laying_to_rest/videos/casket_showcase_thumb.jpg',
    isVideo: false,
    category: '3D Product Visualization & Craft Showcase',
    description: 'High-resolution 3D studio render presentation highlighting the joinery, seamless bevelled corners, and sustainable solid wood grain of the Laying to Rest memorial collection.',
  },
  {
    id: 'heartneuro-mobile-ui',
    title: 'HeartNeuro: Sensory-Conscious Dating & Discovery UI Architecture',
    sourcePage: 'HeartNeuro (https://heartneuro.love)',
    sourceUrl: 'https://heartneuro.love',
    imageUrl: './assets/heartneuro/screenshot-discover.jpg',
    category: 'Sensory-Conscious UI Architecture & Mobile App Design',
    description: 'Authentic mobile app UI screens for HeartNeuro (heartneuro.love), a sensory-friendly dating application engineered for autistic, ADHD, and neurodivergent singles with unmasked connection modes, quiet venue guides, and low-anxiety date tools.',
  },
  {
    id: 'heartneuro-venues-safety',
    title: 'HeartNeuro: Sensory-Conscious Web & Mobile Brand Architecture',
    sourcePage: 'HeartNeuro (https://heartneuro.love)',
    sourceUrl: 'https://heartneuro.love',
    imageUrl: './assets/heartneuro/screenshot-wide.jpg',
    category: 'Sensory-Conscious UI Architecture & Responsive Product',
    description: 'Authentic wide web presentation and 8-vector compatibility experience engineered for autistic, ADHD, and neurodivergent singles with WCAG 2.2 AAA calm contrast.',
  },
];

export interface CreatorProfile {
  name: string;
  preferredName: string;
  title: string;
  location: string;
  phone: string;
  email: string;
  websiteUrl: string;
  portfolioUrl: string;
  linkedinUrl: string;
  designedCvUrl: string;
  plainTextCvUrl: string;
  bio: string;
  yearsExperience: string;
  education: {
    degree: string;
    institution: string;
    period: string;
  }[];
  awards: string[];
  skills: {
    category: string;
    items: string[];
  }[];
}

export const CREATOR_PROFILE: CreatorProfile = {
  name: 'Jonny Coke',
  preferredName: 'Jonny Coke',
  title: 'Senior Graphic & Digital Designer | Accessibility, Motion & Product UI/UX',
  location: 'Wembley, London, UK',
  phone: '07886 006469',
  email: 'info@jonnycoke.com',
  websiteUrl: 'https://jonnycoke.com/',
  portfolioUrl: 'https://jonnycoke.com/',
  linkedinUrl: 'https://linkedin.com/in/jonnycoke',
  designedCvUrl: './assets/aistudio/Jonny_Coke_Curriculum_Vitae_423ecfcf.pdf',
  plainTextCvUrl: './assets/aistudio/Jonathan_Coke_Plain_Text_CV_5e9eea57.pdf',
  yearsExperience: '25+ Years',
  bio: 'Senior Graphic and Digital Designer with 25+ years of commercial experience across print, editorial, digital campaigns, motion graphics, and accessible product UI/UX. AI-enabled technical lead specializing in rapid prototyping, cross-disciplinary synthesis, and reverse-engineered technical pipelines. Proven track record driving measurable engagement and audience growth across Transport for London, the Commonwealth Secretariat, and licensed retail brands.',
  education: [
    {
      degree: 'BA (Hons) Graphic Design',
      institution: 'University of Bedfordshire',
      period: 'September 2001 – July 2005',
    },
    {
      degree: 'BTEC National Diploma Graphic Design',
      institution: 'Camberwell College of Art',
      period: 'September 1996 – July 1998',
    },
    {
      degree: 'GNVQ Graphic Design',
      institution: 'Uxbridge College',
      period: 'September 1995 – July 1996',
    },
  ],
  awards: [
    '2018/19 Created the first-ever Augmented Reality (AR) version of a Membership / Trade Union magazine (Dietetics Today / BDA)',
    '2017 Finalist – PPA Awards Cover of the Year (Geoscientist Magazine / Geological Society of London)',
    '2016 Finalist – PPA Awards Membership Magazine of the Year (Scope Magazine / IPEM)',
    'Built social media audience to 15,000+ followers for membership publications',
    'Delivered email campaigns achieving 45% open rates through user-centred design',
  ],
  skills: [
    {
      category: 'Product UX & Systems',
      items: [
        'Design Systems',
        'Wireframing',
        'Prototyping',
        'User Research',
        'Usability Testing',
        'Stakeholder Management',
        'Information Architecture',
      ],
    },
    {
      category: 'Accessibility & Motion',
      items: [
        'WCAG 2.1 AA Compliance',
        'Accessible PDFs',
        'Inclusive Typography',
        'Motion Graphics',
        'After Effects',
        'Video Editing & Captions',
        'AR Print',
        'Animated GIFs',
      ],
    },
    {
      category: 'Brand, Editorial & Marketing',
      items: [
        'Brand Identity Systems',
        'Editorial Layout',
        'HTML Email Development',
        'A/B Testing & CTR Optimization',
        'Retail Packaging & POS Displays',
        'Pre-Press & Retouching',
        'SEO Fundamentals',
        'Social Media Growth',
      ],
    },
    {
      category: 'Software & Tools',
      items: [
        'Figma',
        'InDesign',
        'Photoshop',
        'Illustrator',
        'After Effects',
        'Premiere Pro',
        'Acrobat Pro (Accessibility)',
        'HTML5 & CSS3',
      ],
    },
  ],
};

export interface GeoscientistIssue {
  label: string;
  url: string;
  year: string;
  isPpaNominee?: boolean;
  award?: string;
}

export const GEOSCIENTIST_PDF_ARCHIVE: GeoscientistIssue[] = [
  { label: 'Dec 2017 / Jan 2018 (Featured)', url: 'https://geoscientist.online/wp-content/uploads/2024/01/Geoscientist-Dec2017-Jan2018-LR.pdf', year: '2017' },
  { label: 'November 2017', url: 'https://geoscientist.online/wp-content/uploads/2024/01/Geoscientist_Nov2017_Lr.pdf', year: '2017' },
  { label: 'October 2017', url: 'https://geoscientist.online/wp-content/uploads/2024/01/Geoscientist_October2017_LR.pdf', year: '2017' },
  { label: 'September 2017', url: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2017_27_08-September.pdf', year: '2017' },
  { label: 'August 2017', url: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2017_27_07-August.pdf', year: '2017' },
  { label: 'July 2017', url: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2017_27_06-July.pdf', year: '2017' },
  { label: 'June 2017', url: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2017_27_05-June.pdf', year: '2017' },
  {
    label: 'May 2017 (PPA Cover of the Year Nominee)',
    url: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2017_27_04-May.pdf',
    year: '2017',
    isPpaNominee: true,
    award: 'PPA Cover of the Year Nominee ("Blowing Hot & Cold")',
  },
  { label: 'April 2017', url: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2017_27_03-April.pdf', year: '2017' },
  { label: 'March 2017', url: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2017_27_02-March.pdf', year: '2017' },
  { label: 'February 2017', url: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2017_27_01-February.pdf', year: '2017' },
  { label: 'December 2016', url: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2016_26_11-December.pdf', year: '2016' },
  { label: 'November 2016', url: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2016_26_10-November.pdf', year: '2016' },
  { label: 'October 2016', url: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2016_26_09-October.pdf', year: '2016' },
  { label: 'September 2016', url: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2016_26_08-September.pdf', year: '2016' },
  { label: 'August 2016', url: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2016_26_07-August.pdf', year: '2016' },
  { label: 'July 2016', url: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2016_26_06-July.pdf', year: '2016' },
  { label: 'June 2016', url: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2016_26_05-June.pdf', year: '2016' },
  { label: 'May 2016', url: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2016_26_04-May.pdf', year: '2016' },
  { label: 'April 2016', url: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2016_26_03-April.pdf', year: '2016' },
  { label: 'March 2016', url: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2016_26_02-March.pdf', year: '2016' },
  { label: 'February 2016', url: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2016_26_01-February.pdf', year: '2016' },
  { label: 'December 2015', url: 'https://geoscientist.online/wp-content/uploads/2025/07/Geoscientist-2015_25_11-December.pdf', year: '2015' },
  { label: 'November 2015', url: 'https://geoscientist.online/wp-content/uploads/2025/07/Geoscientist-2015_25_10-November.pdf', year: '2015' },
  { label: 'October 2015', url: 'https://geoscientist.online/wp-content/uploads/2025/07/Geoscientist-2015_25_09-October.pdf', year: '2015' },
  { label: 'September 2015', url: 'https://geoscientist.online/wp-content/uploads/2025/07/Geoscientist-2015_25_08-September.pdf', year: '2015' },
  { label: 'August 2015', url: 'https://geoscientist.online/wp-content/uploads/2025/07/Geoscientist-2015_25_07-August.pdf', year: '2015' },
  { label: 'July 2015', url: 'https://geoscientist.online/wp-content/uploads/2025/07/Geoscientist-2015_25_06-July.pdf', year: '2015' },
  { label: 'June 2015', url: 'https://geoscientist.online/wp-content/uploads/2025/07/Geoscientist-2015_25_05-June.pdf', year: '2015' },
];

export const MASTER_PORTFOLIO_PAGES = Array.from({ length: 33 }, (_, i) => {
  const pageNum = (i + 1).toString().padStart(2, '0');
  return {
    pageNumber: i + 1,
    imageUrl: `./portfolio/pages/page_${pageNum}.png`,
    title: `Master Portfolio – Spread ${i + 1}`,
  };
});

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'heartneuro',
    title: 'HeartNeuro',
    organisation: 'HeartNeuro (HeartNeuro.love)',
    timeframe: 'Jun 2026 – Present',
    category: 'Sensory-Conscious Product Architecture',
    unlockScore: 55,
    harmonicTier: 1,
    isLeadShowcase: true,
    mockupImage: mockupHeartNeuro,
    leadCaseStudy: {
      roleScope: 'Sole Creator · Lead UI/UX Product Designer & Frontend Architect',
      challenge:
        'Mainstream dating interfaces trigger swipe fatigue, sensory overstimulation, and Rejection Sensitive Dysphoria (RSD) in Autistic, ADHD, and neurodivergent adults.',
      uxApproach:
        'Architected an 8-vector compatibility matrix pairing users across sensory tolerances (decibel, light, touch, crowd thresholds) with WCAG 2.2 AAA calm-contrast screens, explicit pacing badges ("Low Battery Mode"), and quiet venue mapping.',
      outcome:
        'Delivered a calm, predictable mobile & responsive web experience eliminating dark-pattern engagement traps while integrating code-enforced 60-minute date timers and live safety check-ins.',
    },
    subtitle: 'Lead UX Case Study · AI 8-Vector Sensory-Conscious Dating Platform',
    summary:
      'Solely architecting and designing HeartNeuro (HeartNeuro.love), a sensory-friendly dating platform built for Autistic, ADHD, AuDHD, and neurodivergent singles. Replaces high-anxiety swipe loops with bidirectional 8-vector matching, verified quiet partner venues, live safety beacons, and asynchronous communication badges.',
    keyHighlights: [
      'Sensory-safe UI system engineered for WCAG 2.2 AAA visual clarity, gentle luminance ratios, and vestibular-safe motion.',
      'Interactive 8-vector matching controls across acoustics, lighting, crowd density, dietary textures, and neuro-type.',
      'Explicit communication pacing badges ("Detailed Discussions", "Quiet Companionship", "Low Battery Mode").',
      'Live GPS safety beacon integration and curated low-sensory coffee & quiet venue index.',
    ],
    externalUrl: 'https://heartneuro.love',
    tags: ['HeartNeuro', 'Lead Product UX', 'Mobile UI/UX', 'WCAG 2.2 AAA', '8-Vector AI', 'Neurodiversity'],
    color: '#672288',
    accentColor: '#c084fc',
    featuredQuote:
      'Social applications often rely on high-friction gamification. HeartNeuro establishes psychological safety through calm, transparent interaction patterns.',
    metrics: [
      { label: 'Live Platform', value: 'HeartNeuro.love' },
      { label: 'Matching Logic', value: '8-Vector Sensory AI' },
      { label: 'Accessibility', value: 'WCAG 2.2 AAA' },
    ],
    coverImage: mockupHeartNeuro,
    artworkPieces: [
      {
        id: 'hn-studio-mockup',
        title: 'HeartNeuro Mobile UI Studio Case Study Mockup',
        filename: 'mockup_heartneuro_ux.jpg',
        category: 'Lead UI/UX Product Case Study Presentation',
        dimensions: 'Responsive Mobile System • Sensory Sliders & Quiet Venues',
        description:
          'Studio presentation of HeartNeuro profile & sensory threshold filtering sliders alongside quiet certified date spot badges.',
        previewUrl: mockupHeartNeuro,
        specs: ['Sensory Comfort Threshold Sliders', 'Low-Stress Calm Colour System', 'Quiet Venue Location Cards'],
      },
      {
        id: 'hn-discover',
        title: 'HeartNeuro: Low-Pressure Profile & Discover Card',
        filename: 'screenshot-discover.jpg',
        category: 'Sensory UI / UX Mobile Architecture',
        dimensions: '768×1376 Mobile High-DPI Screen',
        description:
          'Low-pressure dating profile interface designed with sensory comfort levels, special interest matching, unmasked compatibility indicators, and calm contrast.',
        previewUrl: './assets/heartneuro/screenshot-discover.jpg',
        specs: ['Bidirectional Sensory Compatibility', 'Calm Palette', 'Unmasked Personality Prompts'],
      },
      {
        id: 'hn-wide',
        title: 'HeartNeuro: Wide Responsive Landing & Profile Experience',
        filename: 'screenshot-wide.jpg',
        category: 'Cross-Device UI Architecture',
        dimensions: '1376×768 Wide Desktop Interface',
        description:
          'Official HeartNeuro web presentation pairing deep violet sensory aesthetics with unmasked personality tags and calm hierarchy.',
        previewUrl: './assets/heartneuro/screenshot-wide.jpg',
        specs: ['Fluid CSS Grid Architecture', 'WCAG 2.2 AAA Contrast Consistency', 'Sensory Needs Tags'],
      },
      {
        id: 'hn-og',
        title: 'HeartNeuro: Official Brand Emblem & Social Key Visual',
        filename: 'og-image.jpg',
        category: 'Brand Identity & Vector Iconography',
        dimensions: 'Official OpenGraph Platform Banner',
        description:
          'Neural heart geometric brand identity and signature sensory-first positioning visual from heartneuro.love.',
        previewUrl: './assets/heartneuro/og-image.jpg',
        specs: ['Neural Synapse Heart Emblem', 'WCAG Calm Violet & Gold Palette', 'Cross-Platform Identity'],
      },
      {
        id: 'hn-brand-icon',
        title: 'HeartNeuro: Official App Icon Master',
        filename: 'app-icon.jpg',
        category: 'App Iconography',
        dimensions: '1024×1024 Master App Icon',
        description:
          'Golden neural filigree heart mark crafted for dark-mode OS home screens and PWA installation.',
        previewUrl: './assets/heartneuro/app-icon.jpg',
        specs: ['1024×1024 Master Icon', 'Golden Neural Geometry', 'Deep Violet Calm Theme'],
      },
    ],
  },
  {
    id: 'dietetics-today',
    title: 'Dietetics Today · BDA & One Blue Dot',
    organisation: 'British Dietetic Association (BDA) / Century One',
    timeframe: '2018 – 2019',
    category: 'Augmented Reality & Healthcare UX',
    unlockScore: 144,
    harmonicTier: 2,
    isLeadShowcase: true,
    mockupImage: mockupDieteticsAR,
    leadCaseStudy: {
      roleScope: 'Lead Editorial UX Designer & AR Experience Pioneer',
      challenge:
        'Transform dense clinical nutrition research and the BDA’s flagship "One Blue Dot" sustainable diets toolkit into an intuitive print-to-digital experience for UK dietitians and trade union members.',
      uxApproach:
        'Engineered scannable optical AR triggers directly into modular print typography grids—allowing a member’s smartphone or tablet to launch interactive 3D food-system overlays, motion explainers, and structured digital infographics.',
      outcome:
        'Delivered the UK membership and trade union publishing sector’s FIRST-EVER Augmented Reality magazine, paired with lasting visual systems for BDA’s landmark One Blue Dot environmentally sustainable diet resource.',
    },
    subtitle: 'UK Sector-First AR Membership Magazine & BDA One Blue Dot Sustainability UX',
    summary:
      'Lead design and interactive AR engineering for Dietetics Today and the British Dietetic Association (BDA), including alignment with the BDA One Blue Dot Sustainable Diets toolkit. Created the first-ever Augmented Reality edition in the UK membership and trade union publishing sector—bridging tactile print with interactive digital overlays.',
    keyHighlights: [
      'Pioneered the UK membership & trade union sector’s first-ever Augmented Reality (AR) print magazine.',
      'Structured visual storytelling and data clarity for clinical sustainability initiatives including BDA One Blue Dot.',
      'Embedded optical recognition targets seamlessly inside accessible editorial grids without clutter.',
      'Supported audience expansion across BDA member print, digital tablet, and video explainer channels.',
    ],
    externalUrl: 'https://www.bda.uk.com/resource-report/one-blue-dot.html',
    videoUrl: 'https://www.youtube.com/shorts/FWwvsqd4Gcg',
    sampleUrl: 'https://www.bda.uk.com/resource-report/one-blue-dot.html',
    additionalUrls: [
      {
        label: 'BDA One Blue Dot Report',
        url: 'https://www.bda.uk.com/resource-report/one-blue-dot.html',
      },
      {
        label: 'AR Cover Live Demo (YouTube)',
        url: 'https://www.youtube.com/shorts/FWwvsqd4Gcg',
      },
    ],
    tags: ['Dietetics Today', 'One Blue Dot', 'BDA', 'First Sector AR', 'Information Design'],
    color: '#16a34a',
    accentColor: '#4ade80',
    featuredQuote:
      'Complex clinical nutrition and planetary sustainability science demand visual warmth paired with razor-sharp information hierarchy.',
    metrics: [
      { label: 'Milestone', value: '1st in UK Sector' },
      { label: 'Initiative', value: 'BDA One Blue Dot' },
      { label: 'Medium', value: 'Print + Blippar AR' },
    ],
    coverImage: mockupDieteticsAR,
    artworkPieces: [
      {
        id: 'dt-studio-mockup',
        title: 'Dietetics Today & BDA One Blue Dot Interactive AR Mockup',
        filename: 'mockup_dietetics_ar_bda.jpg',
        category: 'AR Print-to-Digital UX Case Study',
        dimensions: 'Print Magazine + Tablet AR Layer Studio Presentation',
        description:
          'Studio presentation illustrating optical trigger integration uniting BDA sustainable food-system print diagrams with real-time tablet AR data layers.',
        previewUrl: mockupDieteticsAR,
        specs: ['First AR Trade Union Magazine', 'One Blue Dot Sustainability Clarity', 'Cross-Media Information UX'],
      },
      {
        id: 'dt-cover-1',
        title: 'Dietetics Today AR Cover — British Dietetic Association',
        filename: 'FWwvsqd4Gcg (YouTube AR Demo)',
        category: 'AR Magazine Cover & Motion',
        dimensions: 'A4 Magazine Cover • Live AR Video Demonstration',
        description:
          'Flagship interactive cover for the British Dietetic Association (BDA), activating scannable augmented reality video and 3D overlays.',
        previewUrl: './portfolio/pages/page_02.png',
        videoUrl: 'https://www.youtube.com/shorts/FWwvsqd4Gcg',
        specs: ['Official BDA Journal', 'Interactive AR Marker Grid', 'Prepress CMYK 300 DPI'],
      },
      {
        id: 'dt-bda-web',
        title: 'BDA One Blue Dot — Sustainable Diets Official Portal',
        filename: 'bda_one_blue_dot_web.png',
        category: 'BDA Digital Sustainability Companion',
        dimensions: 'Desktop Responsive Web Experience',
        description:
          'Official British Dietetic Association One Blue Dot environmental nutrition policy resource, bridged from Dietetics Today via optical AR scanning.',
        previewUrl: './assets/bda/bda_one_blue_dot_web.png',
        specs: ['Live BDA Resource Portal', 'Print-to-Web Funnel', 'Evidence-Based UX Architecture'],
      },
      {
        id: 'dt-one-blue-dot-cover',
        title: 'Dietetics Today AR Companion Interactive Trigger Frame',
        filename: 'dtcover1-ar-thumb.png',
        category: 'AR Print Cover & Blippar Marker',
        dimensions: 'Print Cover + Scannable AR Overlay Frame',
        description:
          'Optical cover visual paired with Blippar AR recognition points for direct smartphone video and toolkit activation.',
        previewUrl: './videos/dtcover1-ar-thumb.png',
        videoUrl: 'https://www.youtube.com/shorts/FWwvsqd4Gcg',
        specs: ['Blippar Marker Contrast', 'Instant Camera Lock-On', 'YouTube Shorts AR Walkthrough'],
      },
      {
        id: 'dt-spread-1',
        title: 'Dietetics Today Clinical & CPD Feature Spread',
        filename: 'page_03.png',
        category: 'Clinical Editorial Layout & Infographics',
        dimensions: 'A4 Double Page Spread (May 2018 Archive)',
        description:
          'Clinical guideline breakdown, CPD webinar guide, and health features engineered with proportional typographic rhythm.',
        previewUrl: './portfolio/pages/page_03.png',
        specs: ['BDA Editorial Spread', 'Proportional Typographic Rhythm', 'Healthcare Information Hierarchy'],
      },
    ],
  },
  {
    id: 'commonwealth',
    title: 'Commonwealth Says No More!',
    organisation: 'Commonwealth Secretariat · Marlborough House, London',
    timeframe: 'Jul 2023 – Mar 2024',
    category: 'Diplomacy & Global Public Service',
    unlockScore: 233,
    harmonicTier: 3,
    isLeadShowcase: true,
    mockupImage: mockupCommonwealth,
    leadCaseStudy: {
      roleScope: 'Digital Content & Campaign UX Designer',
      challenge:
        'Unify multi-device visual communication across 56 member nations for urgent domestic & sexual violence advocacy ("Commonwealth Says NO MORE") and executive Blue Charter summits.',
      uxApproach:
        'Engineered responsive, WCAG-compliant campaign templates, semantic HTML email design systems, and dignified visual hierarchies tailored for Royal Family assemblies, High Commissioners, and global digital audiences.',
      outcome:
        'Achieved a verified 45% open rate on responsive Blue Charter newsletters and powered cohesive global campaign visibility across 56 Commonwealth states.',
    },
    subtitle: '56-Nation Human Rights Campaign, Royal Assemblies & 45% Open-Rate UX',
    summary:
      'Directed digital visual communication and multi-channel asset systems for the "Commonwealth Says NO MORE" global campaign tackling domestic and sexual violence across 56 member nations, alongside Royal Family summit collateral and responsive Blue Charter newsletters achieving 45% open rates.',
    keyHighlights: [
      'Core digital & campaign design contributor to "Commonwealth Says NO MORE" across 56 member nations.',
      'Delivered accessible visual systems for Royal Family assemblies and High Commissioner summits at Marlborough House.',
      'Designed and coded responsive Commonwealth Blue Charter HTML newsletters sustaining 45% verified open rates.',
      'Created accessible captioned motion graphics and clean multi-device editorial components.',
    ],
    externalUrl: 'https://thecommonwealth.org/our-work/commonwealth-says-no-more',
    additionalUrls: [
      {
        label: 'Commonwealth Says NO MORE',
        url: 'https://thecommonwealth.org/our-work/commonwealth-says-no-more',
      },
      {
        label: 'Blue Charter Newsletter (Dec 2023)',
        url: 'https://mailchi.mp/0662d2c86c3c/commonwealth-blue-charter-newsletter-issue-5421570?e=%5bUNIQID%5d',
      },
      {
        label: 'Blue Charter Newsletter (Sep 2023)',
        url: 'https://mailchi.mp/78e00ecd00e9/commonwealth-blue-charter-newsletter-issue-5409973?e=%5BUNIQID%5D',
      },
    ],
    tags: ['Commonwealth Says NO MORE', '56 Nations', 'HTML Email UX', 'Accessibility', 'Royal Assemblies'],
    color: '#0284c7',
    accentColor: '#38bdf8',
    featuredQuote:
      'Designing for global human rights and diplomacy requires clarity, cultural respect, and effortless accessibility across every screen.',
    metrics: [
      { label: 'Global Reach', value: '56 Nations' },
      { label: 'Email Open Rate', value: '45% Verified' },
      { label: 'Summits', value: 'Royal & Ministerial' },
    ],
    coverImage: mockupCommonwealth,
    artworkPieces: [
      {
        id: 'cw-studio-mockup',
        title: 'Commonwealth Says NO MORE Responsive Multi-Device Case Study Mockup',
        filename: 'mockup_commonwealth_nomore.jpg',
        category: 'Global Advocacy Digital Campaign System',
        dimensions: 'Desktop, Tablet & Mobile Responsive Campaign Ecosystem',
        description:
          'Coordinated cross-device campaign presentation highlighting human-rights typography, Blue Charter metrics cards, and responsive advocacy layouts.',
        previewUrl: mockupCommonwealth,
        specs: ['56 Commonwealth Nations Reach', '45% Responsive Email Open Rate', 'WCAG AAA Contrast Hierarchy'],
      },
      {
        id: 'cw-no-more',
        title: 'Commonwealth Says NO MORE — 56-Nation Campaign Portal',
        filename: 'commonwealth-says-no-more.png',
        category: 'Global Advocacy & Human Rights Campaign',
        dimensions: 'Digital Campaign Hero • 56 Member Nations',
        description:
          'Visual communication assets deployed across Commonwealth Secretariat summits and digital advocacy briefings.',
        previewUrl: './assets/commonwealth/cw_says_no_more_hero.png',
        specs: ['Royal Family Assemblies', 'Global Social Campaign', 'Editorial Consistency'],
      },
      {
        id: 'cw-brand-mark',
        title: 'Commonwealth Says NO MORE — Campaign Partnership System',
        filename: 'cw_says_no_more_brand.png',
        category: 'Accessible Advocacy Design & Action Navigation',
        dimensions: 'Responsive Support & Get Involved Controls',
        description:
          'Clear support pathways ("Get help", "Get involved", "Learn", "How to help") paired with the Commonwealth Says NO MORE identity.',
        previewUrl: './assets/commonwealth/cw_says_no_more_brand.png',
        specs: ['High-Contrast Support Actions', 'NO MORE Foundation Partnership', 'Pan-Commonwealth Rollout'],
      },
      {
        id: 'cw-blue-charter-dec23',
        title: 'Commonwealth Blue Charter Newsletter — Issue 15 (Dec 2023)',
        filename: 'blue_charter_dec2023.png',
        category: 'Responsive HTML Email Systems (45% Open Rate)',
        dimensions: 'Mailchimp Issue 15 · COP28 & Ocean Action Edition',
        description:
          'Authored and designed responsive HTML newsletter achieving a 45% open rate across Commonwealth Ocean Action groups and ministries.',
        previewUrl: './assets/commonwealth/blue_charter_dec2023.png',
        specs: ['45% Verified Open Rate', 'COP28 Dubai Diary Layouts', 'Responsive Email CSS'],
      },
      {
        id: 'cw-blue-charter-sep23',
        title: 'Commonwealth Blue Charter Newsletter — Issue 14 (Sep 2023)',
        filename: 'blue_charter_sep2023.png',
        category: 'Responsive HTML Email Systems',
        dimensions: 'Mailchimp Issue 14 · Quarterly Ocean Update',
        description:
          'Quarterly Blue Charter digital broadcast linking marine conservation working groups across 56 member nations.',
        previewUrl: './assets/commonwealth/blue_charter_sep2023.png',
        specs: ['Responsive HTML Grid', 'Ocean Action Briefings', 'WCAG Legible Hierarchy'],
      },
    ],
  },
  {
    id: 'tfl',
    title: 'Transport for London · On Route',
    organisation: 'Transport for London (TfL)',
    timeframe: 'Jan 2022 – Mar 2022',
    category: 'Public Transit & Accessible Documents',
    unlockScore: 377,
    harmonicTier: 4,
    isLeadShowcase: true,
    mockupImage: mockupTflAccess,
    leadCaseStudy: {
      roleScope: 'Lead Designer · Full Issue & Individual Page/Spread Design',
      challenge:
        'Own the overall design of individual pages and spreads across the entire Issue 25 of TfL On Route and compile the complete magazine alongside the Art Director and Editor under strict public-sector WCAG 2.1 accessibility standards.',
      uxApproach:
        'Designed the individual pages and spreads and compiled the full magazine layout, selecting pages 22, 25 & 30 for this portfolio entry specifically because they showcase typography (Johnston hierarchy & editorial grids), vector work (CO2 and charging infographics on p. 25), and image manipulation ("ONRO UT3" plate retouching & torn-paper collage on p. 22)—paired with semantic PDF tag trees and Metro commuter spreads.',
      outcome:
        'Delivered the complete Issue 25 magazine via official TfL API infrastructure as a benchmark WCAG 2.1 accessible transit publication, alongside Metro spreads read by 1M+ daily Greater London commuters.',
    },
    subtitle: 'Full Issue 25 Lead Design · Featured Pages (pp. 22, 25 & 30): Typography, Vectors & Image Manipulation',
    summary:
      'Hired as lead designer for the whole Issue 25 of On Route, Transport for London’s official Taxi and Private Hire publication. Working closely with the Art Director and Editor, I took ownership of the overall design of individual pages and spreads and compiled the complete magazine—with pages 22, 25 & 30 selected here to showcase typography, vector graphics, and image manipulation alongside Metro commuter newspaper spreads.',
    keyHighlights: [
      'Hired as lead designer for the full 32-page Issue 25 magazine, collaborating closely with the Art Director and Editor.',
      'Owned the overall design of individual pages and spreads while compiling the complete publication to editorial and brand standards.',
      'Curated spreads pp. 22, 25 & 30 specifically to highlight image manipulation (p. 22 retouching), vector infographics (p. 25), and typography (p. 30).',
      'Co-engineered WCAG 2.1 semantic PDF tagging alongside Metro commuter newspaper spreads reaching 1M+ daily Greater London passengers.',
    ],
    externalUrl: 'https://tfl.gov.uk/api/document/onrouteissue25.file?id=39f28cae-b1e2-48bd-9580-0eb6e77e83cd&type=document',
    sampleUrl: 'https://tfl.gov.uk/api/document/onrouteissue25.file?id=39f28cae-b1e2-48bd-9580-0eb6e77e83cd&type=document',
    tags: ['TfL', 'Full Issue Lead', 'Typography & Vectors', 'Image Manipulation', 'WCAG Tagged PDF'],
    color: '#c41230',
    accentColor: '#f87171',
    featuredQuote:
      'Accessibility in public transit documentation is a baseline civic right for every driver, commuter, and passenger across London.',
    metrics: [
      { label: 'Scope', value: 'Full Issue 25 Lead' },
      { label: 'Compliance', value: 'WCAG 2.1 Tagged' },
      { label: 'Curated Focus', value: 'Type · Vector · Retouch' },
    ],
    coverImage: mockupTflAccess,
    artworkPieces: [
      {
        id: 'tfl-studio-mockup',
        title: 'TfL On Route (Pages 22, 25 & 30) · Typography, Vectors & Image Manipulation',
        filename: 'mockup_tfl_accessible_ux.jpg',
        category: 'Accessible Public Publishing UX Case Study',
        dimensions: 'Selected Portfolio Spreads (pp. 22, 25 & 30)',
        description:
          'Studio composite uniting the three pages selected from the full Issue 25 magazine for this portfolio—highlighting image manipulation (p. 22 LEVC cab retouching), vector infographics (p. 25 CO2 & charging charts), and editorial typography (p. 30 Fulham Road feature).',
        previewUrl: mockupTflAccess,
        specs: ['Page & Spread Design + Full Issue Compilation', 'Curated pp. 22, 25 & 30', 'Typography, Vectors & Image Manipulation'],
      },
      {
        id: 'tfl-p22-ev',
        title: 'TfL On Route Issue 25 (Page 22) — Image Manipulation & Collage',
        filename: 'onroute_25_p22.png',
        category: 'Image Manipulation & Editorial Photo Collage',
        dimensions: 'Page 22 · Green Zone Feature Spread',
        description:
          'Selected to demonstrate custom image manipulation: a retouched electric London black cab ("ONRO UT3" plate), torn-paper composite transition, and high-contrast editorial callout panel.',
        previewUrl: './assets/tfl/onroute_25_p22.png',
        specs: ['Image Manipulation Showcase', 'Custom "ONRO UT3" Retouching', 'Torn-Paper Composite'],
      },
      {
        id: 'tfl-p25-2030',
        title: 'TfL On Route Issue 25 (Page 25) — Vector Infographics & Typographic Data',
        filename: 'onroute_25_p25.png',
        category: 'Vector Infographics & Editorial Typography',
        dimensions: 'Page 25 · EV Infrastructure Data Spread',
        description:
          'Selected to showcase clean vector illustration and typographic hierarchy, breaking down London’s 2.6M tonnes CO2 saving, 85% charger surge, and 60,000 charge-point target.',
        previewUrl: './assets/tfl/onroute_25_p25.png',
        specs: ['Vector Infographics Showcase', 'Typographic Data Hierarchy', 'Screen-Reader Tagged Ordering'],
      },
      {
        id: 'tfl-p30-fulham',
        title: 'TfL On Route Issue 25 (Page 30) — Typography & Composited Feature Grid',
        filename: 'onroute_25_p30.png',
        category: 'Editorial Typography & Photo Compositing',
        dimensions: 'Page 30 · Rapid Charging Hub Feature',
        description:
          'Selected for balanced editorial typography, halftone dot transition treatment, and multi-frame image compositing around Shell’s 175kW Fulham Road timber charging hub.',
        previewUrl: './assets/tfl/onroute_25_p30.png',
        specs: ['Editorial Typography Showcase', 'Halftone Transition Manipulation', 'Johnston Typeface Hierarchy'],
      },
    ],
  },
  {
    id: 'geoscientist',
    title: 'Geoscientist · PPA Cover Finalist',
    organisation: 'Geological Society of London / Century One',
    timeframe: 'May 2015 – Dec 2017',
    category: 'Scientific Publishing & Editorial Systems',
    unlockScore: 610,
    harmonicTier: 5,
    isLeadShowcase: true,
    mockupImage: mockupGeoscientistPPA,
    leadCaseStudy: {
      roleScope: 'Sole Editorial Art Director & Scientific Visual Systems Lead',
      challenge:
        'Transform dense geological research papers, seismic surveys, and climate-change telemetry into accessible, high-impact monthly Fellowship editions across 28+ consecutive issues.',
      uxApproach:
        'Engineered modular proportional typographic grids, colorblind-safe geological cartographic keys, and conceptual cover storytelling—bridging print craft with 29 screen-ready PDF archives.',
      outcome:
        'Shortlisted for PPA Cover of the Year (Business, 2017) for "Blowing Hot & Cold" and delivered 29 live digital Fellowship editions.',
    },
    subtitle: 'PPA Cover of the Year 2017 Finalist & 28+ Consecutive Monthly Fellowship Issues',
    summary:
      'Executed full monthly art direction, publication layout, scientific infographics, and cartographic accessibility for every issue of Geoscientist (the prestigious Fellowship magazine of the Geological Society of London) spanning May 2015 to December 2017. Shortlisted for PPA Cover of the Year (Business, 2017) and archived across 29 full digital issues.',
    keyHighlights: [
      'Shortlisted for PPA Cover of the Year (Business, 2017) for "Blowing Hot & Cold" (Vol 27 No 4, May 2017).',
      'Full sole art direction and editorial layout across 28+ consecutive monthly issues.',
      'Designed all 29 accessible digital PDF issues from June 2015 through December 2017.',
      'Developed colorblind-safe cartographic keys for seismic, glacial, and stratigraphic geological surveys.',
    ],
    externalUrl: 'https://www.geolsoc.org.uk/geoscientist',
    sampleUrl: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2017_27_04-May.pdf',
    additionalUrls: [
      { label: 'PPA Finalist Issue (May 2017 PDF)', url: 'https://geoscientist.online/wp-content/uploads/2025/05/Geoscientist-2017_27_04-May.pdf' },
      { label: 'Geological Society 2015 Archive', url: 'https://www.geolsoc.org.uk/Geoscientist/Previous-Issues?gy=2015' },
      { label: 'Geological Society 2016 Archive', url: 'https://www.geolsoc.org.uk/Geoscientist/Previous-Issues?gy=2016' },
      { label: 'Geological Society 2017 Archive', url: 'https://www.geolsoc.org.uk/Geoscientist/Previous-Issues?gy=2017' },
    ],
    tags: ['Geoscientist', 'PPA Cover Finalist', 'Editorial Art Direction', 'Scientific Infographics', 'Modular Grids'],
    color: '#0d9488',
    accentColor: '#2dd4bf',
    featuredQuote:
      'When presenting scientific data, design acts as the bridge between raw seismic measurements and human comprehension.',
    metrics: [
      { label: 'Recognition', value: 'PPA 2017 Finalist' },
      { label: 'Sole Tenure', value: '28+ Monthly Issues' },
      { label: 'Digital PDFs', value: '29 Live Archives' },
    ],
    coverImage: mockupGeoscientistPPA,
    artworkPieces: [
      {
        id: 'geo-studio-mockup',
        title: 'Geoscientist Magazine PPA Cover Finalist Case Study Mockup',
        filename: 'mockup_geoscientist_ppa_ux.jpg',
        category: 'Lead Editorial UX Case Study Presentation',
        dimensions: 'PPA Cover Finalist & Cover Architecture Suite',
        description:
          'Studio presentation uniting the PPA Cover of the Year Finalist cover ("Blowing Hot & Cold") with iconic monthly covers across 28+ issues.',
        previewUrl: mockupGeoscientistPPA,
        specs: ['PPA Cover of the Year 2017 Finalist', '29 Accessible Fellowship PDFs', 'Colorblind-Safe Scientific Systems'],
      },
      {
        id: 'geo-cover-dk0',
        title: 'Geoscientist Fellowship Magazine Cover (PPA Cover of the Year Nominee)',
        filename: 'IMG_5996_7f12e8e4.jpeg',
        category: 'Scientific Publication Cover • PPA Nominee',
        dimensions: 'A4 Portrait • CMYK 300 DPI Pre-Press',
        description: 'PPA Cover of the Year nominated flagship fellowship cover design for the Geological Society of London ("Blowing hot & cold: The history of climate-change science from 1750 to the dawn of the 20th Century"), Vol 27 No 4, May 2017.',
        previewUrl: './assets/aistudio/IMG_5996_7f12e8e4.jpeg',
        specs: ['PPA Cover of the Year Nominee', 'Geological Society of London (Vol 27 No 4)', '300 DPI Prepress Standard'],
      },
      {
        id: 'geo-jobs-ad-1',
        title: 'Geoscientist Jobs: Primary Recruitment Ad Banner',
        filename: 'Geoscience_Jobs_Geoscientist1.jpeg',
        category: 'Recruitment Advertising & Career Portal',
        dimensions: 'Digital Banner & Print Display Ad',
        description: 'Recruitment marketing campaign banner for Geoscientist Jobs, connecting fellows and earth science professionals with academic, industry, and seismic appointments.',
        previewUrl: './assets/aistudio/Geoscience_Jobs_Geoscientist1_080283c9.jpeg',
        specs: ['Fellowship Career Network', 'Direct Hiring Channel', 'Geological Society of London'],
      },
      {
        id: 'geo-jobs-ad-2',
        title: 'Geoscientist Jobs: Multi-Platform Campaign Display',
        filename: 'Geoscience_Jobs_Geoscientist2.jpeg',
        category: 'Career Portal Display Advertising',
        dimensions: 'Digital Banner & Online Portal Display',
        description: 'Recruitment ad banner variant promoting specialized career opportunities in geoscience, mineral exploration, and environmental consulting.',
        previewUrl: './assets/aistudio/Geoscience_Jobs_Geoscientist2_ede1d01f.jpeg',
        specs: ['Digital Portal Integration', 'Targeted Earth Sciences Demographics', 'High-Clarity Vector Typography'],
      },
      {
        id: 'geo-cover-hardstoft',
        title: 'Geoscientist: "Hardstoft – Britain\'s First Oilfield" Cover',
        filename: 'page_06.png',
        category: 'Fellowship Magazine Cover Art Direction',
        dimensions: 'A4 Publication Master Cover (Vol 26 No 2, March 2016)',
        description: 'Iconic cover art direction pairing the Union Jack flag with industrial seismic pumpjack silhouette exploring Britain\'s historic petroleum heritage.',
        previewUrl: './portfolio/pages/page_06.png',
        specs: ['Vol 26 No 2 Master Press Archive', 'Union Jack Watercolor & Vector Typography', 'Geological Society of London'],
      },
      {
        id: 'geo-cover-drones',
        title: 'Geoscientist: "Game of Drones – Point-Cloud Surveys" Cover',
        filename: 'page_07.png',
        category: 'Scientific Publication Cover Art Direction',
        dimensions: 'A4 Publication Master Cover (Vol 27 No 2, March 2017)',
        description: 'Dramatic aerial surveying feature cover depicting high-precision camera drone over glacial terrain for topological 3D point-cloud mapping.',
        previewUrl: './portfolio/pages/page_07.png',
        specs: ['Glacial Landscape Cartography', 'Photogrammetry & Drone Surveying', 'A4 300 DPI Prepress Master'],
      },
      {
        id: 'geo-cover-un-futures',
        title: 'Geoscientist: "Sustainable Futures – Geology & UN Goals" Cover',
        filename: 'page_09.png',
        category: 'Global Policy & Scientific Cover Art Direction',
        dimensions: 'A4 Publication Master Cover (Vol 27 No 5, June 2017)',
        description: 'Impactful cover conceptual art uniting the United Nations emblem and Sustainable Development Goals with human geological stewardship.',
        previewUrl: './portfolio/pages/page_09.png',
        specs: ['United Nations SDG Policy Alignment', 'Human Environmental Stewardship', 'Official Geological Society of London'],
      },
      {
        id: 'geo-sugar-sheets-retrospective',
        title: 'Geoscientist: 50+ Covers Commemorative Sugar Sheets & Rock Hammers Retrospective',
        filename: 'Geoscientist_magazine_covers_as_cake_topper_sugarsheets_9180e218.jpeg',
        category: 'Editorial Retrospective & Historical Milestone',
        dimensions: 'Commemorative Exhibition Specimen • 50+ Published Covers Matrix',
        description:
          'Celebratory milestone installation displaying more than 50 published Geoscientist magazine covers art-directed by Jonny Coke, printed onto edible sugar sheet tiles alongside geological Estwing rock hammers, handcrafted geologist mascot, and a tribute portrait celebrating years of editorial excellence.',
        previewUrl: './assets/aistudio/Geoscientist_magazine_covers_as_cake_topper_sugarsheets_9180e218.jpeg',
        specs: ['50+ Cover Landmark Art-Direction Retrospective', 'Geological Society Fellowship Milestone', 'Edible Sugar Sheet Exhibition Matrix & Field Equipment'],
      },
    ],
  },
  {
    id: 'century-one',
    title: 'Century One Publishing & AR',
    organisation: 'Century One Publishing – St Albans',
    timeframe: 'May 2015 – May 2019',
    category: 'Augmented Reality & Award-Winning Publishing',
    unlockScore: 987,
    harmonicTier: 6,
    subtitle: 'PPA Awards Finalist & Industry-First Augmented Reality Magazine',
    summary:
      'Led magazine design, brand development, and production across numerous trade union and membership organisations. Pioneered the industry\'s very first Augmented Reality (AR) version of a trade union publication in 2018/19, bridging physical print with interactive digital 3D models. Finalist for prestigious PPA Awards including Cover of the Year (Business) and Membership Magazine of the Year.',
    keyHighlights: [
      '2018/19 Created the FIRST-EVER Augmented Reality (AR) version of a Membership / Trade Union magazine in the sector.',
      '2017 Finalist: PPA Awards Cover of the Year (Business).',
      '2016 Finalist: PPA Awards Membership Magazine of the Year.',
      'Built company social media audience from zero to 15,000+ followers through strategic visual content.',
      'Created publication brand guidelines, cover artwork, infographics, and prepress systems.',
    ],
    externalUrl: 'https://jonnycoke.com/',
    tags: ['Augmented Reality (AR)', 'PPA Awards Finalist', 'Cover of the Year', 'Trade Union', 'Print & Digital'],
    color: '#d4af37',
    accentColor: '#fde047',
    featuredQuote:
      'Integrating augmented reality into physical paper demonstrated how tactile print can serve as an intuitive portal into rich interactive digital experiences.',
    metrics: [
      { label: 'PPA Awards', value: '2x Finalist' },
      { label: 'Innovation', value: 'First AR Magazine' },
      { label: 'Follower Growth', value: '15K+ Audience' },
    ],
    coverImage: './portfolio/pages/page_02.png',
    artworkPieces: [
      {
        id: 'co-ar-cover1',
        title: 'First-Ever Trade Union Augmented Reality Magazine Cover',
        filename: 'FWwvsqd4Gcg (YouTube AR Demo)',
        category: 'Augmented Reality & Print Innovation',
        dimensions: 'A4 Portrait • Interactive AR Marker Matrix',
        description: 'Industry-first interactive AR print edition bridging tactile paper with real-time 3D mobile models and motion layers.',
        previewUrl: './portfolio/pages/page_02.png',
        videoUrl: 'https://www.youtube.com/shorts/FWwvsqd4Gcg',
        specs: ['First Sector AR Magazine', 'PPA Awards Finalist Project', 'Bridging Print & 3D Interactive'],
      },
      {
        id: 'co-ar-spread3',
        title: 'Interactive Augmented Reality Editorial Spread & Blippar Demo',
        filename: 'page_02.png',
        category: 'Interactive Print & AR Triggers',
        dimensions: 'A4 Double Page Spread • Master Press Archive',
        description: 'Interactive Augmented Reality print edition demonstrating tablet-to-paper optical trigger recognition and multi-edition cover gallery.',
        previewUrl: './portfolio/pages/page_02.png',
        specs: ['Blippar AR Marker Recognition', 'Dynamic 3D Overlay Mapping', 'Century One Publishing Innovation'],
      },
    ],
  },
  {
    id: 'brent-council',
    title: 'Brent Council',
    organisation: 'Brent Council – London',
    timeframe: 'Jan 2020 – Mar 2020',
    category: 'Civic Communications & Public Health',
    unlockScore: 55,
    harmonicTier: 1,
    subtitle: 'Public Health Campaigns, Brent Magazine, Mayor of Brent & Civic Collateral',
    summary:
      'Designed essential civic communications for the London Borough of Brent. Deliverables included Brent Magazine editorial spreads, public health campaigns ("Shisha: The facts"), Library Service branding, Mayor of Brent promotional assets, infographics, pull-up banners, and presentation display boards.',
    keyHighlights: [
      'Brent Magazine spreads, layout, and visual typesetting.',
      'Public health awareness campaign ("Shisha: The facts") reaching diverse multicultural communities.',
      'Mayor of Brent ceremonial presentations and library service collateral.',
      'Multi-lingual civic informational accessibility and photo retouching.',
    ],
    externalUrl: './assets/aistudio/7904_Shisha_Leaflet_A5_v12_0497d3ed.pdf',
    sampleUrl: './assets/aistudio/7904_Shisha_Leaflet_A5_v12_0497d3ed.pdf',
    tags: ['Brent Council', 'Civic Design', 'Public Health', 'Brent Magazine', 'Infographics'],
    color: '#059669',
    accentColor: '#34d399',
    featuredQuote:
      'Civic design is public service: clarity of communication directly affects the well-being and safety of borough residents.',
    metrics: [
      { label: 'Council', value: 'London Borough of Brent' },
      { label: 'Campaigns', value: 'Public Health & Libraries' },
      { label: 'Impact', value: '330,000+ Borough Residents' },
    ],
    coverImage: './assets/aistudio/shisha_campaign_cover.png',
    artworkPieces: [
      {
        id: 'brent-shisha',
        title: 'Shisha: The Facts - Public Health Awareness Campaign A5 Leaflet',
        filename: '7904_Shisha_Leaflet_A5_v12_0497d3ed.pdf',
        category: 'Public Health & Civic Communications',
        dimensions: 'Civic Campaign A5 Multi-Page Suite • 300 DPI Pre-Press',
        description: 'Award-winning clarity: high-impact civic health awareness campaign for London Borough of Brent dispelling myths surrounding shisha smoke toxicity ("Shisha smoked for 45 minutes = 100 cigarettes worth of smoke").',
        previewUrl: './assets/aistudio/shisha_campaign_cover.png',
        specs: ['Reaching 330,000+ Residents', 'High-Contrast Inclusive Visuals', 'Multicultural Civic Accessibility'],
      },
      {
        id: 'brent-mag-spread-reggae',
        title: 'Your Brent Magazine Spread: "No Bass Like Home: Brent\'s Reggae Roots"',
        filename: 'Img_6001.jpg',
        category: 'Editorial Magazine Spread & Civic Culture',
        dimensions: 'A4 Double-Page Editorial Spread • Spring 2020 Issue (pp. 20-21)',
        description: 'Double-page Arts & Culture editorial feature celebrating Brent\'s rich reggae music history for Brent London Borough of Culture 2020, profiling Lovers Rock legend Carroll Thompson, DJ Shy One, and civic Culture Fund initiatives.',
        previewUrl: './assets/aistudio/IMG_6001_6f94d77f.jpeg',
        specs: ['Your Brent Magazine Spring 2020 (pp. 20-21)', 'Civic Culture & Heritage Editorial Feature', 'London Borough of Culture 2020 Typography'],
      },
      {
        id: 'brent-mag-page-grimecrime',
        title: 'Your Brent Magazine: "WANTED! For crimes against your streets"',
        filename: 'Img_5999.jpg',
        category: 'Civic Enforcement & Environmental Campaign',
        dimensions: 'Full A4 Editorial Page • Spring 2020 Issue (p. 32)',
        description: 'High-impact civic enforcement feature and public awareness campaign tackling fly-tipping and grime crime across the borough, integrating CCTV appeal evidence and "Love Where You Live" municipal branding.',
        previewUrl: './assets/aistudio/IMG_5999_15e8dad9.jpeg',
        specs: ['Your Brent Magazine Spring 2020 (p. 32)', 'CCTV Grime Crime Public Appeal Layout', 'Love Where You Live Civic Branding'],
      },
      {
        id: 'brent-mayor-wembley-tour',
        title: 'Mayor of Brent Exclusive Wembley Stadium Tour VIP Invitation',
        filename: 'Image.png',
        category: 'Mayoral Ceremonial & VIP Event Collateral',
        dimensions: 'Civic VIP Invitation Card & Itinerary Display',
        description: 'Official ceremonial VIP invitation for Mayor of Brent Cllr Ernest Ezeajughi hosting an exclusive tour of Wembley Stadium, incorporating the iconic Wembley Arch photography, mayoral chains of office portrait, and Brent civic identity.',
        previewUrl: './assets/aistudio/image_e4980fe9.png',
        specs: ['Office of the Mayor of Brent Cllr Ernest Ezeajughi', 'Official Wembley Stadium Event Branding', 'Timetable, Security Protocol & Accessibility Badging'],
      },
      {
        id: 'brent-housing-strategy',
        title: 'Brent Housing Partnership: Income Management Strategy 2006-2009 Multi-Page Spread',
        filename: 'a-portfolio-17-2000x1377.png',
        category: 'Civic Housing Strategy & Financial Analytics',
        dimensions: 'Full Strategy Document Suite • 3D Analytics & Demographic Spread',
        description: 'Comprehensive municipal publication design for Brent Housing Partnership (BHP) Income Management Strategy, featuring full color-coded pie charts, ethnic monitoring demographics, Rents Roadshow Kilburn Times editorial coverage, and collection performance metrics.',
        previewUrl: './assets/extracted_new/brent_housing_partnership/a-portfolio-17-2000x1377.png',
        specs: ['BHP Executive Strategy Document', '3D Demographic Pie Charts & Financial Data Tables', 'Tenant Engagement & Rents Roadshow Layouts'],
      },
      {
        id: 'brent-housing-popup-banner',
        title: 'Brent Housing Partnership: 5th Anniversary & Resident Open House Exhibition Display',
        filename: 'a-portfolio-18-2000x1377.png',
        category: 'Exhibition & Large-Format Event Graphics',
        dimensions: 'Pop-Up Exhibition Stand Display • Interchangeable Velcro Modular System',
        description: 'Large-format branded event display system created for BHP\'s 5th Anniversary & Awards Ceremony and Resident\'s Open House at Paul Daisley Hall, Brent Town Hall, Wembley. Features curved photographic roundels of local residents, estate architecture, and modular velcro event banners.',
        previewUrl: './assets/extracted_new/brent_housing_partnership/a-portfolio-18-2000x1377.png',
        specs: ['Brent Town Hall Wembley Civic Event', 'Photographic Roundel Vignettes', 'Interchangeable Modular Velcro Banner System'],
      },
      {
        id: 'brent-housing-mockup',
        title: 'Brent Housing Partnership: Strategy Document 3D Presentation Mockup',
        filename: 'blog-8-800x556.jpg',
        category: 'Publication 3D Mockup & Portfolio Presentation',
        dimensions: 'Prepress Presentation Mockup',
        description: '3D perspective studio mockup of the official Brent Housing Partnership Income Management Strategy brochure, showcasing cover typography, dynamic gradient arc identity, and crisp print finishing.',
        previewUrl: './assets/extracted_new/brent_housing_partnership/blog-8-800x556.jpg',
        specs: ['BHP Brand Identity Arc & Typography', 'Print Specimen Mockup', 'Civic Housing Collateral'],
      },
    ],
  },
  {
    id: 'dragonfly-dewalt-stanley',
    title: 'Dragonfly Ventures / DeWalt & Stanley',
    organisation: 'Dragonfly Venture / WIP – St Albans',
    timeframe: 'Aug 2022 – Oct 2022',
    category: 'Global Brand Licensing & 3D Motion',
    unlockScore: 233,
    harmonicTier: 3,
    subtitle: 'Digital Marketing & POS Campaigns for DeWalt & Stanley Licensed Workwear',
    summary:
      'Managed creative elements for digital marketing campaigns of global licensed industrial power tool brands DeWalt and Stanley Workwear. Created POS retail display materials, HTML email campaigns, branded packaging labels, and collaborated directly with 3D designers and stakeholders to produce promotional video animations.',
    keyHighlights: [
      'End-to-end execution of digital marketing campaigns for DeWalt & Stanley workwear.',
      'Point of Sale (POS) retail store display materials and branded packaging labels.',
      'Collaborated with 3D designers on promotional product launch videos and motion graphics.',
      'HTML email design and execution targeting industrial contractors and trade merchants.',
    ],
    tags: ['DeWalt', 'Stanley', 'Workwear', '3D Video', 'POS Displays', 'Branded Labels'],
    color: '#d4af37',
    accentColor: '#fde047',
    featuredQuote:
      'Industrial workwear demands rugged visual credibility: typography and 3D motion must feel as solid and dependable as the products themselves.',
    metrics: [
      { label: 'Licensed Brands', value: 'DeWalt & Stanley' },
      { label: 'Deliverables', value: 'POS Displays & 3D Video' },
      { label: 'Audience', value: 'Global Trade & Construction' },
    ],
    coverImage: './assets/aistudio/image_6d5c3406.jpeg',
    artworkPieces: [
      {
        id: 'dv-dewalt-woodridge-pos',
        title: 'DeWalt Woodridge Retail POS Display Box & Header Design',
        filename: 'Img_3870.jpg',
        category: 'POS Architecture & Retail Packaging',
        dimensions: 'Retail Point-of-Sale Unit • Howdens Commercial Campaign',
        description:
          'Point of sale display box and promotional header card designed for DeWalt licensed footwear (Howdens "DeWalt Woodridge" premium nubuck leather work boots with steel toe cap, special purchase campaign).',
        previewUrl: './assets/aistudio/image_6d5c3406.jpeg',
        specs: ['DeWalt Guaranteed Tough Brand Standards', 'Howdens Point-of-Sale Display Architecture', 'Special Purchase Campaign Callouts'],
      },
      {
        id: 'dv-pos-3937',
        title: 'DeWalt & Stanley Point of Sale (POS) Retail Display Stand',
        filename: 'Dragonfly Ventures - IMG_3937.jpg',
        category: 'POS Architecture & Retail Display',
        dimensions: 'Large Format Retail Unit • CMYK 300 DPI Pre-Press',
        description:
          'Modular retail floor stand graphics, shelf-talkers, and branded merchant facings engineered for DeWalt Guaranteed Tough and Stanley FatMax licensed heavy-duty workwear.',
        previewUrl: './portfolio/dragonfly-img-3937.svg',
        specs: ['300 DPI ISO 12647-2 Pre-Press', 'Spot UV & Spot Color Calibration', 'Trade Merchant Rollout across UK/EU'],
      },
      {
        id: 'dv-pkg-3867',
        title: 'Stanley Industrial Workwear Hangtag & Packaging Architecture',
        filename: 'Dragonfly Ventures - IMG_3867.jpg',
        category: 'Packaging Die-Line & Hangtag Suite',
        dimensions: 'Die-Cut Card & Carton Artworking • 1:1 Scale',
        description:
          'Technical packaging die-lines, heavy-duty carton box art, hanging tag systems with eyelets, care symbol artworking, and EAN-13 barcode compliance for Stanley licensed workwear.',
        previewUrl: './portfolio/dragonfly-img-3867.svg',
        specs: ['Custom Die-Cut Fold Indicators', 'EAN-13 Barcode Encoding', 'CORDURA® & EN ISO 13688 Compliance'],
      },
      {
        id: 'dv-motion-20',
        title: 'DeWalt Workwear: 3D Product Launch Video Animation (Full HD 1080p)',
        filename: 'DeWalt_Dragonfly_95f16727.mp4',
        category: '3D Motion Graphics & Broadcast Commercial Video',
        dimensions: 'Full HD 1080p Video • 15s Commercial Motion Asset',
        description:
          'Broadcast-quality 3D promotional animation produced for DeWalt Workwear, showcasing heavy-duty safety footwear features: Steel Toe Cap, Steel Midsole underfoot protection, and Water Resistant Leather Upper.',
        previewUrl: './assets/aistudio/dewalt_dragonfly_video_thumb.jpg',
        videoUrl: './assets/aistudio/DeWalt_Dragonfly_95f16727.mp4',
        specs: ['1080p 60fps Kinetic Product Animation', 'Steel Toe Cap & Midsole Feature Breakdown', 'Industrial Retail Point-of-Sale Launch Video'],
      },
    ],
  },
  {
    id: 'daltec',
    title: 'Daltec Ltd',
    organisation: 'Daltec Ltd – Watford',
    timeframe: 'Apr 2022 – May 2022',
    category: 'Commercial Packaging & Digital Assets',
    unlockScore: 55,
    harmonicTier: 1,
    subtitle: 'Branded Packaging Labels, Animated Social Content & HTML Emails',
    summary:
      'Freelance graphic design delivering commercial packaging labels, animated social media advertisements, and structured responsive HTML emails for vehicle electronics distributor Daltec Ltd.',
    keyHighlights: [
      'Commercial packaging labels and industrial specifications.',
      'Engaging animated social media graphics and product announcement animations.',
      'Responsive HTML email layouts with optimized click-through pathways.',
    ],
    tags: ['Daltec', 'Packaging Design', 'Animated Graphics', 'HTML Email'],
    color: '#4f46e5',
    accentColor: '#818cf8',
    metrics: [
      { label: 'Sector', value: 'Vehicle Electronics' },
      { label: 'Deliverables', value: 'Packaging & Animation' },
    ],
    coverImage: './assets/daltec_clean/SCOSCHE_Eshot-260422_copy.jpg',
    artworkPieces: [
      {
        id: 'daltec-scosche-eshot-std',
        title: 'SCOSCHE Vehicle Tech Dealer Eshot Campaign (Full Resolution Master)',
        filename: 'SCOSCHE Eshot-260422 copy.jpg',
        category: 'HTML Email & Digital Marketing Campaign',
        dimensions: 'Commercial Direct Marketing Eshot (600px Retina Master)',
        description:
          'High-conversion trade marketing email blast designed for Daltec dealer networks promoting the authorised SCOSCHE vehicle mount and fast-charging StrikeLine product lines.',
        previewUrl: './assets/daltec_clean/SCOSCHE_Eshot-260422_copy.jpg',
        specs: ['Multi-Client HTML Email Compatibility', 'Trade Wholesale Margin Callouts', 'Sent 26-04-2022 to Verified Trade Accounts'],
      },
      {
        id: 'daltec-scosche-eshot-blanks',
        title: 'SCOSCHE Eshot Dealer Pricing Matrix (Blanks for Price Customization)',
        filename: 'SCOSCHE Eshot-260422 copy_WITH BLANKS FOR PRICES.jpg',
        category: 'Customizable Dealer Trade Template',
        dimensions: 'Dynamic Price Slot Edition • Trade Reseller Layout',
        description:
          'Customised dealer reseller edition featuring blank highlighted pricing fields, allowing regional sales reps and automotive stockists to overprint tiered customer prices.',
        previewUrl: './assets/daltec_clean/SCOSCHE_Eshot-260422_copy_WITH_BLANKS_FOR_PRICES.jpg',
        specs: ['Variable Regional Pricing Callouts', 'Dealer Margin Blank Fields', 'Customizable Wholesale Order CTA'],
      },
      {
        id: 'daltec-label-60cm',
        title: 'Daltec Black Design Security Equipment Label (60cm x 10cm)',
        filename: '1. Black Daltec design label (W)60cm x (H)10cm.pdf',
        category: 'Industrial Packaging & Commercial Hardware Labelling',
        dimensions: 'Wide Chassis Banner Label • 600mm x 100mm Prepress Master',
        description:
          'Heavy-duty industrial vehicle equipment label engineered for Daltec commercial hardware, packaging cases, and distributor showroom displays.',
        previewUrl: './assets/daltec_clean/1._Black_Daltec_design_label___(W)60cm_x_(H)10cm.png',
        specs: ['60cm x 10cm Heavy-Duty Vinyl Specification', 'High-Contrast White on Black Automotive Identity', 'Precision Die-Cut Bleed Guides'],
      },
      {
        id: 'daltec-label-25cm',
        title: 'Daltec Black Design Security Label (25cm x 10cm)',
        filename: '2. Black Daltec design label (W)25cm x (H)10cm.pdf',
        category: 'Industrial Packaging & Hardware Labelling',
        dimensions: 'Compact Chassis Label • 250mm x 100mm Prepress Master',
        description:
          'Compact technical equipment label engineered for in-vehicle security modules, wiring enclosures, and distributor packaging boxes.',
        previewUrl: './assets/daltec_clean/2._Black_Daltec_design_label___(W)25cm_x_(H)10cm.png',
        specs: ['25cm x 10cm Compact Specification', 'Direct Vision Standard Equipment Labelling', 'Automotive Fleet Hardening'],
      },
      {
        id: 'daltec-label-minibar',
        title: 'DalTec Mini Light Bar Commercial Label & Product Packaging',
        filename: 'Img_5997.jpg',
        category: 'Automotive Product Packaging & Technical Labelling',
        dimensions: 'Vehicle Electronics Packaging Label • CMYK Pre-Press',
        description:
          'Technical commercial label design for DalTec Mini Light Bar vehicle warning beacons, featuring regulatory compliance specs (ECE R65, 10-30V DC, 19 flash patterns, IP67 waterproof) and high-visibility corporate identity.',
        previewUrl: './assets/aistudio/IMG_5997_142faf3b.jpeg',
        specs: ['ECE R65 & IP67 Regulatory Compliance', '10-30V DC Technical Specifications', 'High-Contrast Red & White Automotive Identity'],
      },
      {
        id: 'daltec-label-wide',
        title: 'DalTec Commercial Light Bar Chassis & Packaging Label',
        filename: 'Img_5998.jpg',
        category: 'Automotive Warning Lighting Packaging',
        dimensions: 'Wide-Format Chassis Label • 10-30V DC Heavy Duty',
        description:
          'Wide-format technical packaging label engineered for DalTec full-size vehicle light bars, incorporating barcode whiteout window, voltage ratings, and thermal tolerance ranges (-45~60°C).',
        previewUrl: './assets/aistudio/IMG_5998_05c1c3c4.jpeg',
        specs: ['10-30V DC ECE R65 Approved', 'Barcode & Serial Number Overprint Field', 'Heavy-Duty Industrial Fleet Standards'],
      },
    ],
  },
  {
    id: 'blaize-carr',
    title: 'Blaize Carr Holdings',
    organisation: 'Blaize Carr Holdings (Executive Services London)',
    timeframe: 'Independent Portfolio',
    category: 'Corporate Identity & Holdings Systems',
    unlockScore: 610,
    harmonicTier: 5,
    subtitle: 'Prestige Automotive Fleet Systems, Luxury Car Hire & Corporate Publication Architecture',
    summary:
      'Corporate brand identity, visual guidelines, and luxury publication collateral engineered for Blaize Carr Holdings and its prestige fleet subsidiary, Executive Services London Ltd. Communicating institutional security, automotive prestige, and typographic refinement across executive travel brochures and digital assets.',
    keyHighlights: [
      'Art-directed prestige automotive hire publications ("Accelerate YOUR Passion").',
      'Designed corporate fleet showcases featuring Rolls-Royce, Mercedes-Benz, and BMW luxury lines.',
      'Corporate stationery, visual standards manual, and high-impact vector typography.',
      'Responsive information architecture connecting commercial vehicle hire with central London executive clients.',
    ],
    externalUrl: './assets/aistudio/Blaaize_Carr-03_de6d5a0e.jpg',
    sampleUrl: './assets/aistudio/Blaaize_Carr-03_de6d5a0e.jpg',
    tags: ['Blaize Carr', 'Executive Services', 'Luxury Fleet', 'Automotive', 'Brochures', 'Branding'],
    color: '#2563eb',
    accentColor: '#93c5fd',
    metrics: [
      { label: 'Subsidiary', value: 'Executive Services London' },
      { label: 'Discipline', value: 'Luxury Fleet & Branding' },
      { label: 'Sector', value: 'Prestige Vehicle Hire' },
    ],
    coverImage: './assets/aistudio/Blaaize_Carr-03_de6d5a0e.jpg',
    artworkPieces: [
      {
        id: 'bch-exec-services-cover',
        title: 'Executive Services London: "Accelerate YOUR Passion" Prestige Brochure Cover',
        filename: 'Blaaize_Carr-03.jpg',
        category: 'Luxury Automotive Publication Cover',
        dimensions: 'A4 Landscape Brochure • High-Gloss Prepress',
        description:
          'Prestige automotive hire brochure cover design for Executive Services London Ltd (Blaize Carr Holdings fleet division, Unimax House, NW10 London). Incorporates refined metallic red-and-charcoal visual architecture, subtle ornamental filigree patterning, and Rolls-Royce Spirit of Ecstasy chrome insignia photography.',
        previewUrl: './assets/aistudio/Blaaize_Carr-03_de6d5a0e.jpg',
        specs: ['Prestige Automotive Visual Architecture', 'Rolls-Royce Insignia Photography', 'Executive Services London Ltd (NW10)'],
      },
      {
        id: 'bch-exec-services-spread',
        title: 'Executive Services London: "Why Hire?" Fleet Editorial Spread',
        filename: 'Blaaize_Carr-04.jpg',
        category: 'Corporate Editorial Layout & Commercial Fleet Spread',
        dimensions: 'Double Page Editorial Spread • High-Res Master',
        description:
          'Interior editorial spread detailing executive car hire services into Central London, featuring Mercedes-Benz luxury SUV and BMW M3 sports coupe trackside photography, corporate philosophy typography, and booking hierarchy.',
        previewUrl: './assets/aistudio/Blaaize_Carr-04_1ed61de8.jpg',
        specs: ['Mercedes-Benz & BMW Fleet Highlights', 'Central London Executive Transit Guidelines', 'High-Gloss Prepress Publication Standards'],
      },
      {
        id: 'bch-meet-greet-spread',
        title: 'Executive Services London: Airport Meet & Greet Luxury Fleet Editorial Spread',
        filename: 'page_32.png',
        category: 'Luxury Fleet Brochure & Editorial Spread (pp. 03-06)',
        dimensions: 'Double A4 Landscape Editorial Layout • Prepress Master',
        description:
          'Multi-page luxury automotive publication spread: "Make The Right 1st Impression" featuring high-performance GT2 sports coupe, "Airport Meet & Greet: A solution that works for your business" with Porsche Cayenne, and "Vehicle Hire Made Simple: Economy (Fiat 500), Luxury (Rolls-Royce), Performance, Extra Seating (Mercedes GL), Commercial (Transit), Event (Bentley)".',
        previewUrl: './portfolio/pages/page_32.png',
        specs: ['Corporate Accounts & Block Plans Architecture', 'Airport Meet & Greet Service Protocols (Luton & Gatwick)', 'Six-Tier Vehicle Hire Categorization'],
      },
      {
        id: 'drivewise-couriers-identity',
        title: 'DriveWise Couriers: Dynamic Speed-Monogram Brand Identity',
        filename: 'drivewise-branding4.jpg',
        category: 'Brand Identity & Express Logistics Monogram',
        dimensions: 'Vector Monogram & Identity System',
        description:
          'High-speed logistics visual identity combining a delivery truck silhouette, aerodynamic speed lines, and an integrated "W" monogram in high-visibility vermilion and cobalt blue.',
        previewUrl: './assets/extracted_new/blaize_carr/drivewise-branding4.jpg',
        specs: ['Dynamic Speed-Line Typography', 'Fleet Vehicle Livery Application', 'High-Visibility Chromatic Contrast'],
      },
      {
        id: 'wise-recruit-brand-logo',
        title: 'Wise Recruit: Dynamic Personnel Recruitment Monogram',
        filename: 'wise-recruit-logo.png',
        category: 'Staffing & Recruitment Visual Identity',
        dimensions: 'Vector Monogram & Icon System',
        description:
          'Clean corporate recruitment mark integrating three forward-moving human figures into a winged dynamic "WR" monogram for professional staffing and courier driver talent placement.',
        previewUrl: './assets/extracted_new/blaize_carr/wise-recruit-logo.png',
        specs: ['HR & Personnel Placement Identity', 'Forward-Motion Workforce Symbolism', 'Clean Vector Scalability'],
      },
      {
        id: 'drivewise-social-media',
        title: 'DriveWise: Social Media Brand Icon & Vibrant Colorways',
        filename: 'drivewise-logo4social.jpg',
        category: 'Digital Brand Asset & Social Iconography',
        dimensions: 'Social Media Avatar & Digital App Icon',
        description:
          'Digital-optimized app icon and avatar featuring electric pastel coral and mint green colorways designed for high-resolution app store listings and social channels.',
        previewUrl: './assets/extracted_new/blaize_carr/drivewise-logo4social.jpg',
        specs: ['App Store & Social Profile Format', 'High-Contrast Dual Colorways', 'Digital Scalability'],
      },
    ],
  },
  {
    id: 'scope-ipem',
    title: 'Scope Magazine (IPEM)',
    organisation: 'Institute of Physics and Engineering in Medicine',
    timeframe: 'Century One Era (2016 – 2018)',
    category: 'Medical Physics & Engineering Publishing',
    unlockScore: 377,
    harmonicTier: 4,
    subtitle: 'Official Membership Journal for Medical Physicists & Bio-Engineers (PPA Award Finalist)',
    summary:
      'Editorial art direction, layout engineering, and cover design for Scope magazine, the official quarterly publication of the Institute of Physics and Engineering in Medicine (IPEM). Led visual transformation that earned Scope a finalist nomination at the 2016 PPA Awards for Membership Magazine of the Year. Translates high-density radiation oncology, diagnostic radiology, and clinical bio-engineering research into accessible, beautifully balanced editorial spreads.',
    keyHighlights: [
      '2016 Finalist: PPA Awards Membership Magazine of the Year.',
      'Designed covers and technical research spreads across oncology physics, MRI safety, and bio-engineering.',
      'Art-directed landmark covers including the 2018 "Year of Engineering" 3D gear visual and WWI medical physics history.',
      'Prepress color calibration and micro-photography retouching for scientific and medical diagnostic scans.',
    ],
    externalUrl: './assets/aistudio/c7josnyu0aiyfrb_cd4a47ae.jpeg',
    sampleUrl: './assets/aistudio/c7josnyu0aiyfrb_cd4a47ae.jpeg',
    tags: ['Scope IPEM', 'PPA Finalist', 'Medical Physics', 'Editorial Design', 'Bio-engineering', 'Oncology'],
    color: '#0284c7',
    accentColor: '#67e8f9',
    featuredQuote:
      'Designing for medical physicists requires an absolute respect for technical precision while creating breathing room for complex scientific discovery.',
    metrics: [
      { label: 'Award', value: 'PPA 2016 Finalist' },
      { label: 'Institute', value: 'IPEM UK' },
      { label: 'Circulation', value: 'Quarterly Members' },
      { label: 'Discipline', value: 'Medical Physics' },
    ],
    coverImage: './assets/aistudio/c7josnyu0aiyfrb_cd4a47ae.jpeg',
    artworkPieces: [
      {
        id: 'scope-ppa-finalist-desk',
        title: 'Scope Magazine PPA Awards 2016 Finalist Presentation (Desk & iPad Suite)',
        filename: 'c7josnyu0aiyfrb.jpeg',
        category: 'PPA Award Finalist • Editorial & Digital Publishing',
        dimensions: 'Magazine Spread & Tablet Presentation Suite',
        description:
          'Scope March 2017 (Vol 26 Issue 1) celebrating IPEM\'s nomination as PPA 2016 Finalist for Membership Magazine of the Year. Showcases physical magazine print paired with responsive digital iPad edition and "Managing computing activities" research feature.',
        previewUrl: './assets/aistudio/c7josnyu0aiyfrb_cd4a47ae.jpeg',
        specs: ['PPA 2016 Finalist: Membership Magazine of the Year', 'Digital Tablet & Print Synergy', 'Institute of Physics and Engineering in Medicine'],
      },
      {
        id: 'scope-ppa-cover-solo',
        title: 'Scope PPA 2016 Finalist Cover Feature: Medical Physics Innovation',
        filename: 'team-05.jpg',
        category: 'Award-Nominated Cover Art Direction',
        dimensions: 'A4 Front Cover • High-Resolution Prepress',
        description:
          'Front cover art direction featuring the official PPA 2016 Finalist badge, showcasing 3D cranial tomography scan visuals on an iPad display, highlighting "Spotlight on best educational practice", "Ten tips for safer software", and "Inside-out innovation in the NHS".',
        previewUrl: './assets/aistudio/team-05_1a684662.jpg',
        specs: ['PPA Finalist Badge Integration', 'NHS Medical Software & Innovation Focus', 'High-Contrast Medical Diagnostics Color Grid'],
      },
      {
        id: 'scope-brachytherapy-spread',
        title: 'Scope Vol 26 Issue 4: Brachytherapy Practices Spread & Cover',
        filename: 'drabsdcxuaazuza-1.jpeg',
        category: 'Clinical Oncology Research & Editorial Layout',
        dimensions: 'A4 Double Page Spread & Front Cover',
        description:
          'December 2017 issue cover paired with high-density double page academic spread ("Survey of prostate brachytherapy practices 2014-16", Belfast City Hospital / Northern Ireland Cancer Centre) and "INBRIEF Radiosensitivity Model".',
        previewUrl: './assets/aistudio/drabsdcxuaazuza-1_6f3fa271.jpeg',
        specs: ['Survey of Prostate Brachytherapy Practices 2014-16', 'Special Focus Public Engagement', 'High-Density Academic Statistical Tables'],
      },
      {
        id: 'scope-workforce-ismrm',
        title: 'Scope Vol 27 Issue 1: "Workforce Growth" & ISMRM Hawaii Spread',
        filename: 'blog-4.jpg',
        category: 'Global Medical Physics Feature & Event Report',
        dimensions: 'A4 Double Page Feature Spread & Cover',
        description:
          'March 2018 issue cover ("Workforce growth: Medical physics worldwide") paired with open interior editorial spread covering the ISMRM Annual Meeting in Hawaii (Dr Kevin Ray, University of Oxford) with coastal photography and proportional typography.',
        previewUrl: './assets/aistudio/blog-4_e98e1d09.jpg',
        specs: ['Proton Therapy Service Special Focus', 'ISMRM Annual Meeting Hawaii Special Report', 'Proportional Modular Typographic Grid'],
      },
      {
        id: 'scope-year-of-engineering',
        title: 'Scope Vol 27 Issue 3: "Year of Engineering" 3D Cover Feature',
        filename: 'photo-7.jpg',
        category: '3D Graphic Cover Art Direction',
        dimensions: 'A4 Magazine Cover • 3D Render Artworking',
        description:
          'September 2018 cover design for the UK national "Year of Engineering" campaign ("Be inspired - make a difference"), art-directing 3D interlocking mechanical gears representing Research, Industry, Training, Biomedical, Rehabilitation, Maintenance, and Physiological sciences.',
        previewUrl: './assets/aistudio/photo-7_56c88fea.jpg',
        specs: ['UK Year of Engineering 2018 Campaign', '3D Interlocking Gear Graphic Conceptualization', 'Special Focus: Engineering & Software'],
      },
      {
        id: 'scope-hirtz-compass',
        title: 'Scope Vol 25 Issue 1: "The Hirtz Compass: X-ray Guided Surgery in WWI"',
        filename: 'cdlnu45w8aa-sp8.jpeg',
        category: 'Historical Medical Physics Cover & Feature',
        dimensions: 'Printed Fan Spread • High-Density Press Run',
        description:
          'Multiple printed copies of the landmark March 2016 edition featuring historical medical physics research into the Hirtz compass X-ray surgical targeting system during World War I, alongside clinical technology calibration reports.',
        previewUrl: './assets/aistudio/cdlnu45w8aa-sp8_d97cb09a.jpeg',
        specs: ['WWI Medical Physics History Archive', 'HSST Equivalence & Honours Nominations', '300 DPI Pre-Press Print Run Quality'],
      },
      {
        id: 'scope-limb-prostheses',
        title: 'Scope Vol 25 Issue 2: "Soldiers Without Arms: Limb Prostheses in WWI"',
        filename: 'ckg98ewweaeqpp.jpeg',
        category: 'Biomedical Engineering & Archival Research',
        dimensions: 'Printed Fan Spread • Archival Editorial Layout',
        description:
          'June 2016 edition spread showcasing historical biomedical engineering artifacts, wartime arm prostheses attachments, and spotlight on educational practice in teaching MRI safety.',
        previewUrl: './assets/aistudio/ckg98ewweaeqpp-800x400_4ca3b4b0.jpeg',
        specs: ['Historical Prosthetic Engineering Artefacts', 'MRI Safety Teaching Guidelines', 'Volume 25 Issue 2 Print Edition'],
      },
    ],
  },
  {
    id: 'jt-holiday-jetline',
    title: 'JT Holiday Group / Jetline',
    organisation: 'JT Holiday Group – London',
    timeframe: 'Nov 2014 – May 2015',
    category: 'Travel Web Design & National Press',
    unlockScore: 144,
    harmonicTier: 2,
    subtitle: 'Web Re-Skinning, National Press Adverts & Multi-Page Brochures',
    summary:
      'Re-designed and re-skinned high-traffic travel websites, produced responsive HTML email campaigns, and created print adverts for the UK National Press alongside full-color holiday brochures.',
    keyHighlights: [
      'Comprehensive UI redesign and reskinning of commercial travel booking engines.',
      'High-conversion print advertisements placed in the UK National Press.',
      'Multi-page travel brochures, page layouts, and vector artworking.',
    ],
    externalUrl: './portfolio/JCokePortfolio181219.pdf',
    sampleUrl: './portfolio/JCokePortfolio181219.pdf',
    tags: ['Jetline', 'National Press', 'Travel', 'HTML Email', 'Brochures'],
    color: '#0284c7',
    accentColor: '#7dd3fc',
    metrics: [
      { label: 'Reach', value: 'UK National Press' },
      { label: 'Discipline', value: 'Web & Print Adverts' },
    ],
    coverImage: './portfolio/pages/page_20.png',
    artworkPieces: [
      {
        id: 'jetline-brochure-20',
        title: 'Our Best Holidays & Norwegian Cruise Line Web Portal & Offers',
        filename: 'page_20.png',
        category: 'Travel Booking UI & Cruise Campaigns',
        dimensions: 'Full Portal Layout & Campaign Specials',
        description: 'Multi-brand travel search portal and cruise package display designed for Norwegian Cruise Line, Our Best Holidays, and Jetline.',
        previewUrl: './portfolio/pages/page_20.png',
        specs: ['Direct Response Conversion Architecture', 'Travel Search Booking Engine', 'National Cruise Line Promotions'],
      },
      {
        id: 'jetline-spread-22',
        title: 'Royal Caribbean "Royal Collection" Direct Mail Brochure & Spread',
        filename: 'page_22.png',
        category: 'Luxury Travel Direct Mail & Publication',
        dimensions: 'A4 Landscape Double-Sided Folded Mailer',
        description: 'Prestigious direct-mail brochure for Royal Caribbean\'s Royal Collection, featuring Venice harbor photography, Grand Tour of Italy itineraries, and Royal Mail postal window integration.',
        previewUrl: './portfolio/pages/page_22.png',
        specs: ['Royal Caribbean Cruise Line', 'Royal Mail Direct Marketing Format', 'Multi-Itinerary Pricing Grid'],
      },
      {
        id: 'jetline-spread-21',
        title: 'What\'s on TV National Press Travel Offers: Orlando & Corfu',
        filename: 'page_21.png',
        category: 'National Press Print Advertising',
        dimensions: 'Full Page National Press Feature (What\'s on TV Magazine)',
        description: 'Direct-response national press travel advertisements for Orlando Fun & Caribbean Sun and 4 Star Corfu Beach Holiday with dedicated telephony lines.',
        previewUrl: './portfolio/pages/page_21.png',
        specs: ['What\'s on TV Magazine Placement', 'Direct Response Telephony Tracking', 'Jetline Cruise & Holidays Integration'],
      },
      {
        id: 'jetline-spread-19',
        title: 'Reduced to Clear Holidays & Cunard Cruise Campaigns',
        filename: 'page_19.png',
        category: 'Multi-Brand Web & Print Advertising',
        dimensions: 'Full Page Portal Screen & Cunard Advertising Strip',
        description: 'Reduced to Clear Holidays multi-destination travel portal and Cunard luxury no-fly cruise national advertising series with free Niagara Falls excursion highlights.',
        previewUrl: './portfolio/pages/page_19.png',
        specs: ['Cunard Luxury Cruise Promotion', 'Direct Booking Flow', 'Multi-Device Web Portal'],
      },
      {
        id: 'jetline-orlando-ad',
        title: 'What\'s on TV Travel Offer: Orlando Fun & Caribbean Sun (£999pp)',
        filename: 'a-portfolio-24-2000x2278.png',
        category: 'National Magazine Full-Page Print Campaign',
        dimensions: 'A4 Full Page Magazine Display (2000 x 2278)',
        description: 'High-conversion national press print ad for What\'s on TV: 15 nights Orlando & Caribbean Sun including flights, Disney / Universal rental car, and 7 nights Carnival Splendor Caribbean cruise.',
        previewUrl: './assets/extracted_new/jt_holiday_group_jetline/a-portfolio-24-2000x2278.png',
        specs: ['Full Page Press Specimen', '0800 082 2187 Tracked Inbound Telephony', 'ATOL 6153 & ABTA J1693 Compliance'],
      },
      {
        id: 'jetline-corfu-ad',
        title: 'What\'s on TV Travel Offer: 4 Star Corfu Beach Holiday (£299pp)',
        filename: 'a-portfolio-25-2000x2278.png',
        category: 'National Magazine Full-Page Print Campaign',
        dimensions: 'A4 Full Page Magazine Display (2000 x 2278)',
        description: 'Direct response national press campaign for Mareblue Beach Resort Corfu: 7 nights all-inclusive stay with flights and airport transfers from £299pp.',
        previewUrl: './assets/extracted_new/jt_holiday_group_jetline/a-portfolio-25-2000x2278.png',
        specs: ['Mareblue Beach Resort Photography', '0800 368 6778 Dedicated Line', 'Jetline Holidays National Campaign'],
      },
      {
        id: 'jetline-best-holidays-ui',
        title: 'Our Best Holidays: Interactive Travel Portal & Holiday Booking Interface',
        filename: 'a-portfolio-22-2000x1215.png',
        category: 'Digital Web Portal & E-Commerce UI',
        dimensions: 'Desktop Web Portal Layout (2000 x 1215)',
        description: 'Comprehensive travel booking portal user interface featuring dynamic flight/holiday search engine, newsletter capture, and seasonal multi-destination price matrices (Iceland, Disneyland Paris, Lanzarote, Sharm el-Sheikh).',
        previewUrl: './assets/extracted_new/jt_holiday_group_jetline/a-portfolio-22-2000x1215.png',
        specs: ['Travel Search Engine Form Controls', 'Interactive Price Matrix Design', 'Clear Conversion Architecture'],
      },
      {
        id: 'jetline-royal-caribbean-mailer',
        title: 'Royal Caribbean International: "Royal Collection" Direct Mail & Cruise Suite',
        filename: 'a-portfolio-20.png',
        category: 'Luxury Direct Mailer & Cruise Advertising Suite',
        dimensions: 'Panoramic Direct Mailer & Ad Strip Suite',
        description: 'Complete promotional direct mailer suite featuring Venice Grand Canal panorama, Royal Caribbean Grand Tour of Italy itineraries, and national cruise advertising strips for Cunard, Norwegian Cruise Line, and Holland America Line.',
        previewUrl: './assets/extracted_new/jt_holiday_group_jetline/a-portfolio-20-800x542.png',
        specs: ['Royal Mail Direct Postal Integration', 'Venice Grand Canal Architectural Photography', 'Multi-Brand Luxury Cruise Line Partners'],
      },
    ],
  },
  {
    id: 'mysheabutter',
    title: 'MySheaButter',
    organisation: 'MySheaButter Organic Cosmetics',
    timeframe: 'Brand & E-Commerce',
    category: 'E-Commerce & Organic Packaging',
    unlockScore: 610,
    harmonicTier: 5,
    subtitle: 'Brand Packaging, Natural Product Aesthetics & E-Commerce Art Direction',
    summary:
      'Complete packaging design system, 3D container visualization, and e-commerce brand identity for organic skincare producer MySheaButter. Created production-ready labels and product line artwork across jars, squeezer tubes, and lotion bottles for 6 signature formulas with vegan and Halal regulatory compliance.',
    keyHighlights: [
      'Engineered complete production label die-lines across 6 fragrance formulas.',
      'Designed 3D studio product renders for cosmetic jars, squeeze tubes, and pump bottles.',
      'Embedded regulatory compliance: QR traceability, INCI ingredients, Halal and Vegan trust marks.',
      'Developed warm, botanical earth-toned color hierarchy compliant with accessible display standards.',
    ],
    externalUrl: './assets/aistudio/Mysheabutter5_e4736a88.png',
    sampleUrl: './assets/aistudio/Mysheabutter5_e4736a88.png',
    tags: ['MySheaButter', 'Cosmetics Packaging', 'Organic Brand', '3D Renders', 'E-Commerce'],
    color: '#d97706',
    accentColor: '#fcd34d',
    metrics: [
      { label: 'Formulas', value: '6 Product Lines' },
      { label: 'Packaging', value: 'Jars, Tubes & Bottles' },
      { label: 'Compliance', value: 'Halal & Vegan Certified' },
      { label: 'Discipline', value: '3D & Packaging Design' },
    ],
    coverImage: './assets/aistudio/Mysheabutter5_e4736a88.png',
    artworkPieces: [
      {
        id: 'msb-complete-suite',
        title: 'MySheaButter Complete Product Line & Label Packaging Suite',
        filename: 'Mysheabutter5.png',
        category: 'Cosmetics Range Packaging & Regulatory Print Master',
        dimensions: 'Full Production Master Sheet • Multi-Variant',
        description:
          'Complete production print sheet for MySheaButter body cream labels across 6 fragrance formulas (Tropical Cool, Sweet Cherry, Tropical Sweetness, Baby Powder, So Natural Pure Organic, and Parisienne Vanilla). Features authentic QR verification, Halal and Vegan compliance seals, 200ml volume indicators, and 3D studio product container renders.',
        previewUrl: './assets/aistudio/Mysheabutter5_e4736a88.png',
        specs: ['6 Production Fragrance Label Variants', 'Halal, Vegan & QR Verification Seals', 'Studio 3D Jar Renders & Die-Lines'],
      },
      {
        id: 'msb-jar-renders',
        title: 'MySheaButter "Tropical Cool" 3D Cosmetic Jar Packaging Render',
        filename: 'Mysheabutter2-01.jpg',
        category: '3D Product Container & Cosmetic Jar Packaging',
        dimensions: 'Studio 3D Product Render • High-Resolution',
        description:
          'High-fidelity 3D studio product render showcasing the dark screw-cap cosmetics jar with gold-foil textured botanical wrap label and Halal certification.',
        previewUrl: './assets/aistudio/Mysheabutter2-01_8ead0e58.jpg',
        specs: ['3D Studio Lighting & Texture Mapping', 'Gold Foil Botanical Label Architecture', 'Retail Shelf Presentation'],
      },
      {
        id: 'msb-tubes-tropical',
        title: 'MySheaButter "Tropical Cool" & "So Natural" Body Cream Tubes',
        filename: 'Mysheabutter2.jpg',
        category: 'Squeezer Tube Packaging Design',
        dimensions: 'Dual-Product Squeezer Packaging Mockup',
        description:
          'Squeezer tube packaging designs for Tropical Cool and So Natural Pure Organic formulas, featuring tactile stitched texture accents and flip-top cap mechanics.',
        previewUrl: './assets/aistudio/Mysheabutter2_01de0154.jpg',
        specs: ['Squeezer Tube Ergonomics', 'Two-Tone Botanical Palette', 'Organic Cosmetic Standards'],
      },
      {
        id: 'msb-tubes-cherry',
        title: 'MySheaButter "Sweet Cherry" & "Baby Powder" Body Cream Tubes',
        filename: 'Mysheabutter1.jpg',
        category: 'Squeezer Tube Packaging Design',
        dimensions: 'Dual-Product Squeezer Packaging Mockup',
        description:
          'Squeezer tube packaging designs for Sweet Cherry (crimson header) and Baby Powder (mauve header) skincare formulas.',
        previewUrl: './assets/aistudio/Mysheabutter1_102498b5.jpg',
        specs: ['Color-Coded Scent Differentiation', 'Tactile Label Embellishment', 'High-Contrast Typography'],
      },
      {
        id: 'msb-bottle-sweetness',
        title: 'MySheaButter "Tropical Sweetness" Lotion Bottle Packaging',
        filename: 'Mysheabutter3.jpg',
        category: 'Lotion Bottle Packaging & 3D Render',
        dimensions: 'Bottle Packaging 3D Render Mockup',
        description:
          '3D product packaging mockup for the Tropical Sweetness body cream pump/screw lotion bottle, highlighting botanical logo lockup and warm gradient accents.',
        previewUrl: './assets/aistudio/Mysheabutter3_baf14acd.jpg',
        specs: ['Warm Amber & Terracotta Palette', 'Organic Skincare Brand Hierarchy', '3D Container Visualization'],
      },
      {
        id: 'msb-product-stone-shoot',
        title: 'MySheaButter: Organic Body Cream 200ml & Jar Lid Zen Stone Balancing Studio Shoot',
        filename: 'MySheaButter11.jpg',
        category: 'Product Studio Photography & Cosmetics Advertising',
        dimensions: 'Commercial Studio Still Life • High-Resolution Master',
        description:
          'High-end studio product shoot featuring the 200ml Tropical Sweetness body cream pump dispenser bottle, branded circular jar lid ("My Skins Best Friend" botanical heart emblem), and a sculptural stack of three balanced zen river stones against a clean minimalist studio backdrop.',
        previewUrl: './assets/aistudio/MySheaButter11_20d88012.jpg',
        specs: ['Natural Zen Balancing Aesthetic', '200ml Pump Bottle & Jar Lid Composition', 'Clean Minimalist Editorial Lighting'],
      },
    ],
  },
  {
    id: 'madison',
    title: 'Madison',
    organisation: 'Madison Fashion & Lifestyle',
    timeframe: 'Brand & Editorial',
    category: 'Brand Architecture & Publication Layout',
    unlockScore: 377,
    harmonicTier: 4,
    subtitle: 'High-Fashion Editorial Spread Layouts & Minimalist Visual Systems',
    summary:
      'Art direction, editorial layout pacing, and visual branding systems crafted for Madison. Balances luxury minimalism, generous negative space, and curated typographic hierarchy across print editorial spreads and digital fashion campaigns.',
    keyHighlights: [
      'Curated typographic scale adhering to harmonic proportional balance.',
      'High-fashion / lifestyle editorial pacing and image manipulation.',
      'Refined monochrome and luxury minimalist layout architecture.',
    ],
    externalUrl: './assets/aistudio/archive_extracted/Madisson/a-portfolio-12.png',
    sampleUrl: './assets/aistudio/archive_extracted/Madisson/a-portfolio-12.png',
    tags: ['Madison', 'Fashion Editorial', 'Typography', 'Minimalism', 'Lifestyle'],
    color: '#be185d',
    accentColor: '#f472b6',
    metrics: [
      { label: 'Discipline', value: 'Fashion Editorial' },
      { label: 'Aesthetic', value: 'Luxury Minimalism' },
    ],
    coverImage: './assets/aistudio/archive_extracted/Madisson/a-portfolio-12.png',
    artworkPieces: [
      {
        id: 'madison-portfolio-12',
        title: 'Madison Lifestyle Brand Campaign & Editorial Spread',
        filename: 'a-portfolio-12.png',
        category: 'Fashion & Lifestyle Editorial Art Direction',
        dimensions: 'Double Page Editorial Layout • High-Res Master',
        description:
          'Sophisticated editorial pacing and typography scale balancing luxury minimalism with bold visual hierarchy for Madison.',
        previewUrl: './assets/aistudio/archive_extracted/Madisson/a-portfolio-12.png',
        specs: ['Harmonic Proportional Layout Scale', 'Luxury Fashion Minimalist Pacing', 'Editorial Retouching Workflow'],
      },
      {
        id: 'madison-blog-editorial',
        title: 'Madison Digital Campaign & Brand Identity Suite',
        filename: 'blog-13.jpeg',
        category: 'Digital Brand Collateral & Web Feature',
        dimensions: 'Editorial Web Key Visual • High-Resolution',
        description:
          'Editorial digital campaign key visual showcasing typography elegance and fashion marketing presence across modern digital channels.',
        previewUrl: './assets/aistudio/archive_extracted/Madisson/blog-13.jpeg',
        specs: ['Digital Editorial Spread Layout', 'High-Impact Typographic Focal Point', 'Century One Lifestyle Archive'],
      },
      {
        id: 'madison-thumb-brand',
        title: 'Madison Brand Identity Vignette',
        filename: 'thumb-1.jpg',
        category: 'Brand Identity & Typographic Signature',
        dimensions: 'Brand Square Matrix • 500×500',
        description:
          'Brand emblem and visual identity square for Madison lifestyle communications, highlighting typographic balance.',
        previewUrl: './assets/aistudio/archive_extracted/Madisson/thumb-1.jpg',
        specs: ['Brand Identity Suite', 'Square Grid Asset', 'Minimalist Visual Rhythm'],
      },
    ],
  },
  {
    id: 'feel-good-clinic',
    title: 'Feel Good Clinic',
    organisation: 'The Feel Good Clinic',
    timeframe: 'Healthcare & Wellness',
    category: 'Wellness & Clinical Branding',
    unlockScore: 144,
    harmonicTier: 2,
    subtitle: 'Mental Health & Wellness Identity, Print Collateral & Web Assets',
    summary:
      'Brand identity and welcoming patient-centred digital assets for The Feel Good Clinic, designed to soothe anxiety and encourage therapeutic consultation.',
    keyHighlights: [
      'Calming visual language engineered to reduce healthcare anxiety.',
      'Appointment cards, brochures, clinic signage, and responsive web pages.',
    ],
    externalUrl: './portfolio/JCokePortfolio181219.pdf',
    sampleUrl: './portfolio/JCokePortfolio181219.pdf',
    tags: ['Feel Good Clinic', 'Mental Health', 'Wellness', 'Branding'],
    color: '#059669',
    accentColor: '#6ee7b7',
    metrics: [
      { label: 'Sector', value: 'Mental Health & Wellness' },
    ],
    coverImage: './assets/aistudio/FEELGOODCLINIC_halfpagev1-3920_6c35b929.png',
    artworkPieces: [
      {
        id: 'tfgc-halfpage',
        title: 'The Feel Good Clinic Half-Page Event Campaign Spread',
        filename: 'FEELGOODCLINIC_halfpagev1-3920_6c35b929.png',
        category: 'Wellness & Clinical Event Promotion',
        dimensions: 'Half Page Editorial Advert • 792×875 Master',
        description: 'Therapeutic and inviting visual hierarchy designed to alleviate medical hesitation and invite consultation.',
        previewUrl: './assets/aistudio/FEELGOODCLINIC_halfpagev1-3920_6c35b929.png',
        specs: ['Soothing Therapeutic Color Grading', 'High-Clarity Typography', 'Community Outreach Standard'],
      },
      {
        id: 'tfgc-social-1',
        title: 'The Feel Good Clinic Community Digital Flyer',
        filename: 'whatsapp-image-2020-07-24-at-14.23.22-1.jpeg',
        category: 'Digital Event Marketing & Social Assets',
        dimensions: 'Mobile Digital Flyer • 720×1600 Mobile Display',
        description: 'Responsive mobile graphics engineered for messaging platforms and social community distribution.',
        previewUrl: './assets/aistudio/FEELGOODCLINIC_halfpagev1-3920_6c35b929.png',
        specs: ['Mobile Story & Messaging Geometry', 'High-Contrast Message Hierarchy', 'Direct Consultation Booking CTAs'],
      },
    ],
  },
  {
    id: 'cmd-childminder',
    title: 'CMD Childminder',
    organisation: 'CMD Childminder',
    timeframe: 'Early Years Education',
    category: 'Educational & Early Years Branding',
    unlockScore: 55,
    harmonicTier: 1,
    subtitle: 'Early Years Educational Branding & Family Communication Collateral',
    summary:
      'Playful yet trustworthy visual branding and family communication materials for CMD Childminder, celebrating child safety, learning milestones, and parent transparency.',
    keyHighlights: [
      'Bright accessible primary color scheme balanced for readability.',
      'Parent update templates, safety guidelines, and enrollment stationery.',
    ],
    externalUrl: './portfolio/JCokePortfolio181219.pdf',
    sampleUrl: './portfolio/JCokePortfolio181219.pdf',
    tags: ['CMD', 'Education', 'Childcare', 'Family Branding'],
    color: '#65a30d',
    accentColor: '#bef264',
    metrics: [
      { label: 'Sector', value: 'Early Years Childcare' },
    ],
    coverImage: './portfolio/pages/page_27.png',
    artworkPieces: [
      {
        id: 'cmd-signage-01',
        title: 'CMD Childcare Center Identity & Signage System',
        filename: 'page_27.png',
        category: 'Early Years Brand Identity & Physical Signage',
        dimensions: 'Outdoor Signage & Visual Identity Suite (Page 27 Master)',
        description: 'Friendly, accessible, and protective brand identity created for CMD Childminder, emphasizing child safety and parent trust.',
        previewUrl: './portfolio/pages/page_27.png',
        specs: ['Outdoor Weatherproof Signage Vector Die-Lines', 'Primary Color Harmonization (WCAG AA)', 'Safety and Trust Brand Indicators'],
      },
      {
        id: 'cmd-estate-board',
        title: 'CMD Commercial Outdoor Estate Agent Board & Stationery',
        filename: 'page_27.png',
        category: 'Large Format Outdoor Signage & Folders',
        dimensions: 'Commercial Correx Board & Enrollment Folders',
        description: 'Large format outdoor estate board and enrollment marketing collateral visible from vehicle traffic, promoting registered childcare placements.',
        previewUrl: './portfolio/pages/page_27.png',
        specs: ['Large-Format Correx Print Specs', 'Long-Distance Readability Testing', 'Reflective Vinyl Standards'],
      },
    ],
  },
  {
    id: 'taxi-ltda',
    title: 'TAXI Magazine (LTDA)',
    organisation: 'Licensed Taxi Drivers\' Association (LTDA)',
    timeframe: 'Century One Era (2016 – 2018)',
    category: 'Trade Union & Transport Journalism',
    unlockScore: 233,
    harmonicTier: 3,
    subtitle: 'Official Tabloid Publication of London\'s Licensed Black Cab Drivers',
    summary:
      'Editorial production, front-cover art direction, satirical political illustration, and high-velocity tabloid pacing for TAXI magazine, the official bi-weekly publication of the Licensed Taxi Drivers\' Association (LTDA). Reaching over 10,000 licensed London cabbies, TAXI serves as the fiercely independent voice of London\'s iconic black cab trade, leading campaigns on Transport for London (TfL) licensing, urban congestion, congestion charges, and private hire regulatory battles.',
    keyHighlights: [
      'Art-directed front covers featuring iconic satirical political cartoons and photo-illustrations.',
      'Designed multi-channel campaign collateral including mobile digital ad-vans and London-wide press rollouts.',
      'Bi-weekly production cycle with rapid-response breaking trade news and regulatory investigative features.',
      'Integrated automotive trade advertising, commercial sponsorship, and TfL policy data tables.',
    ],
    externalUrl: './assets/aistudio/dch7rf8wsaevm06_85c7cf60.jpeg',
    sampleUrl: './assets/aistudio/dch7rf8wsaevm06_85c7cf60.jpeg',
    tags: ['LTDA', 'London Taxi', 'TAXI Magazine', 'Black Cab Trade', 'Satirical Illustration', 'TfL Policy', 'Century One'],
    color: '#ea580c',
    accentColor: '#fbbf24',
    featuredQuote:
      'TAXI required a fearless, bold tabloid visual punch: sharp satirical illustration paired with unquestionable trade authority.',
    metrics: [
      { label: 'Circulation', value: '10,000+ Licensed Cabbies' },
      { label: 'Frequency', value: 'Bi-Weekly Tabloid' },
      { label: 'Association', value: 'LTDA London' },
      { label: 'Discipline', value: 'Editorial Art Direction' },
    ],
    coverImage: './assets/aistudio/dch7rf8wsaevm06_85c7cf60.jpeg',
    artworkPieces: [
      {
        id: 'taxi-uber-pie-cover',
        title: 'TAXI Magazine Issue 417: "Shameless Uber Ramps Up The Licence Sweeteners"',
        filename: 'dch7rf8wsaevm06.jpeg',
        category: 'Satirical Political Illustration & Front Cover Art Direction',
        dimensions: 'Tabloid Publication Cover Fan Presentation',
        description:
          'Front cover art direction and editorial layout for TAXI (1 May 2018, No. 417), the official newspaper of the Licensed Taxi Drivers\' Association (LTDA). Features custom editorial caricature illustration of Uber CEO Dara Khosrowshahi ("Desperate... Dara") smashing through a brick wall bearing an "Uber Pie" sweetener bribe, accompanied by breaking news coverage on Westminster\'s rejection of the Oxford Street pedestrianisation scheme and the official LTDA black cab crest.',
        previewUrl: './assets/aistudio/dch7rf8wsaevm06_85c7cf60.jpeg',
        specs: ['Official Newspaper of the LTDA', 'Editorial Political Caricature Art Direction', 'Front Page News Pacing & Typography'],
      },
      {
        id: 'taxi-congestion-crisis',
        title: 'TAXI Magazine Issues 380 & 381: "Congestion Crisis Campaign Launch"',
        filename: 'cwvknjkweaiiqfm.jpeg',
        category: 'Public Policy Campaign & Multi-Format Press Rollout',
        dimensions: 'Printed Publication Fan Spread & Digital Van Fleet',
        description:
          'High-impact multimedia trade campaign covering the LTDA\'s landmark "Congestion is Killing London - Keep London Alive" mobile ad-van fleet and printed newspaper distribution across central London. Includes interior investigative spread ("Action Speaks Louder Than Words: Mayor of London Sadiq Khan at last taking notice of the issues facing our great city").',
        previewUrl: './assets/aistudio/cwvknjkweaiiqfm-800x400_264d6cd2.jpeg',
        specs: ['Mobile Digital Ad-Van Campaign Fleet', 'Mayor of London Sadiq Khan Policy Response', 'Dual-Issue Print Press Run & Editorial Spread'],
      },
      {
        id: 'taxi-pinocchio-meter-evidence',
        title: 'TAXI Magazine Issue 409: "LTDA Demands Probe Into False Taximeter Evidence"',
        filename: 'blog-5.jpg',
        category: 'Investigative Editorial Cover & Photo Manipulation',
        dimensions: 'Magazine Cover & Double Page Spread Feature',
        description:
          'Investigative editorial cover (9 January 2018, No. 409) featuring satirical Pinocchio photo-manipulation of Uber UK general manager Jo Bertram over false taximeter court testimony, alongside internal investigative spread exposing TfL regulatory claims and court submission evidence.',
        previewUrl: './assets/aistudio/blog-5-800x550_a6aa1a39.jpg',
        specs: ['Photo-Manipulation & Retouching Satire', 'TfL Court Testimony Regulatory Probe', 'Bi-Weekly Tabloid Newspaper Circulation'],
      },
    ],
  },
  {
    id: 'national-storage-wills',
    title: 'National Storage for Wills',
    organisation: 'National Storage for Wills',
    timeframe: 'Legal & Archive Services',
    category: 'Legal Identity & Security Collateral',
    unlockScore: 233,
    harmonicTier: 3,
    subtitle: 'Secure Legal Document Storage Identity & Trust Verification Assets',
    summary:
      'Corporate identity and trust-building client collateral for National Storage for Wills, communicating legal permanence, document security, and probate peace of mind.',
    keyHighlights: [
      'Dignified security-focused brand identity.',
      'Client certificate design, tamper-evident document folders, and legal guidance leaflets.',
    ],
    isPlaceholder: false,
    tags: ['Legal Security', 'Will Storage', 'Probate Trust', 'Corporate'],
    color: '#475569',
    accentColor: '#94a3b8',
    metrics: [
      { label: 'Domain', value: 'Legal Document Security' },
    ],
    coverImage: './assets/extracted_new/national_storage_for_wills/NSFW_leaflets_01_p01.png',
    artworkPieces: [
      {
        id: 'nsfw-leaflet-01',
        title: 'National Storage for Wills: Vault Security & Lifetime Protection Leaflet',
        filename: 'NSFW_leaflets_01.pdf',
        category: 'Legal Security Collateral & Client Guidance',
        dimensions: 'A5 Client Information Leaflet • 150 DPI Prepress',
        description: 'High-security client assurance brochure featuring bank vault imagery, confidentiality protocols, and document protection guidance ("To waive retrieval fee please use discount code 125").',
        previewUrl: './assets/extracted_new/national_storage_for_wills/NSFW_leaflets_01_p01.png',
        specs: ['Bank-Grade Vault Visual Architecture', 'QR Verification Protocol', 'National Storage for Wills Official Branding'],
      },
      {
        id: 'nsfw-leaflet-02',
        title: 'National Storage for Wills: Heritage & Asset Preservation Leaflet',
        filename: 'NSFW_leaflets_02.pdf',
        category: 'Legal Security Collateral',
        dimensions: 'A5 Client Information Leaflet',
        description: 'Client informational collateral emphasizing family legacy protection, statutory legal archiving, and document retrieval peace of mind.',
        previewUrl: './assets/extracted_new/national_storage_for_wills/NSFW_leaflets_02_p01.png',
        specs: ['Family Legacy Assurance', 'Probate Archival Security', 'Corporate Trust Layout'],
      },
      {
        id: 'nsfw-leaflet-03',
        title: 'National Storage for Wills: Safe & Secure Custody Protocol Leaflet',
        filename: 'NSFW_leaflets_03.pdf',
        category: 'Legal Security Collateral',
        dimensions: 'A5 Client Information Leaflet',
        description: 'Comprehensive overview of secure fireproof storage standards, data encryption protocols, and verified legal executor retrieval workflows.',
        previewUrl: './assets/extracted_new/national_storage_for_wills/NSFW_leaflets_03_p01.png',
        specs: ['Fireproof Storage Standards', 'Executor Access Protocols', 'Legal Compliance'],
      },
      {
        id: 'nsfw-leaflet-04',
        title: 'National Storage for Wills: Complete Document Protection Leaflet',
        filename: 'NSFW_leaflets_04.pdf',
        category: 'Legal Security Collateral',
        dimensions: 'A5 Client Information Leaflet',
        description: 'Trust validation collateral highlighting direct client assistance, executor hotlines, and national legal document archiving infrastructure.',
        previewUrl: './assets/extracted_new/national_storage_for_wills/NSFW_leaflets_04_p01.png',
        specs: ['National Archiving Infrastructure', 'Direct Support Hotline Integration', 'Full Legal Identity'],
      },
      {
        id: 'nsfw-digital-01',
        title: 'National Storage for Wills: Digital Client Communication Suite',
        filename: 'NSFW_leaflet digital_01.pdf',
        category: 'Digital Client Communications',
        dimensions: 'Digital PDF & Mobile-Optimized Display',
        description: 'Screen-optimized digital campaign leaflet designed for email distribution, website onboarding, and digital executor registration.',
        previewUrl: './assets/extracted_new/national_storage_for_wills/NSFW_leaflet_digital_01_p01.png',
        specs: ['Vector Responsive Layout', 'Embedded Digital QR Linkage', 'Client Portal Direct Integration'],
      },
    ],
  },
  {
    id: 'laying-to-rest',
    title: 'Laying to Rest',
    organisation: 'Laying to Rest Bereavement Support',
    timeframe: 'Bereavement & Sensitive Services',
    category: 'Sensitive Care & Bereavement Services',
    unlockScore: 144,
    harmonicTier: 2,
    subtitle: 'Sustainable Memorials, Handcrafted Caskets & Accessible Web Platform',
    summary:
      'Handcrafted sustainable solid wood memorial caskets and compassionate digital platform for families navigating bereavement. Engineered with OpenDyslexic accessible typography, natural beeswax finishes, and transparent craftsmanship.',
    keyHighlights: [
      'Suite of 4 handcrafted solid wood memorial caskets in Pine, Walnut, Oak, and Cedar.',
      'Accessible web platform utilizing OpenDyslexic typography and gentle natural contrast.',
      '4K 3D motion showcase video capturing joinery details, natural wood grain, and tactile bevels.',
      'Dignified Tree of Life brand identity and gold foil wordmark.',
    ],
    isPlaceholder: false,
    tags: ['Laying to Rest', 'Sustainable Memorials', 'Handcrafted Caskets', 'Bereavement Care', 'OpenDyslexic'],
    color: '#18472B',
    accentColor: '#CCA03B',
    metrics: [
      { label: 'Craft', value: 'Handcrafted Solid Wood' },
      { label: 'Typography', value: 'OpenDyslexic Accessible' },
      { label: 'Finishes', value: 'Natural Beeswax & Oils' },
    ],
    coverImage: './assets/laying_to_rest/images/L2R1.png',
    artworkPieces: [
      {
        id: 'l2r-casket-suite',
        title: 'Laying to Rest: Suite of 4 Handcrafted Memorial Caskets',
        filename: 'L2R2.png',
        category: 'Sustainable Memorial Product Suite',
        dimensions: 'Studio Product Photography • 4 Casket Finishes',
        description:
          'Studio presentation of the 4 handcrafted solid wood memorial caskets (Pine, Walnut, Oak, and Cedar), demonstrating natural timber variations, precision dovetail joinery, and soothing organic profiles.',
        previewUrl: './assets/laying_to_rest/images/L2R2.png',
        specs: ['FSC-Certified Sustainable Hardwoods', 'Biodegradable Eco-Lining Option', 'Bespoke Inscribed Nameplates'],
      },
      {
        id: 'l2r-casket-video',
        title: 'Laying to Rest: 3D Studio Joinery & Finish Study',
        filename: 'casket_showcase_thumb.jpg',
        category: '3D Studio Lighting & Material Render',
        dimensions: '4096×2160 Studio Visualization Plate',
        description:
          '3D studio inspection render capturing the handcrafted casket contours, polished beeswax sheen, and architectural joinery.',
        previewUrl: './assets/laying_to_rest/videos/casket_showcase_thumb.jpg',
        specs: ['360° Studio Turntable Plate', 'Studio Lighting & Material Render', 'Sustainable Timber Detailing'],
      },
      {
        id: 'l2r-tree-of-life',
        title: 'Laying to Rest: Tree of Life Brand Emblem & Gold Wordmark',
        filename: 'WORD-MARK2-dark.png',
        category: 'Memorial Brand Identity & Wordmark',
        dimensions: 'High-Resolution Brand Mark Asset',
        description:
          'Dignified and timeless Tree of Life emblem set with classic serif lettering, representing enduring life, rooted heritage, and compassionate solace.',
        previewUrl: './assets/laying_to_rest/logo/WORD-MARK2-dark.png',
        specs: ['Gold Foil & Deep Forest Green Palette', 'Organic Roots & Canopy Symbolism', 'Dignified Typographic Layout'],
      },
      {
        id: 'l2r-joinery-craft',
        title: 'Laying to Rest: Workshop Joinery & Construction Craftsmanship',
        filename: 'WhatsApp_Image_2025-05-18_at_22.07.08_5-RecoveredX.png',
        category: 'Joinery Workshop Craft Documentation',
        dimensions: 'Workshop Photographic Archive',
        description:
          'Behind-the-scenes documentation of the traditional timber joinery, hand-planing, and assembly process in the artisan workshop.',
        previewUrl: './assets/laying_to_rest/images/WhatsApp_Image_2025-05-18_at_22.07.08_5-RecoveredX.png',
        specs: ['Traditional Mortise & Tenon Joinery', 'Artisan Hand-Turned Detailing', 'Zero Toxic Chemicals or VOCs'],
      },
      {
        id: 'l2r-casket-pine',
        title: 'Laying to Rest: Handcrafted Natural Pine Memorial Urn Casket',
        filename: 'L2R1.png',
        category: 'Memorial Urn Product Photography',
        dimensions: 'Artisan Solid Pine Casket Unit',
        description:
          'Single artisan pine memorial casket showing fine timber grain, warm golden tones, and clean ergonomic closure bevels.',
        previewUrl: './assets/laying_to_rest/images/L2R1.png',
        specs: ['Solid Scots Pine Construction', 'Hand-Rubbed Organic Wax Finish', 'Family Keepsake Memorial Standard'],
      },
    ],
  },
  {
    id: 'sath',
    title: 'SatH',
    organisation: 'Sport At The Heart (SatH)',
    timeframe: 'Registered Charity CIO 1168659',
    category: 'Community Sports & Wellbeing Communications',
    unlockScore: 377,
    harmonicTier: 4,
    subtitle: 'Community Activity Term Schedules, Youth Wellbeing Posters & Inclusive Sports Campaigns',
    summary:
      'Visual communication architecture and accessible community activity campaign collateral for Sport At The Heart (SatH), an established charity delivering sports, physical activity, creative arts, and wellbeing programs across London Borough of Brent in partnership with John Lyon\'s Charity and City Bridge Foundation.',
    keyHighlights: [
      'Inclusive community scheduling and timetable information architecture.',
      'Partnership visual integration (Brent Council, John Lyon\'s Charity, City Bridge Foundation, Wembley Stadium Trust).',
      'Youth club, street dance, and SEN multi-sports accessible promotion.',
    ],
    isPlaceholder: false,
    tags: ['SatH', 'Sport At The Heart', 'Community Sports', 'Youth Wellbeing', 'Charity', 'Brent'],
    color: '#0284c7',
    accentColor: '#38bdf8',
    metrics: [
      { label: 'Charity Type', value: 'Registered CIO 1168659' },
      { label: 'Partners', value: 'Brent Council & Wembley Trust' },
    ],
    coverImage: './assets/extracted_new/sath/SatH Leaflet JAN-APR Digital/SatH_Leaflet__JAN-APR_Digital_A4_p01.png',
    artworkPieces: [
      {
        id: 'sath-term-a4',
        title: 'Sport At The Heart: Term-Time Community Sessions Schedule (Jan-Apr 2025)',
        filename: 'SatH Leaflet  JAN-APR Digital_A4.pdf',
        category: 'Community Sports & Wellbeing Timetable',
        dimensions: 'A4 Digital & Print Schedule Poster • Multi-Activity Grid',
        description: 'Complete term-time weekly schedule layout ("CONNECT. GROW. THRIVE.") featuring Active Start for Little Stars, Street Dance, Roundwood Youth Club, SEN Multi-Sports, and Girls Football across Brent community centres.',
        previewUrl: './assets/extracted_new/sath/SatH Leaflet JAN-APR Digital/SatH_Leaflet__JAN-APR_Digital_A4_p01.png',
        specs: ['Monday-Saturday Community Timetable Architecture', 'Civic Partner Crests (Brent, John Lyon\'s, City Bridge, Wembley)', 'Social Inclusion & Volunteering Board Features'],
      },
      {
        id: 'sath-term-a3',
        title: 'Sport At The Heart: Community Master Campaign Poster (A3)',
        filename: 'SatH Leaflet  JAN-APR Digital_A3.pdf',
        category: 'Civic Community Display Poster',
        dimensions: 'A3 High-Impact Display Poster',
        description: 'Large-format community centre and school display poster promoting free physical activity, creative arts, and youth leadership qualification programs.',
        previewUrl: './assets/extracted_new/sath/SatH Leaflet JAN-APR Digital/SatH_Leaflet__JAN-APR_Digital_A3_p01.png',
        specs: ['A3 Large Format Visual Hierarchy', 'High-Visibility Community Center Display', 'Complete Venue & Address Routing'],
      },
      {
        id: 'sath-term-a5',
        title: 'Sport At The Heart: Accessible Youth & Family Guide (A5)',
        filename: 'SatH Leaflet  JAN-APR Digital_A5.pdf',
        category: 'Civic Handout & Program Guide',
        dimensions: 'A5 Double-Sided Pocket Guide',
        description: 'Compact handout distributed to families and schools detailing weekly sessions, contact info, and registration pathways.',
        previewUrl: './assets/extracted_new/sath/SatH Leaflet JAN-APR Digital/SatH_Leaflet__JAN-APR_Digital_A5_p01.png',
        specs: ['A5 Pocket Distribution Format', 'Clear Accessible Typography', 'Direct Family Outreach'],
      },
    ],
  },
];
