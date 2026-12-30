import { AddIcon, CheckIcon } from '@solar-icons/react/bold';
import { ArrowRightUpIcon } from '@solar-icons/react/outline';
import { FileAudioIcon, LayersMinimalisticIcon, Reel2Icon } from '@solar-icons/react/linear';
import {
  PROJECTS_LIBRARY,
  STUDIO_ASSETS,
  STYLE_PRESETS,
} from '../data/studioData';
import { CreatorPortrait } from './CreatorPortrait';

interface ProjectsViewProps {
  activeTitle: string;
  onOpenProject: (title: string) => void;
  onToast: (msg: string) => void;
}

export function ProjectsView({ activeTitle, onOpenProject, onToast }: ProjectsViewProps) {
  return (
    <div className="flex-1 overflow-y-auto scroll-adaptive pr-0.5 pb-2">
      <div className="max-w-[1260px] mx-auto space-y-3 pb-4">
        <div className="sq-block surface-block p-5 sm:p-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-[24px] font-bold tracking-[-0.025em] text-[#161618] dark:text-[#F5F5F7]">
              Projects
            </h1>
            <p className="mt-1 text-[13px] text-[#62605C] dark:text-[#9898A3]">
              Pick a draft to edit or resume your current short-form video.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onToast('New project draft created')}
            className="btn-tactile-pastel inline-flex items-center gap-1.5 sq-btn bg-[#E9F36F] hover:bg-[#DFEB56] dark:bg-[#EDF485] dark:hover:bg-[#E3EC6B] px-4 py-2 text-[12px] font-bold text-[#121214] cursor-pointer"
          >
            <AddIcon className="h-3.5 w-3.5" />
            <span>New video</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PROJECTS_LIBRARY.map((project) => {
            const isCurrent = project.title === activeTitle;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => onOpenProject(project.title)}
                className={`group text-left sq-block surface-block p-3 transition-[background-color,transform] duration-150 hover:bg-[#F9F9F7] dark:hover:bg-[#1B1B22] active:scale-[0.98] cursor-pointer ${
                  isCurrent ? 'ring-2 ring-inset ring-[#F7C6EE]' : ''
                }`}
              >
                <div className="relative aspect-[3/4] w-full sq-in-block-md overflow-hidden bg-[#EBEBE8] dark:bg-[#1D1D24]">
                  <CreatorPortrait variant={project.variant} idPrefix={`proj-${project.id}`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-medium text-white">
                    <span className="font-tabular">{project.duration}</span>
                    <span>{project.aspect}</span>
                  </div>
                </div>
                <div className="mt-3 px-0.5">
                  <div className="font-display text-[13.5px] font-semibold text-[#161618] dark:text-[#F5F5F7] leading-snug line-clamp-2">
                    {project.title}
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11.5px] text-[#62605C] dark:text-[#9898A3]">
                    <span>{project.updated}</span>
                    <ArrowRightUpIcon className="h-4 w-4 opacity-60 group-hover:opacity-100 group-hover:text-[#D16BC0] dark:group-hover:text-[#F7C6EE] transition-colors" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface StylesViewProps {
  selectedStyle: string;
  onSelectStyle: (name: string) => void;
}

export function StylesView({ selectedStyle, onSelectStyle }: StylesViewProps) {
  return (
    <div className="flex-1 overflow-y-auto scroll-adaptive pr-0.5 pb-2">
      <div className="max-w-[1260px] mx-auto space-y-3 pb-4">
        <div className="sq-block surface-block p-5 sm:p-6">
          <h1 className="font-display text-[24px] font-bold tracking-[-0.025em] text-[#161618] dark:text-[#F5F5F7]">
            Styles &amp; References
          </h1>
          <p className="mt-1 text-[13px] text-[#62605C] dark:text-[#9898A3]">
            Saved pacing, caption typography, and pastel accent systems from your past videos.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {STYLE_PRESETS.map((preset) => {
            const active = selectedStyle === preset.name;
            return (
              <div
                key={preset.id}
                className={`p-5 flex flex-col justify-between transition-colors duration-150 ${
                  active
                    ? 'sq-inspector surface-inspector ring-2 ring-inset ring-[#F7C6EE] text-[#161618] dark:text-[#F5F5F7]'
                    : 'sq-block surface-block text-[#161618] dark:text-[#F5F5F7]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-[16px] font-semibold">{preset.name}</h2>
                    {active && (
                      <span className="inline-flex h-6 w-6 items-center justify-center sq-chip bg-[#F7C6EE] text-[#121214]">
                        <CheckIcon className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#62605C] dark:text-[#9898A3]">
                    {preset.summary}
                  </p>
                  <div className="mt-4 flex items-center gap-2">
                    {preset.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="h-7 w-7 sq-swatch border border-black/10 dark:border-white/10"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 surface-divider-t flex items-center justify-between gap-3">
                  <span className="text-[11.5px] text-[#62605C] dark:text-[#9898A3]">
                    {preset.fontPair}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectStyle(preset.name)}
                    className={`sq-btn-sm px-3.5 py-1.5 text-[12px] font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'btn-tactile-soft bg-[#F2F2EF] dark:bg-[#23232B] text-[#161618] dark:text-[#F5F5F7]'
                        : 'btn-tactile-pink bg-[#F7C6EE] hover:bg-[#F2B0E5] text-[#121214]'
                    }`}
                  >
                    <span>{active ? 'Active style' : 'Apply style'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface AssetsViewProps {
  onToast: (msg: string) => void;
}

export function AssetsView({ onToast }: AssetsViewProps) {
  return (
    <div className="flex-1 overflow-y-auto scroll-adaptive pr-0.5 pb-2">
      <div className="max-w-[1260px] mx-auto space-y-3 pb-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {STUDIO_ASSETS.map((asset) => {
            const Icon =
              asset.kind === 'Audio' ? FileAudioIcon : asset.kind === 'Graphic' ? LayersMinimalisticIcon : Reel2Icon;
            return (
              <div
                key={asset.id}
                className="sq-card surface-block p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="h-11 w-11 sq-in-card-sm flex items-center justify-center shrink-0 text-[#121214]"
                    style={{ backgroundColor: asset.bg }}
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-[#161618] dark:text-[#F5F5F7] truncate">
                      {asset.name}
                    </div>
                    <div className="text-[11px] text-[#62605C] dark:text-[#9898A3] font-tabular">
                      {asset.kind} · {asset.meta}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToast(`Added ${asset.name} to timeline bin`)}
                  className="btn-tactile-soft sq-btn-sm bg-[#F2F2EF] dark:bg-[#22222A] hover:bg-[#F7C6EE] hover:text-[#121214] px-3 py-1.5 text-[11px] font-semibold text-[#161618] dark:text-[#F5F5F7] shrink-0 cursor-pointer"
                >
                  <span>Use</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
