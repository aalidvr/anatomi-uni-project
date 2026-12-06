import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Crosshair,
  Eye,
  EyeOff,
  HelpCircle,
  Layers,
  RotateCcw,
  Search,
  Stethoscope,
  X,
} from 'lucide-react';
import {
  BONE_MAP,
  BONE_NEIGHBORS,
  BONES_CATALOG,
  NURSING_QUIZ_QUESTIONS,
  REGIONS,
  TOTAL_BONE_COUNT,
  type BoneInfo,
  type BoneRegionId,
} from '../data/bonesData';
import { NURSING_MCQ_QUESTIONS, PRACTICAL_NURSING_LANDMARKS } from '../data/workshopData';
import type { BoneSide, BoneViewAngle } from '../three/SkeletonSceneManager';
import { LandmarksView } from './LandmarksView';
import type { ActivePanelTab } from './TopBar';
import { WorkshopView } from './WorkshopView';

export const BONE_VIEW_ANGLES: Array<{ id: BoneViewAngle; label: string }> = [
  { id: 'iso', label: 'سه‌رخ' },
  { id: 'anterior', label: 'قدامی' },
  { id: 'posterior', label: 'خلفی' },
  { id: 'lateral_r', label: 'راست' },
  { id: 'lateral_l', label: 'چپ' },
  { id: 'superior', label: 'فوقانی' },
  { id: 'inferior', label: 'تحتانی' },
];

interface SidePanelProps {
  activeTab: ActivePanelTab;
  onClose: () => void;
  onSelectTab: (tab: ActivePanelTab) => void;
  selectedBone: BoneInfo | null;
  selectedBoneSide?: BoneSide | null;
  onSelectBone: (boneId: string, focusCamera?: boolean) => void;
  onFocusSelectedBone: () => void;
  onFocusBoneAngle: (angle: BoneViewAngle) => void;
  activeBoneViewAngle: BoneViewAngle;
  isolateSelected: boolean;
  onToggleIsolate: () => void;
  hiddenBoneIds: string[];
  onHideBone: (boneId: string) => void;
  onHideNeighbors: (boneId: string) => void;
  onRestoreBone: (boneId: string) => void;
  onRestoreAllBones: () => void;
  studiedBoneIds: string[];
  onToggleStudied: (boneId: string) => void;
  quizIndex: number;
  quizResult: 'pending' | 'correct' | 'wrong';
  quizLastClickedId: string | null;
  quizScore: number;
  quizAnsweredCount: number;
  onNextQuizQuestion: () => void;
  onResetQuiz: () => void;
}

export const SidePanel: React.FC<SidePanelProps> = ({
  activeTab,
  onClose,
  onSelectTab,
  selectedBone,
  selectedBoneSide = null,
  onSelectBone,
  onFocusSelectedBone,
  onFocusBoneAngle,
  activeBoneViewAngle,
  isolateSelected,
  onToggleIsolate,
  hiddenBoneIds,
  onHideBone,
  onHideNeighbors,
  onRestoreBone,
  onRestoreAllBones,
  studiedBoneIds,
  onToggleStudied,
  quizIndex,
  quizResult,
  quizLastClickedId,
  quizScore,
  quizAnsweredCount,
  onNextQuizQuestion,
  onResetQuiz,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<BoneRegionId | 'all' | 'axial' | 'appendicular'>('all');
  const [studyFilter, setStudyFilter] = useState<'all' | 'unstudied' | 'studied'>('all');
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [showQuizHint, setShowQuizHint] = useState(false);

  // Multiple-choice clinical nursing quiz state
  const [quizSubMode, setQuizSubMode] = useState<'3d' | 'mcq'>('3d');
  const [mcqIndex, setMcqIndex] = useState(0);
  const [mcqSelectedOpt, setMcqSelectedOpt] = useState<number | null>(null);
  const [mcqScore, setMcqScore] = useState(0);
  const [mcqAnsweredCount, setMcqAnsweredCount] = useState(0);

  const studiedSet = useMemo(() => new Set(studiedBoneIds), [studiedBoneIds]);

  const filteredBones = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BONES_CATALOG.filter((b) => {
      if (studyFilter === 'studied' && !studiedSet.has(b.id)) return false;
      if (studyFilter === 'unstudied' && studiedSet.has(b.id)) return false;
      if (regionFilter === 'axial' && b.division !== 'axial') return false;
      if (regionFilter === 'appendicular' && b.division !== 'appendicular') return false;
      if (
        regionFilter !== 'all' &&
        regionFilter !== 'axial' &&
        regionFilter !== 'appendicular' &&
        b.region !== regionFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        b.persianName.toLowerCase().includes(q) ||
        b.latinName.toLowerCase().includes(q) ||
        b.englishName.toLowerCase().includes(q) ||
        b.regionLabel.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, regionFilter, studyFilter, studiedSet]);

  if (!activeTab) return null;

  const currentIdx = selectedBone ? BONES_CATALOG.findIndex((b) => b.id === selectedBone.id) : -1;
  const handlePrevBone = () => {
    if (currentIdx <= 0) {
      onSelectBone(BONES_CATALOG[BONES_CATALOG.length - 1].id, true);
    } else {
      onSelectBone(BONES_CATALOG[currentIdx - 1].id, true);
    }
  };
  const handleNextBone = () => {
    if (currentIdx === -1 || currentIdx >= BONES_CATALOG.length - 1) {
      onSelectBone(BONES_CATALOG[0].id, true);
    } else {
      onSelectBone(BONES_CATALOG[currentIdx + 1].id, true);
    }
  };

  const neighborCount = selectedBone
    ? (BONE_NEIGHBORS[selectedBone.id] ?? []).filter((nId) => !hiddenBoneIds.includes(nId)).length
    : 0;
  const boneNursingLandmarks = selectedBone
    ? PRACTICAL_NURSING_LANDMARKS.filter((lm) => lm.boneId === selectedBone.id)
    : [];
  const currentQuestion = NURSING_QUIZ_QUESTIONS[quizIndex];
  const wrongClickedBone = quizLastClickedId ? BONE_MAP[quizLastClickedId] : null;

  const isSelectedStudied = selectedBone ? studiedSet.has(selectedBone.id) : false;
  const currentMcq = NURSING_MCQ_QUESTIONS[mcqIndex];

  return (
    <aside
      aria-label="پنل اطلاعات استخوان‌شناسی"
      className={`fixed inset-x-0 bottom-0 z-40 rounded-t-2xl pb-safe md:inset-x-auto md:top-[84px] md:right-4 md:bottom-auto md:w-[412px] md:max-h-[calc(100dvh-210px)] md:rounded-xl flex flex-col bg-[#101826]/95 border border-slate-700/75 shadow-2xl overflow-hidden pointer-events-auto transition-[max-height] duration-200 ${
        mobileExpanded
          ? 'max-h-[82dvh]'
          : activeTab === 'quiz' && quizSubMode === '3d'
          ? 'max-h-[44dvh]'
          : 'max-h-[54dvh]'
      }`}
    >
      {/* Mobile Bottom Sheet Handle */}
      <div className="md:hidden pt-1.5 pb-0.5 flex justify-center shrink-0">
        <button
          type="button"
          onClick={() => setMobileExpanded((e) => !e)}
          aria-label={mobileExpanded ? 'کاهش ارتفاع پنل' : 'افزایش ارتفاع پنل'}
          className="px-6 py-1 flex items-center justify-center cursor-pointer"
        >
          <span className="w-10 h-1 rounded-full bg-slate-600/80" aria-hidden="true" />
        </button>
      </div>

      {/* Panel Header */}
      <div className="px-3.5 py-2 border-b border-slate-800/90 flex items-center justify-between gap-1.5 shrink-0">
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#0B111A] border border-slate-800/80 overflow-x-auto anatomy-scroll">
          <button
            type="button"
            onClick={() => onSelectTab('inspector')}
            className={`min-h-[36px] md:min-h-[30px] px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'inspector' ? 'bg-slate-800 text-teal-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            مشخصات
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('landmarks')}
            className={`min-h-[36px] md:min-h-[30px] px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'landmarks' ? 'bg-slate-800 text-teal-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            لندمارک‌ها
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('atlas')}
            className={`min-h-[36px] md:min-h-[30px] px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'atlas' ? 'bg-slate-800 text-teal-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            ۲۰۶ استخوان
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('workshop')}
            className={`min-h-[36px] md:min-h-[30px] px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'workshop' ? 'bg-slate-800 text-teal-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            کارگاه
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('quiz')}
            className={`min-h-[36px] md:min-h-[30px] px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'quiz' ? 'bg-slate-800 text-teal-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            آزمون
          </button>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => setMobileExpanded((e) => !e)}
            aria-label={mobileExpanded ? 'کوچک کردن پنل' : 'بزرگ کردن پنل'}
            className="md:hidden min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-teal-300 hover:bg-slate-800/80 transition-colors cursor-pointer"
          >
            {mobileExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنل"
            className="min-w-[38px] min-h-[38px] md:min-w-[32px] md:min-h-[32px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ======================== TAB 1: BONE INSPECTOR ======================== */}
      {activeTab === 'inspector' && (
        <div className="flex-1 overflow-y-auto p-3.5 md:p-4 anatomy-scroll space-y-4">
          {/* Hidden Bones Recovery Strip */}
          {hiddenBoneIds.length > 0 && (
            <div className="p-2.5 rounded-lg bg-amber-950/35 border border-amber-500/40 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-amber-200">
                  {hiddenBoneIds.length} استخوان حذف‌شده (مخفی)
                </span>
                <button
                  type="button"
                  onClick={onRestoreAllBones}
                  className="min-h-[34px] px-2.5 py-1 rounded-md bg-amber-400 text-slate-950 text-[11px] font-semibold hover:bg-amber-300 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>بازگردانی همه</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {hiddenBoneIds.map((hId) => {
                  const hb = BONE_MAP[hId];
                  if (!hb) return null;
                  return (
                    <button
                      key={hId}
                      type="button"
                      onClick={() => onRestoreBone(hId)}
                      className="px-2 py-1 rounded bg-[#0B111A] border border-amber-500/30 text-[11px] text-amber-100 hover:border-teal-400 hover:text-teal-200 flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3 h-3 text-teal-400" />
                      <span>{hb.persianName.split('/')[0].trim()}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {selectedBone ? (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span>{selectedBone.division === 'axial' ? 'اسکلت محوری' : 'اسکلت ضمیمه‌ای'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedBone.regionLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">{selectedBone.countInBody} عدد</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleStudied(selectedBone.id)}
                    className={`min-h-[28px] px-2.5 py-0.5 rounded-md text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer shrink-0 ${
                      isSelectedStudied
                        ? 'bg-emerald-500/20 border border-emerald-400/60 text-emerald-300'
                        : 'bg-[#0B111A] border border-slate-700 text-slate-300 hover:border-emerald-400/50 hover:text-emerald-200'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                    <span>{isSelectedStudied ? 'مرور شد' : 'نشان مرور'}</span>
                  </button>
                </div>

                <h2 className="text-base md:text-lg font-bold text-slate-100 leading-snug">
                  {selectedBone.persianName}
                  {selectedBoneSide === 'right'
                    ? ' (سمت راست)'
                    : selectedBoneSide === 'left'
                    ? ' (سمت چپ)'
                    : ''}
                </h2>

                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                  <span className="font-latin font-semibold text-teal-300">
                    {selectedBone.latinName}
                    {selectedBoneSide === 'right'
                      ? ' · Dexter'
                      : selectedBoneSide === 'left'
                      ? ' · Sinister'
                      : ''}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">
                    /
                  </span>
                  <span className="font-latin text-slate-400">{selectedBone.englishName}</span>
                </div>

                <p className="mt-1.5 text-xs text-slate-400">
                  نوع استخوان: <span className="text-slate-200 font-medium">{selectedBone.boneType}</span>
                </p>
              </div>

              {/* Primary Focus & Single-Bone Isolation */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onToggleIsolate}
                  className={`min-h-[42px] px-3 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    isolateSelected
                      ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                      : 'bg-teal-400 text-slate-950 hover:bg-teal-300'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{isolateSelected ? 'بازگشت به کل اسکلت' : 'نمایش تکی و زوم'}</span>
                </button>
                <button
                  type="button"
                  onClick={onFocusSelectedBone}
                  className="min-h-[42px] px-3 py-2 rounded-lg bg-[#0B111A] border border-slate-700/80 text-slate-100 hover:border-teal-400 text-xs font-medium transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Crosshair className="w-3.5 h-3.5 text-teal-400" />
                  <span>زوم روی استخوان</span>
                </button>
              </div>

              {/* Dissection Controls: Hide Self or Adjacent Neighbors */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onHideBone(selectedBone.id)}
                  className="min-h-[40px] px-2.5 py-2 rounded-lg bg-[#0B111A] border border-rose-500/40 text-rose-200 hover:bg-rose-950/50 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <EyeOff className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  <span>حذف این استخوان</span>
                </button>
                <button
                  type="button"
                  onClick={() => onHideNeighbors(selectedBone.id)}
                  disabled={neighborCount === 0}
                  className={`min-h-[40px] px-2.5 py-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 ${
                    neighborCount === 0
                      ? 'bg-[#0B111A]/50 border-slate-800 text-slate-600 cursor-not-allowed'
                      : 'bg-[#0B111A] border-amber-500/40 text-amber-200 hover:bg-amber-950/40 cursor-pointer'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>حذف کنارش ({neighborCount})</span>
                </button>
              </div>

              {/* 6-Angle 3D Views for Selected / Isolated Bone */}
              <div className="p-2.5 rounded-lg bg-[#0B111A] border border-slate-800/80 space-y-2">
                <p className="text-[11px] font-semibold text-slate-300">نماهای سه‌بعدی این استخوان:</p>
                <div className="flex flex-wrap gap-1.5">
                  {BONE_VIEW_ANGLES.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => onFocusBoneAngle(v.id)}
                      className={`min-h-[34px] px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                        activeBoneViewAngle === v.id
                          ? 'bg-teal-400 text-slate-950 font-semibold'
                          : 'bg-slate-800/80 text-slate-300 hover:text-white'
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/80">
                <h3 className="text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-teal-400" />
                  <span>توصیف آناتومیک</span>
                </h3>
                <p className="text-xs leading-6 text-slate-300">{selectedBone.description}</p>
              </div>

              <div className="pt-3 border-t border-slate-800/80">
                <h3 className="text-xs font-semibold text-slate-300 mb-2">لندمارک‌ها و برجستگی‌های کلیدی</h3>
                <ul className="space-y-1.5">
                  {selectedBone.landmarks.map((lm) => (
                    <li key={lm} className="text-xs text-slate-300 flex items-start gap-2 leading-5">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-teal-400 shrink-0" aria-hidden="true" />
                      <span>{lm}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-lg bg-[#0D1E26] border border-teal-500/30">
                <h3 className="text-xs font-semibold text-teal-300 mb-1.5 flex items-center gap-1.5">
                  <Stethoscope className="w-3.5 h-3.5" />
                  <span>نکته بالینی و مراقبت پرستاری</span>
                </h3>
                <p className="text-xs leading-6 text-slate-200">{selectedBone.nursingNotes}</p>
              </div>

              {boneNursingLandmarks.length > 0 && (
                <div className="p-3.5 rounded-lg bg-[#0B1722] border border-amber-500/35 space-y-2.5">
                  <h3 className="text-xs font-bold text-amber-300">نقاط عملی پرستاری روی این استخوان</h3>
                  <div className="space-y-2">
                    {boneNursingLandmarks.map((lm) => (
                      <div key={lm.id} className="p-2.5 rounded-lg bg-[#0B111A] border border-slate-800/90 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-100">{lm.title}</span>
                          <span className="text-[10px] text-teal-300 shrink-0">{lm.procedureTag}</span>
                        </div>
                        <p className="text-[11px] text-amber-200 leading-5">لمس: {lm.palpationTip}</p>
                        <p className="text-[11px] text-slate-300 leading-5">{lm.nursingApplication}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={handlePrevBone}
                  className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#0B111A] border border-slate-800 text-xs text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                  <span>استخوان قبلی</span>
                </button>
                <span className="font-mono-num text-xs text-slate-500">
                  {currentIdx + 1} / {BONES_CATALOG.length}
                </span>
                <button
                  type="button"
                  onClick={handleNextBone}
                  className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#0B111A] border border-slate-800 text-xs text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  <span>استخوان بعدی</span>
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="py-6 text-center space-y-3">
              <p className="text-sm font-medium text-slate-200">هیچ استخوانی انتخاب نشده است</p>
              <p className="text-xs leading-6 text-slate-400">
                روی هر استخوان در مدل سه‌بعدی ضربه بزنید تا با نور برجسته شود و مشخصات، لندمارک‌های پرستاری و نماهای
                سه‌بعدی آن نمایش داده شود.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onSelectTab('landmarks')}
                  className="min-h-[40px] px-3.5 py-2 rounded-lg bg-teal-400 text-slate-950 text-xs font-semibold hover:bg-teal-300 transition-colors cursor-pointer"
                >
                  لندمارک‌های بالینی پرستاری
                </button>
                <button
                  type="button"
                  onClick={() => onSelectTab('atlas')}
                  className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#0B111A] border border-slate-700 text-slate-200 text-xs font-medium hover:border-slate-500 transition-colors cursor-pointer"
                >
                  فهرست ۲۰۶ استخوان
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================== TAB 1.5: CLINICAL NURSING LANDMARKS ======================== */}
      {activeTab === 'landmarks' && (
        <LandmarksView
          selectedBoneId={selectedBone?.id ?? null}
          onSelectBoneAndFocus={(boneId) => {
            if (hiddenBoneIds.includes(boneId)) onRestoreBone(boneId);
            onSelectBone(boneId, true);
            if (typeof window !== 'undefined' && window.innerWidth < 768) {
              onClose();
            }
          }}
        />
      )}

      {/* ======================== TAB 2: FULL 206-BONE DIRECTORY ======================== */}
      {activeTab === 'atlas' && (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="p-3.5 border-b border-slate-800/80 space-y-2.5 shrink-0">
            <div className="flex items-center justify-between text-xs text-slate-400 gap-2">
              <span>مجموع استخوان‌های انسان: {TOTAL_BONE_COUNT}</span>
              <span className="font-mono-num text-emerald-300 font-semibold">
                مرور: {studiedBoneIds.length} / {BONES_CATALOG.length}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-800/90 overflow-hidden">
              <div
                className="h-full bg-emerald-400 transition-all duration-300"
                style={{ width: `${Math.round((studiedBoneIds.length / BONES_CATALOG.length) * 100)}%` }}
              />
            </div>

            {hiddenBoneIds.length > 0 && (
              <button
                type="button"
                onClick={onRestoreAllBones}
                className="w-full min-h-[36px] px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>بازگردانی {hiddenBoneIds.length} استخوان حذف‌شده</span>
              </button>
            )}

            <div className="flex items-center gap-1.5">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="جستجو به فارسی، لاتین (مثل Femur)..."
                  className="w-full pr-9 pl-3 py-2 rounded-lg bg-[#0B111A] border border-slate-800 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
                />
              </div>
              <div className="flex items-center p-0.5 rounded-lg bg-[#0B111A] border border-slate-800 shrink-0">
                {(
                  [
                    { id: 'all', label: 'همه' },
                    { id: 'unstudied', label: 'نخوانده' },
                    { id: 'studied', label: 'مرور' },
                  ] as const
                ).map((sf) => (
                  <button
                    key={sf.id}
                    type="button"
                    onClick={() => setStudyFilter(sf.id)}
                    className={`min-h-[30px] px-2 py-1 rounded text-[10px] font-medium cursor-pointer ${
                      studyFilter === sf.id ? 'bg-slate-800 text-emerald-300' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {sf.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 anatomy-scroll">
              <button
                type="button"
                onClick={() => setRegionFilter('all')}
                className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs whitespace-nowrap shrink-0 cursor-pointer ${
                  regionFilter === 'all' ? 'bg-teal-400 text-slate-950 font-semibold' : 'bg-[#0B111A] text-slate-400 hover:text-white'
                }`}
              >
                همه
              </button>
              <button
                type="button"
                onClick={() => setRegionFilter('axial')}
                className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs whitespace-nowrap shrink-0 cursor-pointer ${
                  regionFilter === 'axial' ? 'bg-teal-400 text-slate-950 font-semibold' : 'bg-[#0B111A] text-slate-400 hover:text-white'
                }`}
              >
                محوری (۸۰)
              </button>
              <button
                type="button"
                onClick={() => setRegionFilter('appendicular')}
                className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs whitespace-nowrap shrink-0 cursor-pointer ${
                  regionFilter === 'appendicular'
                    ? 'bg-teal-400 text-slate-950 font-semibold'
                    : 'bg-[#0B111A] text-slate-400 hover:text-white'
                }`}
              >
                ضمیمه‌ای (۱۲۶)
              </button>
              {REGIONS.map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => setRegionFilter(reg.id)}
                  className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs whitespace-nowrap shrink-0 cursor-pointer ${
                    regionFilter === reg.id
                      ? 'bg-teal-400 text-slate-950 font-semibold'
                      : 'bg-[#0B111A] text-slate-400 hover:text-white'
                  }`}
                >
                  {reg.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1 anatomy-scroll">
            {filteredBones.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">موردی با این عنوان یافت نشد.</p>
            ) : (
              filteredBones.map((bone) => {
                const isSelected = selectedBone?.id === bone.id;
                const isHidden = hiddenBoneIds.includes(bone.id);
                const isStudied = studiedSet.has(bone.id);
                return (
                  <div
                    key={bone.id}
                    className={`flex items-center gap-1 rounded-lg border transition-colors ${
                      isSelected
                        ? 'bg-teal-500/15 border-teal-400/60'
                        : 'bg-transparent border-transparent hover:bg-slate-800/60 hover:border-slate-800'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onToggleStudied(bone.id)}
                      title={isStudied ? 'حذف نشان مرور' : 'علامت‌گذاری به عنوان مرور شده'}
                      aria-label={isStudied ? 'حذف نشان مرور' : 'نشان مرور'}
                      className={`min-w-[34px] min-h-[38px] flex items-center justify-center rounded-lg cursor-pointer shrink-0 ${
                        isStudied ? 'text-emerald-400' : 'text-slate-600 hover:text-emerald-300'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (isHidden) onRestoreBone(bone.id);
                        onSelectBone(bone.id, true);
                        if (typeof window !== 'undefined' && window.innerWidth < 768) {
                          onClose();
                        } else {
                          onSelectTab('inspector');
                        }
                      }}
                      className="flex-1 text-right px-2 py-2.5 cursor-pointer min-w-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-semibold truncate ${isHidden ? 'text-slate-500 line-through' : 'text-slate-100'}`}>
                          {bone.persianName}
                        </span>
                        <span className="font-mono-num text-[11px] text-slate-400 shrink-0">{bone.countInBody}×</span>
                      </div>
                      <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                        <span className="font-latin text-teal-300/90 truncate">{bone.latinName}</span>
                        <span className="shrink-0">{bone.regionLabel}</span>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => (isHidden ? onRestoreBone(bone.id) : onHideBone(bone.id))}
                      title={isHidden ? 'نمایش دوباره' : 'حذف از صحنه'}
                      aria-label={isHidden ? `نمایش ${bone.persianName}` : `حذف ${bone.persianName}`}
                      className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-slate-400 hover:text-amber-300 cursor-pointer shrink-0"
                    >
                      {isHidden ? <Eye className="w-4 h-4 text-amber-300" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ======================== TAB 3: UNIVERSITY NURSING WORKSHOP ======================== */}
      {activeTab === 'workshop' && (
        <WorkshopView
          onSelectBoneAndFocus={(boneId) => {
            if (hiddenBoneIds.includes(boneId)) onRestoreBone(boneId);
            onSelectBone(boneId, true);
            if (typeof window !== 'undefined' && window.innerWidth < 768) {
              onClose();
            }
          }}
        />
      )}

      {/* ======================== TAB 4: NURSING QUIZ (3D INTERACTIVE + CLINICAL MCQ) ======================== */}
      {activeTab === 'quiz' && (
        <div className="flex-1 overflow-y-auto p-3.5 md:p-4 space-y-3.5 anatomy-scroll">
          {/* Sub-mode switcher */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#0B111A] border border-slate-800/90">
            <button
              type="button"
              onClick={() => setQuizSubMode('3d')}
              className={`min-h-[34px] px-2 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                quizSubMode === '3d' ? 'bg-teal-400 text-slate-950 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              آزمون ۳بعدی روی اسکلت
            </button>
            <button
              type="button"
              onClick={() => setQuizSubMode('mcq')}
              className={`min-h-[34px] px-2 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                quizSubMode === 'mcq' ? 'bg-teal-400 text-slate-950 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              تست چندگزینه‌ای بالینی
            </button>
          </div>

          {quizSubMode === '3d' ? (
            <>
              <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800/80">
                <span>انتخاب مستقیم استخوان</span>
                <span className="font-mono-num text-teal-300 font-semibold">
                  امتیاز: {quizScore} / {quizAnsweredCount} · سؤال {quizIndex + 1} از {NURSING_QUIZ_QUESTIONS.length}
                </span>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-medium text-slate-100 leading-7">{currentQuestion.question}</p>

                {quizResult === 'pending' && (
                  <p className="text-xs text-teal-300 bg-teal-950/40 border border-teal-500/30 rounded-lg px-3 py-2">
                    مستقیماً روی استخوان مورد نظر در اسکلت سه‌بعدی ضربه بزنید.
                  </p>
                )}

                <div>
                  <button
                    type="button"
                    onClick={() => setShowQuizHint((prev) => !prev)}
                    className="min-h-[36px] text-xs text-slate-400 hover:text-teal-300 flex items-center gap-1.5 cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>{showQuizHint ? 'مخفی‌سازی راهنما' : 'نمایش راهنمای بالینی'}</span>
                  </button>
                  {showQuizHint && (
                    <p className="mt-1.5 text-xs text-amber-200 bg-amber-950/30 border border-amber-500/30 rounded-lg p-2.5 leading-5">
                      {currentQuestion.hint}
                    </p>
                  )}
                </div>

                {quizResult === 'correct' && (
                  <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/40 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>پاسخ صحیح است</span>
                    </div>
                    <p className="text-xs leading-6 text-slate-200">{currentQuestion.clinicalRationale}</p>
                  </div>
                )}

                {quizResult === 'wrong' && (
                  <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-500/40 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-300">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>
                        انتخاب نادرست ({wrongClickedBone ? wrongClickedBone.persianName : 'نامشخص'}) — دوباره تلاش کنید
                      </span>
                    </div>
                  </div>
                )}

                <div className="pt-2 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowQuizHint(false);
                      onNextQuizQuestion();
                    }}
                    className="min-h-[42px] flex-1 px-4 py-2 rounded-lg bg-teal-400 text-slate-950 text-xs font-semibold hover:bg-teal-300 transition-colors cursor-pointer"
                  >
                    {quizIndex + 1 >= NURSING_QUIZ_QUESTIONS.length ? 'سؤال اول' : 'سؤال بعدی'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowQuizHint(false);
                      onResetQuiz();
                    }}
                    className="min-h-[42px] px-3 py-2 rounded-lg bg-[#0B111A] border border-slate-800 text-xs text-slate-300 hover:text-white cursor-pointer"
                  >
                    شروع مجدد
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800/80">
                <span>آزمون تستی پرستاری بالینی</span>
                <span className="font-mono-num text-teal-300 font-semibold">
                  نمره: {mcqScore} / {mcqAnsweredCount} · سؤال {mcqIndex + 1} از {NURSING_MCQ_QUESTIONS.length}
                </span>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-medium text-slate-100 leading-7">{currentMcq.question}</p>

                <div className="space-y-2">
                  {currentMcq.options.map((opt, idx) => {
                    const isPicked = mcqSelectedOpt === idx;
                    const isAnswered = mcqSelectedOpt !== null;
                    const isCorrectOpt = idx === currentMcq.correctIndex;
                    let cls =
                      'bg-[#0B111A] border-slate-800 text-slate-200 hover:border-teal-400/70';
                    if (isAnswered) {
                      if (isCorrectOpt) {
                        cls = 'bg-emerald-950/50 border-emerald-400/70 text-emerald-200 font-semibold';
                      } else if (isPicked) {
                        cls = 'bg-rose-950/50 border-rose-400/70 text-rose-200';
                      } else {
                        cls = 'bg-[#0B111A]/60 border-slate-800/60 text-slate-500';
                      }
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => {
                          setMcqSelectedOpt(idx);
                          setMcqAnsweredCount((c) => c + 1);
                          if (idx === currentMcq.correctIndex) {
                            setMcqScore((s) => s + 1);
                          }
                        }}
                        className={`w-full text-right px-3 py-2.5 rounded-lg border text-xs leading-5 transition-colors flex items-start gap-2 cursor-pointer ${cls}`}
                      >
                        <span className="font-mono-num text-teal-300 shrink-0">{idx + 1}.</span>
                        <span className="flex-1">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {mcqSelectedOpt !== null && (
                  <div className="p-3 rounded-lg bg-[#0D1E26] border border-teal-500/35 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-semibold flex items-center gap-1 ${
                          mcqSelectedOpt === currentMcq.correctIndex ? 'text-emerald-300' : 'text-amber-300'
                        }`}
                      >
                        {mcqSelectedOpt === currentMcq.correctIndex ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>پاسخ صحیح</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-4 h-4" />
                            <span>نکته تصحیح بالینی</span>
                          </>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (hiddenBoneIds.includes(currentMcq.relatedBoneId)) {
                            onRestoreBone(currentMcq.relatedBoneId);
                          }
                          onSelectBone(currentMcq.relatedBoneId, true);
                          if (typeof window !== 'undefined' && window.innerWidth < 768) {
                            onClose();
                          }
                        }}
                        className="px-2 py-1 rounded bg-teal-400/15 border border-teal-400/50 text-teal-200 text-[11px] font-medium hover:bg-teal-400 hover:text-slate-950 transition-colors cursor-pointer"
                      >
                        مشاهده در مدل ۳بعدی
                      </button>
                    </div>
                    <p className="text-xs leading-6 text-slate-200">{currentMcq.rationale}</p>
                  </div>
                )}

                <div className="pt-1 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMcqSelectedOpt(null);
                      setMcqIndex((prev) => (prev + 1) % NURSING_MCQ_QUESTIONS.length);
                    }}
                    className="min-h-[42px] flex-1 px-4 py-2 rounded-lg bg-teal-400 text-slate-950 text-xs font-semibold hover:bg-teal-300 transition-colors cursor-pointer"
                  >
                    {mcqIndex + 1 >= NURSING_MCQ_QUESTIONS.length ? 'شروع مجدد سوالات' : 'سؤال بعدی'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMcqIndex(0);
                      setMcqSelectedOpt(null);
                      setMcqScore(0);
                      setMcqAnsweredCount(0);
                    }}
                    className="min-h-[42px] px-3 py-2 rounded-lg bg-[#0B111A] border border-slate-800 text-xs text-slate-300 hover:text-white cursor-pointer"
                  >
                    ریست
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </aside>
  );
};
