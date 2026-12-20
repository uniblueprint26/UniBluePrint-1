// Starter resources for the National Library, by industry. Written by UBP, shown with the From UBP
// stamp while an industry has few real resources, and they go as members add their own.
//
// Rules, same as starterPosts.js: plain short sentences, no em-dashes, nothing that goes out of date
// (no prices, rates or dates), information only, and a link only to an official or well known site
// that was opened and checked. Each one says what it is and when it helps.
// Keys match INDUSTRY_CATEGORIES in constants/courseConnectBoards.js.

export const STARTER_LIBRARY = {
  Technology: [
    { id: 'lib-tech-1', title: 'Learn to code, free', body: 'freeCodeCamp has step by step courses in web development, data and more. You work in your browser and keep what you build. Good for a first project to show an employer.', link: { label: 'Open freeCodeCamp', url: 'https://www.freecodecamp.org' } },
    { id: 'lib-tech-2', title: 'A real university intro to computer science', body: 'CS50 from Harvard is free to follow online. Lectures, notes and problem sets are all on the site. Start with the first week and see if it clicks.', link: { label: 'Open CS50', url: 'https://cs50.harvard.edu' } },
    { id: 'lib-tech-3', title: 'Irish courses for people already in tech', body: 'ICT Skillnet lists short, part time training for people working in technology in Ireland.', link: { label: 'Open ICT Skillnet', url: 'https://www.ictskillnet.ie' } },
  ],
  Healthcare: [
    { id: 'lib-health-1', title: 'Jobs in the health service', body: 'The HSE lists current roles across nursing, therapies, support and admin. Read the job description for the registration or qualification it asks for.', link: { label: 'Open HSE jobs', url: 'https://www.hse.ie/eng/staff/jobs/' } },
    { id: 'lib-health-2', title: 'Nursing and midwifery registration', body: 'To work as a nurse or midwife in Ireland you register with NMBI. The site explains the steps for students and for people trained abroad.', link: { label: 'Open NMBI', url: 'https://www.nmbi.ie' } },
    { id: 'lib-health-3', title: 'Registration for other health and social care roles', body: 'CORU regulates roles such as physiotherapy, occupational therapy, radiography and social work. Check what your course must be approved for.', link: { label: 'Open CORU', url: 'https://www.coru.ie' } },
  ],
  Construction: [
    { id: 'lib-con-1', title: 'Safe Pass before you start on site', body: 'Safe Pass is the basic safety awareness course needed to work on most construction sites in Ireland. The site shows how to book it.', link: { label: 'Open Safe Pass', url: 'https://www.safepass.ie' } },
    { id: 'lib-con-2', title: 'Learn a trade and get paid while you do it', body: 'The national apprenticeship site lists every trade, how to find an employer and how the training works.', link: { label: 'Open apprenticeship.ie', url: 'https://www.apprenticeship.ie' } },
    { id: 'lib-con-3', title: 'Know your safety rights on site', body: 'The Health and Safety Authority has plain guides for workers and employers, including working at height and manual handling.', link: { label: 'Open the HSA', url: 'https://www.hsa.ie' } },
  ],
  Engineering: [
    { id: 'lib-eng-1', title: 'Craft apprenticeships in engineering', body: 'Electrical, mechanical, toolmaking and more. The apprenticeship site shows each trade, the entry rules and who to contact.', link: { label: 'Open apprenticeship.ie', url: 'https://www.apprenticeship.ie' } },
    { id: 'lib-eng-2', title: 'Lecture notes you can borrow for a second explanation', body: 'MIT OpenCourseWare shares notes and problem sets from engineering courses. Use it when your own notes do not make sense yet.', link: { label: 'Open MIT OpenCourseWare', url: 'https://ocw.mit.edu/' } },
    { id: 'lib-eng-3', title: 'Safety on the job', body: 'The Health and Safety Authority publishes guides for machinery, electrical work and manual handling.', link: { label: 'Open the HSA', url: 'https://www.hsa.ie' } },
  ],
  Finance: [
    { id: 'lib-fin-1', title: 'Becoming a chartered accountant', body: 'Chartered Accountants Ireland explains the route, the exams and how training with an employer works.', link: { label: 'Open Chartered Accountants Ireland', url: 'https://www.charteredaccountants.ie' } },
    { id: 'lib-fin-2', title: 'Banking and financial services qualifications', body: 'The Institute of Banking lists courses and professional qualifications for people in banking, insurance and funds.', link: { label: 'Open the Institute of Banking', url: 'https://www.iob.ie' } },
    { id: 'lib-fin-3', title: 'Your own money first', body: 'MABS gives free and confidential help with budgeting and debt. Worth knowing about before you advise anyone else.', link: { label: 'Open MABS', url: 'https://www.mabs.ie' } },
  ],
  Law: [
    { id: 'lib-law-1', title: 'Becoming a solicitor', body: 'The Law Society explains the route into the profession, the entrance exams and the training contract.', link: { label: 'Open the Law Society', url: 'https://www.lawsociety.ie' } },
    { id: 'lib-law-2', title: 'Read the law itself', body: 'The Irish Statute Book has Acts and statutory instruments, free and searchable. Always check the revised version for changes.', link: { label: 'Open the Irish Statute Book', url: 'https://www.irishstatutebook.ie' } },
    { id: 'lib-law-3', title: 'Free legal information for the public', body: 'FLAC runs free legal advice clinics and has plain guides. A good place to see how law helps people day to day.', link: { label: 'Open FLAC', url: 'https://www.flac.ie' } },
  ],
  Education: [
    { id: 'lib-edu-1', title: 'Becoming a teacher in Ireland', body: 'The Teaching Council explains registration, approved programmes and what you need to teach at primary or post primary.', link: { label: 'Open the Teaching Council', url: 'https://www.teachingcouncil.ie' } },
    { id: 'lib-edu-2', title: 'Study skills you can pass on', body: 'Free short courses on reading, note taking and revision from the Open University. Useful for you and for anyone you teach.', link: { label: 'Open OpenLearn skills for study', url: 'https://www.open.edu/openlearn/education-development/skills-study' } },
  ],
  Business: [
    { id: 'lib-bus-1', title: 'Free help to start a business', body: 'Local Enterprise Offices give advice, training and mentoring to people starting out, in every county.', link: { label: 'Open Local Enterprise Offices', url: 'https://www.localenterprise.ie' } },
    { id: 'lib-bus-2', title: 'Growing and selling abroad', body: 'Enterprise Ireland supports companies that want to grow and export. Read what they back before you apply.', link: { label: 'Open Enterprise Ireland', url: 'https://www.enterprise-ireland.com' } },
    { id: 'lib-bus-3', title: 'Registering and paying tax', body: 'Revenue explains how to register as self employed or set up a company, and what you must file.', link: { label: 'Open Revenue', url: 'https://www.revenue.ie' } },
  ],
  Creative: [
    { id: 'lib-cre-1', title: 'Funding for artists and creative work', body: 'The Arts Council lists awards and supports for artists and arts organisations. Read the guidelines before you apply.', link: { label: 'Open the Arts Council', url: 'https://www.artscouncil.ie' } },
    { id: 'lib-cre-2', title: 'Film and TV in Ireland', body: 'Screen Ireland funds and supports Irish film, TV and animation, and lists training and development schemes.', link: { label: 'Open Screen Ireland', url: 'https://www.screenireland.ie' } },
  ],
  Science: [
    { id: 'lib-sci-1', title: 'Research and science careers in Ireland', body: 'Science Foundation Ireland explains the research landscape, funded programmes and careers in science and engineering.', link: { label: 'Open Science Foundation Ireland', url: 'https://www.sfi.ie' } },
    { id: 'lib-sci-2', title: 'Free course notes and problem sets', body: 'MIT OpenCourseWare shares lecture notes and problem sets from real science courses. Good for a second explanation.', link: { label: 'Open MIT OpenCourseWare', url: 'https://ocw.mit.edu/' } },
  ],
  Hospitality: [
    { id: 'lib-hos-1', title: 'Careers in tourism and hospitality', body: 'Fáilte Ireland has training, career guides and information about the sector, from kitchens to hotels to events.', link: { label: 'Open Fáilte Ireland', url: 'https://www.failteireland.ie' } },
    { id: 'lib-hos-2', title: 'Your rights at work', body: 'The Workplace Relations Commission explains pay, hours, breaks and what to do if something is wrong.', link: { label: 'Open the Workplace Relations Commission', url: 'https://www.workplacerelations.ie' } },
  ],
  'Public Sector': [
    { id: 'lib-pub-1', title: 'Civil and public service jobs', body: 'publicjobs.ie lists open competitions for the civil service and many public bodies. Set up an account and read how the process works.', link: { label: 'Open publicjobs.ie', url: 'https://www.publicjobs.ie' } },
    { id: 'lib-pub-2', title: 'How a competition works', body: 'Most public service roles use an application, a shortlisting stage and an interview board. Prepare examples of what you did and what changed because of it.' },
  ],
  'Social Work': [
    { id: 'lib-soc-1', title: 'Registration for social work and social care', body: 'CORU registers social workers and the social care sector. Check the approved courses before you choose one.', link: { label: 'Open CORU', url: 'https://www.coru.ie' } },
    { id: 'lib-soc-2', title: 'Working with children and families', body: 'Tusla is the child and family agency. The site explains its services and the careers in them.', link: { label: 'Open Tusla', url: 'https://www.tusla.ie' } },
    { id: 'lib-soc-3', title: 'Social care in Ireland', body: 'Social Care Ireland is the professional body for social care workers, with news and training.', link: { label: 'Open Social Care Ireland', url: 'https://www.socialcareireland.ie' } },
  ],
  Sports: [
    { id: 'lib-spo-1', title: 'Sport in Ireland, from clubs to careers', body: 'Sport Ireland leads on coaching, anti doping and participation, and lists the national governing bodies.', link: { label: 'Open Sport Ireland', url: 'https://www.sportireland.ie' } },
    { id: 'lib-spo-2', title: 'A free way to get started', body: 'parkrun is a free, timed 5k every Saturday. Many coaches and fitness workers start by volunteering at one.', link: { label: 'Open parkrun Ireland', url: 'https://www.parkrun.ie' } },
  ],
  Marketing: [
    { id: 'lib-mar-1', title: 'Learn digital marketing', body: 'The Digital Marketing Institute lists courses and certifications in social, search and analytics.', link: { label: 'Open the Digital Marketing Institute', url: 'https://www.digitalmarketinginstitute.com' } },
    { id: 'lib-mar-2', title: 'Build a small portfolio', body: 'Pick one local business or club, write down what you would do for them and what you would measure. That one page is worth more than a list of courses.' },
  ],
}

export function starterLibraryFor(industry) {
  return (industry && STARTER_LIBRARY[industry]) || []
}
