// ============================================
// mARK Mock Community Data
// ============================================

const now = new Date();
const day = 86400000;
const hour = 3600000;

export const communityPosts = [
  {
    id: 'post-001',
    authorId: 'ret-001',
    authorName: 'Lerato Molefe',
    authorBusiness: "Lerato's Spaza",
    authorAvatar: '#e07a5f',
    isVerified: true,
    type: 'alert',
    severity: 'high',
    title: '⚠️ Suspicious activity near Block L',
    content: 'Two unknown individuals have been seen checking shop locks in Block L area around 10pm. Please be extra careful and make sure your security is tight. I have alerted the community patrol.',
    location: { lat: -25.5380, lng: 28.0920 },
    likes: 24,
    replies: 8,
    createdAt: new Date(now - 2 * hour).toISOString()
  },
  {
    id: 'post-002',
    authorId: 'ret-005',
    authorName: 'Mpho Tau',
    authorBusiness: 'Mpho General Dealer',
    authorAvatar: '#2d6a4f',
    isVerified: true,
    type: 'tip',
    severity: null,
    title: '💡 How I increased my bread sales by 40%',
    content: 'I started ordering bread from GaRankuwa Fresh Depot instead of driving to town. They deliver at 5am so I have fresh bread before my morning customers arrive. The delivery fee pays for itself — I save on petrol and time. Also, I started selling vetkoek in the afternoon when bread runs out. Game changer!',
    location: null,
    likes: 45,
    replies: 12,
    createdAt: new Date(now - 8 * hour).toISOString()
  },
  {
    id: 'post-003',
    authorId: 'ret-003',
    authorName: 'Thembi Ndaba',
    authorBusiness: "Thembi's Corner Shop",
    authorAvatar: '#4ea8de',
    isVerified: true,
    type: 'discussion',
    severity: null,
    title: 'CIPC Registration - My experience',
    content: 'I just completed my CIPC registration! The whole process took about 2 weeks. Here is what you need:\n\n1. SA ID or Passport\n2. Proof of address\n3. Choose your business name (check availability on CIPC website)\n4. Pay R175 registration fee\n5. Fill in CoR forms\n\nNow I can open a business bank account at Capitec. This is important because suppliers give better prices when you can do EFT payments. Anyone who needs help, I am happy to share my documents as templates.',
    location: null,
    likes: 67,
    replies: 23,
    createdAt: new Date(now - day).toISOString()
  },
  {
    id: 'post-004',
    authorId: 'sup-003',
    authorName: 'Sipho Dlamini',
    authorBusiness: 'GaRankuwa Fresh Depot',
    authorAvatar: '#4ea8de',
    isVerified: true,
    type: 'announcement',
    severity: null,
    title: '📢 Special: Albany Bread at R13.50/loaf (min 20 loaves)',
    content: 'This week only! We have a special deal on Albany Superior White Bread at R13.50 per loaf (normally R14.50). Minimum order of 20 loaves. Free delivery within 10km for orders over R500. WhatsApp me on 012 567 8901 or order through mARK.',
    location: { lat: -25.6078, lng: 27.9982 },
    likes: 89,
    replies: 31,
    createdAt: new Date(now - 4 * hour).toISOString()
  },
  {
    id: 'post-005',
    authorId: 'ret-008',
    authorName: 'Vusi Mabena',
    authorBusiness: "Vusi's Tuck Shop",
    authorAvatar: '#f5a623',
    isVerified: false,
    type: 'discussion',
    severity: null,
    title: 'Best high-margin items for small shops?',
    content: 'I have a small tuck shop and I want to know what items give the best profit margins. Currently I sell bread, milk, maize meal but the margins are thin. What else should I stock?',
    location: null,
    likes: 18,
    replies: 15,
    createdAt: new Date(now - 2 * day).toISOString()
  },
  {
    id: 'post-006',
    authorId: 'ret-010',
    authorName: 'Sibongile Khumalo',
    authorBusiness: "Sibo's Mini Market",
    authorAvatar: '#a855f7',
    isVerified: true,
    type: 'alert',
    severity: 'medium',
    title: '⚡ Loadshedding Stage 4 tonight',
    content: 'Eskom just announced Stage 4 for tonight from 8pm-12am. Those with fridges — please check your milk and dairy stock. I lost R500 worth of milk last time. Consider buying cooler boxes with ice if you have a lot of cold stock.',
    location: null,
    likes: 56,
    replies: 19,
    createdAt: new Date(now - 6 * hour).toISOString()
  },
  {
    id: 'post-007',
    authorId: 'ret-012',
    authorName: 'Patrick Moyo',
    authorBusiness: 'Pat General Store',
    authorAvatar: '#16a34a',
    isVerified: true,
    type: 'tip',
    severity: null,
    title: '🔐 Security tips after recent break-ins',
    content: 'After the recent break-ins in Block K, here are some things that have worked for me:\n\n• Install a basic CCTV camera (R800 at Game)\n• Join the local WhatsApp security group\n• Keep minimal cash at the shop overnight\n• Get burglar bars welded (ask Bra Thomas at the welding shop)\n• Talk to your neighbours about watching each other\'s shops\n\nStay safe everyone! Together we are stronger.',
    location: null,
    likes: 92,
    replies: 28,
    createdAt: new Date(now - 3 * day).toISOString()
  },
  {
    id: 'post-008',
    authorId: 'ret-002',
    authorName: 'Nomsa Mahlangu',
    authorBusiness: 'Nomsa Convenience',
    authorAvatar: '#c14a30',
    isVerified: true,
    type: 'discussion',
    severity: null,
    title: 'Adding mobile money service - worth it?',
    content: 'I am thinking of adding Kazang or OTT mobile money terminal to my shop. Has anyone done this? I hear you can earn commission on airtime sales, electricity tokens, and DSTV payments. Would love to hear from anyone who has experience.',
    location: null,
    likes: 34,
    replies: 11,
    createdAt: new Date(now - 4 * day).toISOString()
  }
];

export const safetyReports = [
  { id: 'sr-001', type: 'Theft', description: 'Shop break-in attempt', location: { lat: -25.5380, lng: 28.0920 }, severity: 'high', reportedAt: new Date(now - 2 * hour).toISOString() },
  { id: 'sr-002', type: 'Loadshedding', description: 'Power outage affecting shops', location: { lat: -25.5300, lng: 28.0850 }, severity: 'medium', reportedAt: new Date(now - 6 * hour).toISOString() },
  { id: 'sr-003', type: 'Robbery', description: 'Armed robbery at street corner', location: { lat: -25.5450, lng: 28.1000 }, severity: 'critical', reportedAt: new Date(now - day).toISOString() },
  { id: 'sr-004', type: 'Vandalism', description: 'Shop window broken', location: { lat: -25.5200, lng: 28.0780 }, severity: 'medium', reportedAt: new Date(now - 2 * day).toISOString() },
  { id: 'sr-005', type: 'Flooding', description: 'Street flooding near market', location: { lat: -25.5500, lng: 28.0900 }, severity: 'low', reportedAt: new Date(now - 3 * day).toISOString() },
];

export default communityPosts;
