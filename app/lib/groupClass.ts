/**
 * The rules of a group class, kept free of React and the network so they can
 * be tested. One device (the host) applies actions and shares the result.
 */
export type Student = { id: string; name: string; device: string; score: number; asked: number }
export type Phase = 'lobby' | 'teach' | 'ask' | 'feedback' | 'recap'
export type ClassState = {
  phase: Phase
  line: number
  /** Which question we are on, from 0. */
  question: number
  /** Whose turn it is. */
  turnId: string | null
  picked: string | null
  students: Student[]
}

export const freshClass: ClassState = { phase: 'lobby', line: 0, question: 0, turnId: null, picked: null, students: [] }

export type Action =
  | { type: 'roster'; students: { id: string; name: string; device: string }[] }
  | { type: 'start' }
  | { type: 'next' }
  | { type: 'answer'; device: string; letter: string }
  | { type: 'again' }

export type Plan = { lines: number; questions: number; answers: string[] }

/** Two turns each, at least five, and never more than the bank holds. */
export function questionCount(students: number, bank: number): number {
  return Math.min(bank, Math.max(5, students * 2))
}

/** Whoever has been asked least, in the order they joined. */
function nextTurn(students: Student[]): string | null {
  return students.reduce<Student | null>((best, s) => (!best || s.asked < best.asked ? s : best), null)?.id ?? null
}

export function classReducer(state: ClassState, action: Action, plan: Plan): ClassState {
  switch (action.type) {
    case 'roster': {
      const students = action.students.map((s) => {
        const known = state.students.find((k) => k.id === s.id)
        return { ...s, score: known?.score ?? 0, asked: known?.asked ?? 0 }
      })
      // If the student whose turn it was has left, move on.
      const stillThere = students.some((s) => s.id === state.turnId)
      return { ...state, students, turnId: stillThere || state.phase !== 'ask' ? state.turnId : nextTurn(students) }
    }
    case 'start':
      if (state.phase !== 'lobby' || state.students.length === 0) return state
      return { ...state, phase: 'teach', line: 0 }
    case 'next':
      if (state.phase === 'teach') {
        if (state.line + 1 < plan.lines) return { ...state, line: state.line + 1 }
        return { ...state, phase: 'ask', question: 0, picked: null, turnId: nextTurn(state.students) }
      }
      if (state.phase === 'feedback' || state.phase === 'ask') {
        const students =
          state.phase === 'ask'
            ? state.students.map((s) => (s.id === state.turnId ? { ...s, asked: s.asked + 1 } : s))
            : state.students
        const question = state.question + 1
        if (question >= questionCount(students.length, plan.questions)) return { ...state, students, phase: 'recap' }
        return { ...state, students, phase: 'ask', question, picked: null, turnId: nextTurn(students) }
      }
      return state
    case 'answer': {
      const turn = state.students.find((s) => s.id === state.turnId)
      // Only the person being asked may answer, from their own device.
      if (state.phase !== 'ask' || !turn || turn.device !== action.device) return state
      const right = plan.answers[state.question] === action.letter
      return {
        ...state,
        phase: 'feedback',
        picked: action.letter,
        students: state.students.map((s) => (s.id === turn.id ? { ...s, asked: s.asked + 1, score: s.score + (right ? 1 : 0) } : s)),
      }
    }
    case 'again':
      return { ...freshClass, students: state.students.map((s) => ({ ...s, score: 0, asked: 0 })) }
  }
}
