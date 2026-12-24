import { Conversation, Textbook } from '../types';

export const MASCOT_ASSETS = {
  reading:
    'https://lh3.googleusercontent.com/aida/ALJJyrC2BP87VnIDzx75dcgzltIBVUYD8WbnHjbguia4ma2i-UCztoq0Rzj2cFzujtFzk72bdWdoL_qRprY8dg0ccKPDikCSZS6F-vtv7wqjkgvtCO2hoj6g4-qJlmXekWRMpTDhrcnn8F2CYfqRD641EKqpGzlk_LSxUieVR7PaYTtYi21BJvkqEHILi0JMFmVDIOYHrFDjhn36c6Rjq1xEkgDL9aG6i8SDmV2GLF-8m_xl8gZAQ47f8AiA1gc',
  searching:
    'https://lh3.googleusercontent.com/aida/ALJJyrBhj2YFAxifSya2ZEXC2Y-ZaO14lCJ7V083rOYXWy7aul1wdPdpwvNM3XSGxr-icRmzyqxOG9MsuGtXPlxd5r8qAGejvTdn9ynC_E6z9-PFTujEufWPW4UUOg4MofDMxi_IQwuY500Z_86n5nZhrWCp8jJsSC86FsOleHJP9UvcC6GTI1tXgwR3KuAuJcfCY5TVDsPj3Zh9uh5K0-00ODL5TjXevIWk1TF82p2vNA0H1nIlUxiO99J8850',
  loading:
    'https://lh3.googleusercontent.com/aida/ALJJyrDen0xjNY4Vq-4AfyCcYJvCy6kfEoTz0HRVNGRiz_p7VA_YiqmeH7AM7wGP8YjdNbFF3PLXd9DX3H8B-zqR5hKAO3LONVsx_kmm3MbH7ks5uQlGJhzJfI_oaIUnRqDMt3MpHrUYbJqdiHc3NM7TcoUH4A9_cJTGBofxAEw1fr5yaW8KtDOkG-ccem9txwRNDZ7qkr93UOEGgLhHINOGthznUtFTi4tPFJ4thGiwCNUM_w13dqkeAfN_icM',
  sad:
    'https://lh3.googleusercontent.com/aida/ALJJyrAqOcaOipRwxTxx7cB3O4x0cC73d_T4Rw8RYKLv8zVh1lESVRDbO_R56qpJm0cdG3Z2WXTq1mfYv29CNTJUSD74lQDKABtZizto-uj_baJaOepj7GRUrXdCB8zaZvDDG1KJZt5pve93u6DzsBHpTr4rPx-QrAlP5t5Ma6nF5ooWUR-tRszg6f8mSY3LvpIxWzD4Pw8b1He9FFah8rzGRpEE-9m5U4pr7vQzi-dHvdeF6_tMyecWA9lkIYQ',
  noConnection:
    'https://lh3.googleusercontent.com/aida/ALJJyrAWdggtoVswl2sga5ZZUOLmhVNAEDU2MdRz9HvGbEsCL3vX9qIfQU6h15FxWz5ASIXZG4Z_1bY7wOM8B7w7BHkehMwodCNSvVxrgu5pgEqKynGzpB9Th4nce-3KucEsA9sXw4uJrc4hJq1hJ6RYzz-STAReO16sZL0gnFGix4KkngnidRO80JW-_JMSWjNic87rgrdVDwGryPhLD4C3_26dmJauec8BxcqXEw8M3jnzU5g0WJV6x7q0WA',
  maintenance:
    'https://lh3.googleusercontent.com/aida/ALJJyrBtVZjRJhXItL0A2hiJMSB8QzB5C_VpIle0FFAIv-xlLtUtqp7XWraHb_GwrC6rxSEz2pDgPtdFH-VW8TgJ0ZwRnFvvMMVptAWBuDSgxh4EhY-Wl5OT23herkX2drpm8Oj__bf_5Htwqkiz0QbPzEb7HyaeMhsZS0_fFY8e6Zq4YEfgH_B0dwrPKg0-8vSp6sSIsq7HvwSduecI82Ub5cQuXXHsUgE-FDMqJu0kBwVnVB_1pn8RG4lK55s',
};

export const TEXTBOOK_PAGE_IMAGE_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrBrDg1exHouO5NOYo9sFxe_UOhR9ct4NSTVLRNAR9O8KzL-DOqQ2I1rjp4rowznxm_Jv_sGqJPXyKr3Q42OHSR9Fy7ID7pNSK5WLYWxqeLUsnu8StLoVvooOUWmKy_ybIMAZz9gOYLyr35AJSJi0g40fs-_52tTDu-Kt2fIZuBN2uguLDa6nehw-tgcxQoPWiqB7z4uvGGZKQV9jukewzB1nvlr4eTVGbZ9DJFnHfrXLMuELdccVOA5_-I';

export function toArabicDigits(num: number | string): string {
  const map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num).replace(/\d/g, (d) => map[Number(d)]);
}

export const TEXTBOOKS: Textbook[] = [
  {
    id: 'physics-9',
    title: 'الفيزياء والكيمياء',
    shortTitle: 'الفيزياء والكيمياء',
    grade: 'الصف التاسع',
    term: 'الفصل الدراسي الأول',
    unitLabel: 'الوحدة الثالثة: القوة والحركة',
    totalPages: 194,
    defaultPage: 81,
    relatedPages: [80, 81, 82, 83, 85],
    coverUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrAKDXU0IgrHvTjVDUj1PPY1pqHaD--vAA6MlZPW4ULtdS94F8m33tf5Dxo_WpEwV1Ln9IdQhVadWuTKNdj5IXjyv6zXM_oKFHijTLnPCYVFVqhrisdCFnpgJ8ZQpuMUVaEeO70z55t8ijJGOMYXVSnddJngVzrT-hNxFXHS--rzc52C4L2hoQ21H3cyuETQwfLgYnZclmBE54p_GLGE16kUy8dbJlu1nWDpA5PaICQ_a9Wd3vQ-',
    accentLabel: '١٩٤ صفحة',
    suggestedPrompts: [
      {
        icon: 'menu_book',
        label: 'اشرح لي درساً',
        prompt: 'ما المقصود بمبدأ العطالة في الفيزياء؟',
      },
      {
        icon: 'summarize',
        label: 'لخّص محتوى الدرس',
        prompt: 'لخّص لي قوانين نيوتن الثلاثة في الحركة مع المعادلة والوحدات الدولية.',
      },
      {
        icon: 'quiz',
        label: 'اختبر معلوماتي',
        prompt: 'اختبر معلوماتي بثلاثة أسئلة قصيرة عن الفرق بين الكتلة والوزن (الثقل).',
      },
      {
        icon: 'edit_note',
        label: 'ساعدني في حل التمارين',
        prompt: 'كيف أحل مسألة حساب تسارع جسم كتلته ٥ كغ أثرت عليه قوة ٢٠ نيوتن؟',
      },
    ],
    pageExcerpts: {
      80: {
        page: 80,
        chapterTitle: 'الوحدة الثالثة: القوة والحركة',
        sectionTitle: 'مدخل إلى مفهوم القوة وتأثيراتها',
        highlightTopPercent: 20,
        highlightHeightPercent: 18,
        highlightedText: 'تُعرَّف القوة بأنها كل مؤثّر قادر على تغيير الحالة الحركية للجسم أو تشويه شكله.',
        paragraphs: [
          'عندما ندفع عربة ساكنة فإنها تبدأ بالحركة، وعندما نضغط على نابض مرن فإنه يتغيّر شكله.',
          'تُقاس شدّة القوة في الجملة الدولية بوحدة النيوتن (N) باستعمال جهاز الربيعة (الدينامومتر).',
        ],
        figureCaption: 'الشكل (٣-١): تمثيل القوى المؤثرة على جسم موضوع على سطح أفقي.',
      },
      81: {
        page: 81,
        chapterTitle: 'الوحدة الثالثة: القوة والحركة',
        sectionTitle: 'الدرس الأول: مبدأ العطالة (القانون الأول لنيوتن)',
        highlightTopPercent: 18,
        highlightHeightPercent: 18,
        highlightedText: 'كل جسم يبقى على حالته من السكون أو الحركة المستقيمة المنتظمة ما لم تؤثر فيه قوة خارجية محصلة تغيّر من حالته الحركية.',
        paragraphs: [
          'تُسمّى خاصية مقاومة الأجسام لتغيير حالتها الحركية بالعطالة (القصور الذاتي)، وهي تزداد بزيادة كتلة الجسم.',
          'نشاط استكشافي: ضع ورقة مقوّاة فوق كأس، ثم ضع فوقها قطعة نقدية. عند سحب الورقة بسرعة أفقية تسقط القطعة النقدية عمودياً داخل الكأس.',
        ],
        equation: 'ΣF = 0',
        figureCaption: 'الشكل (٣-٢): تجربة القطعة النقدية لإثبات مبدأ العطالة.',
      },
      82: {
        page: 82,
        chapterTitle: 'الوحدة الثالثة: القوة والحركة',
        sectionTitle: 'تطبيقات العطالة في الحياة اليومية',
        highlightTopPercent: 28,
        highlightHeightPercent: 16,
        highlightedText: 'يمنع حزام الأمان اندفاع الركّاب نحو الأمام عند التوقف المفاجئ للحافلة بسبب عطالتهم الذاتية.',
        paragraphs: [
          'عند انطلاق المركبة فجأة يشعر الراكب بالرجوع إلى الخلف لأن جسمه يقاوم بدء الحركة.',
          'تزداد المسافة اللازمة لإيقاف الشاحنات المحمّلة مقارنة بالسيارات الصغيرة نظراً لكبر كتلتها.',
        ],
      },
      83: {
        page: 83,
        chapterTitle: 'الوحدة الثالثة: القوة والحركة',
        sectionTitle: 'القانون الثاني والثالث لنيوتن',
        highlightTopPercent: 24,
        highlightHeightPercent: 20,
        highlightedText: 'يتناسب تسارع الجسم طرداً مع محصلة القوى المؤثرة فيه وعكساً مع كتلته، ويكون باتجاه تلك المحصلة.',
        paragraphs: [
          'تُعد العلاقة الأساسية في التحريك حجر الزاوية في حل مسائل الحركة المتسارعة بانتظام.',
          'ينص القانون الثالث (الفعل وردّ الفعل) على أنه لكل فعل ردّ فعل مساوٍ له في الشدة ومعاكس له في الجهة وعلى حامل واحد.',
        ],
        equation: 'ΣF = m · a',
        figureCaption: 'الشكل (٣-٤): اتجاه التسارع يوافق دائماً اتجاه محصلة القوى.',
      },
      85: {
        page: 85,
        chapterTitle: 'الوحدة الثالثة: القوة والحركة',
        sectionTitle: 'الكتلة والثقل (الوزن)',
        highlightTopPercent: 22,
        highlightHeightPercent: 20,
        highlightedText: 'الكتلة (m) مقدار ثابت لا يتغير بتغير المكان وتقاس بالكيلوغرام (kg)، أما الثقل (W) فهو قوة جذب الأرض للجسم ويقاس بالنيوتن (N).',
        paragraphs: [
          'يتغيّر ثقل الجسم بين سطح الأرض وسطح القمر تبعاً لتغيّر تسارع الجاذبية في كل منهما.',
          'على سطح الأرض نعتمد القيمة التقريبية g ≈ 10 m/s² في المسائل المدرسية.',
        ],
        equation: 'W = m · g',
      },
    },
  },
  {
    id: 'math-9',
    title: 'الرياضيات (الجبر والهندسة)',
    shortTitle: 'الرياضيات',
    grade: 'الصف التاسع الأساسي',
    term: 'الفصل الدراسي الأول',
    unitLabel: 'الوحدة الثانية: المعادلات والمتراجحات',
    totalPages: 220,
    defaultPage: 64,
    relatedPages: [62, 63, 64, 65],
    coverUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrAV99hLXGZVZOqHgBClCN75CngHW0837zr0tbB_gXPtwRxRUwsTKkoQSX4m5NF9FwoRsVvkDJsmRkt0rIfvf3lHGTgoRdUyVio-ogBfmXc9HZjZbjGWuiZvVnlD1X5Sn5PIIul2T0eUJOD7NutkJkSpQTSsmOjY4OuTlJzVbM14jgXLvh1DVQAFx0NkRw2hMyYziJZhNclmU4nQTFJEcN44j_2X4cW2lE6zDh7jjMkggsIYbw',
    accentLabel: '٢٢٠ صفحة',
    suggestedPrompts: [
      {
        icon: 'menu_book',
        label: 'اشرح لي درساً',
        prompt: 'اشرح لي خطوات حل معادلة من الدرجة الثانية بالمميز دلتا.',
      },
      {
        icon: 'summarize',
        label: 'لخّص محتوى الدرس',
        prompt: 'لخّص لي المتطابقات التربيعية الشهيرة مع مثال لكل متطابقة.',
      },
      {
        icon: 'quiz',
        label: 'اختبر معلوماتي',
        prompt: 'أعطني مسألتين للتدرّب على تحليل كثيرات الحدود إلى جداء عوامل.',
      },
      {
        icon: 'edit_note',
        label: 'ساعدني في حل التمارين',
        prompt: 'حل المعادلة x² - 5x + 6 = 0 مع شرح كل خطوة.',
      },
    ],
    pageExcerpts: {
      64: {
        page: 64,
        chapterTitle: 'الوحدة الثانية: المعادلات والمتراجحات',
        sectionTitle: 'حل معادلة الدرجة الثانية بمجهول واحد',
        highlightTopPercent: 20,
        highlightHeightPercent: 20,
        highlightedText: 'نحسب المميّز Δ = b² - 4ac لتحديد عدد جذور المعادلة ax² + bx + c = 0.',
        paragraphs: [
          'إذا كان Δ > 0 للمعادلة جذران حقيقيان مختلفان، وإذا كان Δ = 0 للمعادلة جذر مضاعف وحيد.',
          'أما إذا كان Δ < 0 فالمعادلة مستحيلة الحل في مجموعة الأعداد الحقيقية.',
        ],
        equation: 'Δ = b² - 4ac',
      },
    },
  },
  {
    id: 'arabic-9',
    title: 'اللغة العربية وآدابها',
    shortTitle: 'اللغة العربية',
    grade: 'الصف التاسع الأساسي',
    term: 'الفصل الدراسي الأول',
    unitLabel: 'الوحدة الأولى: قواعد الجملة الاسمية',
    totalPages: 176,
    defaultPage: 32,
    relatedPages: [30, 31, 32, 34],
    coverUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrDzzFa2dxhcT9vAWW_OgQu92Vwz3JkM1CshfMR6oaoE55XUZYzRzE0VmUvMgxVyKHEMY9zRuTFFOIuBHQwPOVK9UgEXAM4MrkehARESko8ZMVLkDfwd7Ky08huTruv9oADI1MgnGvSTjXTLTKPgNatqOK5OUSPoBwWwY-F9x_76yAgwvEDHaXAtM0n--75XBVcwMhuxz3BtQYUns-xMwbxlZxLsUYKOToDQgP09VBNAMmvJ3cr1',
    accentLabel: '١٧٦ صفحة',
    suggestedPrompts: [
      {
        icon: 'menu_book',
        label: 'اشرح لي درساً',
        prompt: 'اشرح لي عمل كان وأخواتها وإنّ وأخواتها في الجملة الاسمية.',
      },
      {
        icon: 'summarize',
        label: 'لخّص محتوى الدرس',
        prompt: 'لخّص أنواع الخبر في جدول منظم مع مثال لكل نوع.',
      },
      {
        icon: 'quiz',
        label: 'اختبر معلوماتي',
        prompt: 'أعطني جملاً أُعرب فيها المبتدأ والخبر واسم إنّ.',
      },
      {
        icon: 'edit_note',
        label: 'ساعدني في حل التمارين',
        prompt: 'أعرب الجملة: إنّ العلمَ نورٌ يضيء الدروبَ.',
      },
    ],
    pageExcerpts: {
      32: {
        page: 32,
        chapterTitle: 'الوحدة الأولى: الجملة الاسمية',
        sectionTitle: 'النواسخ الفعلية والحرفية',
        highlightTopPercent: 22,
        highlightHeightPercent: 20,
        highlightedText: 'الأفعال الناقصة ترفع المبتدأ وتنصب الخبر، بينما الحروف المشبهة بالفعل تنصب المبتدأ وترفع الخبر.',
        paragraphs: [
          'تتكوّن الجملة الاسمية من ركنين أساسيين هما المبتدأ والخبر وكلاهما مرفوع.',
          'قد يأتي الخبر مفرداً أو جملة اسمية أو جملة فعلية أو شبه جملة.',
        ],
      },
    },
  },
  {
    id: 'biology-9',
    title: 'علم الأحياء والأرض',
    shortTitle: 'علم الأحياء',
    grade: 'الصف التاسع الأساسي',
    term: 'الفصل الدراسي الأول',
    unitLabel: 'الوحدة الأولى: الخلية ووظائفها',
    totalPages: 160,
    defaultPage: 18,
    relatedPages: [16, 17, 18, 20],
    coverUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrDAgHy3kDfSYXZ8CAw4U_8MzxeuofFPIH4Xp2uviLwQQWyD52bY5gLf4YSyvs_8TMiPXsP_elZV_UxKM4TgGUAYiYLHpaV8mynne5f5kNNNSVPBJvJmuPCR1uTqaL0-DWrKlg0MxwuFPfmdzKFlAGNbhxow8jCv86_Vj_5zrp5BmgLxwwXGk4_XTMURuzR81Eyhd5HfpklZZN3X7MNofMD5DCT8SJ7I9lpcdXDl9pdAsaJoGiyD',
    accentLabel: '١٦٠ صفحة',
    suggestedPrompts: [
      {
        icon: 'menu_book',
        label: 'اشرح لي درساً',
        prompt: 'قارن بين الخلية النباتية والخلية الحيوانية.',
      },
      {
        icon: 'summarize',
        label: 'لخّص محتوى الدرس',
        prompt: 'لخّص وظائف العضيات الأساسية داخل الخلية.',
      },
      {
        icon: 'quiz',
        label: 'اختبر معلوماتي',
        prompt: 'اختبر معلوماتي عن أجزاء المجهر الضوئي.',
      },
      {
        icon: 'edit_note',
        label: 'ساعدني في حل التمارين',
        prompt: 'لماذا تحتوي الخلية النباتية على صانعات خضراء؟',
      },
    ],
    pageExcerpts: {
      18: {
        page: 18,
        chapterTitle: 'الوحدة الأولى: الخلية',
        sectionTitle: 'مقارنة بين الخلية النباتية والحيوانية',
        highlightTopPercent: 20,
        highlightHeightPercent: 22,
        highlightedText: 'تمتاز الخلية النباتية بوجود الجدار الخلوي السيليلوزي والصانعات الخضراء والفجوة المركزية الكبيرة.',
        paragraphs: [
          'تشترك الخلايا النباتية والحيوانية في الغشاء السيتوبلازمي والنواة والسيتوبلازما والجسيمات الكوندرية.',
          'تقوم الصانعات الخضراء بعملية التركيب الضوئي لتكوين المادة العضوية.',
        ],
      },
    },
  },
];

export const SEEDED_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-newton',
    title: 'ملخص قوانين نيوتن الثلاثة',
    bookId: 'physics-9',
    updatedAtLabel: 'منذ ساعة',
    group: 'today',
    activePage: 81,
    messages: [
      {
        id: 'm-n-1',
        role: 'user',
        text: 'لخّص لي قوانين نيوتن الثلاثة في الحركة مع المعادلة والوحدات الدولية.',
        createdAt: '١٠:١٥ ص',
      },
      {
        id: 'm-n-2',
        role: 'assistant',
        text: 'ملخص قوانين نيوتن في الحركة: القانون الأول (مبدأ العطالة)، القانون الثاني (ΣF = m · a)، والقانون الثالث (الفعل ورد الفعل).',
        createdAt: '١٠:١٥ ص',
        status: 'done',
        blocks: [
          { type: 'heading', text: 'ملخص قوانين نيوتن في الحركة' },
          {
            type: 'ordered-list',
            items: [
              {
                title: 'القانون الأول (مبدأ العطالة):',
                body: 'يحافظ الجسم الساكن على سكونه، والمتحرك على حركته المستقيمة المنتظمة ما لم تؤثر فيه قوة خارجية محصلة (ΣF = 0).',
              },
              {
                title: 'القانون الثاني (التحريك الأساسي):',
                body: 'يتناسب تسارع الجسم طرداً مع محصلة القوى المؤثرة فيه وعكساً مع كتلته:',
                equation: 'ΣF = m · a',
              },
              {
                title: 'القانون الثالث (الفعل وردّ الفعل):',
                body: 'لكل فعل ردّ فعل مساوٍ له في الشدة ومعاكس له في الجهة وعلى حامل واحد.',
              },
            ],
          },
          {
            type: 'table',
            table: {
              headers: ['المقدار الفيزيائي', 'الرمز', 'الوحدة الدولية'],
              rows: [
                ['محصلة القوى', 'F', 'نيوتن (N)'],
                ['الكتلة', 'm', 'كيلوغرام (kg)'],
                ['التسارع', 'a', 'متر / ثانية² (m/s²)'],
              ],
            },
          },
        ],
        citations: [81, 83],
        followUps: ['أعطني مثالاً من الحياة اليومية', 'ما الفرق بين الكتلة والوزن (الثقل)؟'],
      },
    ],
  },
  {
    id: 'conv-quad',
    title: 'حل معادلات الدرجة الثانية',
    bookId: 'math-9',
    updatedAtLabel: 'منذ ٣ ساعات',
    group: 'today',
    activePage: 64,
    messages: [
      {
        id: 'm-q-1',
        role: 'user',
        text: 'اشرح لي خطوات حل معادلة من الدرجة الثانية بالمميز دلتا.',
        createdAt: '٨:٣٠ ص',
      },
      {
        id: 'm-q-2',
        role: 'assistant',
        text: 'لحل المعادلة التربيعية ax² + bx + c = 0 نحسب أولاً المميز دلتا.',
        createdAt: '٨:٣٠ ص',
        status: 'done',
        blocks: [
          { type: 'heading', text: 'طريقة المميّز (دلتا)' },
          {
            type: 'paragraph',
            text: 'لحل أي معادلة من الشكل ax² + bx + c = 0 (حيث a ≠ 0) نحسب المميّز بالصيغة التالية:',
          },
          { type: 'equation', text: 'Δ = b² - 4ac' },
          {
            type: 'table',
            table: {
              headers: ['قيمة المميّز', 'عدد الجذور', 'طبيعة الحل'],
              rows: [
                ['Δ > 0', 'جذران مختلفان', 'x₁ , x₂ حقيقيان'],
                ['Δ = 0', 'جذر واحد مضاعف', 'x = -b / 2a'],
                ['Δ < 0', 'لا يوجد حل', 'مستحيلة في R'],
              ],
            },
          },
        ],
        citations: [64],
        followUps: ['حل المعادلة x² - 5x + 6 = 0'],
      },
    ],
  },
  {
    id: 'conv-arabic',
    title: 'إعراب الجملة الاسمية ونواسخها',
    bookId: 'arabic-9',
    updatedAtLabel: 'أمس، ٤:١٥ م',
    group: 'yesterday',
    activePage: 32,
    messages: [
      {
        id: 'm-a-1',
        role: 'user',
        text: 'اشرح لي عمل كان وأخواتها وإنّ وأخواتها في الجملة الاسمية.',
        createdAt: '٤:١٥ م',
      },
      {
        id: 'm-a-2',
        role: 'assistant',
        text: 'تدخل النواسخ على الجملة الاسمية فتغيّر إعراب المبتدأ والخبر.',
        createdAt: '٤:١٥ م',
        status: 'done',
        blocks: [
          { type: 'heading', text: 'مقارنة عمل النواسخ' },
          {
            type: 'table',
            table: {
              headers: ['الناسخ', 'أثره على المبتدأ', 'أثره على الخبر'],
              rows: [
                ['كان وأخواتها', 'يبقى مرفوعاً (اسمها)', 'يُصبح منصوباً (خبرها)'],
                ['إنّ وأخواتها', 'يُصبح منصوباً (اسمها)', 'يبقى مرفوعاً (خبرها)'],
              ],
            },
          },
          {
            type: 'paragraph',
            text: 'مثال: كان الجوُّ صحواً، وإنّ العلمَ نورٌ.',
          },
        ],
        citations: [32],
        followUps: ['أعرب: إنّ العلمَ نورٌ'],
      },
    ],
  },
  {
    id: 'conv-bio',
    title: 'تركيب الخلية النباتية والحيوانية',
    bookId: 'biology-9',
    updatedAtLabel: 'أمس، ١١:٣٠ ص',
    group: 'yesterday',
    activePage: 18,
    messages: [
      {
        id: 'm-b-1',
        role: 'user',
        text: 'قارن بين الخلية النباتية والخلية الحيوانية.',
        createdAt: '١١:٣٠ ص',
      },
      {
        id: 'm-b-2',
        role: 'assistant',
        text: 'مقارنة بين الخلية النباتية والخلية الحيوانية من حيث الجدار الخلوي والصانعات الخضراء والفجوات.',
        createdAt: '١١:٣٠ ص',
        status: 'done',
        blocks: [
          { type: 'heading', text: 'الفرق بين الخلية النباتية والحيوانية' },
          {
            type: 'table',
            table: {
              headers: ['المكوّن', 'الخلية النباتية', 'الخلية الحيوانية'],
              rows: [
                ['الجدار الخلوي', 'موجود (سيليلوزي)', 'غير موجود'],
                ['الصانعات الخضراء', 'موجودة', 'غير موجودة'],
                ['الفجوات', 'فجوة مركزية كبيرة', 'فجوات صغيرة ومتعددة'],
              ],
            },
          },
        ],
        citations: [18],
        followUps: ['ما وظيفة الصانعات الخضراء؟'],
      },
    ],
  },
];

export function getBookById(bookId: string): Textbook {
  return TEXTBOOKS.find((b) => b.id === bookId) || TEXTBOOKS[0];
}

export function getPageExcerpt(book: Textbook, page: number) {
  if (book.pageExcerpts[page]) {
    return book.pageExcerpts[page];
  }
  return {
    page,
    chapterTitle: book.unitLabel,
    sectionTitle: `${book.shortTitle} — صفحة ${toArabicDigits(page)}`,
    highlightTopPercent: 22,
    highlightHeightPercent: 18,
    highlightedText: `مرجع دراسي مقتبس من الصفحة ${toArabicDigits(page)} من كتاب ${book.title} (${book.grade}).`,
    paragraphs: [
      `تتضمّن هذه الصفحة المفاهيم الأساسية والأمثلة التطبيقية المرتبطة بموضوع ${book.unitLabel}.`,
      'يمكنك استخدام زر «اسأل عن هذه الصفحة» للحصول على شرح مبسّط أو ملخص سريع لمحتواها.',
    ],
  };
}
