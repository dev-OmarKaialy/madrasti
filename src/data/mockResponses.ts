import { getPageExcerpt, toArabicDigits } from './textbooks';
import { AssistantBlock, Textbook } from '../types';

export type SimulatedOutcome = 'success' | 'failed' | 'offline';

export interface SimulatedAnswer {
  text: string;
  blocks?: AssistantBlock[];
  citations: number[];
  followUps: string[];
}

export function pickRandomOutcome(): SimulatedOutcome {
  const r = Math.random();
  if (r < 0.55) return 'success';
  if (r < 0.8) return 'failed';
  return 'offline';
}

export function getSimulatedAnswer(
  prompt: string,
  book: Textbook,
  requestedPage?: number
): SimulatedAnswer {
  const p = prompt.toLowerCase();

  // Specific Physics — Acceleration problem (matches live streaming Stitch screen)
  if (p.includes('تسارع') || (p.includes('٢٠') && p.includes('٥')) || (p.includes('20') && p.includes('5'))) {
    return {
      text: `لحل المسألة نطبّق القانون الثاني لنيوتن مباشرةً:

$$a = F / m = 20 / 5 = 4 m/s²$$

إذن يتحرك الجسم بتسارع منتظم مقداره **٤ متر في الثانية المربعة** باتجاه القوة المؤثرة، ويمكننا التحقق من ذلك عبر تعويض القيمة في العلاقة الأساسية \`F = m · a = 5 × 4 = 20 N\`.`,
      citations: [83],
      followUps: ['احسب القوة إذا كان التسارع ٦ م/ث²', 'ما وحدة قياس التسارع الدولية؟'],
    };
  }

  // Specific Physics — Inertia (matches short answer Stitch screen)
  if (p.includes('العطالة') || p.includes('القصور')) {
    return {
      text: `**مبدأ العطالة (القانون الأول لنيوتن)** ينص على أن كل جسم يبقى على حالته من السكون أو الحركة المستقيمة المنتظمة ما لم تؤثر فيه قوة خارجية محصلة تغيّر من حالته الحركية.

بمعنى أبسط: الأجسام تقاوم تغيير حالتها الحركية من تلقاء نفسها، وتزداد هذه المقاومة (العطالة) كلما زادت كتلة الجسم.`,
      citations: [81],
      followUps: ['أعطني مثالاً من الحياة اليومية', 'ما علاقة الكتلة بالعطالة؟'],
    };
  }

  // Specific Physics — Mass vs Weight (matches dark mode chat Stitch screen)
  if (p.includes('الكتلة') || p.includes('الوزن') || p.includes('الثقل')) {
    return {
      text: `**الكتلة (m)** هي مقدار ما يحتويه الجسم من مادة وتبقى ثابتة في كل مكان، وتُقاس بالكيلوغرام (\`kg\`).

أما **الثقل (W)** فهو قوة جذب الأرض للجسم ويتغير بتغير المكان، ويُحسب بالعلاقة:

$$W = m · g$$

على سطح الأرض نعتمد القيمة التقريبية \`g ≈ 10 m/s²\`، ويُقاس الثقل بوحدة النيوتن (\`N\`).`,
      citations: [85],
      followUps: ['احسب ثقل جسم كتلته ١٠ كغ', 'لماذا يختلف وزني على القمر؟'],
    };
  }

  // Specific Physics — Newton's 3 Laws summary (matches structured answer Stitch screen)
  if (p.includes('نيوتن') || p.includes('قوانين') || p.includes('لخّص')) {
    if (book.id === 'physics-9') {
      return {
        text: 'ملخص قوانين نيوتن في الحركة مع المعادلة الأساسية والوحدات الدولية.',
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
        followUps: ['أعطني مثالاً من الحياة اليومية', 'كيف أحل مسألة حساب تسارع جسم كتلته ٥ كغ أثرت عليه قوة ٢٠ نيوتن؟'],
      };
    }
  }

  // Specific Math — Quadratic equation
  if (book.id === 'math-9' || p.includes('معادلة') || p.includes('دلتا') || p.includes('x²')) {
    return {
      text: `## خطوات حل المعادلة التربيعية بالمميّز (دلتا)

نرتّب المعادلة بالشكل القياسي \`ax² + bx + c = 0\`، ثم نحسب المميّز:

$$Δ = b² - 4ac$$

| قيمة المميّز | عدد الجذور | طبيعة الحل |
| --- | --- | --- |
| Δ > 0 | جذران مختلفان | حقيقيان |
| Δ = 0 | جذر مضاعف وحيد | x = -b / 2a |
| Δ < 0 | لا يوجد حل | مستحيلة في R |`,
      citations: [requestedPage ?? 64],
      followUps: ['حل المعادلة x² - 5x + 6 = 0', 'أعطني مثالاً على جذر مضاعف'],
    };
  }

  // Specific Arabic — Grammar / Nawasikh
  if (book.id === 'arabic-9' || p.includes('إعراب') || p.includes('كان') || p.includes('إنّ')) {
    return {
      text: `## النواسخ في الجملة الاسمية

تدخل النواسخ على الجملة الاسمية فتغيّر إعراب المبتدأ والخبر كما يوضّح الجدول الآتي:

| الناسخ | أثره على المبتدأ | أثره على الخبر |
| --- | --- | --- |
| كان وأخواتها | يبقى مرفوعاً (اسمها) | يُصبح منصوباً (خبرها) |
| إنّ وأخواتها | يُصبح منصوباً (اسمها) | يبقى مرفوعاً (خبرها) |

مثال تطبيقي: **إنّ العلمَ نورٌ** — العلمَ اسم إنّ منصوب وعلامة نصبه الفتحة، ونورٌ خبر إنّ مرفوع وعلامة رفعه الضمة.`,
      citations: [requestedPage ?? 32],
      followUps: ['ما أنواع الخبر في اللغة العربية؟', 'أعطني مثالاً على كان وأخواتها'],
    };
  }

  // Specific Biology — Plant vs Animal cell
  if (book.id === 'biology-9' || p.includes('الخلية') || p.includes('الصانعات')) {
    return {
      text: `## مقارنة بين الخلية النباتية والخلية الحيوانية

تشترك الخليتان في النواة والغشاء السيتوبلازمي والسيتوبلازما، وتختلفان في التراكيب التالية:

| المكوّن | الخلية النباتية | الخلية الحيوانية |
| --- | --- | --- |
| الجدار الخلوي | موجود (سيليلوزي) | غير موجود |
| الصانعات الخضراء | موجودة | غير موجودة |
| الفجوات | فجوة مركزية كبيرة | فجوات صغيرة ومتعددة |`,
      citations: [requestedPage ?? 18],
      followUps: ['ما وظيفة الصانعات الخضراء؟', 'اذكر أجزاء المجهر الضوئي'],
    };
  }

  // Generic textbook-grounded response built from the active page excerpt
  const targetPage = requestedPage ?? book.defaultPage;
  const excerpt = getPageExcerpt(book, targetPage);
  const equationBlock = excerpt.equation ? `\n\n$$${excerpt.equation}$$\n` : '';

  return {
    text: `## ${excerpt.sectionTitle}

بالرجوع إلى صفحة **${toArabicDigits(targetPage)}** من كتاب **${book.shortTitle}**:

${excerpt.highlightedText}${equationBlock}

${excerpt.paragraphs.join('\n\n')}`,
    citations: [targetPage],
    followUps: [
      `لخّص صفحة ${toArabicDigits(targetPage)} في نقاط`,
      'اختبر معلوماتي بسؤال قصير',
    ],
  };
}
