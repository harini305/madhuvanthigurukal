// All site copy comes from the source audit (docs/source-audit/data/site-content.json).
// Nothing here is invented: shortened, never changed in meaning.

export const PHONES = {
  flute: { display: '+91-8971972088', tel: '+918971972088', wa: '918971972088' },
  tabla: { display: '+91-9986414107', tel: '+919986414107', wa: '919986414107' },
};

export const ADDRESS = {
  main: 'AS, 9, 1st Cross Rd, Srividya Nagar Stage, Hosakerehalli Layout, Banashankari 3rd Stage, Bengaluru, Karnataka 560085',
  branch: "No 371, HANI, 7th 'A' Main, Near Crazy Park, BEML 5th Stage, Rajarajeshwari Nagara, Bengaluru, Karnataka 560098",
  hours: 'Mon–Sun, 10:00 am – 6:00 pm',
};

export const SOCIAL = [
  { label: 'Instagram', href: 'https://www.instagram.com/madhuvanthi_gurukul/' },
  { label: 'Facebook', href: 'https://www.facebook.com/people/Madhuvanthi-Gurukul/100063679790302/' },
  { label: 'YouTube', href: 'https://www.youtube.com/channel/UCC4GLSICfMFu6rXygJPkwVw' },
];

export const NAV = [
  { id: 'gurukul', label: 'Gurukul' },
  { id: 'classes', label: 'Classes' },
  { id: 'riyaz', label: 'Riyaz' },
  { id: 'stage', label: 'Stage' },
  { id: 'voices', label: 'Voices' },
  { id: 'contact', label: 'Contact' },
];

// Hero slides. `strings` = face-free columns (fraction of frame width) for the tanpura reveal
// INTO this slide; `order` = pluck order (index into strings); `tilt` in degrees.
export const HERO_SLIDES = [
  { id: 'DSC09061', alt: 'A tabla soloist performing on the dark Annual Day stage', strings: [0.14, 0.32, 0.62, 0.82], order: [0, 3, 2, 1], tilt: -2, freq: 7.5 },
  { id: 'DSC08552', alt: 'The senior flute ensemble with tabla under the Madhuvanthi Gurukul banner', strings: [0.1, 0.32, 0.58, 0.88], order: [0, 1, 2, 3], tilt: 0, freq: 8.5 },
  { id: 'DSC08480', alt: 'Three students playing tabla and two bansuris at the Annual Day', strings: [0.6, 0.77, 0.87, 0.96], order: [3, 2, 1, 0], tilt: -5, freq: 9.5 },
  { id: 'DSC09062', alt: 'A young tabla player on stage beside the garlanded banner', strings: [0.05, 0.17, 0.29, 0.41], order: [0, 3, 1, 2], tilt: 4, freq: 8 },
];

export const GURUS = {
  giridhar: {
    name: 'Sri Giridhar Dodderi',
    instrument: 'Flute',
    role: 'Founder and principal flute instructor',
    img: '/img/p/flute-colour.webp',
    pos: '28% 30%',
    facts: [
      'Disciple of Pandit Venkatesh Godkhindi since 1999, in the Gurukula system until 2014, with 10 to 12 hours of daily sadhana',
      'B-Grade Artist, All India Radio (Akashvani)',
      'Sangeet Visharad Poorna, Pune Gandharva Mahavidyalaya, with distinction',
      'Over 200 solo concerts',
      'Flute tutor at Deccan International School since 2007',
      'Learned the art of flute making from his guru',
    ],
    line: 'He doesn’t just teach music, he awakens the musician within.',
  },
  harsha: {
    name: 'Sri Harsha R',
    instrument: 'Tabla',
    role: 'Co-founder and principal tabla instructor',
    img: '/img/p/harsha.webp',
    pos: '46% 22%',
    facts: [
      'Trained under Pandit Kiran Godkhindi for over 15 years',
      'Visharada, Gandharva Mahavidyalaya, Mumbai',
      'Accompanist to Hindustani vocalists, instrumentalists, Kathak and ballet dancers',
      'Studio recording and sound engineering',
      'Teaches in English, Kannada and Hindi',
    ],
    line: 'In Harsha’s hands, the tabla speaks: a language of rhythm, tradition and creativity.',
  },
};

export const WHO = [
  'Beginners eager to explore flute or tabla',
  'Intermediate players aiming to refine their technique',
  'Serious students deepening their classical music knowledge',
  'Anyone passionate about Indian music and culture',
];

export const CLASSES = [
  {
    id: 'flute',
    title: 'Flute classes',
    img: '/img/p/flute-yellow.webp',
    pos: '50% 35%',
    alt: 'A bansuri player in a yellow kurta mid-phrase',
    line: 'Proper technique, music reading, breath control and expression.',
    learn: ['Embouchure mastery', 'Fluid fingerwork', 'Breath control and phrasing'],
    guru: 'With Sri Giridhar Dodderi',
  },
  {
    id: 'tabla',
    title: 'Tabla classes',
    img: '/img/p/tabla-concert.webp',
    pos: '50% 45%',
    alt: 'A tabla player in concert with the audience behind him',
    line: 'Rhythm, stroke techniques, taals, coordination and musical expression.',
    learn: ['Bols: Dha, Dhin, Na', 'Taals: Dadra, Teentaal, Ektaal', 'Kaydas', 'Tihais and chakradars'],
    guru: 'With Sri Harsha R',
  },
  {
    id: 'workshops',
    title: 'Tabla and flute workshops',
    img: '/img/p/workshop-children.webp',
    pos: '50% 50%',
    alt: 'Children playing tabla together on the Annual Day stage',
    line: 'Rhythm, technique, expression, coordination and performance skills.',
    learn: ['One-on-one and group classes', 'Institute training', 'Online tabla classes'],
    guru: 'For schools, groups and online learners',
  },
];

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const DAY_NAMES = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };

export const BATCHES = {
  flute: [
    { days: ['Mon', 'Tue', 'Thu', 'Fri'], group: 'Morning class for working professionals', times: ['7:30 – 8:30 AM'] },
    { days: ['Mon', 'Thu'], group: 'Weekday group 1', times: ['5:00 – 6:00 PM', '6:00 – 7:00 PM'] },
    { days: ['Tue', 'Fri'], group: 'Weekday group 2', times: ['5:00 – 6:00 PM', '6:00 – 7:00 PM'] },
    { days: ['Sat', 'Sun'], group: 'Weekend classes', times: ['11:30 AM – 12:30 PM', '12:30 – 1:30 PM', '5:30 – 6:30 PM'] },
  ],
  tabla: [
    { days: ['Wed'], group: 'Wednesday classes', times: ['4:30 – 5:30 PM', '5:30 – 6:30 PM', '6:30 – 7:30 PM'] },
    { days: ['Sat', 'Sun'], group: 'Weekend morning classes', times: ['8:30 – 9:30 AM', '9:30 – 10:30 AM', '10:30 – 11:30 AM'] },
    { days: ['Sat'], group: 'Saturday evening classes', times: ['3:30 – 4:30 PM', '4:30 – 5:30 PM'] },
  ],
};

export function batchesFor(inst, day) {
  const rows = [];
  for (const b of BATCHES[inst]) {
    if (!b.days.includes(day)) continue;
    for (const t of b.times) rows.push({ time: t, group: b.group });
  }
  return rows;
}

export const GALLERY = [
  { id: 'DSC08453', alt: 'Lighting the lamp to open the Annual Day' },
  { id: 'DSC08472', alt: 'Tabla accompanying a vocalist under the banner' },
  { id: 'DSC09058', alt: 'A sitar and bansuri jugalbandi' },
  { id: 'DSC08528', alt: 'A row of young tabla students under blue stage light' },
  { id: 'DSC08925', alt: 'The whole Gurukul ensemble on stage' },
  { id: 'DSC09158', alt: 'Students and gurus together after the Annual Day' },
  { id: 'DSC08552', alt: 'The senior flute ensemble with tabla' },
  { id: 'DSC08480', alt: 'A student trio of tabla and two bansuris' },
  { id: 'DSC08513', alt: 'Children playing tabla with their guru' },
  { id: 'DSC09061', alt: 'A tabla soloist on the dark stage' },
  { id: 'DSC09062', alt: 'A young tabla player beside the banner' },
];

export const EVENTS = [
  { title: 'Annual Day 2025', start: '2025-11-16T13:30:00+05:30', end: '2025-11-16T19:00:00+05:30', when: '16 Nov 2025, 1:30 – 7:00 PM', where: 'Banashankari 2nd Stage' },
  { title: 'Flute summer camp', start: '2026-04-01T11:00:00+05:30', end: '2026-05-20T13:00:00+05:30', when: '1 Apr – 20 May 2026, 11:00 AM – 1:00 PM', where: 'Main centre' },
  { title: 'Tabla summer camp', start: '2026-04-01T09:00:00+05:30', end: '2026-05-20T11:00:00+05:30', when: '1 Apr – 20 May 2026, 9:00 – 11:00 AM', where: 'Main centre' },
];

export const EVENT_TYPES = ['Wedding', 'Corporate', 'Public show', 'Collaboration'];

export const REVIEWS = [
  { name: 'anitha G', text: 'Indeed it is wonderful experience learning flute in Madhuvanthi gurukul.. I strongly recommend to those who want to learn flute and tabla. This is the right place to get started. Giridhar sir is definitely one of the best teachers I have met and he is inspiration to many.' },
  { name: 'suma bhat', text: 'My son is learning from past 10 years under the guidance of Giridhar sir and he enjoys learning from him.' },
  { name: 'Nagashri Vivekchandra', text: 'Lovely place to learn. Sir, sri Giridhar Dodderi is a humble person with lot of ethics. My daughter is learning flute since past 5 years and is enjoying learning with sir. One big salute and sincere thanks to sir.' },
];

export const FAQ = [
  { q: 'Can I learn without any musical experience?', a: 'Absolutely. Our classes cater to learners of all backgrounds, so they are accessible and enjoyable for beginners.' },
  { q: 'What age is ideal to start?', a: 'There’s no age limit. Young enthusiasts and seasoned adults are equally welcome.' },
  { q: 'Do I need my own flute or tabla to begin?', a: 'Having one helps, but instruments are usually provided in the initial stages, so you can explore before you invest.' },
  { q: 'Are online classes effective?', a: 'Yes. Online classes offer flexibility and access to experienced instructors, and with dedication the results are impressive.' },
  { q: 'How much do classes cost?', a: 'There’s an option for every budget, from group classes to private lessons. Call the flute or tabla number for current fees.' },
  { q: 'Can I use these techniques in other genres?', a: 'Certainly. What you learn adds a unique voice to many musical styles and opens the door to creative fusion.' },
];

// Raga Madhuvanti swaras (S R g M# P D N S'), just-intonation ratios from Sa.
export const SA = 277.18;
export const SWARAS = [
  { id: 'Sa', ratio: 1 },
  { id: 'Re', ratio: 9 / 8 },
  { id: 'ga', ratio: 6 / 5 },
  { id: 'Ma', ratio: 45 / 32 },
  { id: 'Pa', ratio: 3 / 2 },
  { id: 'Dha', ratio: 5 / 3 },
  { id: 'Ni', ratio: 15 / 8 },
  { id: 'Sa′', ratio: 2 },
];
export const AROHA = ['Sa', 'ga', 'Ma', 'Pa', 'Ni', 'Sa′'];
export const THEKA = ['Dha', 'Dhin', 'Dhin', 'Dha', 'Dha', 'Dhin', 'Dhin', 'Dha', 'Dha', 'Tin', 'Tin', 'Ta', 'Ta', 'Dhin', 'Dhin', 'Dha'];
