import React, { useState, useEffect } from 'react';
import { PortfolioArtworkPiece } from '../data/portfolioData';
import {
  Maximize2,
  Download,
  Upload,
  Check,
  FileCheck,
  RotateCcw,
  X,
  Layers,
  Sparkles,
  Info,
  Copy,
  FileImage,
  Play,
  Film,
} from 'lucide-react';

interface Props {
  artworkPieces: PortfolioArtworkPiece[];
  projectName: string;
  accentColor?: string;
}

export const ArtworkGallery: React.FC<Props> = ({
  artworkPieces,
  projectName,
  accentColor = '#dfb15b',
}) => {
  const [selectedPiece, setSelectedPiece] = useState<PortfolioArtworkPiece | null>(null);
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [uploadToast, setUploadToast] = useState<string | null>(null);

  // Load any previously saved user overrides from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('jonny_coke_artwork_overrides');
      if (saved) {
        setOverrides(JSON.parse(saved));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const isYoutubeUrl = (url: string) =>
    url.includes('youtube.com') || url.includes('youtu.be');

  const getYoutubeEmbedUrl = (url: string) => {
    if (url.includes('/shorts/')) {
      const id = url.split('/shorts/')[1].split('?')[0].split('/')[0];
      return `https://www.youtube.com/embed/${id}?rel=0`;
    }
    if (url.includes('youtu.be/')) {
      const id = url.split('youtu.be/')[1].split('?')[0].split('/')[0];
      return `https://www.youtube.com/embed/${id}?rel=0`;
    }
    if (url.includes('watch?v=')) {
      const id = url.split('watch?v=')[1].split('&')[0];
      return `https://www.youtube.com/embed/${id}?rel=0`;
    }
    return url;
  };

  const handleFileDrop = (pieceId: string, file: File) => {
    if (!file.type.startsWith('image/')) {
      setUploadToast('Please upload an image file (PNG, JPG, SVG, WebP).');
      setTimeout(() => setUploadToast(null), 3500);
      return;
    }

    const reader = new FileReader();
    reader.onload = e => {
      const result = e.target?.result as string;
      if (result) {
        const next = { ...overrides, [pieceId]: result };
        setOverrides(next);
        try {
          localStorage.setItem('jonny_coke_artwork_overrides', JSON.stringify(next));
        } catch {
          // LocalStorage quota may be exceeded on huge images
        }
        setUploadToast(`Loaded custom asset for: ${file.name}`);
        setTimeout(() => setUploadToast(null), 3500);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetOverride = (pieceId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = { ...overrides };
    delete next[pieceId];
    setOverrides(next);
    try {
      localStorage.setItem('jonny_coke_artwork_overrides', JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const copyFilename = (filename: string, pieceId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(filename);
    setCopiedId(pieceId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!artworkPieces || artworkPieces.length === 0) return null;

  return (
    <div className="space-y-4 pt-5 border-t border-white/10">
      {/* Gallery Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#ff4d00]" />
            <h4 className="font-architectural-display text-sm font-bold text-white tracking-wide">
              Portfolio Deliverables &amp; Artwork Gallery
            </h4>
            <span className="text-[11px] font-mono text-[#ff4d00]">
              · {artworkPieces.length} Verified Pieces
            </span>
          </div>
          <p className="text-[11px] text-zinc-400">
            Archival pre-press packaging, POS retail display, 3D launch stills &amp; marketing assets for {projectName}.
          </p>
        </div>

        {uploadToast && (
          <div className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full flex items-center gap-1.5 animate-in fade-in">
            <Check className="w-3.5 h-3.5" />
            <span>{uploadToast}</span>
          </div>
        )}
      </div>

      {/* Grid of Artwork Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {artworkPieces.map(piece => {
          const isOverridden = Boolean(overrides[piece.id]);
          const currentSrc = overrides[piece.id] || piece.previewUrl;
          const isDragging = draggingId === piece.id;

          return (
            <div
              key={piece.id}
              onDragOver={e => {
                e.preventDefault();
                setDraggingId(piece.id);
              }}
              onDragLeave={() => setDraggingId(null)}
              onDrop={e => {
                e.preventDefault();
                setDraggingId(null);
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                  handleFileDrop(piece.id, e.dataTransfer.files[0]);
                }
              }}
              onClick={() => setSelectedPiece(piece)}
              className={`group relative rounded-2xl bg-[#08080b] border transition-all duration-300 overflow-hidden cursor-pointer flex flex-col justify-between ${
                isDragging
                  ? 'border-[#ff4d00] scale-[1.01] ring-2 ring-[#ff4d00]'
                  : 'border-white/10 hover:border-[#ff4d00]/70 hover:shadow-xl hover:shadow-black/50'
              }`}
            >
              {/* Card Image Stage */}
              <div className="relative w-full aspect-[16/10] bg-[#050507] overflow-hidden flex items-center justify-center border-b border-white/10">
                {(!currentSrc || (brokenImages[piece.id] && !isOverridden)) ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-[#09090d] relative select-none">
                    <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#ff4d00] mb-2 group-hover:scale-110 transition-transform">
                      <FileImage className="w-5 h-5 text-[#ff4d00]" />
                    </div>
                    <span className="text-[11px] font-bold text-zinc-200 line-clamp-1 max-w-[90%]">
                      {piece.title}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-400 mt-1">
                      {piece.dimensions || piece.fileType}
                    </span>
                  </div>
                ) : (
                  <img
                    src={currentSrc}
                    alt={piece.title}
                    className="w-full h-full object-contain p-2 grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                    loading="lazy"
                    onError={() => setBrokenImages(prev => ({ ...prev, [piece.id]: true }))}
                  />
                )}

                {/* Minimal Top-Left Action Indicator */}
                {piece.videoUrl && (
                  <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#ff4d00] text-white font-mono font-bold text-[10px] flex items-center gap-1.5 shadow-lg">
                    <Play className="w-3 h-3 fill-current" />
                    <span>HD Video</span>
                  </div>
                )}

                {/* Inspect Button Prompt on Hover */}
                <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <span className="px-4 py-1.5 rounded-full bg-white text-[#0a0a0b] font-semibold text-xs flex items-center gap-1.5 shadow-lg">
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Inspect Specimen</span>
                  </span>
                </div>

                {/* Reset button if overridden */}
                {isOverridden && (
                  <button
                    type="button"
                    onClick={e => handleResetOverride(piece.id, e)}
                    title="Reset to default artwork"
                    className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/80 hover:bg-rose-950 text-zinc-300 hover:text-rose-300 border border-white/15 text-xs transition"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Card Meta Content */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                    <span className="uppercase tracking-wider text-[#ff4d00] font-semibold">
                      {piece.category}
                    </span>
                    <span className="text-zinc-400">
                      {piece.dimensions}
                    </span>
                  </div>

                  <h5 className="font-architectural-display text-xs sm:text-sm font-bold text-white group-hover:text-[#ff4d00] transition-colors leading-snug">
                    {piece.title}
                  </h5>

                  <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
                    {piece.description}
                  </p>
                </div>

                {/* Tech Specs Typographic Strip (Zero Pill Clutter) */}
                {piece.specs && piece.specs.length > 0 && (
                  <div className="text-[10px] font-mono text-zinc-500 pt-1 truncate">
                    {piece.specs.join(' · ')}
                  </div>
                )}

                {/* Filename & Quick Actions Footer */}
                <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={e => copyFilename(piece.filename, piece.id, e)}
                    title="Click to copy original filename"
                    className="text-[10px] font-mono text-zinc-400 hover:text-white flex items-center gap-1.5 truncate max-w-[240px] cursor-pointer"
                  >
                    <Copy className="w-3 h-3 shrink-0 text-[#ff4d00]" />
                    <span className="truncate">{piece.filename}</span>
                    {copiedId === piece.id && (
                      <span className="text-[10px] text-emerald-400 font-bold ml-1">Copied</span>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Lightbox / High-Res Inspection Modal */}
      {selectedPiece && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/88 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setSelectedPiece(null)}
        >
          <div
            className="relative w-full max-w-5xl max-h-[92vh] bg-[#0c0c10] border border-white/15 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between gap-3 bg-[#070709]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#ff4d00]/15 border border-[#ff4d00]/30 flex items-center justify-center text-[#ff4d00]">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-architectural-display text-sm sm:text-base font-bold text-white">
                    {selectedPiece.title}
                  </h3>
                  <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-400">
                    <span className="text-[#ff4d00] font-semibold">{selectedPiece.category}</span>
                    <span>·</span>
                    <span>{selectedPiece.dimensions}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPiece(null)}
                className="p-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 hover:text-white transition cursor-pointer"
                aria-label="Close lightbox"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Stage Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#050507] flex flex-col items-center justify-center">
              <div className="w-full max-h-[58vh] flex items-center justify-center bg-[#09090d] rounded-2xl border border-white/10 p-2 sm:p-4 overflow-hidden relative">
                {selectedPiece.videoUrl ? (
                  <div className="w-full flex flex-col items-center justify-center">
                    {isYoutubeUrl(selectedPiece.videoUrl) ? (
                      <div
                        className={`w-full overflow-hidden rounded-xl shadow-2xl border border-white/10 bg-black ${
                          selectedPiece.videoUrl.includes('/shorts/')
                            ? 'max-w-[300px] aspect-[9/16]'
                            : 'max-w-2xl aspect-video'
                        }`}
                      >
                        <iframe
                          src={getYoutubeEmbedUrl(selectedPiece.videoUrl)}
                          title={selectedPiece.title}
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                        />
                      </div>
                    ) : (
                      <video
                        src={selectedPiece.videoUrl}
                        poster={selectedPiece.previewUrl}
                        controls
                        autoPlay
                        loop
                        playsInline
                        className="max-h-[52vh] max-w-full rounded-xl shadow-2xl border border-white/10"
                      />
                    )}
                    <div className="mt-2 flex items-center gap-2 text-[11px] font-mono text-[#ff4d00]">
                      <Film className="w-3.5 h-3.5" />
                      <span>
                        {isYoutubeUrl(selectedPiece.videoUrl)
                          ? 'Augmented Reality Print Motion Reel'
                          : 'Full HD 1080p 3D Launch Animation Commercial Master'}
                      </span>
                    </div>
                  </div>
                ) : (!overrides[selectedPiece.id] && (!selectedPiece.previewUrl || brokenImages[selectedPiece.id])) ? (
                  <div className="w-full h-64 sm:h-80 flex flex-col items-center justify-center p-6 text-center bg-[#09090d] rounded-xl border border-white/10">
                    <div className="w-14 h-14 rounded-2xl bg-[#ff4d00]/10 border border-[#ff4d00]/30 flex items-center justify-center text-[#ff4d00] mb-3">
                      <FileImage className="w-7 h-7" />
                    </div>
                    <h4 className="text-sm font-bold text-white mb-1">{selectedPiece.title}</h4>
                    <p className="text-xs text-zinc-400 max-w-sm mb-4 leading-relaxed">
                      Drag and drop a local replacement image file onto this specimen container to preview.
                    </p>
                    <div className="text-[11px] font-mono text-zinc-400">
                      Target filename: {selectedPiece.filename}
                    </div>
                  </div>
                ) : (
                  <img
                    src={overrides[selectedPiece.id] || selectedPiece.previewUrl}
                    alt={selectedPiece.title}
                    className="max-h-[52vh] max-w-full object-contain rounded-lg"
                    onError={() => setBrokenImages(prev => ({ ...prev, [selectedPiece.id]: true }))}
                  />
                )}
              </div>

              {/* Information & Specifications Drawer */}
              <div className="w-full p-4 rounded-2xl bg-[#0c0c10] border border-white/10 text-xs space-y-3">
                <div className="space-y-1">
                  <h5 className="text-xs font-bold text-white">Commercial Deliverable Overview</h5>
                  <p className="text-[11px] text-zinc-300 leading-relaxed max-w-2xl">
                    {selectedPiece.description}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-zinc-400">
                  <div className="flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-[#ff4d00]" />
                    <span>Original Archive File:</span>
                    <strong className="text-zinc-200">{selectedPiece.filename}</strong>
                  </div>

                  {selectedPiece.specs && (
                    <div className="text-zinc-400">
                      {selectedPiece.specs.join(' · ')}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
