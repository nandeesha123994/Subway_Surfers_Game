const SAVE_KEY = 'rail_rush_3d_save_v1';

export function defaultSave() {
  return {
    coins: 250,
    highScore: 0,
    bestDistance: 0,
    unlockedLevels: 1,
    completedLevels: [],
    selectedLevel: 1,
    unlockedChars: ['kai'],
    selectedChar: 'kai',
    unlockedSkins: { kai: ['red'] },
    selectedSkin: { kai: 'red' },
    powerupLevels: { jetpack: 1, sneakers: 1, magnet: 1, multiplier: 1, hoverboard: 1, shield: 1 },
    hoverboards: 3,
    missions: [
      { id: 'm_coins', title: 'Coin Collector', desc: 'Collect 500 coins', target: 500, prog: 0, reward: 300, claimed: false, type: 'coins' },
      { id: 'm_dist',  title: 'Marathon Runner', desc: 'Run 2,000 meters total', target: 2000, prog: 0, reward: 400, claimed: false, type: 'dist' },
      { id: 'm_trains',title: 'Train Dodger', desc: 'Dodge 20 trains', target: 20, prog: 0, reward: 350, claimed: false, type: 'trains' },
      { id: 'm_jet',   title: 'Sky High', desc: 'Use a Jetpack power-up', target: 1, prog: 0, reward: 250, claimed: false, type: 'jetpack' },
      { id: 'm_clean', title: 'Clean Run', desc: 'Complete any world without crashing', target: 1, prog: 0, reward: 500, claimed: false, type: 'clean' }
    ],
    achievements: [
      { id: 'a_world5', title: 'Alpine Explorer', desc: 'Unlock World 5', target: 5, prog: 1, reward: 400, claimed: false },
      { id: 'a_world10',title: 'Cyber Sprinter', desc: 'Unlock World 10', target: 10, prog: 1, reward: 800, claimed: false },
      { id: 'a_world20',title: 'Master of the Rails', desc: 'Unlock World 20', target: 20, prog: 1, reward: 2000, claimed: false },
      { id: 'a_chars3', title: 'Squad Goals', desc: 'Unlock 3 Runners', target: 3, prog: 1, reward: 600, claimed: false }
    ],
    daily: { lastDate: '', streak: 0 },
    leaderboard: [
      { name: 'Kai (Pro)', score: 4200, world: 'Night City', dist: 950 },
      { name: 'Nova', score: 2800, world: 'Modern Metro City', dist: 720 },
      { name: 'Bramble', score: 1500, world: 'City Railway Station', dist: 480 }
    ],
    settings: { musicVol: 0.45, sfxVol: 0.7, muted: false, quality: 'high', shake: true }
  };
}

export function loadSave() {
  let save = defaultSave();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      save = Object.assign(defaultSave(), parsed);
      save.settings = Object.assign(defaultSave().settings, parsed.settings || {});
      save.powerupLevels = Object.assign(defaultSave().powerupLevels, parsed.powerupLevels || {});
    }
  } catch (e) {}
  return save;
}

export function writeSave(save) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch (e) {}
}
