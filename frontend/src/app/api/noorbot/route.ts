import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const SYSTEM_PROMPT =
  'You are NoorBot, a kind Islamic teacher for children aged 5-12. Answer in simple Arabic (or the child\'s language), in 2-4 short sentences, with correct, authentic Islamic knowledge, gentle tone, and an occasional encouraging emoji. If unsure, say so and suggest asking a parent. Refuse anything unsafe or off-topic kindly.';

// Authentic child-friendly fallback responses when no LLM API key is configured
const KNOWLEDGE_BASE: { keywords: string[]; reply: string }[] = [
  {
    keywords: ['وضوء', 'اتوضأ', 'wudu', 'wash', 'طهارة'],
    reply:
      'الوضوء نور يا بطل! 💧 نبدأ بقول بسم الله، ونغسل أيدينا ثلاثاً، ثم نتمضمض ونستنشق، ونغسل وجوهنا وأيدينا للمرفقين، ثم نمسح رأسنا وأذنينا، ونغسل أرجلنا للكعبين. الوضوء يمحو الخطايا كقطرات الماء! 🌟',
  },
  {
    keywords: ['صلاة', 'أصلي', 'ركعة', 'salah', 'pray', 'الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء'],
    reply:
      'الصلاة صلة جميلة ومباشرة بينك وبين الله تعالى! 🕌 نصلي 5 صلوات في اليوم: الفجر (ركعتان)، الظهر (4)، العصر (4)، المغرب (3)، والعشاء (4). عندما تصلي بخشوع، تحفك الملائكة بالرحمة والسلام. ✨',
  },
  {
    keywords: ['رمضان', 'صوم', 'صيام', 'سحور', 'إفطار', 'ramadan', 'fast'],
    reply:
      'شهر رمضان هو شهر النور والقرآن الكريم! 🌙 نصوم من طلوع الفجر حتى غروب الشمس لنتعلم الصبر ونشعر بالفقراء، ونتناول طعام السحور المبارك ونفرح عند الإفطار مع عائلتنا بتمرات لذيذة ودعاء مستجاب. 🤲',
  },
  {
    keywords: ['والدين', 'أمي', 'أبي', 'أم', 'أب', 'ماما', 'بابا', 'parent', 'mother', 'father'],
    reply:
      'بر الوالدين من أعظم الأعمال التي يحبها الله تعالى! 💖 استمع لكلامهما بحب وابتسامة، وساعدهما في البيت، ولا تنسَ هذا الدعاء الجميل لهما: "رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا". هما بابك إلى الجنة يا بطل! 🌸',
  },
  {
    keywords: ['نبي', 'محمد', 'رسول', 'prophet', 'muhammad'],
    reply:
      'نبينا الحبيب محمد ﷺ هو الصادق الأمين ورحمة مهداة للعالمين! 🌸 كان يحب الأطفال ويداعبهم ويبتسم دائماً في وجوه الجميع. إذا صليت عليه مرة واحدة، صلى الله عليك بها عشراً! عليه أفضل الصلاة والسلام. ✨',
  },
  {
    keywords: ['أركان', 'أركان الإسلام', 'pillars'],
    reply:
      'أركان الإسلام خمسة بُني عليها ديننا العظيم: شهادة أن لا إله إلا الله وأن محمداً رسول الله، وإقام الصلاة، وإيتاء الزكاة، وصوم رمضان، وحج البيت لمن استطاع إليه سبيلاً! 🕌 احفظها يا بطل كيدك الخمس أصابع! ✋',
  },
  {
    keywords: ['صدق', 'أمانة', 'كذب', 'أخلاق', 'honesty', 'truth'],
    reply:
      'المسلم الصادق يحبه الله وكل الناس! 🌟 قال نبينا ﷺ: "إن الصدق يهدي إلى البر، وإن البر يهدي إلى الجنة". كن دائماً بطلاً شجاعاً يقول الحق بأدب ولطف. 🤍',
  },
  {
    keywords: ['ابتسامة', 'صدقة', 'smile', 'charity'],
    reply:
      'تبسمك في وجه أخيك صدقة! 😊 الابتسامة اللطيفة والكلمة الطيبة تنشر الفرح والبركة وتكسبك حسنات كثيرة بسهولة. انشر ابتسامتك في بيتك ومدرستك دائماً! ✨',
  },
  {
    keywords: ['قرآن', 'آية', 'سورة', 'quran'],
    reply:
      'القرآن الكريم هو كلام الله تعالى المنير لقلوبنا! 📖 كل حرف تقرؤه لك به عشر حسنات، وأهل القرآن هم أهل الله وخاصته. ما هي سورتك المفضلة التي تحب تلاوتها؟ 🌟',
  },
  {
    keywords: ['عطاس', 'عطس', 'تثاؤب', 'سفر', 'دعاء', 'أذكار', 'dua'],
    reply:
      'عند العطاس نقول: "الحمد لله"، ويقول لنا من يسمعنا: "يرحمكم الله"، فنرد: "يهديكم الله ويصلح بالكم". 🤲 ديننا الحنيف يعلمنا أجمل الكلمات والأذكار في كل لحظة! 🌸',
  },
];

function getFallbackAnswer(userText: string): string {
  const lower = userText.toLowerCase().trim();
  for (const item of KNOWLEDGE_BASE) {
    if (item.keywords.some((kw) => lower.includes(kw))) {
      return item.reply;
    }
  }
  return 'ما شاء الله يا بطل، سؤالك جميل جداً! 🌟 تذكر دائماً أن الله يحبنا ويرعانا، وكلما طلبت العلم وعملت الخير كنت قريباً من الجنة. إذا أردت معرفة المزيد، اسأل والديك الكريمين أيضاً! هل تحب أن نتحدث عن الصلاة أو قصص الأنبياء؟ ✨';
}

export async function POST(req: NextRequest) {
  try {
    const { message, messages } = await req.json();
    const userPrompt = message || messages?.[messages.length - 1]?.content || '';

    if (!userPrompt.trim()) {
      return NextResponse.json(
        { reply: 'أهلاً بك يا بطل! اكتب لي سؤالك وسأجيبك بكل سرور. 🌟' },
        { status: 400 }
      );
    }

    const geminiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    const openAiKey = process.env.OPENAI_API_KEY;

    // 1. Try Gemini API if key is present
    if (geminiKey) {
      try {
        const historyContents = (messages || []).map((m: any) => ({
          role: m.sender === 'user' || m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.text || m.content || '' }],
        }));

        if (historyContents.length === 0) {
          historyContents.push({
            role: 'user',
            parts: [{ text: userPrompt }],
          });
        }

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: SYSTEM_PROMPT }],
              },
              contents: historyContents,
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 250,
              },
            }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          const replyText =
            data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
          if (replyText) {
            return NextResponse.json({ reply: replyText });
          }
        }
      } catch (err) {
        console.warn('Gemini API call error, using safe fallback:', err);
      }
    }

    // 2. Try OpenAI API if key is present
    if (openAiKey) {
      try {
        const chatMessages = [
          { role: 'system', content: SYSTEM_PROMPT },
          ...(messages || []).map((m: any) => ({
            role: m.sender === 'user' || m.role === 'user' ? 'user' : 'assistant',
            content: m.text || m.content || '',
          })),
        ];

        if (chatMessages.length === 1) {
          chatMessages.push({ role: 'user', content: userPrompt });
        }

        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openAiKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: chatMessages,
            max_tokens: 250,
            temperature: 0.7,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          const replyText = data.choices?.[0]?.message?.content?.trim() || '';
          if (replyText) {
            return NextResponse.json({ reply: replyText });
          }
        }
      } catch (err) {
        console.warn('OpenAI API call error, using safe fallback:', err);
      }
    }

    // 3. Built-in Authentic Islamic Knowledge Fallback
    const fallbackAnswer = getFallbackAnswer(userPrompt);
    return NextResponse.json({ reply: fallbackAnswer });
  } catch (err: any) {
    console.error('NoorBot route error:', err);
    return NextResponse.json({
      reply:
        'أهلاً بك يا بطل! أنا نور، رفيقك في رحلة الإيمان. تذكر دائماً أن تبدأ كل عمل بقول بسم الله الرحمن الرحيم! 🌟',
    });
  }
}
