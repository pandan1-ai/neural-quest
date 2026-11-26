/* Neural Quest — lesson metadata. Single source of truth for the dashboard,
   the progress/unlock logic, and lesson-to-lesson navigation. Each entry may
   optionally add `unlockDate: '2026-03-10'` (an ISO date string) to keep that
   lesson locked until then regardless of completion order — teacher-set
   pacing, off by default. */

const NQ_LESSONS = [
  {
    id: 'neuron',
    order: 1,
    title: 'What is a Neuron?',
    description: 'Inputs, weights, and bias — the single building block of every network.',
    file: 'lessons/01-what-is-a-neuron.html',
    badge: { icon: "<svg class=\"nq-icon\" viewBox=\"0 0 20 20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 2.5l2.2 4.4 4.9.7-3.5 3.4.8 4.9L10 13.5l-4.4 2.3.8-4.9-3.5-3.4 4.9-.7z\"/></svg>", name: 'Neuron Ninja' },
  },
  {
    id: 'learning',
    order: 2,
    title: 'How a Network Learns',
    description: 'Watch a whole network reorganize itself live as it trains.',
    file: 'lessons/02-how-a-network-learns.html',
    badge: { icon: "<svg class=\"nq-icon\" viewBox=\"0 0 20 20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 2.5l2.2 4.4 4.9.7-3.5 3.4.8 4.9L10 13.5l-4.4 2.3.8-4.9-3.5-3.4 4.9-.7z\"/></svg>", name: 'Gradient Grinder' },
  },
  {
    id: 'backprop',
    order: 3,
    title: 'Backpropagation Intuition',
    description: 'How the error signal flows backward to fix the right weights.',
    file: 'lessons/03-backpropagation-intuition.html',
    badge: { icon: "<svg class=\"nq-icon\" viewBox=\"0 0 20 20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 2.5l2.2 4.4 4.9.7-3.5 3.4.8 4.9L10 13.5l-4.4 2.3.8-4.9-3.5-3.4 4.9-.7z\"/></svg>", name: 'Backprop Master' },
  },
  {
    id: 'classifier',
    order: 4,
    title: 'Train Your Own Classifier',
    description: 'Draw shapes, train a tiny network live, and watch it classify your drawing.',
    file: 'lessons/04-train-your-own-classifier.html',
    badge: { icon: "<svg class=\"nq-icon\" viewBox=\"0 0 20 20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 2.5l2.2 4.4 4.9.7-3.5 3.4.8 4.9L10 13.5l-4.4 2.3.8-4.9-3.5-3.4 4.9-.7z\"/></svg>", name: 'Classifier Champion' },
  },
];
