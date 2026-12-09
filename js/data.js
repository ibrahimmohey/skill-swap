export const SKILL_CATEGORIES = [
  'Tech & Code',
  'Design & Art',
  'Languages',
  'Music',
  'Cooking & Craft',
  'Fitness & Wellness',
  'Business & Career'
];

export const AVAILABILITY_SLOTS = [
  'Weekday Mornings',
  'Weekday Afternoons',
  'Weekday Evenings',
  'Weekend Mornings',
  'Weekend Afternoons',
  'Flexible / Async'
];

export const POPULAR_SKILLS = [
  { name: 'UI/UX Design', category: 'Design & Art' },
  { name: 'Python Programming', category: 'Tech & Code' },
  { name: 'Conversational Spanish', category: 'Languages' },
  { name: 'Acoustic Guitar', category: 'Music' },
  { name: 'Sourdough Baking', category: 'Cooking & Craft' },
  { name: 'React & JavaScript', category: 'Tech & Code' },
  { name: 'Portrait Photography', category: 'Design & Art' },
  { name: 'Yoga & Mobility', category: 'Fitness & Wellness' },
  { name: 'French Conversation', category: 'Languages' },
  { name: 'Public Speaking', category: 'Business & Career' },
  { name: 'Japanese Basics', category: 'Languages' },
  { name: 'Data Visualization', category: 'Tech & Code' },
  { name: 'Watercolor Painting', category: 'Design & Art' },
  { name: 'Piano Chords', category: 'Music' }
];

export const SEED_USERS = [
  {
    id: 'user-maya',
    name: 'Maya Lin',
    email: 'maya@skillswap.demo',
    password: 'demo',
    location: 'Seattle, WA · Remote',
    avatarColor: '#0F766E',
    bio: 'Product designer with 6 years in Figma and design systems. Looking to practice conversational Spanish before an autumn trip.',
    teachSkills: [
      {
        name: 'UI/UX Design',
        category: 'Design & Art',
        level: 'Advanced',
        description: 'Figma prototyping, layout critique, user flows, and building clean component libraries.'
      },
      {
        name: 'Design Systems',
        category: 'Design & Art',
        level: 'Advanced',
        description: 'Tokens, accessible color palettes, and scalable UI documentation.'
      }
    ],
    learnSkills: ['Conversational Spanish', 'Sourdough Baking', 'Portrait Photography'],
    availability: ['Weekday Evenings', 'Weekend Mornings'],
    isDemo: true
  },
  {
    id: 'user-mateo',
    name: 'Mateo Silva',
    email: 'mateo@skillswap.demo',
    password: 'demo',
    location: 'Madrid, ES · Remote',
    avatarColor: '#E85D3F',
    bio: 'Bilingual educator and indie app builder. Happy to coach natural Spanish conversation in exchange for UI design or Python tips.',
    teachSkills: [
      {
        name: 'Conversational Spanish',
        category: 'Languages',
        level: 'Native / Fluent',
        description: 'Real-world pronunciation, travel phrases, grammar without dry textbooks, and cultural idioms.'
      },
      {
        name: 'Acoustic Guitar',
        category: 'Music',
        level: 'Intermediate',
        description: 'Rhythm strumming, fingerpicking foundations, and learning songs you love.'
      }
    ],
    learnSkills: ['UI/UX Design', 'Python Programming', 'React & JavaScript'],
    availability: ['Weekday Evenings', 'Weekend Afternoons'],
    isDemo: true
  },
  {
    id: 'user-priya',
    name: 'Priya Nair',
    email: 'priya@skillswap.demo',
    password: 'demo',
    location: 'Austin, TX · Local & Remote',
    avatarColor: '#4338CA',
    bio: 'Data scientist who loves teaching Python from scratch. Hoping to unwind after work with guitar or watercolor painting.',
    teachSkills: [
      {
        name: 'Python Programming',
        category: 'Tech & Code',
        level: 'Advanced',
        description: 'Beginner-friendly Python fundamentals, automation scripts, pandas, and debugging.'
      },
      {
        name: 'Data Visualization',
        category: 'Tech & Code',
        level: 'Advanced',
        description: 'Turning messy spreadsheets into clear charts and compelling visual stories.'
      }
    ],
    learnSkills: ['Acoustic Guitar', 'Watercolor Painting', 'Public Speaking'],
    availability: ['Weekday Evenings', 'Weekend Mornings', 'Weekend Afternoons'],
    isDemo: true
  },
  {
    id: 'user-julian',
    name: 'Julian Becker',
    email: 'julian@skillswap.demo',
    password: 'demo',
    location: 'Chicago, IL · Remote',
    avatarColor: '#B45309',
    bio: 'Artisan baker and former barista. I can walk you through foolproof sourdough starters and pastry dough over live video.',
    teachSkills: [
      {
        name: 'Sourdough Baking',
        category: 'Cooking & Craft',
        level: 'Advanced',
        description: 'Starter care, hydration ratios, shaping boules, and getting a crisp caramelized crust.'
      },
      {
        name: 'Portrait Photography',
        category: 'Design & Art',
        level: 'Intermediate',
        description: 'Natural lighting, framing, and Lightroom color grading for beginners.'
      }
    ],
    learnSkills: ['React & JavaScript', 'UI/UX Design', 'Yoga & Mobility'],
    availability: ['Weekday Mornings', 'Weekend Mornings', 'Flexible / Async'],
    isDemo: true
  },
  {
    id: 'user-chloe',
    name: 'Chloé Moreau',
    email: 'chloe@skillswap.demo',
    password: 'demo',
    location: 'Montreal, QC · Remote',
    avatarColor: '#9D174D',
    bio: 'Communications coach and native French speaker. Always excited to swap language sessions for web skills or wellness routines.',
    teachSkills: [
      {
        name: 'French Conversation',
        category: 'Languages',
        level: 'Native / Fluent',
        description: 'Daily conversation practice, pronunciation polish, and listening comprehension.'
      },
      {
        name: 'Public Speaking',
        category: 'Business & Career',
        level: 'Advanced',
        description: 'Structuring pitches, calming nerves, and delivering memorable presentations.'
      }
    ],
    learnSkills: ['Python Programming', 'Data Visualization', 'Yoga & Mobility'],
    availability: ['Weekday Afternoons', 'Weekday Evenings', 'Flexible / Async'],
    isDemo: true
  },
  {
    id: 'user-kenji',
    name: 'Kenji Takahashi',
    email: 'kenji@skillswap.demo',
    password: 'demo',
    location: 'Portland, OR · Remote',
    avatarColor: '#1D4ED8',
    bio: 'Frontend engineer and jazz pianist. Let’s trade React debugging or chord progressions for Japanese or cooking lessons.',
    teachSkills: [
      {
        name: 'React & JavaScript',
        category: 'Tech & Code',
        level: 'Advanced',
        description: 'Modern JS, component architecture, state management, and portfolio project reviews.'
      },
      {
        name: 'Piano Chords',
        category: 'Music',
        level: 'Intermediate',
        description: 'Voicings, progressions for songwriting, and playing by ear.'
      }
    ],
    learnSkills: ['Japanese Basics', 'Sourdough Baking', 'Portrait Photography'],
    availability: ['Weekday Evenings', 'Weekend Afternoons'],
    isDemo: true
  },
  {
    id: 'user-amara',
    name: 'Amara Okafor',
    email: 'amara@skillswap.demo',
    password: 'demo',
    location: 'Toronto, ON · Remote',
    avatarColor: '#047857',
    bio: 'Certified mobility instructor and botanical illustrator. Looking to build a personal website and learn conversational French.',
    teachSkills: [
      {
        name: 'Yoga & Mobility',
        category: 'Fitness & Wellness',
        level: 'Advanced',
        description: 'Desk-worker posture reset, gentle strength flows, and breathwork.'
      },
      {
        name: 'Watercolor Painting',
        category: 'Design & Art',
        level: 'Intermediate',
        description: 'Wet-on-wet washes, color mixing, and relaxed botanical sketching.'
      }
    ],
    learnSkills: ['React & JavaScript', 'French Conversation', 'UI/UX Design'],
    availability: ['Weekday Mornings', 'Weekday Evenings', 'Weekend Mornings'],
    isDemo: true
  },
  {
    id: 'user-hana',
    name: 'Hana Sato',
    email: 'hana@skillswap.demo',
    password: 'demo',
    location: 'Vancouver, BC · Remote',
    avatarColor: '#6D28D9',
    bio: 'Japanese language tutor and career mentor. Eager to learn piano chords or polish my design portfolio.',
    teachSkills: [
      {
        name: 'Japanese Basics',
        category: 'Languages',
        level: 'Native / Fluent',
        description: 'Hiragana, travel phrases, polite conversation, and daily study habits.'
      },
      {
        name: 'Resume & Interview Prep',
        category: 'Business & Career',
        level: 'Advanced',
        description: 'Mock interviews, storytelling for behavioral questions, and portfolio reviews.'
      }
    ],
    learnSkills: ['Piano Chords', 'UI/UX Design', 'Public Speaking'],
    availability: ['Weekday Afternoons', 'Weekend Afternoons', 'Flexible / Async'],
    isDemo: true
  }
];

export const SEED_REQUESTS = [
  {
    id: 'req-seed-1',
    fromUserId: 'user-mateo',
    toUserId: 'user-maya',
    offeredSkill: 'Conversational Spanish',
    requestedSkill: 'UI/UX Design',
    preferredSlot: 'Weekday Evenings',
    message: 'Hi Maya! I saw you want to practice Spanish before your trip. Would love to trade 45-min Spanish sessions for Figma feedback on my side project.',
    status: 'accepted',
    createdAt: Date.now() - 1000 * 60 * 60 * 36
  },
  {
    id: 'req-seed-2',
    fromUserId: 'user-julian',
    toUserId: 'user-maya',
    offeredSkill: 'Sourdough Baking',
    requestedSkill: 'UI/UX Design',
    preferredSlot: 'Weekend Mornings',
    message: 'Hey Maya! I can help you get a sourdough starter going this Saturday morning if you have time to review my bakery landing page.',
    status: 'pending',
    createdAt: Date.now() - 1000 * 60 * 60 * 5
  },
  {
    id: 'req-seed-3',
    fromUserId: 'user-priya',
    toUserId: 'user-mateo',
    offeredSkill: 'Python Programming',
    requestedSkill: 'Acoustic Guitar',
    preferredSlot: 'Weekday Evenings',
    message: 'Hi Mateo! I teach Python professionally and would love to finally learn fingerpicking guitar.',
    status: 'pending',
    createdAt: Date.now() - 1000 * 60 * 60 * 12
  }
];

export const SEED_CONVERSATIONS = [
  {
    id: 'conv-seed-1',
    participantIds: ['user-maya', 'user-mateo'],
    requestId: 'req-seed-1',
    swapSummary: 'UI/UX Design ↔ Conversational Spanish',
    messages: [
      {
        id: 'msg-1',
        senderId: 'user-mateo',
        text: 'Thanks for accepting, Maya! Excited to start swapping.',
        createdAt: Date.now() - 1000 * 60 * 60 * 30
      },
      {
        id: 'msg-2',
        senderId: 'user-maya',
        text: 'Same here! Are you free this Thursday evening around 7 PM for our first 45-minute split session?',
        createdAt: Date.now() - 1000 * 60 * 60 * 28
      },
      {
        id: 'msg-3',
        senderId: 'user-mateo',
        text: 'Thursday at 7 PM works great. Let’s do 20 mins of Spanish travel phrases and 25 mins reviewing my onboarding screens.',
        createdAt: Date.now() - 1000 * 60 * 60 * 26
      }
    ]
  }
];
