export interface LatinTermItem {
  latin: string;
  english: string;
  persian: string;
  clinicalExample: string;
}

export interface LatinTermCategory {
  id: string;
  title: string;
  subtitle: string;
  items: LatinTermItem[];
}

export type LandmarkRegionGroup = 'head_neck' | 'thorax_spine' | 'pelvis' | 'upper_limb' | 'lower_limb';

export interface ClinicalLandmarkItem {
  id: string;
  title: string;
  latinLandmark: string;
  boneId: string;
  regionGroup: LandmarkRegionGroup;
  regionLabel: string;
  procedureTag: string;
  palpationTip: string;
  nursingApplication: string;
}

export interface PressurePointProfile {
  positionName: string;
  latinPosition: string;
  atRiskBones: Array<{ label: string; boneId: string }>;
  nursingPrevention: string;
}

export const WORKSHOP_LATIN_CATEGORIES: LatinTermCategory[] = [
  {
    id: 'directions',
    title: 'جهات و صفحات تشریحی (Anatomical Directions & Planes)',
    subtitle: 'واژگان پایه برای گزارش‌نویسی پرستاری، تفسیر رادیوگرافی و معاینه فیزیکی',
    items: [
      {
        latin: 'Anterior (Ventralis)',
        english: 'Anterior / Ventral',
        persian: 'قدامی / شکمی (سمت جلو بدن)',
        clinicalExample: 'نمای قدامی-خلفی (AP) در گرافی قفسه سینه؛ لمس نبض کاروتید در قدام گردن.',
      },
      {
        latin: 'Posterior (Dorsalis)',
        english: 'Posterior / Dorsal',
        persian: 'خلفی / پشتی (سمت عقب بدن)',
        clinicalExample: 'سمع صداهای پایه ریه در بخش خلفی قفسه سینه؛ بررسی زخم فشاری ساکروم.',
      },
      {
        latin: 'Superior (Cranialis)',
        english: 'Superior / Cranial',
        persian: 'فوقانی / سری (نزدیک‌تر به سر)',
        clinicalExample: 'بزرگ‌سیاهرگ زبرین (SVC)؛ خار خاصره‌ای قدامی-فوقانی (ASIS).',
      },
      {
        latin: 'Inferior (Caudalis)',
        english: 'Inferior / Caudal',
        persian: 'تحتانی / دمی (نزدیک‌تر به پاها)',
        clinicalExample: 'زاویه تحتانی کتف در سطح دنده هفتم برای تعیین محل توراکوسنتز.',
      },
      {
        latin: 'Medialis',
        english: 'Medial',
        persian: 'داخلی / میانی (نزدیک‌تر به خط وسط بدن)',
        clinicalExample: 'قوزک داخلی (Medial malleolus) مربوط به استخوان درشت‌نی (Tibia).',
      },
      {
        latin: 'Lateralis',
        english: 'Lateral',
        persian: 'خارجی / جانبی (دورتر از خط وسط بدن)',
        clinicalExample: 'تزریق عضلانی در سطح خارجی ران (عضله واستوس لترالیس) در نوزادان و بزرگسالان.',
      },
      {
        latin: 'Proximalis',
        english: 'Proximal',
        persian: 'نزدیکانه / پروگزیمال (نزدیک‌تر به تنه یا مبدأ اندام)',
        clinicalExample: 'تعبیه سوزن داخل‌استخوانی (IO) در بخش پروگزیمال استخوان تیبیا.',
      },
      {
        latin: 'Distalis',
        english: 'Distal',
        persian: 'دورانه / دیستال (دورتر از تنه یا مبدأ اندام)',
        clinicalExample: 'لمس نبض شریان رادیال در بخش دیستال ساعد؛ بررسی نبض‌های دیستال در آسیب اندام.',
      },
      {
        latin: 'Planum sagittale / coronale / transversum',
        english: 'Sagittal / Coronal / Transverse Planes',
        persian: 'صفحات ساجیتال (چپ و راست)، کرونال (قدامی و خلفی) و عرضی (فوقانی و تحتانی)',
        clinicalExample: 'تفسیر برش‌های سی‌تی‌اسکن مغز و ستون فقرات در مقاطع آگزیال (عرضی) و ساجیتال.',
      },
    ],
  },
  {
    id: 'movements',
    title: 'اصطلاحات حرکات مفاصل (Joint Movements)',
    subtitle: 'کاربردی در ارزیابی دامنه حرکتی (ROM)، فیزیوتراپی و ثبت وضعیت ارتوپدی',
    items: [
      {
        latin: 'Flexio / Extensio',
        english: 'Flexion / Extension',
        persian: 'خم کردن (کاهش زاویه مفصل) / باز کردن (افزایش زاویه مفصل)',
        clinicalExample: 'بررسی خم و راست شدن مفصل زانو و آرنج پس از باز کردن گچ ارتوپدی.',
      },
      {
        latin: 'Abductio / Adductio',
        english: 'Abduction / Adduction',
        persian: 'دور کردن از خط وسط / نزدیک کردن به خط وسط بدن',
        clinicalExample: 'استفاده از بالشتک ابداکشن بین ران‌ها پس از جراحی تعویض مفصل لگن (THA) جهت پیشگیری از دررفتگی.',
      },
      {
        latin: 'Pronatio / Supinatio',
        english: 'Pronation / Supination',
        persian: 'چرخاندن کف دست به پایین (پرونیشن) / رو به بالا (سوپینیشن)',
        clinicalExample: 'قرار دادن ساعد در وضعیت سوپینیشن هنگام رگ‌گیری وریدهای حفره آنته‌کوبیتال.',
      },
      {
        latin: 'Dorsiflexio / Plantarflexio',
        english: 'Dorsiflexion / Plantarflexion',
        persian: 'خم کردن مچ پا به بالا / خم کردن کف پا به پایین',
        clinicalExample: 'انجام ورزش‌های دورسی‌فلکشن و پمپ مچ پا برای پیشگیری از ترومبوز وریدی عمقی (DVT).',
      },
      {
        latin: 'Inversio / Eversio',
        english: 'Inversion / Eversion',
        persian: 'چرخش کف پا به داخل / چرخش کف پا به خارج',
        clinicalExample: 'بیشترین پیچ‌خوردگی‌های رباط جانبی مچ پا در اثر اینورژن شدید رخ می‌دهد.',
      },
      {
        latin: 'Rotatio interna / externa',
        english: 'Internal / External Rotation',
        persian: 'چرخش به داخل / چرخش به خارج حول محور طولی استخوان',
        clinicalExample: 'چرخش به خارج و کوتاه شدن پا علامت کلاسیک شکستگی گردن فمور است.',
      },
    ],
  },
  {
    id: 'markings',
    title: 'ریشه‌شناسی برجستگی‌ها و حفره‌های استخوانی (Bone Markings)',
    subtitle: 'درک سریع اصطلاحات لاتین روی استخوان‌ها بدون نیاز به حفظ طوطی‌وار',
    items: [
      {
        latin: 'Processus / Spina / Crista',
        english: 'Process / Spine / Crest',
        persian: 'زائده برجسته / خار تیز / ستیغ یا لبه برجسته',
        clinicalExample: 'زائده ماستوئید (Mastoid process)، خار کتف (Spine)، ستیغ ایلیاک (Iliac crest).',
      },
      {
        latin: 'Condylus / Epicondylus',
        english: 'Condyle / Epicondyle',
        persian: 'برجستگی گرد مفصلی (کندیل) / برجستگی روی کندیل برای اتصال رباط و تاندون',
        clinicalExample: 'کندیل‌های فمور در مفصل زانو؛ اپی‌کندیل داخلی و خارجی هومروس.',
      },
      {
        latin: 'Tuberculum / Tuberositas / Trochanter',
        english: 'Tubercle / Tuberosity / Trochanter',
        persian: 'تکمه کوچک / برجستگی زبر و پهن / برجستگی بسیار بزرگ (فقط در ران)',
        clinicalExample: 'تکمه درشت‌نی (محل لندمارک IO)، تروکانتر بزرگ فمور (نقطه فشار در وضعیت خوابیده به پهلو).',
      },
      {
        latin: 'Foramen / Meatus / Fissura',
        english: 'Foramen / Meatus / Fissure',
        persian: 'سوراخ عبور عروق و اعصاب / مجرای تونلی / شکاف باریک',
        clinicalExample: 'سوراخ بزرگ پس‌سری (Foramen magnum) برای عبور نخاع؛ مجرای گوش خارجی.',
      },
      {
        latin: 'Fossa / Sinus / Sutura',
        english: 'Fossa / Sinus / Suture',
        persian: 'حفره یا فرورفتگی کم‌عمق / حفره هوایی داخل استخوان / درز غیرمتحرک جمجمه',
        clinicalExample: 'حفره اولکرانون آرنج؛ سینوس پیشانی؛ درز کرونال و ساجیتال جمجمه.',
      },
    ],
  },
  {
    id: 'clinical_roots',
    title: 'پیشوندها و اصطلاحات ارتوپدی-پرستاری (Clinical Roots & Pathology)',
    subtitle: 'واژگان پرتکرار در بخش‌های ارتوپدی، اورژانس، اتاق عمل و ICU',
    items: [
      {
        latin: 'Osteo- (Osteoporosis / Osteomyelitis)',
        english: 'Bone-related pathology',
        persian: 'پیشوند استخوان: پوکی استخوان (استئوپروز) / عفونت استخوان (استئومیلیت)',
        clinicalExample: 'غربالگری تراکم استخوان (DEXA) در زنان یائسه و آموزش مصرف کلسیم و ویتامین D.',
      },
      {
        latin: 'Arthro- (Arthritis / Arthroplasty)',
        english: 'Joint inflammation / replacement',
        persian: 'پیشوند مفصل: التهاب مفصل (آرتریت) / جراحی تعویض مفصل (آرتروپلاستی)',
        clinicalExample: 'مراقبت‌های پس از آرتروپلاستی کامل زانو (TKA) و کنترل علائم عفونت مفصلی.',
      },
      {
        latin: 'Kyphosis / Lordosis / Scoliosis',
        english: 'Spinal Curvature Disorders',
        persian: 'قوز پشتی (کیفوز سینه‌ای) / گودی کمر (لوردوز) / انحراف جانبی ستون فقرات (اسکولیوز)',
        clinicalExample: 'غربالگری اسکولیوز در سنین مدرسه و ارزیابی تنگی نفس در کیفوز شدید سالمندان.',
      },
      {
        latin: 'Fractura (Comminuta / Aperta / Pathologica)',
        english: 'Comminuted / Open / Pathologic Fracture',
        persian: 'شکستگی خردشده / شکستگی باز (همراه با پارگی پوست) / شکستگی پاتولوژیک',
        clinicalExample: 'در شکستگی باز، پانسمان استریل مرطوب، آنتی‌بیوتیک پروفیلاکسی و واکسن کزاز اولویت دارد.',
      },
      {
        latin: 'Crepitus / Ecchymosis / Compartment Syndrome',
        english: 'Bone grating / Bruising / Neurovascular emergency',
        persian: 'خش‌خش استخوانی / کبودی / سندرم کمپارتمان (اورژانس فشار بافتی)',
        clinicalExample: 'پایش مداوم ۶P در گچ‌گیری: درد شدید مقاوم به مسکن (Pain) اولین علامت سندرم کمپارتمان است.',
      },
    ],
  },
];

export const LANDMARK_REGION_GROUPS: Array<{ id: LandmarkRegionGroup; label: string }> = [
  { id: 'head_neck', label: 'سر و گردن' },
  { id: 'thorax_spine', label: 'قفسه سینه و کمر' },
  { id: 'pelvis', label: 'لگن' },
  { id: 'upper_limb', label: 'اندام فوقانی' },
  { id: 'lower_limb', label: 'اندام تحتانی و پا' },
];

export const PRACTICAL_NURSING_LANDMARKS: ClinicalLandmarkItem[] = [
  // سر و گردن
  {
    id: 'lm-fontanelle',
    title: 'ملاج قدامی و درزهای جمجمه (نوزادان)',
    latinLandmark: 'Fonticulus anterior & Sutura coronalis / sagittalis',
    boneId: 'parietal',
    regionGroup: 'head_neck',
    regionLabel: 'سر و گردن',
    procedureTag: 'ارزیابی نوزاد و ICP',
    palpationTip: 'فضای نرم لوزی‌شکل در خط وسط جمجمه بین استخوان پیشانی و دو آهیانه (بسته شدن در ۱۲ تا ۱۸ ماهگی).',
    nursingApplication: 'فرورفتگی ملاج نشانه کم‌آبی (دهیدراتاسیون) و برجستگی یا سفتی آن در حالت آرام، نشانه افزایش فشار داخل جمجمه (ICP) یا مننژیت است.',
  },
  {
    id: 'lm-battle',
    title: 'زائده ماستوئید (نشانه بتل / Battle Sign)',
    latinLandmark: 'Processus mastoideus ossis temporalis',
    boneId: 'temporal',
    regionGroup: 'head_neck',
    regionLabel: 'سر و گردن',
    procedureTag: 'تریاژ ترومای سر',
    palpationTip: 'برجستگی استخوانی مخروطی‌شکل که دقیقاً در پشت لاله گوش لمس می‌شود.',
    nursingApplication: 'مشاهده کبودی (اکیموز) روی زائده ماستوئید همراه با خونریزی گوش، علامت کلاسیک شکستگی قاعده جمجمه است و جاگذاری لوله بینی-معده‌ای ممنوع می‌شود.',
  },
  {
    id: 'lm-jaw-thrust',
    title: 'زاویه فک تحتانی (مانور Jaw Thrust)',
    latinLandmark: 'Angulus mandibulae',
    boneId: 'mandible',
    regionGroup: 'head_neck',
    regionLabel: 'سر و گردن',
    procedureTag: 'باز کردن راه هوایی',
    palpationTip: 'گوشه خلفی-تحتانی فک پایین زیر نرمه گوش که دو طرف صورت به‌راحتی لمس می‌شود.',
    nursingApplication: 'در بیماران ترومای مشکوک به آسیب مهره‌های گردنی، برای باز کردن راه هوایی بدون خم کردن گردن، دو زاویه فک به سمت جلو رانده می‌شوند.',
  },
  {
    id: 'lm-hyoid',
    title: 'استخوان لامی و غضروف تیروئید',
    latinLandmark: 'Os hyoideum (سطح C3)',
    boneId: 'hyoid',
    regionGroup: 'head_neck',
    regionLabel: 'سر و گردن',
    procedureTag: 'ارزیابی بلع و گردن',
    palpationTip: 'در خط وسط قدام گردن، کمی بالای سیب آدم (غضروف تیروئید) و هم‌سطح مهره سوم گردنی.',
    nursingApplication: 'هنگام بلع به بالا حرکت می‌کند؛ مرجع مهم در معاینه دیسفاژی، پیش از لوله‌گذاری تراشه و ترومای راه هوایی فوقانی.',
  },
  {
    id: 'lm-c7',
    title: 'مهره برجسته گردنی (C7)',
    latinLandmark: 'Vertebra prominens (Processus spinosus C7)',
    boneId: 'cervical_c7',
    regionGroup: 'head_neck',
    regionLabel: 'سر و گردن',
    procedureTag: 'شمارش مهره‌ها و کلار',
    palpationTip: 'هنگام خم کردن مختصر سر به جلو، برجسته‌ترین خار استخوانی در پایه پشت گردن لمس می‌شود.',
    nursingApplication: 'نقطه مبنای شمارش مهره‌های سینه‌ای و کمری و نیز تنظیم اندازه صحیح کلار گردنی (Cervical collar) در حوادث.',
  },

  // قفسه سینه و ستون فقرات
  {
    id: 'lm-jugular-notch',
    title: 'بریدگی ژوگولار (فوق‌جناغی) و زاویه لوئیس',
    latinLandmark: 'Incisura jugularis & Angulus sterni (T4–T5)',
    boneId: 'sternum',
    regionGroup: 'thorax_spine',
    regionLabel: 'قفسه سینه و کمر',
    procedureTag: 'تخمین عمق NGT و CVC',
    palpationTip: 'فرورفتگی U-شکل بالای دستگیره جناغ بین دو سر ترقوه؛ ۴ سانتی‌متر پایین‌تر زاویه لوئیس هم‌سطح دنده دوم است.',
    nursingApplication: 'زاویه لوئیس دقیقاً دنده دوم و دوشاخه شدن نای را نشان می‌دهد و برای شمارش دقیق فضاهای بین‌دنده‌ای نوار قلب (ECG) کاربرد دارد.',
  },
  {
    id: 'lm-cpr',
    title: 'نیمه تحتانی تنه جناغ (محل CPR)',
    latinLandmark: 'Corpus sterni (بدون زائده خنجری)',
    boneId: 'sternum',
    regionGroup: 'thorax_spine',
    regionLabel: 'قفسه سینه و کمر',
    procedureTag: 'احیای قلبی-ریوی',
    palpationTip: 'خط وسط سینه، روی نیمه پایینی استخوان جناغ (حدود ۲ انگشت بالاتر از نوک زائده خنجری).',
    nursingApplication: 'محل استاندارد قرارگیری پاشنه دست برای فشرده‌سازی قفسه سینه در CPR بزرگسالان؛ فشار روی زائده خنجری می‌تواند باعث پارگی کبد شود.',
  },
  {
    id: 'lm-intercostal',
    title: 'فضاهای بین‌دنده‌ای دنده‌های حقیقی (۲ تا ۵)',
    latinLandmark: 'Spatia intercostalia (Costae verae)',
    boneId: 'rib_4',
    regionGroup: 'thorax_spine',
    regionLabel: 'قفسه سینه و کمر',
    procedureTag: 'نوار قلب، سمع و چست‌تیوب',
    palpationTip: 'شمارش از دنده دوم (هم‌سطح زاویه جناغی) به پایین در خط میانی ترقوه یا خط زیربغلی قدامی.',
    nursingApplication: 'سمع صداهای قلبی (فضای ۲ چپ/راست و ۵ چپ میدکلاویکولار)، محل الکترودهای V1-V6 و تعبیه لوله سینه (فضای ۴ یا ۵ خط زیربغلی قدامی/میانی).',
  },
  {
    id: 'lm-cva',
    title: 'زاویه دنده‌ای-مهره‌ای (CVA زیر دنده ۱۲)',
    latinLandmark: 'Angulus costovertebralis (Costa XII)',
    boneId: 'rib_12',
    regionGroup: 'thorax_spine',
    regionLabel: 'قفسه سینه و کمر',
    procedureTag: 'معاینه کلیه و پیلونفریت',
    palpationTip: 'گوشه پشتی محل تلاقی لبه پایینی دنده دوازدهم با عضلات کنار ستون فقرات کمر.',
    nursingApplication: 'دق ملایم (مشت زدن آرام روی دست قرارگرفته در CVA) برای بررسی حساسیت و درد کلیه در عفونت کلیه (پیلونفریت) یا سنگ کلیه.',
  },
  {
    id: 'lm-deltoid',
    title: 'زائده آکرومیون و زاویه تحتانی کتف',
    latinLandmark: 'Acromion & Angulus inferior scapulae',
    boneId: 'scapula',
    regionGroup: 'thorax_spine',
    regionLabel: 'قفسه سینه و کمر',
    procedureTag: 'تزریق دلتوئید و توراکوسنتز',
    palpationTip: 'آکرومیون برجسته‌ترین بخش استخوانی سقف شانه و زاویه تحتانی کتف در پشت هم‌سطح دنده هفتم است.',
    nursingApplication: 'تزریق عضلانی دلتوئید ۲ تا ۳ انگشت زیر لبه آکرومیون انجام می‌شود؛ زاویه تحتانی کتف نیز مرز ایمن برای تخلیه مایع جنبی (توراکوسنتز) است.',
  },
  {
    id: 'lm-lp',
    title: 'فضای بین‌مهره‌ای کمری L3–L4 / L4–L5',
    latinLandmark: 'Vertebrae lumbales (خط توفیه / Tuffier line)',
    boneId: 'lumbar_l4',
    regionGroup: 'thorax_spine',
    regionLabel: 'قفسه سینه و کمر',
    procedureTag: 'پونکسیون کمری (LP)',
    palpationTip: 'خط افقی فرضی که بالاترین لبه دو ستیغ ایلیاک لگن را به هم وصل می‌کند، دقیقاً از مهره L4 می‌گذرد.',
    nursingApplication: 'محل استاندارد نمونه‌گیری مایع مغزی-نخاعی (LP) و بی‌حسی اسپاینال، زیرا پایین‌تر از انتهای طناب نخاعی (L1-L2) است.',
  },
  {
    id: 'lm-sacrum',
    title: 'استخوان خاجی (ساکروم)',
    latinLandmark: 'Os sacrum',
    boneId: 'sacrum',
    regionGroup: 'thorax_spine',
    regionLabel: 'قفسه سینه و کمر',
    procedureTag: 'پیشگیری زخم فشاری',
    palpationTip: 'سطح پهن مثلثی انتهای کمر دقیقاً بالای شکاف باسن.',
    nursingApplication: 'شایع‌ترین نقطه ایجاد زخم فشاری (زخم بستر) در بیماران خوابیده به پشت؛ بررسی روزانه پوست، حفظ خشکی و تغییر پوزیشن هر ۲ ساعت الزامی است.',
  },

  // کمربند لگنی
  {
    id: 'lm-ventro',
    title: 'ستیغ ایلیاک و خار قدامی فوقانی (ASIS)',
    latinLandmark: 'Crista iliaca & Spina iliaca anterior superior',
    boneId: 'pelvis_coxal',
    regionGroup: 'pelvis',
    regionLabel: 'لگن',
    procedureTag: 'تزریق ونتروگلوتئال و مغز استخوان',
    palpationTip: 'لبه بالایی لگن در پهلو (ستیغ ایلیاک) که در جلو به برجستگی تیز ASIS ختم می‌شود.',
    nursingApplication: 'برای تزریق ایمن عضلانی ونتروگلوتئال، پاشنه دست روی تروکانتر بزرگ، انگشت اشاره روی ASIS و انگشت میانی به سمت ستیغ ایلیاک قرار می‌گیرد.',
  },

  // اندام فوقانی
  {
    id: 'lm-clavicle',
    title: 'ترقوه و حفره زیرترقوه‌ای',
    latinLandmark: 'Clavicula (مرز ساب‌کلاوین)',
    boneId: 'clavicle',
    regionGroup: 'upper_limb',
    regionLabel: 'اندام فوقانی',
    procedureTag: 'کاتتر ورید مرکزی (CVC)',
    palpationTip: 'در امتداد جلوی شانه از جناغ تا آکرومیون زیر پوست به‌وضوح لمس می‌شود.',
    nursingApplication: 'مرز بین یک‌سوم میانی و داخلی در زیر ترقوه لندمارک تعبیه کاتتر ورید ساب‌کلاوین است؛ پس از جاگذاری باید از نظر پنوموتوراکس کنترل شود.',
  },
  {
    id: 'lm-radial',
    title: 'زائده استایلوئید رادیوس (نبض رادیال)',
    latinLandmark: 'Processus styloideus radii',
    boneId: 'radius',
    regionGroup: 'upper_limb',
    regionLabel: 'اندام فوقانی',
    procedureTag: 'لمس نبض و ABG',
    palpationTip: 'در سمت شست سطح قدامی مچ دست، دقیقاً داخل زائده استخوانی کنار مچ.',
    nursingApplication: 'نقطه اصلی اندازه‌گیری ضربان قلب (نبض رادیال) و خون‌گیری شریانی (ABG) پس از انجام تست آلن (بررسی خون‌رسانی شریان اولنار).',
  },
  {
    id: 'lm-snuffbox',
    title: 'گودی انفیه‌دان آناتومیک (اسکافوئید)',
    latinLandmark: 'Fovea radialis / Os scaphoideum',
    boneId: 'carpal_scaphoid',
    regionGroup: 'upper_limb',
    regionLabel: 'اندام فوقانی',
    procedureTag: 'تشخیص شکستگی مچ دست',
    palpationTip: 'فرورفتگی مثلثی در پایه پشت شست هنگامی که شست به خارج باز می‌شود.',
    nursingApplication: 'درد فشاری در این گودی پس از افتادن روی دست باز نشانه شکستگی پرخطر اسکافوئید است که خطر نکروز آواسکولار دارد.',
  },
  {
    id: 'lm-capillary-hand',
    title: 'بند دیستال انگشتان و متاکارپ‌ها',
    latinLandmark: 'Phalanges distales & Ossa metacarpi',
    boneId: 'hand_phalanx_distal',
    regionGroup: 'upper_limb',
    regionLabel: 'اندام فوقانی',
    procedureTag: 'رگ‌گیری و پالس‌اکسیمتری',
    palpationTip: 'بستر ناخن انگشتان و فاصله نرم بین متاکارپ‌های پشت دست.',
    nursingApplication: 'پایش زمان پرشدگی مویرگی (کمتر از ۲ ثانیه)، نصب پروب پالس‌اکسیمتری و رگ‌گیری وریدی پشت دست.',
  },

  // اندام تحتانی و پا
  {
    id: 'lm-trochanter',
    title: 'تروکانتر بزرگ ران (فمور)',
    latinLandmark: 'Trochanter major femoris',
    boneId: 'femur',
    regionGroup: 'lower_limb',
    regionLabel: 'اندام تحتانی و پا',
    procedureTag: 'تزریق عضلانی و رول تروکانتر',
    palpationTip: 'برجستگی استخوانی بزرگ در قسمت بیرونی بالایی ران حدود یک وجب زیر ستیغ ایلیاک.',
    nursingApplication: 'محور اصلی قرارگیری پاشنه دست در تزریق ونتروگلوتئال، تعیین مرز بالایی عضله واستوس لترالیس و نقطه فشار در خوابیدن به پهلو.',
  },
  {
    id: 'lm-patella',
    title: 'کشکک و تاندون زیر کشکک (رفلکس زانو)',
    latinLandmark: 'Patella & Ligamentum patellae',
    boneId: 'patella',
    regionGroup: 'lower_limb',
    regionLabel: 'اندام تحتانی و پا',
    procedureTag: 'معاینه رفلکس DTR',
    palpationTip: 'استخوان گرد جلوی زانو؛ در حالت آویزان بودن پا، فرورفتگی نرم دقیقاً زیر لبه پایینی کشکک.',
    nursingApplication: 'ضربه با چکش رفلکس روی تاندون زیر کشکک برای بررسی رفلکس زانو (L2–L4)، به‌ویژه در پایش مسمومیت با سولفات منیزیم در پره‌اکلامپسی.',
  },
  {
    id: 'lm-io',
    title: 'تکمه درشت‌نی (دسترسی داخل‌استخوانی IO)',
    latinLandmark: 'Tuberositas tibiae (پروگزیمال تیبیا)',
    boneId: 'tibia',
    regionGroup: 'lower_limb',
    regionLabel: 'اندام تحتانی و پا',
    procedureTag: 'احیای اورژانسی (IO)',
    palpationTip: 'برجستگی جلوی ساق زیر کشکک؛ محل تزریق ۲ سانتی‌متر زیر تکمه و ۱ تا ۲ سانتی‌متر به سمت داخل.',
    nursingApplication: 'پراستفاده‌ترین محل تعبیه سوزن داخل‌استخوانی (IO) برای تزریق فوری دارو و مایعات در شوک و ایست قلبی هنگام نبود رگ.',
  },
  {
    id: 'lm-fibula-head',
    title: 'سر نازک‌نی (محافظت از عصب پرونئال)',
    latinLandmark: 'Caput fibulae & Malleolus lateralis',
    boneId: 'fibula',
    regionGroup: 'lower_limb',
    regionLabel: 'اندام تحتانی و پا',
    procedureTag: 'مراقبت گچ و چک ۵P',
    palpationTip: 'برجستگی استخوانی زیر و خارج زانو در امتداد قوزک خارجی مچ پا.',
    nursingApplication: 'عصب پرونئال مشترک دقیقاً دور گردن فیبولا می‌چرخد؛ فشار گچ تنگ یا آتل در این نقطه باعث بی‌حسی پشت پا و افتادگی پا (Foot drop) می‌شود.',
  },
  {
    id: 'lm-calcaneus',
    title: 'پاشنه پا (زخم فشاری و خون‌گیری نوزاد)',
    latinLandmark: 'Calcaneus (Tuber calcanei)',
    boneId: 'tarsal_calcaneus',
    regionGroup: 'lower_limb',
    regionLabel: 'اندام تحتانی و پا',
    procedureTag: 'زخم فشاری و غربالگری نوزاد',
    palpationTip: 'بخش خلفی-تحتانی مچ پا؛ لبه‌های خارجی و داخلی کف پاشنه در نوزادان.',
    nursingApplication: 'در بزرگسالان با گذاشتن بالش زیر ساق پا باید پاشنه معلق (Floating heel) بماند؛ در نوزادان لبه‌های کناری پاشنه محل لانست خون‌گیری غربالگری است.',
  },
  {
    id: 'lm-dorsalis-pedis',
    title: 'فضای بین متاتارس اول و دوم (نبض پشت پایی)',
    latinLandmark: 'Ossa metatarsi I–II (Arteria dorsalis pedis)',
    boneId: 'metatarsal_1',
    regionGroup: 'lower_limb',
    regionLabel: 'اندام تحتانی و پا',
    procedureTag: 'چک عروقی و پای دیابتی',
    palpationTip: 'روی پشت پا، دقیقاً در شیار بین تاندون شست پا و انگشت دوم، کنار هم‌ترازی متاتارس ۱ و ۲.',
    nursingApplication: 'لمس نبض دورسالیس پدیس بخش ضروری ارزیابی ۵P پس از ارتوپدی و بررسی خون‌رسانی اندام تحتانی در بیماران دیابتی است.',
  },
];

export const PRESSURE_INJURY_PROFILES: PressurePointProfile[] = [
  {
    positionName: 'وضعیت طاق‌باز (خوابیده به پشت)',
    latinPosition: 'Supine / Decubitus dorsalis',
    atRiskBones: [
      { label: 'پس‌سری (Occipital)', boneId: 'occipital' },
      { label: 'کتف (Scapula)', boneId: 'scapula' },
      { label: 'خاجی (Sacrum)', boneId: 'sacrum' },
      { label: 'پاشنه (Calcaneus)', boneId: 'tarsal_calcaneus' },
    ],
    nursingPrevention: 'بالا نگه داشتن پاشنه‌ها با بالش زیر ساق پا (Floating heels) و تغییر پوزیشن هر ۲ ساعت.',
  },
  {
    positionName: 'وضعیت پهلو (لترال)',
    latinPosition: 'Lateral decubitus',
    atRiskBones: [
      { label: 'گیجگاهی (Temporal)', boneId: 'temporal' },
      { label: 'ترقوه/آکرومیون (Scapula)', boneId: 'scapula' },
      { label: 'ران/تروکانتر (Femur)', boneId: 'femur' },
      { label: 'نازک‌نی/قوزک خارجی (Fibula)', boneId: 'fibula' },
    ],
    nursingPrevention: 'زاویه ۳۰ درجه به پهلو به جای ۹۰ درجه کامل و قرار دادن بالش بین دو زانو و مچ پا.',
  },
  {
    positionName: 'وضعیت دمر (خوابیده به شکم)',
    latinPosition: 'Prone position',
    atRiskBones: [
      { label: 'پیشانی/گونه (Zygomatic)', boneId: 'zygomatic' },
      { label: 'جناغ سینه (Sternum)', boneId: 'sternum' },
      { label: 'کشکک زانو (Patella)', boneId: 'patella' },
      { label: 'انگشتان پا (Foot Phalanges)', boneId: 'foot_phalanx_distal' },
    ],
    nursingPrevention: 'استفاده از پدهای ژلی زیر سینه، لگن و ساق در بیماران بستری با ARDS تحت پرون پوزیشن.',
  },
];

export interface NursingMcqQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  rationale: string;
  relatedBoneId: string;
}

export const NURSING_MCQ_QUESTIONS: NursingMcqQuestion[] = [
  {
    id: 'mcq-im-ventrogluteal',
    question: 'در تزریق عضلانی به ناحیه ونتروگلوتئال (Ventrogluteal)، کف دست روی کدام برجستگی استخوانی قرار می‌گیرد تا انگشت اشاره به سمت ASIS برود؟',
    options: [
      'تروکانتر بزرگ استخوان ران (Greater Trochanter)',
      'تکمه ساق (Tibial Tuberosity)',
      'قوزک خارجی (Lateral Malleolus)',
      'خار کتف (Spine of Scapula)',
    ],
    correctIndex: 0,
    rationale: 'پاشنه دست روی تروکانتر بزرگ فمور قرار گرفته، انگشت اشاره به سمت ASIS و انگشت میانی روی ایلیاک کرست می‌رود؛ ایمن‌ترین محل IM دور از عصب سیاتیک است.',
    relatedBoneId: 'femur',
  },
  {
    id: 'mcq-io-site',
    question: 'در احیای اورژانسی (CPR) هنگام عدم دسترسی وریدی، شایع‌ترین و اولویت‌دارترین محل تعبیه سوزن داخل‌استخوانی (IO) در بالغین و کودکان کجاست؟',
    options: [
      'سطح داخلی قدامی پروگزیمال تیبیا (۲ سانتی‌متر زیر تکمه درشت‌نی)',
      'وسط تنه ترقوه (Clavicle Shaft)',
      'کشکک زانو (Patella)',
      'استخوان ناویکولار مچ پا',
    ],
    correctIndex: 0,
    rationale: 'سطح قدامی-داخلی پروگزیمال تیبیا فاقد پوشش عضلانی ضخیم و عروق/اعصاب حیاتی بوده و سریع‌ترین دسترس IO را فراهم می‌کند.',
    relatedBoneId: 'tibia',
  },
  {
    id: 'mcq-cpr-landmark',
    question: 'هنگام ماساژ قلبی (CPR) در بزرگسالان، پاشنه دست نجات‌دهنده باید دقیقاً روی کدام قسمت استخوان جناغ قرار گیرد؟',
    options: [
      'نیمه تحتانی تنه استخوان جناغ (Body of Sternum) بالای زائده خنجری',
      'مستقیماً روی نوک زائده خنجری (Xiphoid Process)',
      'روی بریدگی ژوگولار (Jugular Notch)',
      'سمت چپ غضروف دنده اول',
    ],
    correctIndex: 0,
    rationale: 'فشار روی زائده خنجری خطر پارگی کبد را دارد؛ محل استاندارد، نیمه تحتانی تنه استرنوم بین دو نیپل است.',
    relatedBoneId: 'sternum',
  },
  {
    id: 'mcq-battle-sign',
    question: 'مشاهده کبودی پشت گوش (Battle Sign) در بیمار دچار ترومای سر نشانه احتمال شکستگی کدام استخوان قاعده جمجمه است؟',
    options: [
      'بخش پتروس و ماستوئید استخوان گیجگاهی (Temporal)',
      'استخوان بینی (Nasal)',
      'فک تحتانی (Mandible)',
      'استخوان گونه (Zygomatic)',
    ],
    correctIndex: 0,
    rationale: 'اکیموز روی زائده ماستوئید استخوان تمپورال علامت بالینی کلاسیک شکستگی قاعده جمجمه میانی است و ساکشن نازوتراکئال کنترااندیکه می‌شود.',
    relatedBoneId: 'temporal',
  },
  {
    id: 'mcq-lp-level',
    question: 'خط فرضی متصل‌کننده لبه فوقانی دو تاج خاصره (Tuffier Line) به عنوان راهنمای پونکسیون کمری (LP) از سطح کدام مهره عبور می‌کند؟',
    options: [
      'مهره کمری چهارم (L4 یا فضای L4–L5)',
      'مهره سینه‌ای دوازدهم (T12)',
      'مهره گردنی هفتم (C7)',
      'مهره خاجی دوم (S2)',
    ],
    correctIndex: 0,
    rationale: 'نخاع در بالغین در حدود L1–L2 خاتمه می‌یابد؛ بنابراین فضای L3–L4 یا L4–L5 هم‌سطح ایلیاک کرست ایمن‌ترین ناحیه برای LP است.',
    relatedBoneId: 'lumbar_l4',
  },
  {
    id: 'mcq-peroneal-cast',
    question: 'بیمار با گچ کوتاه ساق پا از گزگز پشت پا و ناتوانی در دورسی‌فلکشن (افتادگی پا) شکایت دارد. فشار گچ روی گردن کدام استخوان محتمل‌تر است؟',
    options: [
      'نازک‌نی (Fibula)',
      'استخوان پاشنه (Calcaneus)',
      'استخوان ران (Femur)',
      'مچ دست (Scaphoid)',
    ],
    correctIndex: 0,
    rationale: 'عصب پرونئال مشترک به‌صورت سطحی دور گردن استخوان فیبولا (پائین و خارج زانو) می‌پیچد و به فشار گچ یا آتل بسیار حساس است.',
    relatedBoneId: 'fibula',
  },
  {
    id: 'mcq-scaphoid-snuffbox',
    question: 'تندرنس در «انفیه دان تشریحی» مچ دست پس از زمین خوردن روی کف دست باز (FOOSH)، قویاً مطرح‌کننده شکستگی کدام استخوان است؟',
    options: [
      'ناوی مچ دست (Scaphoid)',
      'نخودی (Pisiform)',
      'ترابکولار پنجم متاکارپ',
      'زند زیرین (Ulna)',
    ],
    correctIndex: 0,
    rationale: 'اسکافوئید شایع‌ترین استخوان کارپال دچار شکستگی است و به دلیل خون‌رسانی رتروگراد، خطر نکروز آواسکولار (AVN) بالایی دارد.',
    relatedBoneId: 'carpal_scaphoid',
  },
  {
    id: 'mcq-c7-landmark',
    question: 'کدام مهره گردنی هنگام خم کردن گردن به جلو، برجسته‌ترین زائده شوکی را در قاعده گردن می‌سازد و مبنای شمارش مهره‌هاست؟',
    options: [
      'مهره گردنی هفتم (C7 - Vertebra Prominens)',
      'مهره اطلس (C1)',
      'مهره آکسیس (C2)',
      'مهره کمری پنجم (L5)',
    ],
    correctIndex: 0,
    rationale: 'زائده شوکی بلند و غیر دوشاخه‌ای C7 اولین برجستگی واضح پشت گردن است و در شمارش سطوح نخاعی کاربرد بالینی دارد.',
    relatedBoneId: 'cervical_c7',
  },
  {
    id: 'mcq-angle-louis',
    question: 'زاویه جناغی (Angle of Louis) در محل اتصال مانوبریوم و تنه استرنوم، هم‌تراز با کدام غضروف دنده‌ای و مناسب شمارش فضاهای بین‌دنده‌ای است؟',
    options: [
      'دنده دوم (Rib 2)',
      'دنده اول (Rib 1)',
      'دنده پنجم (Rib 5)',
      'دنده دهم (Rib 10)',
    ],
    correctIndex: 0,
    rationale: 'لبه زاویه لوئیس مستقیماً به غضروف دنده ۲ می‌رسد و پرستار با لمس آن می‌تواند فضای بین‌دنده‌ای دوم (محل دکمپریشن سوزنی و سمع قلبی) را دقیق بیابد.',
    relatedBoneId: 'rib_2',
  },
  {
    id: 'mcq-pressure-supine',
    question: 'در بیمار بی‌حرکت در وضعیت طاق‌باز (Supine)، کدام دو استخوان بیشترین خطر ایجاد زخم فشاری (Pressure Injury) را دارند؟',
    options: [
      'استخوان خاجی (Sacrum) و استخوان پاشنه (Calcaneus)',
      'استخوان گونه و کشکک زانو',
      'استخوان بینی و ترقوه',
      'زند زبرین و استخوان رکابی',
    ],
    correctIndex: 0,
    rationale: 'ساکروم و کالکانئوس در حالت طاق‌باز بیشترین فشار استخوانی را تحمل می‌کنند و نیازمند بالا نگه داشتن پاشنه‌ها (Floating heels) و تغییر وضعیت دوساعته هستند.',
    relatedBoneId: 'sacrum',
  },
];

