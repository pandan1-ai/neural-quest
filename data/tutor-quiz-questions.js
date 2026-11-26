/* Neural Quest — the tutor-experiment pre/post concept quiz.
   Expanded from 4 to 10 questions (2-3 per lesson) after methodology review:
   a 4-question quiz gives each question ~25 percentage points of weight, so
   a single answer changing looked like a large swing. 10 questions give the
   score meaningfully finer resolution while staying short enough to take
   twice without feeling like an exam.

   Two parallel forms, not one quiz shown twice: Form A is given before the
   course (index.html's pretest) and Form B immediately after (survey.html's
   posttest). Both forms test the exact same 10 concepts, in the same order,
   at matched difficulty — only the wording, option order, and worked example
   differ — so a gain reflects understanding the concept, not memorizing the
   previous quiz's exact question text. Scores are compared across forms as
   score/total fractions (both forms have 10 questions), never by comparing
   raw question text.

   Concept coverage (same order in both forms): 1-2 Lesson 1 (neuron: weight/
   bias), 3-5 Lesson 2 (network learning: linear separability, hidden layers,
   what training updates), 6-8 Lesson 3 (backpropagation: blame assignment,
   gradient direction, what an epoch is), 9-10 Lesson 4 (classifier:
   generalization) and overall definition. */

const NQ_TUTOR_QUIZ_FORM_A = [
  {
    text: 'What does a neuron do with its inputs before producing an output?',
    options: ['Averages them', 'Multiplies each by a weight, adds a bias, then squeezes the sum through a curve', 'Sorts them by size', 'Deletes the smallest one'],
    correctIndex: 1,
  },
  {
    text: 'What is the role of the bias term in a neuron?',
    options: ['It shifts the decision threshold up or down, independent of the inputs', 'It multiplies the final output by a fixed amount', "It stores the neuron's most recent input", 'It has no effect on the output'],
    correctIndex: 0,
  },
  {
    text: "Why can't a single neuron solve a problem like XOR on its own?",
    options: ['It can only separate data with one straight line', 'It has too few inputs', "Sigmoid doesn't work on XOR", 'It needs more training data'],
    correctIndex: 0,
  },
  {
    text: 'What can a network with a hidden layer do that a single neuron cannot?',
    options: ["Learn patterns that aren't separable by a single straight line", 'Store more numbers in memory', 'Run faster', 'Avoid needing any training data'],
    correctIndex: 0,
  },
  {
    text: 'During training, what is actually changing inside the network from one epoch to the next?',
    options: ['The weights and biases', 'The number of neurons', 'The input data itself', "The activation function's formula"],
    correctIndex: 0,
  },
  {
    text: 'What does backpropagation use to decide how much to adjust each weight?',
    options: ['A random guess', 'How much that weight actually contributed to the error', "The weight's position in the network", 'The number of neurons in the network'],
    correctIndex: 1,
  },
  {
    text: 'In gradient descent, which direction does a weight move?',
    options: ['The direction that increases the error the most', 'The direction that decreases the error the most', 'A random direction each time', 'It never changes once set'],
    correctIndex: 1,
  },
  {
    text: "What is one 'epoch' of training?",
    options: ['One complete pass through the entire training dataset', 'One single weight update', 'The final trained model', 'A type of neuron'],
    correctIndex: 0,
  },
  {
    text: 'In Lesson 4, why can the tiny classifier still recognize an X drawn slightly off-center, even though it only saw 10 examples?',
    options: ['It memorized the exact pixels of each example', 'Training on shifted versions of each shape gave it some tolerance to position', 'It re-trains itself every time you draw', 'It guesses randomly and got lucky'],
    correctIndex: 1,
  },
  {
    text: 'In one sentence, what is a neural network?',
    options: ['A single rule written by a programmer', 'Neurons stacked in layers that can learn patterns too complex for one neuron alone', 'A database of pre-written answers', 'A type of computer chip'],
    correctIndex: 1,
  },
];

const NQ_TUTOR_QUIZ_FORM_B = [
  {
    text: 'Before a neuron produces its output, what three things does it do to its inputs?',
    options: ['Multiply each by a weight, sum them with a bias, then pass the result through an activation curve', 'Add them all together with no further processing', 'Pick the largest input and discard the rest', 'Randomly shuffle them'],
    correctIndex: 0,
  },
  {
    text: "If you increased a neuron's bias to a large positive number, what would generally happen to its output?",
    options: ['It would be pushed toward firing (a high output) regardless of the inputs', 'The output would always become exactly 0', 'The neuron would stop working entirely', 'The weights would automatically reset'],
    correctIndex: 0,
  },
  {
    text: 'A single neuron can only correctly separate points that lie on either side of one straight line. What does this mean for a single neuron trying to learn XOR?',
    options: ["It cannot succeed, because XOR's pattern isn't separable by a single line", 'It will always succeed given enough training time', 'It only fails if the inputs are negative numbers', 'It fails only when using the sigmoid function'],
    correctIndex: 0,
  },
  {
    text: "Lesson 2's network has neurons arranged in more than one layer. What does that extra hidden layer make possible?",
    options: ['Learning more complex, non-linearly-separable patterns like XOR', 'Making the network use less memory', 'Removing the need for a bias term', 'Guaranteeing the network trains in a single epoch'],
    correctIndex: 0,
  },
  {
    text: 'As the network trains epoch after epoch on the same data, which part of it is actually being updated?',
    options: ['Its weights and biases', 'Its layer sizes', 'The dataset it was given', 'The sigmoid formula itself'],
    correctIndex: 0,
  },
  {
    text: "When the network's output is wrong, backpropagation figures out how much of the blame belongs to each weight. What is that blame based on?",
    options: ['How much that specific weight actually contributed to the error', 'The order in which the weight was created', 'A fixed penalty applied equally to every weight', 'The total number of weights in the network'],
    correctIndex: 0,
  },
  {
    text: 'Gradient descent updates each weight by a small step. Which way does that step point?',
    options: ['Toward whatever reduces the error the most', 'Toward whatever increases the error the most', 'In a fixed direction chosen at the start', 'Toward zero, no matter what'],
    correctIndex: 0,
  },
  {
    text: "What best describes one training 'epoch'?",
    options: ['One complete pass through the whole training dataset', 'One single example shown to the network', 'The point where training stops', 'A type of activation function'],
    correctIndex: 0,
  },
  {
    text: 'In Lesson 4, if you draw an O a bit larger than the training examples, the classifier can often still recognize it. What makes that possible?',
    options: ['It was trained on shifted/varied versions of each shape, giving it some tolerance beyond the exact examples', 'It secretly downloads more training data', "It only ever predicts 'O', never 'X'", 'It measures the exact pixel count and requires an exact match'],
    correctIndex: 0,
  },
  {
    text: 'How would you describe a neural network to someone who has never heard of one?',
    options: ['Layers of simple neurons connected together, which together can learn patterns too complex for any one of them alone', 'A single formula with no adjustable parts', 'A list of pre-written if/else rules', 'A specialized computer chip'],
    correctIndex: 0,
  },
];
