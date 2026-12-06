import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bone,
  BookOpen,
  ClipboardCheck,
  Eye,
  EyeOff,
  GraduationCap,
  Layers,
  Maximize2,
  Move,
  Rotate3d,
  RotateCcw,
  Stethoscope,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { BottomDock } from './components/BottomDock';
import { BONE_VIEW_ANGLES, SidePanel } from './components/SidePanel';
import { TopBar, type ActivePanelTab } from './components/TopBar';
import { BONE_MAP, BONE_NEIGHBORS, NURSING_QUIZ_QUESTIONS, type BoneRegionId } from './data/bonesData';
import {
  SkeletonSceneManager,
  type AnimationMode,
  type BoneSide,
  type BoneViewAngle,
  type NavigationMode,
  type ScreenAnchor,
  type VisualStyleMode,
} from './three/SkeletonSceneManager';

const formatSideFa = (side: BoneSide | null): string =>
  side === 'right' ? ' (سمت راست)' : side === 'left' ? ' (سمت چپ)' : '';

const formatSideLatin = (side: BoneSide | null): string =>
  side === 'right' ? ' · Dexter' : side === 'left' ? ' · Sinister' : '';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<SkeletonSceneManager | null>(null);

  const [selectedBoneId, setSelectedBoneId] = useState<string | null>(null);
  const [selectedBoneSide, setSelectedBoneSide] = useState<BoneSide | null>(null);
  const [hoveredBoneId, setHoveredBoneId] = useState<string | null>(null);
  const [hoveredBoneSide, setHoveredBoneSide] = useState<BoneSide | null>(null);
  const [projectedAnchor, setProjectedAnchor] = useState<ScreenAnchor | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);

  const [activeTab, setActiveTab] = useState<ActivePanelTab>(null);
  const [presentationMode, setPresentationMode] = useState(false);
  const [showQuickGuide, setShowQuickGuide] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );
  const [studiedBoneIds, setStudiedBoneIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('osteology_studied_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((x) => typeof x === 'string');
      }
    } catch {
      // Ignore storage access issues
    }
    return [];
  });

  const [visualMode, setVisualMode] = useState<VisualStyleMode>('natural');
  const [isolateSelected, setIsolateSelected] = useState(false);
  const [hiddenBoneIds, setHiddenBoneIds] = useState<string[]>([]);
  const [navigationMode, setNavigationMode] = useState<NavigationMode>('rotate');
  const [activeBoneViewAngle, setActiveBoneViewAngle] = useState<BoneViewAngle>('iso');
  const [animationMode, setAnimationMode] = useState<AnimationMode>('breathing');
  const [animationPaused, setAnimationPaused] = useState(false);
  const [animationSpeed, setAnimationSpeed] = useState(1.0);
  const [autoRotate, setAutoRotate] = useState(false);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [activeCameraPreset, setActiveCameraPreset] = useState<string>('full');

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizResult, setQuizResult] = useState<'pending' | 'correct' | 'wrong'>('pending');
  const [quizLastClickedId, setQuizLastClickedId] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAnsweredCount, setQuizAnsweredCount] = useState(0);

  const activeTabRef = useRef<ActivePanelTab>(activeTab);
  activeTabRef.current = activeTab;
  const quizIndexRef = useRef(quizIndex);
  quizIndexRef.current = quizIndex;
  const quizResultRef = useRef(quizResult);
  quizResultRef.current = quizResult;
  const presentationModeRef = useRef(presentationMode);
  presentationModeRef.current = presentationMode;

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const manager = new SkeletonSceneManager(container, {
      onSelectBone: (boneId, side) => {
        setSelectedBoneId(boneId);
        setSelectedBoneSide(boneId ? side ?? 'midline' : null);
        setActiveBoneViewAngle('iso');

        if (boneId && activeTabRef.current === 'quiz') {
          const targetQ = NURSING_QUIZ_QUESTIONS[quizIndexRef.current];
          setQuizLastClickedId(boneId);
          const isMatch = boneId === targetQ.targetBoneId || Boolean(targetQ.acceptedBoneIds?.includes(boneId));
          if (quizResultRef.current !== 'correct') {
            if (isMatch) {
              setQuizResult('correct');
              setQuizScore((s) => s + 1);
              setQuizAnsweredCount((c) => c + 1);
            } else {
              setQuizResult('wrong');
              if (quizResultRef.current === 'pending') {
                setQuizAnsweredCount((c) => c + 1);
              }
            }
          }
          return;
        }

        if (boneId && !presentationModeRef.current) {
          // On desktop open inspector automatically; on mobile keep 3D view clear & show interactive callout
          if (window.innerWidth >= 768) {
            setActiveTab('inspector');
          }
        }
      },
      onHoverBone: (boneId, side) => {
        setHoveredBoneId(boneId);
        setHoveredBoneSide(boneId ? side ?? 'midline' : null);
      },
      onProjectedAnchor: (anchor) => {
        setProjectedAnchor(anchor);
      },
      onContextLost: (lost) => {
        setContextLost(lost);
      },
      onReady: () => {
        setSceneReady(true);
      },
    });

    sceneRef.current = manager;

    return () => {
      manager.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('osteology_studied_v1', JSON.stringify(studiedBoneIds));
    } catch {
      // Ignore storage quota / privacy errors
    }
  }, [studiedBoneIds]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H' || e.key === 'ا') {
        setPresentationMode((prev) => {
          const next = !prev;
          setDockCollapsed(next);
          if (next) setActiveTab(null);
          return next;
        });
      } else if (e.key === 'Escape') {
        setSelectedBoneId(null);
        setSelectedBoneSide(null);
        setIsolateSelected(false);
        sceneRef.current?.setIsolateSelected(false);
        sceneRef.current?.setSelectedBone(null, false);
      } else if (e.key === 'r' || e.key === 'R') {
        setActiveCameraPreset('full');
        sceneRef.current?.focusRegion('full');
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        sceneRef.current?.panStep(0, 1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        sceneRef.current?.panStep(0, -1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSelectBoneFromUI = useCallback((boneId: string, focusCamera = true) => {
    setSelectedBoneId(boneId);
    setSelectedBoneSide(null);
    setActiveBoneViewAngle('iso');
    sceneRef.current?.setSelectedBone(boneId, focusCamera);
  }, []);

  const handleResetCamera = useCallback(() => {
    setActiveCameraPreset('full');
    setIsolateSelected(false);
    sceneRef.current?.setIsolateSelected(false);
    sceneRef.current?.focusRegion('full');
  }, []);

  const handleTogglePresentationMode = useCallback(() => {
    setPresentationMode((prev) => {
      const next = !prev;
      setDockCollapsed(next);
      if (next) {
        setActiveTab(null);
      }
      return next;
    });
  }, []);

  const handleChangeVisualMode = useCallback((mode: VisualStyleMode) => {
    setVisualMode(mode);
    sceneRef.current?.setVisualMode(mode);
  }, []);

  const handleToggleIsolate = useCallback(() => {
    setIsolateSelected((prev) => {
      const next = !prev;
      if (next) setActiveBoneViewAngle('iso');
      sceneRef.current?.setIsolateSelected(next);
      return next;
    });
  }, []);

  const handleHideBone = useCallback(
    (boneId: string) => {
      setHiddenBoneIds((prev) => {
        if (prev.includes(boneId)) return prev;
        const next = [...prev, boneId];
        sceneRef.current?.setHiddenBones(next);
        return next;
      });
      if (selectedBoneId === boneId) {
        setIsolateSelected(false);
        sceneRef.current?.setIsolateSelected(false);
        setSelectedBoneId(null);
        setSelectedBoneSide(null);
        sceneRef.current?.setSelectedBone(null, false);
      }
    },
    [selectedBoneId],
  );

  const handleHideNeighbors = useCallback((boneId: string) => {
    const neighbors = (BONE_NEIGHBORS[boneId] ?? []).filter((nId) => nId !== boneId);
    if (neighbors.length === 0) return;
    setHiddenBoneIds((prev) => {
      const merged = Array.from(new Set([...prev, ...neighbors]));
      sceneRef.current?.setHiddenBones(merged);
      return merged;
    });
  }, []);

  const handleRestoreBone = useCallback((boneId: string) => {
    setHiddenBoneIds((prev) => {
      const next = prev.filter((id) => id !== boneId);
      sceneRef.current?.setHiddenBones(next);
      return next;
    });
  }, []);

  const handleRestoreAllBones = useCallback(() => {
    setHiddenBoneIds([]);
    sceneRef.current?.setHiddenBones([]);
  }, []);

  const handleToggleStudied = useCallback((boneId: string) => {
    setStudiedBoneIds((prev) =>
      prev.includes(boneId) ? prev.filter((id) => id !== boneId) : [...prev, boneId],
    );
  }, []);

  const handleChangeNavigationMode = useCallback((mode: NavigationMode) => {
    setNavigationMode(mode);
    sceneRef.current?.setNavigationMode(mode);
  }, []);

  const handlePanStep = useCallback((dx: number, dy: number) => {
    sceneRef.current?.panStep(dx, dy);
  }, []);

  const handleFocusBoneAngle = useCallback(
    (angle: BoneViewAngle) => {
      if (!selectedBoneId) return;
      setActiveBoneViewAngle(angle);
      sceneRef.current?.focusOnBone(selectedBoneId, angle);
    },
    [selectedBoneId],
  );

  const handleChangeAnimationMode = useCallback((mode: AnimationMode) => {
    setAnimationMode(mode);
    setAnimationPaused(false);
    sceneRef.current?.setAnimationPaused(false);
    sceneRef.current?.setAnimationMode(mode);
  }, []);

  const handleToggleAnimationPaused = useCallback(() => {
    setAnimationPaused((prev) => {
      const next = !prev;
      sceneRef.current?.setAnimationPaused(next);
      return next;
    });
  }, []);

  const handleChangeAnimationSpeed = useCallback((speed: number) => {
    setAnimationSpeed(speed);
    sceneRef.current?.setAnimationSpeed(speed);
  }, []);

  const handleToggleAutoRotate = useCallback(() => {
    setAutoRotate((prev) => {
      const next = !prev;
      sceneRef.current?.setAutoRotate(next);
      return next;
    });
  }, []);

  const handleChangeExplode = useCallback((val: number) => {
    setExplodeAmount(val);
    sceneRef.current?.setExplodeAmount(val);
  }, []);

  const handleSelectCameraPreset = useCallback((preset: BoneRegionId | 'full' | 'lateral' | 'posterior') => {
    setActiveCameraPreset(preset);
    sceneRef.current?.focusRegion(preset);
  }, []);

  const handleZoom = useCallback((dir: 'in' | 'out') => {
    sceneRef.current?.zoomStep(dir);
  }, []);

  const handleCaptureSnapshot = useCallback(() => {
    if (!sceneRef.current) return;
    const url = sceneRef.current.captureSnapshotDataUrl();
    const link = document.createElement('a');
    link.href = url;
    link.download = `human-skeleton-${selectedBoneId ?? 'full'}.png`;
    link.click();
  }, [selectedBoneId]);

  const handleNextQuizQuestion = useCallback(() => {
    setQuizIndex((prev) => (prev + 1) % NURSING_QUIZ_QUESTIONS.length);
    setQuizResult('pending');
    setQuizLastClickedId(null);
    setSelectedBoneId(null);
    setSelectedBoneSide(null);
    sceneRef.current?.setSelectedBone(null, false);
    sceneRef.current?.focusRegion('full');
  }, []);

  const handleResetQuiz = useCallback(() => {
    setQuizIndex(0);
    setQuizResult('pending');
    setQuizLastClickedId(null);
    setQuizScore(0);
    setQuizAnsweredCount(0);
    setSelectedBoneId(null);
    setSelectedBoneSide(null);
    sceneRef.current?.setSelectedBone(null, false);
    sceneRef.current?.focusRegion('full');
  }, []);

  const selectedBone = selectedBoneId ? BONE_MAP[selectedBoneId] ?? null : null;
  const hoveredBone = hoveredBoneId ? BONE_MAP[hoveredBoneId] ?? null : null;
  const availableNeighborCount = selectedBone
    ? (BONE_NEIGHBORS[selectedBone.id] ?? []).filter((nId) => !hiddenBoneIds.includes(nId)).length
    : 0;

  return (
    <main className="fixed inset-0 w-full h-full overflow-hidden bg-[#0B111A] select-none">
      {/* Isolated WebGL Mount Container */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 w-full h-full z-0"
        aria-label="نمای سه‌بعدی تعاملی اسکلت انسان"
      />

      {/* Non-blocking Initial Scene Readiness Indicator */}
      {!sceneReady && !contextLost && (
        <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center">
          <div className="px-4 py-2.5 rounded-xl bg-[#101826]/95 border border-teal-500/40 shadow-2xl flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-pulse" aria-hidden="true" />
            <span className="text-xs font-medium text-slate-200">در حال آماده‌سازی مدل سه‌بعدی...</span>
          </div>
        </div>
      )}

      {/* WebGL Context Lost Fallback */}
      {contextLost && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#0B111A]/95 p-6 text-center">
          <div className="max-w-md space-y-2 rounded-xl bg-[#101826] border border-slate-700 p-6">
            <h2 className="text-base font-bold text-slate-100">وقفه‌ی موقت در پردازش گرافیکی WebGL</h2>
            <p className="text-xs leading-6 text-slate-400">
              ارتباط با موتور سه‌بعدی مرورگر قطع شده است. در حال بازیابی خودکار تصویر هستیم؛ در صورت ادامه، صفحه را
              تازه‌سازی کنید.
            </p>
          </div>
        </div>
      )}

      {/* Top Navigation Bar + Academic Attribution */}
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onResetCamera={handleResetCamera}
        presentationMode={presentationMode}
        onTogglePresentationMode={handleTogglePresentationMode}
      />

      {/* Single-Bone 3D Inspection Angle Bar (Visible when isolated on desktop & mobile) */}
      {isolateSelected && selectedBone && !presentationMode && (
        <div className="fixed top-[78px] md:top-[84px] left-1/2 -translate-x-1/2 z-20 max-w-[94vw] pointer-events-auto">
          <div className="px-2.5 py-1.5 rounded-xl bg-[#0F1724]/95 border border-amber-400/50 shadow-xl flex items-center gap-1.5 overflow-x-auto anatomy-scroll">
            <span className="text-[11px] font-bold text-amber-300 whitespace-nowrap shrink-0 pl-1">
              نمای تکی: {selectedBone.persianName.split('(')[0].trim()}
            </span>
            {BONE_VIEW_ANGLES.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => handleFocusBoneAngle(v.id)}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  activeBoneViewAngle === v.id
                    ? 'bg-teal-400 text-slate-950 font-semibold'
                    : 'bg-[#0B111A] text-slate-200 hover:text-teal-300'
                }`}
              >
                {v.label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleToggleIsolate}
              className="min-h-[34px] px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              بازگشت به اسکلت
            </button>
          </div>
        </div>
      )}

      {/* Unified Vertical Capsule Navigation Rail */}
      {!presentationMode && (
        <div className="fixed left-2 bottom-[106px] md:bottom-auto md:top-1/2 md:-translate-y-1/2 md:left-4 z-20 flex flex-col items-center gap-1.5 pointer-events-auto">
          <div className="flex flex-col rounded-2xl bg-[#101826]/95 border border-slate-700/80 shadow-xl divide-y divide-slate-800/80 overflow-hidden">
            <button
              type="button"
              onClick={() => handlePanStep(0, 1)}
              title="حرکت اسکلت به بالا"
              aria-label="حرکت دوربین به بالا"
              className="w-9 h-9 md:w-10 md:h-10 text-slate-200 hover:text-teal-300 hover:bg-slate-800/70 flex items-center justify-center cursor-pointer transition-colors"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handlePanStep(0, -1)}
              title="حرکت اسکلت به پایین"
              aria-label="حرکت دوربین به پایین"
              className="w-9 h-9 md:w-10 md:h-10 text-slate-200 hover:text-teal-300 hover:bg-slate-800/70 flex items-center justify-center cursor-pointer transition-colors"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleChangeNavigationMode(navigationMode === 'rotate' ? 'pan' : 'rotate')}
              title={navigationMode === 'rotate' ? 'حالت فعلی: چرخش (تغییر به بالا/پایین)' : 'حالت فعلی: جابجایی (تغییر به چرخش)'}
              aria-label="تغییر حالت لمس بین چرخش و جابجایی"
              className={`w-9 h-9 md:w-10 md:h-10 flex items-center justify-center cursor-pointer transition-colors ${
                navigationMode === 'pan'
                  ? 'bg-teal-400 text-slate-950'
                  : 'text-slate-200 hover:text-teal-300 hover:bg-slate-800/70'
              }`}
            >
              {navigationMode === 'pan' ? <Move className="w-4 h-4" /> : <Rotate3d className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => handleZoom('in')}
              title="بزرگ‌نمایی"
              aria-label="بزرگ‌نمایی"
              className="w-9 h-9 md:w-10 md:h-10 text-slate-200 hover:text-teal-300 hover:bg-slate-800/70 flex items-center justify-center cursor-pointer transition-colors"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleZoom('out')}
              title="کوچک‌نمایی"
              aria-label="کوچک‌نمایی"
              className="w-9 h-9 md:w-10 md:h-10 text-slate-200 hover:text-teal-300 hover:bg-slate-800/70 flex items-center justify-center cursor-pointer transition-colors"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleResetCamera}
              title="بازگشت به نمای کامل اسکلت"
              aria-label="بازگشت به نمای کامل اسکلت"
              className="w-9 h-9 md:w-10 md:h-10 text-teal-300 hover:bg-slate-800/70 flex items-center justify-center cursor-pointer transition-colors"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
          {hiddenBoneIds.length > 0 && (
            <button
              type="button"
              onClick={handleRestoreAllBones}
              title={`بازگردانی ${hiddenBoneIds.length} استخوان حذف‌شده`}
              aria-label="بازگردانی استخوان‌های مخفی"
              className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-amber-400 text-slate-950 border border-amber-300 flex flex-col items-center justify-center shadow-lg cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="font-mono-num text-[10px] font-bold leading-none mt-0.5">{hiddenBoneIds.length}</span>
            </button>
          )}
        </div>
      )}

      {/* Subtle Hover Readout (Desktop) */}
      {hoveredBone && hoveredBone.id !== selectedBoneId && !presentationMode && (
        <div className="fixed top-[88px] left-4 z-20 pointer-events-none px-3.5 py-2 rounded-lg bg-[#101826]/95 border border-slate-700/70 shadow-lg hidden md:block">
          <p className="text-xs font-semibold text-slate-100">
            {hoveredBone.persianName}
            {formatSideFa(hoveredBoneSide)}
          </p>
          <p className="font-latin text-[11px] text-amber-300 mt-0.5">
            {hoveredBone.latinName}
            {formatSideLatin(hoveredBoneSide)}
          </p>
        </div>
      )}

      {/* Interactive Floating 3D Callout Anchor on Selected Bone */}
      {selectedBone && projectedAnchor && projectedAnchor.visible && !isolateSelected && (() => {
        const placeBelow = projectedAnchor.y < 168;
        return (
          <div
            className="fixed z-20 pointer-events-auto transition-transform duration-75"
            style={{
              left: `clamp(142px, ${projectedAnchor.x}px, calc(100vw - 142px))`,
              top: `${projectedAnchor.y}px`,
              transform: placeBelow ? 'translate(-50%, 14px)' : 'translate(-50%, calc(-100% - 14px))',
            }}
          >
            {placeBelow && (
              <>
                <div className="mx-auto w-2 h-2 rounded-full bg-teal-400 border border-[#0B111A] pointer-events-none" />
                <div className="mx-auto w-0.5 h-3 bg-teal-400/80 pointer-events-none" />
              </>
            )}
            <div className="px-3 py-2 rounded-xl bg-[#0F1724]/95 border border-teal-400/75 shadow-2xl text-center space-y-1.5 max-w-[280px]">
              <div>
                <p className="text-xs font-bold text-white truncate">
                  {selectedBone.persianName}
                  {formatSideFa(selectedBoneSide)}
                </p>
                <p className="font-latin text-[11px] text-teal-300 truncate">
                  {selectedBone.latinName}
                  {formatSideLatin(selectedBoneSide)}
                </p>
              </div>
              {!presentationMode && (
                <div className="flex items-center justify-center gap-1 pt-1 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={handleToggleIsolate}
                    className="min-h-[30px] px-2 py-1 rounded-md bg-teal-400 text-slate-950 text-[10px] font-semibold hover:bg-teal-300 flex items-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    <Eye className="w-3 h-3" />
                    <span>تکی</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleHideBone(selectedBone.id)}
                    className="min-h-[30px] px-2 py-1 rounded-md bg-rose-950/70 border border-rose-500/40 text-rose-200 text-[10px] font-medium hover:bg-rose-900 flex items-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    <EyeOff className="w-3 h-3" />
                    <span>حذف</span>
                  </button>
                  {availableNeighborCount > 0 && (
                    <button
                      type="button"
                      onClick={() => handleHideNeighbors(selectedBone.id)}
                      className="min-h-[30px] px-2 py-1 rounded-md bg-amber-950/70 border border-amber-500/40 text-amber-200 text-[10px] font-medium hover:bg-amber-900 flex items-center gap-1 whitespace-nowrap cursor-pointer"
                    >
                      <Layers className="w-3 h-3" />
                      <span>حذف کنارش</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveTab('inspector')}
                    className="md:hidden min-h-[30px] px-2 py-1 rounded-md bg-slate-800 text-slate-200 text-[10px] font-medium flex items-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    <BookOpen className="w-3 h-3" />
                    <span>جزئیات</span>
                  </button>
                </div>
              )}
            </div>
            {!placeBelow && (
              <>
                <div className="mx-auto w-0.5 h-3 bg-teal-400/80 pointer-events-none" />
                <div className="mx-auto w-2 h-2 rounded-full bg-teal-400 border border-[#0B111A] pointer-events-none" />
              </>
            )}
          </div>
        );
      })()}

      {/* Side Inspector / Atlas / Workshop / Quiz Drawer (Desktop Sidebar / Mobile Bottom Sheet) */}
      {!presentationMode && (
        <SidePanel
          activeTab={activeTab}
          onClose={() => setActiveTab(null)}
          onSelectTab={setActiveTab}
          selectedBone={selectedBone}
          selectedBoneSide={selectedBoneSide}
          onSelectBone={handleSelectBoneFromUI}
          onFocusSelectedBone={() => {
            if (selectedBoneId) sceneRef.current?.focusOnBone(selectedBoneId, 'current');
          }}
          onFocusBoneAngle={handleFocusBoneAngle}
          activeBoneViewAngle={activeBoneViewAngle}
          isolateSelected={isolateSelected}
          onToggleIsolate={handleToggleIsolate}
          hiddenBoneIds={hiddenBoneIds}
          onHideBone={handleHideBone}
          onHideNeighbors={handleHideNeighbors}
          onRestoreBone={handleRestoreBone}
          onRestoreAllBones={handleRestoreAllBones}
          studiedBoneIds={studiedBoneIds}
          onToggleStudied={handleToggleStudied}
          quizIndex={quizIndex}
          quizResult={quizResult}
          quizLastClickedId={quizLastClickedId}
          quizScore={quizScore}
          quizAnsweredCount={quizAnsweredCount}
          onNextQuizQuestion={handleNextQuizQuestion}
          onResetQuiz={handleResetQuiz}
        />
      )}

      {/* Friendly Quick-Start Guide Strip (Tablet/Desktop only so mobile canvas remains uncluttered) */}
      {!presentationMode && !selectedBone && activeTab === null && showQuickGuide && dockCollapsed && (
        <div className="hidden sm:flex fixed left-1/2 -translate-x-1/2 bottom-[58px] z-20 max-w-[92vw] pointer-events-auto">
          <div className="px-2.5 py-1.5 rounded-xl bg-[#101826]/95 border border-teal-500/40 shadow-xl flex items-center justify-center gap-1.5 text-[11px]">
            <span className="hidden sm:inline text-slate-200 whitespace-nowrap">
              برای شروع روی استخوان ضربه بزنید:
            </span>
            <button
              type="button"
              onClick={() => {
                setShowQuickGuide(false);
                setActiveTab('landmarks');
              }}
              className="min-h-[30px] px-2 py-1 rounded-lg bg-teal-400 text-slate-950 text-[11px] font-semibold hover:bg-teal-300 flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <Stethoscope className="w-3 h-3" />
              <span>لندمارک‌های پرستاری</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowQuickGuide(false);
                setActiveTab('atlas');
              }}
              className="min-h-[30px] px-2 py-1 rounded-lg bg-[#0B111A] border border-slate-700 text-slate-200 text-[11px] font-medium hover:border-teal-400 whitespace-nowrap cursor-pointer"
            >
              ۲۰۶ استخوان
            </button>
            <button
              type="button"
              onClick={() => setShowQuickGuide(false)}
              aria-label="بستن راهنما"
              className="min-w-[28px] min-h-[28px] flex items-center justify-center rounded-md text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Collapsible Bottom Control Dock */}
      {!presentationMode && (
        <BottomDock
          collapsed={dockCollapsed}
          onToggleCollapsed={() => setDockCollapsed((c) => !c)}
          visualMode={visualMode}
          onChangeVisualMode={handleChangeVisualMode}
          isolateSelected={isolateSelected}
          onToggleIsolate={handleToggleIsolate}
          hasSelectedBone={selectedBone !== null}
          hiddenCount={hiddenBoneIds.length}
          onRestoreAllBones={handleRestoreAllBones}
          navigationMode={navigationMode}
          onChangeNavigationMode={handleChangeNavigationMode}
          onPanStep={handlePanStep}
          onFocusBoneAngle={handleFocusBoneAngle}
          activeBoneViewAngle={activeBoneViewAngle}
          animationMode={animationMode}
          onChangeAnimationMode={handleChangeAnimationMode}
          animationPaused={animationPaused}
          onToggleAnimationPaused={handleToggleAnimationPaused}
          animationSpeed={animationSpeed}
          onChangeAnimationSpeed={handleChangeAnimationSpeed}
          autoRotate={autoRotate}
          onToggleAutoRotate={handleToggleAutoRotate}
          explodeAmount={explodeAmount}
          onChangeExplodeAmount={handleChangeExplode}
          activeCameraPreset={activeCameraPreset}
          onSelectCameraPreset={handleSelectCameraPreset}
          onZoom={handleZoom}
          onCaptureSnapshot={handleCaptureSnapshot}
        />
      )}

      {/* Mobile Bottom Thumb Navigation Bar (5 clear icon+label tabs) */}
      {!presentationMode && activeTab === null && (
        <nav
          aria-label="منوی اصلی موبایل"
          className="md:hidden fixed bottom-0 inset-x-0 z-30 pb-safe bg-[#0D1420]/95 border-t border-slate-800/80 grid grid-cols-5 gap-0.5 px-1.5 py-1 pointer-events-auto"
        >
          <button
            type="button"
            onClick={() => setActiveTab('inspector')}
            className="min-h-[46px] rounded-lg text-[10px] font-medium text-slate-200 hover:bg-slate-800/80 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-teal-300" />
            <span>مشخصات</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('landmarks')}
            className="min-h-[46px] rounded-lg text-[10px] font-medium text-teal-200 hover:bg-slate-800/80 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
          >
            <Stethoscope className="w-4 h-4 text-teal-400" />
            <span>لندمارک</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('atlas')}
            className="min-h-[46px] rounded-lg text-[10px] font-medium text-slate-200 hover:bg-slate-800/80 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
          >
            <Bone className="w-4 h-4 text-sky-300" />
            <span>استخوان‌ها</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('workshop')}
            className="min-h-[46px] rounded-lg text-[10px] font-medium text-slate-200 hover:bg-slate-800/80 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
          >
            <GraduationCap className="w-4 h-4 text-amber-300" />
            <span>کارگاه</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('quiz')}
            className="min-h-[46px] rounded-lg text-[10px] font-medium text-slate-200 hover:bg-slate-800/80 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4 text-emerald-300" />
            <span>آزمون</span>
          </button>
        </nav>
      )}
    </main>
  );
}
