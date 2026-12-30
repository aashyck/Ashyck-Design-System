import React, { useState } from 'react';
import { CheckIcon } from '@solar-icons/react/bold';
import { CopyIcon } from '@solar-icons/react/linear';
import { AltArrowDownIcon, AltArrowUpIcon } from '@solar-icons/react/outline';

interface ComponentSpecimenCardProps {
  title: string;
  description: string;
  code: string;
  codeLabel?: string;
  onToast: (msg: string) => void;
  children: React.ReactNode;
  className?: string;
  stageClassName?: string;
}

export function ComponentSpecimenCard({
  title,
  description,
  code,
  codeLabel,
  onToast,
  children,
  className = '',
  stageClassName = '',
}: ComponentSpecimenCardProps) {
  const [showCode, setShowCode] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    onToast(`Copied ${codeLabel ?? title} snippet`);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <article className={`sq-block surface-block p-5 flex flex-col gap-4 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-[15px] font-semibold tracking-[-0.015em] text-[#141416] dark:text-[#F5F5F7]">
            {title}
          </h3>
          <p className="mt-0.5 text-[12.5px] text-[#60605E] dark:text-[#9898A3] leading-snug">
            {description}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowCode((v) => !v)}
            aria-expanded={showCode}
            className="inline-flex items-center gap-1 sq-btn-sm surface-track bg-[#F2F2EF] dark:bg-[#1E1E25] hover:bg-[#E6E6E2] dark:hover:bg-[#282832] px-3 py-1.5 text-[11.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] btn-tactile-soft whitespace-nowrap cursor-pointer"
          >
            {showCode ? (
              <>
                <AltArrowUpIcon className="h-3.5 w-3.5" />
                <span>Hide code</span>
              </>
            ) : (
              <>
                <AltArrowDownIcon className="h-3.5 w-3.5" />
                <span>Show code</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => void handleCopy()}
            aria-label={`Copy ${title} code`}
            className={`inline-flex items-center gap-1 sq-btn-sm surface-track px-3 py-1.5 text-[11.5px] font-semibold whitespace-nowrap cursor-pointer transition-colors duration-140 ${
              copied
                ? 'bg-[#E5F4EA] dark:bg-[#1B2C22] text-[#1E6A42] dark:text-[#BDE7C8]'
                : 'btn-tactile-soft bg-[#F2F2EF] dark:bg-[#1E1E25] hover:bg-[#E6E6E2] dark:hover:bg-[#282832] text-[#161618] dark:text-[#F2F2F6]'
            }`}
          >
            {copied ? (
              <>
                <CheckIcon className="h-3.5 w-3.5 text-[#1E6A42] dark:text-[#BDE7C8]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <CopyIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live interactive specimen stage (concentric inside p-5 block) */}
      <div
        className={`sq-in-block-lg surface-card bg-[#F4F4F2] dark:bg-[#0D0D11] p-4 sm:p-5 flex flex-wrap items-center gap-3 ${stageClassName}`}
      >
        {children}
      </div>

      {/* Collapsible Next.js + Tailwind code viewer */}
      {showCode && (
        <pre className="sq-in-block-lg surface-card bg-[#F2F2EF] dark:bg-[#09090C] p-4 overflow-x-auto text-[11.5px] leading-[1.6] font-mono text-[#1E1E24] dark:text-[#E4E4EC] scroll-adaptive">
          <code>{code}</code>
        </pre>
      )}
    </article>
  );
}
