/* Neural Quest — topic-library.js
   10 real AI/tech topics researched directly for this project, so a curious
   student (or a teacher) can explore beyond the 4 fixed lessons with zero AI
   call and zero risk of a wrong answer — the same "verified, not generated"
   philosophy as data/qa-knowledge.js, applied to a broader topic set.
   Video suggestions are deliberately search guidance, not a named video —
   naming a specific video with false confidence would be exactly the kind
   of unverifiable claim this project avoids everywhere else. */

const NQ_TOPIC_LIBRARY = [
  {
    id: 'llm',
    title: 'Large Language Models',
    explanation: "An LLM predicts one word at a time based on everything written before it, using a transformer architecture whose self-attention mechanism weighs which earlier words matter most for choosing the next one.",
    ar: "يتنبأ نموذج اللغة الكبير بكلمة واحدة في كل مرة بناءً على كل ما كُتب قبلها، باستخدام بنية تُسمى المحوّل (Transformer) تعتمد على آلية انتباه ذاتي تُحدد أي الكلمات السابقة هي الأهم.",
    learningSteps: [
      'Understand what "predicting the next word" means with a simple example sentence.',
      'Learn what a token is, and why text gets split into tokens before the model sees it.',
      'Learn what self-attention does: letting the model weigh which earlier words matter most.',
    ],
    videoSuggestion: { title: null, reason: 'Search "how do large language models work" — look for a beginner-friendly video under 15 minutes from a channel like 3Blue1Brown or Computerphile.' },
  },
  {
    id: 'diffusion',
    title: 'Generative AI / diffusion models',
    explanation: "Diffusion models create images by starting from random noise and gradually 'denoising' it, step by step, into a picture — guided by patterns learned from real training images.",
    ar: "تُنشئ نماذج الانتشار الصور بالبدء من ضوضاء عشوائية ثم إزالة الضوضاء تدريجيًا، خطوة بخطوة، حتى تتحول إلى صورة، بالاسترشاد بأنماط تعلمتها من صور تدريب حقيقية.",
    learningSteps: [
      'See an example of pure random noise, to understand the starting point.',
      'Learn what "denoising" means one step at a time.',
      'Understand that the model learned this process by practicing it in reverse on real images.',
    ],
    videoSuggestion: { title: null, reason: 'Search "how do diffusion models work" for a visual, step-by-step explainer under 10 minutes.' },
  },
  {
    id: 'computer-vision',
    title: 'Computer Vision',
    explanation: 'Computer vision trains a network — the same kind built from scratch in this course — to recognize patterns in pixels, so it can identify objects, faces, or handwriting in images.',
    ar: 'تُدرَّب الرؤية الحاسوبية شبكة عصبية — من النوع نفسه المبني من الصفر في هذه الدورة — للتعرف على الأنماط في وحدات البكسل، بحيث يمكنها تمييز الأجسام أو الوجوه أو الكتابة اليدوية.',
    learningSteps: [
      'Recall how Lesson 4\'s classifier reads pixels as numbers — this is the same core idea, at a larger scale.',
      'Learn what a convolution does: scanning small patches of an image for patterns.',
      'See how stacking many pattern-detectors lets a network recognize whole objects.',
    ],
    videoSuggestion: { title: null, reason: 'Search "how computer vision works" or "convolutional neural network explained" for a beginner overview.' },
  },
  {
    id: 'nlp',
    title: 'Natural Language Processing (NLP)',
    explanation: 'NLP is the broader field of getting computers to understand and generate human language; large language models are today\'s dominant technique for it.',
    ar: 'معالجة اللغة الطبيعية هي المجال الأوسع لجعل الحواسيب تفهم اللغة البشرية وتولّدها؛ ونماذج اللغة الكبيرة هي التقنية السائدة اليوم لتحقيق ذلك.',
    learningSteps: [
      'Learn a few classic NLP tasks: translation, sentiment analysis, summarization.',
      'See how these tasks used to be solved with hand-written rules, before learned models took over.',
      'Connect this back to how an LLM handles all of these tasks with one general approach.',
    ],
    videoSuggestion: { title: null, reason: 'Search "natural language processing explained" for a short overview aimed at beginners.' },
  },
  {
    id: 'reinforcement-learning',
    title: 'Reinforcement Learning',
    explanation: 'An agent learns by trial and error, taking actions and getting rewards or penalties, gradually learning which actions lead to the best long-term outcome — how AI learned to play games like Chess and Go.',
    ar: 'يتعلم العميل بالتجربة والخطأ، فيتخذ إجراءات ويحصل على مكافآت أو عقوبات، ليتعلم تدريجيًا أي الإجراءات تؤدي إلى أفضل نتيجة على المدى الطويل — هكذا تعلّم الذكاء الاصطناعي لعب ألعاب مثل الشطرنج والجو.',
    learningSteps: [
      'Learn the three parts: agent, environment, and reward.',
      'See a simple example, like a game where the only feedback is "you won" or "you lost."',
      'Understand why trial-and-error over many attempts is different from the supervised learning used in this course\'s lessons.',
    ],
    videoSuggestion: { title: null, reason: 'Search "reinforcement learning explained simply" for an approachable, example-driven video.' },
  },
  {
    id: 'ai-bias',
    title: 'AI Bias & Ethics',
    explanation: 'AI can be unfair when its training data reflects real-world imbalances, so it repeats or amplifies those patterns unless specifically checked for.',
    ar: 'يمكن أن يكون الذكاء الاصطناعي غير عادل عندما تعكس بيانات تدريبه اختلالات موجودة في العالم الحقيقي، فيكرر تلك الأنماط أو يضخّمها ما لم يُفحص ذلك عمدًا.',
    learningSteps: [
      'Learn what training data is and where it comes from.',
      'See a real, documented example of biased AI output.',
      'Learn one method researchers use to test for and reduce bias.',
    ],
    videoSuggestion: { title: null, reason: 'Search "AI bias explained" for a real-world-example-driven video from a reputable science or tech channel.' },
  },
  {
    id: 'recommendation-systems',
    title: 'Recommendation systems',
    explanation: 'Platforms like YouTube or Netflix use your past behavior — and similar users\' behavior — to predict what you\'re likely to want next.',
    ar: 'تستخدم منصات مثل يوتيوب أو نتفليكس سلوكك السابق — وسلوك مستخدمين مشابهين لك — للتنبؤ بما قد ترغب في مشاهدته أو شرائه لاحقًا.',
    learningSteps: [
      'Think about what data a platform has about you: what you watched, for how long, what you skipped.',
      'Learn the idea of "similar users like similar things."',
      'Consider why this can create a "filter bubble" — an honest limitation worth knowing.',
    ],
    videoSuggestion: { title: null, reason: 'Search "how recommendation algorithms work" for a short, accessible explainer.' },
  },
  {
    id: 'self-driving-cars',
    title: 'Self-driving cars',
    explanation: 'Self-driving cars combine computer vision, sensor data, and decision-making models to perceive the road and choose safe actions in real time.',
    ar: 'تجمع السيارات ذاتية القيادة بين الرؤية الحاسوبية وبيانات الاستشعار ونماذج اتخاذ القرار لإدراك الطريق واختيار إجراءات آمنة في الوقت الفعلي.',
    learningSteps: [
      'Learn the three basic steps: perceive, decide, act.',
      'See what kinds of sensors are involved (cameras, radar, lidar).',
      'Understand why "safe action in real time" is a much harder bar than just recognizing an object.',
    ],
    videoSuggestion: { title: null, reason: 'Search "how self-driving cars work" for a visual breakdown of perception and decision-making.' },
  },
  {
    id: 'robotics-ai',
    title: 'Robotics + AI',
    explanation: 'AI gives a robot the ability to perceive its environment and decide how to act, instead of just following a fixed pre-programmed motion.',
    ar: 'يمنح الذكاء الاصطناعي الروبوت القدرة على إدراك بيئته وتقرير كيفية التصرف، بدلاً من اتباع حركة مبرمجة مسبقًا وثابتة فقط.',
    learningSteps: [
      'Compare a fixed, pre-programmed robot arm to one that reacts to what it sees.',
      'Learn how sensors feed a robot\'s AI the information it needs to decide.',
      'See a real example of a robot adapting its behavior to something unexpected.',
    ],
    videoSuggestion: { title: null, reason: 'Search "AI in robotics explained" for an example-driven beginner video.' },
  },
  {
    id: 'ai-healthcare',
    title: 'AI in healthcare',
    explanation: 'AI trained on medical images or patient data can help spot patterns — like signs of disease in a scan — faster, usually as a support tool alongside a doctor, not a replacement.',
    ar: 'يمكن للذكاء الاصطناعي المدرَّب على الصور الطبية أو بيانات المرضى أن يساعد في اكتشاف أنماط — مثل علامات مرض في فحص طبي — بشكل أسرع، عادةً كأداة مساندة إلى جانب الطبيب، لا كبديل عنه.',
    learningSteps: [
      'Learn what kind of data these models train on (e.g., labeled medical scans).',
      'Understand why "support tool, not replacement" is the honest framing doctors and researchers use.',
      'Consider why mistakes matter more here than in most other AI applications.',
    ],
    videoSuggestion: { title: null, reason: 'Search "AI in medicine explained" for a video that discusses both benefits and real limitations.' },
  },
];
