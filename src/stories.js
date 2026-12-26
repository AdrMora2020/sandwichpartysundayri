// Press coverage, newest or strongest first. The first one gets the large card.
//   outlet, url   required
//   headline      the outlet's real headline, word for word. Leave it out if unknown.
//   date          US format, e.g. 'October 16, 2026'. Leave it out if unknown.
//   image         optional, only a photo we have permission to use:
//                 { src: '/photos/x.webp', alt: '...' }
export const STORIES = [
  {
    outlet: 'University of Rhode Island Magazine',
    headline: 'Sandwiches and a Sense of Purpose',
    date: 'Fall 2026',
    url: 'https://www.uri.edu/magazine/issues/fall-2026/sandwiches-and-a-sense-of-purpose/',
  },
  {
    outlet: 'Ocean State Stories',
    headline: 'Q & A with Lucas Johnson, founder, Sandwich Party Sunday',
    date: 'October 16, 2026',
    url: 'https://www.oceanstatestories.org/q-a-with-lucas-johnson-founder-sandwich-party-sunday/',
  },
  {
    outlet: 'RINewsToday',
    headline: 'Homeless in RI: Sandwich Party Sunday. URI Student Builds Community',
    date: 'September 18, 2026',
    url: 'https://rinewstoday.com/homeless-in-ri-sandwich-party-sunday-uri-student-builds-community/',
  },
  {
    outlet: 'The Good 5¢ Cigar',
    headline: 'URI student hosts Sandwich Party Sunday for unhoused',
    date: 'October 1, 2026',
    url: 'https://rhodycigar.com/2026/10/01/uri-student-hosts-sandwich-party-sunday-for-unhoused/',
  },
  // TODO: wpri.com and pbn.com block automated visits. Add headline + date by hand.
  {
    outlet: 'WPRI 12, Street Stories Unpaved',
    url: 'https://www.wpri.com/news/street-stories/street-stories-unpaved/street-stories-unpaved-nonprofit-turns-bagged-lunches-into-meaningful-interactions/',
  },
  {
    outlet: 'Providence Business News',
    url: 'https://pbn.com/sandwich-party-sunday-provides-more-than-food-to-the-unhoused/',
  },
]

// Words from friends of SPS. Only real quotes, only with permission.
// Nothing shows on the site while this list is empty.
//   { quote: '...', name: 'First name' }
export const FRIEND_QUOTES = []

// Videos. Anything with speech needs a captions file (.vtt) or a transcript.
//   { title: '...', src: '/video/x.mp4', poster: '/video/x.webp', width: 1080, height: 1920,
//     captions: '/video/x.vtt', transcript: '...' }
export const FRIEND_VIDEOS = []
