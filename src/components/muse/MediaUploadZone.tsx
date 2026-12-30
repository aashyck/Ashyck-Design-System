import React, { useRef, useState } from 'react';
import { UploadMinimalisticIcon } from '@solar-icons/react/linear';
import { Button } from '../ds/Button';

export function MediaUploadZone({
  onFilesSelected,
  busy = false,
  compact = false,
  label = 'Drop video, audio, or image files here',
  sublabel = 'Saved locally in your browser · MP4, MOV, WebM, MP3, WAV, JPG, PNG',
}: {
  onFilesSelected: (files: File[]) => void;
  busy?: boolean;
  compact?: boolean;
  label?: string;
  sublabel?: string;
}) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const accepted = Array.from(fileList).filter((f) => {
      const t = f.type || '';
      return (
        t.startsWith('video/') ||
        t.startsWith('audio/') ||
        t.startsWith('image/') ||
        /\.(mp4|mov|webm|m4v|mkv|mp3|wav|m4a|ogg|aac|flac|jpg|jpeg|png|webp|gif)$/i.test(f.name)
      );
    });
    if (accepted.length > 0) onFilesSelected(accepted);
  };

  return (
    <div
      onDragEnter={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        if (!dragging) setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setDragging(false);
        }
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={`sq-card transition-colors ${
        dragging
          ? 'bg-[#FDF0FA] dark:bg-[#241A26] ring-2 ring-inset ring-[#F9B4ED] dark:ring-[#F7C6EE]'
          : 'bg-[#F7F7F4] dark:bg-[#14141B] ring-1 ring-inset ring-dashed ring-black/[0.14] dark:ring-white/[0.14] hover:ring-[#F9B4ED] dark:hover:ring-[#F7C6EE]/60'
      } ${compact ? 'px-2.5 py-2' : 'px-3.5 py-2.5'}`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="video/*,audio/*,image/*"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`inline-flex shrink-0 items-center justify-center sq-chip ${
              compact ? 'h-7 w-7' : 'h-8 w-8'
            } ${
              dragging
                ? 'bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                : 'bg-[#ECECE7] dark:bg-[#1F1F29] text-[#141416] dark:text-[#F5F5F7]'
            }`}
          >
            <UploadMinimalisticIcon className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <div className={`${compact ? 'text-[11.5px]' : 'text-[12.5px]'} font-semibold text-[#141416] dark:text-[#F5F5F7] truncate`}>
              {busy ? 'Importing media into browser storage...' : label}
            </div>
            {!compact && (
              <div className="text-[11px] text-[#60605E] dark:text-[#9898A3] truncate">
                {sublabel}
              </div>
            )}
          </div>
        </div>
        <Button
          size="sm"
          variant={dragging ? 'pink' : 'pastel'}
          loading={busy}
          onClick={() => inputRef.current?.click()}
        >
          {compact ? 'Upload' : 'Choose Files'}
        </Button>
      </div>
    </div>
  );
}
