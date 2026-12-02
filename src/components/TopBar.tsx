import React from 'react';

export type ActivePanelTab = 'inspector' | 'landmarks' | 'atlas' | 'workshop' | 'quiz' | null;

interface TopBarProps {
  activeTab: ActivePanelTab;
  onSelectTab: (tab: ActivePanelTab) => void;
  onResetCamera: () => void;
  presentationMode: boolean;
  onTogglePresentationMode: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  onResetCamera,
  presentationMode,
  onTogglePresentationMode,
}) => {
  if (presentationMode) {
    return (
      <>
        <div className="fixed top-3 right-3 z-30 pointer-events-none max-w-[62vw] px-3 py-1.5 rounded-lg bg-[#111927]/95 border border-slate-800/80 text-[10px] sm:text-[11px] text-slate-300 truncate">
          ارائه شده توسط استاد دولت‌شاهی · عضو هیئت علمی پرستاری آزاد کاشمر
        </div>
        <div className="fixed top-3 left-3 z-30 pointer-events-auto">
          <button
            type="button"
            onClick={onTogglePresentationMode}
            className="min-h-[44px] md:min-h-[36px] px-3.5 py-1.5 text-xs font-medium text-slate-100 bg-[#111927]/95 border border-slate-700/70 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 shadow-lg cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400"
          >
            خروج از ارائه
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="fixed top-0 inset-x-0 z-30 pointer-events-auto">
      {/* Main Top Bar */}
      <header className="h-11 md:h-12 px-3 md:px-5 flex items-center justify-between gap-3 md:gap-6 bg-[#0D1420]/95 border-b border-slate-800/80">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            onSelectTab(null);
            onResetCamera();
          }}
          className="min-h-[40px] text-sm md:text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0 cursor-pointer hover:text-teal-300 transition-colors focus-visible:outline-2 focus-visible:outline-teal-400"
        >
          اطلس استخوان‌شناسی
        </button>

        {/* Zone 2: Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-4 lg:gap-5 text-xs lg:text-sm font-medium text-slate-400 overflow-x-auto anatomy-scroll">
          <button
            type="button"
            onClick={() => onSelectTab(activeTab === 'inspector' ? null : 'inspector')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400 ${
              activeTab === 'inspector'
                ? 'text-teal-300 border-teal-400'
                : 'border-transparent hover:text-slate-100'
            }`}
          >
            مشخصات استخوان
          </button>
          <button
            type="button"
            onClick={() => onSelectTab(activeTab === 'landmarks' ? null : 'landmarks')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400 ${
              activeTab === 'landmarks'
                ? 'text-teal-300 border-teal-400'
                : 'border-transparent hover:text-slate-100'
            }`}
          >
            لندمارک‌های بالینی
          </button>
          <button
            type="button"
            onClick={() => onSelectTab(activeTab === 'atlas' ? null : 'atlas')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400 ${
              activeTab === 'atlas'
                ? 'text-teal-300 border-teal-400'
                : 'border-transparent hover:text-slate-100'
            }`}
          >
            ۲۰۶ استخوان
          </button>
          <button
            type="button"
            onClick={() => onSelectTab(activeTab === 'workshop' ? null : 'workshop')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400 ${
              activeTab === 'workshop'
                ? 'text-teal-300 border-teal-400'
                : 'border-transparent hover:text-slate-100'
            }`}
          >
            کارگاه اصطلاحات
          </button>
          <button
            type="button"
            onClick={() => onSelectTab(activeTab === 'quiz' ? null : 'quiz')}
            className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400 ${
              activeTab === 'quiz'
                ? 'text-teal-300 border-teal-400'
                : 'border-transparent hover:text-slate-100'
            }`}
          >
            آزمون پرستاری
          </button>
          <button
            type="button"
            onClick={onResetCamera}
            className="py-1 border-b-2 border-transparent hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-400"
          >
            نمای کامل
          </button>
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onTogglePresentationMode}
            className="min-h-[36px] px-3 md:px-4 py-1.5 text-[11px] md:text-xs font-semibold text-slate-950 bg-teal-400 rounded-lg hover:bg-teal-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-teal-200"
          >
            <span className="md:hidden">ارائه کلاس</span>
            <span className="hidden md:inline">حالت ارائه کلاس</span>
          </button>
        </div>
      </header>

      {/* Academic Faculty Attribution Sub-bar */}
      <div className="py-1 md:py-0 md:h-7 px-3 md:px-5 flex items-center justify-between gap-2 bg-[#090F17]/95 border-b border-slate-800/60 text-[10px] md:text-[11px] text-slate-300">
        <span className="truncate">
          ارائه شده توسط <strong className="font-semibold text-teal-300">استاد دولت‌شاهی</strong> عضو هیئت علمی پرستاری آزاد کاشمر
        </span>
        <span className="hidden lg:inline text-slate-500 whitespace-nowrap shrink-0">
          چپ‌کلیک: چرخش/جابجایی · اسکرول: زوم · راست‌کلیک یا فلش‌ها: بالا و پایین · دابل‌کلیک: تمرکز
        </span>
      </div>
    </div>
  );
};
