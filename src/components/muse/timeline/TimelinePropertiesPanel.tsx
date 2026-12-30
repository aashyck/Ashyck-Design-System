import {
  CopyIcon,
  RestartIcon,
  SliderHorizontalIcon,
  TextAlignCenterIcon,
  TextAlignLeftIcon,
  TextAlignRightIcon,
  TrashBinMinimalistic2Icon,
} from '@solar-icons/react/linear';
import { Badge } from '../../ds/DataDisplay';
import { Button } from '../../ds/Button';
import { ColorPicker, Input, Select, Slider, Textarea } from '../../ds/Inputs';
import {
  DEFAULT_FX_PROPS,
  DEFAULT_TEXT_PROPS,
  DEFAULT_VIDEO_PROPS,
  DEFAULT_AUDIO_PROPS,
  isTrackCompatibleWithClip,
  roundTime,
  TIMELINE_MAX_LENGTH,
  TIMELINE_MIN_DURATION,
  type AudioClipProperties,
  type FxClipProperties,
  type TextClipProperties,
  type TimelineClipItem,
  type TimelineDocumentState,
  type VideoClipProperties,
} from '../../../data/timelineDemoData';

function CompactStepper({
  label,
  value,
  min,
  max,
  step = 1,
  suffix,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  disabled?: boolean;
  onChange: (next: number) => void;
}) {
  const clamp = (v: number) => {
    const safe = Number.isFinite(v) ? v : value;
    const bounded = Math.max(min, Math.min(max, safe));
    return Math.round(bounded * 100) / 100;
  };
  return (
    <div className="flex flex-col gap-1 min-w-0 w-full">
      <span className="text-[11px] font-medium text-[#60605E] dark:text-[#9898A3] truncate">{label}</span>
      <div
        className={`flex items-center w-full min-w-0 h-8 sq-btn-sm bg-white dark:bg-[#1B1B22] border border-black/[0.08] dark:border-white/[0.09] overflow-hidden ${
          disabled ? 'opacity-50 pointer-events-none' : ''
        }`}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label={`Decrease ${label}`}
          disabled={disabled || value <= min}
          onClick={() => onChange(clamp(value - step))}
          className="h-full w-7 sm:w-6 shrink-0 flex items-center justify-center text-[13px] font-semibold text-[#60605E] dark:text-[#A4A4B0] hover:bg-black/[0.05] dark:hover:bg-white/[0.07] disabled:opacity-35 cursor-pointer"
        >
          −
        </button>
        <div className="flex-1 min-w-0 flex items-center justify-center gap-0.5 px-0.5">
          <input
            type="number"
            value={value}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            aria-label={label}
            onChange={(e) => {
              const parsed = Number.parseFloat(e.target.value);
              if (!Number.isNaN(parsed)) onChange(clamp(parsed));
            }}
            className="w-full min-w-0 bg-transparent text-center font-tabular text-[11.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          {suffix && (
            <span className="text-[10px] text-[#60605E] dark:text-[#8E8E9B] shrink-0 select-none">
              {suffix}
            </span>
          )}
        </div>
        <button
          type="button"
          tabIndex={-1}
          aria-label={`Increase ${label}`}
          disabled={disabled || value >= max}
          onClick={() => onChange(clamp(value + step))}
          className="h-full w-7 sm:w-6 shrink-0 flex items-center justify-center text-[13px] font-semibold text-[#60605E] dark:text-[#A4A4B0] hover:bg-black/[0.05] dark:hover:bg-white/[0.07] disabled:opacity-35 cursor-pointer"
        >
          +
        </button>
      </div>
    </div>
  );
}

export function TimelinePropertiesPanel({
  doc,
  selectedClipIds,
  onSelectClips,
  onUpdateClip,
  onDuplicateSelected,
  onDeleteSelected,
  onAlignSelectedToPlayhead,
}: {
  doc: TimelineDocumentState;
  selectedClipIds: string[];
  onSelectClips: (ids: string[]) => void;
  onUpdateClip: (clipId: string, updater: (clip: TimelineClipItem) => TimelineClipItem, historyLabel: string) => void;
  onDuplicateSelected: () => void;
  onDeleteSelected: () => void;
  onAlignSelectedToPlayhead: () => void;
}) {
  const selectedClips = doc.clips.filter((c) => selectedClipIds.includes(c.id));

  /* Empty State — Nothing Selected */
  if (selectedClips.length === 0) {
    return (
      <div className="flex flex-col h-full justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <SliderHorizontalIcon className="h-4 w-4 text-[#9E2E8F] dark:text-[#F7C6EE]" strokeWidth={1.8} />
            <h3 className="font-display text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
              Clip Properties
            </h3>
          </div>
          <Badge tone="neutral">Idle</Badge>
        </div>

        <div className="flex-1 sq-card bg-[#FAF9F7] dark:bg-[#111115] p-4 flex flex-col items-center justify-center text-center gap-2.5 min-h-[190px]">
          <div className="inline-flex h-10 w-10 items-center justify-center sq-control bg-white dark:bg-[#1B1B22] text-[#60605E] dark:text-[#9898A3]">
            <SliderHorizontalIcon className="h-4.5 w-4.5" strokeWidth={1.7} />
          </div>
          <div className="space-y-1 max-w-[230px]">
            <div className="text-[12.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
              No clip selected
            </div>
            <p className="text-[11.5px] text-[#60605E] dark:text-[#9898A3]">
              Click any video, overlay, text, audio, or effect block on the timeline to adjust its parameters.
            </p>
          </div>
          {doc.clips[0] && (
            <Button size="sm" variant="soft" onClick={() => onSelectClips([doc.clips[0].id])}>
              Select First Clip
            </Button>
          )}
        </div>
      </div>
    );
  }

  /* Multi-Selection Batch Inspector */
  if (selectedClips.length > 1) {
    return (
      <div className="flex flex-col h-full gap-3 overflow-y-auto scroll-adaptive pr-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <SliderHorizontalIcon className="h-4 w-4 text-[#9E2E8F] dark:text-[#F7C6EE]" strokeWidth={1.8} />
            <h3 className="font-display text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
              Multi-Select
            </h3>
          </div>
          <Badge tone="pink">{selectedClips.length} clips</Badge>
        </div>

        <div className="sq-card bg-[#FAF9F7] dark:bg-[#111115] p-3 space-y-2">
          <div className="text-[11px] font-semibold text-[#60605E] dark:text-[#9898A3]">
            Selected Items
          </div>
          <div className="space-y-1 max-h-[140px] overflow-y-auto scroll-adaptive">
            {selectedClips.map((c) => (
              <div
                key={c.id}
                className="sq-mini bg-white dark:bg-[#1A1A22] px-2.5 py-1.5 flex items-center justify-between gap-2 text-[11.5px]"
              >
                <span className="truncate font-medium text-[#141416] dark:text-[#F5F5F7]">{c.title}</span>
                <span className="font-mono text-[10px] text-[#60605E] dark:text-[#9898A3] shrink-0">
                  {c.start.toFixed(1)}s
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Button size="sm" variant="soft" className="w-full" onClick={onAlignSelectedToPlayhead}>
            Align Starts to Playhead
          </Button>
          <Button
            size="sm"
            variant="soft"
            className="w-full"
            leftIcon={<CopyIcon className="h-3.5 w-3.5" />}
            onClick={onDuplicateSelected}
          >
            Duplicate {selectedClips.length} Clips
          </Button>
          <Button
            size="sm"
            variant="danger"
            className="w-full"
            leftIcon={<TrashBinMinimalistic2Icon className="h-3.5 w-3.5" />}
            onClick={onDeleteSelected}
          >
            Delete Selected
          </Button>
          <Button size="sm" variant="ghost" className="w-full" onClick={() => onSelectClips([])}>
            Clear Selection
          </Button>
        </div>
      </div>
    );
  }

  /* Single Clip Contextual Inspector */
  const clip = selectedClips[0];
  const track = doc.tracks.find((t) => t.id === clip.trackId);
  const locked = Boolean(track?.locked);
  const compatibleTracks = doc.tracks.filter((t) => !t.locked && isTrackCompatibleWithClip(t.type, clip.kind));

  const patchVideo = (patch: Partial<VideoClipProperties>, label: string) => {
    onUpdateClip(
      clip.id,
      (c) => ({ ...c, videoProps: { ...(c.videoProps ?? DEFAULT_VIDEO_PROPS), ...patch } }),
      label,
    );
  };

  const patchAudio = (patch: Partial<AudioClipProperties>, label: string) => {
    onUpdateClip(
      clip.id,
      (c) => ({ ...c, audioProps: { ...(c.audioProps ?? DEFAULT_AUDIO_PROPS), ...patch } }),
      label,
    );
  };

  const patchText = (patch: Partial<TextClipProperties>, label: string) => {
    onUpdateClip(
      clip.id,
      (c) => ({
        ...c,
        title: patch.content !== undefined ? patch.content.slice(0, 28) || 'Text Clip' : c.title,
        textProps: { ...(c.textProps ?? DEFAULT_TEXT_PROPS), ...patch },
      }),
      label,
    );
  };

  const patchFx = (patch: Partial<FxClipProperties>, label: string) => {
    onUpdateClip(
      clip.id,
      (c) => ({ ...c, fxProps: { ...(c.fxProps ?? DEFAULT_FX_PROPS), ...patch } }),
      label,
    );
  };

  const vProps = clip.videoProps ?? DEFAULT_VIDEO_PROPS;
  const aProps = clip.audioProps ?? DEFAULT_AUDIO_PROPS;
  const tProps = clip.textProps ?? DEFAULT_TEXT_PROPS;
  const fxProps = clip.fxProps ?? DEFAULT_FX_PROPS;

  return (
    <div className="flex flex-col h-full min-h-0 gap-3">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <SliderHorizontalIcon className="h-4 w-4 text-[#9E2E8F] dark:text-[#F7C6EE] shrink-0" strokeWidth={1.8} />
          <h3 className="font-display text-[13px] font-semibold text-[#141416] dark:text-[#F5F5F7] truncate">
            Properties
          </h3>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {locked && <Badge tone="yellow">Locked</Badge>}
          <Badge tone="pink">{clip.kind}</Badge>
        </div>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 overflow-y-auto scroll-adaptive pr-1 space-y-3">
        {/* Common Clip Identity & Timing */}
        <div className="sq-card bg-[#FAF9F7] dark:bg-[#111115] p-3 space-y-2.5">
          <Input
            label="Clip Title"
            controlSize="sm"
            disabled={locked}
            value={clip.title}
            onChange={(e) =>
              onUpdateClip(clip.id, (c) => ({ ...c, title: e.target.value }), 'Rename clip')
            }
          />
          <div className="grid grid-cols-2 gap-2">
            <CompactStepper
              label="Start"
              value={Number(clip.start.toFixed(1))}
              min={0}
              max={Number(Math.max(0, TIMELINE_MAX_LENGTH - clip.duration).toFixed(1))}
              step={0.2}
              suffix="s"
              disabled={locked}
              onChange={(val) =>
                onUpdateClip(clip.id, (c) => ({ ...c, start: roundTime(val) }), 'Adjust clip start')
              }
            />
            <CompactStepper
              label="Duration"
              value={Number(clip.duration.toFixed(1))}
              min={TIMELINE_MIN_DURATION}
              max={Number(Math.max(TIMELINE_MIN_DURATION, TIMELINE_MAX_LENGTH - clip.start).toFixed(1))}
              step={0.2}
              suffix="s"
              disabled={locked}
              onChange={(val) =>
                onUpdateClip(
                  clip.id,
                  (c) => ({ ...c, duration: Math.max(TIMELINE_MIN_DURATION, roundTime(val)) }),
                  'Adjust clip duration',
                )
              }
            />
          </div>

          {compatibleTracks.length > 1 && (
            <Select
              label="Track Lane"
              value={clip.trackId}
              disabled={locked}
              options={compatibleTracks.map((t) => ({ value: t.id, label: t.name }))}
              onChange={(nextTrackId) =>
                onUpdateClip(clip.id, (c) => ({ ...c, trackId: nextTrackId }), 'Move clip track')
              }
            />
          )}
        </div>

        {/* VIDEO & OVERLAY PROPERTIES */}
        {(clip.kind === 'video' || clip.kind === 'overlay') && (
          <div className="sq-card bg-[#FAF9F7] dark:bg-[#111115] p-3 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                Transform &amp; Compositing
              </span>
              <button
                type="button"
                disabled={locked}
                onClick={() =>
                  onUpdateClip(
                    clip.id,
                    (c) => ({ ...c, videoProps: { ...DEFAULT_VIDEO_PROPS } }),
                    'Reset video transform',
                  )
                }
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#60605E] dark:text-[#9898A3] hover:text-[#141416] dark:hover:text-[#F5F5F7] cursor-pointer disabled:opacity-40"
              >
                <RestartIcon className="h-3 w-3" />
                Reset
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <CompactStepper
                label="Pos X"
                value={vProps.posX}
                min={-50}
                max={50}
                step={2}
                suffix="%"
                disabled={locked}
                onChange={(posX) => patchVideo({ posX }, 'Adjust Position X')}
              />
              <CompactStepper
                label="Pos Y"
                value={vProps.posY}
                min={-50}
                max={50}
                step={2}
                suffix="%"
                disabled={locked}
                onChange={(posY) => patchVideo({ posY }, 'Adjust Position Y')}
              />
            </div>

            <Slider
              label="Scale"
              value={vProps.scale}
              min={50}
              max={200}
              unit="%"
              disabled={locked}
              onChange={(scale) => patchVideo({ scale }, 'Adjust Scale')}
            />
            <Slider
              label="Rotation"
              value={vProps.rotation}
              min={-180}
              max={180}
              unit="°"
              disabled={locked}
              onChange={(rotation) => patchVideo({ rotation }, 'Adjust Rotation')}
            />
            <Slider
              label="Opacity"
              value={vProps.opacity}
              min={0}
              max={100}
              unit="%"
              disabled={locked}
              onChange={(opacity) => patchVideo({ opacity }, 'Adjust Opacity')}
            />

            <div className="pt-1 border-t border-black/[0.06] dark:border-white/[0.06] space-y-2.5">
              <span className="text-[11px] font-semibold text-[#60605E] dark:text-[#9898A3]">
                Crop Edges (%)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <CompactStepper
                  label="Top"
                  value={vProps.cropTop}
                  min={0}
                  max={40}
                  step={2}
                  suffix="%"
                  disabled={locked}
                  onChange={(cropTop) => patchVideo({ cropTop }, 'Crop Top')}
                />
                <CompactStepper
                  label="Bottom"
                  value={vProps.cropBottom}
                  min={0}
                  max={40}
                  step={2}
                  suffix="%"
                  disabled={locked}
                  onChange={(cropBottom) => patchVideo({ cropBottom }, 'Crop Bottom')}
                />
                <CompactStepper
                  label="Left"
                  value={vProps.cropLeft}
                  min={0}
                  max={40}
                  step={2}
                  suffix="%"
                  disabled={locked}
                  onChange={(cropLeft) => patchVideo({ cropLeft }, 'Crop Left')}
                />
                <CompactStepper
                  label="Right"
                  value={vProps.cropRight}
                  min={0}
                  max={40}
                  step={2}
                  suffix="%"
                  disabled={locked}
                  onChange={(cropRight) => patchVideo({ cropRight }, 'Crop Right')}
                />
              </div>
            </div>

            <div className="pt-1 border-t border-black/[0.06] dark:border-white/[0.06] space-y-2.5">
              <Select
                label="Playback Speed"
                value={`${vProps.speed}`}
                disabled={locked}
                options={[
                  { value: '0.5', label: '0.5x Slow Motion' },
                  { value: '0.75', label: '0.75x Cinematic' },
                  { value: '1', label: '1.0x Normal' },
                  { value: '1.5', label: '1.5x Energetic' },
                  { value: '2', label: '2.0x Timelapse' },
                ]}
                onChange={(val) => patchVideo({ speed: Number(val) }, 'Adjust Video Speed')}
              />
              <Slider
                label="Clip Volume"
                value={vProps.volume}
                min={0}
                max={150}
                unit="%"
                disabled={locked}
                onChange={(volume) => patchVideo({ volume }, 'Adjust Clip Volume')}
              />
              <div className="grid grid-cols-2 gap-2">
                <CompactStepper
                  label="Fade In"
                  value={vProps.fadeIn}
                  min={0}
                  max={3}
                  step={0.1}
                  suffix="s"
                  disabled={locked}
                  onChange={(fadeIn) => patchVideo({ fadeIn: roundTime(fadeIn) }, 'Adjust Fade In')}
                />
                <CompactStepper
                  label="Fade Out"
                  value={vProps.fadeOut}
                  min={0}
                  max={3}
                  step={0.1}
                  suffix="s"
                  disabled={locked}
                  onChange={(fadeOut) => patchVideo({ fadeOut: roundTime(fadeOut) }, 'Adjust Fade Out')}
                />
              </div>
            </div>
          </div>
        )}

        {/* AUDIO PROPERTIES */}
        {clip.kind === 'audio' && (
          <div className="sq-card bg-[#FAF9F7] dark:bg-[#111115] p-3 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                Audio Mix &amp; Envelope
              </span>
              <button
                type="button"
                disabled={locked}
                onClick={() =>
                  onUpdateClip(
                    clip.id,
                    (c) => ({ ...c, audioProps: { ...DEFAULT_AUDIO_PROPS } }),
                    'Reset audio properties',
                  )
                }
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#60605E] dark:text-[#9898A3] hover:text-[#141416] dark:hover:text-[#F5F5F7] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <RestartIcon className="h-3 w-3" />
                Reset
              </button>
            </div>

            {/* Waveform Envelope Preview */}
            {clip.waveform && (
              <div className="sq-in-card-sm bg-[#EBF7EE] dark:bg-[#192820] p-2.5 space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-[#175B33] dark:text-[#BDE7C8]">
                  <span>Fade In {aProps.fadeIn.toFixed(1)}s</span>
                  <span>Fade Out {aProps.fadeOut.toFixed(1)}s</span>
                </div>
                <div className="h-12 flex items-end gap-[2px]">
                  {clip.waveform.map((w, idx) => {
                    const gainScale = Math.min(1.2, Math.max(0.15, aProps.volume / 100));
                    return (
                      <span
                        key={idx}
                        style={{ height: `${Math.min(100, Math.round(w * gainScale * 90))}%` }}
                        className="flex-1 rounded-t-full bg-[#2B8A57] dark:bg-[#BDE7C8]"
                      />
                    );
                  })}
                </div>
              </div>
            )}

            <Slider
              label="Volume"
              value={aProps.volume}
              min={0}
              max={150}
              unit="%"
              disabled={locked}
              onChange={(volume) => patchAudio({ volume }, 'Adjust Audio Volume')}
            />
            <div className="grid grid-cols-2 gap-2">
              <CompactStepper
                label="Fade In"
                value={aProps.fadeIn}
                min={0}
                max={4}
                step={0.2}
                suffix="s"
                disabled={locked}
                onChange={(fadeIn) => patchAudio({ fadeIn: roundTime(fadeIn) }, 'Adjust Audio Fade In')}
              />
              <CompactStepper
                label="Fade Out"
                value={aProps.fadeOut}
                min={0}
                max={4}
                step={0.2}
                suffix="s"
                disabled={locked}
                onChange={(fadeOut) => patchAudio({ fadeOut: roundTime(fadeOut) }, 'Adjust Audio Fade Out')}
              />
            </div>
            <Slider
              label="Stereo Balance (L / R)"
              value={aProps.balance}
              min={-100}
              max={100}
              disabled={locked}
              onChange={(balance) => patchAudio({ balance }, 'Adjust Stereo Balance')}
            />
            <Select
              label="Audio Speed"
              value={`${aProps.speed}`}
              disabled={locked}
              options={[
                { value: '0.75', label: '0.75x Slow' },
                { value: '1', label: '1.0x Original' },
                { value: '1.25', label: '1.25x Upbeat' },
                { value: '1.5', label: '1.5x Fast' },
              ]}
              onChange={(val) => patchAudio({ speed: Number(val) }, 'Adjust Audio Speed')}
            />
          </div>
        )}

        {/* TEXT PROPERTIES */}
        {clip.kind === 'text' && (
          <div className="sq-card bg-[#FAF9F7] dark:bg-[#111115] p-3 space-y-3">
            <Textarea
              label="Text Content"
              rows={2}
              disabled={locked}
              value={tProps.content}
              onChange={(e) => patchText({ content: e.target.value }, 'Edit text content')}
            />
            <Select<TextClipProperties['font']>
              label="Font Family"
              value={tProps.font}
              disabled={locked}
              options={[
                { value: 'Outfit', label: 'Outfit Display' },
                { value: 'Plus Jakarta Sans', label: 'Jakarta Sans' },
                { value: 'Georgia', label: 'Editorial Serif' },
                { value: 'JetBrains Mono', label: 'Timecode Mono' },
              ]}
              onChange={(font) => patchText({ font }, 'Change text font')}
            />
            <Slider
              label="Font Size"
              value={tProps.fontSize}
              min={14}
              max={64}
              unit="px"
              disabled={locked}
              onChange={(fontSize) => patchText({ fontSize }, 'Resize text')}
            />
            <ColorPicker
              label="Text Color"
              value={tProps.color}
              presets={[
                { name: 'Pure White', hex: '#FFFFFF' },
                { name: 'Pastel Yellow', hex: '#EDF485' },
                { name: 'Pastel Pink', hex: '#F7C6EE' },
                { name: 'Pastel Blue', hex: '#B0E0F7' },
                { name: 'Studio Ink', hex: '#141416' },
              ]}
              onChange={(color) => patchText({ color }, 'Change text color')}
            />

            <div className="space-y-1.5">
              <span className="text-[12px] font-medium text-[#141416] dark:text-[#E8E8EE]">Alignment</span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'left', label: 'Left', icon: TextAlignLeftIcon },
                    { id: 'center', label: 'Center', icon: TextAlignCenterIcon },
                    { id: 'right', label: 'Right', icon: TextAlignRightIcon },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = tProps.align === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={locked}
                      onClick={() => patchText({ align: item.id }, 'Change text align')}
                      className={`inline-flex items-center justify-center gap-1 sq-btn-sm py-1.5 text-[11.5px] font-semibold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        active
                          ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                          : 'bg-white dark:bg-[#1B1B22] text-[#60605E] dark:text-[#9898A3]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <CompactStepper
                label="Pos X"
                value={tProps.posX}
                min={-45}
                max={45}
                step={2}
                suffix="%"
                disabled={locked}
                onChange={(posX) => patchText({ posX }, 'Adjust Text X')}
              />
              <CompactStepper
                label="Pos Y"
                value={tProps.posY}
                min={-45}
                max={45}
                step={2}
                suffix="%"
                disabled={locked}
                onChange={(posY) => patchText({ posY }, 'Adjust Text Y')}
              />
            </div>

            <Slider
              label="Opacity"
              value={tProps.opacity}
              min={10}
              max={100}
              unit="%"
              disabled={locked}
              onChange={(opacity) => patchText({ opacity }, 'Adjust Text Opacity')}
            />

            <Select<TextClipProperties['animation']>
              label="Motion Animation"
              value={tProps.animation}
              disabled={locked}
              options={[
                { value: 'none', label: 'None (Static)' },
                { value: 'fade', label: 'Soft Fade' },
                { value: 'slide-up', label: 'Slide Up' },
                { value: 'pop', label: 'Spring Pop' },
                { value: 'typewriter', label: 'Typewriter Reveal' },
              ]}
              onChange={(animation) => patchText({ animation }, 'Change Text Animation')}
            />
          </div>
        )}

        {/* TRANSITION / EFFECT / FILTER / STICKER PROPERTIES */}
        {(clip.kind === 'effect' ||
          clip.kind === 'transition' ||
          clip.kind === 'filter' ||
          clip.kind === 'sticker') && (
          <div className="sq-card bg-[#FAF9F7] dark:bg-[#111115] p-3 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-semibold text-[#141416] dark:text-[#F5F5F7]">
                {clip.kind.charAt(0).toUpperCase() + clip.kind.slice(1)} Settings
              </span>
              <button
                type="button"
                disabled={locked}
                onClick={() => patchFx({ intensity: 75 }, 'Reset FX intensity')}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#60605E] dark:text-[#9898A3] hover:text-[#141416] dark:hover:text-[#F5F5F7] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <RestartIcon className="h-3 w-3" />
                Reset
              </button>
            </div>

            {clip.kind === 'sticker' && (
              <Input
                label="Sticker Label"
                controlSize="sm"
                disabled={locked}
                value={fxProps.badgeText ?? clip.title}
                onChange={(e) => patchFx({ badgeText: e.target.value }, 'Update sticker label')}
              />
            )}

            <Select
              label="Preset Curve"
              value={fxProps.preset}
              disabled={locked}
              options={
                clip.kind === 'filter'
                  ? [
                      { value: 'Portra Warm', label: 'Kodak Portra Warm' },
                      { value: 'Alpine Crisp', label: 'Alpine Morning Crisp' },
                      { value: 'Mono 35mm', label: 'Monochrome 35mm' },
                    ]
                  : clip.kind === 'transition'
                    ? [
                        { value: 'Cross Dissolve', label: 'Cross Dissolve' },
                        { value: 'Film Flash', label: 'Film Flash Burn' },
                        { value: 'Whip Pan', label: 'Anamorphic Whip' },
                      ]
                    : [
                        { value: fxProps.preset, label: fxProps.preset },
                        { value: '16mm Grain', label: '16mm Film Grain' },
                        { value: 'Warm Halation', label: 'Warm Halation Bloom' },
                        { value: 'Soft Vignette', label: 'Cinema Vignette' },
                      ]
              }
              onChange={(preset) => patchFx({ preset }, 'Change FX preset')}
            />

            <Slider
              label="Intensity"
              value={fxProps.intensity}
              min={0}
              max={100}
              unit="%"
              disabled={locked}
              onChange={(intensity) => patchFx({ intensity }, 'Adjust FX intensity')}
            />
          </div>
        )}
      </div>

      {/* Footer Quick Clip Actions */}
      <div className="pt-2 surface-divider-t flex items-center gap-2 shrink-0">
        <Button
          size="sm"
          variant="soft"
          className="flex-1"
          disabled={locked}
          leftIcon={<CopyIcon className="h-3.5 w-3.5" />}
          onClick={onDuplicateSelected}
        >
          Duplicate
        </Button>
        <Button
          size="sm"
          variant="danger"
          className="flex-1"
          disabled={locked}
          leftIcon={<TrashBinMinimalistic2Icon className="h-3.5 w-3.5" />}
          onClick={onDeleteSelected}
        >
          Delete
        </Button>
      </div>
    </div>
  );
}
