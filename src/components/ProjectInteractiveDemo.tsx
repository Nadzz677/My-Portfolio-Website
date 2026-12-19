import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react';
import QRCode from 'qrcode';
import {
  BookOpen,
  Check,
  Download,
  Image as ImageIcon,
  Lock,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Upload,
} from 'lucide-react';
import type { ProjectDemoType } from '../types/portfolio';

interface ProjectInteractiveDemoProps {
  demoType: ProjectDemoType;
  projectTitle: string;
}

const QR_THEMES = [
  { id: 'paper', label: 'Paper', bg: '#F4F4F5', fg: '#09090B', border: '#D4D4D8' },
  { id: 'obsidian', label: 'Obsidian', bg: '#09090B', fg: '#F4F4F5', border: '#27272A' },
  { id: 'blueprint', label: 'Blueprint', bg: '#0F172A', fg: '#93C5FD', border: '#1E3A8A' },
] as const;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function BurnerQrDemo() {
  const [text, setText] = useState('https://github.com/Nadzz677/BurnerQR-Studio');
  const [themeId, setThemeId] = useState<(typeof QR_THEMES)[number]['id']>('paper');
  const [dataUrl, setDataUrl] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const activeTheme = QR_THEMES.find((t) => t.id === themeId) ?? QR_THEMES[0];

  useEffect(() => {
    let cancelled = false;
    const payload = text.trim() || 'https://github.com/Nadzz677';
    QRCode.toDataURL(payload, {
      width: 240,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: activeTheme.fg,
        light: activeTheme.bg,
      },
    })
      .then((url) => {
        if (!cancelled) {
          setDataUrl(url);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Could not encode this input into a QR matrix.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [text, activeTheme]);

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `burnerqr-${themeId}.png`;
    link.click();
  };

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-12 items-start">
      <div className="md:col-span-7 space-y-5">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#60A5FA]">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Live Client-Side QR Studio</span>
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">
            Generate a real, scannable static QR code right here with zero tracking redirects and
            zero server calls.
          </p>
        </div>

        <div>
          <label
            htmlFor="demo-qr-input"
            className="block text-xs font-medium text-[#D4D4D8] mb-2"
          >
            Link, text, or Wi-Fi payload
          </label>
          <input
            id="demo-qr-input"
            type="text"
            value={text}
            maxLength={320}
            onChange={(e) => setText(e.target.value)}
            placeholder="https://example.com"
            className="h-11 w-full rounded-lg border border-[#27272A] bg-[#09090B] px-3.5 font-mono text-xs sm:text-sm text-[#F4F4F5] placeholder:text-[#52525B] focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/30"
          />
        </div>

        <div>
          <p className="text-xs font-medium text-[#D4D4D8] mb-2">Card theme</p>
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#09090B] p-1">
            {QR_THEMES.map((theme) => {
              const selected = theme.id === themeId;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setThemeId(theme.id)}
                  className={`h-8 rounded-md px-3 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-[#3B82F6] text-white'
                      : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                  }`}
                >
                  {theme.label}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          disabled={!dataUrl}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#3B82F6] px-4 text-xs font-medium text-white hover:bg-[#2563EB] disabled:opacity-50 transition-colors cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Download Static PNG</span>
        </button>
      </div>

      <div className="md:col-span-5 flex flex-col items-center justify-center rounded-xl border border-[#27272A] bg-[#09090B] p-6">
        <div
          style={{
            backgroundColor: activeTheme.bg,
            borderColor: activeTheme.border,
          }}
          className="overflow-hidden rounded-xl border p-3 shadow-lg"
        >
          {error ? (
            <p className="w-[200px] py-16 text-center text-xs text-red-400">{error}</p>
          ) : dataUrl ? (
            <img
              src={dataUrl}
              alt="Live generated QR code"
              width={200}
              height={200}
              className="block h-[200px] w-[200px] rounded-md"
            />
          ) : (
            <div className="h-[200px] w-[200px] animate-pulse rounded-md bg-[#18181B]" />
          )}
        </div>
        <p className="mt-3 font-mono text-[11px] text-[#71717A] text-center">
          Encoded locally · 0 outbound requests
        </p>
      </div>
    </div>
  );
}

interface ScannedImageInfo {
  name: string;
  mime: string;
  originalBytes: number;
  strippedBytes: number;
  width: number;
  height: number;
  previewUrl: string;
  strippedUrl: string;
  isSample: boolean;
}

function ExifZeroDemo() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const latestInfoRef = useRef<ScannedImageInfo | null>(null);
  const [info, setInfo] = useState<ScannedImageInfo | null>(null);
  const [processing, setProcessing] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const revokeCurrent = useCallback((current: ScannedImageInfo | null) => {
    if (!current) return;
    URL.revokeObjectURL(current.previewUrl);
    URL.revokeObjectURL(current.strippedUrl);
  }, []);

  useEffect(() => {
    latestInfoRef.current = info;
  }, [info]);

  useEffect(() => {
    return () => {
      revokeCurrent(latestInfoRef.current);
      latestInfoRef.current = null;
    };
  }, [revokeCurrent]);

  const scrubFile = useCallback(
    async (file: File, isSample = false) => {
      if (!file.type.startsWith('image/')) {
        setError('Please pick a JPG, PNG, or WEBP image.');
        return;
      }
      setProcessing(true);
      setError(null);
      const previewUrl = URL.createObjectURL(file);

      try {
        const img = new Image();
        img.src = previewUrl;
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error('Could not decode image.'));
        });

        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable.');
        ctx.drawImage(img, 0, 0);

        const outMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const strippedBlob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob((blob) => resolve(blob), outMime, 0.92),
        );
        if (!strippedBlob) throw new Error('Failed to re-encode clean image.');

        const strippedUrl = URL.createObjectURL(strippedBlob);
        setInfo((prev) => {
          revokeCurrent(prev);
          return {
            name: file.name,
            mime: outMime,
            originalBytes: file.size,
            strippedBytes: strippedBlob.size,
            width: img.naturalWidth,
            height: img.naturalHeight,
            previewUrl,
            strippedUrl,
            isSample,
          };
        });
      } catch (err) {
        URL.revokeObjectURL(previewUrl);
        setError(err instanceof Error ? err.message : 'Unable to process image.');
      } finally {
        setProcessing(false);
      }
    },
    [revokeCurrent],
  );

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void scrubFile(file, false);
    }
    e.target.value = '';
  };

  const handleDragOver = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void scrubFile(file, false);
    }
  };

  const loadSampleImage = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 640, 400);
    grad.addColorStop(0, '#09090B');
    grad.addColorStop(0.5, '#1E3A8A');
    grad.addColorStop(1, '#111114');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 640, 400);

    ctx.fillStyle = 'rgba(244,244,245,0.14)';
    for (let y = 24; y < 400; y += 28) {
      for (let x = 24; x < 640; x += 28) {
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = '#F4F4F5';
    ctx.font = '600 28px system-ui, sans-serif';
    ctx.fillText('ExifZero Sample Frame', 48, 195);
    ctx.fillStyle = '#93C5FD';
    ctx.font = '14px monospace';
    ctx.fillText('640 × 400 · Processed locally in browser', 48, 228);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.96),
    );
    if (!blob) return;
    const sampleFile = new File([blob], 'sample-studio-frame.jpg', {
      type: 'image/jpeg',
    });
    await scrubFile(sampleFile, true);
  };

  const handleDownloadClean = () => {
    if (!info) return;
    const ext = info.mime === 'image/png' ? 'png' : 'jpg';
    const baseName = info.name.replace(/\.[^.]+$/, '');
    const link = document.createElement('a');
    link.href = info.strippedUrl;
    link.download = `${baseName}-clean.${ext}`;
    link.click();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#60A5FA]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Live Browser Re-Encode Scrubber</span>
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">
            Drop any local photo to strip embedded metadata strictly inside volatile browser
            memory. Notice the preview never leaves your device.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#3B82F6] px-3.5 text-xs font-medium text-white hover:bg-[#2563EB] transition-colors cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Choose Image</span>
          </button>
          <button
            type="button"
            onClick={() => void loadSampleImage()}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#27272A] bg-[#09090B] px-3.5 text-xs font-medium text-[#E4E4E7] hover:border-[#3F3F46] transition-colors cursor-pointer"
          >
            <ImageIcon className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
            <span>Load Sample</span>
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
          {error}
        </p>
      )}

      {!info ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`flex w-full flex-col items-center justify-center rounded-xl border border-dashed px-6 py-12 text-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
            isDragOver
              ? 'border-[#3B82F6] bg-[#3B82F6]/10'
              : 'border-[#3F3F46] bg-[#09090B]/80 hover:border-[#3B82F6]'
          }`}
        >
          {processing ? (
            <RefreshCw className="h-6 w-6 animate-spin text-[#60A5FA]" aria-hidden="true" />
          ) : (
            <Upload className="h-6 w-6 text-[#60A5FA]" aria-hidden="true" />
          )}
          <p className="mt-3 text-sm font-medium text-[#F4F4F5]">
            {processing
              ? 'Scrubbing metadata locally...'
              : isDragOver
                ? 'Release to scrub image locally'
                : 'Drop a photo here or click to test locally'}
          </p>
          <p className="mt-1 font-mono text-xs text-[#71717A]">
            JPG · PNG · WEBP · 0 bytes uploaded
          </p>
        </button>
      ) : (
        <div className="grid grid-cols-1 gap-5 rounded-xl border border-[#27272A] bg-[#09090B] p-5 md:grid-cols-12 items-center">
          <div className="md:col-span-5 overflow-hidden rounded-lg border border-[#27272A] bg-[#111114]">
            <img
              src={info.strippedUrl}
              alt="Clean re-encoded preview"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>

          <div className="md:col-span-7 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-xs font-medium text-[#F4F4F5] truncate">
                {info.name}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 whitespace-nowrap shrink-0">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Cleaned locally
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-b border-[#27272A] py-3 text-xs">
              <div>
                <p className="text-[#71717A]">Dimensions</p>
                <p className="mt-0.5 font-mono text-[#F4F4F5]">
                  {info.width}×{info.height}
                </p>
              </div>
              <div>
                <p className="text-[#71717A]">Original</p>
                <p className="mt-0.5 font-mono text-[#F4F4F5]">
                  {formatBytes(info.originalBytes)}
                </p>
              </div>
              <div>
                <p className="text-[#71717A]">Clean output</p>
                <p className="mt-0.5 font-mono text-[#60A5FA]">
                  {formatBytes(info.strippedBytes)}
                </p>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[#A1A1AA]">
              {info.isSample
                ? 'This sample image was re-encoded right in your browser with HTML5 Canvas. The full ExifZero app also runs a compiled Rust/WASM engine with HEIC support and batch ZIP export.'
                : 'Embedded EXIF and camera headers were removed through local Canvas re-encoding. The full ExifZero app also runs compiled Rust/WASM with HEIC support and GPS radar detection.'}
            </p>

            <button
              type="button"
              onClick={handleDownloadClean}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#3B82F6] px-4 text-xs font-medium text-white hover:bg-[#2563EB] transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download Clean Copy</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const STOA_SPACES = [
  {
    id: 'today',
    label: 'Today Sanctuary',
    meta: 'Daily Reflection',
    headline: 'Morning intention & Memento Mori week grid',
    detail:
      'Opens to a calm distraction-free prompt, a visual life-week awareness grid, and an evening examination journal cached offline with SWR sync.',
  },
  {
    id: 'library',
    label: '50-Work Library',
    meta: 'Canonical Reader',
    headline: 'Full reading progress across classical Stoic texts',
    detail:
      'Browse 50 canonical works and 5 curated anthologies with no social clutter or paywalls, and pick up right where you left off.',
  },
  {
    id: 'quotes',
    label: 'Quotes & Export',
    meta: '57 Curated Entries',
    headline: 'Filter by virtue, theme, or author',
    detail:
      'Search curated Stoic passages by virtue (Wisdom, Courage, Justice, Temperance) and export crisp minimal wallpaper cards straight from device storage.',
  },
  {
    id: 'sages',
    label: '18 Sages',
    meta: 'Historical Context',
    headline: 'Compact biographies linking texts and quotes',
    detail:
      'Cross-referenced profiles across Roman and Greek Stoic thinkers connected directly back to their surviving works in the library.',
  },
] as const;

function StoaPreviewDemo() {
  const [spaceId, setSpaceId] = useState<(typeof STOA_SPACES)[number]['id']>('today');
  const active = STOA_SPACES.find((s) => s.id === spaceId) ?? STOA_SPACES[0];

  return (
    <div className="space-y-5">
      <div>
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#60A5FA]">
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Interactive Workspace Tour</span>
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">
          Step through the four distraction-free spaces inside the STOA Android &amp; Web app.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STOA_SPACES.map((space) => {
          const selected = space.id === spaceId;
          return (
            <button
              key={space.id}
              type="button"
              onClick={() => setSpaceId(space.id)}
              className={`rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                selected
                  ? 'border-[#3B82F6] bg-[#3B82F6]/12 text-[#F4F4F5]'
                  : 'border-[#27272A] bg-[#09090B] text-[#A1A1AA] hover:border-[#3F3F46] hover:text-[#F4F4F5]'
              }`}
            >
              <p className="text-xs font-semibold">{space.label}</p>
              <p className="mt-0.5 font-mono text-[10px] text-[#71717A]">{space.meta}</p>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-[#27272A] bg-[#09090B] p-6">
        <p className="font-mono text-xs text-[#60A5FA]">{active.meta}</p>
        <h4 className="mt-2 font-display text-xl font-semibold text-[#F4F4F5]">
          {active.headline}
        </h4>
        <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">{active.detail}</p>
      </div>
    </div>
  );
}

const IVE_SURFACES = [
  {
    id: 'catalog',
    label: 'O(1) Catalog',
    meta: 'Instant Browsing',
    headline: 'Pre-indexed album, era, and track maps',
    detail:
      'Root CatalogProvider builds keyed lookup maps once so switching between albums, tracks, and member eras happens instantaneously with zero redundant filtering.',
  },
  {
    id: 'player',
    label: 'Mini-Player',
    meta: 'Persistent Dock',
    headline: 'Docked 3-control translucent listening bar',
    detail:
      'Stays anchored cleanly across TanStack Router transitions so playback state persists seamlessly while exploring discographies.',
  },
  {
    id: 'native',
    label: 'Native Bridges',
    meta: 'Android & iOS',
    headline: 'Single TypeScript app wrapped via Capacitor',
    detail:
      'Packages cleanly into both Android APK and iOS IPA builds with tactile haptics, splash screens, and status bar color synchronization.',
  },
] as const;

function IvePreviewDemo() {
  const [surfaceId, setSurfaceId] = useState<(typeof IVE_SURFACES)[number]['id']>('catalog');
  const active = IVE_SURFACES.find((s) => s.id === surfaceId) ?? IVE_SURFACES[0];

  return (
    <div className="space-y-5">
      <div>
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#60A5FA]">
          <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Interactive Feature Tour</span>
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">
          Inspect the core mobile UX layers powering Web, Android APK, and iOS IPA releases.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {IVE_SURFACES.map((surface) => {
          const selected = surface.id === surfaceId;
          return (
            <button
              key={surface.id}
              type="button"
              onClick={() => setSurfaceId(surface.id)}
              className={`rounded-xl border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                selected
                  ? 'border-[#3B82F6] bg-[#3B82F6]/12 text-[#F4F4F5]'
                  : 'border-[#27272A] bg-[#09090B] text-[#A1A1AA] hover:border-[#3F3F46] hover:text-[#F4F4F5]'
              }`}
            >
              <p className="text-xs font-semibold">{surface.label}</p>
              <p className="mt-0.5 font-mono text-[10px] text-[#71717A]">{surface.meta}</p>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-[#27272A] bg-[#09090B] p-6">
        <p className="font-mono text-xs text-[#60A5FA]">{active.meta}</p>
        <h4 className="mt-2 font-display text-xl font-semibold text-[#F4F4F5]">
          {active.headline}
        </h4>
        <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">{active.detail}</p>
      </div>
    </div>
  );
}

export function ProjectInteractiveDemo({
  demoType,
  projectTitle,
}: ProjectInteractiveDemoProps) {
  if (demoType === 'burnerqr') return <BurnerQrDemo />;
  if (demoType === 'exifzero') return <ExifZeroDemo />;
  if (demoType === 'stoa-preview') return <StoaPreviewDemo />;
  if (demoType === 'ive-preview') return <IvePreviewDemo />;
  return (
    <p className="text-sm text-[#A1A1AA]">
      No interactive preview available for {projectTitle}.
    </p>
  );
}
