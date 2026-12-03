export interface PhotoSlotData {
  id: string;
  label: string;
  caption: string;
  imageSrc: string | null;
  accentTint: string;
  objectPosition?: string;
}

export interface LovePrizeItem {
  id: string;
  reason: string;
  capsuleColor: string;
  accentColor: string;
}

export interface StoryChapter {
  chapterNumber: number;
  kicker: string;
  title?: string;
  body: string;
  footerNote?: string;
  illustration: 'gifts' | 'balloons';
}

export interface WishItem {
  id: string;
  text: string;
  starColor: string;
  pillBg: string;
}

export interface PlacePin {
  id: string;
  numberLabel: string;
  dateLabel: string;
  title: string;
  subtitle: string;
  story: string;
  mapX: number;
  mapY: number;
  imageSrc: string | null;
}

export const BIRTHDAY_CONFIG = {
  recipient: {
    fullName: 'Nusrat Jahan',
    nickname: 'Pookie',
    birthMonth: 12,
    birthDay: 3,
    birthYear: 2026,
    balloonDigits: ['20', '26'] as const,
  },
  sender: {
    name: 'Mehrab',
  },
  cover: {
    dateBadge: 'December 3',
    adjectives: ['wonderful', 'brave', 'amazing', 'kind', 'precious'],
    subtitle: 'Someone threw a little party just for you, Pookie.',
    ctaLabel: 'Open my gift',
    polaroids: [
      {
        id: 'cover-1',
        label: 'Together',
        caption: 'My favorite smile',
        imageSrc: '/assets/aistudio/IMG_8880-2_64b2f8fd.jpg',
        accentTint: '#fde2ea',
        objectPosition: '50% 30%',
      },
      {
        id: 'cover-2',
        label: 'Sweet day',
        caption: 'Always us',
        imageSrc: '/assets/aistudio/IMG_8879-2_47e776db.jpg',
        accentTint: '#ede6fc',
        objectPosition: '42% 38%',
      },
      {
        id: 'cover-3',
        label: 'Happy Birthday',
        caption: 'For Pookie',
        imageSrc: '/assets/aistudio/IMG_8443_53684b4f.JPG',
        accentTint: '#fef1dc',
        objectPosition: '48% 20%',
      },
    ] satisfies PhotoSlotData[],
  },
  letter: {
    kicker: 'Open the envelope',
    envelopePrompt: 'A Little Something Just For You',
    title: 'A letter for you',
    greeting: 'Happy Birthday, My Favourite Person! ❤️',
    cardPhoto: {
      id: 'letter-card',
      label: 'Happy Birthday, Pookie',
      caption: 'Dec 3 · 2026',
      imageSrc: '/assets/aistudio/Gemini_Generated_Image_p76to4p76to4p76t_0ea19615.jpeg',
      accentTint: '#fce4ec',
      objectPosition: '50% 50%',
    } satisfies PhotoSlotData,
    paragraphs: [
      'First of all, I hope your day is filled with happiness, beautiful moments, and lots of reasons to smile.',
      "I just want you to know how special you are to me. I'm really grateful to have you in my life. You make ordinary days feel a little brighter, and even the smallest moments become memorable when you're around.",
      "I hope this new year of your life brings you everything you've been wishing for. I hope you achieve your dreams, find peace in the little things, and never run out of reasons to be happy. And on the days when things don't go as planned, I hope you always remember how strong and capable you are.",
      'Please take care of yourself, smile a little more, worry a little less, and never forget how amazing you are.',
      'I may not always have the perfect words to express how much you mean to me, but I genuinely wish the best for you, today and every day.',
      'Happy Birthday once again!',
      "Here's to more smiles, silly moments, little adventures, and beautiful memories together.",
    ],
    signOffIntro: 'With lots of love,',
    signOff: 'Someone who is really happy to have you. ❤️',
  },
  clawMachine: {
    headerTitle: 'What I love about you',
    marqueeText: 'Love prizes',
    prizes: [
      {
        id: 'love-1',
        reason: 'Your little silly habits.',
        capsuleColor: '#f8a5c2',
        accentColor: '#c8104f',
      },
      {
        id: 'love-2',
        reason: 'The way you say my name.',
        capsuleColor: '#c7b8f5',
        accentColor: '#6d4aff',
      },
      {
        id: 'love-3',
        reason: 'How you get excited about little things.',
        capsuleColor: '#a8e6cf',
        accentColor: '#1f8a65',
      },
      {
        id: 'love-4',
        reason: 'Your sleepy voice.',
        capsuleColor: '#ffd3b6',
        accentColor: '#c7611e',
      },
      {
        id: 'love-5',
        reason: 'Your adorable stubbornness.',
        capsuleColor: '#f6c3d7',
        accentColor: '#b31249',
      },
    ] satisfies LovePrizeItem[],
  },
  storyBook: {
    kicker: 'Chapter by chapter',
    title: 'Our story',
    coverSubtitle: 'Once upon a time...',
    chapters: [
      {
        chapterNumber: 1,
        kicker: '1 DECEMBER 2022 · NEW MARKET',
        title: 'Chapter 1',
        body: "It all started on a December evening at New Market. We didn't really talk that day, but somehow, there was a little feeling that stayed with me. Maybe it was just a simple moment, but looking back, it became a memory worth keeping. ❤️",
        illustration: 'gifts',
      },
      {
        chapterNumber: 2,
        kicker: '20 FEBRUARY 2024 · DOSA EXPRESS, DHANMONDI',
        title: 'Our First Official Meeting',
        body: "And then came February 20, 2024 — our first official meeting at Dosa Express, Dhanmondi. This time, we got to share a moment together, and honestly, that feeling was something special. A simple meeting, but a memory I'll always look back on with a smile. ♡",
        footerNote: 'To be continued...',
        illustration: 'balloons',
      },
    ] satisfies StoryChapter[],
  },
  wishes: {
    kicker: 'Make a wish',
    title: 'Wishes for your new year',
    items: [
      {
        id: 'wish-1',
        text: 'A year filled with peaceful mornings and bright adventures.',
        starColor: '#f6a8c4',
        pillBg: 'rgba(255, 240, 246, 0.92)',
      },
      {
        id: 'wish-2',
        text: 'Every dream in your heart coming true one by one.',
        starColor: '#c8b6f6',
        pillBg: 'rgba(244, 240, 255, 0.92)',
      },
      {
        id: 'wish-3',
        text: 'Endless reasons to smile and laugh until your cheeks hurt.',
        starColor: '#a8e4cd',
        pillBg: 'rgba(238, 252, 246, 0.92)',
      },
      {
        id: 'wish-4',
        text: 'Many more birthdays together, growing happier every year.',
        starColor: '#f7d89c',
        pillBg: 'rgba(255, 249, 236, 0.92)',
      },
    ] satisfies WishItem[],
  },
  photoBooth: {
    kicker: 'Just for you',
    title: 'Just you, Pookie',
    stripDate: '12-03-26',
    photos: [
      {
        id: 'booth-1',
        label: 'Moment 01',
        caption: 'Graceful glow',
        imageSrc: '/assets/aistudio/IMG_0797_cb2c3820.JPG',
        accentTint: '#fde4ec',
        objectPosition: '50% 22%',
      },
      {
        id: 'booth-2',
        label: 'Moment 02',
        caption: 'Garden swing smile',
        imageSrc: '/assets/aistudio/IMG_7701_794c26ce.JPG',
        accentTint: '#efe8fd',
        objectPosition: '50% 48%',
      },
      {
        id: 'booth-3',
        label: 'Moment 03',
        caption: 'Roses & sunshine',
        imageSrc: '/assets/aistudio/IMG_1939_9df8ea82.JPG',
        accentTint: '#e3f7ef',
        objectPosition: '50% 25%',
      },
      {
        id: 'booth-4',
        label: 'Moment 04',
        caption: 'Forever favorite',
        imageSrc: '/assets/aistudio/IMG_9245_99b77e8c.JPG',
        accentTint: '#fff2df',
        objectPosition: '59% 52%',
      },
    ] satisfies PhotoSlotData[],
  },
  places: {
    kicker: 'Where we have been',
    title: 'Our places',
    coupleLabel: 'Pookie & You',
    pins: [
      {
        id: 'place-1',
        numberLabel: '01',
        dateLabel: '1 DECEMBER 2022',
        title: 'New Market',
        subtitle: 'Place details coming soon',
        story: 'Where our first unspoken memory began.',
        mapX: 54,
        mapY: 58,
        imageSrc: null,
      },
      {
        id: 'place-2',
        numberLabel: '02',
        dateLabel: '20 FEBRUARY 2024',
        title: 'Dosa Express, Dhanmondi',
        subtitle: 'Place details coming soon',
        story: 'Our first official meeting & special moment together.',
        mapX: 34,
        mapY: 40,
        imageSrc: null,
      },
    ] satisfies PlacePin[],
  },
  specialDate: {
    kicker: 'Mark the calendar',
    title: 'A date to keep',
    isoDate: '2026-12-03',
    displayDate: 'December 3, 2026',
    monthShort: 'DEC',
    dayNumber: '03',
    yearNumber: '2026',
    location: 'Celebrating Pookie',
    headlineHighlight: 'A Day Worth Keeping Forever',
    quote:
      'Every December 3rd is a reminder of how much brighter the world became the day you arrived.',
    highlights: ['Birthday Magic', '3rd December', 'Pookie Day'],
  },
  song: {
    kicker: 'Celebration time',
    title: 'Birthday song',
    subtitle: 'A cheerful tune to celebrate your day',
    chosenBy: 'Chosen for Pookie',
    songTitle: 'Birthday Celebration Song',
    artist: 'YouTube Mix · Plays right here',
    youtubeId: 'xMUeayJ1jS0',
    youtubeUrl:
      'https://www.youtube.com/watch?v=xMUeayJ1jS0&list=RDxMUeayJ1jS0&start_radio=1',
  },
  candles: {
    kicker: 'Make a wish',
    title: 'Blow out the candles',
    helperNote:
      'The microphone only listens for your breath right here on your device, or press and hold the button.',
    candleCount: 7,
  },
  finalWish: {
    kicker: 'Make a wish',
    title: 'Happy birthday, Pookie!',
    subtitle: 'December 3 · 2026',
    signOff: 'Forever cheering for you.',
  },
} as const;

export interface ChapterMeta {
  index: number;
  shortLabel: string;
  iconName: string;
  auraGradient: string;
}

export const CHAPTERS: ChapterMeta[] = [
  {
    index: 1,
    shortLabel: 'The letter',
    iconName: 'mail',
    auraGradient: 'radial-gradient(circle at 75% 25%, rgba(251, 207, 220, 0.55), transparent 55%)',
  },
  {
    index: 2,
    shortLabel: 'What I love',
    iconName: 'gamepad',
    auraGradient: 'radial-gradient(circle at 50% 25%, rgba(221, 208, 252, 0.55), transparent 60%)',
  },
  {
    index: 3,
    shortLabel: 'Our story',
    iconName: 'book',
    auraGradient: 'radial-gradient(circle at 60% 25%, rgba(204, 240, 224, 0.55), transparent 58%)',
  },
  {
    index: 4,
    shortLabel: 'Wishes',
    iconName: 'sparkles',
    auraGradient: 'radial-gradient(circle at 65% 22%, rgba(253, 232, 190, 0.6), transparent 58%)',
  },
  {
    index: 5,
    shortLabel: 'Just you',
    iconName: 'camera',
    auraGradient: 'radial-gradient(circle at 30% 25%, rgba(249, 208, 226, 0.52), transparent 58%)',
  },
  {
    index: 6,
    shortLabel: 'Places',
    iconName: 'map',
    auraGradient: 'radial-gradient(circle at 55% 22%, rgba(250, 214, 214, 0.52), transparent 58%)',
  },
  {
    index: 7,
    shortLabel: 'Our date',
    iconName: 'calendar',
    auraGradient: 'radial-gradient(circle at 45% 20%, rgba(244, 214, 250, 0.5), transparent 60%)',
  },
  {
    index: 8,
    shortLabel: 'Birthday song',
    iconName: 'disc',
    auraGradient: 'radial-gradient(circle at 40% 25%, rgba(213, 242, 227, 0.55), transparent 58%)',
  },
  {
    index: 9,
    shortLabel: 'The candles',
    iconName: 'cake',
    auraGradient: 'radial-gradient(circle at 50% 25%, rgba(253, 224, 196, 0.58), transparent 60%)',
  },
  {
    index: 10,
    shortLabel: 'The wish',
    iconName: 'heart',
    auraGradient: 'radial-gradient(circle at 50% 35%, rgba(250, 206, 222, 0.6), transparent 60%)',
  },
];
