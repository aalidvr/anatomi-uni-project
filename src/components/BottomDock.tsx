import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Camera,
  ChevronDown,
  ChevronUp,
  Eye,
  Focus,
  Layers,
  Move,
  Pause,
  Play,
  Rotate3d,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { BoneRegionId } from '../data/bonesData';
import type { AnimationMode, BoneViewAngle, NavigationMode, VisualStyleMode } from '../three/SkeletonSceneManager';
import { BONE_VIEW_ANGLES } from './SidePanel';

interface BottomDockProps {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  visualMode: VisualStyleMode;
  onChangeVisualMode: (mode: VisualStyleMode) => void;
  isolateSelected: boolean;
  onToggleIsolate: () => void;
  hasSelectedBone: boolean;
  hiddenCount: number;
  onRestoreAllBones: () => void;
  navigationMode: NavigationMode;
  onChangeNavigationMode: (mode: NavigationMode) => void;
  onPanStep: (dx: number, dy: number) => void;
  onFocusBoneAngle: (angle: BoneViewAngle) => void;
  activeBoneViewAngle: BoneViewAngle;
  animationMode: AnimationMode;
  onChangeAnimationMode: (mode: AnimationMode) => void;
  animationPaused: boolean;
  onToggleAnimationPaused: () => void;
  animationSpeed: number;
  onChangeAnimationSpeed: (speed: number) => void;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
  explodeAmount: number;
  onChangeExplodeAmount: (val: number) => void;
  activeCameraPreset: string;
  onSelectCameraPreset: (preset: BoneRegionId | 'full' | 'lateral' | 'posterior') => void;
  onZoom: (dir: 'in' | 'out') => void;
  onCaptureSnapshot: () => void;
}

type DockSection = 'camera' | 'motion' | 'display';

const CAMERA_PRESETS: Array<{ id: BoneRegionId | 'full' | 'lateral' | 'posterior'; label: string }> = [
  { id: 'full', label: 'کل اسکلت' },
  { id: 'cranium', label: 'جمجمه' },
  { id: 'vertebral', label: 'ستون فقرات' },
  { id: 'thoracic', label: 'قفسه سینه' },
  { id: 'pectoral', label: 'شانه' },
  { id: 'upper_limb', label: 'بازو و ساعد' },
  { id: 'hand', label: 'مچ و دست' },
  { id: 'pelvic', label: 'لگن' },
  { id: 'lower_limb', label: 'ران و ساق' },
  { id: 'foot', label: 'مچ و پا' },
  { id: 'lateral', label: 'نمای جانبی' },
  { id: 'posterior', label: 'نمای خلفی' },
];

export const BottomDock: React.FC<BottomDockProps> = ({
  collapsed,
  onToggleCollapsed,
  visualMode,
  onChangeVisualMode,
  isolateSelected,
  onToggleIsolate,
  hasSelectedBone,
  hiddenCount,
  onRestoreAllBones,
  navigationMode,
  onChangeNavigationMode,
  onPanStep,
  onFocusBoneAngle,
  activeBoneViewAngle,
  animationMode,
  onChangeAnimationMode,
  animationPaused,
  onToggleAnimationPaused,
  animationSpeed,
  onChangeAnimationSpeed,
  autoRotate,
  onToggleAutoRotate,
  explodeAmount,
  onChangeExplodeAmount,
  activeCameraPreset,
  onSelectCameraPreset,
  onZoom,
  onCaptureSnapshot,
}) => {
  const [section, setSection] = useState<DockSection>('camera');

  return (
    <div className="fixed bottom-14 md:bottom-4 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center pointer-events-none w-[calc(100vw-16px)] md:w-[min(960px,95vw)]">
      {/* Collapse / Expand Toggle Handle */}
      <button
        type="button"
        onClick={onToggleCollapsed}
        className="pointer-events-auto mb-1 min-h-[38px] md:min-h-[30px] px-3.5 py-1.5 rounded-t-lg bg-[#111927]/95 border border-b-0 border-slate-700/70 text-[11px] md:text-xs font-medium text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400"
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5 text-teal-400" />
            <span>ابزارهای کنترل و تفکیک</span>
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5 text-teal-400" />
            <span>بستن کنترل‌ها</span>
          </>
        )}
      </button>

      {/* Main Dock Container */}
      <div
        className={`w-full pointer-events-auto rounded-xl bg-[#101826]/95 border border-slate-700/70 shadow-2xl transition-all duration-200 overflow-hidden ${
          collapsed
            ? 'max-h-0 opacity-0 border-transparent pointer-events-none'
            : 'max-h-[245px] md:max-h-[300px] opacity-100 p-2 md:p-3 overflow-y-auto anatomy-scroll'
        }`}
      >
        {/* Top Control Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-800/90">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0B111A] border border-slate-800/80 overflow-x-auto anatomy-scroll max-w-full">
            <button
              type="button"
              onClick={() => setSection('camera')}
              className={`min-h-[36px] md:min-h-[32px] px-2.5 md:px-3 py-1 text-xs font-medium rounded-md flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                section === 'camera' ? 'bg-slate-800 text-teal-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Focus className="w-3.5 h-3.5" />
              <span>زاویه و جابجایی</span>
            </button>
            <button
              type="button"
              onClick={() => setSection('motion')}
              className={`min-h-[36px] md:min-h-[32px] px-2.5 md:px-3 py-1 text-xs font-medium rounded-md flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                section === 'motion' ? 'bg-slate-800 text-teal-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              <span>انیمیشن و تفکیک</span>
            </button>
            <button
              type="button"
              onClick={() => setSection('display')}
              className={`min-h-[36px] md:min-h-[32px] px-2.5 md:px-3 py-1 text-xs font-medium rounded-md flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                section === 'display' ? 'bg-slate-800 text-teal-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>بافت و ایزوله</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto anatomy-scroll shrink-0 max-w-full">
            {/* Touch / Mouse Navigation Mode Toggle */}
            <div className="flex items-center p-0.5 rounded-lg bg-[#0B111A] border border-slate-800">
              <button
                type="button"
                onClick={() => onChangeNavigationMode('rotate')}
                className={`min-h-[34px] md:min-h-[30px] px-2.5 py-1 rounded-md text-[11px] font-medium flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                  navigationMode === 'rotate' ? 'bg-teal-400 text-slate-950 font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Rotate3d className="w-3.5 h-3.5" />
                <span>چرخش</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeNavigationMode('pan')}
                className={`min-h-[34px] md:min-h-[30px] px-2.5 py-1 rounded-md text-[11px] font-medium flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                  navigationMode === 'pan' ? 'bg-teal-400 text-slate-950 font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Move className="w-3.5 h-3.5" />
                <span>بالا / پایین</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onPanStep(0, 1)}
              title="جابجایی دوربین به بالا"
              aria-label="حرکت به بالا"
              className="min-w-[38px] min-h-[38px] md:min-w-[34px] md:min-h-[34px] flex items-center justify-center rounded-lg bg-[#0B111A] border border-slate-800 text-slate-300 hover:text-teal-300 hover:border-slate-700 cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onPanStep(0, -1)}
              title="جابجایی دوربین به پایین"
              aria-label="حرکت به پایین"
              className="min-w-[38px] min-h-[38px] md:min-w-[34px] md:min-h-[34px] flex items-center justify-center rounded-lg bg-[#0B111A] border border-slate-800 text-slate-300 hover:text-teal-300 hover:border-slate-700 cursor-pointer"
            >
              <ArrowDown className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onZoom('in')}
              title="بزرگ‌نمایی"
              aria-label="بزرگ‌نمایی"
              className="min-w-[38px] min-h-[38px] md:min-w-[34px] md:min-h-[34px] flex items-center justify-center rounded-lg bg-[#0B111A] border border-slate-800 text-slate-300 hover:text-teal-300 hover:border-slate-700 cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onZoom('out')}
              title="کوچک‌نمایی"
              aria-label="کوچک‌نمایی"
              className="min-w-[38px] min-h-[38px] md:min-w-[34px] md:min-h-[34px] flex items-center justify-center rounded-lg bg-[#0B111A] border border-slate-800 text-slate-300 hover:text-teal-300 hover:border-slate-700 cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onToggleAutoRotate}
              className={`min-h-[38px] md:min-h-[34px] px-2.5 py-1 rounded-lg border text-xs font-medium flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                autoRotate
                  ? 'bg-teal-500/20 border-teal-500/60 text-teal-200'
                  : 'bg-[#0B111A] border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">چرخش خودکار</span>
            </button>

            {hiddenCount > 0 && (
              <button
                type="button"
                onClick={onRestoreAllBones}
                className="min-h-[38px] md:min-h-[34px] px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/60 text-amber-200 text-xs font-medium flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>بازگردانی ({hiddenCount})</span>
              </button>
            )}

            <button
              type="button"
              onClick={onCaptureSnapshot}
              title="ذخیره تصویر اسلاید"
              className="min-h-[38px] md:min-h-[34px] px-2.5 py-1 rounded-lg bg-[#0B111A] border border-slate-800 text-xs font-medium text-slate-300 hover:text-white hover:border-slate-700 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span className="hidden md:inline">ذخیره تصویر</span>
            </button>
          </div>
        </div>

        {/* Section 1: Camera Presets & Selected-Bone 3D Angles */}
        {section === 'camera' && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 anatomy-scroll">
              {CAMERA_PRESETS.map((preset) => {
                const active = activeCameraPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectCameraPreset(preset.id)}
                    className={`min-h-[36px] md:min-h-[32px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-teal-400 text-slate-950 font-semibold'
                        : 'bg-[#0B111A] text-slate-300 border border-slate-800/80 hover:border-slate-600 hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {hasSelectedBone && (
              <div className="flex items-center gap-1.5 overflow-x-auto pt-1 border-t border-slate-800/70 anatomy-scroll">
                <span className="text-[11px] text-teal-300 font-medium whitespace-nowrap shrink-0">نمای استخوان انتخابی:</span>
                {BONE_VIEW_ANGLES.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => onFocusBoneAngle(v.id)}
                    className={`min-h-[32px] px-2.5 py-1 rounded-md text-[11px] whitespace-nowrap shrink-0 cursor-pointer ${
                      activeBoneViewAngle === v.id
                        ? 'bg-teal-400 text-slate-950 font-semibold'
                        : 'bg-[#0B111A] border border-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Section 2: Animations + Exploded View + Isolate Exploded Bone */}
        {section === 'motion' && (
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'idle', label: 'ایستاده' },
                  { id: 'breathing', label: 'تنفس' },
                  { id: 'articulation', label: 'حرکت مفاصل' },
                  { id: 'gait', label: 'راه رفتن' },
                ] as const
              ).map((anim) => (
                <button
                  key={anim.id}
                  type="button"
                  onClick={() => onChangeAnimationMode(anim.id)}
                  className={`min-h-[36px] md:min-h-[32px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    animationMode === anim.id
                      ? 'bg-teal-400 text-slate-950 font-semibold'
                      : 'bg-[#0B111A] text-slate-300 border border-slate-800 hover:text-white'
                  }`}
                >
                  {anim.label}
                </button>
              ))}

              {animationMode !== 'idle' && (
                <div className="flex items-center gap-1 mr-1 pr-2 border-r border-slate-800">
                  <button
                    type="button"
                    onClick={onToggleAnimationPaused}
                    title={animationPaused ? 'ادامه انیمیشن' : 'توقف موقت انیمیشن'}
                    className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg bg-[#0B111A] border border-slate-800 text-slate-200 hover:text-teal-300 cursor-pointer"
                  >
                    {animationPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  </button>
                  {[0.5, 1, 1.5].map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => onChangeAnimationSpeed(spd)}
                      className={`min-h-[32px] px-2 py-1 rounded-md font-mono-num text-[11px] cursor-pointer ${
                        animationSpeed === spd
                          ? 'bg-slate-800 text-teal-300 font-semibold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {spd}×
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[220px]">
              <div className="flex items-center gap-2 flex-1 min-w-[180px]">
                <label
                  htmlFor="explode-slider"
                  className="text-xs font-medium text-slate-300 flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <Layers className="w-3.5 h-3.5 text-teal-400" />
                  <span>تفکیک:</span>
                </label>
                <input
                  id="explode-slider"
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(explodeAmount * 100)}
                  onChange={(e) => onChangeExplodeAmount(Number(e.target.value) / 100)}
                  className="anatomy-slider flex-1"
                />
                <span className="font-mono-num text-xs text-teal-300 w-9 text-left shrink-0">
                  {Math.round(explodeAmount * 100)}%
                </span>
              </div>

              {hasSelectedBone && (
                <button
                  type="button"
                  onClick={onToggleIsolate}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    isolateSelected
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-teal-400/20 border border-teal-400/60 text-teal-200 hover:bg-teal-400 hover:text-slate-950'
                  }`}
                >
                  {isolateSelected ? 'بازگشت به کل اسکلت' : 'مشاهده تکی استخوان'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Section 3: Visual Material & Isolate */}
        {section === 'display' && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto anatomy-scroll">
              {(
                [
                  { id: 'natural', label: 'استخوان طبیعی' },
                  { id: 'regional', label: 'تفکیک رنگی نواحی' },
                  { id: 'xray', label: 'نمای اشعه ایکس' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onChangeVisualMode(mode.id)}
                  className={`min-h-[36px] md:min-h-[32px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    visualMode === mode.id
                      ? 'bg-teal-400 text-slate-950 font-semibold'
                      : 'bg-[#0B111A] text-slate-300 border border-slate-800 hover:text-white'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleIsolate}
              disabled={!hasSelectedBone}
              className={`min-h-[36px] md:min-h-[32px] px-3.5 py-1 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                !hasSelectedBone
                  ? 'bg-[#0B111A]/50 border-slate-800/50 text-slate-600 cursor-not-allowed'
                  : isolateSelected
                  ? 'bg-amber-400 border-amber-300 text-slate-950 font-semibold cursor-pointer'
                  : 'bg-[#0B111A] border-slate-800 text-slate-300 hover:text-white cursor-pointer'
              }`}
            >
              {isolateSelected ? 'نمایش همه استخوان‌ها' : 'نمایش تکی استخوان انتخابی'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
