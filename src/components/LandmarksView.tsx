import React, { useMemo, useState } from 'react';
import { Crosshair, Hand, Search, Stethoscope } from 'lucide-react';
import {
  LANDMARK_REGION_GROUPS,
  PRACTICAL_NURSING_LANDMARKS,
  type LandmarkRegionGroup,
} from '../data/workshopData';

interface LandmarksViewProps {
  selectedBoneId: string | null;
  onSelectBoneAndFocus: (boneId: string) => void;
}

export const LandmarksView: React.FC<LandmarksViewProps> = ({
  selectedBoneId,
  onSelectBoneAndFocus,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [regionGroup, setRegionGroup] = useState<LandmarkRegionGroup | 'all'>('all');

  const filteredLandmarks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRACTICAL_NURSING_LANDMARKS.filter((lm) => {
      if (regionGroup !== 'all' && lm.regionGroup !== regionGroup) return false;
      if (!q) return true;
      return (
        lm.title.toLowerCase().includes(q) ||
        lm.latinLandmark.toLowerCase().includes(q) ||
        lm.procedureTag.toLowerCase().includes(q) ||
        lm.palpationTip.toLowerCase().includes(q) ||
        lm.nursingApplication.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, regionGroup]);

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="p-3.5 border-b border-slate-800/80 bg-[#0D1824] space-y-2.5 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Stethoscope className="w-4 h-4 text-teal-400 shrink-0" />
            <h2 className="text-xs font-bold text-slate-100">لندمارک‌های بالینی پرستاری روی اسکلت</h2>
          </div>
          <span className="font-mono-num text-[11px] text-teal-300 font-semibold shrink-0">
            {filteredLandmarks.length} نقطه بالینی
          </span>
        </div>

        <p className="text-[11px] text-slate-400 leading-5">
          برای یادگیری سریع محل تزریق‌ها، نبض‌ها، احیا (CPR)، پونکسیون و نقاط فشار، هر مورد را انتخاب کنید تا استخوان
          مربوطه با نور چشمک‌زن نمایش داده شود.
        </p>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجو: مثلاً CPR، نبض، تزریق، رفلکس، LP..."
            className="w-full pr-9 pl-3 py-2.5 md:py-2 rounded-lg bg-[#0B111A] border border-slate-800 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 anatomy-scroll">
          <button
            type="button"
            onClick={() => setRegionGroup('all')}
            className={`min-h-[34px] px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              regionGroup === 'all'
                ? 'bg-teal-400 text-slate-950 font-semibold'
                : 'bg-[#0B111A] text-slate-400 hover:text-white'
            }`}
          >
            همه نواحی ({PRACTICAL_NURSING_LANDMARKS.length})
          </button>
          {LANDMARK_REGION_GROUPS.map((grp) => (
            <button
              key={grp.id}
              type="button"
              onClick={() => setRegionGroup(grp.id)}
              className={`min-h-[34px] px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                regionGroup === grp.id
                  ? 'bg-teal-400 text-slate-950 font-semibold'
                  : 'bg-[#0B111A] text-slate-400 hover:text-white'
              }`}
            >
              {grp.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 anatomy-scroll">
        {filteredLandmarks.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-400">لندمارک بالینی با این عبارت یافت نشد.</p>
        ) : (
          filteredLandmarks.map((lm) => {
            const isTargetSelected = selectedBoneId === lm.boneId;
            return (
              <div
                key={lm.id}
                className={`p-3 rounded-xl border transition-colors space-y-2 ${
                  isTargetSelected
                    ? 'bg-teal-950/35 border-teal-400/70'
                    : 'bg-[#0B111A] border-slate-800/80 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400 mb-1">
                      <span className="text-teal-300 font-semibold">{lm.procedureTag}</span>
                      <span aria-hidden="true">·</span>
                      <span>{lm.regionLabel}</span>
                    </div>
                    <h3 className="text-xs font-bold text-slate-100 leading-5">{lm.title}</h3>
                    <p className="font-latin text-[11px] text-teal-300/90 mt-0.5 leading-4">{lm.latinLandmark}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectBoneAndFocus(lm.boneId)}
                    className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 shrink-0 transition-colors cursor-pointer ${
                      isTargetSelected
                        ? 'bg-teal-400 text-slate-950'
                        : 'bg-teal-400/15 border border-teal-400/40 text-teal-200 hover:bg-teal-400 hover:text-slate-950'
                    }`}
                  >
                    <Crosshair className="w-3.5 h-3.5" />
                    <span>نمایش ۳بعدی</span>
                  </button>
                </div>

                <div className="p-2 rounded-lg bg-[#101826] border border-slate-800/70 space-y-1">
                  <p className="text-[11px] text-amber-200 flex items-start gap-1.5 leading-5">
                    <Hand className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="font-semibold">نحوه لمس:</strong> {lm.palpationTip}
                    </span>
                  </p>
                  <p className="text-[11px] text-slate-200 leading-5">
                    <strong className="text-teal-300 font-semibold">کاربرد پرستاری:</strong> {lm.nursingApplication}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
