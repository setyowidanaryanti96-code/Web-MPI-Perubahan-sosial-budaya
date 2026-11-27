import React, { useState } from 'react';
import { Clock } from 'lucide-react';
import { ASSETS } from '../data/curriculum';

interface GuideAvatarProps {
  isSpeaking?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const GuideAvatar: React.FC<GuideAvatarProps> = ({
  isSpeaking = false,
  size = 'md',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const sizeClasses =
    size === 'sm'
      ? 'h-12 w-12 rounded-xl'
      : size === 'lg'
      ? 'h-20 w-20 rounded-2xl'
      : 'h-16 w-16 rounded-xl';

  return (
    <div className={`relative shrink-0 ${className}`}>
      {/* Cincin aura avatar saat berbicara */}
      <div
        className={`animate-idle-breathing relative overflow-hidden border bg-slate-900 transition-shadow duration-200 ${sizeClasses} ${
          isSpeaking
            ? 'border-cyan-300 shadow-[0_0_22px_rgba(34,211,238,0.45)]'
            : 'border-cyan-400/50 shadow-md'
        }`}
      >
        {!imgFailed ? (
          /* PLACEHOLDER ASET AVATAR PEMANDU: Ganti src dengan aset lokal Anda bila perlu */
          <img
            src={ASSETS.studentAvatar}
            alt="Avatar pemandu penjelajah waktu SMP"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-slate-800 text-cyan-300">
            <Clock className="h-7 w-7" />
          </div>
        )}

        {/* Lapisan kedipan mata / kedipan cahaya dialog saat berbicara */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-[22%] top-[24%] h-[12%] rounded-full bg-cyan-200/35 blur-[1px] ${
            isSpeaking ? 'animate-avatar-blink' : 'opacity-0'
          }`}
        />

        {/* Kilau jam chrono saat berbicara */}
        {isSpeaking && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 animate-pulse bg-gradient-to-t from-cyan-400/20 via-transparent to-transparent"
          />
        )}
      </div>

      {/* Indikator gelombang suara aktif di sudut bawah avatar saat berbicara */}
      {isSpeaking && (
        <div
          aria-hidden="true"
          className="absolute -bottom-1 -right-1 flex items-end gap-0.5 rounded-md border border-cyan-400/70 bg-slate-950/95 px-1.5 py-1 shadow-md"
        >
          <span className="animate-voice-wave h-2.5 w-0.5 rounded-full bg-cyan-300" />
          <span
            className="animate-voice-wave h-3 w-0.5 rounded-full bg-amber-300"
            style={{ animationDelay: '0.15s' }}
          />
          <span
            className="animate-voice-wave h-2 w-0.5 rounded-full bg-cyan-300"
            style={{ animationDelay: '0.3s' }}
          />
        </div>
      )}
    </div>
  );
};
