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
  // Apprentice boards
  'tools-kit': [
    { id: 'tools-1', title: 'Before you buy new', body: 'Ask your instructor and the people ahead of you what you really need in your first year. Many trades have a short list, and the rest can wait.' },
    { id: 'tools-2', title: 'Swap safely', body: 'Check any tool in person before you hand over money. Meet in a public place, and test anything with a battery or a blade.' },
    { id: 'tools-3', title: 'Got something spare?', body: 'Post a tool or kit you no longer need, or ask for something you are missing. Say what it is, its condition and where you are.' },
  ],
  'block-release': [
    { id: 'block-1', title: 'Plan travel early', body: 'Once you have your block release dates, post your route here. Sharing a lift saves money and makes the week easier.' },
    { id: 'block-2', title: 'Ask about places to stay', body: 'Ask your training centre if it knows of local digs or a list of places to stay. Other apprentices on your block may already have sorted it.' },
    { id: 'block-3', title: 'Pack for the week', body: 'What do you always bring on block release that you wish you had known about earlier? Share your list.' },
  ],
  'on-the-job': [
    { id: 'job-site-1', title: 'Ask the question', body: 'Nobody knows everything in their first year. Asking before you cut, mix or connect is how people learn the trade properly.' },
    { id: 'job-site-2', title: 'Your safety comes first', body: 'You can stop work if something is unsafe. The Health and Safety Authority explains your rights and what your employer must do.', link: { label: 'hsa.ie', url: 'https://www.hsa.ie' } },
    { id: 'job-site-3', title: 'A tip that saved you time', body: 'Share one thing you learned on the job that you wish someone had told you on day one.' },
  ],
  'exams-certs': [
    { id: 'exam-1', title: 'Find out what is assessed', body: 'Ask your instructor what each assessment covers and how it is marked. Knowing the format is half the preparation.' },
    { id: 'exam-2', title: 'Keep your records', body: 'Keep your certificates, tickets and work records in one safe place, on paper and on your phone. You will need them again.' },
    { id: 'exam-3', title: 'Official information', body: 'The national apprenticeship site explains how each apprenticeship works, including training and assessment.', link: { label: 'apprenticeship.ie', url: 'https://www.apprenticeship.ie' } },
  ],
  'trade-mentors': [
    { id: 'mentor-1', title: 'Ask one clear question', body: 'The easiest way to get a good answer is a specific question. "How do you plan a first fix?" gets more than "Any advice?"' },
    { id: 'mentor-2', title: 'Qualified and happy to help?', body: 'If you are further on in your trade, say what you can offer. A short chat now and then makes a big difference to someone starting out.' },
    { id: 'mentor-3', title: 'Looking for a mentor', body: 'Tell us your trade, where you are in your training and what you want to learn.' },
  ],
  'housing-training': [
    { id: 'house-1', title: 'Start looking early', body: 'Ask your training centre if it keeps a list of local places to stay. Rooms near a centre go quickly around block release dates.' },
    { id: 'house-2', title: 'Know your rights as a renter', body: 'The Residential Tenancies Board explains deposits, rent rules and what a landlord can and cannot do.', link: { label: 'rtb.ie', url: 'https://www.rtb.ie' } },
    { id: 'house-3', title: 'Sharing for a few weeks?', body: 'Short stays work best when you agree dates, costs and house rules before you arrive. Post what you need here.' },
  ],
  // Worker boards
  'shift-swaps': [
    { id: 'shift-1', title: 'Check before you swap', body: 'Ask your manager before you agree a swap, and get it in writing, even a text. It protects you both if something goes wrong.' },
    { id: 'shift-2', title: 'Share the commute', body: 'Working the same hours as someone nearby? Post your route and times. Sharing a lift saves money and makes the journey easier.' },
    { id: 'shift-3', title: 'Need a swap?', body: 'Say the day, the hours and where you work. People in your industry see it here.' },
  ],
  'workplace-rights': [
    { id: 'rights-1', title: 'Where to start', body: 'The Workplace Relations Commission explains your rights at work and how to get help if something goes wrong. It is free to use.', link: { label: 'workplacerelations.ie', url: 'https://www.workplacerelations.ie' } },
    { id: 'rights-2', title: 'Plain answers', body: 'Citizens Information explains rights on pay, hours, leave and ending a job in plain language, with up to date detail.', link: { label: 'citizensinformation.ie', url: 'https://www.citizensinformation.ie' } },
    { id: 'rights-3', title: 'Keep a record', body: 'If something at work worries you, write down what happened, the date and who was there. A clear record helps if you need advice later.' },
  ],
  'next-move': [
    { id: 'move-n1', title: 'Start with what you are good at', body: 'List three things you do well at work that other people notice. They point to your next step more than a job title does.' },
    { id: 'move-n2', title: 'Talk to someone already there', body: 'If you are thinking of a change, ask someone in that line of work for twenty minutes. Ask what a normal week looks like.' },
    { id: 'move-n3', title: 'What did you move into?', body: 'Changed jobs or field? Tell us how you did it and what you would do differently.' },
  ],
  'industry-meetups': [
    { id: 'meet-1', title: 'Host a small one', body: 'You do not need a venue or a speaker. Six people, a coffee and one question is a good meet-up. Post a time and a place.' },
    { id: 'meet-2', title: 'Look for the local group', body: 'Many industries have a local group, a trade body or a professional association that runs events. Ask around at work.' },
    { id: 'meet-3', title: 'What would help you most?', body: 'A talk, a chat over lunch, a skills swap? Tell us what you want and others can organise it with you.' },
  ],
  'renting': [
    { id: 'rent-1', title: 'Know your rights as a renter', body: 'The Residential Tenancies Board explains deposits, rent rules and what a landlord can and cannot do. Read it before you sign.', link: { label: 'rtb.ie', url: 'https://www.rtb.ie' } },
    { id: 'rent-2', title: 'Before you sign', body: 'Read the whole lease. Ask what is included in the rent. Take dated photos of the place on the day you move in.' },
    { id: 'rent-3', title: 'Looking near work?', body: 'Post the area, your budget and your dates. Say if you want to share or live alone.' },
  ],
  'side-projects': [
    { id: 'side-1', title: 'Keep it small to begin', body: 'Pick a version you can finish in a month of evenings. A small thing finished teaches more than a big thing planned.' },
    { id: 'side-2', title: 'Free local help', body: 'Local Enterprise Offices give advice and training to people starting something of their own, in every part of the country.', link: { label: 'localenterprise.ie', url: 'https://www.localenterprise.ie' } },
    { id: 'side-3', title: 'What are you building?', body: 'Say what it is, what you need and how much time you have. Someone may want to build it with you.' },
  ],
  // Gap year boards
  'next-step': [
    { id: 'step-1', title: 'You do not need the answer yet', body: 'A gap year is time to try things. Pick one small thing to test this month, like a short course, a job or a conversation with someone in a line of work you are curious about.' },
    { id: 'step-2', title: 'Explore your options', body: 'Careers Portal explains jobs, courses and paths in plain language, and helps you see what fits you.', link: { label: 'careersportal.ie', url: 'https://www.careersportal.ie' } },
    { id: 'step-3', title: 'What are you thinking about?', body: 'Tell us the directions you are weighing up. Others who have been there can share what they learned.' },
  ],
  'work-travel': [
    { id: 'travel-1', title: 'Check the advice before you go', body: 'The Department of Foreign Affairs publishes travel advice for every country, and it is updated as things change.', link: { label: 'Travel advice', url: 'https://www.ireland.ie/en/dfa/overseas-travel/advice/' } },
    { id: 'travel-2', title: 'Plan the paperwork early', body: 'Visa and work rules differ by country and change often. Check the official government site of the country you are going to, not a forum post.' },
    { id: 'travel-3', title: 'Looking for a travel buddy?', body: 'Say where, roughly when and what you want to do. Meet in a public place first and tell someone you trust your plans.' },
  ],
  'short-jobs': [
    { id: 'short-1', title: 'Say it is short term', body: 'When you apply for seasonal or short term work, say how long you are available. Employers hiring for a season want to hear it.' },
    { id: 'short-2', title: 'Volunteer for a cause', body: 'Volunteer Ireland connects people with volunteering opportunities near them. It is a good way to try something new and meet people.', link: { label: 'volunteer.ie', url: 'https://www.volunteer.ie' } },
    { id: 'short-3', title: 'Found a good one?', body: 'Share short jobs and volunteering you have tried or heard of, and what you would tell the next person.' },
  ],
  'gap-housing': [
    { id: 'gaph-1', title: 'Know your rights as a renter', body: 'The Residential Tenancies Board explains deposits, rent rules and what a landlord can and cannot do. Read it before you sign.', link: { label: 'rtb.ie', url: 'https://www.rtb.ie' } },
    { id: 'gaph-2', title: 'Short stay?', body: 'Agree the dates, the cost and the house rules before you arrive, and put them in writing.' },
    { id: 'gaph-3', title: 'Looking for a room?', body: 'Post the area, your budget and your dates. Say if you want to share or live alone.' },
  ],
  'gap-meetups': [
    { id: 'gapm-1', title: 'Start with a walk', body: 'A coffee and a walk is an easy first meet-up. Post a time and a place and see who turns up.' },
    { id: 'gapm-2', title: 'Meet safely', body: 'Meet in a public place the first time and let someone you trust know where you are going.' },
    { id: 'gapm-3', title: 'What would you like to do?', body: 'A hike, a game night, a language swap? Tell us what you are into and others can join.' },
  ],
  'courses-consider': [
    { id: 'cons-1', title: 'See what is out there', body: 'The CAO site lists undergraduate courses and how to apply. Browsing is free and you do not have to decide anything.', link: { label: 'cao.ie', url: 'https://www.cao.ie' } },
    { id: 'cons-2', title: 'An apprenticeship is a course too', body: 'You learn on the job and in training, and you are paid while you do it. The national site shows the options.', link: { label: 'apprenticeship.ie', url: 'https://www.apprenticeship.ie' } },
    { id: 'cons-3', title: 'Been to an open day?', body: 'Tell us what you saw and what you thought. It helps others decide where to go.' },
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
