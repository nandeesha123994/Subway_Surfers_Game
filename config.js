export const LANE_X = [-3.2, 0, 3.2];
export const CHUNK_LEN = 22;
export const CHUNK_COUNT = 11;

export const WORLDS = [
  { id: 1, name: "City Railway Station", sub: "Sunny downtown commuter lines", target: 600, baseSpd: 20, maxSpd: 34, trainFreq: 0.35, movingChance: 0.2, obsFreq: 0.45, skyTop: 0x38bdf8, skyBot: 0xbae6fd, fog: 0x93c5fd, ground: 0x64748b, track: 0x475569, rail: 0xcbd5e1, ambient: 0xffffff, dir: 0xfffbeb, night: false, weather: 'none', trainCol: 0x2563eb, trainStripe: 0xfacc15, prop: 'city', reward: 150, music: { bpm: 120, root: 60, scale: [0,2,4,7,9], wave: 'triangle' } },
  { id: 2, name: "Modern Metro City", sub: "Glass skyscrapers & express tracks", target: 750, baseSpd: 21, maxSpd: 36, trainFreq: 0.38, movingChance: 0.25, obsFreq: 0.48, skyTop: 0x0ea5e9, skyBot: 0xe0f2fe, fog: 0xbae6fd, ground: 0x475569, track: 0x334155, rail: 0xe2e8f0, ambient: 0xf8fafc, dir: 0xffffff, night: false, weather: 'none', trainCol: 0x06b6d4, trainStripe: 0xffffff, prop: 'metro', reward: 200, music: { bpm: 124, root: 62, scale: [0,2,4,7,9], wave: 'triangle' } },
  { id: 3, name: "Industrial Railway Zone", sub: "Steel foundries & freight yards", target: 900, baseSpd: 22, maxSpd: 38, trainFreq: 0.42, movingChance: 0.3, obsFreq: 0.52, skyTop: 0x78350f, skyBot: 0xfdba74, fog: 0xd97706, ground: 0x44403c, track: 0x292524, rail: 0xa8a29e, ambient: 0xfef3c7, dir: 0xfbbf24, night: false, weather: 'embers', trainCol: 0xb45309, trainStripe: 0xf59e0b, prop: 'industrial', reward: 250, music: { bpm: 126, root: 55, scale: [0,3,5,7,10], wave: 'sawtooth' } },
  { id: 4, name: "Night City", sub: "Midnight lights & late-night expresses", target: 1000, baseSpd: 23, maxSpd: 40, trainFreq: 0.44, movingChance: 0.35, obsFreq: 0.54, skyTop: 0x020617, skyBot: 0x1e1b4b, fog: 0x0f172a, ground: 0x1e293b, track: 0x0f172a, rail: 0x94a3b8, ambient: 0x6366f1, dir: 0x818cf8, night: true, weather: 'stars', trainCol: 0x4f46e5, trainStripe: 0x38bdf8, prop: 'city_night', reward: 300, music: { bpm: 128, root: 57, scale: [0,2,3,7,8], wave: 'sawtooth' } },
  { id: 5, name: "Snow Mountain Railway", sub: "Alpine peaks & frosty rails", target: 1100, baseSpd: 24, maxSpd: 41, trainFreq: 0.45, movingChance: 0.35, obsFreq: 0.55, skyTop: 0x0284c7, skyBot: 0xf0f9ff, fog: 0xe0f2fe, ground: 0xe2e8f0, track: 0x94a3b8, rail: 0xf8fafc, ambient: 0xe0f2fe, dir: 0xffffff, night: false, weather: 'snow', trainCol: 0xdc2626, trainStripe: 0xffffff, prop: 'pine', reward: 350, music: { bpm: 122, root: 64, scale: [0,2,4,7,11], wave: 'sine' } },
  { id: 6, name: "Desert Railway", sub: "Canyon dunes & blazing sun", target: 1200, baseSpd: 25, maxSpd: 42, trainFreq: 0.46, movingChance: 0.4, obsFreq: 0.56, skyTop: 0xea580c, skyBot: 0xfef08a, fog: 0xfdba74, ground: 0xd97706, track: 0x92400e, rail: 0xfde68a, ambient: 0xfef3c7, dir: 0xfef08a, night: false, weather: 'sand', trainCol: 0x78350f, trainStripe: 0xfacc15, prop: 'cactus', reward: 400, music: { bpm: 128, root: 58, scale: [0,1,4,5,7,8,10], wave: 'triangle' } },
  { id: 7, name: "Tropical Jungle", sub: "Emerald canopy & misty viaducts", target: 1300, baseSpd: 25, maxSpd: 43, trainFreq: 0.48, movingChance: 0.4, obsFreq: 0.58, skyTop: 0x059669, skyBot: 0xa7f3d0, fog: 0x6ee7b7, ground: 0x15803d, track: 0x3f6212, rail: 0xbef264, ambient: 0xd1fae5, dir: 0xfef9c3, night: false, weather: 'rain', trainCol: 0x16a34a, trainStripe: 0xfacc15, prop: 'jungle', reward: 450, music: { bpm: 126, root: 60, scale: [0,2,4,7,9], wave: 'triangle' } },
  { id: 8, name: "Beachside Railway", sub: "Ocean boardwalk & coastal breeze", target: 1400, baseSpd: 26, maxSpd: 44, trainFreq: 0.48, movingChance: 0.42, obsFreq: 0.58, skyTop: 0x0284c7, skyBot: 0x7dd3fc, fog: 0xbae6fd, ground: 0xfde047, track: 0xca8a04, rail: 0xfef9c3, ambient: 0xffffff, dir: 0xfffbeb, night: false, weather: 'none', trainCol: 0x0ea5e9, trainStripe: 0xf43f5e, prop: 'palm', reward: 500, music: { bpm: 125, root: 65, scale: [0,2,4,7,9], wave: 'sine' } },
  { id: 9, name: "Ancient Temple Tracks", sub: "Mossy ruins & stone monoliths", target: 1500, baseSpd: 27, maxSpd: 45, trainFreq: 0.5, movingChance: 0.45, obsFreq: 0.6, skyTop: 0x312e81, skyBot: 0xf59e0b, fog: 0xb45309, ground: 0x57534e, track: 0x44403c, rail: 0xd6d3d1, ambient: 0xfde68a, dir: 0xfbbf24, night: false, weather: 'embers', trainCol: 0x78716c, trainStripe: 0x10b981, prop: 'temple', reward: 550, music: { bpm: 130, root: 57, scale: [0,2,3,5,7,8,10], wave: 'triangle' } },
  { id: 10, name: "Futuristic Neon City", sub: "Cybernetic skyways & holo-trains", target: 1650, baseSpd: 28, maxSpd: 47, trainFreq: 0.52, movingChance: 0.48, obsFreq: 0.62, skyTop: 0x090d16, skyBot: 0x4c1d95, fog: 0x2e1065, ground: 0x0f172a, track: 0x1e1b4b, rail: 0x00f5d4, ambient: 0xa855f7, dir: 0x00f5d4, night: true, weather: 'neon', trainCol: 0xec4899, trainStripe: 0x00f5d4, prop: 'neon', reward: 650, music: { bpm: 134, root: 59, scale: [0,3,5,7,10], wave: 'sawtooth' } },
  { id: 11, name: "Tokyo Railway", sub: "Shinkansen speed & sakura nights", target: 1750, baseSpd: 29, maxSpd: 48, trainFreq: 0.54, movingChance: 0.52, obsFreq: 0.63, skyTop: 0x1e1b4b, skyBot: 0xf472b6, fog: 0x831843, ground: 0x1f2937, track: 0x111827, rail: 0xf9a8d4, ambient: 0xfbcfe8, dir: 0xf472b6, night: true, weather: 'neon', trainCol: 0xf8fafc, trainStripe: 0xec4899, prop: 'tokyo', reward: 700, music: { bpm: 136, root: 61, scale: [0,1,5,7,8], wave: 'triangle' } },
  { id: 12, name: "London Underground", sub: "Historic brick tunnels & tube lines", target: 1850, baseSpd: 29, maxSpd: 49, trainFreq: 0.55, movingChance: 0.5, obsFreq: 0.64, skyTop: 0x18181b, skyBot: 0x3f3f46, fog: 0x27272a, ground: 0x27272a, track: 0x18181b, rail: 0xa1a1aa, ambient: 0xfef3c7, dir: 0xfde047, night: true, weather: 'none', trainCol: 0xdc2626, trainStripe: 0x1d4ed8, prop: 'london', reward: 750, music: { bpm: 132, root: 55, scale: [0,2,3,5,7,9,10], wave: 'square' } },
  { id: 13, name: "New York Subway", sub: "Steel girders & express uptown", target: 1950, baseSpd: 30, maxSpd: 50, trainFreq: 0.56, movingChance: 0.55, obsFreq: 0.65, skyTop: 0x0f172a, skyBot: 0x334155, fog: 0x1e293b, ground: 0x334155, track: 0x1e293b, rail: 0xcbd5e1, ambient: 0xe2e8f0, dir: 0xfacc15, night: true, weather: 'none', trainCol: 0x94a3b8, trainStripe: 0x2563eb, prop: 'nyc', reward: 800, music: { bpm: 135, root: 58, scale: [0,3,5,6,7,10], wave: 'sawtooth' } },
  { id: 14, name: "Paris Railway", sub: "Romantic boulevards & iron arches", target: 2050, baseSpd: 31, maxSpd: 51, trainFreq: 0.56, movingChance: 0.55, obsFreq: 0.65, skyTop: 0x4c1d95, skyBot: 0xfb7185, fog: 0xbe185d, ground: 0x334155, track: 0x1e293b, rail: 0xfde68a, ambient: 0xfecdd3, dir: 0xfda4af, night: false, weather: 'none', trainCol: 0x1d4ed8, trainStripe: 0xfacc15, prop: 'paris', reward: 850, music: { bpm: 128, root: 60, scale: [0,2,4,5,7,9,11], wave: 'sine' } },
  { id: 15, name: "Dubai Metro", sub: "Golden spires & driverless luxury", target: 2150, baseSpd: 32, maxSpd: 52, trainFreq: 0.58, movingChance: 0.58, obsFreq: 0.66, skyTop: 0x0369a1, skyBot: 0xfef08a, fog: 0xfde047, ground: 0xe7e5e4, track: 0xa8a29e, rail: 0xfacc15, ambient: 0xffffff, dir: 0xfef08a, night: false, weather: 'sand', trainCol: 0xf8fafc, trainStripe: 0xf59e0b, prop: 'dubai', reward: 950, music: { bpm: 134, root: 62, scale: [0,1,4,5,7,8,11], wave: 'triangle' } },
  { id: 16, name: "Haunted Railway", sub: "Eerie fog & phantom locomotives", target: 2250, baseSpd: 32, maxSpd: 53, trainFreq: 0.6, movingChance: 0.6, obsFreq: 0.68, skyTop: 0x05050a, skyBot: 0x3b0764, fog: 0x1e1b4b, ground: 0x18181b, track: 0x09090b, rail: 0x22c55e, ambient: 0xa855f7, dir: 0x4ade80, night: true, weather: 'stars', trainCol: 0x3b0764, trainStripe: 0x4ade80, prop: 'haunted', reward: 1050, music: { bpm: 138, root: 54, scale: [0,1,3,6,7,8,11], wave: 'sawtooth' } },
  { id: 17, name: "Volcano Railway", sub: "Molten magma & obsidian bridges", target: 2350, baseSpd: 33, maxSpd: 54, trainFreq: 0.6, movingChance: 0.62, obsFreq: 0.7, skyTop: 0x450a0a, skyBot: 0xf97316, fog: 0x7c2d12, ground: 0x1c1917, track: 0x0c0a09, rail: 0xf97316, ambient: 0xfdba74, dir: 0xf97316, night: true, weather: 'embers', trainCol: 0x991b1b, trainStripe: 0xfacc15, prop: 'volcano', reward: 1150, music: { bpm: 142, root: 52, scale: [0,1,4,5,7,8,10], wave: 'sawtooth' } },
  { id: 18, name: "Underwater Fantasy World", sub: "Coral tunnels & bioluminescent rails", target: 2450, baseSpd: 34, maxSpd: 55, trainFreq: 0.62, movingChance: 0.62, obsFreq: 0.7, skyTop: 0x082f49, skyBot: 0x06b6d4, fog: 0x0e7490, ground: 0x0f766e, track: 0x115e59, rail: 0x5eead4, ambient: 0x67e8f9, dir: 0x22d3ee, night: true, weather: 'bubbles', trainCol: 0x0284c7, trainStripe: 0x5eead4, prop: 'coral', reward: 1250, music: { bpm: 132, root: 64, scale: [0,2,4,6,7,9,11], wave: 'sine' } },
  { id: 19, name: "Space Railway", sub: "Zero-G asteroid belt & starlight", target: 2600, baseSpd: 35, maxSpd: 57, trainFreq: 0.64, movingChance: 0.65, obsFreq: 0.72, skyTop: 0x000000, skyBot: 0x1e1b4b, fog: 0x090d16, ground: 0x1e293b, track: 0x0f172a, rail: 0x38bdf8, ambient: 0x93c5fd, dir: 0xe0f2fe, night: true, weather: 'stars', trainCol: 0xf8fafc, trainStripe: 0x6366f1, prop: 'space', reward: 1400, music: { bpm: 144, root: 60, scale: [0,2,4,7,9], wave: 'triangle' } },
  { id: 20, name: "Ultimate Challenge World", sub: "Boss Stage • Hyper-speed gauntlets", target: 3000, baseSpd: 37, maxSpd: 62, trainFreq: 0.68, movingChance: 0.72, obsFreq: 0.76, skyTop: 0x09090b, skyBot: 0x991b1b, fog: 0x450a0a, ground: 0x18181b, track: 0x09090b, rail: 0xffbe0b, ambient: 0xfca5a5, dir: 0xffbe0b, night: true, weather: 'embers', trainCol: 0x18181b, trainStripe: 0xffbe0b, prop: 'boss', reward: 2500, music: { bpm: 150, root: 57, scale: [0,1,3,5,7,8,10], wave: 'sawtooth' } }
];

export const CHARACTERS = [
  {
    id: 'kai', name: 'Kai', role: 'Urban Track Runner', cost: 0,
    skins: [
      { id: 'red', name: 'Street Red', body: 0xef4444, accent: 0xfacc15, pants: 0x1e293b, hat: 0xef4444 },
      { id: 'cobalt', name: 'Cobalt Dash', body: 0x2563eb, accent: 0x38bdf8, pants: 0x0f172a, hat: 0x1d4ed8 },
      { id: 'gold', name: 'Solar Gold', body: 0xf59e0b, accent: 0xffffff, pants: 0x292524, hat: 0xd97706 }
    ]
  },
  {
    id: 'nova', name: 'Nova', role: 'Cyber Skater', cost: 500,
    skins: [
      { id: 'cyan', name: 'Neon Cyan', body: 0x06b6d4, accent: 0xf472b6, pants: 0x18181b, hat: 0x22d3ee },
      { id: 'magenta', name: 'Magenta Pulse', body: 0xec4899, accent: 0x00f5d4, pants: 0x09090b, hat: 0xdb2777 },
      { id: 'void', name: 'Stealth Void', body: 0x334155, accent: 0xa855f7, pants: 0x020617, hat: 0x475569 }
    ]
  },
  {
    id: 'bramble', name: 'Bramble', role: 'Jungle Explorer', cost: 1200,
    skins: [
      { id: 'olive', name: 'Safari Olive', body: 0x65a30d, accent: 0xfde047, pants: 0x78350f, hat: 0x4d7c0f },
      { id: 'jaguar', name: 'Jaguar Gold', body: 0xd97706, accent: 0x1c1917, pants: 0x451a03, hat: 0xb45309 },
      { id: 'emerald', name: 'Emerald Spirit', body: 0x10b981, accent: 0x6ee7b7, pants: 0x064e3b, hat: 0x059669 }
    ]
  },
  {
    id: 'frosty', name: 'Frosty', role: 'Alpine Snowboarder', cost: 2500,
    skins: [
      { id: 'glacier', name: 'Glacier Blue', body: 0x38bdf8, accent: 0xffffff, pants: 0x1e3a8a, hat: 0x0284c7 },
      { id: 'parka', name: 'Crimson Parka', body: 0xe11d48, accent: 0xfef08a, pants: 0x1e293b, hat: 0xbe123c },
      { id: 'aurora', name: 'Aurora', body: 0x8b5cf6, accent: 0x2dd4bf, pants: 0x1e1b4b, hat: 0x7c3aed }
    ]
  },
  {
    id: 'vega', name: 'Vega', role: 'Astro Pilot', cost: 4500,
    skins: [
      { id: 'starlight', name: 'Starlight White', body: 0xf8fafc, accent: 0x3b82f6, pants: 0xcbd5e1, hat: 0xe2e8f0 },
      { id: 'nebula', name: 'Nebula Purple', body: 0x9333ea, accent: 0xf43f5e, pants: 0x3b0764, hat: 0x7e22ce },
      { id: 'supernova', name: 'Supernova', body: 0xf97316, accent: 0xfacc15, pants: 0x431407, hat: 0xea580c }
    ]
  },
  {
    id: 'shadow', name: 'Shadow', role: 'Phantom Ninja', cost: 8000,
    skins: [
      { id: 'midnight', name: 'Midnight', body: 0x18181b, accent: 0xef4444, pants: 0x09090b, hat: 0x27272a },
      { id: 'bloodmoon', name: 'Blood Moon', body: 0x991b1b, accent: 0xfca5a5, pants: 0x18181b, hat: 0x7f1d1d },
      { id: 'cyberoni', name: 'Cyber Oni', body: 0x312e81, accent: 0x00f5d4, pants: 0x0f172a, hat: 0x4338ca }
    ]
  }
];

export const POWERUP_META = {
  jetpack:    { name: 'Jetpack',       ico: '🚀', color: 0xf97316, baseDur: 7,  desc: 'Fly high above trains & collect sky coins' },
  sneakers:   { name: 'Super Sneakers',ico: '👟', color: 0x22c55e, baseDur: 10, desc: 'Jump 55% higher over tall obstacles' },
  magnet:     { name: 'Coin Magnet',   ico: '🧲', color: 0x06b6d4, baseDur: 10, desc: 'Automatically pull nearby coins to you' },
  multiplier: { name: '2X Multiplier', ico: '✨', color: 0xfacc15, baseDur: 10, desc: 'Double all coin & score gains' },
  hoverboard: { name: 'Hoverboard',    ico: '🛹', color: 0xec4899, baseDur: 15, desc: 'Surf the rails & survive 1 crash' },
  shield:     { name: 'Energy Shield', ico: '🛡️', color: 0x3b82f6, baseDur: 12, desc: 'Force-field absorbs 1 collision' }
};

export const DAILY_REWARDS = [
  { day: 1, coins: 150, boards: 1, label: '150 Coins + 1 Board' },
  { day: 2, coins: 250, boards: 1, label: '250 Coins + 1 Board' },
  { day: 3, coins: 400, boards: 2, label: '400 Coins + 2 Boards' },
  { day: 4, coins: 600, boards: 2, label: '600 Coins + 2 Boards' },
  { day: 5, coins: 850, boards: 3, label: '850 Coins + 3 Boards' },
  { day: 6, coins: 1200, boards: 3, label: '1200 Coins + 3 Boards' },
  { day: 7, coins: 2500, boards: 5, label: '2500 Coins + 5 Boards' }
];
