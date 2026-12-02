import React, { useMemo, useState } from 'react';
import { Crosshair, GraduationCap, Search } from 'lucide-react';
import {
  PRACTICAL_NURSING_LANDMARKS,
  PRESSURE_INJURY_PROFILES,
  WORKSHOP_LATIN_CATEGORIES,
} from '../data/workshopData';

interface WorkshopViewProps {
  onSelectBoneAndFocus: (boneId: string) => void;
}

type WorkshopSubTab = 'terms' | 'landmarks' | 'positioning';

export const WorkshopView: React.FC<WorkshopViewProps> = ({ onSelectBoneAndFocus }) => {
  const [subTab, setSubTab] = useState<WorkshopSubTab>('terms');
  const [termSearch, setTermSearch] = useState('');
  const [selectedCatId, setSelectedCatId] = useState<string>('all');

  const filteredCategories = useMemo(() => {
    const q = termSearch.trim().toLowerCase();
    return WORKSHOP_LATIN_CATEGORIES.filter((cat) => selectedCatId === 'all' || cat.id === selectedCatId)
      .map((cat) => ({
        ...cat,
        items: cat.items.filter(
          (item) =>
            !q ||
            item.latin.toLowerCase().includes(q) ||
            item.english.toLowerCase().includes(q) ||
            item.persian.toLowerCase().includes(q) ||
            item.clinicalExample.toLowerCase().includes(q),
        ),
      }))
      .filter((cat) => cat.items.length > 0);
  }, [termSearch, selectedCatId]);

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* University Workshop Header Card */}
      <div className="px-4 py-3 border-b border-slate-800/80 bg-[#0D1824] shrink-0 space-y-2.5">
        <div className="flex items-start gap-2">
          <GraduationCap className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-xs font-bold text-slate-100">کارگاه دانشگاهی آناتومی و اصطلاحات پرستاری</h2>
            <p className="text-[11px] text-teal-300/90 mt-0.5 leading-5">
              ارائه شده توسط استاد دولت‌شاهی · عضو هیئت علمی پرستاری دانشگاه آزاد اسلامی کاشمر
            </p>
          </div>
        </div>

        {/* Sub-tab Switcher */}
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0B111A] border border-slate-800/80">
          <button
            type="button"
            onClick={() => setSubTab('terms')}
            className={`flex-1 px-2 py-1.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'terms' ? 'bg-teal-400 text-slate-950 font-semibold' : 'text-slate-400 hover:text-white'
            }`}
          >
            اصطلاحات لاتین
          </button>
          <button
            type="button"
            onClick={() => setSubTab('landmarks')}
            className={`flex-1 px-2 py-1.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'landmarks' ? 'bg-teal-400 text-slate-950 font-semibold' : 'text-slate-400 hover:text-white'
            }`}
          >
            لندمارک‌های بالینی
          </button>
          <button
            type="button"
            onClick={() => setSubTab('positioning')}
            className={`flex-1 px-2 py-1.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'positioning' ? 'bg-teal-400 text-slate-950 font-semibold' : 'text-slate-400 hover:text-white'
            }`}
          >
            پوزیشن و زخم فشاری
          </button>
        </div>
      </div>

      {/* Sub-tab 1: Latin Medical & Nursing Terminology */}
      {subTab === 'terms' && (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="p-3 border-b border-slate-800/70 space-y-2 shrink-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={termSearch}
                onChange={(e) => setTermSearch(e.target.value)}
                placeholder="جستجوی اصطلاح لاتین یا فارسی (مثل Proximal، فلکشن)..."
                className="w-full pr-9 pl-3 py-1.5 rounded-lg bg-[#0B111A] border border-slate-800 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 anatomy-scroll">
              <button
                type="button"
                onClick={() => setSelectedCatId('all')}
                className={`px-2.5 py-1 rounded-md text-[11px] whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCatId === 'all' ? 'bg-slate-800 text-teal-300 font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                همه بخش‌ها
              </button>
              {WORKSHOP_LATIN_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCatId(cat.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCatId === cat.id
                      ? 'bg-slate-800 text-teal-300 font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {cat.title.split('(')[0].trim()}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-4 anatomy-scroll">
            {filteredCategories.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">اصطلاحی با این عبارت پیدا نشد.</p>
            ) : (
              filteredCategories.map((cat) => (
                <section key={cat.id} className="space-y-2">
                  <div className="pb-1 border-b border-slate-800/80">
                    <h3 className="text-xs font-bold text-slate-200">{cat.title}</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">{cat.subtitle}</p>
                  </div>
                  <div className="space-y-2">
                    {cat.items.map((item) => (
                      <div
                        key={item.latin}
                        className="p-2.5 rounded-lg bg-[#0B111A] border border-slate-800/80 space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-latin text-xs font-semibold text-teal-300">{item.latin}</span>
                          <span className="font-latin text-[11px] text-slate-400">{item.english}</span>
                        </div>
                        <p className="text-xs font-medium text-slate-100 leading-5">{item.persian}</p>
                        <p className="text-[11px] text-slate-400 leading-5">کاربرد بالینی: {item.clinicalExample}</p>
                      </div>
                    ))}
                  </div>
                </section>
              ))
            )}
          </div>
        </div>
      )}

      {/* Sub-tab 2: Clinical Nursing Landmarks with 3D Jump */}
      {subTab === 'landmarks' && (
        <div className="flex-1 overflow-y-auto p-3 space-y-2.5 anatomy-scroll">
          <p className="text-[11px] text-slate-400 leading-5 pb-1">
            برای مشاهده دقیق هر لندمارک بالینی روی اسکلت سه‌بعدی، دکمه «مشاهده» را انتخاب کنید.
          </p>
          {PRACTICAL_NURSING_LANDMARKS.map((lm) => (
            <div
              key={lm.id}
              className="p-3 rounded-lg bg-[#0B111A] border border-slate-800/80 space-y-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mb-0.5">
                    <span className="text-teal-300 font-semibold">{lm.procedureTag}</span>
                    <span aria-hidden="true">·</span>
                    <span>{lm.regionLabel}</span>
                  </div>
                  <h3 className="text-xs font-bold text-slate-100">{lm.title}</h3>
                  <p className="font-latin text-[11px] text-teal-300 mt-0.5">{lm.latinLandmark}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectBoneAndFocus(lm.boneId)}
                  className="min-h-[34px] px-2.5 py-1 rounded-md bg-teal-400/15 border border-teal-400/40 text-teal-300 hover:bg-teal-400 hover:text-slate-950 text-[11px] font-medium flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
                >
                  <Crosshair className="w-3 h-3" />
                  <span>مشاهده</span>
                </button>
              </div>
              <p className="text-[11px] text-amber-200 leading-5">
                <strong className="font-semibold">لمس بالینی:</strong> {lm.palpationTip}
              </p>
              <p className="text-xs text-slate-300 leading-5">{lm.nursingApplication}</p>
            </div>
          ))}
        </div>
      )}

      {/* Sub-tab 3: Positioning & Pressure Ulcer Risk Bones */}
      {subTab === 'positioning' && (
        <div className="flex-1 overflow-y-auto p-3 space-y-3 anatomy-scroll">
          <p className="text-[11px] text-slate-400 leading-5">
            نقاط استخوانی مستعد زخم فشاری (Pressure Injury) بر اساس پوزیشن بیمار — روی نام هر استخوان کلیک کنید تا در
            نمای سه‌بعدی نمایش داده شود.
          </p>
          {PRESSURE_INJURY_PROFILES.map((profile) => (
            <div
              key={profile.positionName}
              className="p-3 rounded-lg bg-[#0B111A] border border-slate-800/80 space-y-2"
            >
              <div>
                <h3 className="text-xs font-bold text-slate-100">{profile.positionName}</h3>
                <p className="font-latin text-[11px] text-slate-400">{profile.latinPosition}</p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {profile.atRiskBones.map((b) => (
                  <button
                    key={b.boneId}
                    type="button"
                    onClick={() => onSelectBoneAndFocus(b.boneId)}
                    className="px-2.5 py-1 rounded-md bg-slate-800/90 hover:bg-teal-400 hover:text-slate-950 text-slate-200 text-[11px] font-medium transition-colors cursor-pointer"
                  >
                    {b.label}
                  </button>
                ))}
              </div>

              <p className="text-[11px] text-teal-300/90 leading-5 pt-1 border-t border-slate-800/80">
                پیشگیری پرستاری: {profile.nursingPrevention}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
