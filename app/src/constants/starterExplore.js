// Starter cards for the Explore lists (support, volunteering, discounts, clubs, getting started)
// while the list has no rows yet. Written by UBP, shown with the From UBP stamp, and they step aside
// as soon as real rows exist. Same rules as starterPosts.js: plain short sentences, no em-dashes,
// nothing that goes out of date, information only, links only to sites that were opened and checked.

export const STARTER_EXPLORE = {
  support: [
    { id: 'ex-sup-1', title: 'Someone to talk to, any time', body: 'Samaritans answer day and night on 116 123. It is free. You do not need to be in crisis to call.', link: { label: 'samaritans.org', url: 'https://www.samaritans.org/ireland/' } },
    { id: 'ex-sup-2', title: 'Money worries', body: 'MABS gives free and confidential help with budgeting, bills and debt.', link: { label: 'mabs.ie', url: 'https://www.mabs.ie' } },
    { id: 'ex-sup-3', title: 'Not sure who to ask?', body: 'Citizens Information explains your rights and services in plain language, from housing to work to health.', link: { label: 'citizensinformation.ie', url: 'https://www.citizensinformation.ie' } },
    { id: 'ex-sup-4', title: 'Grants for study', body: 'SUSI is the national student grant service. Check what you may be able to apply for, and the dates that apply to you.', link: { label: 'susi.ie', url: 'https://www.susi.ie' } },
  ],
  volunteering: [
    { id: 'ex-vol-1', title: 'Find a role near you', body: 'Volunteer Ireland lists roles across the country, from a few hours a month to regular shifts.', link: { label: 'volunteer.ie', url: 'https://www.volunteer.ie' } },
    { id: 'ex-vol-2', title: 'Start with what you already like', body: 'Sport, animals, youth work, food banks, events. Pick one thing, try it once, and see if it fits before you commit.' },
    { id: 'ex-vol-3', title: 'It counts on a CV', body: 'Write down what you did and what changed because of it. Volunteering is real experience and employers know it.' },
  ],
  discounts: [
    { id: 'ex-dis-1', title: 'Ask before you pay', body: 'Many shops, cinemas and services give a discount if you show a student or apprentice card. It costs nothing to ask.' },
    { id: 'ex-dis-2', title: 'Cheaper travel', body: 'Transport for Ireland explains the fares and cards that can lower the cost of getting around.', link: { label: 'transportforireland.ie', url: 'https://www.transportforireland.ie' } },
    { id: 'ex-dis-3', title: 'Partner offers on UniBlueprint', body: 'Real offers from our Lifestyle partners show on the Ad Board under Deals as soon as they go live.' },
  ],
  societies: [
    { id: 'ex-soc-1', title: 'How to join', body: 'Most colleges run a clubs and societies day near the start of term, and keep a list on the students\u2019 union site. Ask at the union desk if you cannot find it.' },
    { id: 'ex-soc-2', title: 'Not at college?', body: 'Local clubs, sports teams, community groups and training centres all run things you can join. A parkrun, a class or a volunteer shift is a good first step.' },
    { id: 'ex-soc-3', title: 'Run your own', body: 'Two or three people and a regular time is a group. Post it in Events or on a board and say where you will be.' },
  ],
  freshers: [
    { id: 'ex-fre-1', title: 'Week one: get set up', body: 'Find where you need to be and when. Save the number or page for student or learner support. Meet one new person and learn their name.' },
    { id: 'ex-fre-2', title: 'Sort your money early', body: 'Work out what comes in and what goes out each month. Use Budgeting in UniBlueprint, or a page and a pen. Check if you can claim a grant or a tax credit.' },
    { id: 'ex-fre-3', title: 'Find your people', body: 'Join one club, group or board in your first month. Say yes to the first thing you are invited to.' },
    { id: 'ex-fre-4', title: 'Know where to go when it gets hard', body: 'Everyone has a rough week. Samaritans are there on 116 123 any time. Your college or training centre also has people whose job is to help.' },
  ],
}

export function starterExploreFor(kind) {
  return STARTER_EXPLORE[kind] || []
}

// Cards for the Campus Connect and Friends tabs on Home while they have no posts. The wording never
// assumes college: Campus Connect is your own community, whoever you are.
export const STARTER_HOME = {
  campus: [
    { id: 'hm-campus-1', title: 'This is your own community', body: 'Campus Connect is for people in the same situation as you, whether that is a college, an apprentice group, a workplace or your area. Posts here are only seen by them.' },
    { id: 'hm-campus-2', title: 'Start it off', body: 'Use Share something above and choose Campus Connect. A question, a tip or a hello is enough. Someone will answer.' },
    { id: 'hm-campus-3', title: 'Boards for the practical stuff', body: 'Open Campus Connect from the menu for boards on housing, lifts, events, notes and more, made for your community.' },
  ],
  friends: [
    { id: 'hm-friends-1', title: 'Friends are people who follow each other', body: 'When you follow someone and they follow you back, their posts show here and you can post to them alone.' },
    { id: 'hm-friends-2', title: 'Find people', body: 'Go to Messages, then Discover, to see people near you and on your path. Say hello and follow the ones you click with.' },
  ],
}
