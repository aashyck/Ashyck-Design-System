import { useEffect, useState } from 'react';
import { CheckIcon, DownloadMinimalisticIcon, Reel2Icon } from '@solar-icons/react/bold';
import { RefreshIcon } from '@solar-icons/react/linear';
import { FACE_OPTIONS } from '../data/studioData';
import { CreatorPortrait } from './CreatorPortrait';

interface ExportModeViewProps {
  projectTitle: string;
  topText: string;
  bottomText: string;
  lastWordColor: string;
  selectedFaceId: string;
  makeFeedPost: boolean;
  externalExportTrigger: number;
  onToast: (msg: string) => void;
}

export function ExportModeView({
  projectTitle,
  topText,
  bottomText,
  lastWordColor,
  selectedFaceId,
  makeFeedPost,
  externalExportTrigger,
  onToast,
}: ExportModeViewProps) {
  const [aspect, setAspect] = useState<'9:16' | '4:5'>(makeFeedPost ? '4:5' : '9:16');
  const [quality, setQuality] = useState<'1080p' | '4K'>('4K');
  const [includeCaptions, setIncludeCaptions] = useState<boolean>(true);
  const [status, setStatus] = useState<'idle' | 'exporting' | 'done'>('idle');
  const [progress, setProgress] = useState<number>(0);

  const selectedFace = FACE_OPTIONS.find((f) => f.id === selectedFaceId) ?? FACE_OPTIONS[0];

  const startExport = () => {
    setStatus('exporting');
    setProgress(8);
  };

  useEffect(() => {
    if (externalExportTrigger > 0) startExport();
  }, [externalExportTrigger]);

  useEffect(() => {
    if (status !== 'exporting') return;
    const interval = window.setInterval(() => {
      setProgress((prev) => Math.min(100, prev + 12));
    }, 180);
    return () => window.clearInterval(interval);
  }, [status]);

  useEffect(() => {
    if (status === 'exporting' && progress >= 100) {
      setStatus('done');
      onToast(`Exported ${aspect} ${quality} MP4 successfully`);
    }
  }, [status, progress, aspect, quality, onToast]);

  const fileSize =
    quality === '4K'
      ? aspect === '9:16' ? '48.6 MB' : '41.2 MB'
      : aspect === '9:16' ? '22.4 MB' : '18.9 MB';

  return (
    <div className="flex-1 overflow-y-auto scroll-adaptive flex items-start md:items-center justify-center sq-block surface-stage p-3.5 sm:p-6 lg:p-8">
      <div className="w-full max-w-[840px] grid grid-cols-1 md:grid-cols-[260px_1fr] lg:grid-cols-[280px_1fr] gap-3.5 sm:gap-4 items-stretch">
        <div className="sq-block surface-block p-4 sm:p-5 flex flex-col items-center justify-center">
          <div
            className={`relative w-full overflow-hidden sq-in-block-lg surface-media ring-1 ring-black/[0.06] dark:ring-0 shadow-none dark:shadow-[0_12px_30px_rgba(0,0,0,0.36)] ${
              aspect === '9:16' ? 'aspect-[9/16] max-h-[380px]' : 'aspect-[4/5] max-h-[340px]'
            }`}
          >
            <CreatorPortrait variant={selectedFace.variant} idPrefix="export-preview" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/75" />
            <div className="absolute inset-x-3 top-5 text-center font-display text-[22px] font-bold text-white leading-tight drop-shadow">
              {topText}
            </div>
            <div className="absolute inset-x-3 bottom-6 text-center font-display text-[20px] font-bold leading-tight drop-shadow">
              <span style={{ color: lastWordColor }}>{bottomText}</span>
            </div>
          </div>

          <div className="mt-3.5 w-full flex items-center justify-between text-[11px] text-[#62605C] dark:text-[#9898A3] font-tabular">
            <span>{aspect === '9:16' ? '1080 × 1920' : '1080 × 1350'}</span>
            <span>0:38 · 30 fps</span>
          </div>
        </div>

        <div className="sq-inspector surface-inspector text-[#161618] dark:text-[#F5F5F7] p-6 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#62605C] dark:text-[#9898A3] mb-1">
                <Reel2Icon className="h-4 w-4 text-[#D978C9] dark:text-[#F7C6EE]" />
                <span>Ready to export</span>
              </div>
              <h2 className="font-display text-[20px] font-bold tracking-[-0.02em]">
                {projectTitle}
              </h2>
            </div>

            <div>
              <div className="text-[12.5px] font-semibold mb-2">Aspect ratio</div>
              <div className="grid grid-cols-2 gap-2">
                {(['9:16', '4:5'] as const).map((ratio) => {
                  const active = aspect === ratio;
                  return (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => {
                        setAspect(ratio);
                        setStatus('idle');
                      }}
                      className={`sq-btn px-4 py-2 text-[12.5px] font-semibold cursor-pointer ${
                        active
                          ? 'bg-[#F7C6EE] text-[#121214] btn-tactile-pink'
                          : 'bg-[#F4F4F2] dark:bg-[#111115] text-[#5C5C66] dark:text-[#B8B8C4] hover:bg-[#E6E6E2] dark:hover:bg-[#22222A] btn-tactile-soft'
                      }`}
                    >
                      <span>{ratio === '9:16' ? '9:16 Reel' : '4:5 Feed Post'}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-[12.5px] font-semibold mb-2">Quality</div>
              <div className="flex items-center gap-2">
                {(['1080p', '4K'] as const).map((q) => {
                  const active = quality === q;
                  return (
                    <button
                      key={q}
                      type="button"
                      onClick={() => {
                        setQuality(q);
                        setStatus('idle');
                      }}
                      className={`sq-btn-sm px-4 py-1.5 text-[12px] font-semibold cursor-pointer ${
                        active
                          ? 'bg-[#121214] dark:bg-[#F5F5F7] text-white dark:text-[#121214] btn-tactile-dark'
                          : 'bg-[#F4F4F2] dark:bg-[#111115] text-[#5C5C66] dark:text-[#B8B8C4] hover:bg-[#E6E6E2] dark:hover:bg-[#22222A] btn-tactile-soft'
                      }`}
                    >
                      <span>{q}</span>
                    </button>
                  );
                })}
                <span className="ml-auto text-[12px] text-[#62605C] dark:text-[#9898A3] font-tabular">
                  Est. {fileSize}
                </span>
              </div>
            </div>

            <button
              type="button"
              role="checkbox"
              aria-checked={includeCaptions}
              onClick={() => setIncludeCaptions((v) => !v)}
              className="flex items-center gap-2.5 text-[13px] font-medium cursor-pointer"
            >
              <span
                className={`inline-flex h-5 w-5 items-center justify-center sq-chip transition-colors ${
                  includeCaptions
                    ? 'bg-[#121214] dark:bg-[#F5F5F7] text-white dark:text-[#121214]'
                    : 'bg-[#F2F2EF] dark:bg-[#23232B] border border-[#D2D2CD] dark:border-[#3A3A46]'
                }`}
              >
                {includeCaptions && <CheckIcon className="h-3.5 w-3.5" />}
              </span>
              <span>Burn in pastel captions &amp; cover frame</span>
            </button>
          </div>

          <div className="space-y-3 pt-4 surface-divider-t">
            {status !== 'idle' && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-medium">
                    {status === 'exporting' ? 'Rendering H.264 MP4...' : 'Export complete'}
                  </span>
                  <span className="font-tabular text-[#62605C] dark:text-[#9898A3]">{progress}%</span>
                </div>
                <div className="h-3 w-full sq-mini bg-[#F4F4F2] dark:bg-[#111115] overflow-hidden">
                  <div
                    className="h-full sq-mini transition-[width] duration-150"
                    style={{
                      width: `${progress}%`,
                      backgroundColor: status === 'done' ? '#BDE7C8' : '#F7C6EE',
                    }}
                  />
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={status === 'exporting'}
              onClick={startExport}
              className="w-full inline-flex items-center justify-center gap-2 sq-btn bg-[#E9F36F] hover:bg-[#DFEB56] dark:bg-[#EDF485] dark:hover:bg-[#E3EC6B] px-5 py-3 text-[13px] font-bold text-[#121214] btn-tactile-pastel cursor-pointer disabled:opacity-60"
            >
              {status === 'done' ? (
                <>
                  <RefreshIcon className="h-4 w-4" strokeWidth={2} />
                  <span>Export again</span>
                </>
              ) : (
                <>
                  <DownloadMinimalisticIcon className="h-4 w-4" />
                  <span>{status === 'exporting' ? 'Rendering...' : 'Download MP4'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
