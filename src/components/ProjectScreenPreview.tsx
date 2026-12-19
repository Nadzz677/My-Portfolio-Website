import { StudioImage } from './StudioImage';

interface ProjectScreenPreviewProps {
  src: string;
  alt: string;
  title: string;
  screenFormat: 'desktop' | 'mobile';
  fallbackAccent: string;
  variant?: 'card' | 'modal';
  priority?: boolean;
}

export function ProjectScreenPreview({
  src,
  alt,
  title,
  screenFormat,
  fallbackAccent,
  variant = 'card',
  priority = false,
}: ProjectScreenPreviewProps) {
  const isModal = variant === 'modal';

  if (screenFormat === 'mobile') {
    return (
      <div
        className={`relative flex w-full items-center justify-center overflow-hidden bg-gradient-to-br ${fallbackAccent} ${
          isModal ? 'h-[380px] sm:h-[460px] px-6 py-5' : 'h-full px-5 py-4'
        }`}
      >
        {/* Subtle studio radial backdrop glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.08),transparent_68%)]"
        />

        {/* Crisp Mobile Viewport Frame showing full uncropped app screen */}
        <div
          className={`relative z-10 h-full overflow-hidden rounded-[20px] border border-white/15 bg-[#09090B] shadow-[0_20px_50px_rgba(0,0,0,0.75)] transition-transform duration-300 ${
            isModal ? '' : 'group-hover:scale-[1.03] group-hover:-translate-y-0.5'
          }`}
        >
          <StudioImage
            src={src}
            alt={alt}
            title={title}
            fallbackAccent={fallbackAccent}
            priority={priority}
            className="h-full w-auto object-contain"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative flex w-full items-center justify-center overflow-hidden bg-gradient-to-br ${fallbackAccent} ${
        isModal ? 'p-3 sm:p-4' : 'h-full p-3 sm:p-4'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(255,255,255,0.06),transparent_70%)]"
      />

      {/* Crisp Desktop Viewport Frame keeping entire UI header and workbench legible */}
      <div
        className={`relative z-10 flex w-full items-center justify-center overflow-hidden rounded-xl border border-white/12 bg-[#09090B] shadow-[0_18px_44px_rgba(0,0,0,0.7)] transition-transform duration-300 ${
          isModal ? 'aspect-[2/1]' : 'max-h-full aspect-[2/1] group-hover:scale-[1.025]'
        }`}
      >
        <StudioImage
          src={src}
          alt={alt}
          title={title}
          fallbackAccent={fallbackAccent}
          priority={priority}
          className="h-full w-full object-cover object-top"
        />
      </div>
    </div>
  );
}
