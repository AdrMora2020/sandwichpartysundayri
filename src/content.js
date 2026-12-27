// Page copy and links. Edit here, the components only lay it out.
export const STRIPE_URL = 'https://buy.stripe.com/5kQbJ1axX3aa277bDm9sk04'
export const MAP_URL = 'https://www.google.com/maps/search/?api=1&query=Mathewson+Street+Church%2C+134+Mathewson+Street%2C+Providence%2C+RI'

export const NAV = [
  { label: 'Our mission', id: 'mission' },
  { label: 'How it works', id: 'how-it-works', bar: true },
  { label: 'Impact', id: 'impact' },
  { label: 'Stories', id: 'stories', bar: true },
  { label: 'About SPS', id: 'about', bar: true },
  { label: 'Meet the founder', id: 'founder' },
  { label: 'The research', id: 'research' },
  { label: 'Get involved', id: 'get-involved', bar: true },
  { label: 'Sponsors', id: 'sponsors' },
  { label: 'Contact', id: 'contact' },
]

// When and where, for the menu and the Get involved section
export const SUNDAY = { when: 'Sunday at 11:00\u00a0AM', where: 'Mathewson Street Church', address: '134 Mathewson Street, Providence' }

export const HERO = {
  title: ['More than a sandwich.', 'A place to contribute.'],
  sub: 'Sandwich Party Sunday brings people together through food, real relationships, and chances to contribute. Everyone is welcome. Everyone has something to offer.',
  // On phones the two lines are fitted to the same width. If you change the words,
  // adjust the two numbers next to --say in index.css.
  reveal: ['Nourishing spirits,', 'one sandwich at\u00a0a\u00a0time.'], // \u00a0 keeps "at a time" on one line
}

export const MISSION =
  'Our mission is to use meals as a starting point for human connection, creating opportunities for people experiencing homelessness to become active contributors in their communities while fostering the growth, confidence, and autonomy needed to create their own next chapter in life.'

export const STEPS = [
  { icon: 'sandwich', title: 'Meal', text: 'A sandwich meets an immediate need and opens the door.' },
  { icon: 'talk', title: 'Connection', text: 'People build relationships through conversation and shared time.' },
  { icon: 'hands', title: 'Contribution', text: 'Anyone can help prepare, serve, welcome or share ideas.' },
  { icon: 'book', title: 'Next chapter', text: 'People take ownership of what comes next.' },
]
export const FOOD_PROMISE = ['Food never depends on helping out.', 'Contributing is an invitation, not a requirement.']

export const ABOUT = [
  'Sandwich Party Sunday (SPS) is a community-driven organization in Providence, Rhode Island, built on the belief that everyone has something to contribute.',
  'What started as an effort to provide meals has grown into something much bigger: creating opportunities for people to build relationships, discover their strengths, and become active participants in their community. We use food as an icebreaker to bring people together, but our mission goes beyond nourishment. By meeting people where they are and building alongside them, we strive to foster belonging, dignity, and autonomy.',
]
export const ABOUT_CLOSE = "We don't see people as recipients or volunteers; we see them as friends, neighbors, and contributors."

export const GOALS = [
  { title: 'Turn recipients into contributors', text: 'Create meaningful opportunities for people to share their skills, ideas, and talents, and to become contributors and leaders in their community.' },
  { title: 'Foster a growth mindset beyond survival', text: 'Build an environment of belonging and encouragement where people can recognize their own potential.' },
  { title: 'Empower people to create their best next chapter', text: 'Connect people with relationships, resources, and opportunities so they can set their own goals and own their future.' },
]

// Wording rule: "linked to", never "causes". Each finding was checked against the paper's abstract.
// crumbs: the number from the finding. The page spells it with exactly that many bread crumbs (up to 1,200).
export const RESEARCH = [
  {
    topic: 'Meals',
    crumbs: 142, each: 'One crumb for each country and territory',
    finding: 'Across 142 countries and territories, people who share meals more often report greater wellbeing.',
    why: 'It is why we start with a sandwich and make time to talk.',
    source: 'Wellbeing Research Centre, University of Oxford',
    url: 'https://wellbeing.hmc.ox.ac.uk/publications/sharing-meals-is-associated-with-greater-wellbeing/',
  },
  {
    topic: 'Contribution',
    crumbs: 201, each: 'One crumb for each study sample',
    finding: 'An analysis of 201 study samples found that helping others is modestly linked to wellbeing.',
    why: 'It is why anyone who comes for lunch is invited to help make it.',
    source: 'Psychological Bulletin, 2020',
    url: 'https://pubmed.ncbi.nlm.nih.gov/32881540/',
  },
  {
    topic: 'Autonomy',
    crumbs: 881, each: 'One crumb for each sample',
    finding: 'Across 881 samples and about 443,000 people, support for autonomy, competence and relatedness is strongly linked to wellbeing.',
    why: "It is why we don't decide what someone's next chapter should be.",
    source: 'Journal of Personality and Social Psychology, 2024',
    url: 'https://pubmed.ncbi.nlm.nih.gov/38635183/',
  },
]
export const RESEARCH_NOTE = "This research supports the ideas behind our approach. It does not measure SPS's own results."

// Ways to help, for "build your sandwich". Each one adds a layer.
// say: how it reads after "I'd like to help by" in the message to Lucas.
export const WAYS = [
  { label: 'Make lunches', say: 'making lunches' },
  { label: 'Serve', say: 'serving' },
  { label: 'Welcome people', say: 'welcoming people' },
  { label: 'Share an idea', say: 'sharing an idea' },
  { label: 'Share a skill', say: 'sharing a skill' },
  { label: 'Help with social media', say: 'helping with social media' },
]

// Amounts and dates are the ones written on the checks in the photos.
export const GIFTS = [
  { photo: 'navigant', what: '$5,000 donation', who: 'Navigant Credit Union', date: 'May 26, 2026',
    alt: 'Lucas Johnson and a Navigant Credit Union representative holding a large $5,000 check made out to Sandwich Party Sunday.' },
  { photo: 'grant', what: '$750 implementation grant', who: 'URI Innovations, RISE-\u2060UP program', // \u2060 keeps RISE-UP on one line
    date: 'September 16, 2026',
    alt: 'Someone in a purple Sandwich Party Sunday shirt, grinning, with a large $750 check from URI Innovations RISE-UP.' },
]

export const SPONSORS = [
  { name: 'Desires by Mikolay', slug: 'desires-by-mikolay' },
  { name: "Papa Gino's", slug: 'papa-ginos' },
  { name: 'Digital Document Solutions', slug: 'digital-document-solutions' },
  { name: "D'Angelo Grilled Sandwiches", slug: 'dangelo' },
  { name: 'Chipotle', slug: 'chipotle' },
  { name: 'Navigant Credit Union', slug: 'navigant' },
]
