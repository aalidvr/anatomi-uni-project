export type SkeletonDivision = 'axial' | 'appendicular';

export type BoneRegionId =
  | 'cranium'
  | 'facial'
  | 'hyoid_ear'
  | 'vertebral'
  | 'thoracic'
  | 'pectoral'
  | 'upper_limb'
  | 'hand'
  | 'pelvic'
  | 'lower_limb'
  | 'foot';

export type BoneType =
  | 'پهن (Flat)'
  | 'نامنظم (Irregular)'
  | 'دراز (Long)'
  | 'کوتاه (Short)'
  | 'کنجدی (Sesamoid)';

export interface BoneInfo {
  id: string;
  persianName: string;
  latinName: string;
  englishName: string;
  division: SkeletonDivision;
  region: BoneRegionId;
  regionLabel: string;
  boneType: BoneType;
  countInBody: number;
  description: string;
  landmarks: string[];
  nursingNotes: string;
  focusTarget: [number, number, number];
  focusDistance: number;
}

export interface RegionMeta {
  id: BoneRegionId;
  label: string;
  latinLabel: string;
  division: SkeletonDivision;
  colorHex: string;
  cameraTarget: [number, number, number];
  cameraOffset: [number, number, number];
}

export const REGIONS: RegionMeta[] = [
  {
    id: 'cranium',
    label: 'کاسه سر (کرانیوم)',
    latinLabel: 'Neurocranium',
    division: 'axial',
    colorHex: '#38BDF8',
    cameraTarget: [0, 1.62, 0.02],
    cameraOffset: [0.35, 0.08, 0.58],
  },
  {
    id: 'facial',
    label: 'استخوان‌های صورت',
    latinLabel: 'Viscerocranium',
    division: 'axial',
    colorHex: '#60A5FA',
    cameraTarget: [0, 1.56, 0.07],
    cameraOffset: [0.28, 0.02, 0.52],
  },
  {
    id: 'hyoid_ear',
    label: 'لامی و استخوانچه‌های گوش',
    latinLabel: 'Os hyoideum & Ossicula',
    division: 'axial',
    colorHex: '#A78BFA',
    cameraTarget: [0, 1.44, 0.03],
    cameraOffset: [0.3, 0.05, 0.45],
  },
  {
    id: 'vertebral',
    label: 'ستون فقرات',
    latinLabel: 'Columna vertebralis',
    division: 'axial',
    colorHex: '#2DD4BF',
    cameraTarget: [0, 1.15, -0.05],
    cameraOffset: [0.9, 0.1, 0.95],
  },
  {
    id: 'thoracic',
    label: 'قفسه سینه',
    latinLabel: 'Cavea thoracis',
    division: 'axial',
    colorHex: '#34D399',
    cameraTarget: [0, 1.24, 0.04],
    cameraOffset: [0.55, 0.12, 0.95],
  },
  {
    id: 'pectoral',
    label: 'کمربند شانه‌ای',
    latinLabel: 'Cingulum pectorale',
    division: 'appendicular',
    colorHex: '#FBBF24',
    cameraTarget: [0, 1.38, 0.01],
    cameraOffset: [0.48, 0.14, 0.85],
  },
  {
    id: 'upper_limb',
    label: 'اندام فوقانی (بازو و ساعد)',
    latinLabel: 'Pars libera membri superioris',
    division: 'appendicular',
    colorHex: '#FB923C',
    cameraTarget: [0.27, 1.12, 0.02],
    cameraOffset: [0.55, 0.1, 0.95],
  },
  {
    id: 'hand',
    label: 'مچ و کف و انگشتان دست',
    latinLabel: 'Ossa manus',
    division: 'appendicular',
    colorHex: '#F87171',
    cameraTarget: [0.34, 0.78, 0.03],
    cameraOffset: [0.22, 0.06, 0.42],
  },
  {
    id: 'pelvic',
    label: 'کمربند لگنی',
    latinLabel: 'Cingulum pelvicum',
    division: 'appendicular',
    colorHex: '#F472B6',
    cameraTarget: [0, 0.91, 0.02],
    cameraOffset: [0.42, 0.12, 0.75],
  },
  {
    id: 'lower_limb',
    label: 'اندام تحتانی (ران و ساق)',
    latinLabel: 'Pars libera membri inferioris',
    division: 'appendicular',
    colorHex: '#E879F9',
    cameraTarget: [0.11, 0.48, 0.01],
    cameraOffset: [0.6, 0.1, 1.15],
  },
  {
    id: 'foot',
    label: 'مچ و کف و انگشتان پا',
    latinLabel: 'Ossa pedis',
    division: 'appendicular',
    colorHex: '#818CF8',
    cameraTarget: [0.11, 0.07, 0.08],
    cameraOffset: [0.32, 0.14, 0.44],
  },
];

export const BONES_CATALOG: BoneInfo[] = [
  // ======================== CRANIUM (8 bones) ========================
  {
    id: 'frontal',
    persianName: 'استخوان پیشانی',
    latinName: 'Os frontale',
    englishName: 'Frontal bone',
    division: 'axial',
    region: 'cranium',
    regionLabel: 'کاسه سر',
    boneType: 'پهن (Flat)',
    countInBody: 1,
    description:
      'استخوان پهن و منفرد در بخش قدامی جمجمه که پیشانی و سقف حفره چشم (اوربیت) را می‌سازد و حاوی سینوس‌های پیشانی است.',
    landmarks: ['قوس ابرویی (Supraorbital margin)', 'سوراخ فوق‌حدقه‌ای', 'درز کرونال (Coronal suture)', 'سینوس پیشانی'],
    nursingNotes:
      'در ترومای سر، بررسی هماتوم یا شکستگی فرورفته پیشانی و علائم آسیب لوب فرونتال مغز و نشت مایع مغزی-نخاعی (CSF) اهمیت حیاتی دارد.',
    focusTarget: [0, 1.66, 0.06],
    focusDistance: 0.42,
  },
  {
    id: 'parietal',
    persianName: 'استخوان آهیانه (جفت)',
    latinName: 'Os parietale',
    englishName: 'Parietal bone',
    division: 'axial',
    region: 'cranium',
    regionLabel: 'کاسه سر',
    boneType: 'پهن (Flat)',
    countInBody: 2,
    description:
      'دو استخوان پهن و چهارگوش که بخش اعظم سقف و دیواره‌های جانبی کاسه سر را تشکیل داده و در خط وسط با درز ساجیتال به هم می‌رسند.',
    landmarks: ['درز ساجیتال (Sagittal suture)', 'درز کرونال', 'درز لامبدوئید', 'برجستگی آهیانه‌ای'],
    nursingNotes:
      'در نوزادان، لمس ملاج قدامی (بین پیشانی و آهیانه) برای ارزیابی هیدراتاسیون (فرورفتگی) یا افزایش فشار داخل جمجمه (برجستگی) کاربرد بالینی روزمره دارد.',
    focusTarget: [0.05, 1.68, -0.01],
    focusDistance: 0.44,
  },
  {
    id: 'temporal',
    persianName: 'استخوان گیجگاهی (جفت)',
    latinName: 'Os temporale',
    englishName: 'Temporal bone',
    division: 'axial',
    region: 'cranium',
    regionLabel: 'کاسه سر',
    boneType: 'نامنظم (Irregular)',
    countInBody: 2,
    description:
      'استخوانی پیچیده در طرفین و قاعده جمجمه که ساختارهای شنوایی و تعادلی گوش داخلی، مجرای گوش و مفصل فکی-گیجگاهی (TMJ) را در بر می‌گیرد.',
    landmarks: ['زائده ماستوئید (Mastoid process)', 'مجرای گوش خارجی', 'قوس زایگوماتیک', 'حفره مندیبولار (TMJ)'],
    nursingNotes:
      'کبودی پشت گوش روی زائده ماستوئید (نشانه بتل / Battle sign) یکی از علائم کلیدی شکستگی قاعده جمجمه در تریاژ و مراقبت‌های ویژه است.',
    focusTarget: [0.075, 1.59, -0.01],
    focusDistance: 0.38,
  },
  {
    id: 'occipital',
    persianName: 'استخوان پس‌سری',
    latinName: 'Os occipital',
    englishName: 'Occipital bone',
    division: 'axial',
    region: 'cranium',
    regionLabel: 'کاسه سر',
    boneType: 'پهن (Flat)',
    countInBody: 1,
    description:
      'استخوان ذوزنقه‌ای در بخش خلفی و تحتانی جمجمه که سوراخ بزرگ (Foramen magnum) برای عبور ساقه مغز و نخاع در آن قرار دارد.',
    landmarks: ['سوراخ بزرگ (Foramen magnum)', 'برجستگی پس‌سری خارجی (Inion)', 'کندیل‌های پس‌سری (مفصل با C1)'],
    nursingNotes:
      'محل استراحت سر در بیماران بی‌حرکت است؛ در بیماران بستری طولانی در ICU بررسی منظم پوست ناحیه اکسیپیتال برای پیشگیری از زخم فشاری ضروری است.',
    focusTarget: [0, 1.6, -0.08],
    focusDistance: 0.44,
  },
  {
    id: 'sphenoid',
    persianName: 'استخوان پروانه‌ای (اسفنوئید)',
    latinName: 'Os sphenoidale',
    englishName: 'Sphenoid bone',
    division: 'axial',
    region: 'cranium',
    regionLabel: 'کاسه سر',
    boneType: 'نامنظم (Irregular)',
    countInBody: 1,
    description:
      'استخوان کلیدی قاعده جمجمه با شکل پروانه‌ای که با تمام استخوان‌های کاسه سر مفصل می‌شود و زین ترکی (محل غده هیپوفیز) را در خود جای داده است.',
    landmarks: ['زین ترکی (Sella turcica)', 'بال بزرگ و کوچک', 'زوائد پتریگوئید', 'کانال اپتیک'],
    nursingNotes:
      'بسیاری از جراحی‌های تومور هیپوفیز از طریق سینوس اسفنوئید (Transsphenoidal) انجام می‌شوند؛ پرستاران پس از عمل باید نشت CSF از بینی و دیابت بی‌مزه را پایش کنند.',
    focusTarget: [0.055, 1.60, 0.035],
    focusDistance: 0.36,
  },
  {
    id: 'ethmoid',
    persianName: 'استخوان پرویزنی (اتموئید)',
    latinName: 'Os ethmoidale',
    englishName: 'Ethmoid bone',
    division: 'axial',
    region: 'cranium',
    regionLabel: 'کاسه سر',
    boneType: 'نامنظم (Irregular)',
    countInBody: 1,
    description:
      'استخوان اسفنجی و ظریف بین دو حفره چشم که سقف حفره بینی، دیواره میانی حدقه و تیغه فوقانی بینی را می‌سازد.',
    landmarks: ['صفحه غربالی (Cribriform plate)', 'زائده تاج خروسی (Crista galli)', 'تیغه عمودی'],
    nursingNotes:
      'در بیماران مشکوک به شکستگی قاعده جمجمه و صفحه غربالی اتموئید، جاگذاری لوله بینی-معده‌ای (NG Tube) ممنوع است زیرا خطر ورود لوله به فضای داخل جمجمه وجود دارد.',
    focusTarget: [0, 1.59, 0.075],
    focusDistance: 0.34,
  },

  // ======================== FACIAL BONES (14 bones) ========================
  {
    id: 'nasal',
    persianName: 'استخوان بینی (جفت)',
    latinName: 'Os nasale',
    englishName: 'Nasal bone',
    division: 'axial',
    region: 'facial',
    regionLabel: 'صورت',
    boneType: 'پهن (Flat)',
    countInBody: 2,
    description:
      'دو استخوان کوچک و مستطیلی که پل استخوانی قسمت فوقانی بینی را تشکیل می‌دهند و در پایین به غضروف بینی متصل می‌شوند.',
    landmarks: ['پل بینی', 'درز بین‌بینی', 'نازیون (Nasion)'],
    nursingNotes:
      'شایع‌ترین استخوان دچار شکستگی در تروماهای صورت است. در مراقبت پرستاری کنترل خونریزی (اپیستاکسی)، هماتوم سپتوم و باز بودن راه هوایی اولویت دارد.',
    focusTarget: [0, 1.59, 0.095],
    focusDistance: 0.32,
  },
  {
    id: 'maxilla',
    persianName: 'استخوان فک فوقانی (جفت)',
    latinName: 'Maxilla',
    englishName: 'Maxilla',
    division: 'axial',
    region: 'facial',
    regionLabel: 'صورت',
    boneType: 'نامنظم (Irregular)',
    countInBody: 2,
    description:
      'دو استخوان جفت که فک بالا، سقف دهان (کام سخت)، کف حفره چشم و دیواره‌های جانبی حفره بینی را تشکیل می‌دهند و دندان‌های بالا را نگه می‌دارند.',
    landmarks: ['قوس آلوئولار بالایی', 'سینوس ماگزیلاری', 'سوراخ اینفرااوربیتال', 'زائده کامی'],
    nursingNotes:
      'شکستگی‌های لوفور (Le Fort) در ماگزیلا می‌تواند با انسداد راه هوایی و خونریزی شدید همراه باشد؛ بررسی تقارن صورت و جفت شدن دندان‌ها مهم است.',
    focusTarget: [0, 1.545, 0.088],
    focusDistance: 0.34,
  },
  {
    id: 'zygomatic',
    persianName: 'استخوان گونه (جفت)',
    latinName: 'Os zygomaticum',
    englishName: 'Zygomatic bone',
    division: 'axial',
    region: 'facial',
    regionLabel: 'صورت',
    boneType: 'نامنظم (Irregular)',
    countInBody: 2,
    description:
      'دو استخوان برجسته در طرفین صورت که برجستگی گونه و دیواره جانبی-تحتانی حفره چشم را می‌سازند.',
    landmarks: ['قوس گونه‌ای (Zygomatic arch)', 'زائده فرونتال', 'زائده تمپورال'],
    nursingNotes:
      'در ضربات مستقیم صورت، شکستگی سه‌پایه‌ای زایگوماتیک می‌تواند باعث دوبینی، بی‌حسی گونه (عصب اینفرااوربیتال) و محدودیت باز شدن دهان شود.',
    focusTarget: [0.055, 1.56, 0.075],
    focusDistance: 0.34,
  },
  {
    id: 'mandible',
    persianName: 'استخوان فک تحتانی',
    latinName: 'Mandibula',
    englishName: 'Mandible',
    division: 'axial',
    region: 'facial',
    regionLabel: 'صورت',
    boneType: 'نامنظم (Irregular)',
    countInBody: 1,
    description:
      'بزرگ‌ترین، محکم‌ترین و تنها استخوان متحرک صورت که از طریق مفصل فکی-گیجگاهی (TMJ) حرکت جویدن و تکلم را ممکن می‌سازد.',
    landmarks: ['تنه و زاویه فک (Angle)', 'شاخه صعودی (Ramus)', 'زائده کندیلار و کورونوئید', 'سوراخ چانه‌ای'],
    nursingNotes:
      'در مانور باز کردن راه هوایی بیماران مشکوک به آسیب گردنی (مانور Jaw Thrust)، زاویه فک تحتانی به سمت جلو رانده می‌شود تا زبان از راه هوایی دور شود.',
    focusTarget: [0, 1.49, 0.075],
    focusDistance: 0.36,
  },
  {
    id: 'lacrimal',
    persianName: 'استخوان اشکی (جفت)',
    latinName: 'Os lacrimale',
    englishName: 'Lacrimal bone',
    division: 'axial',
    region: 'facial',
    regionLabel: 'صورت',
    boneType: 'نامنظم (Irregular)',
    countInBody: 2,
    description:
      'کوچک‌ترین و ظریف‌ترین استخوان‌های صورت که در بخش قدامی-میانی دیواره حدقه چشم قرار داشته و مجرای اشکی-بینی از آن عبور می‌کند.',
    landmarks: ['ناودان اشکی (Lacrimal groove)', 'ستیغ اشکی خلفی'],
    nursingNotes:
      'مجرای نازولاکریمال روی این استخوان قرار دارد؛ هنگام تجویز قطره‌های چشمی سیستمیک (مثل بتابلوکرها)، فشار ملایم به گوشه داخلی چشم (Punctal occlusion) جذب سیستمیک را کاهش می‌دهد.',
    focusTarget: [0.025, 1.585, 0.082],
    focusDistance: 0.3,
  },
  {
    id: 'palatine',
    persianName: 'استخوان کامی (جفت)',
    latinName: 'Os palatinum',
    englishName: 'Palatine bone',
    division: 'axial',
    region: 'facial',
    regionLabel: 'صورت',
    boneType: 'نامنظم (Irregular)',
    countInBody: 2,
    description:
      'دو استخوان L-شکل در عمق صورت که یک‌سوم خلفی کام سخت، دیواره جانبی حفره بینی و بخش کوچکی از کف اوربیت را می‌سازند.',
    landmarks: ['صفحه افقی (کام سخت خلفی)', 'صفحه عمودی', 'سوراخ کامی بزرگ'],
    nursingNotes:
      'عدم جوش‌خوردگی صفحات افقی کام در دوره جنینی منجر به شکاف کام (Cleft palate) می‌شود که نیاز به تکنیک‌های ویژه تغذیه نوزاد و ترمیم جراحی دارد.',
    focusTarget: [0.015, 1.54, 0.055],
    focusDistance: 0.32,
  },
  {
    id: 'inferior_nasal_concha',
    persianName: 'شاخک تحتانی بینی (جفت)',
    latinName: 'Concha nasalis inferior',
    englishName: 'Inferior nasal concha',
    division: 'axial',
    region: 'facial',
    regionLabel: 'صورت',
    boneType: 'نامنظم (Irregular)',
    countInBody: 2,
    description:
      'دو استخوان طوماری‌شکل در دیواره جانبی حفره بینی که جریان هوای تنفسی را چرخانده، گرم و مرطوب می‌کنند.',
    landmarks: ['مئاتوس تحتانی بینی', 'زائده اشکی و اتموئیدال'],
    nursingNotes:
      'هنگام ساکشن نازوتراکئال یا جاگذاری ایروی بینی (NPA)، هدایت لوله در امتداد کف حفره بینی و زیر شاخک تحتانی از خونریزی مخاطی جلوگیری می‌کند.',
    focusTarget: [0.014, 1.56, 0.082],
    focusDistance: 0.3,
  },
  {
    id: 'vomer',
    persianName: 'استخوان تیغه بینی (وومر)',
    latinName: 'Vomer',
    englishName: 'Vomer',
    division: 'axial',
    region: 'facial',
    regionLabel: 'صورت',
    boneType: 'پهن (Flat)',
    countInBody: 1,
    description:
      'استخوانی تیغه‌مانند و منفرد در خط وسط بینی که بخش تحتانی-خلفی سپتوم استخوانی بینی را تشکیل می‌دهد.',
    landmarks: ['بال‌های وومر', 'لبه خلفی آزاد (کوآنا)'],
    nursingNotes:
      'انحراف تیغه بینی (سپتوم) یکی از علل شایع انسداد یک‌طرفه بینی است که قبل از جاگذاری لوله بینی-معده‌ای باید از نظر باز بودن سوراخ‌های بینی بررسی شود.',
    focusTarget: [0, 1.565, 0.085],
    focusDistance: 0.3,
  },

  // ======================== HYOID & AUDITORY OSSICLES (7 bones) ========================
  {
    id: 'hyoid',
    persianName: 'استخوان لامی (هیوئید)',
    latinName: 'Os hyoideum',
    englishName: 'Hyoid bone',
    division: 'axial',
    region: 'hyoid_ear',
    regionLabel: 'گردن و گوش',
    boneType: 'نامنظم (Irregular)',
    countInBody: 1,
    description:
      'تنها استخوان بدن که با هیچ استخوان دیگری مفصل نمی‌شود؛ در قدام گردن و بالای حنجره قرار دارد و تکیه‌گاه عضلات زبان و بلع است.',
    landmarks: ['تنه (Body)', 'شاخ‌های بزرگ (Greater horns)', 'شاخ‌های کوچک'],
    nursingNotes:
      'در سطح مهره C3 لمس می‌شود و مرجع مهمی در معاینه گردن و ارزیابی دیسفاژی (اختلال بلع) و تروماهای فشاری گردن محسوب می‌شود.',
    focusTarget: [0, 1.445, 0.045],
    focusDistance: 0.34,
  },
  {
    id: 'auditory_ossicles',
    persianName: 'استخوانچه‌های گوش میانی (چکشی، سندانی، رکابی)',
    latinName: 'Ossicula auditus (Malleus, Incus, Stapes)',
    englishName: 'Auditory ossicles (Malleus, Incus, Stapes)',
    division: 'axial',
    region: 'hyoid_ear',
    regionLabel: 'گردن و گوش',
    boneType: 'نامنظم (Irregular)',
    countInBody: 6,
    description:
      'سه جفت کوچک‌ترین استخوان‌های بدن انسان درون حفره گوش میانی (در دو طرف) که ارتعاشات پرده صماخ را تقویت کرده و به گوش داخلی منتقل می‌کنند.',
    landmarks: ['چکشی (Malleus - 2 عدد)', 'سندانی (Incus - 2 عدد)', 'رکابی (Stapes - 2 عدد، کوچک‌ترین استخوان بدن)'],
    nursingNotes:
      'چسبندگی استخوانچه رکابی (اتوسکلروز) یا عفونت مکرر گوش میانی (اوتیت مدیا) سبب افت شنوایی انتقالی می‌شود؛ آزمون‌های رینه و وبر برای بررسی آن به کار می‌روند.',
    focusTarget: [0.068, 1.585, -0.005],
    focusDistance: 0.3,
  },

  // ======================== VERTEBRAL COLUMN (26 bones) ========================
  {
    id: 'cervical_c1',
    persianName: 'مهره اول گردنی (اطلس)',
    latinName: 'Atlas (Vertebra cervicalis I)',
    englishName: 'Atlas (C1)',
    division: 'axial',
    region: 'vertebral',
    regionLabel: 'ستون فقرات',
    boneType: 'نامنظم (Irregular)',
    countInBody: 1,
    description:
      'مهره حلقوی‌شکل اول گردن که فاقد تنه و زائده خاری است و وزن جمجمه را تحمل کرده و حرکت «بله» (خم و راست شدن سر) را ایجاد می‌کند.',
    landmarks: ['توده‌های جانبی', 'قوس قدامی و خلفی', 'سوراخ عرضی (عبور شریان مهره‌ای)'],
    nursingNotes:
      'در آسیب‌های گردنی، بی‌حرکت‌سازی فوری با کلار گردنی (Cervical collar) قبل از هرگونه جابه‌جایی بیمار برای پیشگیری از آسیب طناب نخاعی در سطح C1-C2 الزامی است.',
    focusTarget: [0, 1.485, -0.025],
    focusDistance: 0.38,
  },
  {
    id: 'cervical_c2',
    persianName: 'مهره دوم گردنی (آکسیس / محور)',
    latinName: 'Axis (Vertebra cervicalis II)',
    englishName: 'Axis (C2)',
    division: 'axial',
    region: 'vertebral',
    regionLabel: 'ستون فقرات',
    boneType: 'نامنظم (Irregular)',
    countInBody: 1,
    description:
      'دومین مهره گردنی که دارای زائده دندانی (Dens / Odontoid process) است و با اطلس مفصل شده و چرخش سر به طرفین («نه» گفتن) را ممکن می‌سازد.',
    landmarks: ['زائده دندانی (Dens)', 'تنه مهره', 'زائده خاری دوشاخه'],
    nursingNotes:
      'شکستگی زائده دندانی C2 در تصادفات و سقوط سالمندان بسیار خطرناک است و می‌تواند مستقیماً باعث فلج تنفسی و آسیب بصل‌النخاع شود.',
    focusTarget: [0, 1.462, -0.025],
    focusDistance: 0.38,
  },
  {
    id: 'cervical_c3_c7',
    persianName: 'مهره‌های گردنی (C3 تا C7)',
    latinName: 'Vertebrae cervicales (C3–C7)',
    englishName: 'Cervical vertebrae (C3–C7)',
    division: 'axial',
    region: 'vertebral',
    regionLabel: 'ستون فقرات',
    boneType: 'نامنظم (Irregular)',
    countInBody: 5,
    description:
      'پنج مهره میانی و تحتانی گردن با تنه کوچک، سوراخ‌های عرضی برای شریان مهره‌ای و زائده خاری برجسته در C7 (مهره برجسته).',
    landmarks: ['مهره برجسته C7 (Vertebra prominens)', 'سوراخ عرضی', 'کانال مهره‌ای مثلثی'],
    nursingNotes:
      'زائده خاری C7 برجسته‌ترین نقطه پشت گردن است و به عنوان لندمارک استاندارد برای شمارش مهره‌های سینه‌ای و جای‌گذاری الکترودها و معاینه نخاعی استفاده می‌شود.',
    focusTarget: [0, 1.40, -0.03],
    focusDistance: 0.44,
  },
  {
    id: 'thoracic_vertebrae',
    persianName: 'مهره‌های سینه‌ای (T1 تا T12)',
    latinName: 'Vertebrae thoracicae (T1–T12)',
    englishName: 'Thoracic vertebrae (T1–T12)',
    division: 'axial',
    region: 'vertebral',
    regionLabel: 'ستون فقرات',
    boneType: 'نامنظم (Irregular)',
    countInBody: 12,
    description:
      'دوازده مهره بخش میانی ستون فقرات با تنه قلبی‌شکل، زوائد خاری کشیده و مایل به پایین، و رویه‌های مفصلی برای اتصال به دنده‌ها.',
    landmarks: ['رویه‌های مفصلی دنده‌ای (Costal facets)', 'زائده خاری مایل', 'زوائد عرضی'],
    nursingNotes:
      'انحنای بیش از حد قوز پشت (کیفوز) در سالمندان اغلب ناشی از شکستگی‌های فشاری استئوپروتیک مهره‌های سینه‌ای است که ظرفیت تنفسی را کاهش می‌دهد.',
    focusTarget: [0, 1.22, -0.055],
    focusDistance: 0.65,
  },
  {
    id: 'lumbar_vertebrae',
    persianName: 'مهره‌های کمری (L1 تا L5)',
    latinName: 'Vertebrae lumbales (L1–L5)',
    englishName: 'Lumbar vertebrae (L1–L5)',
    division: 'axial',
    region: 'vertebral',
    regionLabel: 'ستون فقرات',
    boneType: 'نامنظم (Irregular)',
    countInBody: 5,
    description:
      'پنج مهره حجیم و تنومند در پایین کمر که بیشترین وزن بالاتنه را تحمل می‌کنند و زوائد خاری ضخیم و افقی دارند.',
    landmarks: ['تنه مهره‌ای بزرگ لوبیایی', 'زوائد پستانی و عرضی', 'فضای بین‌مهره‌ای L3-L4 و L4-L5'],
    nursingNotes:
      'پونکسیون کمری (LP / مایع نخاعی) و بی‌حسی نخاعی معمولاً در فضای L3-L4 یا L4-L5 (در امتداد خط بین ستیغ‌های ایلیاک) انجام می‌شود تا به مخروط انتهایی نخاع (L1-L2) آسیب نرسد.',
    focusTarget: [0, 0.99, -0.035],
    focusDistance: 0.52,
  },
  {
    id: 'sacrum',
    persianName: 'استخوان خاجی (ساکروم)',
    latinName: 'Os sacrum',
    englishName: 'Sacrum',
    division: 'axial',
    region: 'vertebral',
    regionLabel: 'ستون فقرات',
    boneType: 'نامنظم (Irregular)',
    countInBody: 1,
    description:
      'استخوان مثلثی‌شکل و خمیده که از جوش خوردن ۵ مهره ساکرال (S1–S5) ایجاد شده و ستون فقرات را به کمربند لگنی متصل می‌کند.',
    landmarks: ['دماغه ساکروم (Promontory)', 'سوراخ‌های ساکرال قدامی و خلفی', 'سطح گوشی‌شکل (مفصل ساکروایلیاک)'],
    nursingNotes:
      'ناحیه ساکروم شایع‌ترین محل بروز زخم فشاری (Pressure Injury) در بیماران بستری در وضعیت خوابیده به پشت (Supine) است؛ تغییر پوزیشن هر ۲ ساعت ضروری است.',
    focusTarget: [0, 0.87, -0.055],
    focusDistance: 0.44,
  },
  {
    id: 'coccyx',
    persianName: 'استخوان دنبالچه',
    latinName: 'Os coccygis',
    englishName: 'Coccyx',
    division: 'axial',
    region: 'vertebral',
    regionLabel: 'ستون فقرات',
    boneType: 'نامنظم (Irregular)',
    countInBody: 1,
    description:
      'انتهایی‌ترین بخش ستون فقرات که از اتصال ۳ تا ۵ مهره ابتدایی کوچک تشکیل شده و محل چسبندگی عضلات و رباط‌های کف لگن است.',
    landmarks: ['شاخ‌های دنبالچه‌ای (Coccygeal cornua)', 'رأس دنبالچه'],
    nursingNotes:
      'زمین‌خوردن روی نشیمنگاه می‌تواند باعث کبودی یا شکستگی دنبالچه (کوکسیدینیا) شود؛ استفاده از بالشتک دونات‌شکل هنگام نشستن درد را کاهش می‌دهد.',
    focusTarget: [0, 0.785, -0.06],
    focusDistance: 0.34,
  },

  // ======================== THORACIC CAGE (25 bones) ========================
  {
    id: 'sternum',
    persianName: 'استخوان جناغ سینه',
    latinName: 'Sternum',
    englishName: 'Sternum',
    division: 'axial',
    region: 'thoracic',
    regionLabel: 'قفسه سینه',
    boneType: 'پهن (Flat)',
    countInBody: 1,
    description:
      'استخوان خنجری‌شکل و پهن در خط وسط قدام قفسه سینه شامل سه بخش دستگیره (Manubrium)، تنه (Body) و زائده خنجری (Xiphoid process).',
    landmarks: ['بریدگی ژوگولار (Suprasternal notch)', 'زاویه لوئیس (Sternal angle - دنده ۲)', 'زائده خنجری (Xiphoid)'],
    nursingNotes:
      'نیمه تحتانی تنه جناغ محل قرارگیری دست برای ماساژ قلبی (CPR) است؛ پرهیز از فشار روی زائده خنجری برای جلوگیری از پارگی کبد حیاتی است. همچنین محل نمونه‌گیری مغز استخوان و برش جراحی قلب باز است.',
    focusTarget: [0, 1.24, 0.105],
    focusDistance: 0.48,
  },
  {
    id: 'true_ribs',
    persianName: 'دنده‌های حقیقی (زوج‌های ۱ تا ۷)',
    latinName: 'Costae verae (I–VII)',
    englishName: 'True ribs (Pairs 1–7)',
    division: 'axial',
    region: 'thoracic',
    regionLabel: 'قفسه سینه',
    boneType: 'پهن (Flat)',
    countInBody: 14,
    description:
      'هفت جفت دنده فوقانی قفسه سینه که هر کدام مستقیماً توسط غضروف دنده‌ای اختصاصی خود به استخوان جناغ متصل می‌شوند و از قلب و ریه‌ها محافظت می‌کنند.',
    landmarks: ['سر و گردن دنده', 'تکمه دنده', 'ناودان دنده‌ای (مسیر عروق و اعصاب بین‌دنده‌ای)'],
    nursingNotes:
      'فضاهای بین‌دنده‌ای دنده‌های حقیقی مرجع شمارش برای محل سمع صداهای قلبی (نقاط آئورتیک، پولمونیک، تریکوسپید و میترال در فضای ۵) و تعبیه چست‌تیوب هستند.',
    focusTarget: [0.09, 1.28, 0.04],
    focusDistance: 0.62,
  },
  {
    id: 'false_ribs',
    persianName: 'دنده‌های کاذب (زوج‌های ۸ تا ۱۰)',
    latinName: 'Costae spuriae (VIII–X)',
    englishName: 'False ribs (Pairs 8–10)',
    division: 'axial',
    region: 'thoracic',
    regionLabel: 'قفسه سینه',
    boneType: 'پهن (Flat)',
    countInBody: 6,
    description:
      'سه جفت دنده بعدی که غضروف‌هایشان مستقیماً به جناغ نمی‌رسند، بلکه به غضروف دنده هفتم متصل شده و حاشیه دنده‌ای (Costal margin) را می‌سازند.',
    landmarks: ['غضروف دنده‌ای مشترک', 'حاشیه دنده‌ای تحتانی'],
    nursingNotes:
      'حاشیه دنده‌ای سمت راست محل لمس لبه کبد در معاینه شکم و سمت چپ محافظ طحال است؛ در ترومای دنده‌های ۸ تا ۱۰ همیشه باید پارگی کبد یا طحال را رد کرد.',
    focusTarget: [0.11, 1.13, 0.04],
    focusDistance: 0.56,
  },
  {
    id: 'floating_ribs',
    persianName: 'دنده‌های آزاد / شناور (زوج‌های ۱۱ و ۱۲)',
    latinName: 'Costae fluctuantes (XI–XII)',
    englishName: 'Floating ribs (Pairs 11–12)',
    division: 'axial',
    region: 'thoracic',
    regionLabel: 'قفسه سینه',
    boneType: 'پهن (Flat)',
    countInBody: 4,
    description:
      'دو جفت پایینی دنده‌ها که تنها در عقب به مهره‌های T11 و T12 متصل بوده و در جلو هیچ اتصالی به جناغ یا غضروف‌های بالایی ندارند.',
    landmarks: ['انتهای آزاد غضروفی', 'اتصال منفرد خلفی به T11-T12'],
    nursingNotes:
      'زاویه دنده‌ای-مهره‌ای (CVA) در زیر دنده دوازدهم محل دق برای بررسی حساسیت و عفونت کلیه (پیلونفریت) در معاینات پرستاری است.',
    focusTarget: [0.105, 1.05, -0.02],
    focusDistance: 0.5,
  },

  // ======================== PECTORAL GIRDLE (4 bones) ========================
  {
    id: 'clavicle',
    persianName: 'استخوان ترقوه (جفت)',
    latinName: 'Clavicula',
    englishName: 'Clavicle',
    division: 'appendicular',
    region: 'pectoral',
    regionLabel: 'کمربند شانه‌ای',
    boneType: 'دراز (Long)',
    countInBody: 2,
    description:
      'استخوان دراز با انحنای S-شکل در بالای قفسه سینه که جناغ را به استخوان کتف متصل کرده و شانه را در جای خود نگه می‌دارد.',
    landmarks: ['انتهای استرنال (میانی)', 'انتهای آکرومیال (جانبی)', 'شیار ساب‌کلاوین'],
    nursingNotes:
      'شایع‌ترین استخوان دچار شکستگی در کودکان و بزرگسالان در اثر افتادن روی شانه یا دست باز است. به دلیل مجاورت نزدیک با عروق ساب‌کلاوین و شبکه بازویی، بررسی نبض رادیال و حس دست پس از شکستگی ضروری است.',
    focusTarget: [0.09, 1.38, 0.075],
    focusDistance: 0.48,
  },
  {
    id: 'scapula',
    persianName: 'استخوان کتف (جفت)',
    latinName: 'Scapula',
    englishName: 'Scapula',
    division: 'appendicular',
    region: 'pectoral',
    regionLabel: 'کمربند شانه‌ای',
    boneType: 'پهن (Flat)',
    countInBody: 2,
    description:
      'استخوان پهن و مثلثی‌شکل در بخش خلفی قفسه سینه (روی دنده‌های ۲ تا ۷) که گودی کاسه‌ای (گلنوئید) آن با سر استخوان بازو مفصل شانه را می‌سازد.',
    landmarks: ['زائده آکرومیون (Acromion)', 'خار کتف (Spine)', 'حفره گلنوئید', 'زائده کوراکوئید'],
    nursingNotes:
      'زائده آکرومیون لندمارک اصلی برای تعیین محل تزریق عضلانی (IM) در عضله دلتوئید است (۲ تا ۳ انگشت زیر لبه تحتانی آکرومیون).',
    focusTarget: [0.135, 1.29, -0.085],
    focusDistance: 0.54,
  },

  // ======================== UPPER LIMB (6 bones) ========================
  {
    id: 'humerus',
    persianName: 'استخوان بازو (جفت)',
    latinName: 'Humerus',
    englishName: 'Humerus',
    division: 'appendicular',
    region: 'upper_limb',
    regionLabel: 'اندام فوقانی',
    boneType: 'دراز (Long)',
    countInBody: 2,
    description:
      'بزرگ‌ترین و بلندترین استخوان اندام فوقانی که در بالا با حفره گلنوئید کتف (مفصل شانه) و در پایین با زند زبرین و زیرین (مفصل آرنج) مفصل می‌شود.',
    landmarks: ['سر و گردن جراحی', 'تکمه بزرگ و کوچک', 'برجستگی دلتوئید', 'ناودان عصب رادیال', 'اپیکوندیل داخلی و خارجی'],
    nursingNotes:
      'شکستگی تنه استخوان بازو می‌تواند به عصب رادیال آسیب بزند و باعث افتادگی مچ دست (Wrist drop) شود؛ بررسی اکستانسیون مچ و انگشتان در ارزیابی نوروواسکولار الزامی است.',
    focusTarget: [0.22, 1.2, 0.0],
    focusDistance: 0.62,
  },
  {
    id: 'radius',
    persianName: 'استخوان زند زبرین / رادیوس (جفت)',
    latinName: 'Radius',
    englishName: 'Radius',
    division: 'appendicular',
    region: 'upper_limb',
    regionLabel: 'اندام فوقانی',
    boneType: 'دراز (Long)',
    countInBody: 2,
    description:
      'استخوان جانبی (سمت شست) ساعد که سر آن در آرنج می‌چرخد تا حرکات سوپینیشن و پرونیشن ساعد ایجاد شود و انتهای تحتانی پهن آن مفصل اصلی مچ دست را می‌سازد.',
    landmarks: ['سر رادیوس', 'برجستگی رادیال', 'زائده نیزه‌ای رادیال (Styloid process)'],
    nursingNotes:
      'شکستگی دیستال رادیوس (شکستگی کولیس / Colles fracture) پس از افتادن روی دست باز بسیار شایع است. نبض شریان رادیال نیز دقیقاً در سطح قدامی انتهای دیستال این استخوان لمس می‌شود.',
    focusTarget: [0.285, 0.94, 0.025],
    focusDistance: 0.56,
  },
  {
    id: 'ulna',
    persianName: 'استخوان زند زیرین / اولنا (جفت)',
    latinName: 'Ulna',
    englishName: 'Ulna',
    division: 'appendicular',
    region: 'upper_limb',
    regionLabel: 'اندام فوقانی',
    boneType: 'دراز (Long)',
    countInBody: 2,
    description:
      'استخوان میانی (سمت انگشت کوچک) ساعد که در بالا با زائده آرنجی (اولکرانون) لولای پایدار مفصل آرنج را تشکیل می‌دهد.',
    landmarks: ['زائده اولکرانون (آرنج)', 'بریدگی قرقره‌ای (Trochlear notch)', 'سر اولنا و زائده استایلوئید'],
    nursingNotes:
      'زائده اولکرانون به عنوان نقطه اتکا در بررسی بالینی آرنج و نیز محافظت از تکیه‌گاه عصبی اولنار در بیماران بستری (پیشگیری از نوروپاتی فشاری آرنج) اهمیت دارد.',
    focusTarget: [0.255, 0.94, -0.015],
    focusDistance: 0.56,
  },

  // ======================== HAND: CARPALS, METACARPALS, PHALANGES (54 bones) ========================
  {
    id: 'carpal_scaphoid',
    persianName: 'استخوان ناوی مچ دست / اسکافوئید (جفت)',
    latinName: 'Os scaphoideum',
    englishName: 'Scaphoid bone',
    division: 'appendicular',
    region: 'hand',
    regionLabel: 'دست و مچ',
    boneType: 'کوتاه (Short)',
    countInBody: 2,
    description:
      'بزرگ‌ترین استخوان ردیف پروگزیمال مچ دست در سمت شست که کف انفیه‌دان آناتومیک (Anatomical snuffbox) را تشکیل می‌دهد.',
    landmarks: ['تکمه اسکافوئید', 'کمر استخوان (محل تغذیه خونی)'],
    nursingNotes:
      'شایع‌ترین استخوان کارپال دچار شکستگی است؛ به دلیل خون‌رسانی معکوس، خطر نکروز آواسکولار و جوش نخوردن بالایی دارد. درد در انفیه‌دان آناتومیک حتی با رادیوگرافی اولیه نرمال نیازمند آتل‌بندی است.',
    focusTarget: [0.315, 0.81, 0.025],
    focusDistance: 0.28,
  },
  {
    id: 'carpal_lunate',
    persianName: 'استخوان هلالی مچ دست / لونیت (جفت)',
    latinName: 'Os lunatum',
    englishName: 'Lunate bone',
    division: 'appendicular',
    region: 'hand',
    regionLabel: 'دست و مچ',
    boneType: 'کوتاه (Short)',
    countInBody: 2,
    description:
      'استخوان هلالی‌شکل در مرکز ردیف پروگزیمال مچ دست که بین اسکافوئید و تریکتروم قرار دارد و با رادیوس مفصل می‌شود.',
    landmarks: ['سطح مفصلی هلالی برای کاپیتیت', 'وجه مفصلی پروگزیمال'],
    nursingNotes:
      'دررفتگی قدامی لونیت می‌تواند مستقیماً به عصب مدین داخل تونل کارپال فشار وارد کند و باعث علائم حاد سندرم تونل کارپال (گزگز انگشتان ۱ تا ۳) شود.',
    focusTarget: [0.30, 0.812, 0.012],
    focusDistance: 0.28,
  },
  {
    id: 'carpal_triquetrum',
    persianName: 'استخوان هرمی مچ دست / تریکتروم (جفت)',
    latinName: 'Os triquetrum',
    englishName: 'Triquetrum bone',
    division: 'appendicular',
    region: 'hand',
    regionLabel: 'دست و مچ',
    boneType: 'کوتاه (Short)',
    countInBody: 2,
    description:
      'استخوان هرمی‌شکل در بخش میانی (سمت اولنار) ردیف اول مچ دست که روی سطح قدامی آن استخوان پیزیفورم قرار می‌گیرد.',
    landmarks: ['وجه مفصلی بیضی برای پیزیفورم', 'سطح خلفی رباطی'],
    nursingNotes:
      'دومین استخوان شایع کارپال از نظر شکستگی (به‌ویژه شکستگی‌های کندگی پشتی در اثر هیپراکستانسیون مچ دست) محسوب می‌شود.',
    focusTarget: [0.285, 0.812, 0.0],
    focusDistance: 0.28,
  },
  {
    id: 'carpal_pisiform',
    persianName: 'استخوان نخودی مچ دست / پیزیفورم (جفت)',
    latinName: 'Os pisiforme',
    englishName: 'Pisiform bone',
    division: 'appendicular',
    region: 'hand',
    regionLabel: 'دست و مچ',
    boneType: 'کنجدی (Sesamoid)',
    countInBody: 2,
    description:
      'استخوان کوچک و نخودی‌شکل درون تاندون عضله فلکسور کارپی اولناریس که در سطح قدامی استخوان تریکتروم لمس می‌شود.',
    landmarks: ['برجستگی پالمار اولنار مچ دست', 'لندمارک کانال گویان (عصب اولنار)'],
    nursingNotes:
      'در لبه میانی قدام مچ دست به‌راحتی لمس می‌شود و همراه با قلاب هامیت، سقف کانال گویان (محل عبور عصب اولنار) را می‌سازد.',
    focusTarget: [0.282, 0.808, 0.014],
    focusDistance: 0.26,
  },
  {
    id: 'carpal_trapezium',
    persianName: 'استخوان ذوزنقه‌ای / تراپزیوم (جفت)',
    latinName: 'Os trapezium',
    englishName: 'Trapezium bone',
    division: 'appendicular',
    region: 'hand',
    regionLabel: 'دست و مچ',
    boneType: 'کوتاه (Short)',
    countInBody: 2,
    description:
      'استخوانی در بخش جانبی ردیف دیستال مچ دست با سطح مفصلی زینی‌شکل که با متاکارپ اول (شست) مفصل شده و حرکت اپوزیشن شست را ممکن می‌سازد.',
    landmarks: ['مفصل زینی کارپومتاکارپال اول', 'تکمه تراپزیوم'],
    nursingNotes:
      'مفصل بین تراپزیوم و متاکارپ شست یکی از شایع‌ترین مفاصل دچار استئوآرتریت دست در سالمندان است که سبب درد پایه شست هنگام گرفتن اشیا می‌شود.',
    focusTarget: [0.318, 0.79, 0.028],
    focusDistance: 0.28,
  },
  {
    id: 'carpal_trapezoid',
    persianName: 'استخوان شبه‌ذوزنقه / تراپزوئید (جفت)',
    latinName: 'Os trapezoidum',
    englishName: 'Trapezoid bone',
    division: 'appendicular',
    region: 'hand',
    regionLabel: 'دست و مچ',
    boneType: 'کوتاه (Short)',
    countInBody: 2,
    description:
      'کوچک‌ترین استخوان ردیف دیستال مچ دست که به شکل گوه بین تراپزیوم و کاپیتیت قرار گرفته و با متاکارپ دوم مفصل می‌شود.',
    landmarks: ['سطوح گوه ای مفصلی', 'اتصال محکم با متاکارپ ۲'],
    nursingNotes:
      'به دلیل قرارگیری محکم میان استخوان‌های مجاور، کمترین میزان شکستگی را در میان استخوان‌های کارپال دارد.',
    focusTarget: [0.308, 0.79, 0.018],
    focusDistance: 0.26,
  },
  {
    id: 'carpal_capitate',
    persianName: 'استخوان بزرگ مچ دست / کاپیتیت (جفت)',
    latinName: 'Os capitatum',
    englishName: 'Capitate bone',
    division: 'appendicular',
    region: 'hand',
    regionLabel: 'دست و مچ',
    boneType: 'کوتاه (Short)',
    countInBody: 2,
    description:
      'بزرگ‌ترین و مرکزی‌ترین استخوان مچ دست که سر گرد آن با لونیت و اسکافوئید مفصل شده و محور مرکزی حرکات مچ است.',
    landmarks: ['سر گرد کاپیتیت', 'گردن و تنه مرکزی'],
    nursingNotes:
      'در معاینه بالینی مچ دست، فرورفتگی خفیف دقیقاً پروگزیمال به پایه متاکارپ سوم نشانگر موقعیت کاپیتیت است و برای ارزیابی سینوویت مچ دست لمس می‌شود.',
    focusTarget: [0.298, 0.79, 0.01],
    focusDistance: 0.28,
  },
  {
    id: 'carpal_hamate',
    persianName: 'استخوان چنگکی مچ دست / هامیت (جفت)',
    latinName: 'Os hamatum',
    englishName: 'Hamate bone',
    division: 'appendicular',
    region: 'hand',
    regionLabel: 'دست و مچ',
    boneType: 'کوتاه (Short)',
    countInBody: 2,
    description:
      'استخوان گوه‌ای‌شکل در بخش میانی ردیف دیستال مچ دست که دارای یک زائده قلاب‌مانند برجسته در سطح کف دست است و با متاکارپ‌های ۴ و ۵ مفصل می‌شود.',
    landmarks: ['قلاب هامیت (Hook of hamate)', 'وجه مفصلی متاکارپ ۴ و ۵'],
    nursingNotes:
      'شکستگی قلاب هامیت در ورزشکاران راکت‌دار یا سقوط روی کف دست رخ می‌دهد و به دلیل مجاورت با شاخه عمقی عصب اولنار می‌تواند سبب ضعف عضلات ظریف دست شود.',
    focusTarget: [0.285, 0.79, 0.004],
    focusDistance: 0.28,
  },
  {
    id: 'metacarpals',
    persianName: 'استخوان‌های کف دست / متاکارپ‌ها (۱ تا ۵ جفت)',
    latinName: 'Ossa metacarpi (I–V)',
    englishName: 'Metacarpals (I–V)',
    division: 'appendicular',
    region: 'hand',
    regionLabel: 'دست و مچ',
    boneType: 'دراز (Long)',
    countInBody: 10,
    description:
      'پنج استخوان دراز مینیاتوری در کف هر دست (شماره‌گذاری از شست ۱ تا انگشت کوچک ۵) که بندهای انگشتان را به مچ دست متصل می‌کنند.',
    landmarks: ['قاعده (Base)', 'تنه (Shaft)', 'سر (Head - بند انگشتان یا Knuckles)'],
    nursingNotes:
      'شکستگی گردن متاکارپ پنجم (شکستگی بوکسور / Boxer fracture) در اثر ضربه با مشت بسته بسیار شایع است. در رگ‌گیری پشت دست از روی فضاهای بین متاکارپ‌ها استفاده می‌شود.',
    focusTarget: [0.305, 0.745, 0.015],
    focusDistance: 0.34,
  },
  {
    id: 'hand_phalanges',
    persianName: 'بندهای انگشتان دست / فالانژها (۲۸ عدد)',
    latinName: 'Phalanges manus (Proximalis, Media, Distalis)',
    englishName: 'Phalanges of the hand (14 per hand)',
    division: 'appendicular',
    region: 'hand',
    regionLabel: 'دست و مچ',
    boneType: 'دراز (Long)',
    countInBody: 28,
    description:
      'در هر دست ۱۴ استخوان بند انگشت وجود دارد: انگشت شست ۲ بند (پروگزیمال و دیستال) و چهار انگشت دیگر هر کدام ۳ بند (پروگزیمال، میانی و دیستال) دارند.',
    landmarks: ['بند پروگزیمال (۱۰ عدد)', 'بند میانی (۸ عدد)', 'بند دیستال (۱۰ عدد)'],
    nursingNotes:
      'پایش پرشدگی مویرگی (Capillary refill < 2 ثانیه) و پالس‌اکسیمتری روی بند دیستال انگشتان دست از ارزیابی‌های حیاتی پرستاری پس از گچ‌گیری یا آسیب عروقی اندام است.',
    focusTarget: [0.31, 0.675, 0.02],
    focusDistance: 0.34,
  },

  // ======================== PELVIC GIRDLE (2 bones) ========================
  {
    id: 'pelvis_coxal',
    persianName: 'استخوان لگن / بی‌نام (جفت: ایلئوم، ایسکیوم، پوبیس)',
    latinName: 'Os coxae (Ilium, Ischium, Pubis)',
    englishName: 'Hip / Pelvic bone (Coxal bone)',
    division: 'appendicular',
    region: 'pelvic',
    regionLabel: 'کمربند لگنی',
    boneType: 'نامنظم (Irregular)',
    countInBody: 2,
    description:
      'دو استخوان بزرگ لگنی که در دوران کودکی از سه بخش جداگانه خاصره (Ilium)، نشیمنگاهی (Ischium) و شرمگاهی (Pubis) تشکیل شده و در حفره حقه‌ای (استابولوم) به هم جوش می‌خورند.',
    landmarks: ['ستیغ ایلیاک (Iliac crest)', 'خار خاصره‌ای قدامی فوقانی (ASIS)', 'حفره استابولوم', 'برجستگی ایسکیال', 'ارتفاق عانه (Pubic symphysis)'],
    nursingNotes:
      'ستون فقرات از طریق لگن وزن را به پاها منتقل می‌کند. ستیغ ایلیاک خلفی-فوقانی محل استاندارد آسپیراسیون و بیوپسی مغز استخوان در بزرگسالان و نیز مرجع تزریق عضلانی ونتروگلوتئال (ایمن‌ترین محل تزریق IM) است.',
    focusTarget: [0.095, 0.91, 0.015],
    focusDistance: 0.56,
  },

  // ======================== LOWER LIMB (8 bones) ========================
  {
    id: 'femur',
    persianName: 'استخوان ران / فمور (جفت)',
    latinName: 'Os femoris (Femur)',
    englishName: 'Femur',
    division: 'appendicular',
    region: 'lower_limb',
    regionLabel: 'اندام تحتانی',
    boneType: 'دراز (Long)',
    countInBody: 2,
    description:
      'بلندترین، سنگین‌ترین و قوی‌ترین استخوان بدن انسان که در بالا با استابولوم لگن (مفصل ران) و در پایین با درشت‌نی و کشکک (مفصل زانو) مفصل می‌شود.',
    landmarks: ['سر و گردن فمور', 'تروکانتر بزرگ و کوچک', 'تنه فمور', 'کندیل داخلی و خارجی'],
    nursingNotes:
      'شکستگی گردن فمور در سالمندان مبتلا به پوکی استخوان بسیار شایع است و با کوتاه شدن و چرخش به خارج پا تظاهر می‌یابد؛ همچنین شکستگی تنه فمور خطر خونریزی شدید (تا ۱۵۰۰ میلی‌لیتر) و آمبولی چربی دارد.',
    focusTarget: [0.11, 0.68, 0.01],
    focusDistance: 0.72,
  },
  {
    id: 'patella',
    persianName: 'استخوان کشکک / پاتلا (جفت)',
    latinName: 'Patella',
    englishName: 'Patella',
    division: 'appendicular',
    region: 'lower_limb',
    regionLabel: 'اندام تحتانی',
    boneType: 'کنجدی (Sesamoid)',
    countInBody: 2,
    description:
      'بزرگ‌ترین استخوان کنجدی (سزاموئید) بدن که درون تاندون عضله چهارسر ران قرار گرفته و با افزایش اهرم مکانیکی، باز شدن زانو را تسهیل و از مفصل محافظت می‌کند.',
    landmarks: ['قاعده کشکک (بالا)', 'رأس کشکک (پایین)', 'سطح مفصلی خلفی'],
    nursingNotes:
      'دق روی تاندون زیر کشکک برای بررسی رفلکس وتری عمقی زانو (Patellar reflex - سطح نخاعی L2-L4) در معاینات عصبی و پایش بیماران تحت سولفات منیزیم استفاده می‌شود.',
    focusTarget: [0.105, 0.47, 0.052],
    focusDistance: 0.36,
  },
  {
    id: 'tibia',
    persianName: 'استخوان درشت‌نی / تیبیا (جفت)',
    latinName: 'Tibia',
    englishName: 'Tibia',
    division: 'appendicular',
    region: 'lower_limb',
    regionLabel: 'اندام تحتانی',
    boneType: 'دراز (Long)',
    countInBody: 2,
    description:
      'دومین استخوان بزرگ بدن و استخوان اصلی تحمل‌کننده وزن در ساق پا که در سمت داخل (مدیال) قرار گرفته و قوزک داخلی مچ پا را می‌سازد.',
    landmarks: ['پلاتوی تیبیا (کندیل‌های داخلی و خارجی)', 'تکمه درشت‌نی (Tibial tuberosity)', 'لبه قدامی تیز (ساق)', 'قوزک داخلی (Medial malleolus)'],
    nursingNotes:
      'بخش قدامی-داخلی پروگزیمال تیبیا (زیر تکمه درشت‌نی) نخستین و رایج‌ترین محل برای دسترسی داخل استخوانی (Intraosseous / IO access) در احیای اورژانسی کودکان و بزرگسالان هنگام عدم دسترسی وریدی است.',
    focusTarget: [0.095, 0.27, 0.015],
    focusDistance: 0.65,
  },
  {
    id: 'fibula',
    persianName: 'استخوان نازک‌نی / فیبولا (جفت)',
    latinName: 'Fibula',
    englishName: 'Fibula',
    division: 'appendicular',
    region: 'lower_limb',
    regionLabel: 'اندام تحتانی',
    boneType: 'دراز (Long)',
    countInBody: 2,
    description:
      'استخوان باریک و بلند در سمت خارج (لترال) ساق پا که مستقیماً وزن را تحمل نمی‌کند، اما محل اتصال عضلات و پایدارکننده مچ پا (قوزک خارجی) است.',
    landmarks: ['سر فیبولا (مجاور عصب پرونئال مشترک)', 'تنه باریک', 'قوزک خارجی (Lateral malleolus)'],
    nursingNotes:
      'عصب پرونئال مشترک دور گردن فیبولا می‌چرخد؛ فشار گچ ساق یا پوزیشن نادرست در اتاق عمل روی سر فیبولا می‌تواند موجب آسیب عصب و افتادگی پا (Foot drop) شود.',
    focusTarget: [0.128, 0.26, -0.012],
    focusDistance: 0.62,
  },

  // ======================== FOOT: TARSALS, METATARSALS, PHALANGES (52 bones) ========================
  {
    id: 'tarsal_calcaneus',
    persianName: 'استخوان پاشنه / کالکانئوس (جفت)',
    latinName: 'Calcaneus',
    englishName: 'Calcaneus',
    division: 'appendicular',
    region: 'foot',
    regionLabel: 'پا و مچ',
    boneType: 'کوتاه (Short)',
    countInBody: 2,
    description:
      'بزرگ‌ترین و قوی‌ترین استخوان مچ پا که پاشنه را تشکیل می‌دهد، تاندون آشیل به خلف آن متصل می‌شود و وزن بدن را به زمین منتقل می‌کند.',
    landmarks: ['تکمه پاشنه‌ای (محل اتصال تاندون آشیل)', 'سوستنتاکولوم تالی', 'سطح مفصلی با تالوس و کوبوئید'],
    nursingNotes:
      'پاشنه پا پس از ساکروم دومین محل شایع ایجاد زخم فشاری در بیماران بستری است؛ بالا نگه داشتن پاشنه با بالش زیر ساق (Floating heels) روش استاندارد پیشگیری است. در نوزادان لبه خارجی پاشنه محل خون‌گیری غربالگری است.',
    focusTarget: [0.105, 0.045, -0.015],
    focusDistance: 0.32,
  },
  {
    id: 'tarsal_talus',
    persianName: 'استخوان قاپ / تالوس (جفت)',
    latinName: 'Talus',
    englishName: 'Talus',
    division: 'appendicular',
    region: 'foot',
    regionLabel: 'پا و مچ',
    boneType: 'کوتاه (Short)',
    countInBody: 2,
    description:
      'دومین استخوان بزرگ مچ پا که بین استخوان‌های ساق (تیبیا و فیبولا) در بالا و پاشنه در پایین قرار گرفته و مفصل لولایی مچ پا را می‌سازد.',
    landmarks: ['قرقره تالوس (Trochlea)', 'گردن و سر تالوس'],
    nursingNotes:
      'تالوس هیچ اتصال عضلانی ندارد و خون‌رسانی محدودی دارد؛ شکستگی گردن تالوس خطر بالای نکروز آواسکولار و آرتروز زودرس مچ پا دارد.',
    focusTarget: [0.105, 0.082, 0.02],
    focusDistance: 0.3,
  },
  {
    id: 'tarsal_navicular',
    persianName: 'استخوان ناوی پا / ناویکولار (جفت)',
    latinName: 'Os naviculare',
    englishName: 'Navicular bone (foot)',
    division: 'appendicular',
    region: 'foot',
    regionLabel: 'پا و مچ',
    boneType: 'کوتاه (Short)',
    countInBody: 2,
    description:
      'استخوان قایقی‌شکل در بخش داخلی قوس طولی کف پا که در عقب با سر تالوس و در جلو با سه استخوان میخی مفصل می‌شود.',
    landmarks: ['تکمه ناویکولار (محل اتصال تاندون تیبیالیس خلفی)'],
    nursingNotes:
      'تکمه ناویکولار در لبه داخلی پا لمس می‌شود و مرجع کلیدی در ارزیابی صافی کف پا و اختلال تاندون تیبیالیس خلفی است.',
    focusTarget: [0.09, 0.068, 0.058],
    focusDistance: 0.28,
  },
  {
    id: 'tarsal_cuboid',
    persianName: 'استخوان مکعبی پا / کوبوئید (جفت)',
    latinName: 'Os cuboideum',
    englishName: 'Cuboid bone',
    division: 'appendicular',
    region: 'foot',
    regionLabel: 'پا و مچ',
    boneType: 'کوتاه (Short)',
    countInBody: 2,
    description:
      'استخوان مکعبی‌شکل در لبه خارجی مچ پا که بین پاشنه در عقب و متاتارس‌های ۴ و ۵ در جلو قرار دارد و قوس خارجی پا را تثبیت می‌کند.',
    landmarks: ['ناودان تاندون پرونئوس لونگوس', 'تکمه کوبوئید'],
    nursingNotes:
      'در پیچ‌خوردگی‌های شدید مچ پا، نیمه‌دررفتگی یا شکستگی فشاری کوبوئید می‌تواند سبب درد مداوم در لبه خارجی پا هنگام تحمل وزن شود.',
    focusTarget: [0.125, 0.055, 0.062],
    focusDistance: 0.28,
  },
  {
    id: 'tarsal_cuneiforms',
    persianName: 'استخوان‌های میخی پا: داخلی، میانی، خارجی (۳ جفت)',
    latinName: 'Ossa cuneiformia (Mediale, Intermedium, Laterale)',
    englishName: 'Cuneiform bones (Medial, Intermediate, Lateral)',
    division: 'appendicular',
    region: 'foot',
    regionLabel: 'پا و مچ',
    boneType: 'کوتاه (Short)',
    countInBody: 6,
    description:
      'سه استخوان گوه‌ای‌شکل در بخش میانی پا (داخلی، میانی و خارجی) که در ردیف جلو به متاتارس‌های ۱، ۲ و ۳ متصل شده و قوس عرضی پا را می‌سازند.',
    landmarks: ['میخی داخلی (بزرگ‌ترین، جفت)', 'میخی میانی (کوچک‌ترین، جفت)', 'میخی خارجی (جفت)'],
    nursingNotes:
      'مفصل بین استخوان‌های میخی و متاتارس‌های ۱ و ۲ (مفصل لیسفرانک) در پایداری قوس پا حیاتی است؛ تورم کف پا و کبودی کف‌پایی پس از ضربه هشداری برای آسیب لیسفرانک است.',
    focusTarget: [0.10, 0.062, 0.088],
    focusDistance: 0.3,
  },
  {
    id: 'metatarsals',
    persianName: 'استخوان‌های کف پا / متاتارس‌ها (۱ تا ۵ جفت)',
    latinName: 'Ossa metatarsi (I–V)',
    englishName: 'Metatarsals (I–V)',
    division: 'appendicular',
    region: 'foot',
    regionLabel: 'پا و مچ',
    boneType: 'دراز (Long)',
    countInBody: 10,
    description:
      'پنج استخوان دراز در بخش قدامی-میانی کف هر پا که از شست پا (متاتارس اول ضخیم‌ترین) تا انگشت کوچک (پنجم) شماره‌گذاری می‌شوند.',
    landmarks: ['سر متاتارس اول (تحمل‌کننده وزن)', 'تکمه قاعده متاتارس پنجم (محل شکستگی جونز)'],
    nursingNotes:
      'سر متاتارس‌های ۱ و ۵ نقاط پرفشار کف پا هستند که در بیماران دیابتی با نوروپاتی محیطی مستعد ایجاد زخم پای دیابتی (DFU) می‌باشند؛ معاینه روزانه کف پا در پرستاری دیابت حیاتی است.',
    focusTarget: [0.105, 0.045, 0.135],
    focusDistance: 0.34,
  },
  {
    id: 'foot_phalanges',
    persianName: 'بندهای انگشتان پا / فالانژها (۲۸ عدد)',
    latinName: 'Phalanges pedis (Proximalis, Media, Distalis)',
    englishName: 'Phalanges of the foot (14 per foot)',
    division: 'appendicular',
    region: 'foot',
    regionLabel: 'پا و مچ',
    boneType: 'دراز (Long)',
    countInBody: 28,
    description:
      'چهارده استخوان بند انگشت در هر پا (انگشت شست ۲ بند پروگزیمال و دیستال؛ چهار انگشت دیگر هر کدام ۳ بند: پروگزیمال، میانی و دیستال) که در تعادل و فاز فشار راه رفتن نقش دارند.',
    landmarks: ['بندهای پروگزیمال (۱۰ عدد)', 'بندهای میانی (۸ عدد)', 'بندهای دیستال (۱۰ عدد)'],
    nursingNotes:
      'بررسی رنگ، گرما، حس و پرشدگی مویرگی انگشتان پا به همراه لمس نبض پشت پایی (Dorsalis pedis بین متاتارس ۱ و ۲) بخش استاندارد چک ۵P نوروواسکولار پرستاری است.',
    focusTarget: [0.105, 0.032, 0.195],
    focusDistance: 0.34,
  },
];

export const BONE_MAP: Record<string, BoneInfo> = Object.fromEntries(
  BONES_CATALOG.map((b) => [b.id, b]),
);

export const TOTAL_BONE_COUNT = BONES_CATALOG.reduce((sum, b) => sum + b.countInBody, 0);

export interface QuizQuestion {
  id: string;
  question: string;
  targetBoneId: string;
  hint: string;
  clinicalRationale: string;
}

export const NURSING_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'در احیای قلبی-ریوی (CPR) بزرگسالان، محل صحیح قرارگیری پاشنه دست روی نیمه تحتانی کدام استخوان است؟',
    targetBoneId: 'sternum',
    hint: 'در خط وسط قدام قفسه سینه قرار دارد.',
    clinicalRationale: 'نیمه تحتانی تنه استخوان جناغ (Sternum) با پرهیز از زائده خنجری، فشار مؤثر بر قلب را بدون آسیب کبدی فراهم می‌کند.',
  },
  {
    id: 'q2',
    question: 'برای تزریق عضلانی (IM) در عضله دلتوئید، پرستار فاصله ۲ تا ۳ انگشت پایین‌تر از زائده آکرومیون کدام استخوان را نشانه می‌گیرد؟',
    targetBoneId: 'scapula',
    hint: 'استخوان پهن و مثلثی‌شکل در پشت شانه است.',
    clinicalRationale: 'زائده آکرومیون بخشی از استخوان کتف (Scapula) است و لندمارک اصلی تعیین نقطه ایمن تزریق دلتوئید محسوب می‌شود.',
  },
  {
    id: 'q3',
    question: 'در اورژانس اطفال و بزرگسالان هنگام عدم دسترسی وریدی، محل استاندارد تعبیه سوزن داخل‌استخوانی (IO) در پروگزیمال کدام استخوان است؟',
    targetBoneId: 'tibia',
    hint: 'استخوان بزرگ و وزن‌بردار سمت داخل ساق پا.',
    clinicalRationale: 'سطح قدامی-داخلی پروگزیمال درشت‌نی (Tibia)، دو سانتی‌متر زیر تکمه درشت‌نی، پوشش بافتی نازکی دارد و دسترسی سریع به مغز استخوان می‌دهد.',
  },
  {
    id: 'q4',
    question: 'شکستگی گردن کدام استخوان در سالمندان بسیار شایع بوده و با کوتاه شدن اندام و چرخش به خارج پا تظاهر می‌یابد؟',
    targetBoneId: 'femur',
    hint: 'بلندترین و قوی‌ترین استخوان بدن است.',
    clinicalRationale: 'شکستگی گردن استخوان ران (Femur) جریان خون سر فمور را تهدید کرده و با کوتاهی و روتیشن خارجی اندام همراه است.',
  },
  {
    id: 'q5',
    question: 'کبودی پشت گوش (نشانه بتل / Battle sign) نشانگر احتمال شکستگی قاعده جمجمه در کدام استخوان است؟',
    targetBoneId: 'temporal',
    hint: 'در طرفین جمجمه قرار دارد و مجرای گوش در آن است.',
    clinicalRationale: 'زائده ماستوئید بخشی از استخوان گیجگاهی (Temporal) است و اکیموز روی آن علامت کلاسیک شکستگی قاعده جمجمه است.',
  },
  {
    id: 'q6',
    question: 'پونکسیون کمری (LP) برای نمونه‌گیری مایع مغزی-نخاعی معمولاً در فضای بین‌مهره‌ای L3-L4 در کدام بخش ستون فقرات انجام می‌شود؟',
    targetBoneId: 'lumbar_vertebrae',
    hint: '۵ مهره بزرگ در ناحیه کمر هستند.',
    clinicalRationale: 'مهره‌های کمری (Lumbar vertebrae) در سطح L3-L4 پایین‌تر از انتهای طناب نخاعی (L1-L2) قرار دارند و ورود ایمن به فضای ساب‌آراکنوئید را ممکن می‌سازند.',
  },
  {
    id: 'q7',
    question: 'درد در گودی انفیه‌دان آناتومیک پس از افتادن روی دست باز، نشانه شکستگی پرخطر کدام استخوان مچ دست است؟',
    targetBoneId: 'carpal_scaphoid',
    hint: 'بزرگ‌ترین استخوان ردیف اول مچ در سمت شست است.',
    clinicalRationale: 'استخوان ناوی مچ دست (Scaphoid) خون‌رسانی معکوس دارد و در صورت تشخیص ندادن به‌موقع دچار نکروز آواسکولار می‌شود.',
  },
  {
    id: 'q8',
    question: 'ستیغ ایلیاک کدام استخوان، لندمارک اصلی برای تزریق عضلانی ایمن ونتروگلوتئال و بیوپسی مغز استخوان است؟',
    targetBoneId: 'pelvis_coxal',
    hint: 'کمربند استخوانی لگن را تشکیل می‌دهد.',
    clinicalRationale: 'استخوان لگن یا بی‌نام (Os coxae) با ستیغ ایلیاک و خار قدامی فوقانی (ASIS)، مثلث ایمن تزریق ونتروگلوتئال را مشخص می‌کند.',
  },
  {
    id: 'q9',
    question: 'برای ارزیابی نبض شریان رادیال در بخش قدامی-خارجی مچ دست، شریان روی انتهای دیستال کدام استخوان لمس می‌شود؟',
    targetBoneId: 'radius',
    hint: 'استخوان سمت شست ساعد است.',
    clinicalRationale: 'انتهای دیستال استخوان زند زبرین (Radius) بستر استخوانی محکمی برای فشردن و لمس نبض شریان رادیال فراهم می‌کند.',
  },
  {
    id: 'q10',
    question: 'بیمار دیابتی با نوروپاتی محیطی در سر کدام استخوان‌ها بیشترین خطر ابتلا به زخم فشاری کف پا را دارد؟',
    targetBoneId: 'metatarsals',
    hint: 'پنج استخوان کشیده بین مچ و انگشتان پا هستند.',
    clinicalRationale: 'سر استخوان‌های کف پا (Metatarsals) به‌ویژه متاتارس اول و پنجم بیشترین فشار را هنگام راه رفتن تحمل می‌کنند و مستعد زخم پای دیابتی هستند.',
  },
];

export const BONE_NEIGHBORS: Record<string, string[]> = {
  frontal: ['parietal', 'nasal', 'zygomatic', 'maxilla', 'sphenoid', 'ethmoid', 'lacrimal'],
  parietal: ['frontal', 'temporal', 'occipital', 'sphenoid'],
  temporal: ['parietal', 'occipital', 'sphenoid', 'zygomatic', 'mandible', 'auditory_ossicles'],
  occipital: ['parietal', 'temporal', 'sphenoid', 'cervical_c1'],
  sphenoid: ['frontal', 'parietal', 'temporal', 'occipital', 'ethmoid', 'zygomatic', 'palatine', 'vomer'],
  ethmoid: ['frontal', 'sphenoid', 'nasal', 'lacrimal', 'vomer', 'inferior_nasal_concha', 'maxilla'],
  nasal: ['frontal', 'maxilla', 'ethmoid'],
  maxilla: ['frontal', 'nasal', 'zygomatic', 'lacrimal', 'palatine', 'vomer', 'inferior_nasal_concha', 'ethmoid'],
  zygomatic: ['frontal', 'maxilla', 'temporal', 'sphenoid'],
  mandible: ['temporal', 'maxilla', 'hyoid'],
  lacrimal: ['frontal', 'maxilla', 'ethmoid', 'inferior_nasal_concha'],
  palatine: ['maxilla', 'sphenoid', 'vomer', 'inferior_nasal_concha'],
  inferior_nasal_concha: ['maxilla', 'ethmoid', 'lacrimal', 'palatine'],
  vomer: ['ethmoid', 'sphenoid', 'maxilla', 'palatine'],
  hyoid: ['mandible', 'cervical_c3_c7'],
  auditory_ossicles: ['temporal'],
  cervical_c1: ['occipital', 'cervical_c2'],
  cervical_c2: ['cervical_c1', 'cervical_c3_c7'],
  cervical_c3_c7: ['cervical_c2', 'thoracic_vertebrae', 'hyoid'],
  thoracic_vertebrae: ['cervical_c3_c7', 'lumbar_vertebrae', 'true_ribs', 'false_ribs', 'floating_ribs', 'scapula'],
  lumbar_vertebrae: ['thoracic_vertebrae', 'sacrum', 'pelvis_coxal'],
  sacrum: ['lumbar_vertebrae', 'coccyx', 'pelvis_coxal'],
  coccyx: ['sacrum'],
  sternum: ['clavicle', 'true_ribs', 'false_ribs'],
  true_ribs: ['sternum', 'thoracic_vertebrae', 'clavicle', 'false_ribs', 'scapula'],
  false_ribs: ['true_ribs', 'thoracic_vertebrae', 'sternum', 'floating_ribs'],
  floating_ribs: ['false_ribs', 'thoracic_vertebrae'],
  clavicle: ['sternum', 'scapula', 'true_ribs', 'humerus'],
  scapula: ['clavicle', 'humerus', 'true_ribs', 'thoracic_vertebrae'],
  humerus: ['scapula', 'clavicle', 'radius', 'ulna'],
  radius: ['humerus', 'ulna', 'carpal_scaphoid', 'carpal_lunate'],
  ulna: ['humerus', 'radius', 'carpal_triquetrum', 'carpal_lunate'],
  carpal_scaphoid: ['radius', 'carpal_lunate', 'carpal_trapezium', 'carpal_trapezoid', 'carpal_capitate'],
  carpal_lunate: ['radius', 'ulna', 'carpal_scaphoid', 'carpal_triquetrum', 'carpal_capitate', 'carpal_hamate'],
  carpal_triquetrum: ['ulna', 'carpal_lunate', 'carpal_pisiform', 'carpal_hamate'],
  carpal_pisiform: ['carpal_triquetrum', 'carpal_hamate'],
  carpal_trapezium: ['carpal_scaphoid', 'carpal_trapezoid', 'metacarpals'],
  carpal_trapezoid: ['carpal_scaphoid', 'carpal_trapezium', 'carpal_capitate', 'metacarpals'],
  carpal_capitate: ['carpal_scaphoid', 'carpal_lunate', 'carpal_trapezoid', 'carpal_hamate', 'metacarpals'],
  carpal_hamate: ['carpal_lunate', 'carpal_triquetrum', 'carpal_pisiform', 'carpal_capitate', 'metacarpals'],
  metacarpals: ['carpal_trapezium', 'carpal_trapezoid', 'carpal_capitate', 'carpal_hamate', 'hand_phalanges'],
  hand_phalanges: ['metacarpals'],
  pelvis_coxal: ['sacrum', 'lumbar_vertebrae', 'femur'],
  femur: ['pelvis_coxal', 'patella', 'tibia'],
  patella: ['femur', 'tibia'],
  tibia: ['femur', 'patella', 'fibula', 'tarsal_talus'],
  fibula: ['tibia', 'tarsal_talus'],
  tarsal_talus: ['tibia', 'fibula', 'tarsal_calcaneus', 'tarsal_navicular'],
  tarsal_calcaneus: ['tarsal_talus', 'tarsal_cuboid', 'tarsal_navicular'],
  tarsal_navicular: ['tarsal_talus', 'tarsal_cuneiforms', 'tarsal_cuboid'],
  tarsal_cuboid: ['tarsal_calcaneus', 'tarsal_navicular', 'tarsal_cuneiforms', 'metatarsals'],
  tarsal_cuneiforms: ['tarsal_navicular', 'tarsal_cuboid', 'metatarsals'],
  metatarsals: ['tarsal_cuneiforms', 'tarsal_cuboid', 'foot_phalanges'],
  foot_phalanges: ['metatarsals'],
};

