// Starter content for coaches, labelled "From UBP". A coach adds any of these
// to their own library in one tap and can then edit it. Plain, safe, general
// advice only. Nothing here is medical or financial advice.

export const STARTER_EXERCISES = [
  { key: 'walk', category: 'Move', title: 'Walk for 20 minutes', minutes: 20, how_to: 'Go at a pace where you can talk but not sing. Leave the headphones out for the first five minutes and notice what is around you.' },
  { key: 'stretch', category: 'Move', title: 'Five minute stretch', minutes: 5, how_to: 'Neck, shoulders, back, hips and calves, about 30 seconds each. Breathe out as you stretch. Stop if anything hurts.' },
  { key: 'circuit', category: 'Move', title: 'Bodyweight circuit', minutes: 15, how_to: 'Squats, push-ups (on your knees is fine), plank and lunges. 40 seconds each, 20 seconds rest, two rounds. Go at your own level.' },
  { key: 'breathe', category: 'Mind', title: 'Box breathing', minutes: 3, how_to: 'Breathe in for four, hold for four, out for four, hold for four. Repeat for three minutes. Good before a tough conversation.' },
  { key: 'good3', category: 'Mind', title: 'Three good things', minutes: 5, how_to: 'Write down three things that went well today and why. Small things count.' },
  { key: 'wind', category: 'Mind', title: 'Wind-down routine', minutes: 10, how_to: 'Screens off 30 minutes before bed. Set out tomorrow\'s clothes, drink some water and read a few pages.' },
  { key: 'plan', category: 'Habits', title: 'Plan tomorrow tonight', minutes: 5, how_to: 'Write the three things that matter tomorrow. Put the hardest one first.' },
  { key: 'review', category: 'Habits', title: 'Weekly review', minutes: 15, how_to: 'What worked, what did not, and one thing to change next week. Write one line for each.' },
  { key: 'linkedin', category: 'Career', title: 'Update your LinkedIn headline', minutes: 15, how_to: 'Say what you do and who you help in one line. Add one skill you want to be found for.' },
  { key: 'network', category: 'Career', title: 'Send two networking messages', minutes: 20, how_to: 'Pick two people whose work you like. Be short and specific. Ask one question, not for a job.' },
  { key: 'tell', category: 'Career', title: 'Practise "Tell me about yourself"', minutes: 10, how_to: 'Present, past, future in under a minute. Say it out loud twice, then record it once.' },
  { key: 'spend', category: 'Money', title: 'Track this week\'s spending', minutes: 10, how_to: 'List what you spent in the last seven days. Group it into needs, wants and savings. No judgement, just look.' },
  { key: 'goal', category: 'Money', title: 'Set one savings goal', minutes: 10, how_to: 'Pick a number and a date. Work out how much that is a week. Add it as a goal in Budgeting.' },
]

export const STARTER_CHECKINS = [
  'How did this week go, in one sentence?',
  'What is one thing you are proud of this week?',
  'What got in the way?',
  'How is your energy, from 1 to 5, and why?',
  'What do you need from me before we next speak?',
  'What is the one thing you will do before our next session?',
]

export const STARTER_PACKAGES = [
  { key: 'intro', title: 'Intro chat', blurb: 'A short first call to see if we are a good fit.', sessions: 1, session_minutes: 20, price_eur: 0, includes: ['One 20 minute call', 'A plan for what to work on'] },
  { key: 'single', title: 'Single session', blurb: 'One focused session on one thing.', sessions: 1, session_minutes: 45, price_eur: 40, includes: ['One 45 minute session', 'Notes sent after'] },
  { key: 'starter3', title: 'Starter 3', blurb: 'Three sessions to get you moving.', sessions: 3, session_minutes: 45, price_eur: 105, valid_days: 60, includes: ['Three 45 minute sessions', 'A starter programme', 'Weekly check-ins'] },
  { key: 'monthly', title: 'Month with me', blurb: 'A month of steady support.', sessions: 4, session_minutes: 45, price_eur: 150, valid_days: 45, includes: ['Four 45 minute sessions', 'A full programme', 'Weekly check-ins', 'Replies between sessions'] },
]

export const PACKAGE_PERK_IDEAS = [
  'Free rebook if you miss a week through illness',
  'A written summary after every session',
  'Reply to your questions within two working days',
  'A bonus session when you finish your programme',
]
