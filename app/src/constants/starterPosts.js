// Starter posts written by UBP. They show on a board while it has few real posts,
// each with the From UBP stamp, and they go as members post. They are not stored in
// the database, they are not from any person, and nobody can reply to them.
//
// Rules for this file: plain short sentences, no em-dashes, nothing that goes out of date
// (no prices, rates or dates), and a link only to an official site that was opened and
// checked. Information only, never advice.
//
// Keys: 'goal:<Goal space title>' for Course Connect goal spaces, or a community board key.
// Each post: { id, title, body, link?: { label, url } }.

export const STARTER_POSTS = {
  'goal:Getting fit': [
    { id: 'fit-1', title: 'Start smaller than you think', body: 'Ten minutes a day beats an hour once a week. Pick one thing you can do on your worst day, like a short walk or a few stretches, and do that first.' },
    { id: 'fit-2', title: 'Free ways to move', body: 'parkrun is a free, timed 5k run or walk, every Saturday, in towns across Ireland. Every pace is welcome, and you can walk the whole way.', link: { label: 'Find a parkrun', url: 'https://www.parkrun.ie' } },
    { id: 'fit-3', title: 'Tell us your plan', body: 'What is one thing you are doing for your fitness this week? Say it here. Someone else may join you.' },
  ],
  'goal:Money': [
    { id: 'money-1', title: 'Know where you stand', body: 'Write down what comes in and what goes out for one month. You do not need an app. A page is enough. Then you can see what to change.' },
    { id: 'money-2', title: 'Free and confidential help', body: 'MABS, the Money Advice and Budgeting Service, gives free and confidential help with money worries, debt and budgeting. Call 0818 07 2000.', link: { label: 'mabs.ie', url: 'https://www.mabs.ie' } },
    { id: 'money-3', title: 'Check your tax credits', body: 'If you work, you can see your tax credits in myAccount on the Revenue website. A missing credit can mean you pay more tax than you need to.', link: { label: 'revenue.ie', url: 'https://www.revenue.ie' } },
  ],
  'goal:First job': [
    { id: 'job-1', title: 'Your CV on one page', body: 'Keep it to one or two pages. Say what you did and what changed because of it, not only the job title. Ask someone to read it before you send it.' },
    { id: 'job-2', title: 'Where to look', body: 'Careers Portal explains different paths, jobs and courses in plain language. A good place to start if you are not sure what you want.', link: { label: 'careersportal.ie', url: 'https://www.careersportal.ie' } },
    { id: 'job-3', title: 'The hardest interview question', body: 'What was the hardest question you were asked in an interview? Share it, and how you answered. It helps the next person.' },
  ],
  'goal:Moving out': [
    { id: 'move-1', title: 'Know your rights as a renter', body: 'The Residential Tenancies Board explains deposits, rent rules and what a landlord can and cannot do. Read it before you sign.', link: { label: 'rtb.ie', url: 'https://www.rtb.ie' } },
    { id: 'move-2', title: 'Before you sign', body: 'Read the whole lease. Ask what is included in the rent. Take dated photos of the place on the day you move in.' },
    { id: 'move-3', title: 'Bills and settling in', body: 'Agree early who is on which bill, and how you will split costs. It is easier to sort in the first month than the fifth.' },
  ],
  'goal:Starting something': [
    { id: 'start-1', title: 'Start with one person', body: 'Before you build anything, talk to one person who might use it. What they say is worth more than a plan on paper.' },
    { id: 'start-2', title: 'Free local help', body: 'Local Enterprise Offices give advice and training to people starting out, in every part of the country.', link: { label: 'localenterprise.ie', url: 'https://www.localenterprise.ie' } },
    { id: 'start-3', title: 'What are you starting?', body: 'Tell us what you are working on, and what you need. A partner, feedback, or just someone to ask.' },
  ],
  'goal:Mind and wellbeing': [
    { id: 'mind-1', title: 'Small things that help', body: 'Sleep, daylight, moving a little and talking to someone you trust all help. None of it fixes everything, and that is okay.' },
    { id: 'mind-2', title: 'Someone to talk to', body: 'Samaritans are there any time, day or night, on 116 123. Pieta supports people who are struggling or thinking about suicide on 1800 247 247. Both are free.', link: { label: 'pieta.ie', url: 'https://www.pieta.ie' } },
    { id: 'mind-3', title: 'Check in on someone', body: 'If someone has gone quiet, send a short message. You do not need the right words. "Thinking of you" is enough.' },
  ],
  'goal:Wins': [
    { id: 'wins-1', title: 'Big or small, it counts', body: 'Passed a test, kept up a shift, got out of bed on a hard day? Share it here.' },
    { id: 'wins-2', title: 'Why share a win', body: 'Seeing someone else get there makes the next step feel possible. Your win might be what someone needed today.' },
    { id: 'wins-3', title: 'What went well this week?', body: 'One thing is enough. Tell us.' },
  ],
}

// Which starter list a board shows, or null. route is the BoardDetail route params.
export function starterKeyFor(board, params) {
  if (!board) return null
  if (board.key === 'course-boards' && params?.presetFilter?.course) return `goal:${params.presetFilter.course}`
  if (board.community) return board.key
  return null
}

export function startersFor(board, params) {
  const key = starterKeyFor(board, params)
  return (key && STARTER_POSTS[key]) || []
}
