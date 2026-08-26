import { useState } from "react";
import { Music, Ticket, Building2, User } from "lucide-react";

function ImageWithFallback({
  src,
  alt = "Concert",
  className = "",
  fallbackType = "poster", // 'poster' | 'artist' | 'venue' | 'banner' | 'avatar'
  aspectRatio,
  ...props
}) {
  const [errorSrc, setErrorSrc] = useState(null);

  const hasError = errorSrc === src;
  const isValidSrc = src && typeof src === "string" && src.trim().length > 0 && !hasError;

  if (!isValidSrc) {
    const getIcon = () => {
      switch (fallbackType) {
        case "artist":
        case "avatar":
          return fallbackType === "avatar" ? <User className="w-5 h-5" /> : <Music className="w-5 h-5" />;
        case "venue":
          return <Building2 className="w-5 h-5" />;
        default:
          return <Ticket className="w-5 h-5" />;
      }
    };

    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden select-none bg-gradient-to-br from-[#17151F] via-[#1D1A27] to-[#111018] text-[#A8A3B3] border border-white/[0.08] ${className}`}
        style={aspectRatio ? { aspectRatio } : undefined}
      >
        <div className="relative z-10 flex flex-col items-center gap-2 p-3 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400 border border-violet-500/20 shadow-xs">
            {getIcon()}
          </div>
          <span className="text-xs font-bold text-[#F5F3FA] max-w-[150px] truncate">
            {alt || "Concertix Event"}
          </span>
          <span className="text-[9px] font-bold tracking-widest uppercase text-violet-400">
            CONCERTIX
          </span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setErrorSrc(src)}
      className={className}
      loading="lazy"
      {...props}
    />
  );
}

export default ImageWithFallback;
