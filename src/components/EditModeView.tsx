import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PauseIcon, PlayIcon } from '@solar-icons/react/bold';
import { CloseIcon, ScissorsIcon } from '@solar-icons/react/linear';
import {
  ALL_PASTEL_ROW,
  AssistantMessage,
  INITIAL_ASSISTANT_MESSAGES,
  INITIAL_CLIPS,
  SCRIPT_LINES,
  TimelineClip,
  TOTAL_DURATION,
  WAVEFORM_BARS,
  formatTime,
} from '../data/studioData';
import { CreatorPortrait } from './CreatorPortrait';
import { PromptComposer } from './PromptComposer';

interface EditModeViewProps {
  onToast: (msg: string) => void;
  activeStyle: string;
}

export function EditModeView({ onToast, activeStyle }: EditModeViewProps) {
  const [activeLineId, setActiveLineId] = useState<string>('s1');
  const [playhead, setPlayhead] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [clips, setClips] = useState<TimelineClip[]>(INITIAL_CLIPS);
  const [punchInEnabled, setPunchInEnabled] = useState<boolean>(true);
  const [forceZoomPreview, setForceZoomPreview] = useState<boolean>(false);
  const [bigCaptions, setBigCaptions] = useState<boolean>(false);
  const [highlightColor, setHighlightColor] = useState<string>('#EDF485');
  const [messages, setMessages] = useState<AssistantMessage[]>(INITIAL_ASSISTANT_MESSAGES);
  const [selectedClipId, setSelectedClipId] = useState<string>('c1');
  const [mobilePanel, setMobilePanel] = useState<'script' | 'assistant'>('script');
  const [timelineZoom, setTimelineZoom] = useState<number>(1);
  const [fullscreenPreview, setFullscreenPreview] = useState<boolean>(false);

  const assistantFeedRef = useRef<HTMLDivElement | null>(null);
  const hasMountedRef = useRef<boolean>(false);
  const trackContainerRef = useRef<HTMLDivElement | null>(null);
  const playheadRef = useRef<number>(0);

  useEffect(() => {
    playheadRef.current = playhead;
  }, [playhead]);

  useEffect(() => {
    if (!isPlaying) return;
    let last = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      const next = playheadRef.current + dt;
      if (next >= TOTAL_DURATION) {
        playheadRef.current = 0;
        setPlayhead(0);
        setIsPlaying(false);
        return;
      }
      playheadRef.current = next;
      setPlayhead(next);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  useEffect(() => {
    let matched = SCRIPT_LINES[0];
    for (const line of SCRIPT_LINES) {
      if (playhead >= line.time) matched = line;
    }
    if (matched.id !== activeLineId) setActiveLineId(matched.id);
  }, [playhead, activeLineId]);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      if (assistantFeedRef.current) assistantFeedRef.current.scrollTop = 0;
      return;
    }
    if (assistantFeedRef.current) {
      assistantFeedRef.current.scrollTop = assistantFeedRef.current.scrollHeight;
    }
  }, [messages.length]);

  const activeLine = useMemo(
    () => SCRIPT_LINES.find((l) => l.id === activeLineId) ?? SCRIPT_LINES[0],
    [activeLineId],
  );

  const isPunchZoomActive = forceZoomPreview || (punchInEnabled && playhead < 3.0);

  const handleScriptClick = (lineId: string, time: number) => {
    setActiveLineId(lineId);
    setPlayhead(time);
    setForceZoomPreview(false);
  };

  const handleSeeAction = (msg: AssistantMessage) => {
    if (msg.actionType === 'punch-in') {
      setPlayhead(0);
      setActiveLineId('s1');
      setPunchInEnabled(true);
      setForceZoomPreview(true);
      setIsPlaying(true);
      window.setTimeout(() => setForceZoomPreview(false), 1800);
      onToast('Previewing punch-in on the hook');
    } else if (msg.actionType === 'captions-lg') {
      setBigCaptions(true);
      onToast('Enlarged live caption overlay');
    } else if (msg.actionType === 'color-grade') {
      setHighlightColor('#F7C6EE');
      onToast('Previewing highlight color shift');
    } else {
      setIsPlaying(true);
      onToast('Playing updated timeline section');
    }
  };

  const handleUndoAction = (id: string) => {
    const target = messages.find((m) => m.id === id);
    if (!target) return;

    const nextUndone = !target.undone;
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, undone: nextUndone } : m)));

    if (target.actionType === 'punch-in') {
      setPunchInEnabled(!nextUndone ? false : true);
      onToast(nextUndone ? 'Reverted punch-in zoom' : 'Restored punch-in zoom');
    } else if (target.actionType === 'captions-lg') {
      setBigCaptions(!nextUndone ? false : true);
      onToast(nextUndone ? 'Restored caption size' : 'Re-applied larger captions');
    } else if (target.actionType === 'color-grade') {
      setHighlightColor(!nextUndone ? '#EDF485' : '#F7C6EE');
      onToast(nextUndone ? 'Restored yellow highlight' : 'Re-applied pastel pink highlight');
    } else {
      onToast(nextUndone ? 'Action undone' : 'Action re-applied');
    }
  };

  const handlePromptSubmit = (prompt: string) => {
    const lower = prompt.toLowerCase();
    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: prompt,
      timestamp: 'Just now',
    };

    let title = 'Applied your adjustment';
    let summary = 'Updated the active take while keeping your original audio sync and cut length intact.';
    let actionType: AssistantMessage['actionType'] = 'custom';

    if (lower.includes('caption') || lower.includes('bigger') || lower.includes('font') || lower.includes('text')) {
      setBigCaptions(true);
      title = 'Made captions bigger';
      summary = 'Scaled hook and bottom captions up by 18% for clearer mobile readability.';
      actionType = 'captions-lg';
    } else if (lower.includes('punch') || lower.includes('zoom') || lower.includes('hook') || lower.includes('face')) {
      setPunchInEnabled(true);
      setPlayhead(0);
      setForceZoomPreview(true);
      window.setTimeout(() => setForceZoomPreview(false), 1600);
      title = 'Tightened the hook punch-in';
      summary = 'Zoomed to 115% on your face for the opening 3 seconds to grab attention faster.';
      actionType = 'punch-in';
    } else if (lower.includes('pink') || lower.includes('mint') || lower.includes('color') || lower.includes('highlight')) {
      const nextColor = lower.includes('mint') ? '#BDE7C8' : lower.includes('blue') ? '#B0E0F7' : '#F7C6EE';
      setHighlightColor(nextColor);
      title = 'Updated caption highlight color';
      summary = 'Swapped the emphasized keyword accent to match your selected pastel token.';
      actionType = 'color-grade';
    }

    const aiMsg: AssistantMessage = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      title,
      summary,
      hasActions: true,
      actionType,
      undone: false,
    };

    setMessages((prev) => [...prev, userMsg, aiMsg]);
  };

  const handleSplitAtPlayhead = () => {
    const splitPoint = Number(playhead.toFixed(2));
    const target = clips.find(
      (c) => c.track === 'captions' && splitPoint > c.start + 0.4 && splitPoint < c.end - 0.4,
    );

    if (!target) {
      onToast('Move the playhead inside a caption clip to split');
      return;
    }

    const leftClip: TimelineClip = { ...target, end: splitPoint - 0.08 };
    const rightClip: TimelineClip = {
      ...target,
      id: `${target.id}-b-${Date.now()}`,
      label: `${target.label} pt.2`,
      start: splitPoint + 0.08,
    };

    setClips((prev) => prev.flatMap((c) => (c.id === target.id ? [leftClip, rightClip] : [c])));
    setSelectedClipId(rightClip.id);
    onToast(`Split "${target.label}" at ${formatTime(splitPoint)}`);
  };

  const updatePlayheadFromClientX = (clientX: number) => {
    if (!trackContainerRef.current) return;
    const rect = trackContainerRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    setPlayhead(ratio * TOTAL_DURATION);
  };

  const handleTimelineScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    updatePlayheadFromClientX(e.clientX);
  };

  const handleTimelinePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    updatePlayheadFromClientX(e.clientX);
  };

  const handleTimelinePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons !== 1 && e.pointerType === 'mouse') return;
    if (e.pointerType === 'mouse' && e.buttons === 0) return;
    updatePlayheadFromClientX(e.clientX);
  };

  const handleNudgeClip = (delta: number) => {
    setClips((prev) =>
      prev.map((c) => {
        if (c.id !== selectedClipId) return c;
        const nextEnd = Math.max(c.start + 0.6, Math.min(TOTAL_DURATION, c.end + delta));
        return { ...c, end: Number(nextEnd.toFixed(2)) };
      }),
    );
  };

  const captionClips = clips.filter((c) => c.track === 'captions');
  const screenClips = clips.filter((c) => c.track === 'screens');
  const cardClips = clips.filter((c) => c.track === 'cards');
  const youClip = clips.find((c) => c.track === 'you');

  const playheadPercent = (playhead / TOTAL_DURATION) * 100;
  const visibleTicks = [0, 5, 10, 15, 20, 25, 30, 35];

  return (
    <div className="flex flex-1 flex-col min-h-0 gap-2.5 sm:gap-3 lg:overflow-hidden">
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[minmax(250px,26%)_1fr_320px] xl:grid-cols-[minmax(270px,25%)_1fr_340px] gap-2.5 sm:gap-3 lg:overflow-hidden">
        {/* Script Panel (hidden on mobile unless Script tab active; always shown on lg+) */}
        <section
          className={`order-3 lg:order-1 sq-block surface-block flex-col min-h-[240px] max-h-[340px] lg:max-h-none lg:min-h-0 overflow-hidden ${
            mobilePanel === 'script' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="px-5 pt-4 pb-3 shrink-0 flex items-center justify-between">
            <h2 className="font-display text-[15px] font-semibold tracking-[-0.01em] text-[#161618] dark:text-[#F5F5F7]">
              Script
            </h2>
            <span className="text-[11px] text-[#62605C] dark:text-[#9898A3] font-tabular">
              {SCRIPT_LINES.length} lines
            </span>
          </div>

          <div className="flex-1 overflow-y-auto scroll-adaptive px-3 pb-4 space-y-1.5">
            {SCRIPT_LINES.map((line, idx) => {
              const isActive = line.id === activeLineId;
              const nextLineTime = SCRIPT_LINES[idx + 1]?.time ?? TOTAL_DURATION;
              const lineDuration = Math.max(0.1, nextLineTime - line.time);
              const lineProgress = isActive
                ? Math.max(0, Math.min(1, (playhead - line.time) / lineDuration))
                : 0;
              const progressPct = lineProgress * 100;
              const showProgressWash = isActive && isPlaying && progressPct > 0.15;
              const washLead = Math.min(100, progressPct + 2.5);
              const washCrest = Math.max(0, progressPct - 6);
              const washOpacity = Math.min(1, progressPct / 4);

              return (
                <button
                  key={line.id}
                  type="button"
                  onClick={() => handleScriptClick(line.id, line.time)}
                  className={`relative overflow-hidden w-full text-left flex items-start gap-3 sq-in-block-md px-3 py-2.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#161618]/25 ${
                    isActive
                      ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#141416]'
                      : 'text-[#3D3D3B] dark:text-[#C8C8D4] hover:bg-[#F3F3F1] dark:hover:bg-[#1E1E25] hover:text-[#141416] dark:hover:text-[#F5F5F7] transition-colors duration-150 active:scale-[0.99]'
                  }`}
                >
                  {showProgressWash && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-0"
                      style={{
                        opacity: washOpacity,
                        backgroundImage: `linear-gradient(90deg, rgba(255, 248, 253, 0.20) 0%, rgba(255, 250, 254, 0.36) ${washCrest.toFixed(2)}%, rgba(255, 252, 255, 0.44) ${progressPct.toFixed(2)}%, rgba(255, 252, 255, 0) ${washLead.toFixed(2)}%)`,
                      }}
                    />
                  )}
                  <span
                    className={`relative z-10 font-tabular text-[11px] pt-0.5 shrink-0 w-8 bg-transparent border-0 outline-none shadow-none ${
                      isActive ? 'text-[#160C15]/75 font-semibold' : 'text-[#6E6B65] dark:text-[#9898A3]'
                    }`}
                  >
                    {line.label}
                  </span>
                  <span
                    className={`relative z-10 text-[12.5px] leading-[1.42] ${
                      isActive ? 'font-semibold text-[#160C15]' : 'font-normal'
                    }`}
                  >
                    {line.text}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Center Preview Stage (Leads first on mobile & tablet) */}
        <section className="order-1 lg:order-2 sq-block surface-stage flex flex-col items-center justify-center p-3 sm:p-6 min-h-[340px] sm:min-h-[420px] lg:min-h-0 relative overflow-hidden">
          <div className="relative h-full max-h-[360px] sm:max-h-[470px] aspect-[9/16] sq-in-block-lg surface-media overflow-hidden bg-[#1A1A1E] ring-1 ring-black/[0.06] dark:ring-0 shadow-none dark:shadow-[0_16px_38px_rgba(0,0,0,0.42)] select-none">
            <div
              className="w-full h-full origin-center transition-transform duration-200 ease-out"
              style={{ transform: isPunchZoomActive ? 'scale(1.14)' : 'scale(1)' }}
            >
              <CreatorPortrait
                variant={activeLine.portraitVariant}
                zoom={false}
                bgTone="studio"
                idPrefix="edit-preview"
              />
            </div>

            <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/55 via-black/20 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />

            <div className="pointer-events-none absolute inset-x-3 top-6 text-center">
              <div className="font-display text-[13px] font-medium tracking-[-0.01em] text-white/90">
                {activeLine.hookTop}
              </div>
              <div
                className={`font-display font-bold tracking-[-0.03em] text-white leading-[1.02] drop-shadow-md transition-[font-size] duration-150 ${
                  bigCaptions ? 'text-[38px]' : 'text-[32px]'
                }`}
              >
                {activeLine.hookMain}
              </div>
            </div>

            <div className="pointer-events-none absolute inset-x-3 bottom-7 text-center">
              <div
                className={`font-display font-semibold tracking-[-0.02em] text-white leading-[1.06] drop-shadow-md transition-[font-size] duration-150 ${
                  bigCaptions ? 'text-[22px]' : 'text-[18px]'
                }`}
              >
                {activeLine.captionLine}
              </div>
              <div
                className={`font-display font-bold italic tracking-[-0.02em] leading-[1.04] drop-shadow-md transition-colors duration-150 ${
                  bigCaptions ? 'text-[34px]' : 'text-[28px]'
                }`}
                style={{ color: highlightColor }}
              >
                {activeLine.captionHighlight}
              </div>
            </div>

            {/* Subtle Mobile Fullscreen Preview Button (no hover required) */}
            <button
              type="button"
              onClick={() => setFullscreenPreview(true)}
              aria-label="Open fullscreen preview"
              className="lg:hidden absolute top-2.5 right-2.5 z-20 sq-chip bg-black/60 backdrop-blur-sm px-2.5 py-1.5 text-[10.5px] font-semibold text-white min-h-[32px] cursor-pointer active:scale-95 transition-transform"
            >
              Expand
            </button>
          </div>
        </section>

        {/* Mobile Contextual Tool Switcher (CapCut Mobile-inspired below preview) */}
        <div
          role="tablist"
          aria-label="Editor panels"
          className="order-2 flex lg:hidden items-center h-[44px] gap-1 sq-track surface-track bg-[#ECECE8] dark:bg-[#141418] p-[3px] shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobilePanel === 'script'}
            onClick={() => setMobilePanel('script')}
            className={`h-full flex-1 sq-tab text-[12.5px] font-semibold cursor-pointer ${
              mobilePanel === 'script'
                ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] btn-tactile-pink'
                : 'text-[#5A5A57] dark:text-[#D8D8E0]'
            }`}
          >
            Script
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobilePanel === 'assistant'}
            onClick={() => setMobilePanel('assistant')}
            className={`h-full flex-1 sq-tab text-[12.5px] font-semibold cursor-pointer ${
              mobilePanel === 'assistant'
                ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15] btn-tactile-pink'
                : 'text-[#5A5A57] dark:text-[#D8D8E0]'
            }`}
          >
            Assistant
          </button>
        </div>

        {/* Assistant Inspector Panel (Cohesive Dark in Dark Mode, Crisp White in Light Mode) */}
        <section
          className={`order-3 lg:order-3 flex-col min-h-[320px] max-h-[420px] lg:max-h-none lg:min-h-0 ${
            mobilePanel === 'assistant' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="flex-1 min-h-0 sq-inspector surface-inspector text-[#161618] dark:text-[#F5F5F7] px-4.5 pt-4 pb-4 flex flex-col overflow-hidden">
            <div className="pb-2.5 shrink-0 flex items-center justify-between">
              <h2 className="font-display text-[17px] font-semibold tracking-[-0.02em]">
                Assistant
              </h2>
              <span className="text-[11px] font-medium text-[#62605C] dark:text-[#9898A3]">
                {activeStyle}
              </span>
            </div>

            <div
              ref={assistantFeedRef}
              className="flex-1 min-h-0 overflow-y-auto scroll-adaptive space-y-3.5 pr-1 pt-0.5 pb-3"
            >
              <div className="space-y-1.5">
                <div className="font-display text-[13.5px] font-semibold leading-[1.35]">
                  Your first edit is ready
                </div>
                <p className="text-[12.5px] leading-[1.45] text-[#62605C] dark:text-[#9898A3]">
                  It follows your FlyteSocial reel. Every frame of your take is still there.
                </p>
                <div className="pt-1.5 flex items-center gap-1.5" aria-label="Style palette">
                  {ALL_PASTEL_ROW.map((hex, i) => (
                    <button
                      key={`${hex}-${i}`}
                      type="button"
                      onClick={() => {
                        setHighlightColor(hex);
                        onToast(`Caption highlight set to ${hex}`);
                      }}
                      title={`Use ${hex} highlight`}
                      className="h-4.5 flex-1 sq-mini ring-1 ring-black/[0.06] dark:ring-white/10 hover:scale-y-115 active:scale-95 transition-transform duration-150 cursor-pointer"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              {messages.map((msg) => {
                if (msg.role === 'user') {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[88%] sq-bubble bg-[#F9B4ED] dark:bg-[#F7C6EE] px-3.5 py-2 text-[12.5px] font-medium text-[#141416] leading-[1.35]">
                        {msg.text}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={msg.id}
                    className={`sq-in-inspector surface-card bg-[#F4F4F2] dark:bg-[#111115] p-3.5 space-y-2 transition-opacity ${
                      msg.undone ? 'opacity-55' : ''
                    }`}
                  >
                    <div className="font-display text-[13.5px] font-semibold">
                      {msg.undone ? `${msg.title} (undone)` : msg.title}
                    </div>
                    <p className="text-[12px] leading-[1.45] text-[#60605E] dark:text-[#9898A3]">
                      {msg.summary}
                    </p>
                    {msg.hasActions && (
                      <div className="pt-1 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSeeAction(msg)}
                          className="btn-tactile-dark inline-flex items-center gap-1.5 sq-btn-sm bg-[#141416] dark:bg-[#F5F5F7] hover:opacity-92 px-3.5 py-1.5 text-[12px] font-semibold text-white dark:text-[#121214] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <PlayIcon className="h-3 w-3" />
                          <span>See it</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUndoAction(msg.id)}
                          className="btn-tactile-soft inline-flex items-center sq-btn-sm surface-track bg-white dark:bg-[#1F1F26] ring-1 ring-black/[0.06] dark:ring-0 hover:bg-[#EAEAE6] dark:hover:bg-[#292933] px-3.5 py-1.5 text-[12px] font-medium text-[#141416] dark:text-[#F5F5F7] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>{msg.undone ? 'Redo' : 'Undo'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-2 shrink-0">
              <PromptComposer
                placeholder='Like "make the captions bigger"'
                onSubmit={handlePromptSubmit}
                onAddInspo={() => onToast('Reference clip attached from FlyteSocial style')}
              />
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Multi-Track Timeline Dock (Touch-scrollable & zoomable on mobile) */}
      <section className="h-[238px] lg:h-[224px] shrink-0 sq-block surface-block flex flex-col select-none overflow-hidden">
        <div className="min-h-[50px] lg:h-[46px] shrink-0 px-3 sm:px-4 py-1.5 lg:py-0 surface-divider-b flex flex-wrap items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="btn-tactile-dark inline-flex h-10 w-10 sm:h-8.5 sm:w-8.5 items-center justify-center sq-icon-btn bg-[#161618] dark:bg-[#F5F5F7] text-white dark:text-[#0E0E12] hover:opacity-92 cursor-pointer"
            >
              {isPlaying ? (
                <PauseIcon className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
              ) : (
                <PlayIcon className="h-4 w-4 sm:h-3.5 sm:w-3.5 translate-x-[0.5px]" />
              )}
            </button>

            <div className="font-tabular text-[12px] sm:text-[12.5px] font-medium text-[#161618] dark:text-[#F5F5F7] whitespace-nowrap">
              {formatTime(playhead)}
              <span className="text-[#62605C] dark:text-[#9898A3]"> / {formatTime(TOTAL_DURATION)}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Trim nudge for selected clip on touch screens */}
            <div className="flex sm:hidden items-center gap-1 sq-chip bg-[#F3F3F1] dark:bg-[#1C1C23] p-0.5">
              <button
                type="button"
                onClick={() => handleNudgeClip(-0.5)}
                aria-label="Trim selected clip shorter"
                className="h-8 px-2 sq-mini text-[11px] font-semibold text-[#161618] dark:text-[#F5F5F7] cursor-pointer"
              >
                −0.5s
              </button>
              <button
                type="button"
                onClick={() => handleNudgeClip(0.5)}
                aria-label="Extend selected clip longer"
                className="h-8 px-2 sq-mini text-[11px] font-semibold text-[#161618] dark:text-[#F5F5F7] cursor-pointer"
              >
                +0.5s
              </button>
            </div>

            {/* Timeline Zoom (helps precision on mobile/tablet) */}
            <div className="inline-flex items-center gap-0.5 sq-chip bg-[#F3F3F1] dark:bg-[#1C1C23] p-0.5">
              <button
                type="button"
                onClick={() => setTimelineZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                aria-label="Zoom out timeline"
                className="h-8 w-8 sm:h-7 sm:w-7 inline-flex items-center justify-center sq-mini text-[12px] font-bold text-[#161618] dark:text-[#F5F5F7] cursor-pointer disabled:opacity-35"
                disabled={timelineZoom <= 1}
              >
                −
              </button>
              <span className="px-1 font-tabular text-[10.5px] font-semibold text-[#62605C] dark:text-[#9898A3]">
                {timelineZoom}×
              </span>
              <button
                type="button"
                onClick={() => setTimelineZoom((z) => Math.min(2.5, Number((z + 0.5).toFixed(1))))}
                aria-label="Zoom in timeline"
                className="h-8 w-8 sm:h-7 sm:w-7 inline-flex items-center justify-center sq-mini text-[12px] font-bold text-[#161618] dark:text-[#F5F5F7] cursor-pointer disabled:opacity-35"
                disabled={timelineZoom >= 2.5}
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={handleSplitAtPlayhead}
              className="btn-tactile-soft inline-flex items-center gap-1.5 sq-btn-sm surface-track bg-[#F3F3F1] dark:bg-[#1E1E25] hover:bg-[#E6E6E2] dark:hover:bg-[#282832] min-h-[36px] sm:min-h-0 px-3 py-1.5 text-[12px] font-medium text-[#161618] dark:text-[#F5F5F7] cursor-pointer whitespace-nowrap shrink-0"
            >
              <ScissorsIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>Split</span>
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 flex overflow-hidden px-3 sm:px-4 py-2">
          <div className="w-[58px] sm:w-[86px] shrink-0 flex flex-col justify-between pt-5 pb-1 text-[10px] sm:text-[11px] font-medium text-[#62605C] dark:text-[#9898A3]">
            <span className="h-[28px] sm:h-[26px] flex items-center">Captions</span>
            <span className="h-[24px] flex items-center">Screens</span>
            <span className="h-[20px] flex items-center">Cards</span>
            <span className="h-[34px] flex items-center">You</span>
            <span className="h-[24px] flex items-center">Sound</span>
          </div>

          <div className="flex-1 min-w-0 overflow-x-auto scroll-adaptive touch-pan-x">
            <div
              ref={trackContainerRef}
              onClick={handleTimelineScrub}
              onPointerDown={handleTimelinePointerDown}
              onPointerMove={handleTimelinePointerMove}
              style={{
                width: timelineZoom > 1 ? `${timelineZoom * 100}%` : '100%',
                minWidth: timelineZoom > 1 ? `${timelineZoom * 520}px` : '440px',
              }}
              className="relative h-full flex flex-col justify-between cursor-pointer touch-none"
            >
              <div className="h-4 relative text-[10px] font-tabular text-[#6E6B65] dark:text-[#9898A3]">
                {visibleTicks.map((sec) => (
                <span
                  key={sec}
                  className="absolute top-0 border-l border-[#DFDCD4] dark:border-[#26262E] pl-1 leading-none"
                  style={{ left: `${(sec / TOTAL_DURATION) * 100}%` }}
                >
                  {formatTime(sec)}
                </span>
              ))}
            </div>

            <div className="relative h-[26px]">
              {captionClips.map((clip) => {
                const left = (clip.start / TOTAL_DURATION) * 100;
                const width = ((clip.end - clip.start) / TOTAL_DURATION) * 100;
                const isSelected = selectedClipId === clip.id;
                return (
                  <button
                    key={clip.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedClipId(clip.id);
                      setPlayhead(clip.start);
                    }}
                    className={`absolute top-0.5 bottom-0.5 sq-clip px-1.5 text-[10.5px] font-semibold truncate text-left hover:brightness-[0.96] active:scale-[0.98] transition-[filter,transform] duration-100 cursor-pointer border border-black/[0.06] dark:border-transparent ${
                      isSelected
                        ? 'z-10 ring-[1.5px] ring-[#141416]/55 dark:ring-[#F5F5F7]/85 ring-offset-1 ring-offset-white dark:ring-offset-[#141418]'
                        : ''
                    }`}
                    style={{
                      left: `${left}%`,
                      width: `${Math.max(width, 3)}%`,
                      backgroundColor: clip.bg,
                      color: clip.text,
                    }}
                  >
                    {clip.label}
                  </button>
                );
              })}
            </div>

            <div className="relative h-[24px]">
              {screenClips.map((clip) => {
                const left = (clip.start / TOTAL_DURATION) * 100;
                const width = ((clip.end - clip.start) / TOTAL_DURATION) * 100;
                return (
                  <button
                    key={clip.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedClipId(clip.id);
                      setPlayhead(clip.start);
                      onToast(`Selected "${clip.label}" screen layer`);
                    }}
                    className="absolute top-0.5 bottom-0.5 sq-clip px-2 text-[10.5px] font-medium truncate text-left border border-black/[0.05] dark:border-transparent hover:brightness-[0.96] transition-[filter] duration-100 cursor-pointer"
                    style={{
                      left: `${left}%`,
                      width: `${width}%`,
                      backgroundColor: clip.bg,
                      color: clip.text,
                    }}
                  >
                    {clip.label}
                  </button>
                );
              })}
            </div>

            <div className="relative h-[20px] sq-clip bg-[#F3F3F1] dark:bg-[#1C1C23]">
              {cardClips.map((clip) => {
                const left = (clip.start / TOTAL_DURATION) * 100;
                const width = ((clip.end - clip.start) / TOTAL_DURATION) * 100;
                return (
                  <div
                    key={clip.id}
                    className="absolute top-0.5 bottom-0.5 sq-mini surface-card bg-[#E4E4E0] dark:bg-[#262630] px-1.5 flex items-center text-[9.5px] font-medium text-[#2A2A28] dark:text-[#C8C8D4] truncate"
                    style={{ left: `${left}%`, width: `${width}%` }}
                  >
                    {clip.label}
                  </div>
                );
              })}
            </div>

            <div className="relative h-[34px] flex items-center gap-[2px] overflow-hidden sq-clip">
              {youClip && punchInEnabled && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPlayhead(0);
                    setForceZoomPreview(true);
                    window.setTimeout(() => setForceZoomPreview(false), 1500);
                    onToast('Punch in hook active (0:00 – 0:03)');
                  }}
                  className="absolute left-0 top-0 bottom-0 z-10 sq-clip bg-[#A4DAFA] px-2 text-[10.5px] font-semibold text-[#161618] flex items-center justify-center whitespace-nowrap cursor-pointer hover:brightness-95"
                  style={{ width: `${(youClip.end / TOTAL_DURATION) * 100}%`, minWidth: '58px' }}
                >
                  {youClip.label}
                </button>
              )}
              <div className="flex w-full h-full gap-[2px]">
                {Array.from({ length: 22 }).map((_, i) => (
                  <div key={i} className="h-full flex-1 sq-mini overflow-hidden bg-[#EBEBE8] dark:bg-[#1C1C23]">
                    <CreatorPortrait
                      variant={i % 4 === 0 ? 'smile-warm' : i % 4 === 1 ? 'point-up' : i % 4 === 2 ? 'talk-focused' : 'peace-wink'}
                      bgTone="studio"
                      idPrefix={`strip-${i}`}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="relative h-[24px] flex items-center">
              <svg
                viewBox={`0 0 ${WAVEFORM_BARS.length * 4} 24`}
                preserveAspectRatio="none"
                className="w-full h-full"
                aria-label="Audio waveform"
              >
                {WAVEFORM_BARS.map((amp, i) => {
                  const barH = Math.max(3, amp * 20);
                  const y = (24 - barH) / 2;
                  const played = (i / WAVEFORM_BARS.length) * 100 <= playheadPercent;
                  return (
                    <rect
                      key={i}
                      x={i * 4}
                      y={y}
                      width="2.1"
                      height={barH}
                      rx="1"
                      fill={played ? '#DD61C6' : '#A3A3A0'}
                      opacity={played ? 0.98 : 0.45}
                    />
                  );
                })}
              </svg>
            </div>

            <div
              className="pointer-events-none absolute top-0 bottom-0 z-20 w-[2px] bg-[#161618] dark:bg-[#F5F5F7]"
              style={{ left: `calc(${playheadPercent}% - 1px)` }}
            >
              <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 h-3 w-3 rounded-full bg-[#161618] dark:bg-[#F5F5F7] shadow" />
            </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Fullscreen Preview Overlay */}
      {fullscreenPreview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen video preview"
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex flex-col items-center justify-between p-4 safe-pb-nav"
        >
          <div className="w-full flex items-center justify-between text-white">
            <span className="font-tabular text-[13px] font-semibold">
              {formatTime(playhead)} / {formatTime(TOTAL_DURATION)}
            </span>
            <button
              type="button"
              onClick={() => setFullscreenPreview(false)}
              aria-label="Close fullscreen preview"
              className="inline-flex h-11 w-11 items-center justify-center sq-control bg-white/15 text-white cursor-pointer"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>
          <div className="relative flex-1 max-h-[75dvh] aspect-[9/16] sq-media overflow-hidden bg-[#1A1A1E] my-3">
            <CreatorPortrait
              variant={activeLine.portraitVariant}
              zoom={isPunchZoomActive}
              bgTone="studio"
              idPrefix="fs-preview"
            />
            <div className="pointer-events-none absolute inset-x-3 bottom-8 text-center">
              <div className="font-display text-[20px] font-semibold text-white drop-shadow-md">
                {activeLine.captionLine}
              </div>
              <div className="font-display text-[30px] font-bold italic drop-shadow-md" style={{ color: highlightColor }}>
                {activeLine.captionHighlight}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-2 sq-btn bg-[#EDF485] text-[#141410] px-6 min-h-[46px] text-[13.5px] font-bold cursor-pointer"
          >
            {isPlaying ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="h-4 w-4" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
