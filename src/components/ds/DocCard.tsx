import React, { useState } from 'react';
import { CheckIcon } from '@solar-icons/react/bold';
import { CopyIcon, InfoCircleIcon } from '@solar-icons/react/linear';
import { AltArrowDownIcon, AltArrowUpIcon } from '@solar-icons/react/outline';

export interface DocMeta {
  variants?: string;
  sizes?: string;
  props?: string;
  usage: string;
  a11y: string;
}

export interface DocCardProps {
  title: string;
  description: string;
  code: string;
  docs: DocMeta;
  onToast: (msg: string) => void;
  children: React.ReactNode;
  className?: string;
  stageClassName?: string;
}

export function DocCard({
  title,
  description,
  code,
  docs,
  onToast,
  children,
  className = '',
  stageClassName = '',
}: DocCardProps) {
  const [panel, setPanel] = useState<'none' | 'code' | 'docs'>('none');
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
    onToast(`Copied ${title} snippet`);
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
            onClick={() => setPanel((p) => (p === 'docs' ? 'none' : 'docs'))}
            aria-expanded={panel === 'docs'}
            className={`inline-flex items-center gap-1 sq-btn-sm surface-track px-3 py-1.5 text-[11.5px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              panel === 'docs'
                ? 'btn-tactile-pink bg-[#F9B4ED] dark:bg-[#F7C6EE] text-[#160C15]'
                : 'btn-tactile-soft bg-[#F2F2EF] dark:bg-[#1E1E25] hover:bg-[#E6E6E2] dark:hover:bg-[#282832] text-[#141416] dark:text-[#F5F5F7]'
            }`}
          >
            <InfoCircleIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>Specs</span>
          </button>

          <button
            type="button"
            onClick={() => setPanel((p) => (p === 'code' ? 'none' : 'code'))}
            aria-expanded={panel === 'code'}
            className="inline-flex items-center gap-1 sq-btn-sm surface-track bg-[#F2F2EF] dark:bg-[#1E1E25] hover:bg-[#E6E6E2] dark:hover:bg-[#282832] px-3 py-1.5 text-[11.5px] font-semibold text-[#141416] dark:text-[#F5F5F7] btn-tactile-soft whitespace-nowrap cursor-pointer"
          >
            {panel === 'code' ? (
              <>
                <AltArrowUpIcon className="h-3.5 w-3.5" />
                <span>Hide code</span>
              </>
            ) : (
              <>
                <AltArrowDownIcon className="h-3.5 w-3.5" />
                <span>Code</span>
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

      {/* Live interactive specimen stage */}
      <div
        className={`sq-in-block-lg surface-card bg-[#F4F4F2] dark:bg-[#0D0D11] p-4 sm:p-5 flex flex-wrap items-center gap-3 ${stageClassName}`}
      >
        {children}
      </div>

      {panel === 'docs' && (
        <dl className="sq-in-block-lg surface-card bg-[#F7F7F5] dark:bg-[#0F0F14] p-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-[12px]">
          {docs.variants && (
            <div>
              <dt className="font-semibold text-[#141416] dark:text-[#F5F5F7]">Variants</dt>
              <dd className="text-[#60605E] dark:text-[#9898A3] mt-0.5">{docs.variants}</dd>
            </div>
          )}
          {docs.sizes && (
            <div>
              <dt className="font-semibold text-[#141416] dark:text-[#F5F5F7]">Sizes</dt>
              <dd className="text-[#60605E] dark:text-[#9898A3] mt-0.5">{docs.sizes}</dd>
            </div>
          )}
          {docs.props && (
            <div className="sm:col-span-2">
              <dt className="font-semibold text-[#141416] dark:text-[#F5F5F7]">Key Props</dt>
              <dd className="font-mono text-[11px] text-[#3F3F3D] dark:text-[#C8C8D4] mt-0.5">{docs.props}</dd>
            </div>
          )}
          <div>
            <dt className="font-semibold text-[#141416] dark:text-[#F5F5F7]">Recommended Usage</dt>
            <dd className="text-[#60605E] dark:text-[#9898A3] mt-0.5">{docs.usage}</dd>
          </div>
          <div>
            <dt className="font-semibold text-[#141416] dark:text-[#F5F5F7]">Accessibility</dt>
            <dd className="text-[#60605E] dark:text-[#9898A3] mt-0.5">{docs.a11y}</dd>
          </div>
        </dl>
      )}

      {panel === 'code' && (
        <pre className="sq-in-block-lg surface-card bg-[#F2F2EF] dark:bg-[#09090C] p-4 overflow-x-auto text-[11.5px] leading-[1.6] font-mono text-[#1E1E24] dark:text-[#E4E4EC] scroll-adaptive">
          <code>{code}</code>
        </pre>
      )}
    </article>
  );
}
