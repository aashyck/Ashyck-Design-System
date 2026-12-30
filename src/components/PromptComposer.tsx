import React, { useState } from 'react';
import { GalleryAddIcon } from '@solar-icons/react/linear';
import { ArrowUpIcon } from '@solar-icons/react/bold';

interface PromptComposerProps {
  placeholder: string;
  onSubmit: (prompt: string) => void;
  onAddInspo?: () => void;
  compact?: boolean;
}

export function PromptComposer({
  placeholder,
  onSubmit,
  onAddInspo,
  compact = false,
}: PromptComposerProps) {
  const [value, setValue] = useState('');

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
    setValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const canSend = Boolean(value.trim());

  return (
    <div
      className={`sq-composer surface-card bg-[#F4F4F2] dark:bg-[#111115] focus-within:ring-1 focus-within:ring-[#141416]/25 dark:focus-within:ring-[#F7C6EE]/45 transition-shadow duration-150 ${
        compact ? 'p-2.5' : 'p-3'
      }`}
    >
      <textarea
        rows={2}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="w-full resize-none bg-transparent text-[13px] leading-[1.4] text-[#161618] dark:text-[#F5F5F7] placeholder:text-[#78756E] dark:placeholder:text-[#8E8E9B] outline-none"
      />
      <div className="mt-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onAddInspo}
          className="inline-flex items-center gap-1.5 sq-in-composer px-2.5 py-1.5 text-[12px] font-medium text-[#62605C] dark:text-[#A0A0AC] transition-[background-color,color,transform] duration-150 hover:bg-black/[0.055] dark:hover:bg-white/[0.07] hover:text-[#161618] dark:hover:text-[#F5F5F7] active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <GalleryAddIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
          <span>Add inspo</span>
        </button>

        <button
          type="button"
          onClick={handleSend}
          disabled={!canSend}
          aria-label="Send prompt"
          className="inline-flex h-8 w-8 items-center justify-center sq-in-composer bg-[#161618] dark:bg-[#F5F5F7] text-white dark:text-[#121214] btn-tactile-dark hover:opacity-90 disabled:opacity-30 disabled:cursor-not-allowed shrink-0 cursor-pointer"
        >
          <ArrowUpIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
