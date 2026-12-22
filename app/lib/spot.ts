import type { SubjectId } from '@/app/lib/subjects'

/**
 * "Spot my mistake": Chidi works a problem and slips on exactly one line.
 * Every line before the slip is correct; `wrong` is its index.
 */
export type Spot = {
  id: string
  subjectId: SubjectId
  question: string
  steps: string[]
  wrong: number
  fix: string
}

export const SPOTS: Spot[] = [
  { id: 'm1', subjectId: 'mathematics', question: 'Solve 3(x − 2) = 2x + 5', wrong: 1,
    steps: ['3x − 6 = 2x + 5', '3x − 2x = 5 − 6', 'x = −1'],
    fix: 'When −6 crosses the equals sign it becomes +6. So x = 5 + 6 = 11.' },
  { id: 'm2', subjectId: 'mathematics', question: 'Evaluate 2³ × 2⁴', wrong: 1,
    steps: ['Both have base 2, so the powers can be combined', '2³ × 2⁴ = 2¹²', 'So the answer is 4096'],
    fix: 'When you multiply, add the powers: 2³ × 2⁴ = 2⁷ = 128.' },
  { id: 'p1', subjectId: 'physics', question: 'A 3 kg body goes from rest to 10 m/s in 5 s. What force acts on it?', wrong: 1,
    steps: ['a = (10 − 0) ÷ 5 = 2 m/s²', 'F = m + a = 3 + 2', 'F = 5 N'],
    fix: 'Force is mass times acceleration: F = 3 × 2 = 6 N.' },
  { id: 'p2', subjectId: 'physics', question: '6 Ω and 3 Ω resistors are in parallel. Find the total resistance.', wrong: 2,
    steps: ['In parallel, 1/R = 1/6 + 1/3', '1/R = 1/6 + 2/6 = 3/6', 'R = 3/6 = 0.5 Ω'],
    fix: '3/6 is 1/R, not R. Turn it over: R = 6/3 = 2 Ω.' },
  { id: 'c1', subjectId: 'chemistry', question: 'How many moles are in 36 g of water? (H = 1, O = 16)', wrong: 1,
    steps: ['Molar mass of H₂O = (2 × 1) + 16 = 18 g/mol', 'Moles = molar mass ÷ mass = 18 ÷ 36', 'Moles = 0.5 mol'],
    fix: 'Moles = mass ÷ molar mass = 36 ÷ 18 = 2 mol.' },
  { id: 'c2', subjectId: 'chemistry', question: 'What is the pH of 0.001 mol/dm³ HCl?', wrong: 1,
    steps: ['HCl is a strong acid, so [H⁺] = 10⁻³ mol/dm³', 'pH = log[H⁺]', 'pH = −3'],
    fix: 'pH = −log[H⁺], so the pH is 3.' },
  { id: 'b1', subjectId: 'biology', question: 'Why doesn’t a plant cell burst in pure water?', wrong: 2,
    steps: ['Water enters the cell by osmosis', 'The cell swells as the water comes in', 'The cell membrane is rigid, so it stops the cell bursting'],
    fix: 'The membrane is thin and flexible. It is the cellulose cell wall that resists.' },
  { id: 'b2', subjectId: 'biology', question: 'Follow blood coming back from the body through the heart.', wrong: 2,
    steps: ['Deoxygenated blood enters the right atrium', 'It passes into the right ventricle', 'The right ventricle pumps it into the aorta'],
    fix: 'The right ventricle pumps into the pulmonary artery, to the lungs. The aorta leaves the left ventricle.' },
  { id: 'e1', subjectId: 'english', question: 'Complete: “Neither of the boys ___ ready.”', wrong: 1,
    steps: ['The subject is “neither”, not “boys”', '“Neither” is plural', 'So: “Neither of the boys are ready.”'],
    fix: '“Neither” is singular: “Neither of the boys is ready.”' },
  { id: 'e2', subjectId: 'english', question: 'Report this: He said, “I am tired.”', wrong: 2,
    steps: ['The reporting verb “said” is in the past', 'So “am” moves back to “was”', 'Answer: He said that I was tired.'],
    fix: 'The pronoun changes too: He said that he was tired.' },
  { id: 'n1', subjectId: 'economics', question: 'Price rises from ₦10 to ₦12 and quantity demanded falls from 100 to 70. Is demand elastic?', wrong: 2,
    steps: ['Quantity changes by 30 out of 100: 30%', 'Price changes by 2 out of 10: 20%', 'Elasticity = 20% ÷ 30% = 0.67, so demand is inelastic'],
    fix: 'Elasticity is quantity over price: 30% ÷ 20% = 1.5, so demand is elastic.' },
  { id: 'n2', subjectId: 'economics', question: 'Ada has ₦500 and picks a textbook over a shirt that costs the same. What is her opportunity cost?', wrong: 2,
    steps: ['She can only afford one of the two', 'She chooses the textbook', 'So her opportunity cost is the ₦500 she paid'],
    fix: 'Opportunity cost is what she gave up to get it: the shirt.' },
]
