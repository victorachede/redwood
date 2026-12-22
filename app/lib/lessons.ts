import type { SubjectId } from '@/app/lib/subjects'

/** Short written lessons, read aloud in Listen and taught in a group class. */
export type Lesson = { subjectId: SubjectId; title: string; lines: string[] }

export const LESSONS: Lesson[] = [
  { subjectId: 'mathematics', title: 'Solving a linear equation', lines: [
    'An equation is a balance. Whatever you do to one side, you must do to the other.',
    'Our aim is to get x alone on one side.',
    'Take three x minus four equals eleven.',
    'First, add four to both sides. Now three x equals fifteen.',
    'Then divide both sides by three. So x equals five.',
    'When there are brackets, open them first. Two times x plus one is two x plus two.',
    'Last, check your answer. Put five back in: three fives are fifteen, minus four is eleven. Correct.',
  ] },
  { subjectId: 'physics', title: 'Force and motion', lines: [
    'A body stays at rest, or keeps moving in a straight line, unless a force acts on it. That is Newton’s first law.',
    'This is why you jerk forward when a bus brakes. Your body wants to keep going.',
    'The second law says force equals mass times acceleration.',
    'So a mass of two kilograms, accelerating at three metres per second squared, needs a force of six newtons.',
    'Acceleration is the change in velocity divided by the time taken.',
    'The third law says every action has an equal and opposite reaction.',
    'Those two forces act on different bodies, so they never cancel each other.',
  ] },
  { subjectId: 'chemistry', title: 'The mole', lines: [
    'A mole is simply a counting unit, like a dozen, but far bigger.',
    'One mole holds about six point zero two times ten to the power twenty-three particles.',
    'The molar mass is the mass of one mole, in grams.',
    'For water, two hydrogens give two, and one oxygen gives sixteen. That is eighteen grams per mole.',
    'To find the number of moles, divide the mass you have by the molar mass.',
    'So thirty-six grams of water is thirty-six divided by eighteen, which is two moles.',
    'At standard temperature and pressure, one mole of any gas fills twenty-two point four cubic decimetres.',
  ] },
  { subjectId: 'biology', title: 'Osmosis', lines: [
    'Osmosis is the movement of water across a partially permeable membrane.',
    'Water moves from a dilute solution to a more concentrated one.',
    'Put a plant cell in pure water, and water moves in. The cell becomes turgid.',
    'The cellulose cell wall stops it from bursting.',
    'An animal cell has no wall, so in pure water it can swell and burst.',
    'Put a plant cell in strong salt solution, and water moves out. The membrane pulls away from the wall.',
    'We call that plasmolysis.',
  ] },
  { subjectId: 'english', title: 'Subject and verb agreement', lines: [
    'A singular subject takes a singular verb. A plural subject takes a plural verb.',
    'We say the boy runs, and the boys run.',
    'Words like each, everyone, either and neither are singular.',
    'So we say each of the students has a book.',
    'When two subjects are joined by and, the verb is usually plural.',
    'With either, or, and neither, nor, the verb agrees with the subject nearer to it.',
    'Neither the teacher nor the students were late.',
  ] },
  { subjectId: 'economics', title: 'Demand and elasticity', lines: [
    'Demand is the quantity people are willing and able to buy at a given price.',
    'Usually, when price rises, quantity demanded falls. That is the law of demand.',
    'Elasticity measures how strongly quantity responds to price.',
    'Divide the percentage change in quantity by the percentage change in price.',
    'If the answer is greater than one, demand is elastic. Buyers react strongly.',
    'If it is less than one, demand is inelastic. Salt is a common example.',
    'Goods with many close substitutes usually have elastic demand.',
  ] },
]

export function lessonFor(subjectId: string): Lesson | undefined {
  return LESSONS.find((l) => l.subjectId === subjectId)
}
