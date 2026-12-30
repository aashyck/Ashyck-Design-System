import { PortraitVariant } from '../data/studioData';

interface CreatorPortraitProps {
  variant?: PortraitVariant;
  className?: string;
  zoom?: boolean;
  bgTone?: 'studio' | 'warm' | 'cool' | 'dark' | 'olive' | 'mono' | 'slate' | 'amber' | 'neutral';
  idPrefix?: string;
}

const BACKDROP_COLORS: Record<NonNullable<CreatorPortraitProps['bgTone']>, [string, string, string]> = {
  studio: ['#6B665D', '#8C8579', '#4A4640'],
  warm: ['#7E6D5A', '#A8947C', '#4D4135'],
  cool: ['#596B78', '#8398A6', '#3A4752'],
  dark: ['#2D2C30', '#4A484F', '#18181B'],
  olive: ['#595A4C', '#7C7D6B', '#383930'],
  mono: ['#2B2B2E', '#4F4F54', '#1A1A1D'],
  slate: ['#394248', '#5E6B73', '#23292D'],
  amber: ['#8A7254', '#BFA37E', '#574530'],
  neutral: ['#6E6964', '#99928B', '#4A4642'],
};

/**
 * Crisp stylized vector studio portrait of a content creator.
 * Uses soft studio gradients, hair depth, natural expressions, and subtle rim lighting
 * so frames never break offline and scale sharply at any DPI.
 */
export function CreatorPortrait({
  variant = 'smile-warm',
  className = 'w-full h-full',
  zoom = false,
  bgTone = 'studio',
  idPrefix = 'cp',
}: CreatorPortraitProps) {
  const [c1, c2, c3] = BACKDROP_COLORS[bgTone];
  const uid = `${idPrefix}-${variant}-${bgTone}`;

  // Subtle head angle & scale per expression
  const poseTransform =
    variant === 'laugh-side'
      ? 'translate(4, 2) rotate(-4 100 130)'
      : variant === 'point-up'
        ? 'translate(-2, 0) rotate(2.5 100 130)'
        : variant === 'confident-chin'
          ? 'translate(0, -1) rotate(-1.5 100 130)'
          : variant === 'peace-wink'
            ? 'translate(2, 1) rotate(3 100 130)'
            : variant === 'talk-focused'
              ? 'translate(-1, 2) rotate(-2 100 130)'
              : 'translate(0, 0)';

  const renderEyes = () => {
    if (variant === 'laugh-side') {
      return (
        <g stroke="#2C1E19" strokeWidth="2.4" fill="none" strokeLinecap="round">
          <path d="M80 112 Q86 107 92 112" />
          <path d="M108 112 Q114 107 120 112" />
        </g>
      );
    }
    if (variant === 'peace-wink') {
      return (
        <g>
          <ellipse cx="86" cy="112" rx="4.2" ry="4.6" fill="#2A1D18" />
          <circle cx="84.8" cy="110.5" r="1.4" fill="#FFFFFF" opacity="0.9" />
          <path d="M108 112 Q114 107.5 120 112" stroke="#2C1E19" strokeWidth="2.3" fill="none" strokeLinecap="round" />
        </g>
      );
    }
    if (variant === 'talk-focused') {
      return (
        <g>
          <ellipse cx="86" cy="112.5" rx="4" ry="3.8" fill="#2A1D18" />
          <circle cx="84.8" cy="111.2" r="1.3" fill="#FFFFFF" opacity="0.9" />
          <ellipse cx="114" cy="112.5" rx="4" ry="3.8" fill="#2A1D18" />
          <circle cx="112.8" cy="111.2" r="1.3" fill="#FFFFFF" opacity="0.9" />
        </g>
      );
    }
    return (
      <g>
        <ellipse cx="86" cy="112" rx="4.2" ry="4.5" fill="#2A1D18" />
        <circle cx="84.7" cy="110.5" r="1.45" fill="#FFFFFF" opacity="0.9" />
        <ellipse cx="114" cy="112" rx="4.2" ry="4.5" fill="#2A1D18" />
        <circle cx="112.7" cy="110.5" r="1.45" fill="#FFFFFF" opacity="0.9" />
      </g>
    );
  };

  const renderMouth = () => {
    if (variant === 'talk-focused') {
      return (
        <g>
          <ellipse cx="100" cy="135" rx="8.5" ry="5.5" fill="#A9585A" />
          <ellipse cx="100" cy="133.5" rx="6" ry="2.2" fill="#FBF5F2" />
        </g>
      );
    }
    if (variant === 'confident-chin') {
      return (
        <path
          d="M90 133.5 Q101 139.5 112 132"
          stroke="#A65558"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      );
    }
    if (variant === 'peace-wink') {
      return (
        <g>
          <path d="M88 131 Q100 144 113 130 Z" fill="#C46A6B" />
          <path d="M91 132 Q100 136 110 131.5 Z" fill="#FFF8F5" />
        </g>
      );
    }
    // Warm big smile or laugh
    return (
      <g>
        <path
          d="M86 130.5 Q100 146 114 130.5 Q100 134 86 130.5 Z"
          fill="#B95D60"
        />
        <path d="M89.5 131.6 Q100 137.5 110.5 131.6 Q100 133.8 89.5 131.6 Z" fill="#FFF9F6" />
        <path
          d="M85 130.5 Q100 145.5 115 130.5"
          stroke="#9B4C4F"
          strokeWidth="1.4"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 200 280"
      preserveAspectRatio="xMidYMid slice"
      className={`${className} transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]`}
      style={{
        transform: zoom ? 'scale(1.18) translateY(3%)' : 'scale(1)',
        transformOrigin: '50% 42%',
      }}
      role="img"
      aria-label="Creator studio frame"
    >
      <defs>
        <radialGradient id={`${uid}-bg`} cx="50%" cy="32%" r="75%">
          <stop offset="0%" stopColor={c2} />
          <stop offset="55%" stopColor={c1} />
          <stop offset="100%" stopColor={c3} />
        </radialGradient>
        <radialGradient id={`${uid}-glow`} cx="36%" cy="28%" r="48%">
          <stop offset="0%" stopColor="#FFE6CE" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FFE6CE" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-skin`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F6D5C0" />
          <stop offset="65%" stopColor="#ECC2AA" />
          <stop offset="100%" stopColor="#D8A78D" />
        </linearGradient>
        <linearGradient id={`${uid}-hair`} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#3B2E29" />
          <stop offset="45%" stopColor="#261D19" />
          <stop offset="100%" stopColor="#16110F" />
        </linearGradient>
        <linearGradient id={`${uid}-sweater`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#242428" />
          <stop offset="100%" stopColor="#131316" />
        </linearGradient>
        <linearGradient id={`${uid}-vignette`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.16" />
          <stop offset="40%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.34" />
        </linearGradient>
      </defs>

      {/* Studio Backdrop */}
      <rect width="200" height="280" fill={`url(#${uid}-bg)`} />
      {/* Subtle architectural window wall line */}
      <rect x="0" y="0" width="54" height="280" fill="#FFFFFF" opacity="0.04" />
      <rect x="148" y="0" width="52" height="280" fill="#000000" opacity="0.08" />
      <ellipse cx="100" cy="84" rx="95" ry="72" fill={`url(#${uid}-glow)`} />

      {/* Soft studio shelf / bokeh hint */}
      <circle cx="34" cy="96" r="18" fill="#F7C6EE" opacity="0.09" />
      <circle cx="172" cy="112" r="22" fill="#EDF485" opacity="0.08" />

      {/* Character group */}
      <g transform={poseTransform}>
        {/* Back Hair Silhouette */}
        <path
          d="M52 108 C48 64 70 46 100 46 C132 46 152 66 149 112 C147 148 158 192 146 218 L55 218 C44 192 55 150 52 108 Z"
          fill={`url(#${uid}-hair)`}
        />

        {/* Shoulders & Black Studio Crewneck */}
        <path
          d="M16 280 C20 222 44 194 76 184 L124 184 C156 194 180 222 184 280 Z"
          fill={`url(#${uid}-sweater)`}
        />
        {/* Subtle shoulder rim highlight */}
        <path
          d="M28 228 C44 204 62 194 76 188"
          stroke="#FFFFFF"
          strokeOpacity="0.14"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M172 228 C156 204 138 194 124 188"
          stroke="#F7C6EE"
          strokeOpacity="0.14"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />

        {/* Neck & Collarbone */}
        <path d="M84 156 L116 156 L120 198 C108 206 92 206 80 198 Z" fill={`url(#${uid}-skin)`} />
        <path d="M84 156 L116 156 L117 168 C105 176 93 176 83 168 Z" fill="#C48F74" opacity="0.45" />

        {/* Minimal Gold Necklace */}
        <path
          d="M81 182 Q100 199 119 182"
          stroke="#EBD39D"
          strokeWidth="1.4"
          fill="none"
          opacity="0.85"
        />
        <circle cx="100" cy="191.5" r="2.2" fill="#F2DFAF" />

        {/* Face Base */}
        <path
          d="M66 108 C66 76 80 62 100 62 C120 62 134 76 134 108 C134 138 119 160 100 162 C81 160 66 138 66 108 Z"
          fill={`url(#${uid}-skin)`}
        />

        {/* Warm Cheek Blush */}
        <ellipse cx="78" cy="126" rx="9" ry="5" fill="#E3978D" opacity="0.34" />
        <ellipse cx="122" cy="126" rx="9" ry="5" fill="#E3978D" opacity="0.34" />

        {/* Gold Hoop Earrings */}
        <ellipse cx="64" cy="124" rx="3.4" ry="5.2" stroke="#EED6A4" strokeWidth="2" fill="none" />
        <ellipse cx="136" cy="124" rx="3.4" ry="5.2" stroke="#EED6A4" strokeWidth="2" fill="none" />

        {/* Subtle Eyebrows */}
        <path
          d="M78 101 Q86 96.5 93 100.5"
          stroke="#35251F"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M107 100.5 Q114 96.5 122 101"
          stroke="#35251F"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />

        {/* Eyes */}
        {renderEyes()}

        {/* Nose */}
        <path
          d="M100 112 L98 123 Q100 125.5 103 123"
          stroke="#C79279"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Mouth */}
        {renderMouth()}

        {/* Front Hair Part & Sweeps */}
        <path
          d="M64 114 C62 84 74 58 102 58 C126 58 139 80 137 114 C132 95 124 76 101 70 C84 78 72 92 64 114 Z"
          fill={`url(#${uid}-hair)`}
        />
        {/* Soft glossy hair highlight */}
        <path
          d="M78 68 Q94 58 112 63"
          stroke="#6A564D"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
          opacity="0.55"
        />
        {/* Side framing locks */}
        <path
          d="M63 106 C60 138 64 176 58 214 L74 214 C72 184 70 158 68 134 C65 124 64 115 63 106 Z"
          fill="#1F1714"
        />
        <path
          d="M137 106 C140 138 136 176 142 214 L126 214 C128 184 130 158 132 134 C135 124 136 115 137 106 Z"
          fill="#1C1411"
        />

        {/* Optional playful hand gesture */}
        {variant === 'point-up' && (
          <g transform="translate(132, 134)">
            <rect x="6" y="0" width="9" height="32" rx="4.5" fill="#F0C8B2" />
            <rect x="0" y="18" width="24" height="22" rx="9" fill="#E8BCA5" />
            <rect x="2" y="18" width="7" height="16" rx="3.5" fill="#F0C8B2" />
          </g>
        )}
        {variant === 'peace-wink' && (
          <g transform="translate(46, 138) rotate(-14)">
            <rect x="4" y="0" width="8" height="28" rx="4" fill="#F0C8B2" />
            <rect x="14" y="1" width="8" height="27" rx="4" fill="#EBBFA8" />
            <rect x="0" y="18" width="25" height="22" rx="9" fill="#E8BCA5" />
          </g>
        )}
        {variant === 'confident-chin' && (
          <g transform="translate(88, 152)">
            <path d="M0 10 C4 2 14 2 20 8 L28 24 L4 26 Z" fill="#F0C8B2" />
          </g>
        )}
      </g>

      {/* Studio depth vignette */}
      <rect width="200" height="280" fill={`url(#${uid}-vignette)`} />
    </svg>
  );
}
