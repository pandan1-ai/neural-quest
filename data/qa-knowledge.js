/* Neural Quest — the voice-assistant tutor's knowledge base.
   A curated set matched by retrieval (src/js/robot/retrieval.js), NOT a real
   language model — an honest, scoped tutor, matching the project's stated
   approach to the Lesson 4 classifier: real, but small and truthful about its
   limits. Each entry: `triggers` (example phrasings used to help retrieval
   match this entry), `answer` (the direct-mode explanation, spoken aloud),
   an optional `gesture` (a NQ_LESSONS-independent RobotExpressive animation
   name), an optional `socraticHint` (a guiding question asked first in
   Socratic mode — hand-authored, not auto-generated, to keep quality
   controlled), and an optional `analogy` (a plain-language comparison offered
   on request, Feynman-technique style). */

const NQ_ROBOT_QA = [
  {
    triggers: ['hello', 'hi there', 'hey', ' hi ', 'hi!'],
    gesture: 'Wave',
    answer: "Hi! I'm the Neural Quest assistant. Ask me what a neuron is, why AI matters, or what this course is about.",
    ar: "مرحبًا! أنا مساعد Neural Quest. اسألني ما هو العصبون، لماذا يهم الذكاء الاصطناعي، أو عن ماذا يتحدث هذا البرنامج.",
  },
  {
    triggers: ['who are you', 'what are you', 'your name'],
    gesture: 'ThumbsUp',
    answer: "I'm a small scripted voice assistant built for Neural Quest — I recognize a set list of questions about AI, I'm not a full conversational AI myself. A little honesty about my own limits felt right for a course about how AI actually works.",
    ar: "أنا مساعد صوتي بسيط مُصمّم لـ Neural Quest — أتعرف على قائمة محددة من الأسئلة حول الذكاء الاصطناعي، ولست ذكاءً اصطناعيًا محادثيًا كاملاً. الصدق بشأن حدودي بدا مناسبًا لدورة تتحدث عن كيفية عمل الذكاء الاصطناعي فعليًا.",
  },
  {
    triggers: ['what is ai', "what's ai", 'what is artificial intelligence'],
    gesture: 'Yes',
    answer: "Artificial intelligence is software that learns patterns from data instead of following rules a person typed out by hand. A neural network, like the ones in this course, is one common way to build that kind of software.",
    ar: "الذكاء الاصطناعي هو برنامج يتعلم الأنماط من البيانات بدلاً من اتباع قواعد يكتبها شخص يدويًا. الشبكة العصبية، مثل تلك الموجودة في هذه الدورة، هي إحدى الطرق الشائعة لبناء هذا النوع من البرامج.",
    socraticHint: "Think about a normal program you've written — it follows rules you typed. Now imagine you never wrote the rules, only showed it lots of examples. What would have to change about how it makes decisions?",
    analogy: "Think of a traditional program like a recipe someone wrote by hand — do exactly these steps. AI is more like learning to cook by tasting hundreds of dishes until you can tell what's missing, without anyone writing the recipe down for you.",
  },
  {
    triggers: ['why should i learn ai', 'why learn ai', 'why does ai matter', 'why ai matters', 'why is ai important'],
    gesture: 'ThumbsUp',
    answer: "Because AI is already deciding things around you — what you see online, how your photos get sorted, even parts of medicine and transportation. The UAE's National AI Strategy is betting heavily on this. Understanding how it actually works, instead of just using it, is what turns you from a user into someone who can build the next thing.",
    ar: "لأن الذكاء الاصطناعي يتخذ بالفعل قرارات من حولك — ما تراه على الإنترنت، كيف تُصنَّف صورك، وحتى أجزاء من الطب والنقل. تراهن استراتيجية الإمارات الوطنية للذكاء الاصطناعي بقوة على هذا المجال. فهم كيفية عمله فعليًا، بدلاً من مجرد استخدامه، هو ما يحوّلك من مستخدم إلى شخص قادر على بناء الشيء التالي.",
  },
  {
    triggers: ['what is a neuron', "what's a neuron"],
    gesture: 'Yes',
    answer: "A neuron takes a few numbers in, multiplies each by a weight, adds a bias, and squeezes the result through a curve called sigmoid. Lesson 1 lets you drag those weights yourself and watch the output change live.",
    ar: "العصبون يأخذ عدة أرقام، يضرب كل واحد منها في وزن، يضيف انحيازًا، ثم يمرر الناتج عبر منحنى يسمى السيجمويد. جرب الدرس الأول لتحريك الأوزان بنفسك ومشاهدة تغير الناتج مباشرة.",
    socraticHint: "If you wanted a tiny piece of math to decide 'yes' or 'no' based on a few numbers, and you could only multiply, add, and squash the result — what would each of those three steps let you control?",
    analogy: "Think of a neuron like a bouncer at a club with a checklist: each input is a factor (are you on the list? are you dressed right?), each weight is how much that factor matters, and the bias is how strict the bouncer is feeling overall.",
  },
  {
    triggers: ['what is a neural network', "what's a neural network", 'how does a network learn'],
    gesture: 'Yes',
    answer: "It's neurons stacked in layers. A single neuron can only draw a straight line between yes and no, but stack them up and the network can learn much stranger patterns — like XOR, which you'll watch it learn live in Lesson 2.",
    ar: "هي عصبونات مرصوصة في طبقات. العصبون الواحد يمكنه فقط رسم خط مستقيم بين نعم ولا، لكن عند تكديسها معًا يمكن للشبكة أن تتعلم أنماطًا أغرب بكثير — مثل XOR، والتي ستشاهدها تتعلمها مباشرة في الدرس الثاني.",
    socraticHint: "A single neuron can only draw one straight dividing line. If one line isn't enough to separate a tricky pattern, what might happen if you combined the output of several lines together?",
    analogy: "One neuron is like one straight fence dividing a field in two. A network is like several fences layered together — combined, they can wall off a much stranger-shaped area than any single fence could alone.",
  },
  {
    triggers: ['backpropagation', 'back propagation', 'backprop'],
    gesture: 'No',
    answer: "When the network gets something wrong, backpropagation sends that error backward through the layers, so every weight gets blamed in proportion to how much it actually contributed to the mistake. Lesson 3 lets you step through it one epoch at a time.",
    ar: "عندما تخطئ الشبكة، يرسل الانتشار العكسي إشارة الخطأ إلى الخلف عبر الطبقات، بحيث يتحمل كل وزن جزءًا من اللوم يتناسب مع مساهمته الفعلية في الخطأ. الدرس الثالث يتيح لك تنفيذ ذلك خطوة بخطوة.",
    socraticHint: "If a whole team made a mistake together, and you wanted to fairly figure out who to correct and by how much, how would you decide whose fault it was more?",
    analogy: "Think of backpropagation like a coach reviewing a lost game backward from the final score — working back through each play to see which decisions mattered most, then giving each player feedback sized to their actual share of the mistake.",
  },
  {
    triggers: ['what is this course', 'what is neural quest', 'tell me about this course', 'what course is this'],
    gesture: 'ThumbsUp',
    answer: "Neural Quest teaches neural networks through four short simulations you can actually touch — dragging, training, and drawing — instead of just reading about them. It's also a real experiment: this class's completion and satisfaction data becomes the project's competition results.",
    ar: "يُعلّم Neural Quest الشبكات العصبية من خلال أربع محاكاات قصيرة يمكنك التفاعل معها فعليًا — بالسحب والتدريب والرسم — بدلاً من مجرد القراءة عنها. وهو أيضًا تجربة حقيقية: بيانات إتمام هذا الصف ورضاه تصبح نتائج المشروع في المسابقة.",
  },
  {
    triggers: ['uae ai strategy', 'national ai strategy', 'uae strategy'],
    gesture: 'Yes',
    answer: "The UAE National AI Strategy 2031 aims to make the UAE a global leader in artificial intelligence across government, education, and industry. That's part of why this course exists — understanding AI is becoming a real national priority here, not just a niche skill.",
    ar: "تهدف استراتيجية الإمارات الوطنية للذكاء الاصطناعي 2031 إلى جعل الإمارات رائدة عالميًا في الذكاء الاصطناعي عبر الحكومة والتعليم والصناعة. وهذا جزء من سبب وجود هذه الدورة — فهم الذكاء الاصطناعي أصبح أولوية وطنية حقيقية هنا، وليس مجرد مهارة نادرة.",
  },
  {
    triggers: ['thank you', 'thanks'],
    gesture: 'ThumbsUp',
    answer: "You're welcome! Good luck with the lessons.",
    ar: "على الرحب والسعة! بالتوفيق في الدروس.",
  },
  {
    triggers: ['bye', 'goodbye', 'see you'],
    gesture: 'Wave',
    answer: "See you around. Go finish those lessons!",
    ar: "إلى اللقاء. اذهب وأكمل تلك الدروس!",
  },
];

const NQ_ROBOT_FALLBACK = {
  gesture: 'No',
  answer: "I don't have a verified answer for that yet — I only answer from a fixed, checked list of questions, so I won't guess. Try asking what a neuron is, why AI matters, what backpropagation is, or what this course is about.",
};
