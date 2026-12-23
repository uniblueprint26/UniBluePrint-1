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
  // Course Connect Q and A. Questions to get people started. Nobody can reply to these.
  'course-qa': [
    { id: 'qa-1', title: 'Ask the thing you are wondering about', body: 'Work, money, moving, learning, anything. If you are stuck on it, someone else probably is too. Short and specific gets the best answers.' },
    { id: 'qa-2', title: 'Try asking like this', body: 'What would you tell someone starting their first month at work? How do you keep on top of bills when money is tight? Where do you learn a new skill for free?' },
    { id: 'qa-3', title: 'Know something? Answer one', body: 'You do not need to be an expert. If you have been through it, say what worked for you. Mark an answer helpful when it helps.' },
  ],
  // Existing Campus Connect boards (student campuses). Events, Ride shares, Lost and found
  // and Accommodation have their own empty views and are not listed here.
  'study-groups': [
    { id: 'study-1', title: 'Start small', body: 'Two or three people is a good group. Pick one topic, one time a week, and one place. Add people once it works.' },
    { id: 'study-2', title: 'Make the hour count', body: 'Before you meet, each person brings one question they are stuck on. Take turns explaining the answer. Teaching it is how it sticks.' },
    { id: 'study-3', title: 'Looking for a group?', body: 'Post your subject, your year and when you are free. Say if you prefer in person or online.' },
  ],
  conversations: [
    { id: 'conv-1', title: 'Say hello', body: 'New here? Tell us one thing you are looking forward to this term. Short is fine.' },
    { id: 'conv-2', title: 'Keep it kind', body: 'Disagree with the idea, not the person. If something is not okay, use Report and the team will look at it.' },
    { id: 'conv-3', title: 'Ask the room', body: 'Where is the best place to study on your campus? Where do you go when you need quiet? Share a tip.' },
  ],
  clubs: [
    { id: 'clubs-1', title: 'Try one new thing', body: 'Go to one club or society event this month that you have never tried. Most are glad to see a new face, and you do not need experience.' },
    { id: 'clubs-2', title: 'Not seeing your club?', body: 'Use Request a society to ask for one to be added. Tell us the name and what it does.' },
    { id: 'clubs-3', title: 'Running a club?', body: 'Say when you meet, where, and who can join. A clear first line gets more people through the door.' },
  ],
  projects: [
    { id: 'proj-1', title: 'Say what you need', body: 'The best project posts say what you are building, what skills you are missing, and how much time a teammate would need to give.' },
    { id: 'proj-2', title: 'Agree early', body: 'Before you start, agree who does what, how often you check in, and what happens if someone has to step back. A short chat saves a lot of trouble.' },
    { id: 'proj-3', title: 'Share what you are working on', body: 'Got an idea or a half-built project? Post it. Someone might have the missing piece.' },
  ],
  problems: [
    { id: 'prob-1', title: 'Ask a clear question', body: 'Say what you tried, what happened, and what you expected. It is much easier to help when we can see where you got stuck.' },
    { id: 'prob-2', title: 'Share what worked', body: 'Solved something that took you a while? Post the answer. The next person to hit it will thank you.' },
    { id: 'prob-3', title: 'Not sure where to start?', body: 'Small problems count. A confusing form, a tricky module, a bus route. Ask away.' },
  ],
  subscriptions: [
    { id: 'subs-1', title: 'Check the rules first', body: 'Some plans only allow people in the same home. Read the terms of the service before you share, so nobody loses their account.' },
    { id: 'subs-2', title: 'Be clear about the split', body: 'Say who pays, when, and how. Agree what happens if someone drops out. Keep it in writing.' },
    { id: 'subs-3', title: 'Keep passwords private', body: 'Never share your bank details or the password you use for other things. If a plan needs a shared login, use a new one just for that.' },
  ],
  reviews: [
    { id: 'rev-1', title: 'What makes a useful review', body: 'Say what you studied, how it was taught, how it was assessed and what you wish you knew first. Specifics help more than a score.' },
    { id: 'rev-2', title: 'Be fair', body: 'Write about the course, the module or the place, not about a named person. Reviews that are fair are the ones people trust.' },
    { id: 'rev-3', title: 'Thinking of a course?', body: 'Read a few reviews, then talk to someone who is on it now. Official course pages on the college site and cao.ie have the facts.', link: { label: 'cao.ie', url: 'https://www.cao.ie' } },
  ],
  suggestions: [
    { id: 'sug-1', title: 'Suggest one thing', body: 'What would make your community better? Keep it to one idea per post, so people can vote on it.' },
    { id: 'sug-2', title: 'Back the ones you like', body: 'Upvote the ideas you want to see. The most backed ones go to the top.' },
    { id: 'sug-3', title: 'Tell us what is missing', body: 'A board, a feature, a link you wish was here. Say it plainly and we will read it.' },
  ],
  opportunities: [
    { id: 'opp-1', title: 'Where to start', body: 'Careers Portal explains paths, jobs and courses in plain language. Good if you are not sure where you want to go.', link: { label: 'careersportal.ie', url: 'https://www.careersportal.ie' } },
    { id: 'opp-2', title: 'Volunteering counts', body: 'Volunteering builds skills and gives you something real to talk about in an interview. Volunteer Ireland lists roles near you.', link: { label: 'volunteer.ie', url: 'https://www.volunteer.ie' } },
    { id: 'opp-3', title: 'Know of something good?', body: 'Post an internship, a part-time job, a competition or a grant. Include who it is for and how to apply.' },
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
  accommodation: [
    { id: 'acc-1', title: 'Before you pay anything', body: 'See the place in person, or have someone you trust see it, before you send a deposit. Be careful if the price looks too good or you are asked to pay by transfer to someone you have not met.' },
    { id: 'acc-2', title: 'Know your rights as a renter', body: 'The Residential Tenancies Board explains deposits, rent rules, notice and what a landlord can and cannot do. It applies to most rooms and flats.', link: { label: 'rtb.ie', url: 'https://www.rtb.ie' } },
    { id: 'acc-3', title: 'Free housing advice', body: 'Threshold gives free advice to renters, including help if you are worried about losing your home.', link: { label: 'threshold.ie', url: 'https://www.threshold.ie' } },
    { id: 'acc-4', title: 'Posting a room or looking for one?', body: 'Say the area, the rent, what bills are included, the dates, and who you are hoping to share with. A clear post gets better replies.' },
  ],
  carpool: [
    { id: 'car-1', title: 'Agree the details first', body: 'Before you travel, agree the pick up point, the time, and how you will split fuel or parking. Short messages are fine. It avoids awkward moments on the day.' },
    { id: 'car-2', title: 'Keep yourself safe', body: 'Tell a friend who you are travelling with and when you expect to arrive. Meet in a public place the first time. You can say no to a trip at any point.' },
    { id: 'car-3', title: 'Check the bus or train first', body: 'The Transport for Ireland journey planner shows public routes, times and stops across the country. Useful as a back up if a lift falls through.', link: { label: 'transportforireland.ie', url: 'https://www.transportforireland.ie' } },
  ],
  events: [
    { id: 'evt-1', title: 'What makes a good event post', body: 'What it is, where, what time, what it costs, and who it is for. Add one line on why someone new would enjoy it.' },
    { id: 'evt-2', title: 'Run something yourself', body: 'A walk, a games night or a study afternoon is enough. Pick a time, pick a public place, and post it. People come if they know exactly where to go.' },
    { id: 'evt-3', title: 'Volunteer and meet people', body: 'Volunteer Ireland lists ways to give a few hours locally. It is a good way to meet people outside your usual circle.', link: { label: 'volunteer.ie', url: 'https://www.volunteer.ie' } },
  ],
  'lost-found': [
    { id: 'lost-1', title: 'Lost something? Say where and when', body: 'Post what it looks like, where you think you lost it and roughly when. Keep one detail back, like a mark inside, so you can tell the real owner.' },
    { id: 'lost-2', title: 'Found something? Keep it simple', body: 'Say what you found and where, but not every detail. Ask the person to describe it. Hand valuables to the college or workplace front desk if you can.' },
    { id: 'lost-3', title: 'If it was a phone or a card', body: 'Call your network provider to block a lost phone, and your bank to freeze a lost card. Do it first, then post here.' },
  ],
  ads: [
    { id: 'ads-1', title: 'Selling something?', body: 'Add a clear photo, the price, and where you can meet. A public place on campus or near work is safest.' },
    { id: 'ads-2', title: 'Offering a service', body: 'Say what you do, what it costs and when you are free. Lessons, lifts, haircuts, fixing bikes, tutoring. Be specific so people know it is for them.' },
    { id: 'ads-3', title: 'Stay safe when you pay', body: 'Meet in person and check what you are buying before you pay. Be careful of anyone who asks you to pay first and send it later.' },
  ],
  erasmus: [
    { id: 'eras-1', title: 'Where to start', body: 'The official Erasmus+ site explains who can take part, what it covers and how to apply. Your own college or training body has the final say on places.', link: { label: 'erasmus-plus.ec.europa.eu', url: 'https://erasmus-plus.ec.europa.eu' } },
    { id: 'eras-2', title: 'Ask your international office early', body: 'Deadlines, partner colleges and credit recognition are set by your own college. Ask what you need and by when, before the term you want to go.' },
    { id: 'eras-3', title: 'Been on Erasmus?', body: 'Tell us where you went, what you wish you had known, and what it cost you beyond the grant. It helps the next person plan.' },
  ],
  'international-students': [
    { id: 'intl-1', title: 'Study in Ireland, the official guide', body: 'Education in Ireland explains studying here, from choosing a course to arriving and settling in.', link: { label: 'educationinireland.com', url: 'https://www.educationinireland.com' } },
    { id: 'intl-2', title: 'Support from people who have done it', body: 'The Irish Council for International Students gives information and support to students from outside Ireland.', link: { label: 'icosirl.ie', url: 'https://www.icosirl.ie' } },
    { id: 'intl-3', title: 'Say hello', body: 'Where are you from, and what is one thing you wish you had known before you arrived? Share it for the next person.' },
  ],
  'course-boards': [
    { id: 'cb-1', title: 'Find your people', body: 'Post what you are working on, whether it is a course, a trade or a job, so others on the same path can find you. Short and exact works best.' },
    { id: 'cb-2', title: 'Ask what you would ask a friend', body: 'Not sure about a first week, a placement or a next step? Ask here. Someone a year ahead of you has been through it.' },
  ],
  notes: [
    { id: 'notes-1', title: 'Share your own notes, not someone else\u2019s', body: 'Only share notes you wrote yourself, or that the author said you can pass on. Do not post textbook scans or lecturer slides unless you are allowed to.' },
    { id: 'notes-2', title: 'Make a note easy to use', body: 'Give it a clear title, the subject, the year and what it covers. A page of tidy notes helps more than a folder with no label.' },
  ],
  papers: [
    { id: 'papers-1', title: 'Past papers for Leaving Cert and Junior Cycle', body: 'The State Examinations Commission has past papers, marking schemes and chief examiner reports. Useful for repeats and for anyone studying a subject again.', link: { label: 'examinations.ie', url: 'https://www.examinations.ie/' } },
    { id: 'papers-2', title: 'Past papers for your own college', body: 'Most college libraries keep past papers online. Search your college name with "past exam papers", or ask the library desk. Share the link here when you find it.' },
  ],
  industry: [
    { id: 'ind-1', title: 'Ask someone in the job', body: 'What does a normal week look like? What did you not expect? What would you tell yourself at the start? Ask the question you most want answered.' },
    { id: 'ind-2', title: 'Explore the options', body: 'Careers Portal explains jobs, courses and routes in plain language, including how people moved from one field to another.', link: { label: 'careersportal.ie', url: 'https://www.careersportal.ie' } },
    { id: 'ind-3', title: 'Working in your industry?', body: 'Tell us what you do and what you would say to someone thinking about it. Honest and specific is best.' },
  ],
  'course-reviews': [
    { id: 'crev-1', title: 'What makes a useful review', body: 'Say what you studied, what helped, what did not, and what you would tell yourself at the start. Be fair and specific. Skip names and personal details.' },
    { id: 'crev-2', title: 'Thinking about a course?', body: 'The CAO site lists undergraduate courses and how to apply. Browsing is free, and a review from someone who has done it is worth reading alongside it.', link: { label: 'cao.ie', url: 'https://www.cao.ie' } },
  ],

}

// Which starter list a board shows, or null. route is the BoardDetail route params.
export function starterKeyFor(board, params) {
  if (!board) return null
  if (board.key === 'course-boards' && params?.presetFilter?.course) return `goal:${params.presetFilter.course}`
  if (board.community || STARTER_POSTS[board.key]) return board.key
  return null
}

export function startersFor(board, params) {
  const key = starterKeyFor(board, params)
  return (key && STARTER_POSTS[key]) || []
}
