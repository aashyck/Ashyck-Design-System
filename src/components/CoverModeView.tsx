import { useMemo, useState } from 'react';
import { CheckIcon, SparklesIcon } from '@solar-icons/react/bold';
import {
  COVER_VARIANTS,
  FACE_OPTIONS,
  PASTEL_SWATCHES,
  PROFILE_GRID_POSTS,
} from '../data/studioData';
import { CreatorPortrait } from './CreatorPortrait';
import { PromptComposer } from './PromptComposer';

interface CoverModeViewProps {
  topText: string;
  bottomText: string;
  lastWordColor: string;
  makeFeedPost: boolean;
  selectedFaceId: string;
  onTopTextChange: (v: string) => void;
  onBottomTextChange: (v: string) => void;
  onColorChange: (hex: string) => void;
  onToggleFeedPost: () => void;
  onSelectFace: (id: string) => void;
  onToast: (msg: string) => void;
}

function splitLastWord(text: string): { prefix: string; last: string } {
  const trimmed = text.trim();
  if (!trimmed) return { prefix: '', last: '' };
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return { prefix: '', last: parts[0] };
  const last = parts.pop() ?? '';
  return { prefix: parts.join(' '), last };
}

export function CoverModeView({
  topText,
  bottomText,
  lastWordColor,
  makeFeedPost,
  selectedFaceId,
  onTopTextChange,
  onBottomTextChange,
  onColorChange,
  onToggleFeedPost,
  onSelectFace,
  onToast,
}: CoverModeViewProps) {
  const [activeVariantId, setActiveVariantId] = useState<string>('v1');
  const [faceZoom, setFaceZoom] = useState<boolean>(false);
  const [lastReply, setLastReply] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<'faces' | 'style' | 'grid'>('style');

  const selectedFace = useMemo(
    () => FACE_OPTIONS.find((f) => f.id === selectedFaceId) ?? FACE_OPTIONS[0],
    [selectedFaceId],
  );

  const activeVariant = useMemo(
    () => COVER_VARIANTS.find((v) => v.id === activeVariantId) ?? COVER_VARIANTS[0],
    [activeVariantId],
  );

  const { prefix: bottomPrefix, last: bottomLast } = splitLastWord(bottomText);

  const handleVariantSelect = (variantId: string) => {
    const preset = COVER_VARIANTS.find((v) => v.id === variantId);
    if (!preset) return;
    setActiveVariantId(preset.id);
    onTopTextChange(preset.topText);
    onBottomTextChange(preset.bottomText);
    onColorChange(preset.lastWordColor === '#FFFFFF' ? '#EDF485' : preset.lastWordColor);
    onSelectFace(preset.faceId);
    onToast(`Applied "${preset.name}" cover layout`);
  };

  const handlePrompt = (prompt: string) => {
    const lower = prompt.toLowerCase();
    if (lower.includes('bigger') || lower.includes('zoom') || lower.includes('close') || lower.includes('face')) {
      setFaceZoom((z) => !z);
      const nextMsg = !faceZoom
        ? 'Scaled portrait up by 15% so your face leads the thumbnail.'
        : 'Reset portrait framing back to balanced studio crop.';
      setLastReply(nextMsg);
      onToast(nextMsg);
    } else if (lower.includes('pink')) {
      onColorChange('#F7C6EE');
      setLastReply('Switched last word accent to Pastel Pink (#F7C6EE).');
      onToast('Last word set to Pastel Pink');
    } else if (lower.includes('mint') || lower.includes('green')) {
      onColorChange('#BDE7C8');
      setLastReply('Switched last word accent to Pastel Mint (#BDE7C8).');
      onToast('Last word set to Pastel Mint');
    } else if (lower.includes('blue')) {
      onColorChange('#B0E0F7');
      setLastReply('Switched last word accent to Pastel Blue (#B0E0F7).');
      onToast('Last word set to Pastel Blue');
    } else {
      setLastReply(`Applied cover tweak: "${prompt}"`);
      onToast('Cover updated from prompt');
    }
  };

  return (
    <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[240px_1fr_256px_316px] xl:grid-cols-[260px_1fr_284px_334px] gap-2.5 sm:gap-3 lg:overflow-hidden">
      {/* Best Faces */}
      <section
        className={`order-3 lg:order-1 sq-block surface-block p-4 flex-col min-h-[260px] lg:min-h-0 overflow-hidden ${
          mobileTab === 'faces' ? 'flex' : 'hidden lg:flex'
        }`}
      >
        <div className="flex items-center justify-between mb-3 shrink-0">
          <h2 className="font-display text-[15px] font-semibold tracking-[-0.01em] text-[#161618] dark:text-[#F5F5F7]">
            Best faces
          </h2>
          <span className="text-[11px] font-tabular text-[#62605C] dark:text-[#9898A3]">
            {FACE_OPTIONS.length} frames
          </span>
        </div>

        <div className="flex items-center gap-1.5 mb-3.5 overflow-x-auto pb-1 shrink-0">
          {FACE_OPTIONS.map((face) => {
            const active = face.id === selectedFaceId;
            return (
              <button
                key={`chip-${face.id}`}
                type="button"
                onClick={() => onSelectFace(face.id)}
                className={`relative h-9 w-8 sq-chip overflow-hidden shrink-0 transition-opacity cursor-pointer ${
                  active ? 'ring-2 ring-[#F7C6EE]' : 'opacity-70 hover:opacity-100'
                }`}
                title={`Frame at ${face.time}`}
              >
                <CreatorPortrait variant={face.variant} idPrefix={`mini-${face.id}`} />
              </button>
            );
          })}
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto scroll-adaptive grid grid-cols-2 gap-2.5 pr-0.5 content-start">
          {FACE_OPTIONS.map((face) => {
            const active = face.id === selectedFaceId;
            return (
              <button
                key={face.id}
                type="button"
                onClick={() => onSelectFace(face.id)}
                className={`group relative aspect-[3/4] w-full sq-in-block-md overflow-hidden bg-[#EBEBE8] dark:bg-[#1B1B22] cursor-pointer active:scale-[0.97] transition-transform duration-150 ${
                  active ? 'ring-2 ring-[#F7C6EE]' : 'surface-card hover:ring-1 hover:ring-black/15 dark:hover:ring-white/20'
                }`}
              >
                <CreatorPortrait variant={face.variant} idPrefix={`face-${face.id}`} />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-2 text-left">
                  <div className="text-[10px] font-tabular font-semibold text-white">{face.time}</div>
                  <div className="text-[9.5px] text-white/75 truncate">{face.scoreLabel}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Cover Stage (Leads first on mobile & tablet) */}
      <section className="order-1 lg:order-2 sq-block surface-stage flex flex-col items-center justify-center p-4 sm:p-6 gap-4 min-h-[410px] sm:min-h-[470px] lg:min-h-0 overflow-hidden">
        <div className="relative h-full max-h-[380px] sm:max-h-[460px] aspect-[9/16] sq-media surface-media overflow-hidden bg-[#1A1A1E] ring-1 ring-black/[0.06] dark:ring-0 shadow-none dark:shadow-[0_16px_40px_rgba(0,0,0,0.38)] select-none">
          <div
            className="w-full h-full origin-center transition-transform duration-200 ease-out"
            style={{ transform: faceZoom ? 'scale(1.15)' : 'scale(1)' }}
          >
            <CreatorPortrait
              variant={selectedFace.variant}
              zoom={false}
              bgTone="studio"
              idPrefix="cover-main"
            />
          </div>

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/70" />

          <div className="pointer-events-none absolute inset-x-3 top-5 flex justify-center">
            {activeVariant.layout === 'arc' ? (
              <svg viewBox="0 0 220 72" className="w-full h-auto overflow-visible">
                <defs>
                  <path id="cover-arc-path" d="M 18 62 Q 110 8 202 62" />
                </defs>
                <text
                  fill="#FFFFFF"
                  fontSize="36"
                  fontWeight="700"
                  letterSpacing="-0.03em"
                  className="font-display"
                >
                  <textPath href="#cover-arc-path" startOffset="50%" textAnchor="middle">
                    {topText || '5 ways'}
                  </textPath>
                </text>
              </svg>
            ) : (
              <div
                className={`font-display font-bold tracking-[-0.035em] leading-[0.98] text-center drop-shadow-md ${
                  activeVariant.layout === 'bold-pink'
                    ? 'text-[44px] text-[#F7C6EE]'
                    : activeVariant.layout === 'minimal'
                      ? 'text-[34px] text-white'
                      : 'text-[40px] text-white'
                }`}
              >
                {topText || '5 ways'}
              </div>
            )}
          </div>

          <div className="pointer-events-none absolute left-2.5 top-[42%] -rotate-6 rounded-[8px] bg-[#E6D4B8] px-2 py-1 shadow-md">
            <div className="text-[8px] font-bold leading-none text-[#121214]">pack orders</div>
            <div className="text-[7px] font-medium text-[#3D3224]">with me</div>
          </div>

          <div className="pointer-events-none absolute right-2.5 top-[34%] rotate-6 rounded-[8px] bg-[#DCEAF2] px-2 py-1 shadow-md">
            <div className="text-[7.5px] font-bold leading-none text-[#1E3140]">carousels!</div>
          </div>

          <div className="pointer-events-none absolute left-3 top-[60%] -rotate-3 rounded-[6px] bg-[#F7F7F8] px-2 py-0.5 shadow-md text-[8px] font-bold text-[#121214] font-tabular">
            6.2%
          </div>

          <div className="pointer-events-none absolute right-3 top-[58%] rotate-3 rounded-[6px] bg-[#EDF485] px-2 py-0.5 shadow-md text-[7.5px] font-bold text-[#121214]">
            brand deals!
          </div>

          <div className="pointer-events-none absolute inset-x-3 bottom-7 text-center">
            <div className="font-display text-[32px] font-bold tracking-[-0.03em] leading-[1.04] text-white drop-shadow-md">
              {bottomPrefix ? `${bottomPrefix} ` : ''}
              <span className="transition-colors duration-150" style={{ color: lastWordColor }}>
                {bottomLast}
              </span>
            </div>
            <div className="mt-1 font-display text-[11px] font-medium italic text-white/85">
              as a content creator
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {COVER_VARIANTS.map((variant) => {
            const isSelected = activeVariantId === variant.id;
            const face = FACE_OPTIONS.find((f) => f.id === variant.faceId) ?? FACE_OPTIONS[0];
            return (
              <button
                key={variant.id}
                type="button"
                onClick={() => handleVariantSelect(variant.id)}
                className={`relative w-[54px] aspect-[9/14] sq-control overflow-hidden bg-[#1A1A1E] cursor-pointer transition-opacity duration-150 ${
                  isSelected ? 'ring-2 ring-[#F7C6EE]' : 'surface-card opacity-70 hover:opacity-100'
                }`}
                title={variant.name}
              >
                <CreatorPortrait variant={face.variant} idPrefix={`var-${variant.id}`} />
                <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/65" />
                <div className="absolute inset-x-1 top-1.5 text-[7px] font-bold text-white text-center leading-none truncate">
                  {variant.topText}
                </div>
                <div className="absolute inset-x-1 bottom-1.5 text-[7px] font-bold text-center leading-none truncate">
                  <span style={{ color: variant.lastWordColor }}>{variant.bottomText}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Mobile Cover Controls Switcher */}
      <div
        role="tablist"
        aria-label="Cover editing panels"
        className="order-2 flex lg:hidden items-center h-[44px] gap-1 sq-track surface-track bg-[#ECECE8] dark:bg-[#141418] p-[3px] shrink-0"
      >
        {(
          [
            { id: 'style', label: 'Style' },
            { id: 'faces', label: 'Faces' },
            { id: 'grid', label: 'Profile Grid' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={mobileTab === tab.id}
            onClick={() => setMobileTab(tab.id)}
            className={`h-full flex-1 sq-tab text-[12.5px] font-semibold cursor-pointer ${
              mobileTab === tab.id
                ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] btn-tactile-pink'
                : 'text-[#5A5A57] dark:text-[#D8D8E0]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Profile Grid Preview */}
      <section
        className={`order-3 lg:order-3 sq-block surface-block p-4 flex-col justify-center overflow-y-auto scroll-adaptive ${
          mobileTab === 'grid' ? 'flex' : 'hidden lg:flex'
        }`}
      >
        <div>
          <div className="flex items-center justify-between mb-3.5">
            <h3 className="font-display text-[14px] font-semibold text-[#161618] dark:text-[#F5F5F7]">
              On your profile
            </h3>
            <span className="text-[11px] text-[#62605C] dark:text-[#9898A3]">3 × 3 grid</span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 sq-card overflow-hidden">
            <div className="relative aspect-[3/4] bg-[#1A1A1E] overflow-hidden sq-chip ring-2 ring-[#F7C6EE] ring-inset">
              <CreatorPortrait variant={selectedFace.variant} zoom={faceZoom} idPrefix="grid-new" />
              <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/75" />
              <div className="absolute inset-x-1 top-2 text-center font-display text-[9px] font-bold text-white leading-none truncate">
                {topText || '5 ways'}
              </div>
              <div className="absolute inset-x-1 bottom-2 text-center font-display text-[8.5px] font-bold text-white leading-tight truncate">
                {bottomPrefix ? `${bottomPrefix} ` : ''}
                <span style={{ color: lastWordColor }}>{bottomLast}</span>
              </div>
            </div>

            {PROFILE_GRID_POSTS.map((post) => (
              <div
                key={post.id}
                className="relative aspect-[3/4] overflow-hidden rounded-[6px]"
                style={{ backgroundColor: post.bg }}
              >
                <CreatorPortrait
                  variant={post.variant}
                  bgTone={post.style as 'amber' | 'cool' | 'neutral' | 'dark' | 'olive' | 'mono' | 'warm' | 'slate'}
                  idPrefix={`grid-${post.id}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                <div className="absolute inset-x-1 bottom-1.5 text-center leading-tight">
                  <div className="font-display text-[8.5px] font-bold text-white truncate">
                    {post.title}
                  </div>
                  <div
                    className="font-display text-[7.5px] font-semibold truncate"
                    style={{ color: post.accent }}
                  >
                    {post.subtitle}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-2.5 text-[11px] text-[#62605C] dark:text-[#9898A3] leading-snug">
            New cover appears top-left in your feed preview.
          </p>
        </div>
      </section>

      {/* Cover Inspector (Cohesive Dark/Light) */}
      <section
        className={`order-3 lg:order-4 flex-col min-h-[360px] lg:min-h-0 ${
          mobileTab === 'style' ? 'flex' : 'hidden lg:flex'
        }`}
      >
        <div className="flex-1 min-h-0 sq-inspector surface-inspector text-[#161618] dark:text-[#F5F5F7] p-5 flex flex-col justify-between overflow-y-auto scroll-adaptive">
          <div className="space-y-5">
            <div>
              <h3 className="font-display text-[14px] font-semibold mb-2.5">Words</h3>
              <div className="space-y-2.5">
                <label className="block">
                  <span className="sr-only">Top cover text</span>
                  <input
                    type="text"
                    value={topText}
                    onChange={(e) => onTopTextChange(e.target.value)}
                    placeholder="5 ways"
                    className="w-full sq-in-inspector surface-card bg-[#F4F4F2] dark:bg-[#111115] focus:ring-1 focus:ring-[#121214]/25 dark:focus:ring-[#F7C6EE]/50 px-3.5 py-2.5 text-[13px] font-medium text-[#161618] dark:text-[#F5F5F7] outline-none"
                  />
                </label>
                <label className="block">
                  <span className="sr-only">Bottom cover text</span>
                  <input
                    type="text"
                    value={bottomText}
                    onChange={(e) => onBottomTextChange(e.target.value)}
                    placeholder="i use AI"
                    className="w-full sq-in-inspector surface-card bg-[#F4F4F2] dark:bg-[#111115] focus:ring-1 focus:ring-[#121214]/25 dark:focus:ring-[#F7C6EE]/50 px-3.5 py-2.5 text-[13px] font-medium text-[#161618] dark:text-[#F5F5F7] outline-none"
                  />
                </label>
              </div>
            </div>

            <div>
              <h3 className="font-display text-[14px] font-semibold mb-3">Color of the last word</h3>
              <div className="flex items-center gap-3">
                {PASTEL_SWATCHES.map((swatch) => {
                  const selected = lastWordColor.toUpperCase() === swatch.hex.toUpperCase();
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      onClick={() => onColorChange(swatch.hex)}
                      aria-label={swatch.name}
                      title={`${swatch.name} (${swatch.hex})`}
                      className={`h-8 w-8 sq-swatch cursor-pointer shrink-0 border border-black/10 dark:border-white/15 active:scale-90 transition-transform duration-150 ${
                        selected ? 'ring-2 ring-[#121214] dark:ring-[#F5F5F7] ring-offset-2 ring-offset-white dark:ring-offset-[#18181D]' : ''
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="font-display text-[14px] font-semibold mb-2.5">Also make</h3>
              <button
                type="button"
                role="checkbox"
                aria-checked={makeFeedPost}
                onClick={onToggleFeedPost}
                className="flex items-center gap-2.5 sq-control py-1.5 pr-2 text-[13px] font-medium hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center sq-chip transition-colors ${
                    makeFeedPost
                      ? 'bg-[#121214] dark:bg-[#F5F5F7] text-white dark:text-[#121214]'
                      : 'bg-[#F2F2EF] dark:bg-[#23232B] border border-[#D2D2CD] dark:border-[#3A3A46]'
                  }`}
                >
                  {makeFeedPost && <CheckIcon className="h-3.5 w-3.5" />}
                </span>
                <span>Feed post, 4:5</span>
              </button>
            </div>

            {lastReply && (
              <div className="sq-in-inspector bg-[#F4F4F2] dark:bg-[#111115] p-3 text-[12px] leading-snug flex items-start gap-2">
                <SparklesIcon className="h-4 w-4 mt-0.5 shrink-0 text-[#D978C9] dark:text-[#F7C6EE]" />
                <span>{lastReply}</span>
              </div>
            )}
          </div>

          <div className="pt-5 shrink-0">
            <PromptComposer
              placeholder='Like "make my face bigger"'
              onSubmit={handlePrompt}
              onAddInspo={() => onToast('Added thumbnail inspiration reference')}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
