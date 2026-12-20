// Placement hub content: teams, learning paths, skills, badges, templates, AI shelf.
// Plain, short sentences. Teams are always in this order: Outreach, Marketing, Finance, Tech, Legal.
// The idea behind every path is See it, Do it, Teach it. Nobody is just handed work.

export const TEAMS = [
  { key: 'outreach', label: 'Outreach', color: '#2F7DD1' },
  { key: 'marketing', label: 'Marketing', color: '#C45A9B' },
  { key: 'finance', label: 'Finance', color: '#2E9E83' },
  { key: 'tech', label: 'Tech', color: '#7A5FD0' },
  { key: 'legal', label: 'Legal', color: '#D2833A' },
]
export const teamOf = key => TEAMS.find(t => t.key === key) || { key: 'across', label: 'Across teams', color: '#6B7A90' }

export const LEVELS = ['New', 'Learning', 'Doing', 'Confident', 'Teaching']

export const LABELS = {
  free_roam: { label: 'Free roam', note: 'Already signed off. Pick it up any time.' },
  time_sensitive: { label: 'Time sensitive', note: 'Has a date. Set by Desmond or a team leader.' },
  high_risk: { label: 'High risk', note: 'A longer project. Plan it in steps.' },
}

export const STATUSES = [
  { key: 'todo', label: 'To do' },
  { key: 'doing', label: 'Doing' },
  { key: 'blocked', label: 'Blocked' },
  { key: 'done', label: 'Done' },
]

export const MOODS = ['Tough', 'Okay', 'Good', 'Great']

// The weekly rhythm shown on the hub home.
export const WEEK_RHYTHM = [
  { day: 'Mon', title: 'Plan', body: 'Pick your sprint goal. Sign off tasks with your team leader before 9am.' },
  { day: 'Tue', title: 'Build', body: 'Deep work on your comfort project.' },
  { day: 'Wed', title: 'Stretch', body: 'Work on the project that grows a new skill.' },
  { day: 'Thu', title: 'Teach', body: 'Teach your buddy one thing for ten minutes.' },
  { day: 'Fri', title: 'Show', body: 'Demo what shipped. Friday check-in. Add to your evidence bank.' },
]

// Core path for everyone, then four modules for each team.
// Each module: why it matters, three things to learn, something to try, something to teach back.
export const CORE_PATH = [
  { id: 'core-1', title: 'How UBP works', mins: 20, skill: 'Communication',
    why: 'You cannot help build something you cannot explain in one minute.',
    learn: ['Course Connect is nationwide and the default place a post goes. Campus Connect is your own community. Friends only is mutual follows.', 'The four pillars are Foundation, Elevation, Lifestyle and Campus Connect. Each has its own job.', 'Five teams make it work: Outreach, Marketing, Finance, Tech and Legal.'],
    tryIt: 'Open the app as a new member and write down the first three things that confuse you.',
    teach: 'Explain UBP to your buddy in one minute, without using the word "platform".' },
  { id: 'core-2', title: 'Work in sprints', mins: 25, skill: 'Planning',
    why: 'Small weeks beat big plans. You always know what done looks like.',
    learn: ['A sprint is one week with one goal. Pick fewer tasks than you think you can finish.', 'Size every task in hours. If it is over six hours, split it.', 'End the week with a review: what shipped, what blocked you, what next.'],
    tryIt: 'Plan your first sprint with three tasks, each with an hour estimate.',
    teach: 'Show your buddy how you sized your tasks and where you were unsure.' },
  { id: 'core-3', title: 'Write it down', mins: 25, skill: 'Writing',
    why: 'Work you cannot hand over is work that gets lost.',
    learn: ['Every piece of work gets a dated, named UBP doc: what we know, what we think, what we do next.', 'A handover note says what is done, what is left, where things are and what to watch out for.', 'Plain words win. Short sentences. No em-dashes.'],
    tryIt: 'Write a one page UBP doc on anything you learned this week.',
    teach: 'Swap docs with your buddy. Each of you says one thing to cut.' },
  { id: 'core-4', title: 'Use AI to learn, not to skip', mins: 30, skill: 'AI use',
    why: 'AI is a great tutor and a poor shortcut. We want you to get better, not just faster.',
    learn: ['Try it yourself first for ten minutes. Then ask AI to check, challenge or explain.', 'Never paste personal data, bank details or private notes. Check every fact against a real source.', 'Say when AI helped. You are responsible for what you hand in.'],
    tryIt: 'Pick a task, do a rough version yourself, then ask AI to find three weak spots. Note what it got wrong.',
    teach: 'Show your buddy one prompt that worked and one that failed, and why.' },
  { id: 'core-5', title: 'Numbers for your principles', mins: 25, skill: 'Data reading',
    why: 'A principle you cannot measure is only a wish. Quants teams turn values into numbers.',
    learn: ['Write the principle in one line, for example "I ask for help early".', 'Pick one number that shows it, for example "minutes stuck before I asked".', 'Track it weekly. A trend line tells you more than a single day.'],
    tryIt: 'Set up two principles with a number and a weekly target on the Toolkit page.',
    teach: 'Show your buddy your numbers and what you will change.' },
  { id: 'core-6', title: 'Give and get feedback', mins: 20, skill: 'Teamwork',
    why: 'Good feedback is the fastest way anyone improves.',
    learn: ['Say what worked, what to change and why. Be specific and kind.', 'When you get feedback, say thanks first and ask one question.', 'Feedback is about the work, not the person.'],
    tryIt: 'Give your buddy feedback on one thing, using what worked, what to change and why.',
    teach: 'Ask your buddy how your feedback landed and what to do differently.' },
  { id: 'core-7', title: 'Teach it back', mins: 20, skill: 'Communication',
    why: 'If you can teach it, you know it. Teaching is the top level of every skill here.',
    learn: ['Pick one idea. Explain it in three steps with one example.', 'Ask your buddy to repeat it back in their own words.', 'Fix the gaps together. Log the session so it counts.'],
    tryIt: 'Teach your buddy a ten minute lesson on something you learned this week.',
    teach: 'Ask your buddy to teach you something back. Swap roles.' },
]

export const TEAM_PATHS = {
  outreach: [
    { id: 'out-1', title: 'Find the right people', mins: 25, skill: 'Research',
      why: 'One message to the right person beats fifty to the wrong ones.',
      learn: ['Start with who decides. For a partner it is the owner. For a college it may be the student union or access office.', 'Check the website, socials and one recent post before you write.', 'Keep one shared sheet with name, role, source and date checked. Facts only.'],
      tryIt: 'Find five possible partners in one county and fill in the sheet.', teach: 'Show your buddy how you found the decision maker for one of them.' },
    { id: 'out-2', title: 'The first message', mins: 25, skill: 'Outreach writing',
      why: 'People read the first two lines. Make them count.',
      learn: ['Open with something specific about them, not about us.', 'One clear ask. A short call, not "let us collaborate".', 'Say what they get in one sentence. Offer an easy no.'],
      tryIt: 'Write a six line message to a partner. Cut it to four.', teach: 'Read it aloud to your buddy. Ask where they lost interest.' },
    { id: 'out-3', title: 'Run a good call', mins: 30, skill: 'Calls',
      why: 'A call is a listening job. The best ones are mostly questions.',
      learn: ['Prepare three questions and one thing you want to leave with.', 'Take notes live. Record only with consent, and say so first.', 'Send a thank you and the next step the same day.'],
      tryIt: 'Run a practice call with your buddy playing a cafe owner.', teach: 'Swap roles and give feedback using what worked, what to change, why.' },
    { id: 'out-4', title: 'Keep the relationship', mins: 25, skill: 'Relationships',
      why: 'Partners stay when they feel looked after, not chased.',
      learn: ['Follow up on a rhythm: day 2, day 7, then monthly.', 'Share one useful number back, for example how many members opened their offer.', 'Log every contact. Your future self and your team will thank you.'],
      tryIt: 'Plan a three month follow up rhythm for one partner.', teach: 'Explain your rhythm and why the gaps are what they are.' },
  ],
  marketing: [
    { id: 'mkt-1', title: 'Know who it is for', mins: 25, skill: 'Brand voice',
      why: 'Content for everyone lands with no one.',
      learn: ['Write the audience in one sentence: who, where, what they are trying to do.', 'We speak to students, apprentices and workers across Ireland. Never assume college.', 'Name one problem each post helps with.'],
      tryIt: 'Write three audience sentences, one each for a student, an apprentice and a worker.', teach: 'Read them to your buddy. Ask which felt most real.' },
    { id: 'mkt-2', title: 'Write in the UBP voice', mins: 25, skill: 'Copywriting',
      why: 'A steady voice builds trust fast.',
      learn: ['Plain, short sentences. No em-dashes. Never bunched up.', 'Start with the useful bit. Cut the warm up.', 'Gold is only for money. Seeded content says "From UBP".'],
      tryIt: 'Rewrite a long paragraph from the app into five short lines.', teach: 'Show your buddy the before and after. Say what you cut and why.' },
    { id: 'mkt-3', title: 'Plan a week of content', mins: 30, skill: 'Social content',
      why: 'A simple plan keeps you posting when you are busy.',
      learn: ['One idea, many formats: a Take, a clip, a post, a story.', 'Plan a week at a time. Leave one slot free for what is happening now.', 'Make the first second count on video.'],
      tryIt: 'Plan seven posts from one idea and draft two of them.', teach: 'Explain how you turned one idea into several formats.' },
    { id: 'mkt-4', title: 'Measure what happened', mins: 25, skill: 'Analytics',
      why: 'You only get better when you check the result.',
      learn: ['Pick one number per post: reach, saves, shares or clicks.', 'Compare like with like. Same format, similar timing.', 'Write one lesson a week and change one thing.'],
      tryIt: 'Pull last week of numbers and write the one lesson.', teach: 'Show your buddy the lesson and the change you will make.' },
  ],
  finance: [
    { id: 'fin-1', title: 'Read a simple budget', mins: 25, skill: 'Budgeting',
      why: 'Every decision is easier when you can see the money.',
      learn: ['Money in, money out, what is left.', 'Split fixed costs from ones you can change.', 'Round sensibly and always label the euro amount.'],
      tryIt: 'Build a one month budget for a student on a part time wage.', teach: 'Walk your buddy through it and ask what you missed.' },
    { id: 'fin-2', title: 'Sign ups and what they cost', mins: 30, skill: 'Pricing',
      why: 'Growth only helps if each new member makes sense.',
      learn: ['Pro is 6.99 a month or 49.99 a year, and the trial is free.', 'Cost per sign up is spend divided by new members. Keep it simple.', 'Compare monthly and yearly plans by the cost per month.'],
      tryIt: 'Work out the yearly plan as a monthly figure and the saving against monthly.', teach: 'Explain the saving to your buddy as if they were a student.' },
    { id: 'fin-3', title: 'Keep clean records', mins: 25, skill: 'Records',
      why: 'Clean records save hours at the end of the year.',
      learn: ['Name files the same way every time: date, who, what.', 'Never put bank details or PPS numbers in shared docs.', 'Keep receipts and note why each spend happened.'],
      tryIt: 'Set up a simple expense log with five example rows.', teach: 'Show your buddy how you named things and why.' },
    { id: 'fin-4', title: 'Forecast with three scenarios', mins: 30, skill: 'Forecasting',
      why: 'The future is a range, not a number.',
      learn: ['Low, middle and high. Change one assumption at a time.', 'Write the assumption beside each number.', 'Revisit monthly and note what turned out different.'],
      tryIt: 'Forecast trial to paid sign ups for three months in three scenarios.', teach: 'Explain which assumption matters most, and why you think so.' },
  ],
  tech: [
    { id: 'tech-1', title: 'How the app fits together', mins: 30, skill: 'Product thinking',
      why: 'Knowing the parts makes every fix faster.',
      learn: ['The app is the screens. The database stores members, posts and bookings. Functions do the safe server jobs.', 'Small changes ship straight to phones. New phone abilities need a new store build.', 'Production is shared with real members. Look, do not touch.'],
      tryIt: 'Draw the path a post takes from the composer to the feed.', teach: 'Explain your drawing to your buddy. Ask what is unclear.' },
    { id: 'tech-2', title: 'Read data safely', mins: 30, skill: 'Data and SQL',
      why: 'Good questions about data turn into good decisions.',
      learn: ['Select reads data. Never run changes on production.', 'Group and count to answer how many, how often, when.', 'Never copy personal data into notes or chats.'],
      tryIt: 'Write three safe questions about member sign ups and sketch the query for each.', teach: 'Show your buddy a query and say what each line does.' },
    { id: 'tech-3', title: 'Test like a new member', mins: 25, skill: 'Testing',
      why: 'Fresh eyes find what the team no longer sees.',
      learn: ['Write what you did, what you expected and what happened.', 'One bug per note. Add a screenshot and the phone you used.', 'Group bugs into themes. Fix the top three first.'],
      tryIt: 'Test the booking flow and write up three findings.', teach: 'Read a bug report to your buddy. Could they reproduce it?' },
    { id: 'tech-4', title: 'Make it accessible', mins: 30, skill: 'Accessibility',
      why: 'If it does not work for everyone, it does not work.',
      learn: ['Check text size, contrast and screen reader labels.', 'Offer options like large text, captions and extra time. Never label who uses them.', 'Test in light and dark.'],
      tryIt: 'Check one screen in large text and dark mode and list what breaks.', teach: 'Show your buddy what you found and your fix.' },
  ],
  legal: [
    { id: 'leg-1', title: 'Say it in plain words', mins: 25, skill: 'Plain language',
      why: 'Terms nobody understands protect nobody.',
      learn: ['Short sentences, one idea each.', 'Use "you" and "we". Say what happens and when.', 'Test it on someone outside the team.'],
      tryIt: 'Rewrite one paragraph of the Terms in plain words.', teach: 'Read it to your buddy. Did they get it first time?' },
    { id: 'leg-2', title: 'Personal data basics', mins: 30, skill: 'Data protection',
      why: 'Members trust us with their details. We look after them.',
      learn: ['Collect only what you need, keep it accurate and keep it only as long as needed.', 'Keep it secure and tell people what you do with it.', 'People can ask to see, fix or delete their data. We log every request.'],
      tryIt: 'List what data one feature collects and why each item is needed.', teach: 'Explain one principle to your buddy with a real example.' },
    { id: 'leg-3', title: 'Content and permissions', mins: 25, skill: 'Compliance checks',
      why: 'A missing permission can cost far more than a quick check.',
      learn: ['Images, music and quotes need permission or a clear licence.', 'Write down where permission came from.', 'Competitions need clear rules, dates and who can enter.'],
      tryIt: 'Audit five images on the website and record where each came from.', teach: 'Show your buddy your list and flag the weakest one.' },
    { id: 'leg-4', title: 'Safeguarding basics', mins: 30, skill: 'Safeguarding',
      why: 'Care for members comes first. Everyone should know what to do.',
      learn: ['Know who to tell and how fast. Do not investigate yourself.', 'Keep notes short, factual and private.', 'If you are unsure, ask. It is always the right call.'],
      tryIt: 'Read our safeguarding checklist and write the three steps in your own words.', teach: 'Tell your buddy the three steps without looking.' },
  ],
}

// Skills each person rates themselves on, 0 to 4. The top level is Teaching.
export const CORE_SKILLS = ['Communication', 'Planning', 'Writing', 'Teamwork', 'AI use', 'Data reading']
export const TEAM_SKILLS = {
  outreach: ['Research', 'Outreach writing', 'Calls', 'Relationships', 'Negotiation', 'Event planning'],
  marketing: ['Copywriting', 'Social content', 'Design basics', 'Video', 'Analytics', 'Brand voice'],
  finance: ['Budgeting', 'Forecasting', 'Spreadsheets', 'Reporting', 'Pricing', 'Records'],
  tech: ['Data and SQL', 'Testing', 'Web basics', 'Accessibility', 'Automation', 'Product thinking'],
  legal: ['Plain language', 'Data protection', 'Contract basics', 'Compliance checks', 'Safeguarding', 'Research'],
}

// Pod swaps: spend a half day with another team. This is how you grow across teams.
export const TEAM_SWAPS = [
  { from: 'outreach', ask: 'Marketing', what: 'Watch how a Take goes from idea to post. Write one for a partner you know.' },
  { from: 'marketing', ask: 'Finance', what: 'Learn what a sign up costs. Plan a post with that number in mind.' },
  { from: 'finance', ask: 'Tech', what: 'See where the numbers come from. Ask for one chart and read it together.' },
  { from: 'tech', ask: 'Legal', what: 'Look at how a feature is checked for data and permissions before it ships.' },
  { from: 'legal', ask: 'Outreach', what: 'Sit in on a partner call. Spot where plain terms would help.' },
]

export const BADGES = [
  { key: 'on', label: 'First morning', body: 'Tap the green button for the first time.' },
  { key: 'streak5', label: 'Five in a row', body: 'Be online five working days in a row.' },
  { key: 'plan', label: 'Planner', body: 'Plan a sprint with at least three sized tasks.' },
  { key: 'evidence', label: 'On record', body: 'Add your first evidence entry.' },
  { key: 'two', label: 'Two projects', body: 'Have a comfort and a stretch project running.' },
  { key: 'shipped', label: 'Shipped', body: 'Finish your first project.' },
  { key: 'learner', label: 'Learner', body: 'Finish five learning modules.' },
  { key: 'teacher', label: 'Teacher', body: 'Log your first teach-back.' },
  { key: 'mentor', label: 'Teaching level', body: 'Rate a skill at Teaching after teaching it.' },
  { key: 'swap', label: 'Crossed teams', body: 'Complete a team swap.' },
  { key: 'friday', label: 'Friday regular', body: 'Complete four Friday check-ins.' },
  { key: 'numbers', label: 'By the numbers', body: 'Track a principle for four weeks.' },
]

export const PRINCIPLE_STARTERS = [
  { text: 'I ask for help early', metric: 'Minutes stuck before I asked', target: 30, unit: 'min', lowerIsBetter: true },
  { text: 'I teach what I learn', metric: 'Teach-backs a week', target: 1, unit: 'a week' },
  { text: 'I finish what I start', metric: 'Tasks finished a week', target: 4, unit: 'tasks' },
  { text: 'I write it down', metric: 'Evidence entries a week', target: 2, unit: 'entries' },
  { text: 'I look after my energy', metric: 'Days I logged off on time', target: 5, unit: 'days' },
]

// Templates that copy to the clipboard.
export const TEMPLATES = [
  { key: 'ubp-doc', title: 'UBP doc', note: 'Your dated, named proof of work.', text:
`UBP DOC
Title:
Date:
By:
Team:

1. What we know
(Facts only, with sources.)

2. What we think
(Your analysis. What stands out and why.)

3. Creative spin
(One idea nobody asked for.)

4. What we do next
(Three steps, with owners and dates.)

5. What I learned
(One thing you will do differently.)` },
  { key: 'handover', title: 'Handover note', note: 'When a task moves to your partner.', text:
`HANDOVER NOTE
Task:
From:      To:      Date:

Done so far:
Left to do:
Where things are (links, files):
Watch out for:
First step for you:
Ask me about:` },
  { key: 'sprint-plan', title: 'Sprint plan', note: 'Monday, before 9am.', text:
`SPRINT PLAN
Week of:
Goal (one line):

Task | Hours | Signed off by
1.
2.
3.

Risks:
Help I need:` },
  { key: 'sprint-review', title: 'Sprint review', note: 'Friday.', text:
`SPRINT REVIEW
Week of:
Shipped:
Not finished, and why:
What went well:
What to change:
Number I am proud of:
Next week's goal:` },
  { key: 'decision', title: 'Decision log', note: 'Why we chose what we chose.', text:
`DECISION
Date:
Decision:
Options we looked at:
Why this one:
Who agreed:
Review on:` },
  { key: 'meeting', title: 'Meeting notes', note: 'Short and shareable.', text:
`MEETING NOTES
Date:      With:
Purpose:
Key points:
Decisions:
Actions (who, what, by when):` },
  { key: 'teach', title: 'Teach-back plan', note: 'Ten minutes, three steps.', text:
`TEACH-BACK PLAN
Topic:
One idea in a sentence:
Step 1:
Step 2:
Step 3:
One example:
Question to check they got it:` },
  { key: 'evidence', title: 'Evidence entry', note: 'For your bank and your CV.', text:
`EVIDENCE
What I did:
Who it helped:
Skills I used:
Hours:
A number that shows it:
What I would do next time:` },
]

export const AI_SHELF = {
  rules: [
    'Try it yourself first for ten minutes.',
    'Never paste personal data, bank details or private notes.',
    'Check every fact against a real source.',
    'Say when AI helped. You answer for what you hand in.',
    'Ask it to explain, test and challenge you, not just to write.',
  ],
  tools: [
    { name: 'Chat assistants', good: 'Explaining ideas, drafting, brainstorming, practising a call.', careful: 'They can sound sure and be wrong. Check facts.', example: 'Ask it to play a cafe owner and practise your pitch.' },
    { name: 'Research tools', good: 'Finding sources and summarising long pages.', careful: 'Open the source. Do not trust the summary alone.', example: 'Find three recent Irish grants and open each official page.' },
    { name: 'Writing helpers', good: 'Tightening, spotting weak lines, plain language checks.', careful: 'Keep your own voice. Our voice is plain and short.', example: 'Paste your draft Take and ask where it is longest.' },
    { name: 'Image and video tools', good: 'Rough ideas and mood boards.', careful: 'Check rights and never show a real person without consent.', example: 'Mock up three poster looks, then design the real one.' },
    { name: 'Code and data helpers', good: 'Explaining queries, finding bugs, writing tests.', careful: 'Never run changes on production. Read every line first.', example: 'Ask it to explain a query line by line.' },
    { name: 'Transcribe and caption', good: 'Notes from calls, captions, accessibility.', careful: 'Record only with consent. Keep private notes private.', example: 'Turn a practice call into notes and an action list.' },
  ],
}

export const BUDDY_RITUALS = [
  { title: 'Daily hello', body: 'A two line message each morning: what I am on and what I need.' },
  { title: 'Thursday teach-back', body: 'Ten minutes. One teaches, one repeats it back. Swap next week.' },
  { title: 'Two stars and a wish', body: 'On Friday say two things your buddy did well and one thing to try.' },
  { title: 'Swap a day', body: 'Once a month, shadow your buddy on their project for a half day.' },
]

export const COMMS = {
  note: 'Pick one place for each job so nothing gets lost.',
  rows: [
    { job: 'Quick questions', where: 'Team chat', rule: 'Reply within a working day. Say if you are blocked.' },
    { job: 'Stand up and Friday demo', where: 'Video call', rule: 'Camera optional. Captions on. Notes shared after.' },
    { job: 'Work and docs', where: 'Shared drive', rule: 'Dated, named files. One folder per project.' },
    { job: 'Urgent', where: 'Phone call or message to your team leader', rule: 'Only for time sensitive tasks.' },
  ],
}

// Industry research lockers. Each industry gets one locker with the same six shelves,
// so research is easy to compare and easy to reuse in Foundation. Facts only, with the date
// each source was checked. Students claim an industry and fill the shelves one by one.
export const LOCKER_SHELVES = [
  { key: 'overview', label: 'What it is like', ask: 'In five lines, what is it like to work here day to day? Who does it suit?' },
  { key: 'routes', label: 'Ways in', ask: 'Courses, apprenticeships and other routes into this industry in Ireland. Name the official page for each.' },
  { key: 'roles', label: 'Roles', ask: 'Five common roles. For each, what the person does and what to study or train in.' },
  { key: 'skills', label: 'Skills employers ask for', ask: 'The skills that come up in real job ads. Count how many ads you read.' },
  { key: 'where', label: 'Where to look', ask: 'Job boards, employers, bodies and groups to follow. Only sites you have opened.' },
  { key: 'sources', label: 'Sources checked', ask: 'List each source and the date you checked it. Nothing goes in without a source.' },
]
