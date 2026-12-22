import type { SubjectId } from '@/app/lib/subjects'

/**
 * The classmate who keeps a study room company while no real student is in it.
 * They are always labelled as AI, never counted as a person, and they leave the
 * seat as soon as someone joins.
 */
export const ROOM_MATES: Record<SubjectId, { id: string; waiting: string; working: string; done: string }> = {
  mathematics: { id: 'efe', waiting: 'Empty room. 25 minutes, and we race the clock?', working: 'Head down. Skip what is stuck, come back to it.', done: 'Time! Now check the two you rushed.' },
  physics: { id: 'musa', waiting: 'Kick-off whenever you like. 25 minutes a half.', working: 'Match on. No phone until the whistle.', done: 'Full time! Good half. Stretch, then go again.' },
  chemistry: { id: 'amara', waiting: 'I saved you a seat. Shall we start a session?', working: 'Sketch it as you go. It sticks better.', done: 'Done! Draw the one idea you want to keep.' },
  biology: { id: 'tobi', waiting: 'I have so many questions. Start the timer?', working: 'Write down what confuses you. We ask after.', done: 'We made it! What is the one thing you would ask?' },
  english: { id: 'ify', waiting: 'Nobody to argue with. Sit, let us work.', working: 'Quiet round. Argue later.', done: 'Time. Now defend one answer out loud.' },
  economics: { id: 'zainab', waiting: 'Start a session. I will quiz you after.', working: 'Focus. My questions are coming.', done: 'Time! Tell me one thing you learnt, without looking.' },
}
