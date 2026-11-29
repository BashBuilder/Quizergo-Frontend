/**
 * Sample questions for the landing-page preview.
 * The real question bank is served by the backend inside an authenticated quiz
 * session, so this small set exists only to show how marking and explanations
 * work. Keep answers here; nothing in the app grades with this data.
 */
export type DemoQuestion = {
  subject: string;
  topic: string;
  question: string;
  options: { a: string; b: string; c: string; d: string };
  answer: "a" | "b" | "c" | "d";
  solution: string;
};

export const demoQuestions: DemoQuestion[] = [
  {
    subject: "Physics",
    topic: "Motion",
    question:
      "A body starts from rest and reaches $20\\ \\text{m/s}$ in $5\\ \\text{s}$. What is its acceleration?",
    options: {
      a: "$2.0\\ \\text{m/s}^2$",
      b: "$4.0\\ \\text{m/s}^2$",
      c: "$6.0\\ \\text{m/s}^2$",
      d: "$8.0\\ \\text{m/s}^2$",
    },
    answer: "b",
    solution:
      "$a=\\dfrac{v-u}{t}=\\dfrac{20-0}{5}=4\\ \\text{m/s}^2$. The body gains 4 m/s of speed every second.",
  },
  {
    subject: "Physics",
    topic: "Speed",
    question:
      "A car covers $120\\ \\text{m}$ in $8\\ \\text{s}$ at a steady speed. How far does it travel in $5\\ \\text{s}$?",
    options: { a: "$60\\ \\text{m}$", b: "$75\\ \\text{m}$", c: "$80\\ \\text{m}$", d: "$96\\ \\text{m}$" },
    answer: "b",
    solution:
      "Speed $=\\dfrac{120}{8}=15\\ \\text{m/s}$. In 5 s: $15\\times5=75\\ \\text{m}$.",
  },
  {
    subject: "Physics",
    topic: "Scalars and vectors",
    question: "Which of these quantities is a scalar?",
    options: { a: "Displacement", b: "Velocity", c: "Acceleration", d: "Speed" },
    answer: "d",
    solution:
      "A scalar has size only. Displacement, velocity and acceleration all have a direction as well.",
  },
  {
    subject: "Chemistry",
    topic: "Bonding",
    question: "Which of these species acts as an electrophile?",
    options: { a: "$\\text{NH}_3$", b: "$\\text{H}_2\\text{O}$", c: "$\\text{BF}_3$", d: "$\\text{Cl}^-$" },
    answer: "c",
    solution:
      "$\\text{BF}_3$ is electron deficient, so it accepts a pair of electrons. The other three can donate a pair.",
  },
  {
    subject: "Chemistry",
    topic: "Redox",
    question: "What is the oxidation number of chromium in $\\text{K}_2\\text{Cr}_2\\text{O}_7$?",
    options: { a: "$+3$", b: "$+4$", c: "$+6$", d: "$+7$" },
    answer: "c",
    solution:
      "$2(+1)+2x+7(-2)=0$, which gives $2x=12$, so $x=+6$.",
  },
  {
    subject: "Mathematics",
    topic: "Quadratic equations",
    question: "Solve $2x^2-5x-3=0$.",
    options: {
      a: "$x=-\\tfrac{1}{2}$ or $x=3$",
      b: "$x=\\tfrac{1}{2}$ or $x=-3$",
      c: "$x=-1$ or $x=3$",
      d: "$x=\\tfrac{1}{3}$ or $x=-2$",
    },
    answer: "a",
    solution:
      "$2x^2-5x-3=(2x+1)(x-3)$, so $x=-\\tfrac{1}{2}$ or $x=3$.",
  },
  {
    subject: "Mathematics",
    topic: "Logarithms",
    question: "If $\\log_2 x=5$, what is $x$?",
    options: { a: "$10$", b: "$25$", c: "$32$", d: "$64$" },
    answer: "c",
    solution: "Rewrite it as a power: $x=2^5=32$.",
  },
  {
    subject: "Mathematics",
    topic: "Pythagoras",
    question: "A right-angled triangle has legs of $6\\ \\text{cm}$ and $8\\ \\text{cm}$. How long is the hypotenuse?",
    options: { a: "$9\\ \\text{cm}$", b: "$10\\ \\text{cm}$", c: "$12\\ \\text{cm}$", d: "$14\\ \\text{cm}$" },
    answer: "b",
    solution:
      "$c=\\sqrt{6^2+8^2}=\\sqrt{100}=10\\ \\text{cm}$.",
  },
  {
    subject: "Biology",
    topic: "Cell energy",
    question: "Which organelle produces most of the ATP in a cell?",
    options: { a: "Ribosome", b: "Mitochondrion", c: "Nucleus", d: "Golgi body" },
    answer: "b",
    solution:
      "The mitochondrion carries out aerobic respiration, which releases most of the cell's ATP.",
  },
  {
    subject: "Biology",
    topic: "Genetics",
    question:
      "Two heterozygous tall pea plants are crossed (Tt × Tt). What fraction of the offspring should be short?",
    options: { a: "$0$", b: "$\\tfrac{1}{4}$", c: "$\\tfrac{1}{2}$", d: "$\\tfrac{3}{4}$" },
    answer: "b",
    solution:
      "The cross gives TT, Tt, Tt and tt. Only tt is short, so $\\tfrac{1}{4}$ of the offspring.",
  },
  {
    subject: "English",
    topic: "Concord",
    question:
      "Choose the option that best completes the sentence: Neither the teacher nor the students ____ ready for the test.",
    options: { a: "was", b: "were", c: "is", d: "has been" },
    answer: "b",
    solution:
      "With *neither…nor*, the verb agrees with the subject nearer to it. *Students* is plural, so use *were*.",
  },
  {
    subject: "English",
    topic: "Vocabulary",
    question: "Choose the word closest in meaning to *reluctant*.",
    options: { a: "Eager", b: "Unwilling", c: "Careful", d: "Curious" },
    answer: "b",
    solution:
      "Reluctant means unwilling or hesitant about doing something.",
  },
];
