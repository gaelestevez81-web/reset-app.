'use strict';
/* =========================================================
   RESET — calm daily wellness companion
   Vanilla JS, no build step. All data stays on the device.
   ========================================================= */

/* ---------- utilities ---------- */
const KEY = 'reset-app-v5';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pad = n => String(n).padStart(2, '0');
const dk = (d = new Date()) => { d = new Date(d); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const pd = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addD = (k, n) => { const d = pd(k); d.setDate(d.getDate() + n); return dk(d); };
const TODAY = () => dk();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (k, o = { weekday: 'short', day: 'numeric', month: 'short' }) => pd(k).toLocaleDateString('en-GB', o);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sum = a => a.reduce((x, y) => x + y, 0);
const avg = a => a.length ? sum(a) / a.length : 0;
const daysBack = (n, end = TODAY()) => Array.from({ length: n }, (_, i) => addD(end, i - n + 1));
const dow = k => pd(k).getDay();
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const val = s => ($(s)?.value ?? '');
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : (/(ch|sh|s|x)$/.test(w) ? 'es' : 's')}`;
const relDay = k => {
  if (!k) return 'Anytime';
  const t = TODAY();
  if (k === t) return 'Today';
  if (k === addD(t, 1)) return 'Tomorrow';
  if (k === addD(t, -1)) return 'Yesterday';
  return fmt(k);
};
const hours = h => { const H = Math.floor(h), M = Math.round((h - H) * 60); return !H ? `${M}m` : M ? `${H}h ${M}m` : `${H}h`; };

/* ---------- icons ---------- */
const svg = (p, fill) => `<svg viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="${fill ? 'none' : 'currentColor'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
  home: svg('<path d="M3.5 10.5 12 3.5l8.5 7V19a1.5 1.5 0 0 1-1.5 1.5h-4v-6h-6v6H5A1.5 1.5 0 0 1 3.5 19z"/>'),
  plan: svg('<rect x="3.5" y="4.5" width="17" height="16" rx="3.5"/><path d="M3.5 9.5h17M8 2.8v3.4M16 2.8v3.4M9 15l2 2 4-4"/>'),
  health: svg('<path d="M12 20s-7.5-4.4-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.6 12 20 12 20z"/>'),
  growth: svg('<path d="M12 21v-8.5"/><path d="M12 12.5C12 8.4 9 5.5 4.5 5.5c0 4.3 3 7 7.5 7z"/><path d="M12 14.5c0-4.1 3-7 7.5-7 0 4.3-3 7-7.5 7z"/>'),
  progress: svg('<path d="M4 20h16"/><path d="M7 16v-4M12 16V6M17 16v-7"/>'),
  profile: svg('<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.4-3.6 4.2-5.5 7.5-5.5s6.1 1.9 7.5 5.5"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  check: svg('<path d="M5 12.5l4.2 4.2L19 7"/>'),
  left: svg('<path d="M15 5l-7 7 7 7"/>'),
  right: svg('<path d="M9 5l7 7-7 7"/>'),
  x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  drop: svg('<path d="M12 3.2s6.3 6.8 6.3 11.3a6.3 6.3 0 0 1-12.6 0C5.7 10 12 3.2 12 3.2z"/>'),
  dropFill: svg('<path d="M12 2.5s7 7.4 7 12.2a7 7 0 0 1-14 0C5 9.9 12 2.5 12 2.5z"/>', true),
  moon: svg('<path d="M19.5 14.6A8 8 0 1 1 9.4 4.5a6.5 6.5 0 0 0 10.1 10.1z"/>'),
  move: svg('<path d="M3 12h3.5l2.8-7 5 14 2.8-7H21"/>'),
  smile: svg('<circle cx="12" cy="12" r="8.5"/><path d="M8.7 14.3c.9 1.2 2 1.8 3.3 1.8s2.4-.6 3.3-1.8M9 9.6h.01M15 9.6h.01"/>'),
  food: svg('<path d="M6.5 3v7a2 2 0 0 0 2 2v9M10.5 3v7M6.5 3v0M17.5 21V3c-2.2 1-3.3 3.6-3.3 7.2 0 1.6 1 2.8 3.3 2.8"/>'),
  wind: svg('<path d="M3 8.5h10.5a2.75 2.75 0 1 0-2.7-3.2M3 15.5h14a2.75 2.75 0 1 1-2.7 3.2M3 12h6"/>'),
  book: svg('<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5zM5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/>'),
  pen: svg('<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>'),
  play: svg('<path d="M8 5.5v13l10.5-6.5z"/>', true),
  spark: svg('<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z"/>'),
  share: svg('<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v7.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V12"/>'),
  shuffle: svg('<path d="M4 7h3.5c4.5 0 4.5 10 9 10H20M4 17h3.5c1.5 0 2.5-1.1 3.3-2.6M13.2 9.6C14 8.1 15 7 16.5 7H20M17.5 4.5 20 7l-2.5 2.5M17.5 14.5 20 17l-2.5 2.5"/>'),
  edit: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
  target: svg('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>'),
};

/* ---------- content (original copy) ---------- */
const QUOTES = [
  'Small steps, taken daily, become the path.',
  'You don’t have to do it all. Just do the next kind thing.',
  'Rest is part of the work.',
  'Progress, not perfection.',
  'Every day is a fresh page. Write gently.',
  'Your pace is the right pace.',
  'Show up for yourself the way you show up for others.',
  'Consistency is a quiet kind of courage.',
  'Breathe first. Then begin.',
  'Little by little, a little becomes a lot.',
  'You are allowed to start again — as many times as you need.',
  'Care for your body like it’s the only home you’ll ever have.',
  'Done with love beats done perfectly.',
  'One good choice makes the next one easier.',
  'Slow is smooth, and smooth is steady.',
  'Today, choose what future-you will thank you for.',
  'Make space for what matters.',
  'Celebrate the small wins. They add up.',
  'Water, movement, rest, kindness. Repeat.',
  'You’re not behind. You’re on your way.',
];
const PROMPTS = [
  'What would make today feel meaningful?',
  'What is one thing you are proud of this week?',
  'What drained your energy recently — and what restored it?',
  'Describe a small moment that made you smile today.',
  'What are you ready to let go of?',
  'How did you take care of yourself today?',
  'What does your ideal ordinary day look like?',
  'What is something you learned about yourself lately?',
  'Who made a difference in your life this week, and how?',
  'What is one habit you want to strengthen, and why?',
  'What are you looking forward to?',
  'If your body could talk, what would it ask you for?',
  'Write about a challenge you handled better than you expected.',
  'What does “enough” look like for you right now?',
  'What would you tell a friend who felt the way you feel today?',
  'Which part of your routine feels most like “you”?',
  'Name three things that went well today and why.',
  'What boundary would make your life easier?',
  'Where did you feel most at peace this week?',
  'What is a dream you have quietly been carrying?',
];
const dayNum = k => Math.floor(pd(k).getTime() / 864e5);
const quoteFor = k => QUOTES[dayNum(k) % QUOTES.length];
const promptFor = (k, shift = 0) => PROMPTS[(dayNum(k) + shift) % PROMPTS.length];

const MOODS = [
  { v: 1, e: '😞', t: 'Low' }, { v: 2, e: '😕', t: 'Meh' }, { v: 3, e: '😐', t: 'Okay' },
  { v: 4, e: '🙂', t: 'Good' }, { v: 5, e: '😄', t: 'Great' },
];
const SLEEPQ = ['😫', '😴', '😐', '🙂', '🤩'];
const OLD_HCOLORS = ['#5B7B6A', '#5E9BC4', '#8A80C2', '#D4855A', '#CF9E3E', '#B0789A', '#4F9A94', '#C0574B'];
const HCOLORS = ['#7A9E68', '#7FA8B8', '#9B94BC', '#C99B6E', '#C9A867', '#A98A9C', '#6FA39A', '#C08478'];
const EMOJIS = ['💧', '🥤', '🍵', '☕', '🍎', '🥗', '🥦', '🍳', '🥑', '🍌', '🍽️', '🚫',
  '🚶', '🏃', '💪', '🧘', '🤸', '🚴', '🏊', '🏋️', '🥾', '🧗', '💃', '⚽',
  '😴', '🛏️', '🌙', '☀️', '🌅', '⏰', '📵', '📱', '💻', '🧠', '📖', '📚',
  '✍️', '📝', '🎓', '🗣️', '🌍', '🎵', '🎤', '🎸', '🎹', '🎨', '📷', '🧶',
  '🙏', '❤️', '😊', '🧴', '🦷', '🚿', '💊', '🌿', '🌸', '🌱', '🌳', '🕯️',
  '🧹', '🧺', '🛒', '💰', '📈', '🗓️', '✅', '🎯', '⭐', '🔥', '✨', '🎁',
  '🐾', '🐕', '🐈', '👨‍👩‍👧', '📞', '💌', '🤝', '🏠', '🚗', '✈️', '🧳', '🎬'];
const ACTIVITIES = [['walk', '🚶', 'Walk'], ['run', '🏃', 'Run'], ['yoga', '🧘', 'Yoga'], ['strength', '💪', 'Strength'], ['cycle', '🚴', 'Cycling'], ['dance', '💃', 'Dance'], ['stretch', '🤸', 'Stretch'], ['other', '✨', 'Other']];
const AREAS = [['health', '💪', 'Health', '#C99B6E'], ['mind', '🧠', 'Mind', '#9B94BC'], ['work', '💼', 'Work', '#6E9AAA'], ['love', '❤️', 'Relationships', '#C08478'], ['money', '💰', 'Money', '#C9A867'], ['personal', '🌱', 'Personal', '#7A9E68']];
const area = id => AREAS.find(a => a[0] === id) || AREAS[5];
const MEALS = [['breakfast', '🥣', 'Breakfast'], ['lunch', '🥗', 'Lunch'], ['dinner', '🍲', 'Dinner'], ['snacks', '🍎', 'Snacks']];
const ROUTINE_META = { morning: ['☀️', 'Morning'], day: ['🌤️', 'Day'], evening: ['🌙', 'Evening'] };
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
const DAY_LETTER = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/* ---------- state ---------- */
function fresh() {
  const t = TODAY();
  const step = (title, mins) => ({ id: uid(), title, mins });
  return {
    v: 7, created: t,
    profile: { name: '', waterGoal: 8, sleepGoal: 8, moveGoal: 30, kcalGoal: 2000, proteinGoal: 90, carbGoal: 230, fatGoal: 70, waterUnit: 'glasses', glassMl: 250, waterGoalMl: 2000, fastPlan: '16:8', equip: 'body', home: null, healthOrder: null, healthHidden: [], theme: 'auto', accent: 'sage', onboarded: false },
    tasks: [], habits: [], habitLog: {},
    routines: {
      morning: [step('Glass of water', 1), step('Gentle stretch', 5), step('Set today’s intention', 2), step('Make the bed', 2)],
      day: [step('Midday walk', 15), step('Lunch away from screens', 20), step('Three deep breaths', 1)],
      evening: [step('Tidy up for 10 minutes', 10), step('Write in journal', 5), step('Screens off', 0), step('Read before sleep', 15)],
    },
    routineLog: {}, goals: [], water: {}, sleep: {}, moves: [], meals: {}, mood: {},
    journal: [], gratitude: {}, intention: {}, reading: [], vision: [], breaths: {},
    waterMl: {}, fasts: [], steps: {}, bodyLog: [], body: { sex: '', birthYear: '', heightCm: '', activity: 'light', goal: 'maintain' }, healthSync: null,
    food: {}, foodRecent: [], mealPlan: {}, recipes: [], shopping: [], workouts: [], workoutLog: [], mobilityLog: [], practiceLog: [], selfcare: {},
    learning: [], courses: [], resources: [], readLog: [], affirmations: [], affFav: [], reframes: [], projects: [], ideas: [], skillsDone: [], skillNotes: [],
  };
}
const guessEmoji = t => {
  t = (t || '').toLowerCase();
  const map = [['water', '💧'], ['walk', '🚶'], ['run', '🏃'], ['workout', '💪'], ['gym', '💪'], ['move', '🤸'], ['stretch', '🤸'], ['read', '📖'], ['sleep', '😴'], ['medit', '🧘'], ['yoga', '🧘'], ['journal', '✍️'], ['write', '✍️'], ['sing', '🎤'], ['music', '🎵'], ['eat', '🥗'], ['fruit', '🍎'], ['phone', '📵'], ['pray', '🙏'], ['grat', '🙏'], ['clean', '🧹'], ['dog', '🐾']];
  return (map.find(([k]) => t.includes(k)) || [0, '✨'])[1];
};
function migrateOld(s) {
  let old = null;
  for (const k of ['reset-v3', 'reset-v2', 'reset-v1']) { try { old = JSON.parse(localStorage.getItem(k)); } catch (e) { } if (old) break; }
  if (!old) return false;
  try {
    (old.tasks || []).forEach(t => t && (t.t || t.title) && s.tasks.push({ id: uid(), title: t.t || t.title, date: t.date || '', time: '', priority: 'medium', note: '', done: !!t.done, created: TODAY() }));
    (old.habits || []).forEach((h, i) => {
      if (!h || !(h.t || h.title)) return;
      const id = uid(), hist = h.history || {};
      const dates = Object.keys(hist).filter(d => hist[d]).sort();
      dates.forEach(d => { (s.habitLog[d] = s.habitLog[d] || []).push(id); });
      s.habits.push({ id, title: h.t || h.title, emoji: guessEmoji(h.t || h.title), color: HCOLORS[i % HCOLORS.length], days: h.freq === 'Weekly' && h.days?.length ? h.days : [0, 1, 2, 3, 4, 5, 6], created: dates[0] && dates[0] < TODAY() ? dates[0] : TODAY() });
    });
    (old.goals || []).forEach(g => g && (g.t || g.title) && s.goals.push({ id: uid(), title: g.t || g.title, area: 'personal', deadline: '', steps: [], done: false, created: TODAY() }));
    const rec = old.records || {};
    (rec['Growth:Journal'] || []).forEach(r => s.journal.push({ id: uid(), date: r.date || TODAY(), prompt: '', text: [r.t, r.detail].filter(Boolean).join('\n\n') }));
    (rec['Growth:Vision Board'] || []).forEach((r, i) => s.vision.push({ id: uid(), text: r.t, area: AREAS[i % AREAS.length][0] }));
    if (rec['Profile:Personal Information']?.[0]?.t) s.profile.name = rec['Profile:Personal Information'][0].t;
  } catch (e) { console.warn('migration', e); }
  return true;
}
function seedHabits(s) {
  [['🚶', 'Move for 20 minutes'], ['🧘', 'Stretch'], ['📖', 'Read 10 pages']].forEach(([e, t], i) =>
    s.habits.push({ id: uid(), title: t, emoji: e, color: HCOLORS[i + 1], days: [0, 1, 2, 3, 4, 5, 6], created: TODAY() }));
}
function load() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
  if (!s || typeof s !== 'object') {
    s = fresh();
    if (!migrateOld(s) || !s.habits.length) { if (!s.habits.length) seedHabits(s); }
  }
  const f = fresh();
  for (const k in f) if (s[k] === undefined) s[k] = f[k];
  s.profile = { ...f.profile, ...s.profile };
  s.routines = { ...f.routines, ...s.routines };
  if ((s.v || 5) < 6) {
    s.habits.forEach(h => { const i = OLD_HCOLORS.indexOf(h.color); if (i >= 0) h.color = HCOLORS[i]; });
    Object.entries(s.meals || {}).forEach(([k, m]) => { MEALS.forEach(([id]) => { if ((m[id] || '').trim()) { const d = s.food[k] = s.food[k] || {}; (d[id] = d[id] || []).push({ id: uid(), name: m[id].trim(), kcal: 0, p: 0, c: 0, f: 0 }); } }); if (m.feel) (s.food[k] = s.food[k] || {}).feel = m.feel; });
    s.v = 6;
  }
  if ((s.v || 5) < 7) {
    if (!Object.keys(s.waterMl || {}).length) { s.waterMl = {}; Object.entries(s.water || {}).forEach(([k, v]) => { s.waterMl[k] = (+v || 0) * 250; }); }
    s.profile.waterGoalMl = (+s.profile.waterGoal || 8) * 250;
    s.body = { ...f.body, ...(s.body || {}) };
    s.v = 7;
  }
  return s;
}
let S = load();
let saveT = null;
function save() { clearTimeout(saveT); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Could not save — storage is full'); } }
function saveSoon() { clearTimeout(saveT); saveT = setTimeout(save, 350); }
function commit() { save(); render(); }
addEventListener('pagehide', save);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else render(); });

/* ---------- domain helpers ---------- */
const sched = (h, k) => h.days.includes(dow(k)) && k >= (h.created || '0');
const isDone = (h, k) => h.type === 'build' ? hCount(h, k) >= (+h.target || 1) : h.type === 'quit' ? hCount(h, k) <= (+h.target || 0) : h.type === 'auto' ? autoDone(h, k) : (S.habitLog[k] || []).includes(h.id);
const autoDone = (h, k) => h.auto === 'steps' ? (S.steps[k] || 0) >= (+h.target || 8000) : h.auto === 'water' ? wml(k) >= waterGoalMl() : h.auto === 'workout' ? (progDone(k) || S.workoutLog.some(l => l.date === k)) : false;
const habitsFor = k => S.habits.filter(h => sched(h, k));
function toggleHabit(id, k) {
  const a = S.habitLog[k] = S.habitLog[k] || [];
  const i = a.indexOf(id);
  if (i >= 0) a.splice(i, 1); else a.push(id);
  return i < 0;
}
function streak(h) {
  let k = TODAY(), n = 0;
  if (!isDone(h, k)) k = addD(k, -1);
  for (let i = 0; i < 1000 && k >= h.created; i++) {
    if (sched(h, k)) { if (isDone(h, k)) n++; else break; }
    k = addD(k, -1);
  }
  return n;
}
function bestStreak(h) {
  let best = 0, cur = 0, k = h.created, t = TODAY();
  for (let i = 0; i < 2000 && k <= t; i++) {
    if (sched(h, k)) { if (isDone(h, k)) { cur++; best = Math.max(best, cur); } else if (k !== t) cur = 0; }
    k = addD(k, 1);
  }
  return best;
}
const tasksOn = k => S.tasks.filter(x => x.date === k);
const routineDone = (rk, k) => (S.routineLog[k]?.[rk]) || [];
const currentRoutine = () => { const h = new Date().getHours(); return h < 11 ? 'morning' : h < 17 ? 'day' : 'evening'; };
const moveMins = k => sum(S.moves.filter(m => m.date === k).map(m => +m.mins || 0));
function dayScore(k) {
  const hs = habitsFor(k), ts = tasksOn(k);
  const done = hs.filter(h => isDone(h, k)).length + ts.filter(t => t.done).length + Math.min(1, (+S.waterMl[k] || 0) / (+S.profile.waterGoalMl || 2000));
  const total = hs.length + ts.length + 1;
  return done / total;
}

/* ---------- theme ---------- */
const mq = matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const p = S.profile, dark = p.theme === 'dark' || (p.theme === 'auto' && mq.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.accent = p.accent || 'sage';
  $$('meta[name="theme-color"]').forEach(m => m.setAttribute('content', dark ? '#171A16' : '#EAE2D4'));
}
mq.addEventListener?.('change', applyTheme);

/* ---------- router ---------- */
const TABS = [['home', 'Home', I.home], ['plan', 'Plan', I.plan], ['health', 'Health', I.health], ['growth', 'Growth', I.growth], ['progress', 'Progress', I.progress], ['profile', 'Profile', I.profile]];
const route = () => { const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean); return { tab: p[0] || 'home', sub: p[1] || '', id: p[2] || '' }; };
const go = h => { location.hash = '#/' + h; };
let lastPath = '';
addEventListener('hashchange', () => { closeSheet(true); render(); });

const ui = { planSeg: 'tasks', taskFilter: 'today', routine: null, rEdit: false, calMonth: null, selDay: null, prange: 7, foodDay: null, writeId: null, promptShift: 0 };

function render() {
  applyTheme();
  const r = route();
  const path = r.tab + '/' + r.sub + '/' + r.id;
  const scr = $('#screen');
  const fn = SCREENS[r.tab] || SCREENS.home;
  scr.innerHTML = fn(r) + fabFor(r);
  if (path !== lastPath) {
    scr.classList.remove('enter'); void scr.offsetWidth; scr.classList.add('enter');
    window.scrollTo(0, 0);
    lastPath = path;
  }
  $('#tabbar').innerHTML = TABS.map(([id, label, ic]) => `<button class="tab ${r.tab === id ? 'on' : ''}" data-a="tab" data-to="${id}" aria-label="${label}"><span class="tic">${ic}</span><span>${label}</span></button>`).join('');
}

/* ---------- shared UI pieces ---------- */
function ring(pct, size = 116, stroke = 11, color = 'var(--accent)', label = '') {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, p = clamp(pct, 0, 1);
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--bg2)" stroke-width="${stroke}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${(c * (1 - p)).toFixed(2)}" opacity="${p > 0 ? 1 : 0}"/></svg><div class="ring-label">${label}</div></div>`;
}
const back = (to, label) => `<div class="topbar"><button class="backbtn" data-a="go" data-to="${to}">${I.left}${esc(label)}</button></div>`;
const head = (eyebrow, title, sub) => `${eyebrow ? `<div class="eyebrow">${eyebrow}</div>` : ''}<h1 class="title">${title}</h1>${sub ? `<p class="subtitle">${sub}</p>` : ''}`;
const emptyState = (e, t) => `<div class="empty"><div class="e">${e}</div>${t}</div>`;
const checkBtn = (on, a, attrs) => `<button class="check ${on ? 'on' : ''}" data-a="${a}" ${attrs} aria-label="Toggle">${I.check}</button>`;
const softOf = c => `color-mix(in srgb, ${c} 16%, var(--card))`;

function bars(vals, labels, { color = 'var(--accent)', goal = null, max = null, h = 130, fmtv = v => v } = {}) {
  const W = 320, H = h, pb = 20, pt = 14, n = vals.length;
  const mx = max || Math.max(goal || 0, ...vals, 1) * 1.08;
  const bw = W / n, barW = Math.min(24, bw * .62), ih = H - pt - pb;
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">`;
  vals.forEach((v, i) => {
    const x = i * bw + (bw - barW) / 2, bh = ih * (v / mx);
    s += `<rect x="${x}" y="${pt}" width="${barW}" height="${ih}" rx="${Math.min(7, barW / 2)}" fill="var(--bg2)"/>`;
    if (v > 0) s += `<rect x="${x}" y="${pt + ih - Math.max(bh, 4)}" width="${barW}" height="${Math.max(bh, 4)}" rx="${Math.min(7, barW / 2)}" fill="${color}"/>`;
    if (n <= 7 && v > 0) s += `<text x="${x + barW / 2}" y="${pt + ih - Math.max(bh, 4) - 4}" text-anchor="middle" style="font-weight:600;fill:var(--ink2)">${fmtv(v)}</text>`;
    if (n <= 14 || i % 5 === 0 || i === n - 1) s += `<text x="${x + barW / 2}" y="${H - 4}" text-anchor="middle">${labels[i]}</text>`;
  });
  if (goal) { const y = pt + ih * (1 - goal / mx); s += `<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="var(--ink2)" stroke-dasharray="3 5" stroke-width="1" opacity=".45"/>`; }
  return s + '</svg>';
}
function line(vals, labels, { color = 'var(--mood)', min = 1, max = 5, h = 130 } = {}) {
  const W = 320, H = h, pb = 20, pt = 12, px = 10, n = vals.length, ih = H - pt - pb;
  const X = i => px + (W - 2 * px) * (n === 1 ? .5 : i / (n - 1)), Y = v => pt + ih * (1 - (v - min) / (max - min));
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">`;
  for (let g = min; g <= max; g++) s += `<line x1="0" x2="${W}" y1="${Y(g)}" y2="${Y(g)}" stroke="var(--line)" stroke-width="1"/>`;
  let d = '', pen = false;
  vals.forEach((v, i) => { if (v == null) { pen = false; return; } d += `${pen ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)} `; pen = true; });
  s += `<path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  vals.forEach((v, i) => { if (v != null) s += `<circle cx="${X(i)}" cy="${Y(v)}" r="3.5" fill="var(--card)" stroke="${color}" stroke-width="2"/>`; });
  labels.forEach((l, i) => { if (n <= 14 || i % 5 === 0 || i === n - 1) s += `<text x="${X(i)}" y="${H - 4}" text-anchor="middle">${l}</text>`; });
  return s + '</svg>';
}
const shortLbl = (k, n) => n <= 7 ? DAY_LETTER[dow(k)] : String(pd(k).getDate());

/* =========================================================
   SCREENS
   ========================================================= */
const SCREENS = {};

/* ---------- HOME ---------- */
SCREENS.home = r => {
  if (r.sub === 'edit') return homeEdit();
  const t = TODAY(), p = S.profile, hr = new Date().getHours();
  const greet = hr < 5 ? 'Good night' : hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  const pct = dayScore(t);
  const msg = pct === 0 ? 'Small steps. Big changes. Start with one.' : pct < .5 ? 'Nice start — keep the momentum going.' : pct < 1 ? 'More than halfway there. You’ve got this.' : 'Everything done. Be proud of today. 🌿';
  const name = (p.name || '').trim().split(' ')[0];
  const cards = homeLayout().filter(c => c[1]).map(([id]) => HOME_RENDER[id]()).join('');
  return `${WAVES}${appHead()}
  ${head(fmt(t, { weekday: 'long', day: 'numeric', month: 'long' }), `${greet}${name ? ', ' + esc(name) : ''}.`, msg)}
  ${cards}
  <div class="pill-wrap"><button class="pill" data-a="go" data-to="home/edit">${I.editHome} Customize Home</button></div>`;
};

function taskItem(x) {
  const t = TODAY(), late = !x.done && x.date && x.date < t;
  return `<li class="item ${x.done ? 'done' : ''}">${checkBtn(x.done, 'task', `data-id="${x.id}"`)}
  <button class="body" style="text-align:left" data-a="editTask" data-id="${x.id}"><div class="t">${esc(x.title)}</div>
  <div class="m"><span class="prio ${x.priority || 'medium'}"></span><span style="${late ? 'color:var(--danger);font-weight:600' : ''}">${late ? 'Overdue · ' : ''}${relDay(x.date)}${x.time ? ' · ' + x.time : ''}</span>${x.note ? '<span>· 📝</span>' : ''}</div></button></li>`;
}

/* ---------- PLAN ---------- */
SCREENS.plan = r => {
  if (r.sub === 'goal' && r.id) return goalDetail(r.id);
  const seg = ['tasks', 'habits', 'goals', 'calendar'].includes(r.sub) ? r.sub : ['tasks', 'habits', 'goals', 'calendar'].includes(ui.planSeg) ? ui.planSeg : 'tasks';
  ui.planSeg = seg;
  const segs = [['tasks', 'Tasks'], ['habits', 'Habits'], ['goals', 'Goals'], ['calendar', 'Calendar']];
  return `${WAVES}${appHead()}${head('', 'To do…', 'Organize your life, one step at a time.')}
  <div class="seg" role="tablist">${segs.map(([id, l]) => `<button class="${seg === id ? 'on' : ''}" data-a="go" data-to="plan/${id}">${l}</button>`).join('')}</div>
  ${({ tasks: planTasks, habits: planHabits, routines: planRoutines, goals: planGoals, calendar: planCalendar })[seg]()}`;
};

function planTasks() {
  const t = TODAY(), f = ui.taskFilter;
  const chips = [['today', 'Today'], ['anytime', 'To-do'], ['upcoming', 'Upcoming'], ['all', 'All'], ['done', 'Done']];
  const sortT = a => a.sort((x, y) => ((x.date || '9') + (x.time || '')).localeCompare((y.date || '9') + (y.time || '')));
  const group = (title, arr) => arr.length ? `<div class="section-title"><span class="eyebrow">${title}</span><span class="small muted">${arr.length}</span></div><section class="card" style="padding:4px 18px"><ul class="list">${arr.map(taskItem).join('')}</ul></section>` : '';
  let body = '';
  const open = S.tasks.filter(x => !x.done);
  if (f === 'today') {
    body = group('Overdue', sortT(open.filter(x => x.date && x.date < t))) + group('Today', sortT(S.tasks.filter(x => x.date === t))) + group('Anytime', open.filter(x => !x.date));
  } else if (f === 'anytime') {
    body = group('To-do · no date', open.filter(x => !x.date)) + `<button class="btn soft" data-a="newTodo">${I.plus} Add a to-do</button>`;
  } else if (f === 'upcoming') {
    const by = {}; sortT(open.filter(x => x.date > t)).forEach(x => (by[x.date] = by[x.date] || []).push(x));
    body = Object.keys(by).map(k => group(fmt(k, { weekday: 'long', day: 'numeric', month: 'short' }), by[k])).join('');
  } else if (f === 'all') {
    body = group('Open', sortT(open));
  } else {
    body = group('Completed', S.tasks.filter(x => x.done).sort((a, b) => (b.doneAt || '').localeCompare(a.doneAt || '')).slice(0, 60));
    if (S.tasks.some(x => x.done)) body += `<button class="btn danger" data-a="clearDone">Clear completed</button>`;
  }
  return `<div class="chips">${chips.map(([id, l]) => `<button class="chip ${f === id ? 'on' : ''}" data-a="taskFilter" data-v="${id}">${l}</button>`).join('')}</div>
  ${body || `<section class="card">${emptyState(f === 'done' ? '✨' : '🌤️', f === 'done' ? 'No completed tasks yet.' : 'You’re all clear. Tap + to add a task.')}</section>`}`;
}

function planHabits() {
  if (!S.habits.length) return `<section class="card">${emptyState('🌱', 'Habits are the small things you repeat.<br>Tap + to create your first one.')}</section>`;
  const t = TODAY(), monday = addD(t, -((dow(t) + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => addD(monday, i));
  return `<p class="small muted" style="margin:-4px 2px 12px">Tap a day to mark it done. Tap a habit to edit it.</p>` + S.habits.map(h => {
    const s = streak(h);
    return `<section class="card"><div class="habit-card">
      <button class="emo" style="background:${softOf(h.color)}" data-a="editHabit" data-id="${h.id}">${hIco(h)}</button>
      <button class="body" style="flex:1;text-align:left" data-a="editHabit" data-id="${h.id}"><div class="h3">${esc(h.title)}</div><div class="small muted">${h.days.length === 7 ? 'Every day' : DAY_ORDER.filter(d => h.days.includes(d)).map(d => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d]).join(', ')}</div></button>
      ${s ? `<span class="streak">🔥 ${s}</span>` : ''}
    </div>
    <div class="week" style="--hc:${h.color}">${week.map(k => {
      const sc = h.days.includes(dow(k)), fut = k > t, on = isDone(h, k);
      return `<button class="wd ${on ? 'on' : ''} ${!sc || fut ? 'off' : ''} ${k === t ? 'today' : ''}" ${fut ? 'disabled' : `data-a="habit" data-id="${h.id}" data-d="${k}"`} aria-label="${fmt(k)}">${DAY_LETTER[dow(k)]}</button>`;
    }).join('')}</div></section>`;
  }).join('');
}

function planRoutines() {
  const rk = ui.routine || currentRoutine(), t = TODAY();
  ui.routine = rk;
  const rs = S.routines[rk], dn = routineDone(rk, t), mins = sum(rs.map(s => +s.mins || 0));
  return `<div class="rtabs">${Object.keys(ROUTINE_META).map(k => {
    const a = S.routines[k], d = routineDone(k, t).filter(id => a.some(s => s.id === id)).length;
    return `<button class="rtab ${k === rk ? 'on' : ''}" data-a="routineTab" data-v="${k}"><span class="e">${ROUTINE_META[k][0]}</span>${ROUTINE_META[k][1]}<small>${d}/${a.length}</small></button>`;
  }).join('')}</div>
  <section class="card">
    <div class="card-head"><div><div class="h2">${ROUTINE_META[rk][1]} routine</div><div class="small muted">${plural(rs.length, 'step')} · about ${mins} min</div></div>
    <button class="link" data-a="routineEdit">${ui.rEdit ? 'Done' : 'Edit'}</button></div>
    ${rs.length ? `<ul class="list">${rs.map(s => `<li class="item steprow ${dn.includes(s.id) ? 'done' : ''}">
      ${ui.rEdit ? `<button class="delx" data-a="delStep" data-id="${s.id}" aria-label="Remove">${I.x}</button>` : checkBtn(dn.includes(s.id), 'routineStep', `data-id="${s.id}"`)}
      <div class="body"><div class="t">${esc(s.title)}</div></div><span class="mins">${s.mins ? s.mins + ' min' : '—'}</span></li>`).join('')}</ul>`
      : emptyState('🕊️', 'No steps yet. Add the first one below.')}
    ${ui.rEdit || !rs.length ? `<div class="row" style="margin-top:12px;gap:8px"><input class="input" id="r-step" placeholder="New step" style="flex:1"><select class="input" id="r-mins" style="width:96px">${[0, 1, 2, 5, 10, 15, 20, 30, 45, 60].map(m => `<option value="${m}" ${m === 5 ? 'selected' : ''}>${m ? m + ' min' : 'no time'}</option>`).join('')}</select></div>
    <button class="btn soft" style="margin-top:10px" data-a="addStep">${I.plus} Add step</button>` : ''}
  </section>
  ${rs.length && !ui.rEdit ? `<button class="btn" data-a="runRoutine" data-r="${rk}">${I.play} ${dn.length && dn.length < rs.length ? 'Continue' : 'Start'} routine</button>` : ''}
  ${dn.length && !ui.rEdit ? `<button class="btn danger" style="margin-top:6px" data-a="resetRoutine" data-r="${rk}">Reset today’s progress</button>` : ''}`;
}

function planGoals() {
  if (!S.goals.length) return `<section class="card">${emptyState('🎯', 'Goals give your days direction.<br>Tap + to set your first goal.')}</section>`;
  const open = S.goals.filter(g => !g.done), done = S.goals.filter(g => g.done);
  const card = g => {
    const a = area(g.area), n = g.steps.length, d = g.steps.filter(s => s.done).length, p = g.done ? 1 : n ? d / n : 0;
    return `<button class="card goal pressable" style="display:block;width:100%;text-align:left" data-a="go" data-to="plan/goal/${g.id}">
      <div class="top"><div><span class="tag" style="background:${softOf(a[3])};color:${a[3]}">${a[1]} ${a[2]}</span><div class="h3" style="margin-top:8px">${esc(g.title)}</div>
      <div class="small muted">${g.deadline ? 'By ' + fmt(g.deadline, { day: 'numeric', month: 'short', year: 'numeric' }) : 'No deadline'} · ${d}/${n} steps</div></div>
      <span class="pct">${Math.round(p * 100)}%</span></div>
      <div class="bar" style="--c:${a[3]}"><i style="width:${p * 100}%"></i></div></button>`;
  };
  return open.map(card).join('') + (done.length ? `<div class="section-title"><span class="eyebrow">Achieved 🎉</span></div>${done.map(card).join('')}` : '');
}

function goalDetail(id) {
  const g = S.goals.find(x => x.id === id);
  if (!g) return back('plan/goals', 'Goals') + emptyState('🔍', 'This goal no longer exists.');
  const a = area(g.area), n = g.steps.length, d = g.steps.filter(s => s.done).length, p = g.done ? 1 : n ? d / n : 0;
  return `${back('plan/goals', 'Goals')}
  <span class="tag" style="background:${softOf(a[3])};color:${a[3]}">${a[1]} ${a[2]}</span>
  <h1 class="title" style="margin-top:10px">${esc(g.title)}</h1>
  <p class="subtitle">${g.deadline ? 'Target: ' + fmt(g.deadline, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : 'No deadline — and that’s okay.'}</p>
  <section class="card hero">${ring(p, 104, 10, a[3], `<div><b>${Math.round(p * 100)}%</b><small>done</small></div>`)}
    <div class="hero-stats"><div class="hstat">Steps done<b>${d}/${n}</b></div><div class="hstat">Started<b>${fmt(g.created, { day: 'numeric', month: 'short' })}</b></div>
    ${g.deadline ? `<div class="hstat">Days left<b>${Math.max(0, Math.round((pd(g.deadline) - pd(TODAY())) / 864e5))}</b></div>` : ''}</div></section>
  <section class="card"><div class="card-head"><span class="eyebrow">Steps to get there</span></div>
    ${n ? `<ul class="list">${g.steps.map(s => `<li class="item ${s.done ? 'done' : ''}">${checkBtn(s.done, 'goalStep', `data-g="${g.id}" data-id="${s.id}"`)}<div class="body"><div class="t">${esc(s.title)}</div></div><button class="delx" data-a="delGoalStep" data-g="${g.id}" data-id="${s.id}" aria-label="Remove">${I.x}</button></li>`).join('')}</ul>` : '<p class="small muted" style="margin:0 0 6px">Break your goal into small, doable steps.</p>'}
    <div class="row" style="margin-top:10px;gap:8px"><input class="input" id="g-step" placeholder="Add a step" style="flex:1"><button class="iconbtn" data-a="addGoalStep" data-g="${g.id}" aria-label="Add step">${I.plus}</button></div>
  </section>
  <button class="btn ${g.done ? 'ghost' : ''}" data-a="goalDone" data-g="${g.id}">${g.done ? 'Mark as in progress' : '🎉 Mark goal achieved'}</button>
  <div class="btn-row" style="margin-top:8px"><button class="btn ghost" data-a="editGoal" data-g="${g.id}">Edit</button><button class="btn danger" data-a="delGoal" data-g="${g.id}">Delete</button></div>`;
}

function planCalendar() {
  const t = TODAY();
  const m0 = ui.calMonth || t.slice(0, 8) + '01'; ui.calMonth = m0;
  const sel = ui.selDay || t; ui.selDay = sel;
  const first = pd(m0), start = addD(m0, -((first.getDay() + 6) % 7));
  const cells = Array.from({ length: 42 }, (_, i) => addD(start, i));
  const rows = cells[35].slice(0, 7) !== m0.slice(0, 7) ? cells.slice(0, 35) : cells;
  const ts = tasksOn(sel), hs = habitsFor(sel), hd = hs.filter(h => isDone(h, sel)).length;
  const md = S.mood[sel]?.mood, sl = S.sleep[sel], w = S.profile.waterUnit === 'liters' ? Math.round((+S.waterMl[sel] || 0) / 100) / 10 + ' L' : Math.round((+S.waterMl[sel] || 0) / (+S.profile.glassMl || 250)), mv = moveMins(sel);
  return `<section class="card">
    <div class="cal-head"><div class="h2">${first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</div>
    <div class="cal-nav"><button class="iconbtn" data-a="calMove" data-v="-1" aria-label="Previous month">${I.left}</button><button class="iconbtn" data-a="calMove" data-v="1" aria-label="Next month">${I.right}</button></div></div>
    <div class="cal-grid">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<div class="dow">${d}</div>`).join('')}
    ${rows.map(k => {
      const hasT = S.tasks.some(x => x.date === k), hasH = (S.habitLog[k] || []).length > 0;
      return `<button class="cday ${k.slice(0, 7) !== m0.slice(0, 7) ? 'out' : ''} ${k === t ? 'today' : ''} ${k === sel ? 'sel' : ''}" data-a="calSel" data-v="${k}">${pd(k).getDate()}<span class="dots">${hasT ? '<i></i>' : ''}${hasH ? '<i class="h"></i>' : ''}</span></button>`;
    }).join('')}</div>
    <div class="legend"><span><i style="background:var(--accent)"></i>Tasks</span><span><i style="background:var(--move)"></i>Habits done</span>${m0.slice(0, 7) !== t.slice(0, 7) ? `<button class="link" style="margin-left:auto" data-a="calToday">Today</button>` : ''}</div>
  </section>
  <div class="section-title"><span class="h2">${relDay(sel) === fmt(sel) ? fmt(sel, { weekday: 'long', day: 'numeric', month: 'long' }) : relDay(sel)}</span><button class="link" data-a="newTask" data-d="${sel}">+ Add task</button></div>
  <section class="card" style="padding:4px 18px">${ts.length ? `<ul class="list">${ts.map(taskItem).join('')}</ul>` : `<p class="muted small" style="margin:14px 0">No tasks planned for this day.</p>`}</section>
  ${sel <= t ? `<div class="grid3" style="margin-bottom:14px">
    <div class="card" style="margin:0;padding:12px;text-align:center"><div class="small muted">Habits</div><b>${hd}/${hs.length}</b></div>
    <div class="card" style="margin:0;padding:12px;text-align:center"><div class="small muted">Mood</div><b>${md ? MOODS[md - 1].e : '—'}</b></div>
    <div class="card" style="margin:0;padding:12px;text-align:center"><div class="small muted">Water</div><b>${w}</b></div>
    <div class="card" style="margin:0;padding:12px;text-align:center"><div class="small muted">Sleep</div><b>${sl ? hours(sl.hours) : '—'}</b></div>
    <div class="card" style="margin:0;padding:12px;text-align:center"><div class="small muted">Move</div><b>${mv}′</b></div>
    <div class="card" style="margin:0;padding:12px;text-align:center"><div class="small muted">Journal</div><b>${S.journal.some(j => j.date === sel) ? '✓' : '—'}</b></div></div>` : ''}`;
}

/* ---------- PROGRESS ---------- */
SCREENS.progress = () => {
  const n = ui.prange, days = daysBack(n), t = TODAY(), p = S.profile;
  let sch = 0, dn = 0;
  days.forEach(k => { const hs = habitsFor(k); sch += hs.length; dn += hs.filter(h => isDone(h, k)).length; });
  const cons = sch ? Math.round(dn / sch * 100) : 0;
  const tasksDone = S.tasks.filter(x => x.done && x.doneAt && x.doneAt >= days[0]).length;
  const sl = days.map(k => S.sleep[k]?.hours).filter(Boolean);
  const mvs = days.map(moveMins), mvTot = sum(mvs);
  const moods = days.map(k => S.mood[k]?.mood).filter(Boolean), am = avg(moods);
  const wDays = days.filter(k => (+S.waterMl[k] || 0) >= (+p.waterGoalMl || 2000)).length;
  const jN = S.journal.filter(j => j.date >= days[0]).length;

  // heatmap: 15 weeks, Monday-start columns
  const weeks = 15, mon = addD(t, -((dow(t) + 6) % 7) - (weeks - 1) * 7);
  const heat = Array.from({ length: weeks * 7 }, (_, i) => {
    const k = addD(mon, i);
    if (k > t) return '<i style="opacity:.25"></i>';
    const hs = habitsFor(k);
    if (!hs.length) return '<i></i>';
    const f = hs.filter(h => isDone(h, k)).length / hs.length;
    const l = f === 0 ? 0 : f < .34 ? 1 : f < .67 ? 2 : f < 1 ? 3 : 4;
    return `<i class="l${l}" title="${k}"></i>`;
  }).join('');

  const stat = (v, k, c) => `<div class="card stat" style="margin:0"><div class="v" style="color:${c || 'var(--ink)'}">${v}</div><div class="k">${k}</div></div>`;
  return `${WAVES}${appHead()}${head('', 'Progress', 'Your journey, seen over time.')}
  <div class="seg">${[[7, 'This week'], [30, '30 days']].map(([v, l]) => `<button class="${n === v ? 'on' : ''}" data-a="prange" data-v="${v}">${l}</button>`).join('')}</div>
  <div class="grid2">
    ${stat(cons + '<small>%</small>', 'Habit consistency', 'var(--accent)')}
    ${stat(tasksDone, 'Tasks completed', 'var(--mood)')}
    ${stat(sl.length ? hours(avg(sl)) : '—', 'Average sleep', 'var(--sleep)')}
    ${stat(mvTot + '<small> min</small>', 'Active minutes', 'var(--move)')}
    ${stat(moods.length ? MOODS[Math.round(am) - 1].e + `<small> ${am.toFixed(1)}</small>` : '—', 'Average mood')}
    ${stat(`${wDays}<small>/${n}</small>`, 'Days hydrated', 'var(--water)')}
  </div>

  <section class="card"><div class="card-head"><span class="eyebrow">Habit consistency · 15 weeks</span></div>
    <div class="heat">${heat}</div>
    <div class="legend" style="justify-content:flex-end;align-items:center">Less <span class="heat" style="display:flex;gap:3px;grid-template-rows:none">${[0, 1, 2, 3, 4].map(l => `<i class="l${l}" style="width:11px"></i>`).join('')}</span> More</div></section>

  <section class="card"><div class="card-head"><span class="eyebrow">Mood</span></div>${line(days.map(k => S.mood[k]?.mood ?? null), days.map(k => shortLbl(k, n)))}</section>
  <section class="card"><div class="card-head"><span class="eyebrow">Sleep</span><span class="small muted">goal ${p.sleepGoal}h</span></div>${bars(days.map(k => S.sleep[k]?.hours || 0), days.map(k => shortLbl(k, n)), { color: 'var(--sleep)', goal: p.sleepGoal, fmtv: v => v.toFixed(1).replace('.0', '') })}</section>
  <section class="card"><div class="card-head"><span class="eyebrow">Movement</span><span class="small muted">goal ${p.moveGoal} min</span></div>${bars(mvs, days.map(k => shortLbl(k, n)), { color: 'var(--move)', goal: p.moveGoal })}</section>

  ${S.habits.length ? `<section class="card"><div class="card-head"><span class="eyebrow">Streaks</span><span class="small muted">current · best</span></div><ul class="list">${S.habits.map(h => {
    const ds = days.filter(k => sched(h, k)), d = ds.filter(k => isDone(h, k)).length;
    return `<li class="item"><span class="emo" style="width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:${softOf(h.color)};font-size:19px;overflow:hidden">${hIco(h)}</span><div class="body"><div class="t">${esc(h.title)}</div><div class="bar" style="--c:${h.color};margin-top:6px"><i style="width:${ds.length ? d / ds.length * 100 : 0}%"></i></div></div><span class="small" style="text-align:right;white-space:nowrap"><b>🔥 ${streak(h)}</b><br><span class="muted">best ${bestStreak(h)}</span></span></li>`;
  }).join('')}</ul></section>` : ''}

  ${medalsHTML()}
  <div class="section-title"><span class="h2">Milestones</span><span class="small muted">${achievements().filter(a => a.got).length}/${achievements().length}</span></div>
  <div class="badges">${achievements().map(a => `<div class="badge ${a.got ? 'got' : 'locked'}"><div class="e">${a.e}</div><b>${a.t}</b><small>${a.got ? a.d : a.prog}</small></div>`).join('')}</div>`;
};

function achievements() {
  const allDays = Object.keys(S.habitLog).filter(k => S.habitLog[k].length);
  const best = Math.max(0, ...S.habits.map(bestStreak));
  const g = S.profile;
  const waterDays = Object.keys(S.waterMl).filter(k => S.waterMl[k] >= (+g.waterGoalMl || 2000)).length;
  const sleepDays = Object.keys(S.sleep).filter(k => S.sleep[k].hours >= g.sleepGoal).length;
  const mins = sum(S.moves.map(m => +m.mins || 0));
  const gratDays = Object.keys(S.gratitude).filter(k => S.gratitude[k].filter(x => (x || '').trim()).length >= 3).length;
  const tasks = S.tasks.filter(x => x.done).length;
  const mornings = Object.keys(S.routineLog).filter(k => { const m = S.routines.morning; return m.length && m.every(s => (S.routineLog[k].morning || []).includes(s.id)); }).length;
  const breaths = sum(Object.values(S.breaths));
  const perfect = daysBack(90).filter(k => habitsFor(k).length && dayScore(k) >= 1).length;
  const A = (e, t, d, cur, goal) => ({ e, t, d, got: cur >= goal, prog: `${Math.min(cur, goal)}/${goal}` });
  return [
    A('🌱', 'First step', 'Completed a habit', allDays.length, 1),
    A('🔥', 'On fire', '7-day streak', best, 7),
    A('💧', 'Hydrated', 'Water goal 7×', waterDays, 7),
    A('🌙', 'Well rested', 'Sleep goal 5×', sleepDays, 5),
    A('🏃', 'Mover', '300 active min', mins, 300),
    A('✍️', 'Reflective', '10 journal entries', S.journal.length, 10),
    A('🙏', 'Grateful heart', '3 good things 7×', gratDays, 7),
    A('✅', 'Doer', '25 tasks done', tasks, 25),
    A('☀️', 'Early bird', '5 full mornings', mornings, 5),
    A('🫧', 'Calm mind', '5 breathing sessions', breaths, 5),
    A('🌈', 'Perfect day', 'Everything done', perfect, 1),
    A('🎯', 'Goal getter', 'Achieved a goal', S.goals.filter(x => x.done).length, 1),
    A('🏋️', 'Strong start', '10 workouts', S.workoutLog.length, 10),
    A('⏳', 'First fast', 'Completed a fast', S.fasts.filter(f => f.end && fastHours(f) >= f.goalH).length, 1),
    A('📚', 'Bookworm', 'Finished a book', S.reading.filter(b => b.status === 'done').length, 1),
    A('💯', 'Centurion', '100 tasks done', tasks, 100),
    A('📏', 'Checking in', '5 body check-ins', S.bodyLog.length, 5),
  ];
}

/* ---------- PROFILE ---------- */
SCREENS.profile = r => {
  if (r && r.sub === 'body') return pBody();
  if (r && r.sub === 'health') return pHealthSync();
  const p = S.profile, name = (p.name || '').trim();
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const stp = (k, step, unit, min, max) => `<div class="stepper"><button data-a="goal" data-k="${k}" data-v="${-step}" aria-label="Less">−</button><b>${p[k]}${unit}</b><button data-a="goal" data-k="${k}" data-v="${step}" aria-label="More">+</button></div>`;
  return `${WAVES}${appHead()}${head('', 'Profile', 'Your personal RESET space.')}
  <button class="profile-head" style="width:100%;text-align:left" data-a="editName"><span class="avatar">${esc((name || '✿')[0].toUpperCase())}</span><span><span class="h2">${esc(name || 'Add your name')}</span><br><span class="small muted">With RESET since ${fmt(S.created, { day: 'numeric', month: 'long', year: 'numeric' })}</span></span></button>

  <div class="section-title"><span class="eyebrow">Body & health</span></div>
  <section class="card" style="padding:4px 18px">
    <button class="setting" style="width:100%;text-align:left" data-a="go" data-to="profile/body"><span style="font-size:22px">📏</span><div class="body"><div class="t">Body & measurements</div><div class="m">${[ageNow() ? ageNow() + ' years' : '', bodyLatest('weight') ? bodyLatest('weight') + ' kg' : '', S.body.heightCm ? S.body.heightCm + ' cm' : ''].filter(Boolean).join(' · ') || 'Age, weight, measurements & calorie targets'}</div></div><span class="chev">${I.right}</span></button>
    <button class="setting" style="width:100%;text-align:left" data-a="go" data-to="profile/health"><span style="font-size:22px">❤️</span><div class="body"><div class="t">Apple Health</div><div class="m">${S.healthSync?.last ? 'Last import ' + fmtWhen(S.healthSync.last) : 'Import steps, exercise, water, weight & sleep'}</div></div><span class="chev">${I.right}</span></button>
  </section>
  <div class="section-title"><span class="eyebrow">Daily goals</span></div>
  <section class="card" style="padding:4px 18px">
    <button class="setting" style="width:100%;text-align:left" data-a="go" data-to="health/water"><span style="font-size:22px">💧</span><div class="body"><div class="t">Water</div><div class="m">${S.profile.waterUnit === 'liters' ? 'litres' : 'glasses of ' + (S.profile.glassMl || 250) + ' ml'} · tap for options</div></div><b>${fmtL(waterGoalMl())}</b><span class="chev">${I.right}</span></button>
    <div class="setting"><span style="font-size:22px">🌙</span><div class="body"><div class="t">Sleep</div><div class="m">hours per night</div></div>${stp('sleepGoal', .5, 'h')}</div>
    <div class="setting"><span style="font-size:22px">🏃</span><div class="body"><div class="t">Movement</div><div class="m">active minutes per day</div></div>${stp('moveGoal', 5, '′')}</div>
  </section>
  <div class="section-title"><span class="eyebrow">Nutrition targets</span></div>
  <section class="card" style="padding:4px 18px">
    <div class="setting"><span style="font-size:22px">🍽️</span><div class="body"><div class="t">Calories</div><div class="m">kcal per day</div></div>${stp('kcalGoal', 50, '')}</div>
    <div class="setting"><span style="font-size:22px">🥚</span><div class="body"><div class="t">Protein</div><div class="m">grams per day</div></div>${stp('proteinGoal', 5, 'g')}</div>
    <div class="setting"><span style="font-size:22px">🍞</span><div class="body"><div class="t">Carbs</div><div class="m">grams per day</div></div>${stp('carbGoal', 10, 'g')}</div>
    <div class="setting"><span style="font-size:22px">🥑</span><div class="body"><div class="t">Fat</div><div class="m">grams per day</div></div>${stp('fatGoal', 5, 'g')}</div>
  </section>

  <div class="section-title"><span class="eyebrow">Appearance</span></div>
  <section class="card">
    <div class="seg" style="margin-bottom:16px">${[['auto', 'Automatic'], ['light', 'Light'], ['dark', 'Dark']].map(([v, l]) => `<button class="${p.theme === v ? 'on' : ''}" data-a="theme" data-v="${v}">${l}</button>`).join('')}</div>
    <div class="row" style="justify-content:space-between"><span class="t" style="font-weight:600">Accent colour</span><div class="swatches">${[['sage', '#7A9E68'], ['ocean', '#6E9AAA'], ['clay', '#C2906A'], ['plum', '#9C88A8']].map(([v, c]) => `<button class="sw ${p.accent === v ? 'on' : ''}" style="--c:${c}" data-a="accent" data-v="${v}" aria-label="${v}"></button>`).join('')}</div></div>
  </section>

  ${standalone ? '' : `<div class="section-title"><span class="eyebrow">Install</span></div>
  <section class="card tint-accent"><div class="h3" style="margin-bottom:6px">Add RESET to your Home Screen</div>
    <div class="small" style="color:var(--ink2)">In Safari, tap <b>Share</b> <span style="display:inline-block;width:16px;vertical-align:-3px">${I.share}</span> then <b>Add to Home Screen</b>. RESET will open full-screen like a real app and work offline.</div></section>`}

  <div class="section-title"><span class="eyebrow">Your data</span></div>
  <section class="card" style="padding:4px 18px">
    <button class="setting" style="width:100%;text-align:left" data-a="exportData"><span style="font-size:22px">📦</span><div class="body"><div class="t">Back up my data</div><div class="m">Save a file you can restore later</div></div><span class="chev">${I.right}</span></button>
    <label class="setting" style="cursor:pointer"><span style="font-size:22px">📥</span><div class="body"><div class="t">Restore from backup</div><div class="m">Choose a RESET backup file</div></div><span class="chev">${I.right}</span><input type="file" accept="application/json,.json" id="importFile" hidden></label>
    <button class="setting" style="width:100%;text-align:left" data-a="eraseAll"><span style="font-size:22px">🗑️</span><div class="body"><div class="t" style="color:var(--danger)">Erase everything</div><div class="m">Start over from a clean slate</div></div></button>
  </section>
  <p class="small muted" style="text-align:center;margin-top:20px">RESET · v7 · Exercise photos: Free Exercise DB (public domain)<br>Everything you enter stays private on this device.</p>`;
};

/* ---------- floating add button ---------- */
function fabFor(r) {
  let a = null;
  if (r.tab === 'plan' && !r.id) a = { tasks: 'newTask', habits: 'newHabit', goals: 'newGoal', calendar: 'newTask' }[ui.planSeg];
  if (!a) return '';
  const d = ui.planSeg === 'calendar' ? `data-d="${ui.selDay || TODAY()}"` : '';
  return `<button class="fab" data-a="${a}" ${d} aria-label="Add">${I.plus}</button>`;
}

/* =========================================================
   SHEETS & OVERLAYS
   ========================================================= */
let sheetActs = null, form = {};
function openSheet(title, html, acts = {}) {
  const L = $('#layer');
  L.innerHTML = `<div class="backdrop" data-a="closeSheet"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="grab"></div><div class="sheet-head"><h2 class="h2">${esc(title)}</h2><button class="closebtn" data-a="closeSheet" aria-label="Close">${I.x}</button></div><div class="sheet-body">${html}</div></div>`;
  sheetActs = acts;
  requestAnimationFrame(() => requestAnimationFrame(() => { $('.backdrop', L)?.classList.add('show'); $('.sheet', L)?.classList.add('show'); }));
  return $('.sheet', L);
}
function closeSheet(instant) {
  const L = $('#layer'); sheetActs = null;
  if (!L.firstChild) return;
  if (instant === true) { L.innerHTML = ''; return; }
  $('.backdrop', L)?.classList.remove('show'); $('.sheet', L)?.classList.remove('show');
  const snap = L.firstChild;
  setTimeout(() => { if (L.firstChild === snap) L.innerHTML = ''; }, 340);
}
function confirmSheet(title, msg, label, fn) {
  openSheet(title, `<p class="muted" style="margin:0 0 20px">${msg}</p><button class="btn" style="background:var(--danger);color:#fff" data-a="ok">${label}</button><button class="btn ghost" style="margin-top:8px" data-a="closeSheet">Cancel</button>`, { ok() { closeSheet(); fn(); } });
}
const pickGroup = (g, opts, cur, multi) => opts.map(([v, inner, cls = '']) => `<button class="${cls} ${multi ? (cur.includes(v) ? 'on' : '') : (cur === v ? 'on' : '')}" data-a="pick" data-g="${g}" data-v="${v}" ${multi ? 'data-multi' : ''}>${inner}</button>`).join('');

let fullEl = null, fullActs = null, fullCleanup = null;
function openFull(html, acts = {}, cleanup) {
  closeFull();
  const d = document.createElement('div');
  d.className = 'full';
  d.innerHTML = `<button class="closebtn x" data-a="closeFull" aria-label="Close" style="width:40px;height:40px">${I.x}</button>${html}`;
  document.body.appendChild(d);
  fullEl = d; fullActs = acts; fullCleanup = cleanup;
  requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('show')));
  return d;
}
function closeFull() {
  if (fullCleanup) { const f = fullCleanup; fullCleanup = null; f(); }
  const d = fullEl; fullEl = null; fullActs = null;
  if (d) { d.classList.remove('show'); setTimeout(() => d.remove(), 360); render(); }
}

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200);
}
function confetti() {
  const c = document.createElement('div'); c.className = 'confetti';
  const cols = ['#5B7B6A', '#5E9BC4', '#8A80C2', '#D4855A', '#CF9E3E', '#B0789A'];
  c.innerHTML = Array.from({ length: 70 }, () => `<i style="left:${Math.random() * 100}%;background:${cols[Math.random() * cols.length | 0]};animation-delay:${Math.random() * .4}s;animation-duration:${1.2 + Math.random() * 1.2}s;transform:rotate(${Math.random() * 360}deg)"></i>`).join('');
  document.body.appendChild(c); setTimeout(() => c.remove(), 3000);
}
const buzz = () => navigator.vibrate?.(8);
function shake(sel) { const e = $(sel); if (!e) return; e.style.borderColor = 'var(--danger)'; e.animate?.([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 240 }); }

/* ---------- task sheet ---------- */
function taskSheet(id, preset) {
  const x = id ? S.tasks.find(t => t.id === id) : null;
  form = { prio: x?.priority || 'medium' };
  openSheet(x ? 'Edit task' : 'New task', `
    <label class="field"><span>Task</span><input class="input" id="f-title" value="${esc(x?.title || '')}" placeholder="What would you like to do?" autocomplete="off" enterkeyhint="done"></label>
    <div class="grid2"><label class="field" style="margin:0"><span>Date</span><input class="input" type="date" id="f-date" value="${x ? x.date : (preset ?? TODAY())}"></label>
    <label class="field" style="margin:0"><span>Time</span><input class="input" type="time" id="f-time" value="${x?.time || ''}"></label></div>
    <div class="chips" style="margin:10px 0 14px">${(() => { const dv = x ? x.date : (preset ?? TODAY()); return [['tToday', 'Today', dv === TODAY()], ['tTomorrow', 'Tomorrow', dv === addD(TODAY(), 1)], ['tNoDate', 'No date · to-do', !dv]].map(([a, l, on]) => `<button class="chip ${on ? 'on' : ''}" data-a="${a}">${l}</button>`).join(''); })()}</div>
    <div class="field"><span>Priority</span><div class="seg" style="margin:0">${pickGroup('prio', [['low', '<span class="prio low"></span> Low'], ['medium', '<span class="prio medium"></span> Medium'], ['high', '<span class="prio high"></span> High']], form.prio)}</div></div>
    <label class="field"><span>Notes</span><textarea class="input" id="f-note" placeholder="Optional details">${esc(x?.note || '')}</textarea></label>
    <button class="btn" data-a="save">${x ? 'Save changes' : 'Add task'}</button>
    ${x ? `<button class="btn danger" style="margin-top:6px" data-a="del">Delete task</button>` : ''}`, {
    save() {
      const title = val('#f-title').trim(); if (!title) return shake('#f-title');
      const o = x || { id: uid(), done: false, created: TODAY() };
      Object.assign(o, { title, date: val('#f-date'), time: val('#f-time'), priority: form.prio, note: val('#f-note').trim() });
      if (!x) S.tasks.push(o);
      closeSheet(); commit(); toast(x ? 'Task updated' : 'Task added ✓');
    },
    del() { S.tasks = S.tasks.filter(t => t !== x); closeSheet(); commit(); toast('Task deleted'); },
  });
}

/* ---------- habit sheet ---------- */
function habitSheet(id) {
  const h = id ? S.habits.find(x => x.id === id) : null;
  form = { htype: h?.type || 'check', hauto: h?.auto || 'steps', img: h?.img || '', emoji: h?.emoji || '🌿', color: h?.color || HCOLORS[S.habits.length % HCOLORS.length], days: (h?.days || [0, 1, 2, 3, 4, 5, 6]).map(String) };
  const s = openSheet(h ? 'Edit habit' : 'New habit', `
    <label class="field"><span>Habit</span><input class="input" id="f-title" value="${esc(h?.title || '')}" placeholder="e.g. Morning walk" autocomplete="off" enterkeyhint="done"></label>
    <div class="field"><span>Icon</span>
      <div class="row" style="gap:10px;margin-bottom:10px"><label class="btn soft sm" style="cursor:pointer;margin:0">📷 Image or GIF<input type="file" accept="image/*" id="habitImg" hidden></label><span id="habitImgPrev">${form.img ? `<img class="habit-prev" src="${form.img}" alt=""> <button class="link" data-a="habitImgClear">Remove</button>` : ''}</span></div>
      <div class="emoji-grid emoji-scroll">${pickGroup('emoji', EMOJIS.map(e => [e, e]), form.emoji)}</div></div>
    <div class="field"><span>Type</span><div class="seg" style="margin:0">${[['check', '✓ Once'], ['build', '＋ Count up'], ['quit', '－ Limit'], ['auto', '✨ Auto']].map(([v, l]) => `<button class="${form.htype === v ? 'on' : ''}" data-a="hType" data-v="${v}">${l}</button>`).join('')}</div>
      <div class="small muted htype-opt" data-for="check" ${form.htype === 'check' ? '' : 'hidden'} style="margin-top:8px">Tap once a day to mark it done.</div>
      <div class="small muted htype-opt" data-for="build" ${form.htype === 'build' ? '' : 'hidden'} style="margin-top:8px">Each tap adds 1 until you reach your goal — e.g. 8 glasses of water.</div>
      <div class="small muted htype-opt" data-for="quit" ${form.htype === 'quit' ? '' : 'hidden'} style="margin-top:8px">Set a daily maximum. Each tap counts 1 and shows how many you have left — e.g. 10 cigarettes.</div>
      <div class="htype-opt" data-for="auto" ${form.htype === 'auto' ? '' : 'hidden'} style="margin-top:8px"><div class="chips" style="margin:0">${[['steps', '👟 Steps goal'], ['water', '💧 Water goal'], ['workout', '💪 Workout done']].map(([v, l]) => `<button class="chip ${form.hauto === v ? 'on' : ''}" data-a="hAuto" data-v="${v}">${l}</button>`).join('')}</div><div class="small muted" style="margin-top:6px">Ticks itself when your data reaches the goal.</div></div>
      <div class="grid2 htype-opt" data-for="build quit auto" ${['build', 'quit', 'auto'].includes(form.htype) ? '' : 'hidden'} style="margin-top:10px"><label class="field" style="margin:0"><span>Goal / limit</span><input class="input" id="f-target" type="number" inputmode="numeric" min="0" value="${h?.target ?? ''}" placeholder="e.g. 8"></label><label class="field" style="margin:0"><span>Unit (optional)</span><input class="input" id="f-unit" value="${esc(h?.unit || '')}" placeholder="glasses, pages…"></label></div></div>
    <div class="field"><span>Colour</span><div class="swatches">${HCOLORS.map(c => `<button class="sw ${form.color === c ? 'on' : ''}" style="--c:${c}" data-a="pick" data-g="color" data-v="${c}" aria-label="colour"></button>`).join('')}</div></div>
    <div class="field"><span>Repeat on</span><div class="days">${pickGroup('days', DAY_ORDER.map(d => [String(d), DAY_LETTER[d]]), form.days, true)}</div>
    <div class="row" style="gap:14px;margin-top:8px"><button class="link" data-a="allDays">Every day</button><button class="link" data-a="weekdays">Weekdays</button></div></div>
    <button class="btn" data-a="save">${h ? 'Save changes' : 'Create habit'}</button>
    ${h ? `<button class="btn danger" style="margin-top:6px" data-a="del">Delete habit</button>` : ''}`, {
    save() {
      const title = val('#f-title').trim(); if (!title) return shake('#f-title');
      if (!form.days.length) { toast('Choose at least one day'); return; }
      const o = h || { id: uid(), created: TODAY() };
      const tg = +val('#f-target');
      if (['build', 'quit'].includes(form.htype) && !(tg > 0 || (form.htype === 'quit' && val('#f-target') === '0'))) { toast('Set a goal or limit'); return shake('#f-target'); }
      Object.assign(o, { title, emoji: form.emoji, img: form.img || '', color: form.color, days: form.days.map(Number).sort(), type: form.htype, auto: form.htype === 'auto' ? form.hauto : '', target: form.htype === 'check' ? '' : (val('#f-target') === '' ? (form.hauto === 'steps' ? 8000 : 1) : tg), unit: val('#f-unit').trim() });
      if (!h) S.habits.push(o);
      closeSheet(); commit(); toast(h ? 'Habit updated' : 'Habit created 🌱');
    },
    del() { confirmSheet('Delete habit?', `“${esc(h.title)}” and its history will be removed.`, 'Delete habit', () => { S.habits = S.habits.filter(x => x !== h); Object.values(S.habitLog).forEach(a => { const i = a.indexOf(h.id); if (i >= 0) a.splice(i, 1); }); commit(); toast('Habit deleted'); }); },
    allDays() { form.days = ['0', '1', '2', '3', '4', '5', '6']; $$('[data-g="days"]', s).forEach(b => b.classList.add('on')); },
    habitImgClear() { form.img = ''; const pv = $('#habitImgPrev'); if (pv) pv.innerHTML = ''; },
    weekdays() { form.days = ['1', '2', '3', '4', '5']; $$('[data-g="days"]', s).forEach(b => b.classList.toggle('on', form.days.includes(b.dataset.v))); },
  });
}

/* ---------- goal sheet ---------- */
function goalSheet(id) {
  const g = id ? S.goals.find(x => x.id === id) : null;
  form = { area: g?.area || 'personal' };
  openSheet(g ? 'Edit goal' : 'New goal', `
    <label class="field"><span>Goal</span><input class="input" id="f-title" value="${esc(g?.title || '')}" placeholder="e.g. Run my first 5K" autocomplete="off"></label>
    <div class="field"><span>Life area</span><div class="opt-grid" style="grid-template-columns:repeat(3,1fr)">${pickGroup('area', AREAS.map(a => [a[0], `<span class="e">${a[1]}</span>${a[2]}`, 'opt']), form.area)}</div></div>
    <label class="field"><span>Target date (optional)</span><input class="input" type="date" id="f-date" value="${g?.deadline || ''}"></label>
    ${g ? '' : `<label class="field"><span>First steps — one per line</span><textarea class="input" id="f-steps" placeholder="Buy running shoes&#10;Run 2 km three times a week&#10;Sign up for a race"></textarea></label>`}
    <button class="btn" data-a="save">${g ? 'Save changes' : 'Create goal'}</button>`, {
    save() {
      const title = val('#f-title').trim(); if (!title) return shake('#f-title');
      if (g) Object.assign(g, { title, area: form.area, deadline: val('#f-date') });
      else S.goals.push({ id: uid(), title, area: form.area, deadline: val('#f-date'), created: TODAY(), done: false, steps: val('#f-steps').split('\n').map(s => s.trim()).filter(Boolean).map(t => ({ id: uid(), title: t, done: false })) });
      closeSheet(); commit(); toast(g ? 'Goal updated' : 'Goal created 🎯');
    },
  });
}

/* ---------- sleep / move sheets ---------- */
function sleepSheet(key) {
  const k = key || TODAY(), x = S.sleep[k];
  form = { q: String(x?.q || 4) };
  const calc = () => { const [bh, bm] = val('#f-bed').split(':').map(Number), [wh, wm] = val('#f-wake').split(':').map(Number); let m = (wh * 60 + wm) - (bh * 60 + bm); if (m <= 0) m += 1440; return Math.round(m / 60 * 4) / 4; };
  const s = openSheet('Log sleep', `
    <label class="field"><span>Night ending on</span><input class="input" type="date" id="f-date" value="${k}" max="${TODAY()}"></label>
    <div class="grid2"><label class="field" style="margin:0"><span>Went to bed</span><input class="input" type="time" id="f-bed" value="${x?.bed || '23:00'}"></label>
    <label class="field" style="margin:0"><span>Woke up</span><input class="input" type="time" id="f-wake" value="${x?.wake || '07:00'}"></label></div>
    <div class="card tint-sleep" style="text-align:center;margin-bottom:14px"><div class="bigstat" id="f-hours" style="font-size:34px">8h</div></div>
    <div class="field"><span>How did you sleep?</span><div class="moods">${pickGroup('q', SLEEPQ.map((e, i) => [String(i + 1), e, 'moodbtn']), form.q)}</div></div>
    <button class="btn" style="background:var(--sleep);color:#fff" data-a="save">Save</button>
    ${x ? `<button class="btn danger" style="margin-top:6px" data-a="del">Delete entry</button>` : ''}`, {
    save() {
      const d = val('#f-date') || k; if (d !== k) delete S.sleep[k];
      S.sleep[d] = { bed: val('#f-bed'), wake: val('#f-wake'), hours: calc(), q: +form.q };
      closeSheet(); commit(); toast('Sleep logged 🌙');
    },
    del() { delete S.sleep[k]; closeSheet(); commit(); },
  });
  const upd = () => { $('#f-hours', s).textContent = hours(calc()); };
  $('#f-bed', s).addEventListener('input', upd); $('#f-wake', s).addEventListener('input', upd); upd();
}
function moveSheet() {
  form = { type: 'walk', mins: 20 };
  const s = openSheet('Log activity', `
    <div class="field"><span>Activity</span><div class="opt-grid">${pickGroup('type', ACTIVITIES.map(a => [a[0], `<span class="e">${a[1]}</span>${a[2]}`, 'opt']), form.type)}</div></div>
    <div class="field"><span>Duration</span><div class="row" style="justify-content:center;gap:20px;padding:6px 0">
      <div class="stepper"><button data-a="m" data-v="-5">−</button><b id="f-mins" style="font-size:30px;min-width:70px;font-family:var(--serif)">20</b><button data-a="m" data-v="5">+</button></div></div>
      <div class="chips" style="justify-content:center;margin-top:8px">${[10, 20, 30, 45, 60].map(m => `<button class="chip" data-a="mset" data-v="${m}">${m} min</button>`).join('')}</div></div>
    <button class="btn" style="background:var(--move);color:#fff" data-a="save">Save activity</button>`, {
    m(el) { form.mins = clamp(form.mins + +el.dataset.v, 5, 600); $('#f-mins', s).textContent = form.mins; },
    mset(el) { form.mins = +el.dataset.v; $('#f-mins', s).textContent = form.mins; },
    save() { S.moves.push({ id: uid(), date: TODAY(), type: form.type, mins: form.mins }); closeSheet(); commit(); toast(`${form.mins} min logged 💪`); },
  });
}

/* ---------- growth sheets ---------- */
function visionSheet(id) {
  const v = id ? S.vision.find(x => x.id === id) : null;
  form = { area: v?.area || 'personal' };
  openSheet(v ? 'Edit vision' : 'New vision', `
    <label class="field"><span>Your vision</span><textarea class="input" id="f-text" placeholder="e.g. A calm home filled with music">${esc(v?.text || '')}</textarea></label>
    <div class="field"><span>Life area</span><div class="opt-grid" style="grid-template-columns:repeat(3,1fr)">${pickGroup('area', AREAS.map(a => [a[0], `<span class="e">${a[1]}</span>${a[2]}`, 'opt']), form.area)}</div></div>
    <button class="btn" data-a="save">${v ? 'Save' : 'Add to board'}</button>${v ? `<button class="btn danger" style="margin-top:6px" data-a="del">Remove</button>` : ''}`, {
    save() { const text = val('#f-text').trim(); if (!text) return shake('#f-text'); if (v) Object.assign(v, { text, area: form.area }); else S.vision.push({ id: uid(), text, area: form.area }); closeSheet(); commit(); },
    del() { S.vision = S.vision.filter(x => x !== v); closeSheet(); commit(); },
  });
}
function readSheet(id) {
  const x = id ? S.reading.find(r => r.id === id) : null;
  form = { type: x?.type || 'book', status: x?.status || 'todo' };
  openSheet(x ? 'Edit item' : 'Add to learning', `
    <label class="field"><span>Title</span><input class="input" id="f-title" value="${esc(x?.title || '')}" placeholder="Book, podcast or course" autocomplete="off"></label>
    <label class="field"><span>Author / source (optional)</span><input class="input" id="f-by" value="${esc(x?.by || '')}" autocomplete="off"></label>
    <div class="field"><span>Type</span><div class="opt-grid">${pickGroup('type', [['book', '<span class="e">📚</span>Book', 'opt'], ['podcast', '<span class="e">🎧</span>Podcast', 'opt'], ['course', '<span class="e">🎓</span>Course', 'opt'], ['video', '<span class="e">🎬</span>Video', 'opt']], form.type)}</div></div>
    <div class="field"><span>Status</span><div class="seg" style="margin:0">${pickGroup('status', [['todo', 'To start'], ['doing', 'In progress'], ['done', 'Finished']], form.status)}</div></div>
    <button class="btn" data-a="save">${x ? 'Save' : 'Add'}</button>${x ? `<button class="btn danger" style="margin-top:6px" data-a="del">Remove</button>` : ''}`, {
    save() { const title = val('#f-title').trim(); if (!title) return shake('#f-title'); const o = x || { id: uid() }; Object.assign(o, { title, by: val('#f-by').trim(), type: form.type, status: form.status }); if (!x) S.reading.push(o); closeSheet(); commit(); },
    del() { S.reading = S.reading.filter(r => r !== x); closeSheet(); commit(); },
  });
}
function nameSheet(first) {
  openSheet(first ? 'Welcome to RESET 🌿' : 'Your name', `
    ${first ? `<p class="muted" style="margin:-6px 0 18px">A calm space for your habits, health and growth. Everything stays private on this device.</p>` : ''}
    <label class="field"><span>What should we call you?</span><input class="input" id="f-name" value="${esc(S.profile.name)}" placeholder="Your first name" autocomplete="given-name" enterkeyhint="done"></label>
    <button class="btn" data-a="save">${first ? 'Let’s begin' : 'Save'}</button>`, {
    save() { S.profile.name = val('#f-name').trim(); S.profile.onboarded = true; closeSheet(); commit(); },
  });
}

/* ---------- breathing ---------- */
function breathe() {
  const phases = [['Breathe in', 4, 1], ['Hold', 4, 1], ['Breathe out', 4, .62], ['Hold', 4, .62]];
  const rounds = 4; let round = 0, pi = 0, to = null, iv = null;
  const d = openFull(`<div class="eyebrow">Box breathing</div><div style="height:46px"></div><div class="breath-orb"></div><div class="breath-phase">Get comfortable</div><div class="breath-count">Relax your shoulders…</div>`, {}, () => { clearTimeout(to); clearInterval(iv); });
  const orb = $('.breath-orb', d), ph = $('.breath-phase', d), ct = $('.breath-count', d);
  const step = () => {
    if (pi === 0 && round >= rounds) {
      ph.textContent = 'Well done 🌿'; ct.textContent = 'Notice how you feel right now.';
      orb.style.transitionDuration = '2s'; orb.style.transform = 'scale(.8)';
      const t = TODAY(); S.breaths[t] = (S.breaths[t] || 0) + 1; save(); return;
    }
    const [name, secs, sc] = phases[pi];
    ph.textContent = name; orb.style.transitionDuration = secs + 's'; orb.style.transform = `scale(${sc})`;
    let left = secs; ct.textContent = `Round ${round + 1} of ${rounds} · ${left}`;
    clearInterval(iv); iv = setInterval(() => { left--; if (left > 0) ct.textContent = `Round ${round + 1} of ${rounds} · ${left}`; }, 1000);
    to = setTimeout(() => { pi = (pi + 1) % 4; if (pi === 0) round++; step(); }, secs * 1000);
  };
  to = setTimeout(step, 1500);
}

/* ---------- guided routine ---------- */
function runRoutine(rk) {
  const t = TODAY(), done = routineDone(rk, t);
  const steps = S.routines[rk].filter(s => !done.includes(s.id));
  if (!steps.length) { toast('All steps already done today ✓'); return; }
  let i = 0, left = 0, iv = null;
  const d = openFull(`<div class="eyebrow">${ROUTINE_META[rk][0]} ${ROUTINE_META[rk][1]} routine</div>
    <div class="run-progress" style="margin-top:22px"></div><div class="small muted run-of"></div>
    <div class="run-step"></div><div class="run-timer"></div>
    <div class="actions"><button class="btn" data-a="runDone">${I.check} Done</button><button class="btn ghost" style="margin-top:8px" data-a="runSkip">Skip</button></div>`, {
    runDone() { const L = S.routineLog[t] = S.routineLog[t] || {}; (L[rk] = L[rk] || []).includes(steps[i].id) || L[rk].push(steps[i].id); save(); buzz(); i++; show(); },
    runSkip() { i++; show(); },
  }, () => clearInterval(iv));
  const pg = $('.run-progress', d), st = $('.run-step', d), tm = $('.run-timer', d), of = $('.run-of', d), acts = $('.actions', d);
  const paint = () => { tm.textContent = steps[i].mins ? `${Math.floor(left / 60)}:${pad(left % 60)}` : '✓'; tm.style.color = steps[i].mins && left === 0 ? 'var(--accent)' : ''; };
  function show() {
    clearInterval(iv);
    if (i >= steps.length) {
      pg.innerHTML = ''; of.textContent = ''; st.textContent = 'Routine complete!'; tm.textContent = '🎉'; tm.style.fontSize = '64px';
      acts.innerHTML = `<button class="btn" data-a="closeFull">Finish</button>`; confetti(); return;
    }
    pg.innerHTML = steps.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('');
    of.textContent = `Step ${i + 1} of ${steps.length}`; st.textContent = steps[i].title;
    left = (steps[i].mins || 0) * 60; paint();
    if (left) iv = setInterval(() => { if (left > 0) { left--; paint(); if (!left) buzz(); } }, 1000);
  }
  show();
}

/* =========================================================
   ACTIONS
   ========================================================= */
const A = {
  tab(el) { go(el.dataset.to); },
  go(el) { go(el.dataset.to); },
  plan(el) { if (el.dataset.r) ui.routine = el.dataset.r; go('plan/' + el.dataset.seg); },
  closeSheet() { closeSheet(); },
  closeFull() { closeFull(); },
  pick(el) {
    const g = el.dataset.g, v = el.dataset.v, wrap = el.closest('.sheet') || document;
    if (el.hasAttribute('data-multi')) { const s = new Set(form[g]); s.has(v) ? s.delete(v) : s.add(v); form[g] = [...s]; el.classList.toggle('on'); }
    else { form[g] = v; $$(`[data-g="${g}"]`, wrap).forEach(b => b.classList.toggle('on', b === el)); }
  },
  habit(el) {
    const h = S.habits.find(x => x.id === el.dataset.id), k = el.dataset.d || TODAY(); if (!h) return;
    if (h.type === 'build' || h.type === 'quit') { if (el.classList.contains('wd')) habitDaySheet(h, k); else hStep(h, k, +1); return; }
    if (h.type === 'auto') { toast('This habit completes automatically ✨'); return; }
    const on = toggleHabit(h.id, k); buzz(); commit();
    if (on && k === TODAY()) {
      const hs = habitsFor(k);
      if (hs.length > 1 && hs.every(x => isDone(x, k))) { confetti(); toast('All habits done today! 🎉'); }
      else { const s = streak(h); if (s >= 3) toast(`🔥 ${s}-day streak!`); }
    }
  },
  task(el) {
    const x = S.tasks.find(t => t.id === el.dataset.id); if (!x) return;
    x.done = !x.done; x.doneAt = x.done ? TODAY() : ''; buzz(); commit();
  },
  newTask(el) { taskSheet(null, el.dataset.d); },
  editTask(el) { taskSheet(el.dataset.id); },
  taskFilter(el) { ui.taskFilter = el.dataset.v; render(); },
  clearDone() { confirmSheet('Clear completed tasks?', 'Completed tasks will be removed from your list.', 'Clear', () => { S.tasks = S.tasks.filter(t => !t.done); commit(); }); },
  newHabit() { habitSheet(); },
  editHabit(el) { habitSheet(el.dataset.id); },
  newGoal() { goalSheet(); },
  editGoal(el) { goalSheet(el.dataset.g); },
  goalStep(el) { const g = S.goals.find(x => x.id === el.dataset.g), s = g?.steps.find(x => x.id === el.dataset.id); if (!s) return; s.done = !s.done; buzz(); if (g.steps.every(x => x.done) && !g.done && s.done) toast('All steps done — mark the goal achieved? 🎯'); commit(); },
  addGoalStep(el) { const g = S.goals.find(x => x.id === el.dataset.g), t = val('#g-step').trim(); if (!t) return shake('#g-step'); g.steps.push({ id: uid(), title: t, done: false }); commit(); $('#g-step')?.focus(); },
  delGoalStep(el) { const g = S.goals.find(x => x.id === el.dataset.g); g.steps = g.steps.filter(s => s.id !== el.dataset.id); commit(); },
  goalDone(el) { const g = S.goals.find(x => x.id === el.dataset.g); g.done = !g.done; if (g.done) { confetti(); toast('Goal achieved! So proud of you 🎉'); } commit(); },
  delGoal(el) { const g = S.goals.find(x => x.id === el.dataset.g); confirmSheet('Delete goal?', `“${esc(g.title)}” will be permanently removed.`, 'Delete goal', () => { S.goals = S.goals.filter(x => x !== g); save(); go('plan/goals'); }); },
  routineTab(el) { ui.routine = el.dataset.v; ui.rEdit = false; render(); },
  routineEdit() { ui.rEdit = !ui.rEdit; render(); },
  routineStep(el) { const t = TODAY(), rk = ui.routine, L = S.routineLog[t] = S.routineLog[t] || {}, a = L[rk] = L[rk] || [], i = a.indexOf(el.dataset.id); i >= 0 ? a.splice(i, 1) : a.push(el.dataset.id); buzz(); commit(); if (S.routines[rk].every(s => a.includes(s.id)) && i < 0) { confetti(); toast(`${ROUTINE_META[rk][1]} routine complete ✨`); } },
  addStep() { const t = val('#r-step').trim(); if (!t) return shake('#r-step'); S.routines[ui.routine].push({ id: uid(), title: t, mins: +val('#r-mins') }); commit(); $('#r-step')?.focus(); },
  delStep(el) { S.routines[ui.routine] = S.routines[ui.routine].filter(s => s.id !== el.dataset.id); commit(); },
  resetRoutine(el) { const L = S.routineLog[TODAY()]; if (L) L[el.dataset.r] = []; commit(); },
  runRoutine(el) { runRoutine(el.dataset.r); },
  calMove(el) { const d = pd(ui.calMonth); d.setMonth(d.getMonth() + +el.dataset.v); ui.calMonth = dk(d); render(); },
  calSel(el) { ui.selDay = el.dataset.v; if (el.dataset.v.slice(0, 7) !== ui.calMonth.slice(0, 7)) ui.calMonth = el.dataset.v.slice(0, 8) + '01'; render(); },
  calToday() { ui.calMonth = TODAY().slice(0, 8) + '01'; ui.selDay = TODAY(); render(); },
  mood(el) { const t = TODAY(), v = +el.dataset.v; S.mood[t] = { ...(S.mood[t] || {}), mood: v }; buzz(); commit(); },
  energy(el) { const t = TODAY(); S.mood[t] = { ...(S.mood[t] || {}), energy: +el.dataset.v }; commit(); },
  water(el) {
    const t = TODAY(), g = S.profile.waterGoal, before = S.water[t] || 0;
    S.water[t] = clamp(before + +el.dataset.v, 0, 30); buzz(); commit();
    if (before < g && S.water[t] >= g) { confetti(); toast('Hydration goal reached 💧'); }
  },
  waterSet(el) {
    const t = TODAY(), v = +el.dataset.v, g = S.profile.waterGoal, before = S.water[t] || 0;
    S.water[t] = before === v ? v - 1 : v; buzz(); commit();
    if (before < g && S.water[t] >= g) { confetti(); toast('Hydration goal reached 💧'); }
  },
  logSleep(el) { sleepSheet(el.dataset.d); },
  logMove() { moveSheet(); },
  delMove(el) { S.moves = S.moves.filter(m => m.id !== el.dataset.id); commit(); },
  foodDay(el) { const k = addD(ui.foodDay || TODAY(), +el.dataset.v); if (k > TODAY()) return; ui.foodDay = k; render(); },
  foodFeel(el) { const k = ui.foodDay || TODAY(), m = S.meals[k] = S.meals[k] || {}; m.feel = m.feel === el.dataset.v ? '' : el.dataset.v; commit(); },
  breathe() { breathe(); },
  shufflePrompt() { ui.promptShift++; render(); },
  finishWrite() { save(); go('growth'); },
  delEntry() { confirmSheet('Delete entry?', 'This journal entry will be permanently removed.', 'Delete', () => { S.journal = S.journal.filter(j => j.id !== ui.writeId); save(); go('growth'); }); },
  editVision(el) { visionSheet(el.dataset.id); },
  editRead(el) { readSheet(el.dataset.id); },
  cycleRead(el) { const x = S.reading.find(r => r.id === el.dataset.id); x.status = { todo: 'doing', doing: 'done', done: 'todo' }[x.status]; commit(); },
  prange(el) { ui.prange = +el.dataset.v; render(); },
  editName() { nameSheet(false); },
  goal(el) { const k = el.dataset.k, lim = { waterGoal: [1, 20], sleepGoal: [4, 12], moveGoal: [5, 240], kcalGoal: [1000, 4000], proteinGoal: [20, 250], carbGoal: [50, 500], fatGoal: [20, 200] }[k]; S.profile[k] = clamp(+(S.profile[k] + +el.dataset.v).toFixed(1), ...lim); commit(); },
  theme(el) { S.profile.theme = el.dataset.v; commit(); },
  accent(el) { S.profile.accent = el.dataset.v; commit(); },
  async exportData() {
    const name = `reset-backup-${TODAY()}.json`, blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
    try {
      const file = new File([blob], name, { type: 'application/json' });
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: 'RESET backup' }); return; }
    } catch (e) { if (e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('Backup saved');
  },
  eraseAll() { confirmSheet('Erase everything?', 'All your habits, tasks, journal entries and history will be deleted from this device. Consider making a backup first.', 'Erase all data', () => { S = fresh(); seedHabits(S); S.profile.onboarded = true; commit(); toast('Fresh start 🌱'); go('home'); }); },
};

/* =========================================================
   v6 — BRAND, ART & MODULE FRAMEWORK
   ========================================================= */
const LOGO = `<svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="lgR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C9D9BC"/><stop offset=".6" stop-color="#8FB07C"/><stop offset="1" stop-color="#D9B97C"/></linearGradient></defs><path d="M26 7.2A14.5 14.5 0 1 0 34.3 22" fill="none" stroke="url(#lgR)" stroke-width="2.6" stroke-linecap="round"/><path d="M22.5 9.5c3.2-5.6 9.4-7.4 15-6.3-1.8 5.8-7.4 9-15 6.3z" fill="#88AC74"/><path d="M23.4 9.2c4-2.2 8-3.9 12.6-5" stroke="#EEF4E8" stroke-width=".9" fill="none" stroke-linecap="round"/></svg>`;
const WAVES = `<svg class="waves" viewBox="0 0 400 230" preserveAspectRatio="none" aria-hidden="true"><path d="M150 0C210 40 260 70 330 60 365 55 390 40 400 30V0Z" fill="var(--wave2)"/><path d="M220 0c30 50 80 95 140 90 18-1 32-6 40-12V0Z" fill="var(--wave1)"/><path d="M0 170c70-30 130 10 200-5s110-60 200-45" fill="none" stroke="var(--wave1)" stroke-width="2"/></svg>`;

Object.assign(I, {
  bell: svg('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'),
  gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.5-2-3.4-2.3.9a7.5 7.5 0 0 0-2.6-1.5L14 2.5h-4l-.5 2.5a7.5 7.5 0 0 0-2.6 1.5L4.6 5.6l-2 3.4 2 1.5a7.6 7.6 0 0 0 0 3l-2 1.5 2 3.4 2.3-.9a7.5 7.5 0 0 0 2.6 1.5l.5 2.5h4l.5-2.5a7.5 7.5 0 0 0 2.6-1.5l2.3.9 2-3.4z"/>'),
  steps: svg('<path d="M8.5 3.5c1.7 0 2.7 2 2.7 4.3S10 12 8.5 12 5.8 10.1 5.8 7.8s1-4.3 2.7-4.3zM6.3 14.6l4.4-.4.3 2.2a2.2 2.2 0 1 1-4.4.6zM15.5 7.5c1.7 0 2.7 2 2.7 4.3s-1.2 4.2-2.7 4.2-2.7-1.9-2.7-4.2 1-4.3 2.7-4.3zM13.3 18.6l4.4.4-.3 2.2a2.2 2.2 0 1 1-4.4-.5z"/>'),
  dumbbell: svg('<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>'),
  apple: svg('<path d="M12 7.6c-1.6-1-5.1-1.3-6.4 1.7-1.4 3.2.4 8.6 2.8 10.3 1.3.9 2.3.4 3.6.4s2.3.5 3.6-.4c2.4-1.7 4.2-7.1 2.8-10.3C17.1 6.3 13.6 6.6 12 7.6z"/><path d="M12 7.6c0-2 .8-3.6 2.8-4.6"/>'),
  mealcal: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 9.5h17M8 3v4M16 3v4M9.5 12.5v5M8 12.5v1.8a1.5 1.5 0 0 0 3 0v-1.8M15 12.5v5M15 12.5c-1.2.6-1.7 1.6-1.7 2.8H15"/>'),
  bed: svg('<path d="M3 18.5V6M3 14h18v4.5M21 14v-2.5a3 3 0 0 0-3-3h-7.5V14"/><circle cx="7" cy="11" r="1.8"/>'),
  lotus: svg('<path d="M12 19c-3.5 0-7-2-8.5-5.5 2.5-.5 5.5.2 8.5 3 3-2.8 6-3.5 8.5-3C19 17 15.5 19 12 19z"/><path d="M12 16.5c-2-2.5-2.5-6.5 0-11 2.5 4.5 2 8.5 0 11zM8.2 14.6C6.8 12.2 7 9.6 7.6 8M15.8 14.6c1.4-2.4 1.2-5 .6-6.6"/>'),
  stretch: svg('<circle cx="12" cy="4.5" r="1.8"/><path d="M4 9l8 1.5L20 9M12 10.5V15l-3.5 6M12 15l3.5 6"/>'),
  grad: svg('<path d="M2.5 9 12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v4.5c1.5 1.5 3.5 2.2 5.5 2.2s4-.7 5.5-2.2V11M21.5 9v5"/>'),
  layers: svg('<path d="M12 3.5 21 8l-9 4.5L3 8z"/><path d="M3 12l9 4.5 9-4.5M3 16l9 4.5 9-4.5"/>'),
  palette: svg('<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.2-1-1.6-1-2.6 0-1 .8-1.7 1.8-1.7h2.2a3.7 3.7 0 0 0 3.7-3.7C20.5 6.9 16.7 3.5 12 3.5z"/><circle cx="7.8" cy="11" r="1"/><circle cx="10" cy="7.5" r="1"/><circle cx="14.5" cy="7.5" r="1"/>'),
  brain: svg('<path d="M9.2 4.5A2.5 2.5 0 0 0 6.6 7a2.8 2.8 0 0 0-2 5 3 3 0 0 0 1.5 5 2.8 2.8 0 0 0 5 1.5V6.2a1.8 1.8 0 0 0-1.9-1.7zM14.8 4.5A2.5 2.5 0 0 1 17.4 7a2.8 2.8 0 0 1 2 5 3 3 0 0 1-1.5 5 2.8 2.8 0 0 1-5 1.5V6.2a1.8 1.8 0 0 1 1.9-1.7z"/>'),
  bookOpen: svg('<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13"/>'),
  star: svg('<path d="m12 3.8 2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8z"/>'),
  clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  wallet: svg('<path d="M4 8a2 2 0 0 1 2-2h11.5v2.5"/><rect x="4" y="8.5" width="16.5" height="11" rx="2"/><path d="M16.5 14h.01"/>'),
  folder: svg('<path d="M3.5 7A1.5 1.5 0 0 1 5 5.5h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5V18a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18z"/>'),
  chat: svg('<path d="M20 15a2 2 0 0 1-2 2H8l-4 3.5V6.5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z"/>'),
  bulb: svg('<path d="M9 17.5h6M10 20.5h4M12 3.5a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-.6c0-.8.4-1.5 1-2A6 6 0 0 0 12 3.5z"/>'),
  eye: svg('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'),
  cart: svg('<path d="M3 4h2.5l2 11h11l2-8H7"/><circle cx="9" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/>'),
  leaf: svg('<path d="M5 19c0-8 5-13.5 15-14-.5 10-6 15-14 15M5 19l7-7"/>'),
  sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'),
  list: svg('<path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01"/>'),
  heartHand: svg('<path d="M12 18.5s-6.5-3.8-6.5-8.8A3.7 3.7 0 0 1 12 7.4a3.7 3.7 0 0 1 6.5 2.3c0 5-6.5 8.8-6.5 8.8z"/>'),
});

/* soft illustrations (original, drawn in SVG) */
const ART = {
  stones: `<svg viewBox="0 0 320 120" aria-hidden="true"><defs><linearGradient id="aS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F8F2E8"/><stop offset="1" stop-color="#EADFCC"/></linearGradient></defs><rect width="320" height="120" fill="url(#aS)"/><path d="M262 120c-2-28 6-54 24-74" stroke="#9DB58B" stroke-width="1.5" fill="none"/><path d="M270 82c-15-6-24-19-25-33 15 3 24 15 25 33zM279 63c9-13 23-18 35-17-3 13-17 20-35 17zM265 104c-16-1-29-10-34-24 16-1 29 8 34 24zM283 46c2-14 11-24 22-28 1 13-7 24-22 28z" fill="#BCCFAC"/><ellipse cx="150" cy="111" rx="62" ry="8" fill="#DDD0B9"/><ellipse cx="150" cy="98" rx="45" ry="14" fill="#B9AE9E"/><ellipse cx="148" cy="76" rx="34" ry="11.5" fill="#CCC2B2"/><ellipse cx="151" cy="57" rx="25" ry="9.5" fill="#ABA193"/><ellipse cx="149" cy="41" rx="16" ry="7.5" fill="#D6CDBE"/><path d="M30 120c10-20 20-30 34-36" stroke="#C7D6B9" stroke-width="1.2" fill="none"/><path d="M48 98c-10-3-16-11-16-20 10 2 16 10 16 20z" fill="#CFDCC2"/></svg>`,
  books: `<svg viewBox="0 0 320 120" aria-hidden="true"><defs><linearGradient id="aB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F8F3EA"/><stop offset="1" stop-color="#ECE2D0"/></linearGradient></defs><rect width="320" height="120" fill="url(#aB)"/><rect x="88" y="94" width="128" height="16" rx="3" fill="#D8C9AE"/><rect x="96" y="78" width="112" height="16" rx="3" fill="#B9C8AA"/><rect x="92" y="62" width="120" height="16" rx="3" fill="#E3D7C2"/><rect x="100" y="46" width="104" height="16" rx="3" fill="#C9B79A"/><path d="M100 54h104M96 86h112" stroke="#fff" stroke-opacity=".5"/><path d="M244 110h28l-4-26h-20z" fill="#D9C7AA"/><path d="M258 84c-2-18 3-34 14-44M258 84c-8-10-18-14-28-12M258 84c8-10 20-12 30-9M260 66c-9-6-12-15-11-24" stroke="#93AE80" stroke-width="1.5" fill="none"/><path d="M272 40c4-8 11-12 18-12-2 8-9 13-18 12zM230 72c-6-6-7-13-5-19 6 4 8 11 5 19zM288 75c7-4 14-3 19 0-6 5-13 5-19 0zM249 42c-3-8-2-15 2-20 4 6 3 13-2 20z" fill="#B6CBA4"/></svg>`,
  lotus: `<svg viewBox="0 0 320 120" aria-hidden="true"><defs><linearGradient id="aL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7F1E6"/><stop offset="1" stop-color="#E7EEE0"/></linearGradient></defs><rect width="320" height="120" fill="url(#aL)"/><path d="M40 104c40-6 80 6 120 0s80-6 120 0" stroke="#C9D8BD" stroke-width="2" fill="none"/><path d="M70 114c30-4 60 4 90 0s60-4 90 0" stroke="#D9E3CF" stroke-width="2" fill="none"/><path d="M160 92c-10-14-12-36 0-58 12 22 10 44 0 58z" fill="#F2E3D3"/><path d="M160 92c-18-6-30-22-32-44 18 6 28 24 32 44zM160 92c18-6 30-22 32-44-18 6-28 24-32 44z" fill="#EAD3BF"/><path d="M160 94c-26 2-44-8-52-24 22-2 40 8 52 24zM160 94c26 2 44-8 52-24-22-2-40 8-52 24z" fill="#E2C6AF"/><ellipse cx="160" cy="96" rx="40" ry="5" fill="#B9CCA8"/></svg>`,
  sunrise: `<svg viewBox="0 0 320 120" aria-hidden="true"><defs><linearGradient id="aR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FAF2E4"/><stop offset="1" stop-color="#F1E2C8"/></linearGradient></defs><rect width="320" height="120" fill="url(#aR)"/><circle cx="210" cy="78" r="26" fill="#EBCB92" opacity=".8"/><path d="M0 92c50-24 90-26 140-10s90 4 120-12 50-8 60-4v54H0z" fill="#C8D7B8"/><path d="M0 104c60-14 110-8 160 0s110 6 160-6v22H0z" fill="#A9C095"/><path d="M60 70c4-12 10-20 18-24M78 50c-2 6-1 12 2 16" stroke="#93AC80" stroke-width="1.2" fill="none"/></svg>`,
  leaves: `<svg viewBox="0 0 320 120" aria-hidden="true"><defs><linearGradient id="aV" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7F2E9"/><stop offset="1" stop-color="#E8EFE0"/></linearGradient></defs><rect width="320" height="120" fill="url(#aV)"/><path d="M40 120C90 80 150 60 230 54" stroke="#9DB58B" stroke-width="1.6" fill="none"/><g fill="#BED0AE"><path d="M80 92c-6-14-2-28 8-36 6 14 2 28-8 36zM112 76c-2-15 5-28 16-33 3 15-4 28-16 33zM146 66c1-15 10-26 22-29 0 15-9 26-22 29zM182 60c3-14 14-23 26-24-2 14-13 23-26 24z"/><path d="M96 96c14-6 28-4 36 4-14 6-28 4-36-4zM130 82c14-5 28-2 35 7-14 5-28 2-35-7zM166 72c14-4 27 0 34 9-14 4-27 0-34-9zM204 62c13-3 25 2 31 11-13 3-25-2-31-11z" fill="#CFDDC2"/></g><circle cx="272" cy="34" r="14" fill="#EBD7AE" opacity=".7"/></svg>`,
  mountain: `<svg viewBox="0 0 320 120" aria-hidden="true"><defs><linearGradient id="aM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6EEE2"/><stop offset="1" stop-color="#EFD9BC"/></linearGradient></defs><rect width="320" height="120" fill="url(#aM)"/><circle cx="160" cy="70" r="22" fill="#F0CF98"/><path d="M0 90l60-36 40 22 60-44 70 50 40-20 50 28v30H0z" fill="#B7C9A6"/><path d="M0 104l80-20 60 12 70-18 110 22v20H0z" fill="#93AE80"/></svg>`,
};
const art = k => `<div class="art">${ART[k]}</div>`;

/* ---------- framework ---------- */
ui.mt = ui.mt || {};
const curTab = (k, tabs) => tabs.some(t => t[0] === ui.mt[k]) ? ui.mt[k] : tabs[0][0];
function pendingReminders() {
  const t = TODAY(), r = [];
  habitsFor(t).filter(h => !isDone(h, t)).forEach(h => r.push([h.img ? `<img src="${h.img}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:14px">` : h.emoji, h.title, 'Habit', 'plan/habits']));
  S.tasks.filter(x => !x.done && x.date && x.date <= t).forEach(x => r.push(['✅', x.title, x.date < t ? 'Overdue task' : 'Task' + (x.time ? ' · ' + x.time : ''), 'plan/tasks']));
  const w = +S.waterMl[t] || 0, wg = +S.profile.waterGoalMl || 2000; if (w < wg) r.push(['💧', S.profile.waterUnit === 'liters' ? `${Math.round((wg - w) / 10) / 100} L more water` : `${Math.ceil((wg - w) / (+S.profile.glassMl || 250))} more glasses of water`, 'Hydration', 'health/water']);
  return r;
}
function appHead() {
  const n = pendingReminders().length;
  return `<div class="apphead"><button class="logo" data-a="go" data-to="home" aria-label="RESET home">${LOGO}<span>RESET</span></button><div class="headicons"><button class="hicon" data-a="reminders" aria-label="Reminders">${I.bell}${n ? '<i class="hdot"></i>' : ''}</button><button class="hicon" data-a="go" data-to="profile" aria-label="Settings">${I.gear}</button></div></div>`;
}
function modHead(key, title, back, tabs = []) {
  const t = tabs.length ? curTab(key, tabs) : '';
  return [`${WAVES}${appHead()}<div class="subhead"><button class="backcirc" data-a="go" data-to="${back}" aria-label="Back">${I.left}</button><h1 class="title sm">${title}</h1><span class="sp"></span></div>${tabs.length ? `<div class="ptabs">${tabs.map(([id, l]) => `<button class="${t === id ? 'on' : ''}" data-a="mtab" data-k="${key}" data-v="${id}">${l}</button>`).join('')}</div>` : ''}`, t];
}
const hubTiles = mods => `<div class="tiles">${mods.map(([to, l, ic, sub], i) => `<button class="mtile ${mods.length % 2 && i === mods.length - 1 ? 'wide' : ''}" data-a="go" data-to="${to}">${ic}<span>${mods.length % 2 && i === mods.length - 1 ? `<b>${l}</b><br><small>${sub || ''}</small>` : `<b>${l}</b>`}</span>${!(mods.length % 2 && i === mods.length - 1) && sub ? `<small>${sub}</small>` : ''}</button>`).join('')}</div>`;
const nrow = (ic, t, sub, attrs, right = I.right) => `<button class="nrow" ${attrs}><span class="ni">${ic}</span><span class="body"><span class="t">${t}</span>${sub ? `<span class="m">${sub}</span>` : ''}</span><span class="chev">${right}</span></button>`;
const pbar = (p, c) => `<div class="bar" style="--c:${c || 'var(--accent)'}"><i style="width:${clamp(p, 0, 1) * 100}%"></i></div>`;
const listCard = inner => `<section class="card" style="padding:4px 18px">${inner}</section>`;
const pill = (a, label, attrs = '') => `<div class="pill-wrap"><button class="pill" data-a="${a}" ${attrs}>${I.plus} ${label}</button></div>`;
const sectionT = (t, right = '') => `<div class="section-title"><span class="h2">${t}</span>${right}</div>`;
const kv = (ic, k, v) => `<div class="kv">${ic}<span class="k">${k}</span><b>${v}</b></div>`;

/* generic form sheet */
function itemSheet({ title, item, fields, onSave, onDel, extra = '', saveLabel }) {
  form = {};
  const v = item || {};
  const html = fields.map(f => {
    const v0 = v[f.k] ?? f.def ?? '';
    if (f.t === 'pick' || f.t === 'multi') {
      form[f.k] = f.t === 'multi' ? (v0 || []).map(String) : String(v0);
      return `<div class="field"><span>${f.l}</span><div class="${f.cls || 'chips'}" style="margin:0">${pickGroup(f.k, f.opts.map(o => [String(o[0]), o[1], f.ocls || 'chip']), form[f.k], f.t === 'multi')}</div></div>`;
    }
    if (f.t === 'range') return `<label class="field"><span>${f.l} · <b id="rv-${f.k}">${v0 || 0}%</b></span><input type="range" class="range" id="ff-${f.k}" data-rv="rv-${f.k}" min="0" max="100" step="5" value="${v0 || 0}"></label>`;
    if (f.t === 'textarea') return `<label class="field"><span>${f.l}</span><textarea class="input" id="ff-${f.k}" placeholder="${esc(f.ph || '')}" rows="${f.rows || 3}">${esc(v0)}</textarea></label>`;
    return `<label class="field"><span>${f.l}</span><input class="input" id="ff-${f.k}" type="${f.t || 'text'}" ${f.t === 'number' ? 'inputmode="decimal" min="0"' : ''} placeholder="${esc(f.ph || '')}" value="${esc(v0)}" autocomplete="off"></label>`;
  }).join('');
  return openSheet(title, html + extra + `<button class="btn" data-a="save">${saveLabel || (item ? 'Save' : 'Add')}</button>` + (item && onDel ? `<button class="btn danger" style="margin-top:6px" data-a="del">Delete</button>` : ''), {
    save() {
      const out = {};
      for (const f of fields) {
        if (f.t === 'pick' || f.t === 'multi') out[f.k] = form[f.k];
        else { let x = val('#ff-' + f.k); if (f.t === 'number' || f.t === 'range') x = x === '' ? 0 : +x; else x = x.trim(); out[f.k] = x; }
        if (f.req && !out[f.k]) { shake('#ff-' + f.k); return; }
      }
      closeSheet(); onSave(out); commit();
    },
    del() { closeSheet(); onDel(); commit(); },
  });
}

/* guided steps player (routines, workouts, mobility, meditation) */
function runSteps({ label, steps, onStep, onFinish, auto = false, doneTitle = 'Well done 🌿' }) {
  let i = 0, left = 0, iv = null; const t0 = Date.now();
  const d = openFull(`<div class="eyebrow">${label}</div><div class="run-progress" style="margin-top:22px"></div><div class="small muted run-of"></div><div class="run-img"></div><div class="run-step"></div><div class="run-note muted"></div><div class="run-timer"></div>
    <div class="actions"><button class="btn" data-a="runDone">${I.check} ${auto ? 'Next' : 'Done'}</button><button class="btn ghost" style="margin-top:8px" data-a="runSkip">Skip</button></div>`, {
    runDone() { onStep && onStep(steps[i]); buzz(); i++; show(); },
    runSkip() { i++; show(); },
  }, () => clearInterval(iv));
  const ri = $('.run-img', d), pg = $('.run-progress', d), st = $('.run-step', d), nt = $('.run-note', d), tm = $('.run-timer', d), of = $('.run-of', d), acts = $('.actions', d);
  const paint = () => { tm.textContent = steps[i].secs ? `${Math.floor(left / 60)}:${pad(left % 60)}` : (steps[i].reps || '✓'); };
  function show() {
    clearInterval(iv);
    if (i >= steps.length) {
      ri.innerHTML = ''; pg.innerHTML = ''; of.textContent = ''; nt.textContent = 'Take a moment to notice how you feel.'; st.textContent = doneTitle; tm.textContent = '🎉';
      acts.innerHTML = `<button class="btn" data-a="closeFull">Finish</button>`;
      onFinish && onFinish(Math.max(1, Math.round((Date.now() - t0) / 60000))); save(); confetti(); return;
    }
    pg.innerHTML = steps.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('');
    of.textContent = `Step ${i + 1} of ${steps.length}`; ri.innerHTML = steps[i].img ? exImg(steps[i].img, 'run') : ''; d.classList.toggle('has-img', !!steps[i].img); st.textContent = steps[i].title; nt.textContent = steps[i].note || '';
    left = steps[i].secs || 0; paint();
    if (left) iv = setInterval(() => { if (left > 0) { left--; paint(); if (!left) { buzz(); if (auto) { onStep && onStep(steps[i]); i++; show(); } } } }, 1000);
  }
  show();
}

/* ---------- built-in content (original) ---------- */
const WORKOUT_TEMPLATES = [
  { id: 't-full', name: 'Full Body Beginner', mins: 25, ex: [['squat', 3, '12'], ['push', 3, '10'], ['glutes', 3, '15'], ['lunge', 3, '10 / leg'], ['plank', 3, '30 sec']] },
  { id: 't-tone', name: 'Strength & Tone', mins: 35, equip: 'weights', ex: [['squat', 3, '12'], ['row', 3, '12'], ['glutes', 3, '12'], ['press', 3, '10'], ['lateral', 3, '12'], ['triceps', 3, '12']] },
  { id: 't-bands', name: 'Resistance Band Session', mins: 25, equip: 'bands', ex: [['squat', 3, '15'], ['row', 3, '15'], ['press', 3, '12'], ['kickback', 3, '12 / leg'], ['lateral', 3, '12'], ['abduction', 2, '20 steps']] },
  { id: 't-weights', name: 'Dumbbell Basics', mins: 30, equip: 'weights', ex: [['squat', 3, '12'], ['push', 3, '10'], ['row', 3, '12'], ['glutes', 3, '12'], ['press', 3, '10'], ['biceps', 2, '12']] },
  { id: 't-core', name: 'Core & Posture', mins: 15, ex: [['deadbug', 3, '10 / side'], ['plank', 3, '30 sec'], ['superman', 3, '20 sec'], ['crunch', 2, '15'], ['glutes', 2, '12']] },
  { id: 't-cardio', name: 'Low-Impact Cardio', mins: 20, ex: [['starjump', 3, '40 sec'], ['climbers', 3, '30 sec'], ['squat', 3, '15'], ['stepup', 3, '10 / leg'], ['abduction', 3, '12 / side']] },
];
const MOBILITY = [
  { id: 'm-full', name: 'Full Body Mobility', steps: [['Neck stretch', 45, 'Ear toward shoulder, slow and gentle. Switch sides halfway.', 'Side_Neck_Stretch'], ['Shoulder circles', 45, 'Big, relaxed circles backward and forward.', 'Shoulder_Circles'], ['Cat stretch', 60, 'On all fours, round and arch your back with your breath.', 'Cat_Stretch'], ['World’s greatest stretch — left', 45, 'Lunge, hand down inside your front foot, rotate and reach up.', 'Worlds_Greatest_Stretch'], ['World’s greatest stretch — right', 45, 'Same on the other side.', 'Worlds_Greatest_Stretch'], ['Hip flexor stretch — left', 45, 'Half-kneel, tuck your pelvis, lean gently forward.', 'Kneeling_Hip_Flexor'], ['Hip flexor stretch — right', 45, 'Same on the other side.', 'Kneeling_Hip_Flexor'], ['Standing forward fold', 60, 'Soft knees, let your head and arms hang heavy.', 'Standing_Toe_Touches'], ['Upper back stretch', 60, 'Clasp your hands in front and round your upper back.', 'Upper_Back_Stretch'], ['Child’s pose', 60, 'Knees wide, arms long, breathe into your back.', 'Childs_Pose']] },
  { id: 'm-morning', name: 'Morning Wake-Up', steps: [['Full-body reach', 30, 'Stretch your arms overhead and lengthen through your sides.', 'Upward_Stretch'], ['Side bends', 40, 'Reach one arm over and lean gently. Alternate sides.', 'Standing_Lateral_Stretch'], ['Cat stretch', 45, 'Move slowly with your breath.', 'Cat_Stretch'], ['Hip circles', 40, 'Hands on hips, draw big circles both ways.', 'Standing_Hip_Circles'], ['Ankle circles', 30, 'Circle each ankle a few times.', 'Ankle_Circles'], ['Deep breaths', 30, 'Three slow breaths in through the nose, out through the mouth.', '']] },
  { id: 'm-desk', name: 'Desk Reset', steps: [['Chin to chest', 30, 'Let your chin drop gently and feel the back of your neck lengthen.', 'Chin_To_Chest_Stretch'], ['Side neck stretch', 40, 'Ear toward shoulder, opposite hand reaching down. Switch halfway.', 'Side_Neck_Stretch'], ['Torso rotation', 40, 'Sit or stand tall and rotate gently to each side.', 'Torso_Rotation'], ['Chest opener', 40, 'Open your arms wide and lift your chest.', 'Chest_And_Front_Of_Shoulder_Stretch'], ['Wrist stretch', 30, 'Gently pull each hand to the side to stretch your wrist.', 'Side_Wrist_Pull'], ['Triceps stretch', 30, 'Reach one hand down your back, other hand on the elbow. Switch.', 'Triceps_Stretch']] },
  { id: 'm-evening', name: 'Evening Unwind', steps: [['Seated forward fold', 60, 'Legs long, fold forward without forcing.', 'Seated_Floor_Hamstring_Stretch'], ['Figure-four stretch', 60, 'Ankle over opposite knee, gently draw in. Switch halfway.', 'Ankle_On_The_Knee'], ['Lying twist', 60, 'Knee across your body, shoulders on the floor. Switch halfway.', 'Lying_Crossover'], ['Knees to chest', 45, 'Hug your knees in and rock gently.', 'Hug_Knees_To_Chest'], ['Child’s pose', 60, 'Rest and breathe slowly.', 'Childs_Pose']] },
  { id: 'm-posture', name: 'Posture & Alignment', steps: [['Elbows back', 45, 'Hands on lower back, draw your elbows back and open the chest.', 'Elbows_Back'], ['Wall chest stretch', 45, 'Arm on a wall, turn gently away. Switch halfway.', 'One_Arm_Against_Wall'], ['Dynamic back stretch', 45, 'Reach up and open your chest, then return.', 'Dynamic_Back_Stretch'], ['Glute bridge hold', 40, 'Lift your hips and hold, breathing steadily.', 'Butt_Lift_Bridge'], ['Pelvic tilt', 30, 'Gently tilt your pelvis forward and back, standing tall.', 'Standing_Pelvic_Tilt']] },
  { id: 'm-legs', name: 'Legs & Hips Release', steps: [['Quad stretch — left', 40, 'Hold your foot behind you, knees together.', 'Quad_Stretch'], ['Quad stretch — right', 40, 'Same on the other side.', 'Quad_Stretch'], ['Calf stretch', 45, 'Hands on the wall, back leg straight, heel down.', 'Calf_Stretch_Hands_Against_Wall'], ['Hip flexor stretch', 60, 'Half-kneel and lean gently forward. Switch halfway.', 'Kneeling_Hip_Flexor'], ['Figure-four stretch', 60, 'Ankle over opposite knee. Switch halfway.', 'Ankle_On_The_Knee']] },
];
const mobMins = r => Math.round(sum(r.steps.map(s => s[1])) / 60);
const AFFIRMATIONS = ['I am allowed to take up space.', 'I grow a little every day.', 'I can do hard things, gently.', 'My pace is enough.', 'I choose calm over hurry.', 'I am learning to trust myself.', 'Rest makes me stronger.', 'I am worthy of the care I give others.', 'Today I focus on what I can control.', 'I welcome new beginnings.', 'My voice matters.', 'I am proud of how far I have come.', 'I treat my body with kindness.', 'Small steps still move me forward.'];
const SELFCARE = ['Take a warm shower or bath', 'Step outside for fresh air', 'Tidy one small space', 'Message someone you love', 'Listen to a favourite album', 'Cook something nourishing', 'Go to bed 30 minutes earlier', 'Spend 10 minutes without your phone', 'Stretch for 5 minutes', 'Write down one thing you’re proud of'];
const GROUNDING = [['5 things you can see', 30, 'Look around slowly and name them quietly.'], ['4 things you can touch', 30, 'Notice their texture and temperature.'], ['3 things you can hear', 30, 'Near and far sounds.'], ['2 things you can smell', 25, 'Or two scents you love.'], ['1 thing you can taste', 20, 'Or one thing you’re grateful for.'], ['One slow breath', 15, 'In for 4, out for 6.']];
const CREATIVE_PROMPTS = ['Write a song verse about your morning.', 'Take 5 photos of one colour around you.', 'Rearrange a favourite song in a new style.', 'Sketch your view from where you are sitting.', 'Write a 6-word story about today.', 'Cook a dish using only 5 ingredients.', 'Make a playlist that tells a story.', 'Describe a memory using only sounds and smells.', 'Hum a melody and record it before you forget.', 'Design your dream creative space on paper.', 'Write a letter to yourself in 5 years.', 'Turn a mistake into a new idea.'];
const LIFE_SKILLS = [
  ['productivity', 'Productivity', I.target, ['Choose your top 3 tasks each morning', 'Work in 25-minute focus blocks', 'Batch similar tasks together', 'Turn off non-essential notifications', 'End the day by planning tomorrow']],
  ['time', 'Time Management', I.clock, ['Time-block your calendar for deep work', 'Use the 2-minute rule for tiny tasks', 'Compare estimates with real time spent', 'Leave buffers between appointments', 'Say no to one thing that doesn’t fit your priorities']],
  ['finance', 'Finance Basics', I.wallet, ['Track every expense for one week', 'Set a simple monthly budget', 'Automate a small saving each payday', 'Start an emergency fund, step by step', 'Review subscriptions and cancel unused ones']],
  ['organization', 'Organization', I.folder, ['Give everything a home', 'Do a 10-minute daily tidy', 'Keep one place for notes and ideas', 'Declutter one drawer this week', 'Prepare tomorrow’s essentials the night before']],
  ['communication', 'Communication', I.chat, ['Listen to understand, not to reply', 'Use “I feel… when…” statements', 'Ask one open question in each conversation', 'Summarise back what you heard', 'Give specific, kind feedback']],
  ['wellbeing', 'Well-being & Balance', I.leaf, ['Protect a consistent sleep window', 'Schedule one restful activity each week', 'Set a clear end to your workday', 'Spend time in nature', 'Check in with your feelings without judgement']],
];
const PRACTICES = {
  mindfulness: ['Mindfulness', I.sun, '5–10 min', 'Rest your attention on the present moment: your breath, your body, the sounds around you. When your mind wanders, gently come back.'],
  meditation: ['Meditation', I.lotus, '5–20 min', 'Sit comfortably, close your eyes and follow your breath. There is nothing to achieve — just be here.'],
};

/* ---------- reminders (bell) ---------- */
A.reminders = () => {
  const r = pendingReminders();
  openSheet('Today', r.length ? `<p class="muted" style="margin:-8px 0 10px">${plural(r.length, 'thing')} still waiting for you — no pressure.</p><div>${r.map(([e, t, m, to]) => `<button class="nrow" data-a="remGo" data-to="${to}"><span class="ni">${e}</span><span class="body"><span class="t">${esc(t)}</span><span class="m">${m}</span></span><span class="chev">${I.right}</span></button>`).join('')}</div>` : emptyState('🌿', 'All caught up. Enjoy your day.'), { remGo(el) { closeSheet(true); go(el.dataset.to); } });
};
A.mtab = el => { ui.mt[el.dataset.k] = el.dataset.v; render(); };

/* =========================================================
   HEALTH
   ========================================================= */
/* ---------- Movement ---------- */
const ACT = id => ACTIVITIES.find(a => a[0] === id) || ACTIVITIES[7];
function hMovement() {
  const [h, tab] = modHead('movement', 'Movement', 'health', [['today', 'Today'], ['week', 'Week'], ['month', 'Month']]);
  const t = TODAY(), g = S.profile.moveGoal;
  if (tab === 'today') {
    const mv = moveMins(t), list = S.moves.filter(m => m.date === t);
    return h + `<section class="card hero">${ring(mv / g, 124, 11, 'var(--accent)', `<div>${I.steps.replace('<svg', '<svg style="width:22px;height:22px;margin:0 auto 2px;color:var(--accent-strong)"')}<b>${mv}</b><small>min</small></div>`)}
      <div class="hero-stats">${kv('', 'Daily goal', `${g} min`)}${kv('', 'Activities', list.length)}${S.steps[t] ? kv('', '👣 Steps', S.steps[t].toLocaleString('en-GB')) : ''}${kv('', 'Progress', Math.round(clamp(mv / g, 0, 1) * 100) + '%')}</div></section>
      ${pbar(mv / g)}<div style="height:14px"></div>
      ${sectionT('Activity')}
      ${list.length ? listCard(list.map(m => `<div class="item"><span style="font-size:24px">${ACT(m.type)[1]}</span><div class="body"><div class="t">${m.label || ACT(m.type)[2]}</div><div class="m">${m.mins} min</div></div><button class="delx" data-a="delMove" data-id="${m.id}" aria-label="Remove">${I.x}</button></div>`).join('')) : `<section class="card">${emptyState('🚶', 'Any movement counts. A short walk is a beautiful start.')}</section>`}
      ${pill('logMove', 'Log activity')}`;
  }
  const n = tab === 'week' ? 7 : 30, days = daysBack(n), vals = days.map(moveMins), tot = sum(vals);
  const by = {}; S.moves.filter(m => m.date >= days[0]).forEach(m => by[m.type] = (by[m.type] || 0) + (+m.mins || 0));
  const top = Object.entries(by).sort((a, b) => b[1] - a[1]);
  return h + `<div class="grid2"><div class="card stat" style="margin:0"><div class="v">${tot}<small> min</small></div><div class="k">Total active time</div></div><div class="card stat" style="margin:0"><div class="v">${days.filter(k => moveMins(k) >= g).length}<small>/${n}</small></div><div class="k">Goal days</div></div></div>
    <section class="card"><div class="card-head"><span class="eyebrow">Active minutes</span><span class="small muted">goal ${g}</span></div>${bars(vals, days.map(k => shortLbl(k, n)), { color: 'var(--accent)', goal: g })}</section>
    ${top.length ? `<section class="card"><div class="card-head"><span class="eyebrow">Favourite activities</span></div>${top.map(([k, m]) => `<div class="kv"><span style="font-size:20px">${ACT(k)[1]}</span><span class="k">${ACT(k)[2]}</span><b>${m} min</b></div>`).join('')}</section>` : ''}`;
}

/* ---------- Workout planner ---------- */
const parseEx = txt => txt.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const m = l.match(/^(.*?)\s*[—\-–:]?\s*(\d+)\s*[x×]\s*(.+)$/i); const e = m ? { id: uid(), name: m[1].trim(), sets: +m[2], reps: m[3].trim() } : { id: uid(), name: l, sets: 1, reps: '' }; const p = patternFor(e); if (p) e.pid = p[0]; return e; });
const exText = ex => ex.map(e => `${e.name} ${e.sets}x${e.reps}`).join('\n');
function workoutSheet(id) {
  const w = id ? S.workouts.find(x => x.id === id) : null;
  itemSheet({
    title: w ? 'Edit workout' : 'New workout', item: w ? { ...w, exs: exText(w.exercises), days: w.days, equip: w.equip || S.profile.equip || 'body' } : { days: [], equip: S.profile.equip || 'body' },
    fields: [{ k: 'name', l: 'Name', req: 1, ph: 'e.g. Strength & Tone' }, { k: 'equip', l: 'Equipment', t: 'pick', opts: EQUIP.map(([e, l, ic]) => [e, `${ic} ${l}`]) }, { k: 'days', l: 'Planned days', t: 'multi', cls: 'days', ocls: '', opts: DAY_ORDER.map(d => [d, DAY_LETTER[d]]) }, { k: 'mins', l: 'Approx. minutes', t: 'number', def: 30 }, { k: 'exs', l: 'Exercises — one per line, e.g. “Squat 3x12”', t: 'textarea', rows: 6, ph: 'Squat 3x12\nRow 3x12\nPlank 3x30 sec' }],
    extra: '<p class="small muted" style="margin:-6px 2px 14px">Names like Squat, Lunge, Row, Push-up, Shoulder press, Plank or Crunch show photo guides automatically.</p>',
    onSave: o => { const data = { name: o.name, equip: o.equip || 'body', days: o.days.map(Number), mins: o.mins || 30, exercises: parseEx(o.exs) }; if (w) Object.assign(w, data); else S.workouts.push({ id: uid(), created: TODAY(), ...data }); },
    onDel: () => { S.workouts = S.workouts.filter(x => x !== w); },
  });
}
function startWorkout(w) {
  const eq = w.equip || S.profile.equip || 'body';
  const steps = w.exercises.map(e => { const p = patternFor(e), vid = p ? variantOf(p, eq) : null, info = vid ? exInfo(vid) : null; return { title: e.name, reps: e.reps ? `${e.sets} × ${e.reps}` : '✓', img: vid || '', note: info ? ((info.steps[0] || '').split(/(?<=\.)\s/)[0]) : '' }; });
  if (!steps.length) return toast('Add some exercises first');
  needMedia();
  runSteps({ label: '💪 ' + w.name + ' · ' + EQUIP.find(x => x[0] === eq)[1], steps, onFinish: mins => { const m = Math.max(mins, 5); S.workoutLog.push({ id: uid(), date: TODAY(), wid: w.id, name: w.name, mins: m }); S.moves.push({ id: uid(), date: TODAY(), type: 'strength', mins: m, label: w.name }); }, doneTitle: 'Workout complete!' });
}
function hWorkout() {
  const [h, tab] = modHead('workout', 'Workout Planner', 'health', [['program', 'My Plan'], ['mine', 'My Workouts'], ['library', 'Library'], ['progress', 'Progress']]);
  const t = TODAY();
  if (tab === 'program') return h + planScreen();
  needMedia();
  if (tab === 'mine') {
    const todays = S.workouts.filter(w => w.days?.includes(dow(t)));
    const cur = todays[0] || S.workouts[0];
    const weekDone = S.workoutLog.filter(l => l.date >= addD(t, -6)).length;
    const curImgs = cur ? cur.exercises.map(e => { const p = patternFor(e); return p ? variantOf(p, cur.equip || 'body') : null; }).filter(Boolean).slice(0, 4) : [];
    return h + `<div class="seg">${EQUIP.map(([e, l, ic]) => `<button class="${(S.profile.equip || 'body') === e ? 'on' : ''}" data-a="setEquip" data-v="${e}">${ic} ${l}</button>`).join('')}</div>`
      + (cur ? `<div class="art-card">${curImgs.length ? `<div class="thumbs">${curImgs.map(thumb).join('')}</div>` : art('sunrise')}<div class="inner"><div class="eyebrow">${todays.length ? 'Today’s workout' : 'Current program'}</div><div class="h2" style="margin:4px 0 2px">${esc(cur.name)}</div><div class="small muted">${EQUIP.find(x => x[0] === (cur.equip || 'body'))[2]} ${EQUIP.find(x => x[0] === (cur.equip || 'body'))[1]} · ${plural(cur.exercises.length, 'exercise')} · about ${cur.mins} min</div>
      <div class="row small" style="margin-top:12px"><span class="muted">This week</span><span class="spacer"></span><b>${weekDone}/${cur.days?.length || 3} sessions</b></div>${pbar(weekDone / (cur.days?.length || 3))}
      <button class="btn" style="margin-top:14px" data-a="wStart" data-id="${cur.id}">${I.play} Start workout</button></div></div>` : `<div class="art-card">${art('sunrise')}<div class="inner"><div class="h3">Build your first workout</div><p class="small muted" style="margin:4px 0 12px">Create your own, or add a ready-made plan from the Library.</p><button class="btn soft" data-a="mtab" data-k="workout" data-v="library">Browse library</button></div></div>`)
      + (S.workouts.length ? sectionT('My workouts') + listCard(S.workouts.map(w => `<div class="item"><span class="ni" style="width:42px;height:42px;border-radius:14px;background:var(--accent-soft);display:grid;place-items:center;font-size:20px">${EQUIP.find(x => x[0] === (w.equip || 'body'))[2]}</span><button class="body" style="text-align:left" data-a="wEdit" data-id="${w.id}"><div class="t">${esc(w.name)}</div><div class="m">${plural(w.exercises.length, 'exercise')} · ${w.mins} min${w.days?.length ? ' · ' + DAY_ORDER.filter(d => w.days.includes(d)).map(d => ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][d]).join(' ') : ''}</div></button><button class="iconbtn" data-a="wStart" data-id="${w.id}" aria-label="Start" style="color:var(--accent-strong)">${I.play}</button></div>`).join('')) : '')
      + pill('wNew', 'New workout');
  }
  if (tab === 'library') {
    const eq = S.profile.equip || 'body', groups = [...new Set(PATTERNS.map(p => p[2]))];
    return h + `<div class="seg">${EQUIP.map(([e, l, ic]) => `<button class="${eq === e ? 'on' : ''}" data-a="setEquip" data-v="${e}">${ic} ${l}</button>`).join('')}</div>`
      + sectionT('Ready-made plans') + listCard(WORKOUT_TEMPLATES.map(w => `<div class="item"><span class="ni" style="width:42px;height:42px;border-radius:14px;background:var(--sand-soft);display:grid;place-items:center;font-size:20px">${EQUIP.find(x => x[0] === (w.equip || eq))[2]}</span><div class="body"><div class="t">${w.name}</div><div class="m">${plural(w.ex.length, 'exercise')} · ${w.mins} min${w.equip ? ' · ' + EQUIP.find(x => x[0] === w.equip)[1] : ''}</div></div><button class="btn soft sm" data-a="wAdd" data-id="${w.id}">${S.workouts.some(x => x.tpl === w.id) ? 'Added ✓' : 'Add'}</button></div>`).join(''))
      + sectionT('Exercise library', '<span class="small muted">tap for photos & steps</span>')
      + groups.map(g => `<div class="eyebrow" style="margin:14px 2px 8px">${g}</div>` + listCard(PATTERNS.filter(p => p[2] === g).map(p => { const vid = p[EQI[eq]] || variantOf(p, eq); return `<button class="nrow" data-a="exOpen" data-p="${p[0]}">${thumb(vid)}<span class="body"><span class="t">${p[1]}</span><span class="m">${EQUIP.filter(([e]) => p[EQI[e]]).map(([, l, ic]) => ic + ' ' + l).join(' · ')}</span></span><span class="chev">${I.right}</span></button>`; }).join(''))).join('');
  }
  const weeks = 8, mon = addD(t, -((dow(t) + 6) % 7) - (weeks - 1) * 7);
  const wk = Array.from({ length: weeks }, (_, i) => { const s = addD(mon, i * 7), e = addD(s, 6); return S.workoutLog.filter(l => l.date >= s && l.date <= e).length; });
  const recent = [...S.workoutLog].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
  return h + `<div class="grid2"><div class="card stat" style="margin:0"><div class="v">${S.workoutLog.length}</div><div class="k">Workouts done</div></div><div class="card stat" style="margin:0"><div class="v">${sum(S.workoutLog.map(l => l.mins))}<small> min</small></div><div class="k">Training time</div></div></div>
    <section class="card"><div class="card-head"><span class="eyebrow">Sessions per week</span></div>${bars(wk, wk.map((_, i) => i === weeks - 1 ? 'Now' : `-${weeks - 1 - i}w`), { color: 'var(--accent)' })}</section>
    ${recent.length ? sectionT('Recent') + listCard(recent.map(l => `<div class="item"><span style="font-size:22px">💪</span><div class="body"><div class="t">${esc(l.name)}</div><div class="m">${relDay(l.date)} · ${l.mins} min</div></div></div>`).join('')) : `<section class="card">${emptyState('🌱', 'Your completed workouts will appear here.')}</section>`}`;
}
Object.assign(A, {
  wNew() { workoutSheet(); }, wEdit(el) { workoutSheet(el.dataset.id); },
  wStart(el) { const w = S.workouts.find(x => x.id === el.dataset.id); if (w) startWorkout(w); },
  setEquip(el) { S.profile.equip = el.dataset.v; commit(); },
  wAdd(el) { const tp = WORKOUT_TEMPLATES.find(x => x.id === el.dataset.id); if (S.workouts.some(x => x.tpl === tp.id)) return toast('Already in My Workouts'); S.workouts.push({ id: uid(), tpl: tp.id, name: tp.name, mins: tp.mins, equip: tp.equip || S.profile.equip || 'body', days: [1, 3, 5], created: TODAY(), exercises: tp.ex.map(([pid, sets, reps]) => ({ id: uid(), pid, name: pat(pid)[1], sets, reps })) }); commit(); toast('Added to My Workouts ✓'); },
});

/* ---------- Nutrition ---------- */
const foodItems = k => MEALS.flatMap(([m]) => (S.food[k]?.[m] || []));
function foodSheet(meal, id) {
  const k = ui.foodDay || TODAY(), arr = ((S.food[k] = S.food[k] || {})[meal] = S.food[k][meal] || []);
  const x = id ? arr.find(f => f.id === id) : null;
  const recent = S.foodRecent.slice(0, 10);
  itemSheet({
    title: x ? 'Edit food' : 'Add to ' + MEALS.find(m => m[0] === meal)[2].toLowerCase(), item: x,
    fields: [{ k: 'name', l: 'Food', req: 1, ph: 'e.g. Greek yogurt with berries' }, { k: 'kcal', l: 'Calories (kcal)', t: 'number', ph: 'optional' }, { k: 'p', l: 'Protein (g)', t: 'number', ph: '0' }, { k: 'c', l: 'Carbs (g)', t: 'number', ph: '0' }, { k: 'f', l: 'Fat (g)', t: 'number', ph: '0' }],
    extra: !x && recent.length ? `<div class="field"><span>Recent — tap to add</span><div class="chips" style="margin:0">${recent.map((r, i) => `<button class="chip" data-a="recentFood" data-i="${i}">${esc(r.name)}${r.kcal ? ` · ${r.kcal}` : ''}</button>`).join('')}</div></div>` : '',
    onSave: o => { if (x) Object.assign(x, o); else { arr.push({ id: uid(), ...o }); S.foodRecent = [{ name: o.name, kcal: o.kcal, p: o.p, c: o.c, f: o.f }, ...S.foodRecent.filter(r => r.name.toLowerCase() !== o.name.toLowerCase())].slice(0, 20); } },
    onDel: () => { const i = arr.indexOf(x); if (i >= 0) arr.splice(i, 1); },
  });
  sheetActs.recentFood = el => { const r = recent[+el.dataset.i]; arr.push({ id: uid(), ...r }); closeSheet(); commit(); toast(`${r.name} added`); };
}
function macroDonut(p, c, f, size = 132) {
  const tot = p * 4 + c * 4 + f * 9, r = (size - 16) / 2, C = 2 * Math.PI * r;
  if (!tot) return ring(0, size, 14, 'var(--accent)', `<div><b>—</b><small>no data</small></div>`);
  let off = 0; const seg = (v, col) => { const len = C * v / tot; const s = `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${col}" stroke-width="14" stroke-dasharray="${len.toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"/>`; off += len; return s; };
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--bg2)" stroke-width="14"/>${seg(p * 4, 'var(--accent)')}${seg(c * 4, 'var(--gold)')}${seg(f * 9, 'var(--move)')}</svg><div class="ring-label"><div><b>${Math.round(tot)}</b><small>kcal</small></div></div></div>`;
}
function hNutrition() {
  const [h, tab] = modHead('nutrition', 'Nutrition', 'health', [['diary', 'Diary'], ['macros', 'Macros'], ['stats', 'Stats']]);
  const k = ui.foodDay || TODAY(), P = S.profile, items = foodItems(k);
  const tk = sum(items.map(f => +f.kcal || 0)), tp = sum(items.map(f => +f.p || 0)), tc = sum(items.map(f => +f.c || 0)), tf = sum(items.map(f => +f.f || 0));
  const nav = `<section class="card" style="padding:10px 14px"><div class="cal-head" style="margin:0"><button class="iconbtn" data-a="foodDay" data-v="-1" aria-label="Previous day">${I.left}</button><div class="h3">${relDay(k)}</div><button class="iconbtn" data-a="foodDay" data-v="1" aria-label="Next day" ${k >= TODAY() ? 'disabled style="opacity:.3"' : ''}>${I.right}</button></div></section>`;
  if (tab === 'diary') {
    return h + nav + `<section class="card hero">${ring(tk / P.kcalGoal, 124, 11, 'var(--accent)', `<div>${I.apple.replace('<svg', '<svg style="width:20px;height:20px;margin:0 auto 2px;color:var(--accent-strong)"')}<b>${tk}</b><small>/ ${P.kcalGoal} kcal</small></div>`)}
      <div class="hero-stats"><div class="macro"><i style="background:var(--accent)"></i>Protein<b>${tp} g</b></div><div class="macro"><i style="background:var(--gold)"></i>Carbs<b>${tc} g</b></div><div class="macro"><i style="background:var(--move)"></i>Fat<b>${tf} g</b></div></div></section>`
      + MEALS.map(([id, e, l]) => { const a = S.food[k]?.[id] || []; return `<section class="card"><div class="meal-head"><span class="e">${e}</span><div class="body"><div class="h3">${l}</div><div class="small muted">${a.length ? sum(a.map(f => +f.kcal || 0)) + ' kcal' : 'Nothing logged'}</div></div><button class="addc" data-a="foodAdd" data-m="${id}" aria-label="Add food">${I.plus}</button></div>${a.length ? `<div style="margin-top:8px">${a.map(f => `<button class="foodrow" data-a="foodEdit" data-m="${id}" data-id="${f.id}"><span class="body" style="flex:1"><span class="t" style="font-weight:550">${esc(f.name)}</span>${f.p || f.c || f.f ? `<br><span class="small muted">P ${f.p || 0} · C ${f.c || 0} · F ${f.f || 0}</span>` : ''}</span><span class="small muted">${f.kcal ? f.kcal + ' kcal' : ''}</span></button>`).join('')}</div>` : ''}</section>`; }).join('')
      + `<section class="card tint-move"><div class="eyebrow" style="margin-bottom:8px">After eating, I felt…</div><div class="chips" style="margin:0">${['😌 Satisfied', '⚡ Energized', '😴 Sleepy', '🎈 Bloated', '😋 Still hungry'].map(f => `<button class="chip ${S.food[k]?.feel === f ? 'on' : ''}" data-a="foodFeel" data-v="${f}">${f}</button>`).join('')}</div></section>`;
  }
  if (tab === 'macros') {
    const row = (l, v, g, c) => `<div style="margin:12px 0"><div class="row small"><span><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${c};margin-right:6px"></i>${l}</span><span class="spacer"></span><b>${v} / ${g} g</b></div>${pbar(v / g, c)}</div>`;
    return h + nav + `<section class="card" style="display:flex;flex-direction:column;align-items:center">${macroDonut(tp, tc, tf, 150)}<div class="legend" style="margin-top:14px"><span><i style="background:var(--accent)"></i>Protein</span><span><i style="background:var(--gold)"></i>Carbs</span><span><i style="background:var(--move)"></i>Fat</span></div></section>
      ${calorieEstimate() ? `<section class="card tint-accent"><div class="row"><div class="body" style="flex:1"><div class="eyebrow">From your body profile</div><div class="small" style="color:var(--ink2);margin-top:4px">Suggested ${calorieEstimate().kcal} kcal · P ${calorieEstimate().protein} g · C ${calorieEstimate().carbs} g · F ${calorieEstimate().fat} g</div></div><button class="btn soft sm" data-a="applyCalories">Apply</button></div></section>` : `<section class="card tint-accent"><div class="small" style="color:var(--ink2)">Add your age, height and weight in <button class="link" data-a="go" data-to="profile/body">Body & measurements</button> to get personalised targets.</div></section>`}
      <section class="card"><div class="card-head"><span class="eyebrow">Daily targets</span><button class="link" data-a="go" data-to="profile">Edit</button></div>${row('Protein', tp, P.proteinGoal, 'var(--accent)')}${row('Carbs', tc, P.carbGoal, 'var(--gold)')}${row('Fat', tf, P.fatGoal, 'var(--move)')}</section>`;
  }
  const days = daysBack(7), vals = days.map(d => sum(foodItems(d).map(f => +f.kcal || 0))), logged = vals.filter(Boolean);
  return h + `<div class="grid2"><div class="card stat" style="margin:0"><div class="v">${logged.length ? Math.round(avg(logged)) : '—'}<small> kcal</small></div><div class="k">Daily average</div></div><div class="card stat" style="margin:0"><div class="v">${days.filter(d => foodItems(d).length).length}<small>/7</small></div><div class="k">Days logged</div></div></div>
    <section class="card"><div class="card-head"><span class="eyebrow">Calories · last 7 days</span><span class="small muted">goal ${P.kcalGoal}</span></div>${bars(vals, days.map(d => shortLbl(d, 7)), { color: 'var(--accent)', goal: P.kcalGoal })}</section>
    <section class="card tint-accent"><div class="small" style="color:var(--ink2)">Numbers are just information. Notice how food makes you feel — energy, mood, sleep — as much as what it adds up to.</div></section>`;
}
Object.assign(A, {
  foodAdd(el) { foodSheet(el.dataset.m); }, foodEdit(el) { foodSheet(el.dataset.m, el.dataset.id); },
  foodFeel(el) { const k = ui.foodDay || TODAY(), m = S.food[k] = S.food[k] || {}; m.feel = m.feel === el.dataset.v ? '' : el.dataset.v; commit(); },
});

/* ---------- Meal planner ---------- */
function recipeSheet(id) {
  const x = id ? S.recipes.find(r => r.id === id) : null;
  itemSheet({
    title: x ? 'Recipe' : 'New recipe', item: x,
    fields: [{ k: 'name', l: 'Recipe', req: 1, ph: 'e.g. Lentil bowl' }, { k: 'mins', l: 'Time (minutes)', t: 'number', ph: '30' }, { k: 'ing', l: 'Ingredients — one per line', t: 'textarea', rows: 5, ph: '1 cup lentils\n1 onion\n2 carrots' }, { k: 'steps', l: 'Method', t: 'textarea', rows: 5 }],
    extra: x && x.ing ? `<button class="btn soft" style="margin-bottom:10px" data-a="toShop">${I.cart} Add ingredients to shopping list</button>` : '',
    onSave: o => { if (x) Object.assign(x, o); else S.recipes.push({ id: uid(), ...o }); },
    onDel: () => { S.recipes = S.recipes.filter(r => r !== x); },
  });
  if (x) sheetActs.toShop = () => { x.ing.split('\n').map(s => s.trim()).filter(Boolean).forEach(t => { if (!S.shopping.some(s => !s.done && s.text.toLowerCase() === t.toLowerCase())) S.shopping.push({ id: uid(), text: t, done: false }); }); closeSheet(); commit(); toast('Added to shopping list 🛒'); };
}
function hMeals() {
  const [h, tab] = modHead('meals', 'Meal Planner', 'health', [['plan', 'Plan'], ['recipes', 'Recipes'], ['shopping', 'Shopping']]);
  const t = TODAY();
  if (tab === 'plan') {
    const mon = ui.mpWeek || addD(t, -((dow(t) + 6) % 7)); ui.mpWeek = mon;
    const days = Array.from({ length: 7 }, (_, i) => addD(mon, i));
    return h + `<section class="card" style="padding:10px 14px"><div class="cal-head" style="margin:0"><button class="iconbtn" data-a="mpWeek" data-v="-7" aria-label="Previous week">${I.left}</button><div class="h3">${addD(t, -((dow(t) + 6) % 7)) === mon ? 'This week' : fmt(mon, { day: 'numeric', month: 'short' }) + ' – ' + fmt(days[6], { day: 'numeric', month: 'short' })}</div><button class="iconbtn" data-a="mpWeek" data-v="7" aria-label="Next week">${I.right}</button></div></section>`
      + listCard(days.map(d => { const p = S.mealPlan[d] || {}; return `<div class="dayplan ${d === t ? 'today' : ''}"><div class="dl">${fmt(d, { weekday: 'short' })}<small>${pd(d).getDate()}</small></div><div><input class="mini-input" placeholder="Lunch" value="${esc(p.lunch || '')}" data-save="mplan:${d}:lunch"><input class="mini-input" placeholder="Dinner" value="${esc(p.dinner || '')}" data-save="mplan:${d}:dinner"></div></div>`; }).join(''))
      + `<p class="small muted" style="text-align:center">Tip: plan a “free / flexible” night — it makes the rest easier to keep.</p>`;
  }
  if (tab === 'recipes') {
    return h + kitchenScreen();
    return h + (S.recipes.length ? listCard(S.recipes.map(r => `<button class="nrow" data-a="recipe" data-id="${r.id}"><span class="ni">🍲</span><span class="body"><span class="t">${esc(r.name)}</span><span class="m">${r.mins ? r.mins + ' min · ' : ''}${plural((r.ing || '').split('\n').filter(s => s.trim()).length, 'ingredient')}</span></span><span class="chev">${I.right}</span></button>`).join('')) : `<div class="art-card">${art('leaves')}<div class="inner">${emptyState('🥗', 'Save the recipes you love so planning is easy.')}</div></div>`) + pill('recipe', 'New recipe');
  }
  const open = S.shopping.filter(s => !s.done), done = S.shopping.filter(s => s.done);
  return h + `<section class="card"><div class="row" style="gap:8px"><input class="input" id="shop-in" placeholder="Add an item" style="flex:1" enterkeyhint="done"><button class="addc" data-a="shopAdd" aria-label="Add">${I.plus}</button></div></section>`
    + (S.shopping.length ? listCard([...open, ...done].map(s => `<div class="item ${s.done ? 'done' : ''}">${checkBtn(s.done, 'shopToggle', `data-id="${s.id}"`)}<div class="body"><div class="t">${esc(s.text)}</div></div><button class="delx" data-a="shopDel" data-id="${s.id}" aria-label="Remove">${I.x}</button></div>`).join('')) + (done.length ? `<button class="btn danger" data-a="shopClear">Clear checked items</button>` : '') : `<section class="card">${emptyState('🛒', 'Your shopping list is empty.')}</section>`);
}
Object.assign(A, {
  mpWeek(el) { ui.mpWeek = addD(ui.mpWeek, +el.dataset.v); render(); },
  recipe(el) { recipeSheet(el.dataset.id); },
  shopAdd() { const t = val('#shop-in').trim(); if (!t) return shake('#shop-in'); S.shopping.push({ id: uid(), text: t, done: false }); commit(); $('#shop-in')?.focus(); },
  shopToggle(el) { const s = S.shopping.find(x => x.id === el.dataset.id); s.done = !s.done; buzz(); commit(); },
  shopDel(el) { S.shopping = S.shopping.filter(x => x.id !== el.dataset.id); commit(); },
  shopClear() { S.shopping = S.shopping.filter(x => !x.done); commit(); },
});

/* ---------- Sleep ---------- */
function hSleep() {
  const [h, tab] = modHead('sleep', 'Sleep', 'health', [['today', 'Today'], ['trends', 'Trends'], ['insights', 'Insights']]);
  const g = S.profile.sleepGoal, keys = Object.keys(S.sleep).sort().reverse(), lk = keys[0], last = lk ? S.sleep[lk] : null;
  if (tab === 'today') {
    return h + `<section class="card" style="display:flex;flex-direction:column;align-items:center;padding:24px 18px">${ring(last ? last.hours / g : 0, 170, 12, 'var(--accent)', `<div>${I.bed.replace('<svg', '<svg style="width:26px;height:26px;margin:0 auto 4px;color:var(--accent-strong)"')}<b style="font-size:30px">${last ? hours(last.hours) : '—'}</b><small>sleep time</small></div>`)}
      <div class="small muted" style="margin-top:10px">${last ? 'Night ending ' + relDay(lk).toLowerCase() : 'No sleep logged yet'}</div></section>
      ${last ? `<section class="card"><div class="row"><div><div class="small muted">Sleep quality</div><div class="h2" style="margin-top:2px">${['Poor', 'Restless', 'Okay', 'Good', 'Excellent'][(last.q || 3) - 1]}</div></div><span class="spacer"></span><span style="font-size:34px">${SLEEPQ[(last.q || 3) - 1]}</span></div></section>
      <section class="card" style="padding:4px 18px">${kv(I.moon, 'In bed', last.bed)}${kv(I.sun, 'Awake', last.wake)}${kv(I.target, 'Sleep goal', `${g} h ${last.hours >= g ? '✓' : ''}`)}</section>` : ''}
      <button class="btn" data-a="logSleep">${I.moon} Log sleep</button>`;
  }
  if (tab === 'trends') {
    const d7 = daysBack(7), d30 = daysBack(30);
    return h + `<section class="card"><div class="card-head"><span class="eyebrow">Last 7 nights</span><span class="small muted">goal ${g}h</span></div>${bars(d7.map(k => S.sleep[k]?.hours || 0), d7.map(k => shortLbl(k, 7)), { color: 'var(--accent)', goal: g, fmtv: v => v.toFixed(1).replace('.0', '') })}</section>
      <section class="card"><div class="card-head"><span class="eyebrow">Last 30 nights</span></div>${bars(d30.map(k => S.sleep[k]?.hours || 0), d30.map(k => shortLbl(k, 30)), { color: 'var(--sleep)', goal: g })}</section>
      ${keys.length ? sectionT('History') + listCard(keys.slice(0, 14).map(k => `<button class="foodrow" data-a="logSleep" data-d="${k}"><span style="font-size:22px">${SLEEPQ[(S.sleep[k].q || 3) - 1]}</span><span style="flex:1"><b>${hours(S.sleep[k].hours)}</b> <span class="small muted">· ${S.sleep[k].bed}–${S.sleep[k].wake}</span><br><span class="small muted">${relDay(k)}</span></span><span class="chev">${I.right}</span></button>`).join('')) : ''}`;
  }
  const d14 = daysBack(14).filter(k => S.sleep[k]), hs = d14.map(k => S.sleep[k].hours);
  const ins = [];
  if (!hs.length) ins.push(['🌙', 'Log a few nights to see your patterns here.']);
  else {
    const a = avg(hs); ins.push(['⏱️', `You average <b>${hours(a)}</b> a night over the last ${plural(hs.length, 'logged night')}.`]);
    ins.push([a >= g ? '🌿' : '💭', a >= g ? 'You’re meeting your sleep goal — lovely consistency.' : `That’s about ${hours(g - a)} below your goal. Try moving bedtime 15 minutes earlier this week.`]);
    const beds = d14.map(k => { const [H, M] = S.sleep[k].bed.split(':').map(Number); let m = H * 60 + M; if (m < 720) m += 1440; return m; });
    const spread = Math.max(...beds) - Math.min(...beds);
    ins.push(['🛏️', spread <= 60 ? 'Your bedtime is very consistent — your body loves that.' : `Your bedtime varies by about ${hours(spread / 60)}. A steadier bedtime often improves sleep quality.`]);
    const best = d14.reduce((b, k) => (S.sleep[k].q || 0) > (S.sleep[b].q || 0) ? k : b, d14[0]);
    ins.push(['✨', `Your best-rated night recently was ${relDay(best).toLowerCase()} — ${hours(S.sleep[best].hours)}, to bed at ${S.sleep[best].bed}.`]);
  }
  return h + `<div class="art-card">${art('mountain')}</div>` + listCard(ins.map(([e, t]) => `<div class="insight"><span class="e">${e}</span><div>${t}</div></div>`).join(''));
}

/* ---------- Wellness ---------- */
function timerPractice(type) {
  const [name, , , note] = PRACTICES[type];
  openSheet(name, `<p class="muted" style="margin:-6px 0 16px">${note}</p><div class="field"><span>How long?</span><div class="opt-grid">${[3, 5, 10, 15].map(m => `<button class="opt" data-a="pStart" data-v="${m}"><span class="e" style="font-family:var(--serif)">${m}</span>min</button>`).join('')}</div></div>`, {
    pStart(el) { const m = +el.dataset.v; closeSheet(true); runSteps({ label: name, steps: [{ title: type === 'meditation' ? 'Follow your breath' : 'Be here, now', secs: m * 60, note }], auto: true, onFinish: () => S.practiceLog.push({ id: uid(), date: TODAY(), type, mins: m }) }); },
  });
}
function selfcareSheet() {
  const t = TODAY(), done = S.selfcare[t] = S.selfcare[t] || [];
  openSheet('Self-care ideas', `<p class="muted" style="margin:-6px 0 10px">Pick one or two that feel good today.</p>` + SELFCARE.map((s, i) => `<div class="item ${done.includes(i) ? 'done' : ''}">${checkBtn(done.includes(i), 'scT', `data-i="${i}"`)}<div class="body"><div class="t">${s}</div></div></div>`).join(''), {
    scT(el) { const i = +el.dataset.i, j = done.indexOf(i); j >= 0 ? done.splice(j, 1) : done.push(i); el.classList.toggle('on'); el.closest('.item').classList.toggle('done'); save(); },
  });
}
function hWellness() {
  const [h, tab] = modHead('wellness', 'Wellness', 'health', [['today', 'Today'], ['practices', 'Practices'], ['journal', 'Journal']]);
  const t = TODAY(), md = S.mood[t] || {};
  if (tab === 'today') {
    const sug = md.mood && md.mood <= 2 ? ['stress', 'Stress relief', 'A 3-minute grounding exercise can help right now.'] : md.energy && md.energy <= 2 ? ['selfcare', 'Self-care', 'Low energy? Choose one small kind thing for yourself.'] : ['breathing', 'Breathing', 'One minute of box breathing to reset.'];
    return h + `<div class="art-card">${art('stones')}<div class="inner">
      <div class="eyebrow" style="margin-bottom:10px">How are you feeling?</div>
      <div class="moods">${MOODS.map(x => `<button class="moodbtn ${md.mood === x.v ? 'on' : ''}" data-a="mood" data-v="${x.v}" aria-label="${x.t}">${x.e}</button>`).join('')}</div>
      <div class="eyebrow" style="margin:18px 0 10px">Energy</div>
      <div class="scale">${[1, 2, 3, 4, 5].map(v => `<button class="${md.energy === v ? 'on' : ''}" data-a="energy" data-v="${v}">${v}</button>`).join('')}</div>
      <div class="row small muted" style="justify-content:space-between;margin-top:6px"><span>Drained</span><span>Full of energy</span></div>
      <textarea class="input" style="margin-top:14px" placeholder="What’s on your mind? (optional)" data-save="moodnote">${esc(md.note || '')}</textarea></div></div>
      ${sectionT('Suggested for you')}${listCard(nrow(sug[0] === 'breathing' ? I.wind : sug[0] === 'stress' ? I.heartHand : I.leaf, sug[1], sug[2], `data-a="practice" data-v="${sug[0]}"`, I.play))}`;
  }
  if (tab === 'practices') {
    const cnt = ty => S.practiceLog.filter(p => p.type === ty).length + (ty === 'breathing' ? sum(Object.values(S.breaths)) : 0);
    return h + `<div class="art-card">${art('lotus')}</div>` + listCard([
      nrow(I.sun, 'Mindfulness', '5–10 min · present-moment awareness', 'data-a="practice" data-v="mindfulness"'),
      nrow(I.wind, 'Breathing', '1 min · box breathing', 'data-a="practice" data-v="breathing"'),
      nrow(I.lotus, 'Meditation', '5–20 min · quiet timer', 'data-a="practice" data-v="meditation"'),
      nrow(I.heartHand, 'Stress Relief', '3 min · 5-4-3-2-1 grounding', 'data-a="practice" data-v="stress"'),
      nrow(I.leaf, 'Self-Care', 'Small, kind ideas for today', 'data-a="practice" data-v="selfcare"'),
    ].join('')) + `<p class="small muted" style="text-align:center">${sum(['mindfulness', 'breathing', 'meditation', 'stress'].map(cnt))} practice sessions so far</p>`;
  }
  const days = daysBack(14), hist = Object.keys(S.mood).filter(k => S.mood[k]?.mood).sort().reverse().slice(0, 20);
  return h + `<section class="card"><div class="card-head"><span class="eyebrow">Mood · 14 days</span></div>${line(days.map(k => S.mood[k]?.mood ?? null), days.map(k => shortLbl(k, 14)))}</section>`
    + (hist.length ? listCard(hist.map(k => `<div class="item"><span style="font-size:26px">${MOODS[S.mood[k].mood - 1].e}</span><div class="body"><div class="t">${relDay(k)} <span class="small muted">· ${MOODS[S.mood[k].mood - 1].t}${S.mood[k].energy ? ' · energy ' + S.mood[k].energy + '/5' : ''}</span></div>${S.mood[k].note ? `<div class="m">${esc(S.mood[k].note)}</div>` : ''}</div></div>`).join('')) : `<section class="card">${emptyState('🌿', 'Your check-ins will appear here.')}</section>`);
}
A.practice = el => {
  const v = el.dataset.v;
  if (v === 'breathing') return breathe();
  if (v === 'selfcare') return selfcareSheet();
  if (v === 'stress') return runSteps({ label: '5-4-3-2-1 grounding', steps: GROUNDING.map(([t, s, n]) => ({ title: t, secs: s, note: n })), auto: true, onFinish: m => S.practiceLog.push({ id: uid(), date: TODAY(), type: 'stress', mins: m }) });
  timerPractice(v);
};

/* ---------- Mobility & flexibility ---------- */
function startMobility(id) {
  const r = MOBILITY.find(x => x.id === id);
  needMedia();
  runSteps({ label: '🧘 ' + r.name, steps: r.steps.map(([t, s, n, img]) => ({ title: t, secs: s, note: n, img: img || '' })), auto: true, onFinish: m => { S.mobilityLog.push({ id: uid(), date: TODAY(), rid: r.id, name: r.name, mins: Math.max(m, mobMins(r)) }); S.moves.push({ id: uid(), date: TODAY(), type: 'stretch', mins: Math.max(m, mobMins(r)), label: r.name }); } });
}
function hMobility() {
  const [h, tab] = modHead('mobility', 'Mobility & Flexibility', 'health', [['routines', 'Routines'], ['library', 'Library'], ['progress', 'Progress']]);
  const t = TODAY(), today = MOBILITY[dayNum(t) % MOBILITY.length], doneToday = S.mobilityLog.some(l => l.date === t);
  needMedia();
  if (tab === 'routines') {
    const imgs = today.steps.map(x => x[3]).filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).slice(0, 4);
    return h + `<div class="art-card">${imgs.length ? `<div class="thumbs">${imgs.map(thumb).join('')}</div>` : art('leaves')}<div class="inner"><div class="row"><div><div class="eyebrow">Today’s routine</div><div class="h2" style="margin:4px 0 2px">${today.name}</div><div class="small muted">${mobMins(today)} min · ${plural(today.steps.length, 'stretch')}${doneToday ? ' · done today ✓' : ''}</div></div><span class="spacer"></span><button class="fab" style="position:static;width:54px;height:54px;border-radius:50%" data-a="mobStart" data-id="${today.id}" aria-label="Start">${I.play}</button></div></div></div>`
      + sectionT('All routines') + listCard(MOBILITY.map(r => nrow(I.stretch, r.name, `${mobMins(r)} min · ${plural(r.steps.length, 'stretch')}`.replace('stretchs', 'stretches'), `data-a="mobStart" data-id="${r.id}"`, I.play)).join('')).replace(/stretchs/g, 'stretches');
  }
  if (tab === 'library') {
    const seen = new Set(), list = [];
    MOBILITY.forEach(r => r.steps.forEach(([n, , d, img]) => { const base = n.replace(/ — (left|right)$/, ''); if (!seen.has(base) && d && !d.startsWith('Same')) { seen.add(base); list.push([base, d, img]); } }));
    return h + listCard(list.map(([n, d, img], i) => `<button class="nrow" data-a="stretchOpen" data-i="${i}" ${img ? '' : 'disabled'}>${img ? thumb(img) : `<span class="thumb ph">${I.stretch}</span>`}<span class="body"><span class="t">${n}</span><span class="m">${d}</span></span>${img ? `<span class="chev">${I.right}</span>` : ''}</button>`).join(''));
  }
  const weeks = 8, mon = addD(t, -((dow(t) + 6) % 7) - (weeks - 1) * 7);
  const wk = Array.from({ length: weeks }, (_, i) => { const s = addD(mon, i * 7), e = addD(s, 6); return sum(S.mobilityLog.filter(l => l.date >= s && l.date <= e).map(l => l.mins)); });
  let st = 0, k = doneToday ? t : addD(t, -1); while (S.mobilityLog.some(l => l.date === k)) { st++; k = addD(k, -1); }
  return h + `<div class="grid2"><div class="card stat" style="margin:0"><div class="v">${S.mobilityLog.length}</div><div class="k">Sessions</div></div><div class="card stat" style="margin:0"><div class="v">🔥 ${st}</div><div class="k">Day streak</div></div></div>
    <section class="card"><div class="card-head"><span class="eyebrow">Minutes per week</span></div>${bars(wk, wk.map((_, i) => i === weeks - 1 ? 'Now' : `-${weeks - 1 - i}w`), { color: 'var(--accent)' })}</section>`;
}
A.mobStart = el => startMobility(el.dataset.id);
A.stretchOpen = el => {
  const seen = new Set(), list = [];
  MOBILITY.forEach(r => r.steps.forEach(([n, , d, img]) => { const base = n.replace(/ — (left|right)$/, ''); if (!seen.has(base) && d && !d.startsWith('Same')) { seen.add(base); list.push([base, d, img]); } }));
  const [n, d, img] = list[+el.dataset.i]; const info = exInfo(img);
  openSheet(n, `${exImg(img)}<p style="font-size:16px;margin:14px 2px 8px">${esc(d)}</p>${info ? `<ol class="steps">${info.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}<p class="small muted">Breathe slowly and never push into pain.</p>`);
};

/* =========================================================
   GROWTH
   ========================================================= */
SCREENS.growth = r => {
  if (r.sub === 'write') return growthWrite(r.id);
  const fn = { learning: gLearning, reading: gReading, journaling: gJournaling, journal: gJournaling, mindset: gMindset, creativity: gCreativity, skills: gSkills }[r.sub];
  if (fn) return fn(r);
  const t = TODAY(), reading = S.reading.filter(b => b.status === 'doing').length;
  return `${WAVES}${appHead()}<h1 class="title">Growth</h1><p class="hub-sub">Learn, reflect, create and evolve.</p>
  ${hubTiles([
    ['growth/learning', 'Learning', I.grad, S.learning.length ? plural(S.learning.length, 'goal') : 'Set a goal'],
    ['growth/journaling', 'Journaling', I.pen, S.journal.some(j => j.date === t) ? 'Written today ✓' : 'Today’s prompt'],
    ['growth/mindset', 'Mindset', I.brain, 'Gratitude & affirmations'],
  ])}
  <section class="card tint-accent"><div class="eyebrow" style="margin-bottom:4px">Today’s intention</div>
    <input class="inline-input" style="font-family:var(--serif);font-size:20px;width:100%;border-color:rgba(0,0,0,.08)" placeholder="Today I choose to…" value="${esc(S.intention[t] || '')}" data-save="intention"></section>`;
};
const skillsDone = () => S.skillsDone.length;

/* generic progress items (learning goals, courses, projects) */
const PROG_CFG = {
  learning: { name: 'learning goal', fields: [{ k: 'title', l: 'Goal', req: 1, ph: 'e.g. Reach B2 in Spanish' }, { k: 'provider', l: 'Area (optional)', ph: 'Language, music, work…' }, { k: 'progress', l: 'Progress', t: 'range' }] },
  courses: { name: 'course', fields: [{ k: 'title', l: 'Course', req: 1, ph: 'e.g. Vocal technique' }, { k: 'provider', l: 'Platform or teacher', ph: 'optional' }, { k: 'progress', l: 'Progress', t: 'range' }] },
  projects: { name: 'project', fields: [{ k: 'title', l: 'Project', req: 1, ph: 'e.g. Record a demo' }, { k: 'provider', l: 'Notes', ph: 'optional' }, { k: 'progress', l: 'Progress', t: 'range' }] },
};
function progSheet(k, id) {
  const c = PROG_CFG[k], x = id ? S[k].find(i => i.id === id) : null;
  itemSheet({ title: (x ? 'Edit ' : 'New ') + c.name, item: x, fields: c.fields, onSave: o => { if (x) Object.assign(x, o); else S[k].push({ id: uid(), created: TODAY(), ...o }); }, onDel: () => { S[k] = S[k].filter(i => i !== x); } });
}
const progList = (k, empty) => S[k].length ? listCard(S[k].map(x => `<button class="prow" data-a="progEdit" data-k="${k}" data-id="${x.id}"><div class="row"><span class="t">${esc(x.title)}</span><span class="pct">${x.progress || 0}%</span></div>${x.provider ? `<div class="m">${esc(x.provider)}</div>` : ''}${pbar((x.progress || 0) / 100)}</button>`).join('')) : `<section class="card">${emptyState('🌱', empty)}</section>`;
A.progEdit = el => progSheet(el.dataset.k, el.dataset.id);
A.progNew = el => progSheet(el.dataset.k);

/* ---------- Learning ---------- */
function gLearning() {
  const [h, tab] = modHead('learning', 'Learning', 'growth', [['goals', 'My Learning'], ['courses', 'Courses'], ['resources', 'Resources']]);
  if (tab === 'goals') {
    const a = S.learning, prog = a.filter(x => (x.progress || 0) > 0 && x.progress < 100).length, av = a.length ? avg(a.map(x => x.progress || 0)) : 0;
    return h + `<section class="card"><div class="row">${ring(av / 100, 64, 7)}<div><div class="h3">Learning goals</div><div class="small muted">${prog} of ${a.length} in progress</div></div><span class="spacer"></span><b style="color:var(--accent-strong)">${Math.round(av)}%</b></div></section>` + progList('learning', 'What would you love to learn?') + pill('progNew', 'New learning goal', 'data-k="learning"');
  }
  if (tab === 'courses') return h + progList('courses', 'Track the courses and classes you’re taking.') + pill('progNew', 'Add course', 'data-k="courses"');
  return h + (S.resources.length ? listCard(S.resources.map(r => `<div class="item"><span class="ni" style="width:38px;height:38px;border-radius:12px;background:var(--sand-soft);display:grid;place-items:center;flex:none">🔖</span><button class="body" style="text-align:left" data-a="resEdit" data-id="${r.id}"><div class="t">${esc(r.title)}</div>${r.note ? `<div class="m">${esc(r.note)}</div>` : ''}</button>${/^https?:\/\//.test(r.url || '') ? `<a class="link" href="${esc(r.url)}" target="_blank" rel="noopener">Open</a>` : ''}</div>`).join('')) : `<section class="card">${emptyState('🔖', 'Save useful links, videos and notes here.')}</section>`) + pill('resEdit', 'Add resource');
}
A.resEdit = el => { const x = el.dataset.id ? S.resources.find(r => r.id === el.dataset.id) : null; itemSheet({ title: x ? 'Resource' : 'New resource', item: x, fields: [{ k: 'title', l: 'Title', req: 1 }, { k: 'url', l: 'Link (optional)', t: 'url', ph: 'https://' }, { k: 'note', l: 'Note', t: 'textarea', rows: 2 }], onSave: o => { if (x) Object.assign(x, o); else S.resources.push({ id: uid(), ...o }); }, onDel: () => { S.resources = S.resources.filter(r => r !== x); } }); };

/* ---------- Reading ---------- */
const BSTAT = [['todo', 'To read'], ['doing', 'Reading'], ['done', 'Read']];
function bookSheet(id) {
  const b = id ? S.reading.find(x => x.id === id) : null;
  itemSheet({
    title: b ? 'Book' : 'Add book', item: b ? { ...b, fav: b.fav ? '1' : '0' } : { status: 'todo', fav: '0' },
    fields: [{ k: 'title', l: 'Title', req: 1, ph: 'Book title' }, { k: 'by', l: 'Author', ph: 'optional' }, { k: 'status', l: 'Status', t: 'pick', opts: BSTAT }, { k: 'page', l: 'Current page', t: 'number', ph: '0' }, { k: 'pages', l: 'Total pages', t: 'number', ph: 'e.g. 320' }, { k: 'fav', l: 'Favourite', t: 'pick', opts: [['0', 'No'], ['1', '♥ Yes']] }],
    onSave: o => { const d = { ...o, fav: o.fav === '1', type: 'book' }; if (d.pages && d.page >= d.pages) d.status = 'done'; if (b) { if (d.status === 'done' && b.status !== 'done') d.finished = TODAY(); Object.assign(b, d); } else S.reading.push({ id: uid(), added: TODAY(), finished: d.status === 'done' ? TODAY() : '', ...d }); },
    onDel: () => { S.reading = S.reading.filter(x => x !== b); },
  });
}
function readLogSheet() {
  const open = S.reading.filter(b => b.status !== 'done');
  if (!open.length) return toast('Add a book to your library first');
  itemSheet({
    title: 'Log reading', fields: [{ k: 'book', l: 'Book', t: 'pick', opts: open.map(b => [b.id, esc(b.title)]), def: (open.find(b => b.status === 'doing') || open[0]).id }, { k: 'pages', l: 'Pages read', t: 'number', ph: '10' }, { k: 'mins', l: 'Minutes', t: 'number', ph: '20' }], saveLabel: 'Save',
    onSave: o => { const b = S.reading.find(x => x.id === o.book); S.readLog.push({ id: uid(), date: TODAY(), bookId: b.id, title: b.title, pages: o.pages || 0, mins: o.mins || 0 }); b.status = b.status === 'todo' ? 'doing' : b.status; b.page = (+b.page || 0) + (o.pages || 0); if (b.pages && b.page >= b.pages) { b.page = b.pages; b.status = 'done'; b.finished = TODAY(); toast('Book finished! 📚'); } },
  });
}
function hBook(b) {
  const p = b.pages ? clamp((+b.page || 0) / b.pages, 0, 1) : 0;
  return `<button class="prow" data-a="book" data-id="${b.id}"><div class="row" style="gap:12px;justify-content:flex-start"><span style="width:38px;height:52px;border-radius:6px;background:linear-gradient(135deg,var(--accent-soft),var(--sand));display:grid;place-items:center;font-size:18px;flex:none">${b.fav ? '♥' : '📖'}</span><span style="flex:1;min-width:0"><span class="t">${esc(b.title)}</span>${b.by ? `<br><span class="m">${esc(b.by)}</span>` : ''}${b.status === 'doing' && b.pages ? pbar(p) : ''}</span>${b.status === 'doing' && b.pages ? `<span class="pct">${Math.round(p * 100)}%</span>` : ''}</div></button>`;
}
function gReading() {
  const [h, tab] = modHead('reading', 'Reading', 'growth', [['library', 'Library'], ['log', 'Reading Log'], ['stats', 'Stats']]);
  if (tab === 'library') {
    const f = ui.bookFilter || 'all', doing = S.reading.filter(b => b.status === 'doing');
    const shown = f === 'all' ? [] : f === 'fav' ? S.reading.filter(b => b.fav) : S.reading.filter(b => b.status === f);
    return h + `<div class="art-card">${art('books')}<div class="inner"><div class="eyebrow" style="margin-bottom:4px">Currently reading</div>${doing.length ? doing.map(hBook).join('') : '<p class="small muted" style="margin:6px 0 0">Nothing in progress — pick your next book below.</p>'}</div></div>`
      + listCard([['todo', 'To Read', I.bookOpen], ['done', 'Read', I.check], ['fav', 'Favourites', I.heartHand]].map(([k, l, ic]) => nrow(ic, `${l} (${k === 'fav' ? S.reading.filter(b => b.fav).length : S.reading.filter(b => b.status === k).length})`, '', `data-a="bookFilter" data-v="${f === k ? 'all' : k}"`, f === k ? '▾' : I.right)).join(''))
      + (shown.length ? listCard(shown.map(hBook).join('')) : f !== 'all' ? `<section class="card">${emptyState('📚', 'Nothing here yet.')}</section>` : '')
      + pill('book', 'Add book');
  }
  if (tab === 'log') {
    const log = [...S.readLog].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30);
    return h + `<button class="btn" data-a="readLog">${I.plus} Log reading session</button><div style="height:14px"></div>` + (log.length ? listCard(log.map(l => `<div class="item"><span style="font-size:22px">📖</span><div class="body"><div class="t">${esc(l.title)}</div><div class="m">${relDay(l.date)}${l.pages ? ' · ' + l.pages + ' pages' : ''}${l.mins ? ' · ' + l.mins + ' min' : ''}</div></div></div>`).join('')) : `<section class="card">${emptyState('📖', 'Log your reading sessions to see your progress.')}</section>`);
  }
  const y = TODAY().slice(0, 4), m = TODAY().slice(0, 7), d14 = daysBack(14);
  const pd14 = d14.map(k => sum(S.readLog.filter(l => l.date === k).map(l => +l.pages || 0)));
  return h + `<div class="grid2"><div class="card stat" style="margin:0"><div class="v">${S.reading.filter(b => b.status === 'done' && (b.finished || '').startsWith(y)).length}</div><div class="k">Books read in ${y}</div></div><div class="card stat" style="margin:0"><div class="v">${sum(S.readLog.filter(l => l.date.startsWith(m)).map(l => +l.pages || 0))}</div><div class="k">Pages this month</div></div>
    <div class="card stat" style="margin:0"><div class="v">${sum(S.readLog.filter(l => l.date.startsWith(m)).map(l => +l.mins || 0))}<small> min</small></div><div class="k">Reading time this month</div></div><div class="card stat" style="margin:0"><div class="v">${S.reading.filter(b => b.status === 'todo').length}</div><div class="k">On your list</div></div></div>
    <section class="card"><div class="card-head"><span class="eyebrow">Pages · 14 days</span></div>${bars(pd14, d14.map(k => shortLbl(k, 14)), { color: 'var(--accent)' })}</section>`;
}
Object.assign(A, { book(el) { bookSheet(el.dataset.id); }, readLog() { readLogSheet(); }, bookFilter(el) { ui.bookFilter = el.dataset.v; render(); } });

/* ---------- Journaling ---------- */
const entryRow = j => `<button class="entry" data-a="go" data-to="growth/write/${j.id}"><div class="d">${fmt(j.date, { weekday: 'long', day: 'numeric', month: 'long' })}</div>${j.prompt ? `<div class="small" style="font-style:italic;color:var(--accent-strong);margin-top:2px">${esc(j.prompt)}</div>` : ''}<div class="x">${esc(j.text)}</div></button>`;
function gJournaling() {
  const [h, tab] = modHead('journaling', 'Journaling', 'growth', [['entries', 'Entries'], ['prompts', 'Prompts'], ['insights', 'Insights']]);
  const t = TODAY(), je = S.journal.find(j => j.date === t);
  if (tab === 'entries') {
    const all = [...S.journal].sort((a, b) => b.date.localeCompare(a.date));
    return h + `<div class="art-card">${art('mountain')}<div class="inner"><div class="eyebrow">${fmt(t, { weekday: 'long', day: 'numeric', month: 'short' })}</div><div class="prompt" style="margin:6px 0 12px">${esc(je?.prompt || promptFor(t, ui.promptShift))}</div>
      ${je ? `<div class="small" style="color:var(--ink2);margin-bottom:12px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${esc(je.text)}</div>` : ''}
      <div class="btn-row"><button class="btn" data-a="go" data-to="growth/write${je ? '/' + je.id : ''}">${I.pen} ${je ? 'Continue' : 'Write'}</button>${je ? '' : `<button class="btn ghost" style="flex:0 0 56px" data-a="shufflePrompt" aria-label="Another prompt">${I.shuffle}</button>`}</div></div></div>`
      + (all.length ? sectionT('Entries', `<span class="small muted">${all.length}</span>`) + listCard(all.slice(0, 40).map(entryRow).join('')) : '');
  }
  if (tab === 'prompts') return h + `<p class="small muted" style="margin:-6px 2px 12px">Tap a prompt to start writing with it.</p>` + listCard(PROMPTS.map((p, i) => `<button class="nrow" data-a="usePrompt" data-i="${i}"><span class="body"><span class="t" style="font-family:var(--serif);font-weight:500;font-size:17px">${p}</span></span><span class="chev">${I.pen}</span></button>`).join(''));
  const words = S.journal.map(j => (j.text.trim().match(/\S+/g) || []).length);
  let st = 0, k = je ? t : addD(t, -1); while (S.journal.some(j => j.date === k)) { st++; k = addD(k, -1); }
  const m30 = daysBack(30).filter(d => S.journal.some(j => j.date === d)).length;
  return h + `<div class="grid2"><div class="card stat" style="margin:0"><div class="v">${S.journal.length}</div><div class="k">Entries</div></div><div class="card stat" style="margin:0"><div class="v">🔥 ${st}</div><div class="k">Day streak</div></div><div class="card stat" style="margin:0"><div class="v">${sum(words)}</div><div class="k">Words written</div></div><div class="card stat" style="margin:0"><div class="v">${m30}<small>/30</small></div><div class="k">Days journaled</div></div></div>
    <section class="card tint-accent"><div class="small" style="color:var(--ink2)">${S.journal.length ? `On average you write <b>${Math.round(avg(words))}</b> words per entry. Even three sentences a day builds real self-awareness.` : 'Start with just three sentences. Consistency matters more than length.'}</div></section>`;
}
function growthWrite(id) {
  const j = id ? S.journal.find(x => x.id === id) : null;
  ui.writeId = j ? j.id : null;
  const date = j ? j.date : TODAY();
  const prompt = j ? j.prompt : (ui.forcePrompt ?? promptFor(TODAY(), ui.promptShift));
  ui.writePrompt = prompt;
  return `<div class="topbar"><button class="backbtn" data-a="finishWrite">${I.left}Done</button>${j ? `<button class="link" style="color:var(--danger)" data-a="delEntry">Delete</button>` : ''}</div>
  <div class="eyebrow" style="margin-top:8px">${fmt(date, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
  ${prompt ? `<div class="prompt" style="color:var(--accent-strong)">${esc(prompt)}</div>` : '<div style="height:14px"></div>'}
  <textarea class="writer" placeholder="Start writing… there’s no wrong way to do this." data-save="journal">${esc(j?.text || '')}</textarea>
  <p class="small muted">Saved automatically · private to this device</p>`;
}
Object.assign(A, {
  usePrompt(el) { ui.forcePrompt = PROMPTS[+el.dataset.i]; go('growth/write'); },
  finishWrite() { save(); ui.forcePrompt = null; go('growth/journaling'); },
  delEntry() { confirmSheet('Delete entry?', 'This journal entry will be permanently removed.', 'Delete', () => { S.journal = S.journal.filter(j => j.id !== ui.writeId); save(); go('growth/journaling'); }); },
});

/* ---------- Mindset ---------- */
function reframeSheet(id) {
  const x = id ? S.reframes.find(r => r.id === id) : null;
  itemSheet({
    title: 'Reframe a thought', item: x,
    fields: [{ k: 'situation', l: 'What happened?', t: 'textarea', rows: 2, req: 1 }, { k: 'thought', l: 'The thought that showed up', t: 'textarea', rows: 2, ph: 'e.g. I always mess things up' }, { k: 'reframe', l: 'A kinder, more balanced thought', t: 'textarea', rows: 2, ph: 'e.g. One mistake doesn’t define me. I can learn from it.' }],
    onSave: o => { if (x) Object.assign(x, o); else S.reframes.push({ id: uid(), date: TODAY(), ...o }); },
    onDel: () => { S.reframes = S.reframes.filter(r => r !== x); },
  });
}
function gMindset() {
  const [h, tab] = modHead('mindset', 'Mindset', 'growth', [['practices', 'Practices'], ['affirmations', 'Affirmations'], ['tools', 'Tools']]);
  const t = TODAY();
  if (tab === 'practices') {
    const g = S.gratitude[t] || ['', '', ''];
    return h + `<div class="art-card">${art('lotus')}<div class="inner"><div class="card-head" style="margin-bottom:6px"><span class="eyebrow">Gratitude · three good things</span><span class="small muted">${g.filter(x => (x || '').trim()).length}/3</span></div>
      ${[0, 1, 2].map(i => `<div class="gline"><span class="n" style="background:var(--accent-soft);color:var(--accent-strong)">${i + 1}</span><input class="inline-input" placeholder="${['Something that made me smile…', 'Someone I appreciate…', 'A small win today…'][i]}" value="${esc(g[i] || '')}" data-save="grat:${i}"></div>`).join('')}</div></div>
      ${sectionT('Visualization', '<span class="small muted">Your vision board</span>')}
      <div class="vision" style="margin-bottom:14px">${S.vision.map(v => { const a = area(v.area); return `<button class="vcard pressable" style="background:linear-gradient(160deg,${a[3]}CC,${a[3]})" data-a="editVision" data-id="${v.id}"><small>${a[1]} ${a[2]}</small><p>${esc(v.text)}</p></button>`; }).join('')}<button class="vcard vadd" data-a="editVision">${I.plus}<span>Add a vision</span></button></div>
      ${listCard(nrow(I.wind, 'Breathing', 'Calm and clarity in one minute', 'data-a="breathe"', I.play) + nrow(I.chat, 'Reframe a thought', 'Turn a harsh thought into a kinder one', 'data-a="reframe"'))}`;
  }
  if (tab === 'affirmations') {
    const all = [...AFFIRMATIONS.map((a, i) => ({ id: 'b' + i, text: a })), ...S.affirmations];
    const today = AFFIRMATIONS[dayNum(t) % AFFIRMATIONS.length];
    return h + `<section class="card tint-accent"><div class="eyebrow" style="text-align:center">Affirmation of the day</div><div class="bigquote">${today}</div></section>`
      + listCard(all.map(a => `<div class="item"><div class="body"><div class="t" style="font-family:var(--serif);font-weight:500;font-size:17px">${esc(a.text)}</div></div><button class="fav ${S.affFav.includes(a.id) ? 'on' : ''}" data-a="affFav" data-id="${a.id}" aria-label="Favourite">${S.affFav.includes(a.id) ? '♥' : '♡'}</button>${a.id.startsWith('b') ? '' : `<button class="delx" data-a="affDel" data-id="${a.id}" aria-label="Remove">${I.x}</button>`}</div>`).join(''))
      + pill('affNew', 'Write your own');
  }
  return h + listCard(nrow(I.chat, 'Reframe a thought', 'Notice it, question it, soften it', 'data-a="reframe"') + nrow(I.heartHand, '5-4-3-2-1 grounding', 'Come back to the present', 'data-a="practice" data-v="stress"', I.play) + nrow(I.wind, 'Box breathing', '1 minute', 'data-a="breathe"', I.play))
    + (S.reframes.length ? sectionT('My reframes') + listCard([...S.reframes].reverse().map(r => `<button class="entry" data-a="reframe" data-id="${r.id}"><div class="d">${relDay(r.date)}</div><div class="x" style="text-decoration:line-through;opacity:.6">${esc(r.thought || r.situation)}</div><div class="x" style="color:var(--accent-strong)">→ ${esc(r.reframe || '…')}</div></button>`).join('')) : '');
}
Object.assign(A, {
  reframe(el) { reframeSheet(el.dataset.id); },
  affFav(el) { const i = S.affFav.indexOf(el.dataset.id); i >= 0 ? S.affFav.splice(i, 1) : S.affFav.push(el.dataset.id); commit(); },
  affDel(el) { S.affirmations = S.affirmations.filter(a => a.id !== el.dataset.id); commit(); },
  affNew() { itemSheet({ title: 'New affirmation', fields: [{ k: 'text', l: 'Affirmation', t: 'textarea', rows: 2, req: 1, ph: 'I am…' }], onSave: o => S.affirmations.push({ id: uid(), text: o.text }) }); },
});

/* ---------- Creativity ---------- */
function gCreativity() {
  const [h, tab] = modHead('creativity', 'Creativity', 'growth', [['projects', 'Projects'], ['ideas', 'Ideas'], ['inspiration', 'Inspiration']]);
  if (tab === 'projects') return h + `<div class="art-card">${art('leaves')}<div class="inner"><div class="h3">My projects (${S.projects.length})</div><div class="small muted">Songs, sets, recipes, anything you’re making.</div></div></div>` + progList('projects', 'Start your first creative project.') + pill('progNew', 'New project', 'data-k="projects"');
  if (tab === 'ideas') return h + `<section class="card"><div class="row" style="gap:8px"><input class="input" id="idea-in" placeholder="Catch an idea before it flies away…" style="flex:1" enterkeyhint="done"><button class="addc" data-a="ideaAdd" aria-label="Add">${I.plus}</button></div></section>`
    + (S.ideas.length ? listCard([...S.ideas].reverse().map(i => `<div class="item"><span style="font-size:20px">💡</span><div class="body"><div class="t">${esc(i.text)}</div><div class="m">${relDay(i.date)}</div></div><button class="delx" data-a="ideaDel" data-id="${i.id}" aria-label="Remove">${I.x}</button></div>`).join('')) : `<section class="card">${emptyState('💡', 'No ideas yet — they’ll come.')}</section>`);
  const t = TODAY(), p = CREATIVE_PROMPTS[(dayNum(t) + (ui.cShift || 0)) % CREATIVE_PROMPTS.length];
  return h + `<section class="card tint-mood"><div class="card-head"><span class="eyebrow">Today’s creative spark</span><button class="iconbtn" style="width:34px;height:34px" data-a="cShift" aria-label="Another">${I.shuffle}</button></div><div class="bigquote" style="text-align:left;padding:0 0 12px">${p}</div><button class="btn soft" data-a="sparkIdea" data-v="${esc(p)}">${I.bulb} Save as idea</button></section>`
    + sectionT('More sparks') + listCard(CREATIVE_PROMPTS.filter(x => x !== p).map(x => `<div class="item"><span style="font-size:18px">✨</span><div class="body"><div class="t" style="font-weight:500">${x}</div></div></div>`).join(''));
}
Object.assign(A, {
  ideaAdd() { const t = val('#idea-in').trim(); if (!t) return shake('#idea-in'); S.ideas.push({ id: uid(), text: t, date: TODAY() }); commit(); },
  ideaDel(el) { S.ideas = S.ideas.filter(i => i.id !== el.dataset.id); commit(); },
  cShift() { ui.cShift = (ui.cShift || 0) + 1; render(); },
  sparkIdea(el) { S.ideas.push({ id: uid(), text: el.dataset.v, date: TODAY() }); commit(); toast('Saved to ideas 💡'); },
});

/* ---------- Life skills ---------- */
function skillSheet(id) {
  const s = LIFE_SKILLS.find(x => x[0] === id);
  openSheet(s[1], `<p class="muted" style="margin:-6px 0 10px">Small practices. Tick them off as you try them.</p>` + s[3].map((tip, i) => { const k = id + ':' + i, on = S.skillsDone.includes(k); return `<div class="item ${on ? 'done' : ''}">${checkBtn(on, 'skT', `data-k="${k}"`)}<div class="body"><div class="t">${tip}</div></div></div>`; }).join(''), {
    skT(el) { const k = el.dataset.k, i = S.skillsDone.indexOf(k); i >= 0 ? S.skillsDone.splice(i, 1) : S.skillsDone.push(k); el.classList.toggle('on'); el.closest('.item').classList.toggle('done'); save(); render(); },
  });
}
function gSkills() {
  const [h, tab] = modHead('skills', 'Life Skills', 'growth', [['library', 'Library'], ['progress', 'Progress'], ['notes', 'Notes']]);
  const cnt = id => S.skillsDone.filter(k => k.startsWith(id + ':')).length;
  if (tab === 'library') return h + `<div class="art-card">${art('stones')}</div>` + listCard(LIFE_SKILLS.map(([id, l, ic]) => nrow(ic, l, `${cnt(id)}/5 practices`, `data-a="skill" data-id="${id}"`)).join(''));
  if (tab === 'progress') return h + `<section class="card"><div class="row">${ring(skillsDone() / (LIFE_SKILLS.length * 5), 70, 8)}<div><div class="h3">${skillsDone()} of ${LIFE_SKILLS.length * 5}</div><div class="small muted">practices tried</div></div></div></section>` + listCard(LIFE_SKILLS.map(([id, l]) => `<button class="prow" data-a="skill" data-id="${id}"><div class="row"><span class="t">${l}</span><span class="pct">${cnt(id)}/5</span></div>${pbar(cnt(id) / 5)}</button>`).join(''));
  return h + (S.skillNotes.length ? listCard([...S.skillNotes].reverse().map(n => `<button class="entry" data-a="noteEdit" data-id="${n.id}"><div class="d">${relDay(n.date)}</div><div class="x">${esc(n.text)}</div></button>`).join('')) : `<section class="card">${emptyState('📝', 'Write down what you’re learning about life.')}</section>`) + pill('noteEdit', 'New note');
}
Object.assign(A, {
  skill(el) { skillSheet(el.dataset.id); },
  noteEdit(el) { const x = el.dataset.id ? S.skillNotes.find(n => n.id === el.dataset.id) : null; itemSheet({ title: x ? 'Note' : 'New note', item: x, fields: [{ k: 'text', l: 'Note', t: 'textarea', rows: 5, req: 1 }], onSave: o => { if (x) Object.assign(x, o); else S.skillNotes.push({ id: uid(), date: TODAY(), text: o.text }); }, onDel: () => { S.skillNotes = S.skillNotes.filter(n => n !== x); } }); },
});

/* =========================================================
   v7 — water units, fasting, body, medals, home editor,
        exercise photos, Apple Health bridge
   ========================================================= */
Object.assign(I, {
  editHome: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
  up: svg('<path d="M6 15l6-6 6 6"/>'),
  down: svg('<path d="M6 9l6 6 6-6"/>'),
  timer: svg('<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 1.5M9.5 3h5"/>'),
  body: svg('<circle cx="12" cy="5" r="2"/><path d="M5 9l7 1.5L19 9M12 10.5V15l-3 6M12 15l3 6"/>'),
  heartPulse: svg('<path d="M12 20s-7.5-4.4-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8c0 1-.2 1.9-.6 2.7"/><path d="M3 13h4l2-3 3 6 2-3h7"/>'),
});

/* ---------- water (stored in millilitres) ---------- */
const glassMl = () => +S.profile.glassMl || 250;
const waterGoalMl = () => +S.profile.waterGoalMl || 2000;
const wml = k => +S.waterMl[k] || 0;
const isLiters = () => S.profile.waterUnit === 'liters';
const fmtL = ml => { const v = Math.round(ml / 10) / 100; return (Number.isInteger(v) ? String(v) : String(v)) + ' L'; };
const glassesOf = ml => Math.round(ml / glassMl() * 10) / 10;
function waterLabel(ml, withGoal = true) {
  if (isLiters()) return withGoal ? `${fmtL(ml).replace(' L', '')} / ${fmtL(waterGoalMl())}` : fmtL(ml);
  const G = Math.round(waterGoalMl() / glassMl());
  return withGoal ? `${glassesOf(ml)} / ${G} glasses` : `${glassesOf(ml)} ${glassesOf(ml) === 1 ? 'glass' : 'glasses'}`;
}
function addWater(delta) {
  const t = TODAY(), before = wml(t), goal = waterGoalMl();
  S.waterMl[t] = clamp(before + delta, 0, 10000); buzz(); commit();
  if (before < goal && S.waterMl[t] >= goal) { confetti(); toast('Hydration goal reached 💧'); }
}
Object.assign(A, {
  water(el) { addWater(+el.dataset.v * glassMl()); },
  waterAdd(el) { addWater(+el.dataset.v); },
  waterGlass(el) { const t = TODAY(), gm = glassMl(), n = +el.dataset.v, cur = Math.floor(wml(t) / gm + 0.001); addWater((cur === n ? n - 1 : n) * gm - wml(t)); },
  waterUnit(el) { S.profile.waterUnit = el.dataset.v; commit(); },
  waterGoal(el) { S.profile.waterGoalMl = clamp(waterGoalMl() + +el.dataset.v, 500, 6000); commit(); },
});
function waterCardHTML() {
  const t = TODAY(), ml = wml(t), goal = waterGoalMl(), gm = glassMl();
  const head = `<div class="card-head"><span class="eyebrow">Hydration</span><button class="small" style="font-weight:700;color:var(--water)" data-a="go" data-to="health/water">${waterLabel(ml)} ›</button></div>`;
  if (isLiters()) {
    return `<section class="card tint-water">${head}<div class="bar" style="--c:var(--water);height:12px"><i style="width:${clamp(ml / goal, 0, 1) * 100}%"></i></div>
    <div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap"><button class="chip" data-a="waterAdd" data-v="-250">− 250 ml</button><span class="spacer"></span><button class="chip" data-a="waterAdd" data-v="250">+ 250 ml</button><button class="chip" data-a="waterAdd" data-v="500">+ 500 ml</button></div></section>`;
  }
  const G = Math.max(1, Math.round(goal / gm)), n = Math.floor(ml / gm + 0.001);
  return `<section class="card tint-water">${head}<div class="row"><div class="drops" style="flex:1">${Array.from({ length: Math.max(G, n) }, (_, i) => `<button class="drop ${i < n ? 'on' : ''}" data-a="waterGlass" data-v="${i + 1}" aria-label="Glass ${i + 1}">${I.dropFill}</button>`).join('')}</div>
  <button class="iconbtn" data-a="waterAdd" data-v="${gm}" aria-label="Add a glass" style="color:var(--water)">${I.plus}</button></div></section>`;
}
function hWater() {
  const [h] = modHead('water', 'Water', 'home');
  const t = TODAY(), ml = wml(t), goal = waterGoalMl(), f = clamp(ml / goal, 0, 1), gm = glassMl(), L = isLiters();
  const days = daysBack(7), vals = days.map(k => L ? Math.round(wml(k) / 100) / 10 : glassesOf(wml(k)));
  const btns = L ? [[-250, '− 250 ml'], [250, '+ 250 ml'], [500, '+ 500 ml'], [750, '+ 750 ml']] : [[-gm, '− 1 glass'], [gm, '+ 1 glass'], [gm * 2, '+ 2 glasses']];
  return h + `<div class="seg">${[['glasses', 'Glasses'], ['liters', 'Liters']].map(([v, l]) => `<button class="${(S.profile.waterUnit || 'glasses') === v ? 'on' : ''}" data-a="waterUnit" data-v="${v}">${l}</button>`).join('')}</div>
  <section class="card"><div class="glass-wrap">
    <svg viewBox="0 0 120 160" width="120" aria-hidden="true"><defs><clipPath id="gc"><path d="M18 12h84l-11 136H29z"/></clipPath></defs>
    <path d="M18 12h84l-11 136H29z" fill="var(--water-soft)"/><rect clip-path="url(#gc)" x="0" y="${12 + 136 * (1 - f)}" width="120" height="160" fill="var(--water)" opacity=".8"/>
    <path d="M18 12h84l-11 136H29z" fill="none" stroke="var(--water)" stroke-width="2.5" stroke-linejoin="round"/></svg>
    <div class="bigstat">${L ? fmtL(ml).replace(' L', '') : glassesOf(ml)}<small> ${L ? '/ ' + fmtL(goal) : '/ ' + Math.round(goal / gm) + ' glasses'}</small></div>
    <div class="chips" style="justify-content:center;margin:0">${btns.map(([v, l]) => `<button class="chip" data-a="waterAdd" data-v="${v}">${l}</button>`).join('')}</div>
  </div></section>
  <section class="card" style="padding:4px 18px">
    <div class="setting"><div class="body"><div class="t">Glass size</div><div class="m">How much one of your glasses holds</div></div><select class="input" style="width:auto;min-height:40px;padding:8px 12px" data-change="glassMl" aria-label="Glass size">${[150, 200, 250, 300, 330, 400, 500].map(v => `<option value="${v}" ${gm === v ? 'selected' : ''}>${v} ml</option>`).join('')}</select></div>
    <div class="setting"><div class="body"><div class="t">Daily goal</div><div class="m">about ${Math.round(goal / gm)} glasses</div></div><div class="stepper"><button data-a="waterGoal" data-v="-250" aria-label="Less">−</button><b>${fmtL(goal)}</b><button data-a="waterGoal" data-v="250" aria-label="More">+</button></div></div>
  </section>
  <section class="card"><div class="card-head"><span class="eyebrow">Last 7 days</span><span class="small muted">Goal reached ${days.filter(k => wml(k) >= goal).length}/7</span></div>${bars(vals, days.map(k => shortLbl(k, 7)), { color: 'var(--water)', goal: L ? goal / 1000 : Math.round(goal / gm), fmtv: v => String(v) })}</section>`;
}
const CHANGERS = {
  glassMl(el) { S.profile.glassMl = +el.value; commit(); },
};

/* ---------- habit icons (emoji or your own photo) ---------- */
const hIco = h => h.img ? `<img src="${h.img}" alt="">` : h.emoji;
function resizeImage(file, size, cb) {
  const r = new FileReader();
  r.onload = () => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = size;
      const s = Math.min(im.width, im.height), x = (im.width - s) / 2, y = (im.height - s) / 2;
      c.getContext('2d').drawImage(im, x, y, s, s, 0, 0, size, size);
      cb(c.toDataURL('image/jpeg', 0.82));
    };
    im.onerror = () => toast('Couldn’t read that image');
    im.src = r.result;
  };
  r.readAsDataURL(file);
}

/* ---------- exercise photos (lazy-loaded media.js) ---------- */
let mediaState = 0;
function needMedia() {
  if (window.RESET_MEDIA) { mediaState = 2; return true; }
  if (mediaState) return false;
  mediaState = 1;
  const s = document.createElement('script');
  s.src = 'media.js';
  s.onload = () => { mediaState = 2; $$('[data-wait]').forEach(el => { el.outerHTML = exImg(el.dataset.wait, el.dataset.cls || ''); }); if (!sheetActs && !fullEl) render(); };
  s.onerror = () => { mediaState = 0; $$('[data-wait]').forEach(el => { el.innerHTML = '<span class="small muted">Photos unavailable offline</span>'; }); };
  document.head.appendChild(s);
  return false;
}
function exImg(id, cls = '') {
  if (!id) return '';
  needMedia();
  const m = (window.RESET_MEDIA || {})[id];
  if (!m) return `<div class="exph ${cls}" data-wait="${id}" data-cls="${cls}"><span class="small muted">Loading photos…</span></div>`;
  return `<div class="exph ${cls}"><img src="${m[0]}" alt="Start position"><img src="${m[1]}" alt="End position" class="b"></div>`;
}
const exInfo = id => (window.RESET_EXINFO || {})[id];
const EQUIP = [['body', 'No equipment', '🧍'], ['weights', 'Weights', '🏋️'], ['bands', 'Bands', '➰']];
const EQI = { body: 3, weights: 4, bands: 5 };
const PATTERNS = [
  ['squat', 'Squat', 'Legs', 'Bodyweight_Squat', 'Dumbbell_Squat', 'Squats_-_With_Bands'],
  ['lunge', 'Lunge', 'Legs', 'Bodyweight_Walking_Lunge', 'Dumbbell_Lunges', null],
  ['glutes', 'Glutes & hamstrings', 'Legs', 'Butt_Lift_Bridge', 'Stiff-Legged_Dumbbell_Deadlift', 'Hip_Lift_with_Band'],
  ['calf', 'Calf raise', 'Legs', null, 'Calf_Raise_On_A_Dumbbell', 'Calf_Raises_-_With_Bands'],
  ['kickback', 'Glute kickback', 'Legs', 'Glute_Kickback', null, 'Hip_Extension_with_Bands'],
  ['abduction', 'Hip abduction', 'Legs', 'Side_Leg_Raises', null, 'Monster_Walk'],
  ['stepup', 'Step-up', 'Legs', 'Step-up_with_Knee_Raise', null, null],
  ['push', 'Push-up / chest press', 'Upper body', 'Pushups', 'Dumbbell_Bench_Press', 'Bench_Press_-_With_Bands'],
  ['fly', 'Chest fly', 'Upper body', 'Isometric_Chest_Squeezes', 'Dumbbell_Flyes', 'Cross_Over_-_With_Bands'],
  ['row', 'Row', 'Upper body', 'Inverted_Row', 'Bent_Over_Two-Dumbbell_Row', 'Band_Pull_Apart'],
  ['reardelt', 'Rear shoulder fly', 'Upper body', null, 'Reverse_Flyes', 'Back_Flyes_-_With_Bands'],
  ['press', 'Shoulder press', 'Upper body', 'Push_Up_to_Side_Plank', 'Standing_Dumbbell_Press', 'Shoulder_Press_-_With_Bands'],
  ['lateral', 'Lateral raise', 'Upper body', 'Arm_Circles', 'Side_Lateral_Raise', 'Lateral_Raise_-_With_Bands'],
  ['upright', 'Upright row', 'Upper body', null, 'Standing_Dumbbell_Upright_Row', 'Upright_Row_-_With_Bands'],
  ['triceps', 'Triceps', 'Upper body', 'Bench_Dips', 'Tricep_Dumbbell_Kickback', 'Band_Skull_Crusher'],
  ['biceps', 'Biceps curl', 'Upper body', null, 'Dumbbell_Bicep_Curl', null],
  ['plank', 'Plank', 'Core', 'Plank', 'Dumbbell_Side_Bend', null],
  ['deadbug', 'Dead bug', 'Core', 'Dead_Bug', null, null],
  ['crunch', 'Crunch', 'Core', 'Crunches', null, null],
  ['superman', 'Superman', 'Core', 'Superman', null, null],
  ['climbers', 'Mountain climbers', 'Cardio', 'Mountain_Climbers', null, null],
  ['starjump', 'Star jump', 'Cardio', 'Star_Jump', null, null],
];
const pat = id => PATTERNS.find(p => p[0] === id);
const variantOf = (p, eq) => p[EQI[eq] || 3] || p[3] || p[4] || p[5];
const PATTERN_WORDS = [['squat', 'squat'], ['lunge', 'lunge'], ['bridge', 'glutes'], ['deadlift', 'glutes'], ['hinge', 'glutes'], ['calf', 'calf'], ['kickback', 'kickback'], ['abduct', 'abduction'], ['monster', 'abduction'], ['side leg', 'abduction'], ['step', 'stepup'], ['push', 'push'], ['chest press', 'push'], ['bench', 'push'], ['fly', 'fly'], ['rear', 'reardelt'], ['row', 'row'], ['pull', 'row'], ['shoulder press', 'press'], ['overhead', 'press'], ['lateral', 'lateral'], ['upright', 'upright'], ['tricep', 'triceps'], ['dip', 'triceps'], ['curl', 'biceps'], ['bicep', 'biceps'], ['plank', 'plank'], ['dead bug', 'deadbug'], ['crunch', 'crunch'], ['sit-up', 'crunch'], ['superman', 'superman'], ['bird dog', 'superman'], ['climber', 'climbers'], ['jack', 'starjump'], ['star', 'starjump'], ['jump', 'starjump']];
function patternFor(e) {
  if (e.pid && pat(e.pid)) return pat(e.pid);
  const n = (e.name || '').toLowerCase();
  const hit = PATTERN_WORDS.find(([w]) => n.includes(w));
  return hit ? pat(hit[1]) : null;
}
function exBody(pid, eq) {
  const p = pat(pid), vid = p[EQI[eq]], info = vid ? exInfo(vid) : null;
  return `<div class="seg">${EQUIP.map(([e, l, ic]) => `<button class="${eq === e ? 'on' : ''} ${p[EQI[e]] ? '' : 'dim'}" data-a="exEq" data-p="${pid}" data-v="${e}">${ic} ${l}</button>`).join('')}</div>
  ${vid ? exImg(vid) + (info ? `<div class="small muted" style="margin:10px 2px 6px">${esc(info.name)}${info.muscles?.length ? ' · ' + esc(info.muscles.join(', ')) : ''}</div><ol class="steps">${info.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : '<p class="small muted">Instructions load with the photos.</p>')
    : emptyState('🤷', `No ${EQUIP.find(x => x[0] === eq)[1].toLowerCase()} version of this one yet. Try another tab.`)}
  <p class="small muted">Photos show the start and end position. Move within a comfortable range and stop if anything hurts.</p>`;
}
function exSheet(pid, eq) {
  const p = pat(pid);
  eq = eq || (p[EQI[S.profile.equip || 'body']] ? S.profile.equip || 'body' : EQUIP.find(([e]) => p[EQI[e]])[0]);
  openSheet(p[1], exBody(pid, eq), { exEq(el) { const b = $('.sheet-body'); if (b) b.innerHTML = exBody(el.dataset.p, el.dataset.v); } });
}
A.exOpen = el => exSheet(el.dataset.p);
const thumb = id => { const m = (window.RESET_MEDIA || {})[id]; return m ? `<span class="thumb"><img src="${m[0]}" alt=""></span>` : `<span class="thumb ph">${I.dumbbell}</span>`; };

/* ---------- fasting ---------- */
const FAST_PLANS = [['12:12', 12], ['14:10', 14], ['16:8', 16], ['18:6', 18], ['20:4', 20], ['OMAD', 23]];
const activeFast = () => S.fasts.find(f => !f.end);
const fastHours = f => Math.max(0, ((f.end ? new Date(f.end) : new Date()) - new Date(f.start)) / 36e5);
const hms = h => { const s = Math.max(0, Math.floor(h * 3600)); return `${Math.floor(s / 3600)}:${pad(Math.floor(s % 3600 / 60))}:${pad(s % 60)}`; };
const fmtWhen = d => new Date(d).toLocaleString('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
const toLocalInput = d => { d = new Date(d); return `${dk(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const kvRow = (k, v) => `<div class="kv"><span class="k">${k}</span><b>${v}</b></div>`;
function fastStage(h) {
  if (h < 4) return ['🍽️', 'Digesting', 'Your body is still using energy from your last meal.'];
  if (h < 12) return ['🌙', 'Early fast', 'Things are settling. Sip water and keep busy.'];
  if (h < 16) return ['🔥', 'Fasting zone', 'Many people notice calm focus around now.'];
  if (h < 20) return ['✨', 'Deep fast', 'Listen to your body and break your fast gently.'];
  return ['🌿', 'Extended fast', 'Long fasts aren’t for everyone — check in with a professional.'];
}
const planText = p => { const h = (FAST_PLANS.find(x => x[0] === p) || FAST_PLANS[2])[1]; return `Fast for ${h} hours, eat within ${24 - h} ${24 - h === 1 ? 'hour' : 'hours'}.`; };
function fastRingHTML(f, size = 180) {
  const h = fastHours(f);
  return `<div class="js-fast-ring" data-goal="${f.goalH}">${ring(h / f.goalH, size, 12, 'var(--accent)', `<div><small>ELAPSED</small><b class="js-fast-elapsed">${hms(h)}</b><small class="js-fast-pct">${Math.round(h / f.goalH * 100)}% of ${f.goalH}h</small></div>`)}</div>`;
}
function fastTick() {
  const f = activeFast(); if (!f) return;
  const h = fastHours(f);
  $$('.js-fast-elapsed').forEach(e => { e.textContent = hms(h); });
  $$('.js-fast-pct').forEach(e => { e.textContent = `${Math.round(h / f.goalH * 100)}% of ${f.goalH}h`; });
  $$('.js-fast-ring').forEach(w => {
    const c = w.querySelectorAll('circle')[1]; if (!c) return;
    const C = 2 * Math.PI * +c.getAttribute('r'), p = clamp(h / f.goalH, 0, 1);
    c.setAttribute('stroke-dashoffset', (C * (1 - p)).toFixed(2)); c.setAttribute('opacity', p > 0 ? 1 : 0);
  });
}
setInterval(fastTick, 1000);
function hFasting() {
  const [h, tab] = modHead('fasting', 'Fasting', 'health', [['now', 'Now'], ['history', 'History']]);
  const f = activeFast();
  if (tab === 'now') {
    if (f) {
      const hh = fastHours(f), st = fastStage(hh), endAt = new Date(new Date(f.start).getTime() + f.goalH * 36e5);
      return h + `<section class="card" style="display:flex;flex-direction:column;align-items:center;padding:24px 18px">${fastRingHTML(f)}<div class="h3" style="margin-top:14px">${st[0]} ${st[1]}</div><div class="small muted" style="text-align:center;max-width:300px">${st[2]}</div></section>
      <section class="card" style="padding:4px 18px">${kvRow('Plan', f.plan)}${kvRow('Started', fmtWhen(f.start))}${kvRow('Goal reached at', fmtWhen(endAt))}</section>
      <button class="btn" data-a="fastEnd">End fast</button><button class="btn ghost" style="margin-top:8px" data-a="fastEdit">Edit start time</button>`;
    }
    const plan = S.profile.fastPlan || '16:8', last = [...S.fasts].filter(x => x.end).sort((a, b) => b.end.localeCompare(a.end))[0];
    return h + `<div class="art-card">${art('mountain')}<div class="inner"><div class="eyebrow">Choose your plan</div><div class="chips" style="margin:10px 0 10px">${FAST_PLANS.map(([p]) => `<button class="chip ${plan === p ? 'on' : ''}" data-a="fastPlan" data-v="${p}">${p}</button>`).join('')}</div>
      <div class="small muted" style="margin-bottom:14px">${planText(plan)}</div><button class="btn" data-a="fastStart">${I.play} Start fasting now</button><button class="btn ghost" style="margin-top:8px" data-a="fastEdit">I started earlier</button></div></div>
      ${last ? `<section class="card"><div class="card-head"><span class="eyebrow">Last fast</span><span class="small muted">${fmtWhen(last.end)}</span></div><div class="row"><span class="bigstat" style="font-size:34px">${hoursFmt(fastHours(last))}</span><span class="spacer"></span><span class="tag ${fastHours(last) >= last.goalH ? 'green' : ''}">${fastHours(last) >= last.goalH ? 'Goal reached ✓' : last.plan}</span></div></section>` : ''}
      <section class="card tint-mood"><div class="small" style="color:var(--ink2)">Fasting isn’t right for everyone. If you’re pregnant, have diabetes or another health condition, or have a history of disordered eating, talk to a doctor first. Drink water while you fast.</div></section>`;
  }
  const done = [...S.fasts].filter(x => x.end).sort((a, b) => b.end.localeCompare(a.end));
  const last10 = done.slice(0, 10).reverse(), hrs = done.map(fastHours);
  return h + `<div class="grid2"><div class="card stat" style="margin:0"><div class="v">${done.length}</div><div class="k">Fasts completed</div></div><div class="card stat" style="margin:0"><div class="v">${done.filter(x => fastHours(x) >= x.goalH).length}</div><div class="k">Goals reached</div></div>
    <div class="card stat" style="margin:0"><div class="v">${hrs.length ? hoursFmt(avg(hrs)) : '—'}</div><div class="k">Average fast</div></div><div class="card stat" style="margin:0"><div class="v">${hrs.length ? hoursFmt(Math.max(...hrs)) : '—'}</div><div class="k">Longest fast</div></div></div>
    ${last10.length ? `<section class="card"><div class="card-head"><span class="eyebrow">Last ${last10.length} fasts · hours</span></div>${bars(last10.map(x => Math.round(fastHours(x) * 10) / 10), last10.map(x => String(new Date(x.end).getDate())), { color: 'var(--accent)', goal: S.fasts.length ? (FAST_PLANS.find(p => p[0] === (S.profile.fastPlan || '16:8')) || FAST_PLANS[2])[1] : null, fmtv: v => String(Math.round(v)) })}</section>` : ''}
    ${done.length ? listCard(done.slice(0, 30).map(x => `<div class="item" data-a="fastEditPast" data-id="${x.id}" style="cursor:pointer"><span style="font-size:22px">${fastHours(x) >= x.goalH ? '✅' : '⏳'}</span><div class="body"><div class="t">${hoursFmt(fastHours(x))} <span class="small muted">· ${x.plan}</span></div><div class="m">${fmtWhen(x.start)} → ${fmtWhen(x.end)}</div></div><button class="delx" data-a="fastDel" data-id="${x.id}" aria-label="Remove">${I.x}</button></div>`).join('')) : `<section class="card">${emptyState('⏳', 'Your completed fasts will appear here.')}</section>`}`;
}
const hoursFmt = h => { const H = Math.floor(h), M = Math.round((h - H) * 60); return M === 60 ? `${H + 1}h` : M ? `${H}h ${M}m` : `${H}h`; };
Object.assign(A, {
  fastPlan(el) { S.profile.fastPlan = el.dataset.v; commit(); },
  fastStart() { const p = S.profile.fastPlan || '16:8'; S.fasts.push({ id: uid(), start: new Date().toISOString(), end: null, plan: p, goalH: (FAST_PLANS.find(x => x[0] === p) || FAST_PLANS[2])[1] }); buzz(); commit(); toast('Fast started — you’ve got this 🌿'); },
  fastEnd() {
    const f = activeFast(); if (!f) return;
    const finish = () => { f.end = new Date().toISOString(); commit(); if (fastHours(f) >= f.goalH) { confetti(); toast(`Fast complete: ${hoursFmt(fastHours(f))} 🎉`); } else toast(`Fast ended at ${hoursFmt(fastHours(f))}`); };
    if (fastHours(f) < f.goalH) confirmSheet('End your fast early?', `You’ve fasted ${hoursFmt(fastHours(f))} of ${f.goalH}h. Ending early is completely okay — listen to your body.`, 'End fast', finish);
    else finish();
  },
  fastEdit() {
    const f = activeFast();
    form = {};
    openSheet(f ? 'Edit start time' : 'When did you start?', `<label class="field"><span>Started fasting at</span><input class="input" type="datetime-local" id="ff-start" value="${toLocalInput(f ? f.start : Date.now() - 2 * 36e5)}" max="${toLocalInput(Date.now())}"></label><button class="btn" data-a="save">Save</button>`, {
      save() {
        const v = val('#ff-start'); const d = new Date(v);
        if (!v || isNaN(d) || d > new Date()) return shake('#ff-start');
        if (f) f.start = d.toISOString();
        else { const p = S.profile.fastPlan || '16:8'; S.fasts.push({ id: uid(), start: d.toISOString(), end: null, plan: p, goalH: (FAST_PLANS.find(x => x[0] === p) || FAST_PLANS[2])[1] }); }
        closeSheet(); commit();
      },
    });
  },
  fastDel(el) { S.fasts = S.fasts.filter(x => x.id !== el.dataset.id); commit(); },
});

/* ---------- health hub (re-orderable) ---------- */
const HEALTH_MODS = {
  movement: ['Movement', () => I.steps, t => `${moveMins(t)} of ${S.profile.moveGoal} min`],
  workout: ['Workout Planner', () => I.dumbbell, t => { const p = planToday(t); return !p ? 'Choose your plan' : p.rest ? 'Rest day today' : (sessionDone(t) ? '✓ ' : 'Today: ') + p.session.title; }],
  mobility: ['Mobility & Flexibility', () => I.stretch, t => `Today: ${MOBILITY[dayNum(t) % MOBILITY.length].name}`],
  nutrition: ['Nutrition', () => I.apple, t => { const k = sum(foodItems(t).map(f => +f.kcal || 0)); return k ? `${k} kcal today` : 'Food diary'; }],
  meals: ['Meal Planner & Recipes', () => I.mealcal, () => '255 recipes · Dieta · plan · shopping'],
  sleep: ['Sleep', () => I.bed, t => S.sleep[t] ? hours(S.sleep[t].hours) + ' last night' : 'Log last night'],
  fasting: ['Fasting', () => I.timer, () => { const f = activeFast(); return f ? `<span class="js-fast-elapsed">${hms(fastHours(f))}</span>` : `Plan ${S.profile.fastPlan || '16:8'}`; }],
  wellness: ['Wellness', () => I.lotus, t => S.mood[t]?.mood ? MOODS[S.mood[t].mood - 1].e + ' ' + MOODS[S.mood[t].mood - 1].t : 'Mood & mindfulness'],
  water: ['Water', () => I.drop, t => waterLabel(wml(t))],
};
const DEFAULT_HEALTH = ['movement', 'workout', 'mobility', 'nutrition', 'meals', 'sleep', 'fasting', 'wellness'];
function healthOrder() {
  const o = (S.profile.healthOrder || DEFAULT_HEALTH).filter(id => HEALTH_MODS[id]);
  DEFAULT_HEALTH.forEach(id => { if (!o.includes(id) && !(S.profile.healthHidden || []).includes(id)) o.push(id); });
  return o;
}
const moveIn = (arr, i, d) => { const j = i + d; if (j < 0 || j >= arr.length) return arr; const a = [...arr]; [a[i], a[j]] = [a[j], a[i]]; return a; };
SCREENS.health = r => {
  const map = { move: 'movement', mood: 'wellness', food: 'nutrition' };
  const sub = map[r.sub] || r.sub;
  const fn = { movement: r => hMovement(r) + stepsWeekHTML(), workout: hWorkout, nutrition: hNutrition, meals: hMeals, sleep: hSleep, water: hWater, wellness: hWellness, mobility: hMobility, fasting: hFasting }[sub];
  if (fn) return fn(r);
  const t = TODAY(), order = healthOrder();
  const headRow = `<div class="row" style="align-items:flex-end"><h1 class="title" style="flex:1">Health</h1><button class="chip ${ui.arrange ? 'on' : ''}" data-a="arrangeHealth">${ui.arrange ? 'Done' : '↕ Arrange'}</button></div><p class="hub-sub">Care for your body, mind and energy.</p>`;
  if (ui.arrange) {
    const hidden = Object.keys(HEALTH_MODS).filter(id => !order.includes(id));
    return `${WAVES}${appHead()}${headRow}<p class="small muted" style="margin:-8px 2px 12px">Use the arrows to reorder. Hide what you don’t use.</p>`
      + listCard(order.map((id, i) => `<div class="item"><span class="ni" style="width:40px;height:40px;border-radius:12px;background:var(--accent-soft);display:grid;place-items:center;color:var(--accent-strong);flex:none">${HEALTH_MODS[id][1]()}</span><div class="body"><div class="t">${HEALTH_MODS[id][0]}</div></div><button class="mv" data-a="hMove" data-i="${i}" data-v="-1" aria-label="Move up" ${i === 0 ? 'disabled' : ''}>${I.up}</button><button class="mv" data-a="hMove" data-i="${i}" data-v="1" aria-label="Move down" ${i === order.length - 1 ? 'disabled' : ''}>${I.down}</button><button class="mv" data-a="hHide" data-id="${id}" aria-label="Hide">${I.x}</button></div>`).join(''))
      + (hidden.length ? sectionT('Hidden') + listCard(hidden.map(id => `<div class="item"><div class="body"><div class="t" style="color:var(--muted)">${HEALTH_MODS[id][0]}</div></div><button class="chip" data-a="hShow" data-id="${id}">+ Show</button></div>`).join('')) : '');
  }
  return `${WAVES}${appHead()}${headRow}${hubTiles(order.map(id => ['health/' + id, HEALTH_MODS[id][0], HEALTH_MODS[id][1](), HEALTH_MODS[id][2](t)]))}
  <section class="card tint-accent"><div class="small" style="color:var(--ink2)">RESET is a gentle companion, not medical advice. Listen to your body and check in with a professional when something doesn’t feel right.</div></section>`;
};
Object.assign(A, {
  arrangeHealth() { ui.arrange = !ui.arrange; if (!S.profile.healthOrder) S.profile.healthOrder = healthOrder(); commit(); },
  hMove(el) { S.profile.healthOrder = moveIn(healthOrder(), +el.dataset.i, +el.dataset.v); commit(); },
  hHide(el) { S.profile.healthOrder = healthOrder().filter(x => x !== el.dataset.id); S.profile.healthHidden = [...new Set([...(S.profile.healthHidden || []), el.dataset.id])]; commit(); },
  hShow(el) { S.profile.healthHidden = (S.profile.healthHidden || []).filter(x => x !== el.dataset.id); S.profile.healthOrder = [...healthOrder().filter(x => x !== el.dataset.id), el.dataset.id]; commit(); },
});

/* ---------- home (customisable) ---------- */
const HOME_CARDS = { quote: 'Thought for today', today: 'Today’s progress', habits: 'Today’s habits', water: 'Hydration', tasks: 'To do…', routine: 'Current routine', shortcuts: 'Breathe & Journal', fasting: 'Fasting timer', mood: 'Mood check-in', intention: 'Today’s intention' };
const DEFAULT_HOME = [['quote', 1], ['today', 1], ['habits', 1], ['water', 1], ['tasks', 1], ['routine', 1], ['shortcuts', 1], ['fasting', 0], ['mood', 0], ['intention', 0]];
function homeLayout() {
  const l = (S.profile.home || []).filter(([id]) => HOME_CARDS[id]).map(x => [...x]);
  DEFAULT_HOME.forEach(dft => { if (!l.some(x => x[0] === dft[0])) l.push([...dft]); });
  return l;
}
const HOME_RENDER = {
  quote: () => `<section class="card quote-card"><div class="eyebrow" style="margin-bottom:8px;color:var(--accent-strong)">Thought for today</div><div class="quote">“${esc(quoteFor(TODAY()))}”</div></section>`,
  today: () => {
    const t = TODAY(), hs = habitsFor(t), hd = hs.filter(h => isDone(h, t)).length, tt = tasksOn(t), td = tt.filter(x => x.done).length, pct = dayScore(t);
    return `<section class="card hero">${ring(pct, 116, 11, 'var(--accent)', `<div><b>${Math.round(pct * 100)}%</b><small>today</small></div>`)}
    <div class="hero-stats"><div class="hstat"><span class="dot" style="background:var(--accent)"></span>Habits<b>${hd}/${hs.length}</b></div><div class="hstat"><span class="dot" style="background:var(--mood)"></span>Tasks<b>${td}/${tt.length}</b></div>
    <div class="hstat"><span class="dot" style="background:var(--water)"></span>Water<b>${isLiters() ? fmtL(wml(t)) : glassesOf(wml(t)) + '/' + Math.round(waterGoalMl() / glassMl())}</b></div><div class="hstat"><span class="dot" style="background:var(--move)"></span>Move<b>${moveMins(t)}′</b></div></div></section>`;
  },
  habits: () => {
    const t = TODAY(), hs = habitsFor(t);
    return `<section class="card"><div class="card-head"><span class="eyebrow">Today’s habits</span><button class="link" data-a="plan" data-seg="habits">Manage</button></div>
    ${hs.length ? `<div class="habit-grid">${hs.map(h => { const on = isDone(h, t), s = streak(h); return `<button class="hchip ${on ? 'on' : ''}" style="--hc:${h.color}" data-a="habit" data-id="${h.id}" data-d="${t}"><span class="emo">${hIco(h)}</span><span><span class="t">${esc(h.title)}</span><span class="s">${s ? `🔥 ${s} day${s > 1 ? 's' : ''}` : on ? 'Done ✓' : 'Not yet'}</span></span></button>`; }).join('')}</div>`
      : emptyState('🌱', `No habits for today.<br><button class="link" data-a="newHabit">Create your first habit</button>`)}</section>`;
  },
  water: () => waterCardHTML(),
  tasks: () => {
    const t = TODAY();
    const due = S.tasks.filter(x => !x.done && x.date && x.date <= t).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const list = [...due, ...S.tasks.filter(x => !x.done && !x.date).slice(0, 3), ...tasksOn(t).filter(x => x.done)].slice(0, 6);
    return `<section class="card"><div class="card-head"><span class="eyebrow">To do…</span><button class="link" data-a="newTask">+ Add</button></div>${list.length ? `<ul class="list">${list.map(taskItem).join('')}</ul>` : emptyState('☕', 'Nothing planned. Enjoy the space — or add a task.')}</section>`;
  },
  routine: () => {
    const t = TODAY(), rk = currentRoutine(), rs = S.routines[rk], rdn = routineDone(rk, t).filter(id => rs.some(s => s.id === id)).length, mins = sum(rs.map(s => +s.mins || 0));
    return `<section class="card"><button class="feature" data-a="plan" data-seg="routines" data-r="${rk}"><span class="ic" style="background:var(--accent-soft);font-size:24px">${ROUTINE_META[rk][0]}</span><span class="body"><span class="h3">${ROUTINE_META[rk][1]} routine</span><br><span class="small muted">${rdn} of ${rs.length} steps · ${mins} min</span></span>${ring(rs.length ? rdn / rs.length : 0, 44, 5)}</button>
    ${rs.length && rdn < rs.length ? `<button class="btn soft" style="margin-top:14px" data-a="runRoutine" data-r="${rk}">${I.play} Start ${ROUTINE_META[rk][1].toLowerCase()} routine</button>` : ''}</section>`;
  },
  shortcuts: () => {
    const je = S.journal.find(j => j.date === TODAY());
    return `<div class="grid2"><button class="tile t-accent" data-a="breathe"><span class="ic">${I.wind}</span><span class="lbl">Breathe</span><span class="val">1 min <small>calm</small></span></button>
    <button class="tile t-mind" data-a="go" data-to="growth/write${je ? '/' + je.id : ''}"><span class="ic">${I.pen}</span><span class="lbl">Journal</span><span class="val" style="font-size:17px;line-height:1.25">${je ? 'Keep writing' : 'Today’s prompt'}</span></button></div>`;
  },
  fasting: () => {
    const f = activeFast();
    if (f) return `<section class="card"><div class="row" style="gap:16px">${fastRingHTML(f, 92).replace('ELAPSED', '')}<div class="body" style="flex:1"><div class="eyebrow">Fasting · ${f.plan}</div><div class="small muted" style="margin:4px 0 10px">${fastStage(fastHours(f))[0]} ${fastStage(fastHours(f))[1]}</div><div class="row" style="gap:8px"><button class="btn soft sm" data-a="go" data-to="health/fasting">Details</button><button class="btn sm" data-a="fastEnd">End</button></div></div></div></section>`;
    return `<section class="card"><div class="row"><span class="ic" style="width:46px;height:46px;border-radius:15px;display:grid;place-items:center;background:var(--accent-soft);color:var(--accent-strong)">${I.timer}</span><div class="body" style="flex:1"><div class="h3">Fasting</div><div class="small muted">Plan ${S.profile.fastPlan || '16:8'}</div></div><button class="btn sm" data-a="fastStart">${I.play} Start</button></div></section>`;
  },
  mood: () => { const m = S.mood[TODAY()]?.mood; return `<section class="card tint-mood"><div class="card-head"><span class="eyebrow">How are you feeling?</span>${m ? `<span class="small muted">${MOODS[m - 1].t}</span>` : ''}</div><div class="moods">${MOODS.map(x => `<button class="moodbtn ${m === x.v ? 'on' : ''}" data-a="mood" data-v="${x.v}" aria-label="${x.t}">${x.e}</button>`).join('')}</div></section>`; },
  intention: () => `<section class="card tint-accent"><div class="eyebrow" style="margin-bottom:4px">Today’s intention</div><input class="inline-input" style="font-family:var(--serif);font-size:20px;width:100%;border-color:rgba(0,0,0,.08)" placeholder="Today I choose to…" value="${esc(S.intention[TODAY()] || '')}" data-save="intention"></section>`,
};
function homeEdit() {
  const l = homeLayout();
  return `${back('home', 'Home')}${head('', 'Customize Home', 'Choose what you see and in which order.')}`
    + listCard(l.map(([id, on], i) => `<div class="item"><button class="switch ${on ? 'on' : ''}" data-a="hcToggle" data-i="${i}" role="switch" aria-checked="${on ? 'true' : 'false'}" aria-label="${HOME_CARDS[id]}"></button><div class="body"><div class="t" style="${on ? '' : 'color:var(--muted)'}">${HOME_CARDS[id]}</div></div><button class="mv" data-a="hcMove" data-i="${i}" data-v="-1" aria-label="Move up" ${i === 0 ? 'disabled' : ''}>${I.up}</button><button class="mv" data-a="hcMove" data-i="${i}" data-v="1" aria-label="Move down" ${i === l.length - 1 ? 'disabled' : ''}>${I.down}</button></div>`).join(''))
    + `<button class="btn ghost" data-a="hcReset">Reset to default</button>`;
}
Object.assign(A, {
  hcToggle(el) { const l = homeLayout(); l[+el.dataset.i][1] = l[+el.dataset.i][1] ? 0 : 1; S.profile.home = l; commit(); },
  hcMove(el) { S.profile.home = moveIn(homeLayout(), +el.dataset.i, +el.dataset.v); commit(); },
  hcReset() { S.profile.home = null; commit(); toast('Home reset'); },
});

/* ---------- medals (bronze 1 month · silver 3 · gold 6) ---------- */
const MEDAL_TIERS = [[30, '🥉', 'Bronze', '1 month'], [90, '🥈', 'Silver', '3 months'], [180, '🥇', 'Gold', '6 months']];
function medalCats() {
  const uniq = a => new Set(a).size;
  const keys = (o, fn) => Object.keys(o).filter(k => fn(o[k], k)).length;
  return [
    ['habits', '🌱', 'Habits', keys(S.habitLog, v => v.length > 0)],
    ['water', '💧', 'Hydration', keys(S.waterMl, v => v >= waterGoalMl())],
    ['move', '🏃', 'Movement', uniq(S.moves.map(m => m.date).filter(d => moveMins(d) >= S.profile.moveGoal))],
    ['workout', '💪', 'Workouts', uniq(S.workoutLog.map(l => l.date))],
    ['mobility', '🤸', 'Mobility', uniq(S.mobilityLog.map(l => l.date))],
    ['sleep', '🌙', 'Sleep log', Object.keys(S.sleep).length],
    ['mindful', '🫧', 'Mindfulness', uniq([...Object.keys(S.breaths).filter(k => S.breaths[k] > 0), ...S.practiceLog.map(p => p.date)])],
    ['journal', '✍️', 'Journaling', uniq(S.journal.map(j => j.date))],
    ['gratitude', '🙏', 'Gratitude', keys(S.gratitude, v => v.filter(x => (x || '').trim()).length >= 3)],
    ['checkin', '🙂', 'Check-ins', keys(S.mood, v => v.mood > 0)],
    ['nutrition', '🍎', 'Food diary', Object.keys(S.food).filter(k => foodItems(k).length).length],
    ['fasting', '⏳', 'Fasting', uniq(S.fasts.filter(f => f.end && fastHours(f) >= f.goalH).map(f => dk(new Date(f.end))))],
    ['reading', '📚', 'Reading', uniq(S.readLog.map(l => l.date))],
    ['planning', '✅', 'Planning', uniq(S.tasks.filter(x => x.done && x.doneAt).map(x => x.doneAt))],
  ];
}
function medalsHTML() {
  const cats = medalCats();
  const earned = cats.reduce((n, c) => n + MEDAL_TIERS.filter(t => c[3] >= t[0]).length, 0);
  return `<div class="section-title"><span class="h2">Medals</span><span class="small muted">${earned}/${cats.length * 3}</span></div>
  <p class="small muted" style="margin:-4px 2px 12px">Practise on 30 days for bronze, 90 for silver and 180 for gold.</p>
  <div class="medals">${cats.map(([id, e, l, n]) => {
    const got = MEDAL_TIERS.filter(t => n >= t[0]), cur = got[got.length - 1], next = MEDAL_TIERS.find(t => n < t[0]);
    const prev = cur ? cur[0] : 0;
    return `<div class="medal ${cur ? 'got-' + cur[2].toLowerCase() : ''}"><div class="row" style="gap:8px"><span style="font-size:22px">${e}</span><b style="flex:1;font-size:14px">${l}</b><span class="mtier">${cur ? cur[1] : '<span style="opacity:.3">🥉</span>'}</span></div>
    ${next ? `<div class="bar" style="margin-top:10px"><i style="width:${clamp((n - prev) / (next[0] - prev), 0, 1) * 100}%"></i></div><div class="small muted" style="margin-top:6px">${n}/${next[0]} days · ${next[2]}</div>` : `<div class="small" style="margin-top:10px;font-weight:700;color:var(--gold)">All medals earned ✨</div>`}</div>`;
  }).join('')}</div>`;
}

/* ---------- body profile, measurements & calorie estimate ---------- */
const BODY_FIELDS = [['weight', 'Weight', 'kg'], ['waist', 'Waist', 'cm'], ['hips', 'Hips', 'cm'], ['chest', 'Chest', 'cm'], ['arm', 'Arm', 'cm'], ['thigh', 'Thigh', 'cm']];
const bodySorted = () => [...S.bodyLog].sort((a, b) => a.date.localeCompare(b.date));
const bodyLatest = k => { const e = bodySorted().reverse().find(x => +x[k] > 0); return e ? +e[k] : null; };
const bodyFirst = k => { const e = bodySorted().find(x => +x[k] > 0); return e ? +e[k] : null; };
const ageNow = () => S.body.birthYear ? new Date().getFullYear() - +S.body.birthYear : null;
const ACTIVITY = [['sedentary', 'Mostly sitting', 1.2], ['light', 'Lightly active', 1.375], ['moderate', 'Active', 1.55], ['active', 'Very active', 1.725]];
const BODY_GOALS = [['lose', 'Lose gently', -300], ['maintain', 'Maintain', 0], ['gain', 'Gain', 250]];
function calorieEstimate() {
  const w = bodyLatest('weight'), hgt = +S.body.heightCm, a = ageNow(), sex = S.body.sex;
  if (!w || !hgt || !a || !sex) return null;
  const bmr = 10 * w + 6.25 * hgt - 5 * a + (sex === 'male' ? 5 : -161);
  const tdee = bmr * (ACTIVITY.find(x => x[0] === (S.body.activity || 'light')) || ACTIVITY[1])[2];
  const kcal = Math.round((tdee + (BODY_GOALS.find(x => x[0] === (S.body.goal || 'maintain')) || BODY_GOALS[1])[2]) / 10) * 10;
  const protein = Math.round(w * 1.4), fat = Math.round(kcal * 0.28 / 9), carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { bmr: Math.round(bmr), tdee: Math.round(tdee), kcal, protein, fat, carbs };
}
function bodyProfileSheet() {
  itemSheet({
    title: 'Body profile', item: { ...S.body },
    fields: [
      { k: 'sex', l: 'Sex (used for the calorie formula)', t: 'pick', opts: [['female', 'Female'], ['male', 'Male']] },
      { k: 'birthYear', l: 'Year of birth', t: 'number', ph: 'e.g. 1986' },
      { k: 'heightCm', l: 'Height (cm)', t: 'number', ph: 'e.g. 165' },
      { k: 'activity', l: 'Daily activity', t: 'pick', opts: ACTIVITY.map(a => [a[0], a[1]]) },
      { k: 'goal', l: 'Goal', t: 'pick', opts: BODY_GOALS.map(g => [g[0], g[1]]) },
    ],
    saveLabel: 'Save', onSave: o => { S.body = { ...S.body, ...o, birthYear: o.birthYear || '', heightCm: o.heightCm || '' }; },
  });
}
function bodyLogSheet(id) {
  const x = id ? S.bodyLog.find(e => e.id === id) : null;
  itemSheet({
    title: x ? 'Edit measurements' : 'New measurements', item: x || { date: TODAY() },
    fields: [{ k: 'date', l: 'Date', t: 'date' }, ...BODY_FIELDS.map(([k, l, u]) => ({ k, l: `${l} (${u})`, t: 'number', ph: 'optional' }))],
    onSave: o => { if (!o.date) o.date = TODAY(); if (x) Object.assign(x, o); else S.bodyLog.push({ id: uid(), ...o }); },
    onDel: () => { S.bodyLog = S.bodyLog.filter(e => e !== x); },
  });
}
function pBody() {
  const [h, tab] = modHead('body', 'Body & measurements', 'profile', [['overview', 'Overview'], ['log', 'Log'], ['calories', 'Calories']]);
  const w = bodyLatest('weight'), w0 = bodyFirst('weight'), a = ageNow();
  if (tab === 'overview') {
    const series = bodySorted().filter(e => +e.weight > 0).slice(-14);
    const ws = series.map(e => +e.weight), lo = ws.length ? Math.floor(Math.min(...ws) - 1) : 0, hi = ws.length ? Math.ceil(Math.max(...ws) + 1) : 1;
    const diff = (k) => { const l = bodyLatest(k), f = bodyFirst(k); if (l == null || f == null || S.bodyLog.filter(e => +e[k] > 0).length < 2) return '—'; const d = Math.round((l - f) * 10) / 10; return `${d > 0 ? '+' : ''}${d}`; };
    return h + `<div class="grid2"><div class="card stat" style="margin:0"><div class="v">${w ?? '—'}<small> kg</small></div><div class="k">Weight${w0 != null && w != null && series.length > 1 ? ` · ${diff('weight')} kg since start` : ''}</div></div>
      <div class="card stat" style="margin:0"><div class="v">${a ?? '—'}</div><div class="k">Age</div></div><div class="card stat" style="margin:0"><div class="v">${S.body.heightCm || '—'}<small> cm</small></div><div class="k">Height</div></div>
      <div class="card stat" style="margin:0"><div class="v" style="font-size:20px">${(ACTIVITY.find(x => x[0] === S.body.activity) || ACTIVITY[1])[1]}</div><div class="k">Activity</div></div></div>
      <button class="btn soft" data-a="bodyProfile">${I.edit} Edit body profile</button><div style="height:14px"></div>
      ${ws.length > 1 ? `<section class="card"><div class="card-head"><span class="eyebrow">Weight trend</span><span class="small muted">kg</span></div>${line(ws, series.map(e => String(pd(e.date).getDate())), { color: 'var(--accent)', min: lo, max: hi })}</section>` : ''}
      <section class="card"><div class="card-head"><span class="eyebrow">Measurements</span><span class="small muted">latest · change</span></div>
      ${BODY_FIELDS.map(([k, l, u]) => `<div class="kv"><span class="k">${l}</span><b>${bodyLatest(k) ?? '—'}${bodyLatest(k) != null ? ' ' + u : ''}</b><span class="small muted" style="width:60px;text-align:right">${diff(k)}</span></div>`).join('')}</section>
      <button class="btn" data-a="bodyLog">${I.plus} Add measurements</button>`;
  }
  if (tab === 'log') {
    const list = bodySorted().reverse();
    return h + `<button class="btn" data-a="bodyLog">${I.plus} Add measurements</button><div style="height:14px"></div>`
      + (list.length ? listCard(list.map(e => `<button class="foodrow" data-a="bodyLog" data-id="${e.id}"><span style="flex:1"><b>${relDay(e.date)}</b><br><span class="small muted">${BODY_FIELDS.filter(([k]) => +e[k] > 0).map(([k, l, u]) => `${l} ${e[k]} ${u}`).join(' · ') || 'No values'}</span></span><span class="chev">${I.right}</span></button>`).join('')) : `<section class="card">${emptyState('📏', 'Log your weight and measurements to see your progress over time.')}</section>`);
  }
  const est = calorieEstimate();
  if (!est) return h + `<section class="card">${emptyState('🍽️', 'Add your sex, year of birth, height and a weight entry to get a daily calorie estimate for your Nutrition targets.')}<button class="btn soft" data-a="bodyProfile">Complete body profile</button><button class="btn ghost" style="margin-top:8px" data-a="bodyLog">Add weight</button></section>`;
  return h + `<section class="card"><div class="eyebrow">Suggested daily calories</div><div class="bigstat" style="margin:8px 0 4px">${est.kcal}<small> kcal</small></div><div class="small muted">${(BODY_GOALS.find(x => x[0] === (S.body.goal || 'maintain')) || BODY_GOALS[1])[1]} · ${(ACTIVITY.find(x => x[0] === (S.body.activity || 'light')) || ACTIVITY[1])[1].toLowerCase()}</div>
    <div style="margin-top:14px">${kvRow('Protein', est.protein + ' g')}${kvRow('Carbs', est.carbs + ' g')}${kvRow('Fat', est.fat + ' g')}${kvRow('Resting energy (BMR)', est.bmr + ' kcal')}${kvRow('Maintenance', est.tdee + ' kcal')}</div></section>
    <button class="btn" data-a="applyCalories">Use these targets in Nutrition</button>
    <p class="small muted" style="margin-top:12px">Estimated with the Mifflin–St Jeor formula. It’s a starting point, not medical advice — adjust it to how you feel, or ask a dietitian.</p>`;
}
Object.assign(A, {
  bodyProfile() { bodyProfileSheet(); },
  bodyLog(el) { bodyLogSheet(el.dataset.id); },
  applyCalories() { const e = calorieEstimate(); if (!e) return; Object.assign(S.profile, { kcalGoal: e.kcal, proteinGoal: e.protein, carbGoal: e.carbs, fatGoal: e.fat }); commit(); toast('Nutrition targets updated ✓'); },
});

/* ---------- Apple Health bridge (via the Shortcuts app) ---------- */
function parseHealth(txt) {
  const out = {};
  String(txt || '').split(/[;\n]+/).forEach(part => {
    const m = part.match(/^\s*([a-zA-Z]+)\s*[=:]\s*(.+)$/); if (!m) return;
    let raw = m[2].trim();
    if (/^\d{1,3}(,\d{3})+(\.\d+)?/.test(raw)) raw = raw.replace(/,/g, ''); else raw = raw.replace(',', '.');
    const n = parseFloat(raw.replace(/[^\d.\-]/g, ' ').trim().split(/\s+/)[0]);
    const key = m[1].toLowerCase();
    if (['steps', 'exercise', 'mindful'].includes(key)) { const d = m[2].replace(/\.\d{1,2}(?!\d)/, '').replace(/[^\d]/g, ''); if (d) out[key] = parseInt(d, 10); return; }
    if (key === 'date') out.date = m[2].trim().slice(0, 10);
    else if (!isNaN(n)) out[key] = n;
  });
  if (!Object.keys(out).length) { const only = String(txt || '').trim(); if (/^[\d.,\s\u00a0\u202f]+$/.test(only)) { const n = parseInt(only.replace(/[^\d]/g, ''), 10); if (n) out.raw = n; } }
  return out;
}
function applyHealth(d) {
  if (d.raw != null && d.steps == null) d.steps = d.raw;
  const k = /^\d{4}-\d{2}-\d{2}$/.test(d.date || '') ? d.date : TODAY(), done = [];
  if (d.steps != null) { S.steps[k] = Math.round(d.steps); done.push(`${S.steps[k].toLocaleString('en-GB')} steps`); }
  if (d.exercise != null && d.exercise > 0) { S.moves = S.moves.filter(m => m.id !== 'ah-' + k); S.moves.push({ id: 'ah-' + k, date: k, type: 'other', mins: Math.round(d.exercise), label: 'Apple Health exercise' }); done.push(`${Math.round(d.exercise)} active min`); }
  if (d.water != null && d.water > 0) { const ml = d.water < 20 ? d.water * 1000 : d.water; S.waterMl[k] = Math.max(wml(k), Math.round(ml)); done.push(fmtL(S.waterMl[k]) + ' water'); }
  if (d.weight != null && d.weight > 0) { const e = S.bodyLog.find(x => x.date === k); if (e) e.weight = Math.round(d.weight * 10) / 10; else S.bodyLog.push({ id: uid(), date: k, weight: Math.round(d.weight * 10) / 10 }); done.push(`${Math.round(d.weight * 10) / 10} kg`); }
  if (d.sleep != null && d.sleep > 0) { const hrs = d.sleep > 24 ? d.sleep / 60 : d.sleep; S.sleep[k] = { bed: S.sleep[k]?.bed || '—', wake: S.sleep[k]?.wake || '—', hours: Math.round(hrs * 4) / 4, q: S.sleep[k]?.q || 3 }; done.push(hours(S.sleep[k].hours) + ' sleep'); }
  if (d.mindful != null && d.mindful > 0) { S.practiceLog = S.practiceLog.filter(p => p.id !== 'ah-m-' + k); S.practiceLog.push({ id: 'ah-m-' + k, date: k, type: 'mindfulness', mins: Math.round(d.mindful) }); done.push(`${Math.round(d.mindful)} mindful min`); }
  if (!done.length) { toast('Nothing to import — check the format'); return; }
  S.healthSync = { last: new Date().toISOString(), what: done.join(' · ') };
  commit(); toast('Imported: ' + done.join(' · '));
}
const HS_GUIDE = [
  ['Create the shortcut (5 min, once)', [
    ['Open the <b>Shortcuts</b> app', 'The icon with two coloured squares. Not installed? Get it free from the App Store.'],
    ['Tap <b>+</b> (top right)', 'Make sure you are on the <b>Shortcuts</b> tab at the bottom.'],
    ['Name it <b>RESET Sync</b>', 'Tap the name at the top → <b>Rename</b> → type <b>RESET Sync</b> → <b>Done</b>.'],
    ['Add <b>Find Health Samples</b>', 'Tap <b>Search Actions</b> at the bottom, type <b>health samples</b>, tap <b>Find Health Samples</b>.'],
    ['Choose <b>Steps</b>', 'In the block, tap the blue word after <b>Type is</b> → choose <b>Steps</b>.'],
    ['Choose <b>today</b>', 'Make the <b>Start Date</b> line read <b>is today</b>. No Start Date line? Tap <b>Add Filter</b> → <b>Start Date</b>.'],
    ['Add <b>Calculate Statistics</b>', 'Search <b>statistics</b> → tap it. If it says <b>Average</b>, tap it and choose <b>Sum</b>.'],
    ['Add <b>Set Variable</b>', 'Search <b>set variable</b> → tap it → tap <b>Variable Name</b> → type <b>steps</b> → <b>Done</b>.'],
    ['Add <b>Text</b>', 'Search <b>text</b> → tap <b>Text</b>. Tap inside the box, type <code>steps=</code>, then tap the <b>steps</b> bubble in the bar above the keyboard. No bubble? Tap <b>Select Variable</b> → tap the <b>Set Variable</b> block.'],
    ['Add <b>Copy to Clipboard</b>', 'Search <b>copy</b> → tap <b>Copy to Clipboard</b>. It should read “Copy Text to Clipboard”.'],
    ['Test it', 'Tap <b>▶︎</b> (bottom right). The first time, tap <b>Allow</b> and switch on <b>Steps</b>.'],
    ['Sync in RESET', 'Open RESET → tap <b>↻</b> on the Apple Health card on Home. If a small <b>Paste</b> bubble appears, tap it. You’ll see “Imported: … steps”.'],
  ]],
  ['Run it automatically every evening (optional)', [
    ['Open the <b>Automation</b> tab', 'In Shortcuts, tap <b>Automation</b> at the bottom → <b>+</b> / <b>New Automation</b>.'],
    ['Choose <b>Time of Day</b>', 'Set <b>21:00</b>, <b>Daily</b>, select <b>Run Immediately</b> → <b>Next</b>.'],
    ['Choose <b>RESET Sync</b>', 'Done. Each evening your data is copied for you — open RESET and tap <b>↻</b> once.'],
  ]],
  ['Add exercise, water & weight (optional)', [
    ['Edit RESET Sync', 'Press and hold <b>RESET Sync</b> → <b>Edit</b>. Delete the <b>Text</b> and <b>Copy to Clipboard</b> blocks (tap their ⓧ).'],
    ['Exercise minutes', '<b>Find Health Samples</b> (Type <b>Exercise Minutes</b>, Start Date <b>is today</b>) → <b>Calculate Statistics</b> (<b>Sum</b>) → <b>Set Variable</b> named <b>exercise</b>. Needs an Apple Watch.'],
    ['Water', 'Same three blocks with Type <b>Water</b> and the variable <b>water</b>.'],
    ['Weight', '<b>Find Health Samples</b> (Type <b>Weight</b>, no date filter, Sort by <b>Start Date</b>, Order <b>Latest First</b>, Limit <b>1</b>) → <b>Set Variable</b> named <b>weight</b>.'],
    ['New Text block', 'Add <b>Text</b> and build: <code>steps=</code>[steps]<code>; exercise=</code>[exercise]<code>; water=</code>[water]<code>; weight=</code>[weight] — tap each bubble above the keyboard.'],
    ['Copy & test', 'Add <b>Copy to Clipboard</b> → tap <b>▶︎</b> → <b>Allow</b> the new data. If a block turns red, that data doesn’t exist in Health: remove its blocks and its part of the text.'],
  ]],
];
const isApple = () => /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
function pHealthSync() {
  const [h] = modHead('hs', isApple() ? 'Apple Health' : 'Health data', 'profile');
  const done = new Set(S.profile.hsDone || []);
  const total = HS_GUIDE.reduce((n, g) => n + g[1].length, 0), first = HS_GUIDE[0][1].length, firstDone = HS_GUIDE[0][1].filter((_, i) => done.has('0-' + i)).length;
  if (!isApple()) return h + `<section class="card tint-accent"><div class="h3" style="margin-bottom:6px">On Android</div><p class="small" style="margin:0;color:var(--ink2)">Android phones can’t share Health Connect or Samsung Health data with web apps. Add your steps with one tap on the <b>Health</b> card on Home — look at the number in Samsung Health or Google Fit and type it in.</p></section>
    <button class="btn" data-a="stepsSheet">👟 Add today’s steps</button>`;
  return h + `<section class="card tint-accent"><div class="h3" style="margin-bottom:6px">Bring Apple Health into RESET</div><p class="small" style="margin:0;color:var(--ink2)">Web apps can’t read Apple Health directly. Apple’s free <b>Shortcuts</b> app copies today’s numbers, then you tap <b>↻ Sync</b> in RESET. Data only goes one way: Health → RESET.</p></section>
  <button class="btn" data-a="hsPaste">↻ Sync now</button>
  ${S.healthSync?.last ? `<p class="small muted" style="margin:10px 2px 0">Last sync: ${fmtWhen(S.healthSync.last)} — ${esc(S.healthSync.what)}</p>` : ''}
  <div class="section-title"><span class="h2">Step-by-step setup</span><span class="small muted">${firstDone}/${first}</span></div>
  <p class="small muted" style="margin:-4px 2px 12px">Tick each step as you go. Words in <b>bold</b> are exactly what you’ll see on your iPhone.</p>
  ${HS_GUIDE.map((g, gi) => `<details class="hsg" ${gi === 0 || (gi === 1 && firstDone === first) ? 'open' : ''}><summary><span class="eyebrow">Part ${gi + 1}</span><b>${g[0]}</b></summary>
    <ol class="hs-steps">${g[1].map(([t, d], i) => { const id = gi + '-' + i, on = done.has(id); return `<li class="${on ? 'ok' : ''}"><button class="hs-ck" data-a="hsTick" data-id="${id}" aria-label="Done">${on ? '✓' : i + 1}</button><div><div class="t">${t}</div><div class="small muted">${d}</div></div></li>`; }).join('')}</ol></details>`).join('')}
  <details class="hsg"><summary><span class="eyebrow">Help</span><b>Something isn’t working</b></summary><div class="small" style="padding:4px 4px 10px;line-height:1.55">
    <p><b>“Nothing to import”</b> — the clipboard was empty. Tap ▶︎ in Shortcuts again, then ↻ in RESET.</p>
    <p><b>0 steps</b> — Settings → Health → Data Access &amp; Devices → Shortcuts → turn on Steps.</p>
    <p><b>No blue bubble</b> — tap inside the Text box; the bubbles appear in the bar above the keyboard. On some iPhones it’s called <b>Sum</b>.</p>
    <p><b>No Paste bubble</b> — use the box below: press and hold → Paste → Import.</p></div></details>
  <textarea class="input" id="hs-text" style="margin-top:12px" rows="2" placeholder="Or paste here: steps=6540; exercise=25; water=1.5; weight=64.2"></textarea>
  <button class="btn soft" style="margin-top:8px" data-a="hsApply">Import</button>`;
}
Object.assign(A, { hsTick(el) { const d = new Set(S.profile.hsDone || []); d.has(el.dataset.id) ? d.delete(el.dataset.id) : d.add(el.dataset.id); S.profile.hsDone = [...d]; buzz(); commit(); } });
Object.assign(A, {
  async hsPaste() {
    try { const t = await navigator.clipboard.readText(); if (!t || !t.trim()) throw new Error('empty'); applyHealth(parseHealth(t)); }
    catch (e) {
      openSheet('Paste your Health data', `<p class="small muted" style="margin-top:-4px">1. Run <b>RESET Sync</b> in Shortcuts.<br>2. Come back, <b>press and hold</b> in the box below and tap <b>Paste</b>.<br>3. Tap <b>Import</b>.</p><textarea class="input" id="hs-text2" rows="3" placeholder="Steps=6540"></textarea><button class="btn" style="margin-top:10px" data-a="save">Import</button><button class="link" style="margin-top:12px" data-a="guide">How do I set up the shortcut?</button>`, {
        save() { const t = val('#hs-text2'); if (!t.trim()) return shake('#hs-text2'); closeSheet(); applyHealth(parseHealth(t)); },
        guide() { closeSheet(); go('profile/health'); },
      });
    }
  },
  hsApply() { const t = val('#hs-text'); if (!t.trim()) return shake('#hs-text'); applyHealth(parseHealth(t)); },
});

/* ---------- autosave fields ---------- */
const SAVERS = {
  intention(el) { S.intention[TODAY()] = el.value; },
  grat(el, [i]) { const t = TODAY(), g = S.gratitude[t] = S.gratitude[t] || ['', '', '']; g[+i] = el.value; },
  mplan(el, [d, slot]) { const m = S.mealPlan[d] = S.mealPlan[d] || {}; m[slot] = el.value; },
  meal(el, [slot]) { const k = ui.foodDay || TODAY(), m = S.meals[k] = S.meals[k] || {}; m[slot] = el.value; },
  moodnote(el) { const t = TODAY(); S.mood[t] = { ...(S.mood[t] || {}), note: el.value }; },
  journal(el) {
    const text = el.value;
    let j = S.journal.find(x => x.id === ui.writeId);
    if (!j) { if (!text.trim()) return; j = { id: uid(), date: TODAY(), prompt: ui.writePrompt || '', text: '' }; S.journal.push(j); ui.writeId = j.id; history.replaceState(null, '', '#/growth/write/' + j.id); lastPath = 'growth/write/' + j.id; }
    j.text = text;
    if (!text.trim()) { S.journal = S.journal.filter(x => x !== j); ui.writeId = null; }
  },
};

/* ---------- global listeners ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  const a = el.dataset.a;
  const fn = (fullActs && fullEl?.contains(el) && fullActs[a]) || (sheetActs && el.closest('#layer') && sheetActs[a]) || A[a];
  if (fn) { e.preventDefault(); fn(el, e); }
});
document.addEventListener('input', e => {
  if (e.target.dataset?.rv) { const l = document.getElementById(e.target.dataset.rv); if (l) l.textContent = e.target.value + '%'; }
  const s = e.target.dataset?.save; if (!s) return;
  const [k, ...args] = s.split(':'); SAVERS[k]?.(e.target, args); saveSoon();
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
  const sh = e.target.closest('.sheet');
  if (sh) { e.preventDefault(); $('[data-a="save"]', sh)?.click(); return; }
  if (e.target.id === 'r-step') { e.preventDefault(); A.addStep(); }
  if (e.target.id === 'shop-in') { e.preventDefault(); A.shopAdd(); }
  if (e.target.id === 'idea-in') { e.preventDefault(); A.ideaAdd(); }
  if (e.target.id === 'g-step') { e.preventDefault(); $('[data-a="addGoalStep"]')?.click(); }
  if (e.target.dataset.save) e.target.blur();
});
document.addEventListener('change', e => {
  const ch = e.target.dataset?.change; if (ch && CHANGERS[ch]) { CHANGERS[ch](e.target); return; }
  if (e.target.id === 'habitImg') {
    const file = e.target.files?.[0]; if (!file) return;
    const setI = url => { form.img = url; const pv = $('#habitImgPrev'); if (pv) pv.innerHTML = `<img class="habit-prev" src="${url}" alt=""> <button class="link" data-a="habitImgClear">Remove</button>`; };
    if (file.type === 'image/gif') { if (file.size > 600000) { toast('That GIF is too big — try one under 600 KB'); e.target.value = ''; return; } const fr = new FileReader(); fr.onload = () => setI(fr.result); fr.readAsDataURL(file); e.target.value = ''; return; }
    resizeImage(file, 128, url => { form.img = url; const pv = $('#habitImgPrev'); if (pv) pv.innerHTML = `<img class="habit-prev" src="${url}" alt=""> <button class="link" data-a="habitImgClear">Remove</button>`; });
    e.target.value = ''; return;
  }
  if (e.target.id !== 'importFile') return;
  const f = e.target.files?.[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (!d || typeof d !== 'object' || !Array.isArray(d.habits) || !d.profile) throw new Error('bad');
      confirmSheet('Restore backup?', 'This will replace what’s currently in the app with the backup.', 'Restore', () => { localStorage.setItem(KEY, JSON.stringify(d)); S = load(); commit(); toast('Backup restored ✓'); });
    } catch (err) { toast('That file isn’t a RESET backup'); }
  };
  r.readAsText(f); e.target.value = '';
});


/* =========================================================
   v8 — PROGRAM, VIDEOS, COUNTER HABITS, SMART PROGRESS, KITCHEN
   ========================================================= */
const V8 = true;
/* ---------- 4-week program (repeats forever) ---------- */
const PROG = {"A": ["Squats", "Incline Push-Ups", "Upper Back Row (B)", "Bridges", "Shoulder Front Raise (B)", "Bicep Curls (B)", "Triceps Extension (B)", "Plank", "Rear Lunges", "Chest Press (B)", "Superman", "Clamshell (B)", "Upright Raises (B)", "Hammer Grip Curls (B)", "Tricep Pulls (B)", "Bird Dog"], "B": ["Squats (B)", "Push-Ups", "Seated Row (B)", "Glute Bridge (B)", "Squat & Press (B)", "Concentration Curl (B)", "Triceps Kickback (B)", "Crunches", "Lunges", "Chest Fly (B)", "Swimmer", "Hamstring Kickback", "Reverse Fly (B)", "Wide Curl (B)", "Skull Crusher (B)", "Side Plank"], "C": ["Side Lunges (B)", "Wide Arm Push-Ups", "Overhead Pulldown (B)", "Bridge Marching", "Y Raise", "Reverse Curl (B)", "Triceps Pushdown (B)", "Bicycle Crunches", "Wall Sit", "Chest Crossover (B)", "Air Row", "Backward Glute Raises (B)", "Standing Crawl Stroke", "Single Arm Curl (B)", "Narrow Push-Ups", "Shoulder Tap Plank"], "D": ["Resisted Lunge (B)", "Shoulder Tap Push-Ups", "Pull-Aparts (B)", "Bridge Kick", "T Raise", "Drag Curl (B)", "Close-Grip Press (B)", "Leg Lifts", "Bulgarian Squat", "Chest Fly (B)", "Archer (B)", "Back Plank & Kick", "Walking Plank", "21s Curl (B)", "Single Arm Overhead Extension (B)", "Russian Twist"], "E": ["Bulgarian Squat", "Decline Push-Ups", "Upper Back Row (B)", "Bridge Kicker", "Squat & Press (B)", "High Curl (B)", "Diamond Push-Ups", "Plank Jacks", "Side Lunge March", "Chest Press (B)", "Superman", "Glute Bridge (B)", "Reverse Fly (B)", "Hammer Grip Curls (B)", "Triceps Extension (B)", "Twisted Mountain Climber"], "F": ["Overhead Squat (B)", "Hindu Push-Ups", "Seated Row (B)", "Bridge Marching", "Shoulder Push-Ups", "Bicep Side Pull (B)", "Tricep Pikes", "Sit-Ups", "Rear Lunges", "Chest Fly (B)", "V Sit Rowing", "Backward Glute Raises (B)", "Upright Raises (B)", "21s Curl (B)", "Skull Crusher (B)", "Mountain Climbers"], "G": ["Squat & Reach", "Wide Arm Push-Ups", "Overhead Pulldown (B)", "Hamstring Kickback", "Y Raise", "Concentration Curl (B)", "Triceps Pushdown (B)", "Elevated Crunches", "Lunges", "Chest Crossover (B)", "Swimmer", "Clamshell (B)", "Walking Plank", "Drag Curl (B)", "Triceps Kickback (B)", "Side Plank"], "H": ["Toe Touch Squat", "Single Leg Push-Ups", "Archer (B)", "Bridges", "T Raise", "Wide Curl (B)", "Close-Grip Press (B)", "Heel Touches", "Wall Sit", "Shoulder Tap Push-Ups", "Pull-Aparts (B)", "Bridge Kick", "Shoulder Front Raise (B)", "Reverse Curl (B)", "Narrow Push-Ups", "Bird Dog"], "S1": ["Table Pose", "Threading the Needle", "Swan Pose", "Lazy Pigeon", "Hip Flexor Stretch", "Warrior II", "Triangle Pose", "Side Angle Extension", "Forward Fold", "Supine Hamstring Stretch", "Reclined Cobbler's Pose", "Fish Pose"], "S2": ["Neck Looking Around", "Side Neck Stretch", "Shoulder Opener", "Standing Chest Stretch", "Tricep Stretch", "Upper Back Stretch", "Chair Pose Twist", "Calf & Ham Stretch", "Hurdler Stretch", "Lying Glute Stretch", "Seated Forward Bend", "Wide Leg Bend"], "WU": ["Forward Arm Circles", "Backward Shoulder Circles", "Hip Circles", "Step Touch", "Standing Torso Twist", "Butt Kicks"]};
const PROG_NAME = { A: 'Full Body A', B: 'Full Body B', C: 'Full Body C', D: 'Full Body D', E: 'Full Body E', F: 'Full Body F', G: 'Full Body G', H: 'Full Body H', S1: 'Yoga Flow', S2: 'Full-Body Stretch', R: 'Rest day' };
const PROG_WORK = [30, 40, 40, 45], PROG_REST = [30, 20, 20, 15];
const mondayOf = k => addD(k, -((dow(k) + 6) % 7));
function progInfo(k = TODAY()) {
  if (!S.profile.progStart) S.profile.progStart = mondayOf(TODAY());
  const days = dayNum(k) - dayNum(S.profile.progStart);
  const wk = Math.floor(days / 7), w = ((wk % 4) + 4) % 4, round = Math.floor(Math.max(0, wk) / 4) + 1;
  const set = w < 2 ? ['A', 'B', 'C', 'D'] : ['E', 'F', 'G', 'H'];
  const code = { 1: set[0], 2: set[1], 3: w % 2 ? 'S2' : 'S1', 4: set[2], 5: set[3], 6: 'R', 0: 'R' }[dow(k)];
  const kind = code === 'R' ? 'rest' : code[0] === 'S' ? 'stretch' : 'full';
  return { week: w + 1, round, code, kind, name: PROG_NAME[code], work: PROG_WORK[w], rest: PROG_REST[w] };
}
const progRounds = () => +S.profile.progRounds || 1;
function progMins(p) {
  if (p.kind === 'rest') return 0;
  if (p.kind === 'stretch') return Math.round(PROG[p.code].length * 45 / 60);
  return Math.round((PROG.WU.length * 30 + PROG[p.code].length * progRounds() * (p.work + p.rest)) / 60);
}
const progDone = k => S.workoutLog.some(l => l.date === k && l.prog) || S.mobilityLog.some(l => l.date === k && l.prog);
const isBand = n => /\(B\)/.test(n);
const exLabel = n => n.replace(/\s*\(B\)/, '');

/* ---------- exercise videos: stored only on this device (IndexedDB) ---------- */
const VDB = { db: null, urls: {}, keys: null };
const vNorm = n => String(n).toLowerCase().replace(/^.*\//, '').replace(/\.(mp4|mov|m4v|webm|gif)$/i, '').replace(/^[a-z]\d{2,3}\s*[-_.]?\s*/, '').replace(/^resistance band\s+/, '').replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim();
const exKey = n => (isBand(n) ? 'bd:' : 'bw:') + vNorm(exLabel(n));
function vdb() {
  if (VDB.db) return Promise.resolve(VDB.db);
  return new Promise((res, rej) => { try { const r = indexedDB.open('reset-media', 1); r.onupgradeneeded = () => r.result.createObjectStore('vids'); r.onsuccess = () => { VDB.db = r.result; res(r.result); }; r.onerror = () => rej(r.error); } catch (e) { rej(e); } });
}
async function vKeys() {
  if (VDB.keys) return VDB.keys;
  try { const db = await vdb(); return await new Promise(res => { const q = db.transaction('vids').objectStore('vids').getAllKeys(); q.onsuccess = () => { VDB.keys = new Set(q.result); res(VDB.keys); }; q.onerror = () => res(new Set()); }); }
  catch (e) { return new Set(); }
}
async function vResolve(key) {
  const ks = await vKeys(); if (ks.has(key)) return key;
  const b0 = vNorm(key.slice(3)); for (const base of [key.slice(3), b0, (window.VALIAS || {})[b0]]) if (base) for (const pre of ['gy:', 'bw:', 'bd:']) if (ks.has(pre + base)) return pre + base; return null;
}
async function vGet(key) {
  const k = await vResolve(key); if (!k) return null;
  if (VDB.urls[k]) return VDB.urls[k];
  const db = await vdb();
  return new Promise(res => { const q = db.transaction('vids').objectStore('vids').get(k); q.onsuccess = () => { const v = q.result; if (!v) return res(null); const u = { url: URL.createObjectURL(v.blob), type: v.type }; VDB.urls[k] = u; res(u); }; q.onerror = () => res(null); });
}
async function vPut(items) {
  const db = await vdb();
  await new Promise((res, rej) => { const tx = db.transaction('vids', 'readwrite'), st = tx.objectStore('vids'); items.forEach(([k, blob, type]) => st.put({ blob, type }, k)); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
  VDB.keys = null;
}
async function vClear() { const db = await vdb(); await new Promise(res => { const tx = db.transaction('vids', 'readwrite'); tx.objectStore('vids').clear(); tx.oncomplete = res; tx.onerror = res; }); Object.values(VDB.urls).forEach(u => URL.revokeObjectURL(u.url)); VDB.urls = {}; VDB.keys = null; }
const mediaHTML = (u, cls, live) => u.type === 'image/gif' ? `<img class="${cls}" src="${u.url}" alt="">` : live ? `<video class="${cls}" src="${u.url}" autoplay muted loop playsinline></video>` : `<video class="${cls}" src="${u.url}#t=0.4" muted playsinline preload="metadata"></video>`;
async function hydrateVid(el) {
  if (el.dataset.done) return; el.dataset.done = '1';
  const u = await vGet(el.dataset.vk);
  if (!u) { el.classList.add('novid'); el.innerHTML = `<span>${el.dataset.ph || '🎬'}</span>`; return; }
  el.innerHTML = mediaHTML(u, 'vmedia', el.dataset.live === '1');
  const v = el.querySelector('video'); if (v && el.dataset.live === '1') v.play?.().catch(() => { });
}
new MutationObserver(() => { $$('[data-vk]:not([data-done])').forEach(hydrateVid); $$('[data-rkart]:not([data-done])').forEach(hydrateRecipeArt); }).observe(document.body, { childList: true, subtree: true });
const vbox = (n, cls = 'vthumb', live = 0) => `<div class="${cls}" data-vk="${esc(exKey(n))}" data-live="${live}" data-ph="${isBand(n) ? '➰' : '🧍'}"></div>`;
let zipState = 0;
function loadZip() {
  if (window.JSZip) return Promise.resolve();
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'jszip.min.js'; s.onload = res; s.onerror = () => rej(new Error('could not load jszip.min.js — is it uploaded to GitHub?')); document.head.appendChild(s); });
}
const VTYPES = { mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', gif: 'image/gif' };
const keyForPath = p => { const gym = /(^|\/)(gym[^\/]*|compound)\//i.test(p), band = /band/i.test(p), k = (gym ? 'gy:' : band ? 'bd:' : 'bw:') + vNorm(p), parts = p.split('/'); if (window.vcatAdd) vcatAdd(k, parts.length > 1 ? parts[parts.length - 2] : '', parts[parts.length - 1].replace(/\.[^.]+$/, '')); return k; };
async function importVideoFiles(files) {
  const prog = openSheet('Importing videos', `<div class="small muted" id="imp-msg">Preparing…</div><div style="margin-top:12px">${pbar(0)}</div><p class="small muted" style="margin-top:14px">Keep RESET open until it finishes. Videos are saved only on this device.</p>`, {});
  const msg = t => { const m = $('#imp-msg'); if (m) m.textContent = t; }, bar = p => { const b = $('.sheet .bar i'); if (b) b.style.width = Math.round(p * 100) + '%'; };
  let n = 0, batch = [];
  const flush = async () => { if (batch.length) { await vPut(batch); batch = []; } };
  try {
    for (const f of files) {
      const ext = (f.name.split('.').pop() || '').toLowerCase();
      if (ext === 'zip') {
        msg('Opening ' + f.name + '…'); await loadZip();
        const z = await JSZip.loadAsync(f);
        const ents = Object.values(z.files).filter(e => !e.dir && !/__MACOSX|\/\._|^\._/.test(e.name) && VTYPES[(e.name.split('.').pop() || '').toLowerCase()]);
        for (let i = 0; i < ents.length; i++) {
          const e = ents[i], ex = e.name.split('.').pop().toLowerCase();
          const blob = await e.async('blob');
          batch.push([keyForPath(e.name), new Blob([blob], { type: VTYPES[ex] }), VTYPES[ex]]); n++;
          if (batch.length >= 15) await flush();
          msg(`Saving ${i + 1} of ${ents.length}…`); bar((i + 1) / ents.length);
        }
      } else if (VTYPES[ext]) { batch.push([keyForPath((f.webkitRelativePath || '') + '/' + f.name), f, VTYPES[ext]]); n++; }
    }
    await flush();
    closeSheet(); S.profile.videosAt = new Date().toISOString(); commit();
    toast(n ? `${n} exercise videos ready 🎬` : 'No videos found in that file');
  } catch (e) { console.warn(e); closeSheet(); toast('Import failed — try a smaller zip'); }
}
document.addEventListener('change', e => { if (e.target.id === 'vidImport') { const fs = [...(e.target.files || [])]; if (fs.length) importVideoFiles(fs).finally(() => { try { e.target.value = ''; } catch (x) { } }); else toast('No file received — try again from Files / Downloads'); } });

/* ---------- program player ---------- */
function progSteps(p) {
  const st = [];
  if (p.kind === 'full') {
    PROG.WU.forEach(n => st.push({ n, secs: 30, phase: 'Warm-up' }));
    for (let r = 0; r < progRounds(); r++) PROG[p.code].forEach((n, i) => { st.push({ n, secs: p.work, phase: progRounds() > 1 ? `Round ${r + 1}` : 'Work' }); st.push({ rest: true, secs: p.rest, phase: 'Rest' }); });
    st.pop();
  } else PROG[p.code].forEach(n => st.push({ n, secs: 45, phase: 'Stretch' }));
  return st;
}
let wakeLock = null;
function runProgram(p) {
  const st = progSteps(p); let i = 0, left = st[0].secs, paused = false, iv = null; const t0 = Date.now();
  try { navigator.wakeLock?.request('screen').then(w => { wakeLock = w; }).catch(() => { }); } catch (e) { }
  const nextEx = j => { for (let x = j + 1; x < st.length; x++) if (!st[x].rest) return st[x].n; return null; };
  const d = openFull(`<div class="pl"><div class="pl-top"><span class="eyebrow">${esc(p.name)}</span><span class="small muted pl-count"></span></div><div class="pl-bar"><i></i></div>
    <div class="pl-media"></div><div class="pl-phase"></div><div class="pl-title"></div><div class="pl-timer"></div><div class="pl-next small muted"></div>
    <div class="pl-ctrl"><button class="iconbtn big" data-a="plPrev" aria-label="Previous">⏮</button><button class="pl-play" data-a="plPause" aria-label="Pause">❚❚</button><button class="iconbtn big" data-a="plNext" aria-label="Next">⏭</button></div></div>`, {
    plPause() { paused = !paused; $('.pl-play', d).textContent = paused ? '▶' : '❚❚'; },
    plNext() { go2(i + 1); }, plPrev() { go2(Math.max(0, i - 1)); },
    plFinish() { finish(); },
  }, () => { clearInterval(iv); try { wakeLock?.release(); } catch (e) { } wakeLock = null; });
  const media = $('.pl-media', d), ph = $('.pl-phase', d), tt = $('.pl-title', d), tm = $('.pl-timer', d), nx = $('.pl-next', d), bar = $('.pl-bar i', d), cnt = $('.pl-count', d);
  const exCount = st.filter(s => !s.rest).length;
  function paint() { tm.textContent = `${Math.floor(left / 60)}:${pad(left % 60)}`; }
  function go2(j) {
    if (j >= st.length) return done();
    i = j; left = st[i].secs; const s = st[i];
    const exNo = st.slice(0, i + 1).filter(x => !x.rest).length;
    cnt.textContent = `${exNo} / ${exCount}`; bar.style.width = (i / st.length * 100) + '%';
    ph.textContent = s.phase; ph.className = 'pl-phase ' + (s.rest ? 'rest' : '');
    const showN = s.rest ? nextEx(i) : s.n;
    tt.textContent = s.rest ? 'Breathe & get ready' : exLabel(s.n) + (isBand(s.n) ? ' · band' : '');
    media.innerHTML = showN ? vbox(showN, 'pl-vid' + (s.rest ? ' dim' : ''), 1) : '';
    const nn = nextEx(i); nx.textContent = s.rest ? `Next: ${exLabel(showN || '')}` : nn ? `Up next: ${exLabel(nn)}` : 'Last one — finish strong!';
    paint(); buzz();
  }
  function done() {
    clearInterval(iv); bar.style.width = '100%';
    media.innerHTML = `<div class="pl-done">🎉</div>`; ph.textContent = 'Complete'; tt.textContent = 'Well done 🌿'; tm.textContent = ''; nx.textContent = 'Take a moment to notice how you feel.';
    $('.pl-ctrl', d).innerHTML = `<button class="btn" data-a="plFinish">${I.check} Save &amp; finish</button>`;
  }
  let saved = false;
  function finish() {
    if (!saved) {
      saved = true; const mins = Math.max(5, Math.round((Date.now() - t0) / 60000)), k = TODAY();
      if (p.kind === 'stretch') S.mobilityLog.push({ id: uid(), date: k, rid: 'prog-' + p.code, name: p.name, mins, prog: p.code });
      else S.workoutLog.push({ id: uid(), date: k, wid: 'prog', name: p.name, mins, prog: p.code });
      S.moves.push({ id: uid(), date: k, type: p.kind === 'stretch' ? 'stretch' : 'strength', mins, label: p.name });
      save(); confetti();
    }
    closeFull(); render(); toast('Workout saved ✓');
  }
  iv = setInterval(() => { if (paused || i >= st.length) return; if (left > 0) { left--; paint(); if (left <= 3 && left > 0) buzz(); } if (!left) go2(i + 1); }, 1000);
  go2(0);
}
function progPreview(n) {
  openSheet(exLabel(n), `${vbox(n, 'pv-vid', 1)}<div class="row" style="gap:8px;margin:12px 0 4px"><span class="tag">${isBand(n) ? '➰ Resistance band' : '🧍 Bodyweight'}</span></div><p class="small muted">Move slowly and with control. Stop if anything hurts — an easier version is always fine.</p>`, {});
}

/* ---------- program screen (Workout ▸ Program) ---------- */
function progScreen() {
  const t = TODAY(), p = progInfo(t), mon = mondayOf(t);
  const week = Array.from({ length: 7 }, (_, i) => addD(mon, i)).map(k => ({ k, p: progInfo(k) }));
  const dn = progDone(t);
  let out = `<section class="card prog-hero"><div class="row"><span class="eyebrow">Week ${p.week} of 4 · Round ${p.round}</span><span class="spacer"></span><span class="small muted">↻ auto</span></div>
    <div class="h2" style="margin:8px 0 2px">${p.kind === 'rest' ? 'Rest day 🌿' : esc(p.name)}</div>
    <div class="small muted">${p.kind === 'rest' ? 'Recovery is part of training. Walk, stretch gently or simply rest.' : p.kind === 'stretch' ? `${PROG[p.code].length} stretches · ~${progMins(p)} min · 45 s each` : `Warm-up + 16 exercises · ~${progMins(p)} min · ${p.work}s work / ${p.rest}s rest`}</div>
    ${p.kind !== 'rest' ? `<button class="btn" style="margin-top:14px" data-a="progStart">${I.play} ${dn ? 'Do it again' : 'Start'}</button>${dn ? '<div class="small" style="margin-top:8px;color:var(--accent-strong);font-weight:600;text-align:center">✓ Done today</div>' : ''}` : ''}</section>
    <div class="weekstrip">${week.map(({ k, p: q }) => `<div class="wsd ${k === t ? 'today' : ''} ${progDone(k) ? 'ok' : ''}"><small>${DAY_LETTER[dow(k)]}</small><b>${q.code === 'R' ? '–' : q.code}</b>${progDone(k) ? '<i>✓</i>' : ''}</div>`).join('')}</div>`;
  if (p.kind !== 'rest') {
    const list = p.kind === 'full' ? PROG[p.code] : PROG[p.code];
    out += sectionT('Today’s exercises', `<span class="small muted">${list.length}</span>`) + `<div class="exgrid">${list.map((n, i) => `<button class="excard" data-a="progEx" data-n="${esc(n)}">${vbox(n)}<span class="exn"><b>${i + 1}</b> ${esc(exLabel(n))}${isBand(n) ? ' <em>band</em>' : ''}</span></button>`).join('')}</div>`;
  }
  const order = [[1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri']];
  out += sectionT('The 4-week plan') + listCard([1, 2, 3, 4].map(w => {
    const set = w < 3 ? ['A', 'B', 'C', 'D'] : ['E', 'F', 'G', 'H'];
    const codes = [set[0], set[1], w % 2 ? 'S1' : 'S2', set[2], set[3]];
    return `<div class="item"><div class="body"><div class="t">Week ${w}${p.week === w ? ' <span class="tag" style="margin-left:6px">now</span>' : ''}</div><div class="m">${codes.map((c, i) => `${order[i][1]} ${c[0] === 'S' ? (c === 'S1' ? 'Yoga' : 'Stretch') : c}`).join(' · ')} · Sat–Sun rest</div></div><span class="small muted">${PROG_WORK[w - 1]}s/${PROG_REST[w - 1]}s</span></div>`;
  }).join(''));
  out += sectionT('Settings') + `<section class="card"><div class="field" style="margin-bottom:12px"><span>Rounds per full-body session</span><div class="seg" style="margin:0">${[1, 2].map(r => `<button class="${progRounds() === r ? 'on' : ''}" data-a="progRounds" data-v="${r}">${r} round${r > 1 ? 's' : ''}</button>`).join('')}</div></div>
    <div class="h3" style="margin-bottom:4px">Exercise videos</div><p class="small muted js-vcount" style="margin:0 0 12px">Checking…</p>
    <label class="btn soft" style="cursor:pointer">🎬 Import videos (.zip)<input type="file" id="vidImport" multiple hidden></label>
    <button class="btn ghost" style="margin-top:8px" data-a="progVidClear">Remove videos from this device</button>
    <p class="small muted" style="margin:12px 0 0">Videos stay private on this phone — they’re never uploaded to GitHub. Each phone imports its own copy once.</p></section>`;
  vKeys().then(ks => { const e = $('.js-vcount'); if (e) e.textContent = ks.size ? `${ks.size} videos saved on this device.` : 'No videos yet — import your Exercises Videos zip.'; });
  return out;
}
Object.assign(A, {
  progStart() { const p = progInfo(); if (p.kind === 'rest') return toast('Rest day — enjoy it 🌿'); runProgram(p); },
  progEx(el) { progPreview(el.dataset.n); },
  progRounds(el) { S.profile.progRounds = +el.dataset.v; commit(); },
  progVidClear() { confirmSheet('Remove videos?', 'The exercise videos will be deleted from this device. You can import them again any time.', 'Remove', async () => { await vClear(); render(); toast('Videos removed'); }); },
});

/* ---------- habits: counters (build / quit) and automatic ---------- */
function hStep(h, k, d) {
  const c = S.habitCount = S.habitCount || {}, day = c[k] = c[k] || {};
  const before = isDone(h, k);
  day[h.id] = Math.max(0, (day[h.id] || 0) + d);
  buzz(); commit();
  const n = day[h.id], tg = +h.target || 1;
  if (h.type === 'build') { if (!before && isDone(h, k)) { confetti(); toast(`${esc(h.title)}: goal reached 🎉`); } else if (d > 0) toast(`${n} / ${tg}${h.unit ? ' ' + h.unit : ''}`); }
  if (h.type === 'quit' && d > 0) toast(n > tg ? `Over today’s limit (${n}/${tg}) — tomorrow is a new day` : `${tg - n} left today`);
}
const hCount = (h, k) => (S.habitCount?.[k]?.[h.id]) || 0;
function hCountLabel(h, k) {
  const n = hCount(h, k), tg = +h.target || 1, u = h.unit ? ' ' + esc(h.unit) : '';
  if (h.type === 'build') return `${n}/${tg}${u}`;
  if (h.type === 'quit') return n > tg ? `${n - tg} over` : `${tg - n} left`;
  if (h.auto === 'steps') return `${(S.steps[k] || 0).toLocaleString('en-GB')}/${(+h.target || 8000).toLocaleString('en-GB')}`;
  if (h.auto === 'water') return isLiters() ? fmtL(wml(k)) : `${glassesOf(wml(k))} glasses`;
  if (h.auto === 'workout') return progDone(k) || S.workoutLog.some(l => l.date === k) ? 'done' : 'auto';
  return '';
}
function habitDaySheet(h, k) {
  openSheet(esc(h.title), `<div class="counter"><button class="cbtn" data-a="hcMinus">−</button><div class="cval"><b id="hc-v">${hCount(h, k)}</b><small>${h.type === 'quit' ? 'limit ' : 'goal '}${+h.target || 1}${h.unit ? ' ' + esc(h.unit) : ''}</small></div><button class="cbtn" data-a="hcPlus">+</button></div><p class="small muted" style="text-align:center">${fmt(k, { weekday: 'long', day: 'numeric', month: 'short' })}</p>`, {
    hcMinus() { hStep(h, k, -1); const v = $('#hc-v'); if (v) v.textContent = hCount(h, k); },
    hcPlus() { hStep(h, k, +1); const v = $('#hc-v'); if (v) v.textContent = hCount(h, k); },
  });
}
Object.assign(A, {
  habitMinus(el) { const h = S.habits.find(x => x.id === el.dataset.id); if (h) hStep(h, el.dataset.d || TODAY(), -1); },
  hType(el) { form.htype = el.dataset.v; $$('[data-a="hType"]').forEach(b => b.classList.toggle('on', b === el)); $$('.htype-opt').forEach(b => { b.hidden = !b.dataset.for.split(' ').includes(form.htype); }); },
  hAuto(el) { form.hauto = el.dataset.v; $$('[data-a="hAuto"]').forEach(b => b.classList.toggle('on', b === el)); },
});

/* ---------- smart daily progress ---------- */
const SCORE_PARTS = [['habits', 'Habits'], ['tasks', 'Tasks due today'], ['water', 'Water goal'], ['program', 'Workout plan'], ['steps', 'Steps goal'], ['move', 'Movement minutes'], ['sleep', 'Sleep logged'], ['fasting', 'Fasting'], ['routine', 'Routines'], ['journal', 'Journal entry'], ['mood', 'Mood check-in']];
const DEFAULT_SCORE = ['habits', 'tasks', 'water', 'program'];
const scoreOn = () => S.profile.score || DEFAULT_SCORE;
function scoreItems(k) {
  const on = scoreOn(), out = [];
  const add = (id, d, t, v) => { if (t > 0) out.push({ id, l: SCORE_PARTS.find(x => x[0] === id)[1], d: clamp(d, 0, t), t, v }); };
  if (on.includes('habits')) { const hs = habitsFor(k), hd = hs.filter(h => isDone(h, k)).length; add('habits', hd, hs.length, `${hd}/${hs.length}`); }
  if (on.includes('tasks')) { const ts = tasksOn(k), td = ts.filter(x => x.done).length; add('tasks', td, ts.length, `${td}/${ts.length}`); }
  if (on.includes('water')) { const p = wml(k) / waterGoalMl(); add('water', Math.min(1, p), 1, Math.round(Math.min(1, p) * 100) + '%'); }
  if (on.includes('program')) { const p = planToday(k); if (p && !p.rest) add('program', sessionDone(k) ? 1 : 0, 1, sessionDone(k) ? '✓' : p.session.title); }
  if (on.includes('steps')) { const g = +S.profile.stepGoal || 8000, v = S.steps[k] || 0; add('steps', Math.min(1, v / g), 1, v.toLocaleString('en-GB')); }
  if (on.includes('move')) { const p = moveMins(k) / (+S.profile.moveGoal || 30); add('move', Math.min(1, p), 1, `${moveMins(k)} min`); }
  if (on.includes('sleep')) add('sleep', S.sleep[k] ? 1 : 0, 1, S.sleep[k] ? hours(S.sleep[k].hours) : '—');
  if (on.includes('fasting')) { const f = activeFast(), fin = S.fasts.find(x => x.end && dk(new Date(x.end)) === k); const p = fin ? Math.min(1, fastHours(fin) / fin.goalH) : f && k === TODAY() ? Math.min(1, fastHours(f) / f.goalH) : 0; add('fasting', p, 1, Math.round(p * 100) + '%'); }
  if (on.includes('routine')) { const all = ['morning', 'day', 'evening'].flatMap(r => S.routines[r].map(s => [r, s.id])), dn = all.filter(([r, id]) => routineDone(r, k).includes(id)).length; add('routine', dn, all.length, `${dn}/${all.length}`); }
  if (on.includes('journal')) add('journal', S.journal.some(j => j.date === k) ? 1 : 0, 1, S.journal.some(j => j.date === k) ? '✓' : '—');
  if (on.includes('mood')) add('mood', S.mood[k]?.mood ? 1 : 0, 1, S.mood[k]?.mood ? MOODS[S.mood[k].mood - 1].e : '—');
  return out;
}
function dayScore(k) { const it = scoreItems(k), t = sum(it.map(x => x.t)); return t ? sum(it.map(x => x.d)) / t : 0; }
function scoreSheet() {
  const t = TODAY(), it = scoreItems(t), on = scoreOn();
  openSheet('Today’s progress', `${it.length ? listCard(it.map(x => `<div class="item"><span class="sdot ${x.d >= x.t ? 'ok' : ''}">${x.d >= x.t ? '✓' : ''}</span><div class="body"><div class="t">${x.l}</div></div><b>${x.v}</b></div>`).join('')) : ''}
    <div class="eyebrow" style="margin:16px 2px 8px">What counts toward 100%</div>
    ${listCard(SCORE_PARTS.map(([id, l]) => `<div class="item"><div class="body"><div class="t">${l}</div></div><button class="switch ${on.includes(id) ? 'on' : ''}" data-a="scoreTog" data-id="${id}" role="switch" aria-checked="${on.includes(id)}" aria-label="${l}"></button></div>`).join(''))}`, {
    scoreTog(el) { const s = new Set(scoreOn()); s.has(el.dataset.id) ? s.delete(el.dataset.id) : s.add(el.dataset.id); S.profile.score = [...s]; el.classList.toggle('on'); save(); render(); },
  });
}
Object.assign(A, { scoreSheet() { scoreSheet(); } });

/* ---------- Home: more cards ---------- */
Object.assign(HOME_CARDS, { sync: 'Apple Health sync reminder', program: 'Today’s workout', todos: 'To-dos (no date)', steps: 'Steps', sleep: 'Last night’s sleep', move: 'Movement', recipe: 'Recipe idea', gratitude: 'Gratitude', medals: 'Medals', reading: 'Currently reading' });
DEFAULT_HOME.splice(0, 0, ['sync', 1]);
DEFAULT_HOME.splice(3, 0, ['program', 1]);
DEFAULT_HOME.push(['todos', 0], ['steps', 0], ['sleep', 0], ['move', 0], ['recipe', 1], ['gratitude', 0], ['medals', 0], ['reading', 0]);
Object.assign(HOME_RENDER, {
  today: () => {
    const t = TODAY(), it = scoreItems(t), pct = dayScore(t);
    return `<section class="card hero"><button class="ringbtn" data-a="scoreSheet" aria-label="Progress details">${ring(pct, 116, 11, 'var(--accent)', `<div><b>${Math.round(pct * 100)}%</b><small>today</small></div>`)}</button>
    <div class="hero-stats">${it.slice(0, 4).map((x, i) => `<div class="hstat"><span class="dot" style="background:${['var(--accent)', 'var(--mood)', 'var(--water)', 'var(--move)'][i]}"></span>${x.l.replace(' due today', '').replace(' goal', '')}<b>${x.v}</b></div>`).join('') || '<div class="small muted">Tap the ring to choose what counts.</div>'}</div></section>`;
  },
  habits: () => {
    const t = TODAY(), hs = habitsFor(t);
    return `<section class="card"><div class="card-head"><span class="eyebrow">Today’s habits</span><button class="link" data-a="plan" data-seg="habits">Manage</button></div>
    ${hs.length ? `<div class="habit-grid">${hs.map(h => { const on = isDone(h, t), s = streak(h), cnt = h.type === 'build' || h.type === 'quit', lbl = hCountLabel(h, t);
      return `<div class="hchip-w"><button class="hchip ${on ? 'on' : ''} ${h.type === 'quit' && hCount(h, t) > (+h.target || 0) ? 'over' : ''}" style="--hc:${h.color}" data-a="habit" data-id="${h.id}" data-d="${t}"><span class="emo">${hIco(h)}</span><span><span class="t">${esc(h.title)}</span><span class="s">${lbl ? `<b>${lbl}</b>` : s ? `🔥 ${s}` : h.type === 'quit' ? '' : 'Tap when done'}</span></span></button>${cnt && hCount(h, t) > 0 ? `<button class="hminus" data-a="habitMinus" data-id="${h.id}" data-d="${t}" aria-label="Undo one">−</button>` : ''}</div>`; }).join('')}</div>`
      : emptyState('🌱', `No habits for today.<br><button class="link" data-a="newHabit">Create your first habit</button>`)}</section>`;
  },
  sync: () => {
    const hs = S.healthSync, today = hs && dk(new Date(hs.last)) === TODAY();
    if (!hs) return `<button class="syncbar" data-a="hsPaste">${I.heartPulse}<span><b>Sync Apple Health</b><small>Run RESET Sync, then tap here · tap “Paste” if asked</small></span><span class="syncic">↻</span></button>`;
    return `<button class="syncbar ${today ? 'soft' : ''}" data-a="hsPaste">${I.heartPulse}<span><b>${today ? 'Apple Health synced' : 'Sync Apple Health'}</b><small>${today ? 'Last: ' + new Date(hs.last).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + ' · tap to refresh' : 'Tap to bring in today’s data'}</small></span><span class="syncic">↻</span></button>`;
  },
  program: () => {
    const t = TODAY(), p = progInfo(t), dn = progDone(t);
    if (p.kind === 'rest') { const nxt = [1, 2].map(i => progInfo(addD(t, i))).find(q => q.kind !== 'rest') || progInfo(addD(t, 3)); return `<section class="card prog-home rest"><div class="row"><span class="pic">🌿</span><div class="body" style="flex:1"><div class="eyebrow">Week ${p.week} of 4</div><div class="h3">Rest day</div><div class="small muted">Recover, walk, enjoy. Next: ${esc(nxt.name)}</div></div></div></section>`; }
    const list = PROG[p.code];
    return `<section class="card prog-home"><div class="row" style="align-items:flex-start"><div class="body" style="flex:1"><div class="eyebrow">Today’s workout · Week ${p.week}/4</div><div class="h2" style="margin:4px 0 2px">${esc(p.name)}</div><div class="small muted">${list.length} ${p.kind === 'stretch' ? 'stretches' : 'exercises'} · ~${progMins(p)} min</div></div>${dn ? '<span class="tag">✓ Done</span>' : ''}</div>
    <div class="thumbrow">${list.slice(0, 4).map(n => vbox(n, 'vthumb sm')).join('')}<button class="more" data-a="go" data-to="health/workout">+${list.length - 4}</button></div>
    <button class="btn ${dn ? 'soft' : ''}" style="margin-top:12px" data-a="progStart">${I.play} ${dn ? 'Do it again' : 'Start workout'}</button></section>`;
  },
  todos: () => { const L = S.tasks.filter(x => !x.done && !x.date); return `<section class="card"><div class="card-head"><span class="eyebrow">To-dos · anytime</span><button class="link" data-a="newTodo">+ Add</button></div>${L.length ? `<ul class="list">${L.slice(0, 6).map(taskItem).join('')}</ul>` : emptyState('📝', 'No to-dos. Add things without a date here.')}</section>`; },
  steps: () => { const s = S.steps[TODAY()] || 0; return `<section class="card"><button class="feature" data-a="stepsSheet"><span class="ic" style="background:var(--accent-soft);font-size:22px">👟</span><span class="body"><span class="h3">${s.toLocaleString('en-GB')} steps</span><span class="small muted">${s ? 'Today' : 'Tap to add today’s steps'}</span></span></button></section>`; },
  sleep: () => { const s = S.sleep[TODAY()]; return `<section class="card"><button class="feature" data-a="logSleep" data-d="${TODAY()}"><span class="ic" style="background:var(--accent-soft);font-size:22px">🌙</span><span class="body"><span class="h3">${s ? hours(s.hours) + ' of sleep' : 'How did you sleep?'}</span><span class="small muted">${s ? SLEEPQ[(s.q || 3) - 1] + ' last night' : 'Tap to log last night'}</span></span></button></section>`; },
  move: () => { const m = moveMins(TODAY()), g = +S.profile.moveGoal || 30; return `<section class="card"><div class="card-head"><span class="eyebrow">Movement</span><button class="link" data-a="logMove">+ Log</button></div><div class="row"><span class="bigstat" style="font-size:30px">${m}<small> / ${g} min</small></span></div>${pbar(m / g, 'var(--move)')}</section>`; },
  recipe: () => `<section class="card"><div class="card-head"><span class="eyebrow">Recipe idea</span><button class="link" data-a="go" data-to="health/meals">All recipes</button></div><div class="js-rk-idea">${rkIdeaHTML()}</div></section>`,
  gratitude: () => { const g = S.gratitude[TODAY()] || ['', '', '']; return `<section class="card tint-accent"><div class="eyebrow" style="margin-bottom:8px">Three good things</div>${[0, 1, 2].map(i => `<input class="inline-input" style="width:100%;margin-bottom:6px" placeholder="${i + 1}. I’m grateful for…" value="${esc(g[i] || '')}" data-save="grat" data-args="${i}">`).join('')}</section>`; },
  medals: () => { const cats = medalCats(), got = cats.reduce((n, c) => n + MEDAL_TIERS.filter(t => c[3] >= t[0]).length, 0), near = cats.map(c => [c, MEDAL_TIERS.find(t => c[3] < t[0])]).filter(x => x[1]).sort((a, b) => (a[1][0] - a[0][3]) - (b[1][0] - b[0][3]))[0]; return `<section class="card"><button class="feature" data-a="go" data-to="progress"><span class="ic" style="background:var(--sand-soft);font-size:24px">🏅</span><span class="body"><span class="h3">${got} medals earned</span><span class="small muted">${near ? `${near[0][1]} ${near[0][2]}: ${near[1][0] - near[0][3]} days to ${near[1][2]}` : 'All medals earned!'}</span></span></button></section>`; },
  reading: () => { const b = S.reading.find(x => x.status === 'doing'); return `<section class="card"><button class="feature" data-a="go" data-to="growth/reading"><span class="ic" style="background:var(--sand-soft);font-size:22px">📖</span><span class="body"><span class="h3">${b ? esc(b.title) : 'Nothing on the go'}</span><span class="small muted">${b ? 'Currently reading' : 'Pick a book to start'}</span></span></button></section>`; },
});
function stepsSheet() {
  openSheet('Steps today', `<label class="field"><span>Steps</span><input class="input" id="st-v" type="number" inputmode="numeric" value="${S.steps[TODAY()] || ''}" placeholder="e.g. 7500"></label><button class="btn" data-a="save">Save</button>`, {
    save() { const v = Math.max(0, Math.round(+val('#st-v') || 0)); S.steps[TODAY()] = v; closeSheet(); commit(); toast('Steps saved'); },
  });
}
Object.assign(A, {
  stepsSheet() { stepsSheet(); },
  newTodo() { taskSheet(null, ''); },
  tNoDate() { const i = $('#f-date'); if (i) i.value = ''; $$('[data-a="tNoDate"],[data-a="tToday"],[data-a="tTomorrow"]').forEach(b => b.classList.toggle('on', b.dataset.a === 'tNoDate')); },
  tToday() { const i = $('#f-date'); if (i) i.value = TODAY(); $$('[data-a="tNoDate"],[data-a="tToday"],[data-a="tTomorrow"]').forEach(b => b.classList.toggle('on', b.dataset.a === 'tToday')); },
  tTomorrow() { const i = $('#f-date'); if (i) i.value = addD(TODAY(), 1); $$('[data-a="tNoDate"],[data-a="tToday"],[data-a="tTomorrow"]').forEach(b => b.classList.toggle('on', b.dataset.a === 'tTomorrow')); },
});

/* ---------- fasting: confirm the real end time ---------- */
function fastEndSheet(f, existing) {
  const start = new Date(f.start), now = new Date();
  openSheet(existing ? 'Edit fast' : 'End your fast', `<p class="small muted" style="margin-top:-4px">${existing ? 'Correct the times if needed.' : 'Did you break your fast just now, or earlier? Set the real time so your fast stays accurate.'}</p>
    ${existing ? `<label class="field"><span>Started</span><input class="input" type="datetime-local" id="fe-start" value="${toLocalInput(f.start)}" max="${toLocalInput(now)}"></label>` : `<div class="kv"><span class="k">Started</span><b>${fmtWhen(start)}</b></div>`}
    <label class="field" style="margin-top:10px"><span>Ended at</span><input class="input" type="datetime-local" id="fe-end" value="${toLocalInput(f.end || now)}" min="${toLocalInput(start)}" max="${toLocalInput(now)}"></label>
    <div class="row" style="gap:8px;margin:-4px 0 14px">${existing ? '' : [15, 30, 60].map(m => `<button class="chip" data-a="feAgo" data-v="${m}">${m} min ago</button>`).join('')}</div>
    <button class="btn" data-a="save">${existing ? 'Save changes' : 'End fast'}</button>${existing ? `<button class="btn danger" style="margin-top:6px" data-a="del">Delete fast</button>` : ''}`, {
    feAgo(el) { const i = $('#fe-end'); if (i) i.value = toLocalInput(Date.now() - +el.dataset.v * 6e4); },
    save() {
      const ev = new Date(val('#fe-end')), sv = existing ? new Date(val('#fe-start')) : start;
      if (isNaN(ev) || isNaN(sv) || ev <= sv || ev > new Date(Date.now() + 6e4)) return shake('#fe-end');
      f.start = sv.toISOString(); f.end = ev.toISOString(); closeSheet(); commit();
      if (!existing) { if (fastHours(f) >= f.goalH) { confetti(); toast(`Fast complete: ${hoursFmt(fastHours(f))} 🎉`); } else toast(`Fast saved: ${hoursFmt(fastHours(f))}`); } else toast('Fast updated');
    },
    del() { S.fasts = S.fasts.filter(x => x !== f); closeSheet(); commit(); },
  });
}
Object.assign(A, {
  fastEnd() { const f = activeFast(); if (f) fastEndSheet(f, false); },
  fastEditPast(el) { const f = S.fasts.find(x => x.id === el.dataset.id); if (f) fastEndSheet(f, true); },
});

/* ---------- RESET Kitchen (200 original recipes, lazy-loaded) ---------- */
let rkState = 0;
function needRK() {
  if (window.RK_DATA) return true;
  if (rkState) return false; rkState = 1;
  const s = document.createElement('script'); s.src = 'recipes.js';
  s.onload = () => { rkState = 2; if (!sheetActs && !fullEl) render(); $$('.js-rk-idea').forEach(e => { e.innerHTML = rkIdeaHTML(); }); };
  s.onerror = () => { rkState = 0; };
  document.head.appendChild(s); return false;
}
function hydrateRecipeArt(el) { if (!window.RK_ART) return; el.dataset.done = '1'; const r = RK_DATA[+el.dataset.rkart]; if (r) el.innerHTML = RK_ART(r, el.dataset.wide === '1'); }
const rkFav = () => S.rkFav || (S.rkFav = []);
const rkMeal = r => r.cat === 'Smoothies' ? 'breakfast' : r.cat.toLowerCase();
function rkIdeaHTML() {
  if (!needRK()) return '<div class="small muted">Loading recipes…</div>';
  const h = new Date().getHours(), cat = h < 11 ? 'Breakfast' : h < 16 ? 'Lunch' : 'Dinner';
  const L = RK_DATA.map((r, i) => [r, i]).filter(([r]) => r.cat === cat), [r, i] = L[dayNum(TODAY()) % L.length];
  return `<button class="rk-idea" data-a="rkOpen" data-i="${i}"><span class="rk-art" data-rkart="${i}"></span><span class="body"><span class="small muted">${cat} idea</span><span class="h3">${esc(r.title)}</span><span class="small muted">${r.kcal} kcal · ${r.protein} g protein · ${r.mins} min</span></span></button>`;
}
const RK_TAGS = { veg: 'Vegetarian', vegan: 'Vegan', fish: 'Fish', meat: 'Meat', highprotein: 'High protein', lowcarb: 'Low carb', quick: 'Quick', mealprep: 'Meal prep' };
function rkList() {
  const c = ui.rkCat || 'All', q = (ui.rkQ || '').toLowerCase(), tg = ui.rkTag || '';
  return RK_DATA.map((r, i) => [r, i]).filter(([r, i]) => (c === 'All' || (c === 'Saved' ? rkFav().includes(r.title) : r.cat === c)) && (!tg || r.tags.includes(tg)) && (!q || r.title.toLowerCase().includes(q) || r.ing.join(' ').toLowerCase().includes(q)));
}
const rkGrid = () => { const L = rkList(); return L.length ? L.map(([r, i]) => `<button class="rk-card" data-a="rkOpen" data-i="${i}"><span class="rk-art" data-rkart="${i}"></span>${rkFav().includes(r.title) ? '<i class="rk-heart">♥</i>' : ''}<span class="rk-t">${esc(r.title)}</span><span class="rk-m">${r.kcal} kcal · ${r.protein} g P · ${r.mins}′</span></button>`).join('') : `<div class="small muted" style="grid-column:1/-1;text-align:center;padding:30px">No recipes match.</div>`; };
function kitchenScreen() {
  if (!needRK()) return `<section class="card">${emptyState('🍲', 'Loading RESET Kitchen…')}</section>`;
  const c = ui.rkCat || 'All', cats = ['All', 'Breakfast', 'Smoothies', 'Lunch', 'Dinner', 'Saved', 'Mine'];
  if (c === 'Mine') return `<div class="chips rk-cats">${cats.map(x => `<button class="chip ${c === x ? 'on' : ''}" data-a="rkCat" data-v="${x}">${x === 'Saved' ? '♥ Saved' : x === 'Mine' ? '✍️ My recipes' : x}</button>`).join('')}</div>`
    + (S.recipes.length ? listCard(S.recipes.map(r => `<button class="nrow" data-a="recipe" data-id="${r.id}"><span class="ni">🍲</span><span class="body"><span class="t">${esc(r.name)}</span><span class="m">${r.mins ? r.mins + ' min' : 'Your recipe'}</span></span><span class="chev">${I.right}</span></button>`).join('')) : `<section class="card">${emptyState('✍️', 'Save your own favourite recipes here.')}</section>`) + pill('rkNewMine', 'New recipe');
  return `<div class="chips rk-cats">${cats.map(x => `<button class="chip ${c === x ? 'on' : ''}" data-a="rkCat" data-v="${x}">${x === 'Saved' ? '♥ Saved' : x === 'Mine' ? '✍️ My recipes' : x}</button>`).join('')}</div>
  <input class="input" id="rk-q" placeholder="Search recipes or ingredients…" value="${esc(ui.rkQ || '')}" autocomplete="off" style="margin-bottom:10px">
  <div class="chips" style="margin-bottom:12px">${Object.entries(RK_TAGS).map(([k, l]) => `<button class="chip sm ${ui.rkTag === k ? 'on' : ''}" data-a="rkTag" data-v="${k}">${l}</button>`).join('')}</div>
  <div class="row" style="margin:0 2px 10px"><span class="small muted js-rk-count">${rkList().length} recipes</span><span class="spacer"></span><button class="link" data-a="rkRandom">✨ Surprise me</button></div>
  <div class="rk-grid" id="rk-grid">${rkGrid()}</div>`;
}
document.addEventListener('input', e => { if (e.target.id === 'rk-q') { ui.rkQ = e.target.value; const g = $('#rk-grid'); if (g) g.innerHTML = rkGrid(); const c = $('.js-rk-count'); if (c) c.textContent = rkList().length + ' recipes'; } });
function rkOpen(i) {
  const r = RK_DATA[i], fav = () => rkFav().includes(r.title);
  const d = openFull(`<div class="rk-full"><div class="rk-hero" data-rkart="${i}" data-wide="1"></div><div class="rk-body"><div class="eyebrow">${r.cat}</div><h1 class="title sm" style="margin:4px 0 12px">${esc(r.title)}</h1>
    <div class="rk-stats"><div><b>${r.kcal}</b><small>kcal</small></div><div><b>${r.protein} g</b><small>protein</small></div><div><b>${r.mins}</b><small>minutes</small></div></div>
    <div class="row" style="gap:6px;flex-wrap:wrap;margin:12px 0 4px">${r.tags.map(t => `<span class="tag">${RK_TAGS[t]}</span>`).join('')}</div>
    <div class="h3" style="margin:16px 0 6px">Ingredients</div><ul class="rk-ing">${r.ing.map(x => `<li><button data-a="rkTick"><i></i>${esc(x)}</button></li>`).join('')}</ul>
    <div class="h3" style="margin:16px 0 6px">Method</div><ol class="rk-steps">${r.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <div class="rk-actions"><button class="btn" data-a="rkShop">${I.cart} Add to shopping list</button><button class="btn soft" data-a="rkLog">🍽️ Log as today’s ${rkMeal(r)}</button><button class="btn ghost" data-a="rkPlan">📅 Plan for today’s ${r.cat === 'Dinner' ? 'dinner' : r.cat === 'Smoothies' ? 'snack' : 'lunch'}</button><button class="btn ghost js-rkfav" data-a="rkFav">${fav() ? '♥ Saved' : '♡ Save recipe'}</button></div>
    <p class="small muted" style="margin-top:10px">Serves 1 unless noted · values are approximate per serving.</p></div></div>`, {
    rkTick(el) { el.classList.toggle('ck'); },
    rkShop() { r.ing.forEach(t => { if (!S.shopping.some(s => !s.done && s.text.toLowerCase() === t.toLowerCase())) S.shopping.push({ id: uid(), text: t, done: false }); }); save(); toast('Added to shopping list 🛒'); },
    rkLog() { const k = TODAY(), m = rkMeal(r), day = S.food[k] = S.food[k] || {}; (day[m] = day[m] || []).push({ id: uid(), name: r.title, kcal: r.kcal, p: r.protein, c: 0, f: 0 }); save(); toast(`Logged to ${m} ✓`); },
    rkPlan() { const k = TODAY(), m = S.mealPlan[k] = S.mealPlan[k] || {}; m[r.cat === 'Dinner' ? 'dinner' : r.cat === 'Smoothies' ? 'snack' : 'lunch'] = r.title; save(); toast('Added to today’s meal plan 📅'); },
    rkFav() { const f = rkFav(), j = f.indexOf(r.title); j >= 0 ? f.splice(j, 1) : f.push(r.title); save(); const b = $('.js-rkfav', d); if (b) b.textContent = fav() ? '♥ Saved' : '♡ Save recipe'; },
  }, () => { if (route().tab === 'health') render(); });
}
Object.assign(A, {
  rkCat(el) { ui.rkCat = el.dataset.v; render(); },
  rkTag(el) { ui.rkTag = ui.rkTag === el.dataset.v ? '' : el.dataset.v; render(); },
  rkOpen(el) { if (needRK()) rkOpen(+el.dataset.i); },
  rkRandom() { const L = rkList(); if (L.length) rkOpen(L[Math.floor(Math.random() * L.length)][1]); },
  rkNewMine() { recipeSheet(); },
});

/* ---------- auto health sync on open (when the browser allows it) ---------- */
async function autoHealthSync() {
  try {
    if (!S.healthSync || !navigator.permissions || !navigator.clipboard?.readText) return;
    const st = await navigator.permissions.query({ name: 'clipboard-read' }).catch(() => null);
    if (!st || st.state !== 'granted') return;
    const t = await navigator.clipboard.readText(); if (!t || !/steps\s*[=:]/i.test(t)) return;
    const sig = t.trim().slice(0, 200); if (sig === S.healthSync.sig) return;
    applyHealth(parseHealth(t)); if (S.healthSync) { S.healthSync.sig = sig; save(); }
  } catch (e) { }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) autoHealthSync(); });
setTimeout(autoHealthSync, 1200);

/* ---------- v8 migration ---------- */
(function v8migrate() {
  if ((S.v || 7) < 8) {
    if (!S.profile.progStart) S.profile.progStart = mondayOf(TODAY());
    S.habitCount = S.habitCount || {};
    if (Array.isArray(S.profile.home)) {
      const l = S.profile.home;
      if (!l.some(x => x[0] === 'sync')) l.unshift(['sync', 1]);
      if (!l.some(x => x[0] === 'program')) { const i = l.findIndex(x => x[0] === 'today'); l.splice(i >= 0 ? i + 1 : 1, 0, ['program', 1]); }
      if (!l.some(x => x[0] === 'recipe')) l.push(['recipe', 1]);
    }
    S.v = 8; save();
  }
})();


/* =========================================================
   v9 — APPLE HEALTH CARD
   ========================================================= */
const exMinsAH = k => sum(S.moves.filter(m => m.date === k && String(m.id).startsWith('ah-')).map(m => +m.mins || 0));
const lastWeight = () => [...S.bodyLog].filter(x => x.weight).sort((a, b) => b.date.localeCompare(a.date));
function stepsWeekHTML() {
  if (!Object.keys(S.steps || {}).length) return '';
  const ks = daysBack(7), vals = ks.map(k => S.steps[k] || 0), g = +S.profile.stepGoal || 8000;
  return `<section class="card"><div class="card-head"><span class="eyebrow">Steps · last 7 days</span><span class="small muted">avg ${Math.round(avg(vals.filter(Boolean)) || 0).toLocaleString('en-GB')}</span></div>${bars(vals, ks.map(k => DAY_LETTER[dow(k)]), { color: 'var(--accent)', goal: g, fmtv: v => v >= 1000 ? (v / 1000).toFixed(1) + 'k' : v })}</section>`;
}
function healthCardHTML() {
  const t = TODAY(), hs = S.healthSync, synced = hs && dk(new Date(hs.last)) === t, apple = isApple();
  const tiles = [];
  const tile = (a, to, ic, label, v, sub, p, c) => tiles.push(`<button class="htile" data-a="${a}" ${to ? `data-to="${to}"` : ''}><span class="hl">${ic} ${label}</span><b>${v}</b>${p != null ? `<span class="hbar"><i style="width:${Math.round(clamp(p, 0, 1) * 100)}%;background:${c}"></i></span>` : ''}<small>${sub}</small></button>`);
  const st = S.steps[t] || 0, sg = +S.profile.stepGoal || 8000;
  tile('go', 'health/movement', '👟', 'Steps', st.toLocaleString('en-GB'), st ? Math.round(st / sg * 100) + '% of ' + sg.toLocaleString('en-GB') : apple ? 'Sync to update' : 'Tap to add', st / sg, 'var(--accent)');
  if (S.moves.some(m => String(m.id).startsWith('ah-'))) { const ex = exMinsAH(t), g = +S.profile.moveGoal || 30; tile('go', 'health/movement', '💪', 'Exercise', ex + ' min', Math.round(ex / g * 100) + '% of ' + g + ' min', ex / g, 'var(--move)'); }
  { const w = wml(t); tile('go', 'health/water', '💧', 'Water', isLiters() ? fmtL(w) : glassesOf(w) + ' glasses', Math.round(w / waterGoalMl() * 100) + '% of goal', w / waterGoalMl(), 'var(--water)'); }
  const wl = lastWeight();
  if (wl.length) { const cur = wl[0], prev = wl.find(x => x.date <= addD(t, -7)); const d = prev ? Math.round((cur.weight - prev.weight) * 10) / 10 : null; tile('go', 'profile/body', '⚖️', 'Weight', cur.weight + ' kg', d == null ? relDay(cur.date) : (d > 0 ? '▲ ' : d < 0 ? '▼ ' : '') + Math.abs(d) + ' kg this week', null); }
  const right = apple ? `<button class="hsync ${synced ? '' : 'due'}" data-a="hsPaste" aria-label="Sync Apple Health"><span>${hs ? (synced ? new Date(hs.last).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : 'Sync') : 'Sync'}</span>↻</button>` : `<button class="link" data-a="stepsSheet">+ Steps</button>`;
  return `<section class="card"><div class="card-head"><span class="eyebrow">${apple ? 'Apple Health' : 'Health'}</span>${right}</div>
    <div class="htiles">${tiles.join('')}</div>
    ${apple && !hs ? `<button class="link" style="margin-top:10px" data-a="go" data-to="profile/health">First time? Set up the shortcut step by step →</button>` : ''}</section>`;
}
delete HOME_CARDS.sync;
HOME_CARDS.health = 'Apple Health';
{ const i = DEFAULT_HOME.findIndex(x => x[0] === 'sync'); if (i >= 0) DEFAULT_HOME[i] = ['health', 1]; else DEFAULT_HOME.splice(2, 0, ['health', 1]); }
{ const i = DEFAULT_HOME.findIndex(x => x[0] === 'steps'); if (i >= 0) DEFAULT_HOME.splice(i, 1); }
delete HOME_CARDS.steps;
HOME_RENDER.health = healthCardHTML;
Object.assign(A, {
  stepGoal(el) { S.profile.stepGoal = clamp((+S.profile.stepGoal || 8000) + +el.dataset.v, 1000, 30000); commit(); },
});
(function v9migrate() {
  if ((S.v || 8) < 9) {
    if (Array.isArray(S.profile.home)) {
      const l = S.profile.home.filter(x => x[0] !== 'steps');
      const i = l.findIndex(x => x[0] === 'sync');
      if (i >= 0) l[i] = ['health', 1]; else if (!l.some(x => x[0] === 'health')) { const j = l.findIndex(x => x[0] === 'today'); l.splice(j >= 0 ? j + 1 : 1, 0, ['health', 1]); }
      S.profile.home = l;
    }
    if (!S.profile.stepGoal) S.profile.stepGoal = 8000;
    S.v = 9; save();
  }
})();


/* =========================================================
   v10 — STEPS CARD, NO SLEEP TILE, NO WATER HABIT
   ========================================================= */
function stepsCardHTML() {
  const t = TODAY(), hs = S.healthSync, synced = hs && dk(new Date(hs.last)) === t, apple = isApple();
  const st = S.steps[t] || 0, g = +S.profile.stepGoal || 8000, p = st / g;
  const btn = apple ? `<button class="hsync ${synced ? '' : 'due'}" data-a="hsPaste" aria-label="Sync steps"><span>${synced ? new Date(hs.last).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : 'Sync'}</span>↻</button>` : `<button class="hsync due" data-a="stepsSheet">+ Add</button>`;
  return `<section class="card steps-card"><div class="card-head"><span class="eyebrow">Steps</span>${btn}</div>
    <button class="steps-body" data-a="go" data-to="health/movement">
      <span class="steps-ic">👟</span>
      <span class="steps-main"><b>${st ? st.toLocaleString('en-GB') : '—'}</b><small>${st ? `${Math.round(p * 100)}% of ${g.toLocaleString('en-GB')}` : apple ? 'Tap ↻ to sync today’s steps' : 'Tap + Add to log today’s steps'}</small></span>
      ${st >= g ? '<span class="tag">🎉 Goal</span>' : ''}
    </button>
    <span class="hbar" style="margin-top:12px"><i style="width:${Math.round(clamp(p, 0, 1) * 100)}%;background:var(--accent)"></i></span>
    ${apple && !hs ? `<button class="link" style="margin-top:10px" data-a="go" data-to="profile/health">First time? Set up the shortcut step by step →</button>` : ''}</section>`;
}
HOME_CARDS.health = 'Steps';
HOME_RENDER.health = stepsCardHTML;
delete HEALTH_MODS.sleep;
{ const i = DEFAULT_HEALTH.indexOf('sleep'); if (i >= 0) DEFAULT_HEALTH.splice(i, 1); }
(function v10migrate() {
  if ((S.v || 9) < 10) {
    if (Array.isArray(S.profile.healthOrder)) S.profile.healthOrder = S.profile.healthOrder.filter(x => x !== 'sleep');
    const water = S.habits.filter(h => !h.type && h.emoji === '💧' && /^drink water$/i.test((h.title || '').trim()));
    if (water.length) { const ids = new Set(water.map(h => h.id)); S.habits = S.habits.filter(h => !ids.has(h.id)); Object.values(S.habitLog).forEach(a => { for (let i = a.length - 1; i >= 0; i--) if (ids.has(a[i])) a.splice(i, 1); }); }
    S.v = 10; save();
  }
})();


/* =========================================================
   v12 — BALANCED PLANS from your own videos · Personalized (G) & (M) · Anatoly
   ========================================================= */
/* ---------- v12 · exercise pools (ONLY exercises that have a video) ---------- */
/* entry 'Name' = pool's default source · 'bw|Name' / 'bd|Name' / 'gy|Name' = override */
const GYP = {
  squat: ['Goblet Squat', 'Leg Press', 'Hack Squat Machine', 'Belt Squat Machine', 'Dumbbell Sumo Squat', 'Barbell Front Squat', 'Barbell Back Squat'],
  lunge: ['Dumbbell Reverse Lunge', 'Dumbbell Forward Lunge', 'bw|Bulgarian Squat'],
  hinge: ['Dumbbell Romanian Deadlift', 'Machine Hip Thrust', 'Barbell Hip Thrust', 'Barbell Romanian Deadlift'],
  legcurl: ['Lying Leg Curl Machine', 'Standing Single-Leg Curl Machine', 'Nordic Hamstring Curl (assisted)'],
  legext: ['Leg Extension Machine'],
  glute: ['Cable Glute Kickback', 'Cable Hip Abduction (standing)', 'Hip Adduction Machine'],
  calf: ['Standing Calf Raise Machine', 'Seated Calf Raise', 'Leg Press Calf Raise', 'Single-Leg Dumbbell Calf Raise'],
  hpush: ['Machine Chest Press', 'Dumbbell Bench Press', 'Barbell Bench Press', 'Decline Dumbbell Press', 'Decline Barbell Bench Press'],
  ipush: ['Incline Dumbbell Press', 'Incline Machine Chest Press', 'Incline Barbell Bench Press'],
  fly: ['Dumbbell Chest Fly', 'Low Cable Fly (low to high)', 'Incline Dumbbell Fly', 'Chest Dip (assisted machine)'],
  vpull: ['Lat Pulldown (wide grip)', 'Close-Grip Lat Pulldown (V-bar)', 'Assisted Pull-Up Machine', 'Straight-Arm Cable Pulldown', 'Chin-Up', 'Pull-Up'],
  hpull: ['Seated Cable Row', 'Machine Row (chest-supported)', 'One-Arm Dumbbell Row', 'Inverted Row (Smith machine)', 'T-Bar Row', 'Barbell Bent-Over Row'],
  vpush: ['Seated Dumbbell Shoulder Press', 'Machine Shoulder Press', 'Arnold Press', 'Landmine Press', 'Standing Barbell Overhead Press'],
  delt: ['Dumbbell Lateral Raise', 'Cable Lateral Raise', 'Machine Lateral Raise', 'Dumbbell Front Raise'],
  rear: ['Face Pull', 'Bent-Over Dumbbell Reverse Fly', 'Dumbbell Shrug'],
  bi: ['Dumbbell Biceps Curl', 'Hammer Curl', 'Cable Biceps Curl', 'Preacher Curl Machine', 'Incline Dumbbell Curl', 'EZ-Bar Curl', 'Concentration Curl', 'Barbell Curl'],
  tri: ['Cable Triceps Pushdown (straight bar)', 'Overhead Cable Triceps Extension', 'Dumbbell Triceps Kickback', 'Cable Skull Crusher', 'Overhead Dumbbell Triceps Extension', 'Dumbbell Skull Crusher', 'Close-Grip Bench Press'],
  lowback: ['Back Extension (45° Hyperextension)', 'bw|Bird Dog', 'Reverse Hyperextension Machine', 'bw|Superman', 'bw|Swimmer', 'bw|Reverse Plank', 'bw|Bridges', 'bd|Backward Glute Raises'],
  core: ['bw|Plank', 'bw|Supine Marching', 'bw|Side Plank', 'bw|Heel Touches', 'bw|Shoulder Tap Plank', 'bw|Alternating Leg Raises', 'bw|Easy Side Plank', 'bw|Bicycle Crunches', 'bw|Two Point Plank', 'bw|Elbow to the Knee', 'bw|Russian Twist', 'bw|Crunches'],
};
/* home pools: bands + bodyweight, same slot names so every template works at home too */
const HMP = {
  squat: ['bd|Squats', 'bw|Squats', 'bd|Overhead Squat', 'bw|Wall Sit', 'bw|Squat & Reach', 'bw|Toe Touch Squat', 'bw|Back & Forth Squat'],
  lunge: ['bd|Resisted Lunge', 'bw|Rear Lunges', 'bd|Side Lunges', 'bw|Lunges', 'bw|Bulgarian Squat', 'bw|Side Lunge March'],
  hinge: ['bd|Glute Bridge', 'bw|Bridge Marching', 'bw|Bridge Kick', 'bw|Bridge Kicker'],
  legcurl: ['bw|Hamstring Kickback', 'bw|Back Plank & Kick', 'bw|Single Leg Runner'],
  legext: ['bw|Wall Sit', 'bw|Ski Sit'],
  glute: ['bd|Clamshell', 'bd|Backward Glute Raises', 'bd|Outer Thigh Raises', 'bw|Side Leg Lift', 'bw|Inner Thigh Raises', 'bw|Outer Thigh Raises'],
  calf: ['bw|Single Calf Raises'],
  hpush: ['bd|Chest Press', 'bw|Push-Ups', 'bw|Incline Push-Ups', 'bw|Wide Arm Push-Ups', 'bw|Shoulder Tap Push-Ups'],
  ipush: ['bw|Decline Push-Ups', 'bd|Chest Crossover', 'bw|Hindu Push-Ups'],
  fly: ['bd|Chest Fly', 'bd|Chest Crossover', 'bw|Narrow Push-Ups'],
  vpull: ['bd|Overhead Pulldown', 'bd|Pull-Aparts', 'bw|Y Raise'],
  hpull: ['bd|Upper Back Row', 'bd|Seated Row', 'bd|Archer', 'bw|Air Row'],
  vpush: ['bd|Squat & Press', 'bw|Shoulder Push-Ups', 'bd|Upright Raises'],
  delt: ['bd|Shoulder Front Raise', 'bd|Upright Raises', 'bw|T Raise'],
  rear: ['bd|Reverse Fly', 'bd|Squat & Reverse Fly', 'bd|Pull-Aparts', 'bw|T Raise'],
  bi: ['bd|Bicep Curls', 'bd|Hammer Grip Curls', 'bd|Concentration Curl', 'bd|Wide Curl', 'bd|Reverse Curl', 'bd|Drag Curl', 'bd|21s Curl', 'bd|Single Arm Curl', 'bd|High Curl', 'bd|Bicep Side Pull'],
  tri: ['bd|Triceps Extension', 'bd|Tricep Pulls', 'bd|Triceps Kickback', 'bd|Skull Crusher', 'bd|Close-Grip Press', 'bd|Triceps Pushdown', 'bd|Single Arm Overhead Extension', 'bw|Diamond Push-Ups', 'bw|Tricep Pikes'],
  lowback: ['bw|Bird Dog', 'bw|Superman', 'bw|Swimmer', 'bw|Reverse Plank', 'bw|Bridges', 'bd|Backward Glute Raises', 'bw|Back Plank & Kick', 'bw|Bridge Marching', 'bw|Table Pose'],
  core: ['bw|Plank', 'bd|Core Resistance Twist', 'bw|Side Plank', 'bw|Bicycle Crunches', 'bw|Heel Touches', 'bw|Russian Twist', 'bw|Leg Lifts', 'bw|Supine Marching', 'bw|Shoulder Tap Plank', 'bw|Crunches', 'bw|Elbow to the Knee', 'bw|Seated Core Twist'],
  cardio: ['bw|Mountain Walkers', 'bw|Step Touch', 'bw|Standing Crawl Stroke', 'bw|Jumping Jacks', 'bw|High Knees', 'bw|Mountain Climbers', 'bw|Skaters', 'bw|Butt Kicks', 'bw|Low Jacks', 'bw|Plank Jacks'],
};
/* Master exercises without their own video → closest video you have */
const MASTER_VID = { 'prayer bench press': 'gy:dumbbell bench press', 'plate press': 'gy:dumbbell chest fly', 'standing arm swings': 'bw:forward arm circles', 'dumbbell walking lunge': 'gy:dumbbell forward lunge', 'cable crossover': 'gy:low cable fly', 'box deadlift': 'gy:conventional barbell deadlift', 'rack pulls': 'gy:conventional barbell deadlift', 'trap bar deadlift': 'gy:conventional barbell deadlift', 'reverse-grip ez-bar curl': 'gy:ez-bar curl', 'bench press with 4-second pause at the bottom': 'gy:barbell bench press', 'pullover': 'gy:straight-arm cable pulldown', 'barbell shrug': 'gy:barbell shrug back' };
/* extra home options, used only when a slot’s main list is used up that week */
const HMP_X = { vpush: ['bw|Tricep Pikes', 'bd|Shoulder Front Raise', 'bw|Hindu Push-Ups'], calf: ['bw|Low Jacks', 'bw|One Leg Side Hops', 'bw|Jumping Jacks'], lunge: ['bw|Heisman Lunges', 'bw|Low Runner'], squat: ['bw|Bouncing Squat', 'bw|Punching Squats'], legext: ['bw|Wall Sit', 'bw|Ski Sit'], delt: ['bw|Shoulder Push-Ups', 'bd|Squat & Press', 'bw|Extended Arm Circles', 'bw|Overhead Clap'], rear: ['bw|Standing Butterfly Stroke', 'bw|Scapular Planks', 'bw|Y Raise', 'bw|Air Row'], vpull: ['bd|Reverse Fly', 'bw|T Raise'], fly: ['bw|Wide Arm Push-Ups'], glute: ['bw|Bridge Kick', 'bw|Hamstring Kickback'], hinge: ['bw|Bridges', 'bw|Abdominal Hip Raises'] };
const FIN_SOFT = ['Mountain Walkers', 'Step Touch', 'Low Jacks', 'Standing Crawl Stroke', 'Butt Kicks', 'Standing Butterfly Stroke', 'High Knees', 'Squat & Reach'];
const FIN_HARD = ['Mountain Climbers', 'Jumping Jacks', 'Skaters', 'Plank Jacks', 'Burpees', 'Jump Squats', 'High Knees', 'Squat & Knee Kick'];
/* back care: no heavy spinal loading for Personalized (G) beginner / intermediate */
const AVOID_BACK = ['Barbell Back Squat', 'Barbell Front Squat', 'Barbell Romanian Deadlift', 'Barbell Bent-Over Row', 'T-Bar Row', 'Standing Barbell Overhead Press'];
const AVOID_NEW = ['Nordic Hamstring Curl (assisted)', 'Pull-Up', 'Chin-Up', 'Inverted Row (Smith machine)', 'Decline Barbell Bench Press', 'Incline Barbell Bench Press', 'Close-Grip Bench Press'];
const COMPOUND = {
  A: { name: 'Compound A · Gentle', items: ['Squat & Reach', 'Incline Push-Ups', 'Side Lunge March', 'Walking Plank', 'Mountain Walkers', 'Step Touch'] },
  B: { name: 'Compound B · Balanced', items: ['Punching Squats', 'Shoulder Tap Push-Ups', 'Back Plank & Kick', 'Squat & Knee Kick', 'Crab Walk', 'Standing Crawl Stroke'] },
  C: { name: 'Compound C · Intense', items: ['Jump Squats', 'Hindu Push-Ups', 'Skaters', 'Burpees', 'Mountain Climbers', 'High Knees'] },
};
const ex = (n, k = 'gy', o = {}) => Object.assign({ n, v: k + ':' + vNorm(n) }, o);
const pick = (pool, i) => pool[((i % pool.length) + pool.length) % pool.length];
const pe = (s, def) => { const m = /^(bw|bd|gy)\|(.+)$/.exec(s); return m ? { k: m[1], n: m[2] } : { k: def, n: s }; };
const SCHED = { 1: [1], 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 4, 5], 6: [1, 2, 3, 4, 5, 6], 7: [0, 1, 2, 3, 4, 5, 6] };

/* ---------- templates (legs −40 %, lower back every session, extra arms) ---------- */
const TPL = {
  pgU: [['hpush', 'vpull', 'vpush', 'hpull', 'bi', 'tri', 'lowback'], ['hpush', 'vpull', 'ipush', 'hpull', 'delt', 'bi', 'tri', 'lowback'], ['hpush', 'vpull', 'ipush', 'hpull', 'vpush', 'delt', 'bi', 'tri', 'lowback']],
  pgL: [['squat', 'hinge', 'legcurl', 'glute', 'lowback', 'lowback', 'core'], ['squat', 'hinge', 'legcurl', 'glute', 'calf', 'lowback', 'lowback', 'core'], ['squat', 'hinge', 'lunge', 'legcurl', 'glute', 'lowback', 'lowback', 'core', 'core']],
  pgF: [['squat', 'hpush', 'hpull', 'delt', 'bi', 'tri', 'lowback', 'core'], ['lunge', 'hpush', 'hpull', 'vpush', 'bi', 'tri', 'lowback', 'core'], ['squat', 'hpush', 'vpull', 'rear', 'bi', 'tri', 'bi', 'tri', 'lowback']],
};
const GYM_SPLITS = {
  2: [['Full Body A', 'F', ['squat', 'hpush', 'hpull', 'vpush', 'bi', 'tri', 'lowback', 'core']], ['Full Body B', 'F', ['hinge', 'ipush', 'vpull', 'delt', 'bi', 'tri', 'lowback', 'core']]],
  3: [['Upper Body', 'U', TPL.pgU[1]], ['Lower + Back care', 'L', TPL.pgL[1]], ['Full Body + Arms', 'F', TPL.pgF[1]]],
  4: [['Upper A', 'U', ['hpush', 'vpull', 'vpush', 'hpull', 'bi', 'tri', 'lowback']], ['Lower + Back care', 'L', ['squat', 'hinge', 'legcurl', 'glute', 'calf', 'lowback', 'lowback', 'core']], ['Upper B', 'U', ['ipush', 'hpull', 'delt', 'vpull', 'fly', 'bi', 'tri', 'lowback']], ['Full Body + Arms', 'F', ['lunge', 'hpush', 'hpull', 'vpush', 'bi', 'tri', 'lowback', 'core']]],
  5: [['Upper Body', 'U', ['hpush', 'vpull', 'vpush', 'hpull', 'bi', 'tri', 'lowback']], ['Lower + Back care', 'L', ['squat', 'hinge', 'legcurl', 'glute', 'lowback', 'lowback', 'core']], ['Push + Arms', 'P', ['ipush', 'fly', 'delt', 'tri', 'bi', 'lowback', 'core']], ['Pull + Back', 'B', ['vpull', 'hpull', 'rear', 'bi', 'lowback', 'core']], ['Full Body', 'F', ['squat', 'hpush', 'hpull', 'vpush', 'tri', 'bi', 'lowback']]],
  6: [['Push A', 'P', ['hpush', 'ipush', 'vpush', 'delt', 'tri', 'tri', 'lowback']], ['Pull A', 'B', ['vpull', 'hpull', 'rear', 'bi', 'bi', 'lowback', 'core']], ['Lower + Back care', 'L', ['squat', 'hinge', 'legcurl', 'glute', 'calf', 'lowback', 'core']], ['Push B', 'P', ['hpush', 'fly', 'vpush', 'delt', 'tri', 'lowback']], ['Pull B', 'B', ['vpull', 'hpull', 'rear', 'bi', 'lowback', 'core']], ['Full Body + Arms', 'F', ['lunge', 'hpush', 'hpull', 'bi', 'tri', 'lowback', 'core']]],
};
const PM_SPLIT = { 3: ['upper', 'lower', 'full'], 4: ['upper', 'lower', 'full', 'core'], 5: ['upper', 'lower', 'full', 'core', 'full'], 6: ['upper', 'lower', 'full', 'upper', 'lower', 'full'] };
const PM_SLOTS = {
  gym: { upper: ['hpush', 'vpull', 'vpush', 'hpull', 'delt', 'bi', 'tri', 'rear', 'fly'], lower: ['squat', 'hinge', 'lunge', 'legcurl', 'glute', 'calf', 'legext', 'glute', 'core'], full: ['squat', 'hpush', 'hpull', 'hinge', 'vpush', 'vpull', 'lunge', 'core', 'bi'], core: ['core', 'core', 'glute', 'core', 'core', 'hinge', 'core', 'core', 'glute'] },
  home: { upper: ['hpush', 'hpull', 'vpush', 'vpull', 'bi', 'tri', 'fly', 'delt', 'rear', 'cardio'], lower: ['squat', 'hinge', 'lunge', 'glute', 'legcurl', 'cardio', 'squat', 'glute', 'calf', 'core'], full: ['squat', 'hpush', 'hpull', 'hinge', 'vpush', 'cardio', 'lunge', 'core', 'bi', 'tri'], core: ['core', 'core', 'glute', 'core', 'cardio', 'core', 'hinge', 'core', 'cardio', 'core'] },
};
const PM_TITLE = { upper: 'Upper Body', lower: 'Lower Body', full: 'Full Body', core: 'Core & Back' };

/* ---------- week builder: no exercise repeats inside the same week ---------- */
function fillDays(days, pools, offset, avoid = [], def = 'gy', fb = null) {
  const used = new Set(), cnt = {}, av = new Set(avoid);
  return days.map(slots => slots.map(slot => {
    const pool = (pools[slot] || []).filter(e => !av.has(pe(e, def).n));
    const c = cnt[slot] = (cnt[slot] || 0); cnt[slot]++;
    for (let j = 0; j < pool.length; j++) { const e = pe(pool[(offset + c + j) % pool.length], def); if (!used.has(e.k + e.n)) { used.add(e.k + e.n); return Object.assign(e, { slot }); } }
    const alt = (fb && fb[slot]) || [];
    for (let j = 0; j < alt.length; j++) { const e = pe(alt[(offset + c + j) % alt.length], 'bw'); if (!used.has(e.k + e.n)) { used.add(e.k + e.n); return Object.assign(e, { slot }); } }
    return Object.assign(pe(pick(pool, offset + c), def), { slot, dup: true });
  }));
}
const COMP_SLOTS = new Set(['squat', 'lunge', 'hinge', 'hpush', 'ipush', 'vpull', 'hpull', 'vpush']);
function repsFor(e, par) {
  if (/^(Plank|Easy Side Plank|Two Point Plank|Reverse Plank|Wall Sit|Swimmer|Ski Sit)$/.test(e.n)) return { reps: '30–40 s', timed: 1 };
  if (e.n === 'Side Plank') return { reps: '20–30 s', timed: 1, note: 'each side' };
  if (e.n === 'Bird Dog') return { reps: '8', note: 'each side' };
  if (e.slot === 'core') return { reps: '15–20' };
  if (e.slot === 'lowback') return { reps: e.k === 'gy' ? par.isoReps : '12–15', note: 'slow & controlled' };
  return { reps: COMP_SLOTS.has(e.slot) ? par.reps : par.isoReps };
}
function setsSession(title, tag, list, par) {
  const items = list.map(e => { const r = repsFor(e, par), comp = COMP_SLOTS.has(e.slot); return ex(e.n, e.k, { sets: comp ? par.sets : (par.isoSets || par.sets), reps: r.reps, note: r.note, rest: comp ? par.rest : par.isoRest, slot: e.slot }); });
  const s = { title, tag, mode: 'sets', items };
  if (par.finisher > 0) { const pool = par.hard ? FIN_HARD : FIN_SOFT, o = (par.offset || 0) * 2 + (par.di || 0) * 2; s.finisher = { work: 40, rest: 20, rounds: par.finisher, items: [0, 1].map(i => ex(pick(pool, o + i), 'bw')) }; }
  return s;
}
const timedSession = (title, names, o = {}) => ({ title, tag: o.tag, mode: 'timed', warm: o.warm !== false, work: o.work || 40, rest: o.rest || 20, rounds: o.rounds || 3, roundRest: o.roundRest || 60, items: names.map(n => typeof n === 'string' ? ex(n, o.k || 'bw') : n), mins: o.mins });
const STRETCH_SESSION = code => timedSession(code === 'S1' ? 'Stretch & Recovery · Yoga flow' : 'Stretch & Recovery · Full body', PROG[code], { work: 45, rest: 5, rounds: 1, warm: false, tag: 'S' });
const compoundSession = (key, o = {}) => timedSession(COMPOUND[key].name + (o.suffix || ''), COMPOUND[key].items, Object.assign({ tag: 'C' }, o));

/* ---------- plan meta ---------- */
const PLAN_KINDS = { 'home-compound': 'Home · Compound', 'home-bands': 'Home · Elastic bands', 'reset4': 'Home · RESET classic', gym: 'Gym', pg: 'Personalized (G)', pm: 'Personalized (M)' };
const LEVELS = ['beginner', 'intermediate', 'advanced'];
const PG_LEN = { '4w': 4, '8w': 8, '12w': 12, '180d': 26, '360d': 52 };
const LEN_LABEL = { 1: '1 week', 2: '2 weeks', 4: '4 weeks', 8: '8 weeks', 12: '12 weeks', 26: '6 months', 52: '1 year', '4w': '4 weeks', '8w': '8 weeks', '12w': '12 weeks', '180d': '180 days', '360d': '360 days' };
function planWeeks(p) {
  if (p.kind === 'gym' || p.kind === 'home-bands') return +p.weeks || 4;
  if (p.kind === 'pg') return p.level === 'master' ? 8 : PG_LEN[p.len] || 8;
  if (p.kind === 'pm') return p.len === '8w' ? 8 : p.len === '4w' ? 4 : 1;
  if (p.kind === 'reset4') return 4;
  return 1;
}
function planSchedule(p) {
  if (p.kind === 'pg') return [1, 2, 3, 4, 5];
  if (p.kind === 'home-compound') return +p.days === 1 ? SCHED[7] : SCHED[+p.days || 3];
  if (p.kind === 'pm' && p.len === 'day') return SCHED[7];
  return SCHED[+p.days || 3];
}
const lightKey = (p, mon) => mon + '|' + p.kind + '|' + (p.level || p.goal || '') + '|' + p.start;
const lightOn = (p, wAbs) => !!(S.profile.lightWk && S.profile.lightWk === lightKey(p, addD(p.start, wAbs * 7)));

/* Personalized (G): level climbs by itself in 180 / 360-day plans (every 13 weeks) */
function pgState(p, wAbs) {
  const weeks = planWeeks(p), wi = ((wAbs % weeks) + weeks) % weeks, L0 = Math.max(0, LEVELS.indexOf(p.level));
  const auto = p.len === '180d' || p.len === '360d';
  const L = auto ? Math.min(2, L0 + Math.floor(Math.max(0, wAbs) / 13)) : L0;
  let phase;
  if (p.len === '4w') phase = wi < 2 ? 'Adaptation' : 'Progression';
  else if (p.len === '8w') phase = ['Base', 'Build'][Math.floor(wi / 4)];
  else if (p.len === '12w' || (p.len === '180d' && wi < 12)) phase = ['Base', 'Build', 'Strength'][Math.floor(wi / 4)];
  else if (p.len === '180d') phase = ['Volume', 'Strength', 'Fat burn', 'Back & core'][Math.floor((wi - 12) / 4) % 4];
  else phase = ['Fundamentals', 'Muscle', 'Strength', 'Definition'][Math.min(3, Math.floor(wi / 13))];
  const rotation = auto && wAbs >= 12;
  const fixedLight = L === 0 && !rotation && wi % 4 === 3;
  const light = fixedLight || (!fixedLight && L > 0 && lightOn(p, wAbs));
  return { wi, L, level: LEVELS[L], phase, light, fixedLight, rotation };
}
function phaseParams(phase, L) {
  const P = { reps: '10–12', isoReps: '12–15', rest: 90, isoRest: 60, fin: 0 };
  if (/Base|Adaptation|Fundamentals/.test(phase)) Object.assign(P, { reps: '12–15' });
  if (phase === 'Strength') Object.assign(P, { reps: L ? '6–8' : '8–10', isoReps: '10–12', rest: 150, isoRest: 75 });
  if (/Fat burn|Definition/.test(phase)) Object.assign(P, { reps: '12–15', isoReps: '15', rest: 60, isoRest: 45, fin: 1 });
  return P;
}
function pgWeek(p, wAbs) {
  const st = pgState(p, wAbs), L = st.L, blk = Math.floor(Math.max(0, wAbs) / 4);
  const P = phaseParams(st.phase, L);
  let sets = L === 0 ? (wAbs < 2 ? 2 : 3) : 3, isoSets = sets;
  if (L === 2) { sets = 4; isoSets = 3; }
  if (st.light) { sets = Math.max(2, sets - 1); isoSets = Math.max(2, isoSets - 1); }
  const fin = st.light ? 0 : [0, 2, 3][L] + P.fin;
  const avoid = L === 0 ? AVOID_BACK.concat(AVOID_NEW) : L === 1 ? AVOID_BACK : ['Barbell Bent-Over Row'];
  const tpl = [TPL.pgU[L], TPL.pgL[L], TPL.pgF[L]].map(t => st.phase === 'Back & core' ? t.concat(['lowback', 'core']) : t);
  const lists = fillDays(tpl, GYP, blk, avoid, 'gy', HMP);
  const sfx = st.light ? ' · lighter week' : '';
  const gymDays = [['Upper Body', 'U'], ['Lower + Back care', 'L'], ['Full Body + Arms', 'F']].map(([t, tag], di) => setsSession(t + sfx, tag, lists[di], Object.assign({}, P, { sets, isoSets, finisher: fin, hard: L === 2, offset: blk, di })));
  const home = pgHome(L, st.wi, st.light);
  return { st, days: { 1: gymDays[0], 2: home.stretch, 3: gymDays[1], 4: home.comp, 5: gymDays[2] } };
}
function pgHome(L, wi, light) {
  const stretch = STRETCH_SESSION(wi % 2 ? 'S2' : 'S1');
  const key = [['A', 'A'], ['A', 'B'], ['B', 'C'], ['C', 'B']][L][wi % 2];
  const o = [{ rounds: 2 }, { rounds: 3 }, { rounds: 4, work: 45, rest: 15 }, { rounds: 4, work: 45, rest: 15 }][L];
  return { stretch, comp: compoundSession(key, Object.assign({}, o, light ? { rounds: Math.max(2, o.rounds - 1) } : {}, { suffix: ' · Full compound' })) };
}
function masterWeek(p, wAbs) {
  const wi = ((wAbs % 8) + 8) % 8, data = S.customPrograms?.anatoly, days = {};
  [1, 3, 5].forEach(d => {
    const day = data?.weeks?.[wi]?.[String(d)];
    days[d] = day ? { title: day.title, tag: 'M', mode: 'sets', items: day.items.map(it => { const b = vNorm(String(it.v || '').slice(3)); return Object.assign({}, it, { v: MASTER_VID[b] || String(it.v || 'gy:').slice(0, 3) + b }); }) } : null;
  });
  const home = pgHome(3, wi, false); days[2] = home.stretch; days[4] = home.comp;
  return { st: { wi, phase: 'Powerbuilding', level: 'master' }, days, missing: !data };
}
function gymParams(p, wAbs) {
  const weeks = planWeeks(p), wi = ((wAbs % weeks) + weeks) % weeks, lose = p.goal === 'lose', bands = p.kind === 'home-bands';
  const rotation = wi >= 12, blk = Math.floor(wi / 4) % 3;
  const deload = !rotation && weeks > 4 && wi % 4 === 3;
  const light = deload || lightOn(p, wAbs);
  let phase = rotation ? ['Volume', 'Strength', 'Mixed'][Math.floor((wi - 12) / 4) % 3] : ['Base', 'Build', 'Strength'][blk];
  let reps = lose ? ['12–15', '10–12', '10–12'][blk] : ['10–12', '8–10', '6–8'][blk], isoReps = lose ? '15' : ['12–15', '10–12', '10–12'][blk];
  if (rotation) { reps = { Volume: '10–12', Strength: lose ? '8–10' : '6–8', Mixed: '8–12' }[phase]; isoReps = phase === 'Strength' ? '10–12' : '12–15'; }
  if (bands) { reps = ['15', '12–15', '12–15'][blk]; isoReps = '15'; if (rotation) reps = isoReps = phase === 'Strength' ? '10–12' : '15'; }
  let sets = wAbs < 1 ? 2 : lose || bands ? 3 : blk === 0 && !rotation ? 3 : 4;
  if (light) sets = Math.max(2, sets - 1);
  return { wi, phase, light, deload, reps, isoReps, sets, rest: bands ? 45 : lose ? 75 : 120, isoRest: bands ? 30 : lose ? 45 : 75, finisher: !light && lose && !bands ? 3 : 0, hard: true };
}
function gymWeek(p, wAbs) {
  const par = gymParams(p, wAbs), split = GYM_SPLITS[+p.days || 3] || GYM_SPLITS[3], blk = Math.floor(Math.max(0, wAbs) / 4), bands = p.kind === 'home-bands';
  const lists = fillDays(split.map(x => x[2]), bands ? HMP : GYP, blk, bands ? [] : ['Nordic Hamstring Curl (assisted)'], bands ? 'bw' : 'gy', bands ? HMP_X : HMP);
  const sched = planSchedule(p), days = {};
  split.forEach(([t, tag], i) => { days[sched[i]] = setsSession(t + (par.light ? ' · lighter week' : ''), tag, lists[i], Object.assign({}, par, { offset: blk, di: i })); });
  return { st: { wi: par.wi, phase: par.phase, light: par.light, fixedLight: par.deload }, days };
}
function pmBuild(p, focuses, offset, wi) {
  const mins = +p.mins || 30, gym = p.place === 'gym', n = gym ? { 30: 5, 45: 7, 60: 9 }[mins] : { 30: 6, 45: 8, 60: 10 }[mins];
  const tpl = focuses.map(f => PM_SLOTS[gym ? 'gym' : 'home'][f].slice(0, n));
  const lists = fillDays(tpl, gym ? GYP : HMP, offset, gym ? AVOID_NEW : [], gym ? 'gy' : 'bw', gym ? HMP : HMP_X);
  const seen = {};
  return focuses.map((f, i) => {
    const r = seen[f] = (seen[f] || 0); seen[f]++;
    const title = `${PM_TITLE[f]}${focuses.filter(x => x === f).length > 1 || p.len === 'day' ? ' ' + 'ABC'[p.len === 'day' ? offset % 3 : r] : ''} · ${mins} min`;
    if (gym) { const blk = Math.floor(wi / 4); return setsSession(title, f[0].toUpperCase(), lists[i], { sets: 3, reps: blk ? '8–10' : '10–12', isoReps: '12–15', rest: mins === 30 ? 60 : 90, isoRest: 45 }); }
    const work = [30, 35, 40, 45][Math.min(3, Math.floor((wi % 4)))], rounds = { 30: 3, 45: 4, 60: 4 }[mins];
    return timedSession(title, lists[i].map(e => ex(e.n, e.k)), { work, rest: 60 - work, rounds, tag: f[0].toUpperCase() });
  });
}
function pmWeek(p, wAbs, k) {
  const weeks = planWeeks(p), wi = ((wAbs % weeks) + weeks) % weeks;
  if (p.len === 'day') { const s = pmBuild(p, [p.focus || 'full'], dayNum(k), wi)[0]; return { st: { wi }, days: { [dow(k)]: s } }; }
  const split = PM_SPLIT[+p.days] || PM_SPLIT[3], sched = planSchedule(p), out = pmBuild(p, split, Math.floor(Math.max(0, wAbs) / 4), wi), days = {};
  sched.forEach((d, i) => { if (out[i]) days[d] = out[i]; });
  return { st: { wi }, days };
}
const _wkCache = new Map();
function planWeek(p, wAbs, k) {
  if (p.kind === 'pm' && p.len === 'day') return pmWeek(p, wAbs, k);
  const key = JSON.stringify(p) + '|' + wAbs + '|' + (S.profile.lightWk || '') + '|' + (S.customPrograms?.anatoly ? 1 : 0);
  if (_wkCache.has(key)) return _wkCache.get(key);
  let w;
  if (p.kind === 'pg') w = p.level === 'master' ? masterWeek(p, wAbs) : pgWeek(p, wAbs);
  else if (p.kind === 'gym' || p.kind === 'home-bands') w = gymWeek(p, wAbs);
  else if (p.kind === 'pm') w = pmWeek(p, wAbs, k);
  if (_wkCache.size > 200) _wkCache.clear();
  _wkCache.set(key, w); return w;
}
/* returns {session, week, weeks, round, st} or {rest:true,...} for a date */
function planOn(p, k) {
  if (!p) return null;
  const weeks = planWeeks(p), days = dayNum(k) - dayNum(p.start), wAbs = Math.floor(days / 7);
  const wi = ((wAbs % weeks) + weeks) % weeks, round = Math.floor(Math.max(0, wAbs) / weeks) + 1, d = dow(k);
  const base = { week: wi + 1, weeks, round, wAbs };
  if (p.kind === 'reset4') { const q = progInfo(k); return q.kind === 'rest' ? Object.assign(base, { rest: true }) : Object.assign(base, { legacy: q, session: { title: q.name } }); }
  if (planSchedule(p).indexOf(d) < 0) return Object.assign(base, { rest: true });
  if (p.kind === 'home-compound') { const key = 'ABC'[(+p.days === 1 ? dayNum(k) : planSchedule(p).indexOf(d)) % 3]; return Object.assign(base, { session: compoundSession(key, { suffix: +p.days === 1 ? ' · travel' : '' }) }); }
  const w = planWeek(p, wAbs, k);
  Object.assign(base, { st: w.st });
  if (w.missing && [1, 3, 5].includes(d)) return Object.assign(base, { rest: true, missing: true });
  const s = w.days[d];
  return s ? Object.assign(base, { session: s }) : Object.assign(base, { rest: true });
}
const curPlan = () => S.profile.wplan || null;
function planToday(k = TODAY()) { const p = curPlan(); return p ? planOn(p, k) : null; }
function planLabel(p) {
  if (!p) return '';
  if (p.kind === 'gym') return `Gym · ${p.goal === 'lose' ? 'Lose weight' : 'Build muscle'} · ${p.days} days · ${LEN_LABEL[p.weeks] || p.weeks + ' weeks'}`;
  if (p.kind === 'home-bands') return `Home · Elastic bands · ${p.days} days · ${LEN_LABEL[p.weeks] || '4 weeks'}`;
  if (p.kind === 'home-compound') return +p.days === 1 ? 'Home · Compound · 1 day (travel)' : `Home · Compound · ${p.days || 3} days`;
  if (p.kind === 'pg') return p.level === 'master' ? 'Anatoly · 8 weeks' : `Personalized (G) · ${capF(p.level)} · ${LEN_LABEL[p.len] || '8 weeks'}${p.len === '180d' || p.len === '360d' ? ' · levels up' : ''}`;
  if (p.kind === 'pm') { const L = { day: 'Daily', week: '1 week', '4w': '4 weeks', '8w': '8 weeks' }[p.len]; return p.len === 'day' ? `Personalized (M) · ${capF(p.place)} · ${p.mins} min · Daily · ${capF(p.focus)}` : `Personalized (M) · ${capF(p.place)} · ${p.mins} min · ${L} · ${p.days} days (${(PM_SPLIT[p.days] || []).map(f => f[0].toUpperCase()).join(' ')})`; }
  return PLAN_KINDS[p.kind];
}
const capF = s => s ? s[0].toUpperCase() + s.slice(1) : '';
function sessionMins(s) {
  if (!s) return 0;
  if (s.mode === 'timed') return Math.round(((s.warm ? 180 : 0) + s.items.length * s.rounds * (s.work + s.rest) + (s.rounds - 1) * s.roundRest) / 60);
  const t = sum(s.items.map(i => (+i.sets || 1) * (45 + (+i.rest || 90)))) + (s.finisher ? s.finisher.items.length * s.finisher.rounds * 60 : 0) + 120;
  return Math.round(t / 60);
}
const sessionDone = k => S.workoutLog.some(l => l.date === k && ((l.prog && l.prog !== 'oneday') || l.plan)) || S.mobilityLog.some(l => l.date === k && l.prog && l.prog !== 'oneday');

/* ---------- set-based + timed player ---------- */
const liftId = (n, v) => { const b = vNorm(v ? String(v).slice(3) : n); return (window.VALIAS || {})[b] || b; };
const lastLift = (n, v) => { const id = liftId(n, v), L = (S.lifts || []).filter(x => x.w != null && (x.n === n || liftId(x.n, x.v) === id || vNorm(x.n) === id)); return L.length ? L[L.length - 1] : null; };
function buildQueue(s) {
  const q = [];
  if (s.mode === 'timed') {
    if (s.warm) PROG.WU.forEach(n => q.push({ t: 'timed', e: ex(n, 'bw'), secs: 30, phase: 'Warm-up' }));
    for (let r = 0; r < s.rounds; r++) { s.items.forEach((e, i) => { q.push({ t: 'timed', e, secs: s.work, phase: s.rounds > 1 ? `Round ${r + 1} of ${s.rounds}` : 'Work' }); if (s.rest && !(r === s.rounds - 1 && i === s.items.length - 1)) q.push({ t: 'rest', secs: i === s.items.length - 1 ? s.roundRest : s.rest }); }); }
    return q;
  }
  PROG.WU.slice(0, 4).forEach(n => q.push({ t: 'timed', e: ex(n, 'bw'), secs: 30, phase: 'Warm-up' }));
  s.items.forEach((e, i) => { for (let k = 1; k <= (+e.sets || 1); k++) { q.push({ t: 'set', e, set: k, sets: +e.sets || 1 }); if (!(i === s.items.length - 1 && k === +e.sets && !s.finisher)) q.push({ t: 'rest', secs: k === +e.sets ? 90 : (+e.rest || 90) }); } });
  if (s.finisher) for (let r = 0; r < s.finisher.rounds; r++) s.finisher.items.forEach((e, i) => { q.push({ t: 'timed', e, secs: s.finisher.work, phase: `Finisher · round ${r + 1}` }); if (!(r === s.finisher.rounds - 1 && i === s.finisher.items.length - 1)) q.push({ t: 'rest', secs: s.finisher.rest }); });
  return q;
}
const evbox = (e, cls = 'pl-vid', live = 1) => `<div class="${cls}" data-vk="${esc(e.v)}" data-live="${live}" data-ph="${e.v.startsWith('gy') ? '🏋️' : e.v.startsWith('bd') ? '➰' : '🧍'}"></div>`;
function runSession(s, meta) {
  const q = buildQueue(s); let i = 0, left = 0, paused = false, iv = null; const t0 = Date.now(), lifts = [];
  try { navigator.wakeLock?.request('screen').then(w => { wakeLock = w; }).catch(() => { }); } catch (e) { }
  const nextEx = j => { for (let x = j + 1; x < q.length; x++) if (q[x].e) return q[x]; return null; };
  const d = openFull(`<div class="pl"><div class="pl-top"><span class="eyebrow">${esc(s.title)}</span><span class="small muted pl-count"></span></div><div class="pl-bar"><i></i></div>
    <div class="pl-media"></div><div class="pl-phase"></div><div class="pl-title"></div><div class="pl-mid"></div><div class="pl-next small muted"></div><div class="pl-ctrl"></div></div>`, {
    plPause() { paused = !paused; const b = $('.pl-play', d); if (b) b.textContent = paused ? '▶' : '❚❚'; },
    plNext() { go2(i + 1); }, plPrev() { go2(Math.max(0, i - 1)); },
    plSetDone() { const st = q[i], w = parseFloat(String(val('#pl-w') || '').replace(',', '.')), r = val('#pl-r'); const L = { date: TODAY(), n: st.e.n, v: st.e.v || '', set: st.set, w: isNaN(w) ? null : w, reps: r }; lifts.push(L); if (L.w != null) { S.lifts = (S.lifts || []).concat([L]); save(); } go2(i + 1); },
    plWm(el) { const inp = $('#pl-w'); const v = parseFloat(String(inp.value || '0').replace(',', '.')) || 0; inp.value = Math.max(0, Math.round((v + +el.dataset.v) * 10) / 10); },
    plFinish() { finish(); },
    plSwap() { const e = q[i].e; if (!e.alts?.length) return; const nx = e.alts.shift(); e.alts.push({ n: e.n, v: e.v }); e.n = nx.n; e.v = nx.v; go2(i); toast('Swapped → ' + e.n); },
  }, () => { clearInterval(iv); try { wakeLock?.release(); } catch (e) { } wakeLock = null; });
  const $m = c => $(c, d);
  const exTotal = q.filter(x => x.t === 'set' || x.t === 'timed').length;
  function ctrlTimed() { $m('.pl-ctrl').innerHTML = `<button class="iconbtn big" data-a="plPrev" aria-label="Previous">⏮</button><button class="pl-play" data-a="plPause" aria-label="Pause">${paused ? '▶' : '❚❚'}</button><button class="iconbtn big" data-a="plNext" aria-label="Next">⏭</button>`; }
  function paint() { const tm = $m('.pl-timer'); if (tm) tm.textContent = `${Math.floor(left / 60)}:${pad(left % 60)}`; }
  function go2(j) {
    if (j >= q.length) return done();
    i = j; const st = q[i];
    $m('.pl-count').textContent = `${q.slice(0, i + 1).filter(x => x.t !== 'rest').length} / ${exTotal}`;
    $m('.pl-bar i').style.width = (i / q.length * 100) + '%';
    const nx = nextEx(i);
    if (st.t === 'rest') {
      left = st.secs;
      $m('.pl-media').innerHTML = nx ? evbox(nx.e, 'pl-vid dim') : '';
      $m('.pl-phase').textContent = 'Rest'; $m('.pl-phase').className = 'pl-phase rest';
      $m('.pl-title').textContent = 'Breathe & recover';
      $m('.pl-mid').innerHTML = `<div class="pl-timer"></div>`;
      $m('.pl-next').textContent = nx ? `Next: ${nx.e.n}${nx.t === 'set' ? ` · set ${nx.set} of ${nx.sets}` : ''}` : '';
      ctrlTimed(); paint(); buzz(); return;
    }
    $m('.pl-media').innerHTML = evbox(st.e);
    $m('.pl-title').textContent = st.e.n;
    if (st.t === 'timed') {
      left = st.secs; $m('.pl-phase').textContent = st.phase; $m('.pl-phase').className = 'pl-phase';
      $m('.pl-mid').innerHTML = `<div class="pl-timer"></div>`;
      $m('.pl-next').textContent = nx ? `Up next: ${nx.e.n}` : 'Last one — finish strong!';
      ctrlTimed(); paint(); buzz(); return;
    }
    left = 0;
    const ll = lastLift(st.e.n, st.e.v), prev = lifts.filter(x => x.n === st.e.n).slice(-1)[0];
    const wv = prev?.w ?? ll?.w ?? '';
    $m('.pl-phase').textContent = `${st.tag ? st.tag + ' · ' : ''}Set ${st.set} of ${st.sets}`; $m('.pl-phase').className = 'pl-phase';
    $m('.pl-mid').innerHTML = `<div class="pl-reps">${esc(String(st.e.reps))}${/s$/.test(String(st.e.reps)) || st.e.reps === 'max' ? '' : ' reps'}</div>${st.e.note ? `<div class="small muted" style="text-align:center">${esc(st.e.note)}</div>` : ''}${st.e.slot === 'lowback' ? '<div class="small" style="text-align:center;color:var(--accent-strong)">🛡️ Back care · no pain, stop if it hurts</div>' : ''}
      ${/s$/.test(String(st.e.reps)) || !String(st.e.v).startsWith('gy') ? `<div class="pl-log"><label style="flex:1"><input id="pl-r" class="input" inputmode="numeric" value="${esc(String(st.e.reps).split('–').pop().replace(/\D/g, '') || '')}" placeholder="reps"><small>reps done</small></label></div>` : `<div class="pl-log"><button class="cbtn sm" data-a="plWm" data-v="-2.5">−</button><label><input id="pl-w" class="input" inputmode="decimal" value="${wv}" placeholder="kg"><small>weight (kg)</small></label><button class="cbtn sm" data-a="plWm" data-v="2.5">+</button><label><input id="pl-r" class="input" inputmode="numeric" value="${esc(String(st.e.reps).split('–').pop().replace(/\D/g, '') || '')}" placeholder="reps"><small>reps done</small></label></div>`}
      ${ll ? `<div class="small muted" style="text-align:center;margin-top:6px">Last time: ${ll.w} kg × ${esc(String(ll.reps || ''))} · ${relDay(ll.date)}</div>` : ''}`;
    $m('.pl-next').innerHTML = st.e.alts?.length ? `<button class="chip" data-a="plSwap">🔄 Busy? Swap exercise</button>` : '';
    $m('.pl-ctrl').innerHTML = `<button class="iconbtn big" data-a="plPrev" aria-label="Previous">⏮</button><button class="btn pl-done-btn" data-a="plSetDone">${I.check} Set done</button><button class="iconbtn big" data-a="plNext" aria-label="Skip">⏭</button>`;
    buzz();
  }
  function done() {
    clearInterval(iv); $m('.pl-bar i').style.width = '100%';
    $m('.pl-media').innerHTML = `<div class="pl-done">🎉</div>`; $m('.pl-phase').textContent = 'Complete'; $m('.pl-title').textContent = 'Well done 🌿'; $m('.pl-mid').innerHTML = lifts.length ? `<div class="small muted" style="text-align:center">${lifts.length} sets logged</div>` : ''; $m('.pl-next').textContent = 'Take a moment to notice how you feel.';
    $m('.pl-ctrl').innerHTML = `<button class="btn" data-a="plFinish">${I.check} Save &amp; finish</button>`;
  }
  let saved = false;
  function finish() {
    if (!saved) {
      saved = true; const mins = Math.max(5, Math.round((Date.now() - t0) / 60000)), k = TODAY(), stretch = /stretch/i.test(s.title);
      if (stretch) S.mobilityLog.push({ id: uid(), date: k, rid: 'plan', name: s.title, mins, prog: s.oneday ? 'oneday' : (meta?.kind || 'plan') });
      else S.workoutLog.push({ id: uid(), date: k, wid: 'plan', name: s.title, mins, prog: s.oneday ? 'oneday' : (meta?.kind || 'plan') });
      S.moves.push({ id: uid(), date: k, type: stretch ? 'stretch' : 'strength', mins, label: s.title });
      save(); confetti();
    }
    closeFull(); render(); toast('Workout saved ✓');
  }
  iv = setInterval(() => { const st = q[i]; if (paused || !st || st.t === 'set') return; if (left > 0) { left--; paint(); if (left <= 3 && left > 0) buzz(); } if (!left) go2(i + 1); }, 1000);
  go2(0);
}
function startPlanned(o) {
  if (!o || o.rest) return toast('Rest day — enjoy it 🌿');
  if (o.legacy) return runProgram(o.legacy);
  runSession(o.session, curPlan());
}
function sessionPreview(s, k) {
  openSheet(esc(s.title), `<p class="small muted" style="margin-top:-6px">~${sessionMins(s)} min · ${s.mode === 'timed' ? `${s.rounds} round${s.rounds > 1 ? 's' : ''} · ${s.work}s work / ${s.rest}s rest` : `${s.items.length} exercises · tap one to see your weights`}${s.finisher ? ' + finisher' : ''}</p>
    <div class="exlist">${s.items.map((e, i) => `<button class="exrow exbtn" data-a="exInfo" data-n="${esc(e.n)}" data-v="${esc(e.v)}">${evbox(e, 'vthumb xs', 0)}<div class="body"><div class="t">${i + 1}. ${esc(e.n)}${e.slot === 'lowback' ? ' 🛡️' : ''}</div><div class="small muted">${s.mode === 'timed' ? s.work + ' s' : `${e.sets} × ${esc(String(e.reps))}${e.note ? ' · ' + esc(e.note) : ''}`}${s.mode !== 'timed' && lastLift(e.n) ? ` · last ${lastLift(e.n).w} kg` : ''}</div></div></button>`).join('')}
    ${s.finisher ? `<div class="eyebrow" style="margin:12px 0 6px">Finisher · ${s.finisher.rounds} rounds · 40 s / 20 s</div>${s.finisher.items.map(e => `<div class="exrow">${evbox(e, 'vthumb xs', 0)}<div class="body"><div class="t">${esc(e.n)}</div></div></div>`).join('')}` : ''}</div>
    <button class="btn" style="margin-top:14px" data-a="go">${I.play} Start this workout</button>`, { go() { closeSheet(); runSession(s, curPlan()); }, exInfo(el) { exSheet(el.dataset.n, el.dataset.v); } });
}

/* ---------- exercise sheet: video, weight history chart, log a set without the player ---------- */
function liftChart(n, v) {
  const L = (S.lifts || []).filter(x => x.w != null && (x.n === n || liftId(x.n, x.v) === liftId(n, v))), by = {};
  L.forEach(x => { by[x.date] = Math.max(by[x.date] ?? 0, +x.w); });
  const pts = Object.keys(by).sort().slice(-12).map(k => [k, by[k]]);
  if (pts.length < 2) return pts.length ? `<p class="small muted" style="margin:6px 0 0">One session logged — the chart appears after your second.</p>` : '';
  const W = 320, H = 120, P = 22, ys = pts.map(p => p[1]), lo = Math.min(...ys), hi = Math.max(...ys), rg = hi - lo || 1;
  const X = i => P + i * (W - 2 * P) / (pts.length - 1), Y = v => H - P - (v - lo) / rg * (H - 2 * P);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" class="liftchart" role="img" aria-label="Best weight per session">
    <path d="${line}" fill="none" stroke="var(--accent-strong)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${pts.map((p, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="3.5" fill="var(--accent-strong)"/>`).join('')}
    <text x="${X(0)}" y="${H - 4}" font-size="10" fill="var(--muted)">${fmt(pts[0][0], { day: 'numeric', month: 'short' })}</text>
    <text x="${X(pts.length - 1)}" y="${H - 4}" font-size="10" fill="var(--muted)" text-anchor="end">${fmt(pts[pts.length - 1][0], { day: 'numeric', month: 'short' })}</text>
    <text x="${X(pts.length - 1)}" y="${Y(pts[pts.length - 1][1]) - 8}" font-size="11" font-weight="600" fill="var(--ink)" text-anchor="end">${pts[pts.length - 1][1]} kg</text></svg>`;
}
function exSheet(n, v) {
  const e = { n, v: v || 'gy:' + vNorm(n) };
  const paint = () => {
    const L = (S.lifts || []).filter(x => x.w != null && (x.n === n || liftId(x.n, x.v) === liftId(n, v))), by = {};
    L.forEach(x => (by[x.date] = by[x.date] || []).push(x));
    const dates = Object.keys(by).sort().reverse().slice(0, 8), best = L.length ? Math.max(...L.map(x => +x.w)) : null, ll = lastLift(n);
    return `${evbox(e, 'pl-vid sheetvid', 1)}
      <div class="exstats"><div><b>${ll ? ll.w + ' kg' : '–'}</b><small>last</small></div><div><b>${best != null ? best + ' kg' : '–'}</b><small>best</small></div><div><b>${dates.length ? Object.keys(by).length : 0}</b><small>sessions</small></div></div>
      ${liftChart(n, e.v)}
      <div class="eyebrow" style="margin:14px 2px 8px">Log a set</div>
      <div class="pl-log" style="justify-content:flex-start"><button class="cbtn sm" data-a="exWm" data-v="-2.5">−</button><label><input id="ex-w" class="input" inputmode="decimal" value="${ll?.w ?? ''}" placeholder="kg"><small>weight (kg)</small></label><button class="cbtn sm" data-a="exWm" data-v="2.5">+</button><label><input id="ex-r" class="input" inputmode="numeric" value="${esc(String(ll?.reps || ''))}" placeholder="reps"><small>reps</small></label></div>
      <button class="btn" style="margin-top:10px" data-a="exLog">${I.check} Save set</button>
      ${dates.length ? `<div class="eyebrow" style="margin:16px 2px 6px">History</div>` + listCard(dates.map(k => `<div class="item"><div class="body"><div class="t">${fmt(k, { weekday: 'short', day: 'numeric', month: 'short' })}</div><div class="m">${by[k].map(x => `${x.w} kg × ${esc(String(x.reps || '–'))}`).join(' · ')}</div></div><button class="iconbtn" data-a="exDelDay" data-d="${k}" aria-label="Delete this day">${I.x || '×'}</button></div>`).join('')) : '<p class="small muted" style="margin-top:12px">No weights yet — log one above or during a workout.</p>'}`;
  };
  const refresh = () => { const b = $('.sheet .sheet-body') || $('.sheet'); const host = $('.js-exs'); if (host) host.innerHTML = paint(); };
  openSheet(n, `<div class="js-exs">${paint()}</div>`, {
    exWm(el) { const inp = $('#ex-w'); const x = parseFloat(String(inp.value || '0').replace(',', '.')) || 0; inp.value = Math.max(0, Math.round((x + +el.dataset.v) * 10) / 10); },
    exLog() { const w = parseFloat(String(val('#ex-w')).replace(',', '.')), r = val('#ex-r'); if (isNaN(w)) return toast('Add the weight first'); const k = TODAY(), set = (S.lifts || []).filter(x => x.n === n && x.date === k).length + 1; S.lifts = (S.lifts || []).concat([{ date: k, n, v: v || '', set, w, reps: r }]); save(); refresh(); buzz(); toast(`Set ${set} saved · ${w} kg ✓`); },
    exDelDay(el) { const d = el.dataset.d; S.lifts = (S.lifts || []).filter(x => !(x.n === n && x.date === d)); save(); refresh(); toast('Deleted'); },
  });
}

/* ---------- plan picker (remembers your choice) ---------- */
const WZ_Q = {
  kind: ['Where will you train?', [['home', '🏠 Home'], ['gym', '🏋️ Gym'], ['pg', '⭐ Personalized (G)'], ['pm', '💫 Personalized (M)']]],
  home: ['Which home plan?', [['home-compound', 'Compound · full body'], ['home-bands', 'Elastic bands'], ['reset4', 'RESET classic · 4 weeks']]],
  goal: ['Your goal', [['lose', '🔥 Lose weight'], ['build', '💪 Build muscle']]],
  days: ['Days per week', [['2', '2 days'], ['3', '3 days'], ['4', '4 days'], ['5', '5 days'], ['6', '6 days']]],
  cdays: ['How often?', [['1', '1 day · travel / any day'], ['2', '2 days a week'], ['3', '3 days a week']]],
  weeks: ['Program length', [['1', '1 week'], ['2', '2 weeks'], ['4', '4 weeks'], ['8', '8 weeks'], ['12', '12 weeks'], ['26', '6 months'], ['52', '1 year']]],
  level: ['Your level', [['beginner', 'Beginner'], ['intermediate', 'Intermediate'], ['advanced', 'Advanced'], ['master', '🏆 Anatoly']]],
  plen: ['How long?', [['4w', '4 weeks'], ['8w', '8 weeks'], ['12w', '12 weeks'], ['180d', '180 days'], ['360d', '360 days']]],
  place: ['Where?', [['home', '🏠 Home'], ['gym', '🏋️ Gym']]],
  mins: ['How long?', [['30', '30 min'], ['45', '45 min'], ['60', '60 min']]],
  len: ['Plan type', [['day', 'Daily routine'], ['week', '1 week'], ['4w', '4 weeks'], ['8w', '8 weeks']]],
  focus: ['Today’s focus', [['upper', 'Upper body'], ['lower', 'Lower body'], ['full', 'Full body']]],
  pdays: ['Days per week', [['3', '3 · U L F'], ['4', '4 · U L F Core'], ['5', '5 · U L F Core F'], ['6', '6 · U L F U L F']]],
};
const WZ_HINT = {
  plen: '180 & 360 days level up by themselves every 3 months and rotate exercises every 4 weeks.',
  level: 'Every gym day keeps legs lighter and adds lower-back care and extra arms. Anatoly = your powerbuilding program.',
};
function wzFlow(w) {
  const f = ['kind'];
  if (w.kind === 'home') { f.push('home'); if (w.home === 'home-bands') f.push('days', 'weeks'); if (w.home === 'home-compound') f.push('cdays'); }
  if (w.kind === 'gym') { f.push('goal'); if (w.goal) f.push('days', 'weeks'); }
  if (w.kind === 'pg') { f.push('level'); if (w.level && w.level !== 'master') f.push('plen'); }
  if (w.kind === 'pm') { f.push('place', 'mins', 'len'); if (w.len === 'day') f.push('focus'); else if (w.len) f.push('pdays'); }
  return f;
}
const wzReady = w => wzFlow(w).every(q => w[q]);
function wzToPlan(w) {
  const start = mondayOf(TODAY());
  if (w.kind === 'home') return w.home === 'home-bands' ? { kind: 'home-bands', days: +w.days, weeks: +w.weeks, start } : w.home === 'home-compound' ? { kind: 'home-compound', days: +w.cdays, start } : { kind: 'reset4', start };
  if (w.kind === 'gym') return { kind: 'gym', goal: w.goal, days: +w.days, weeks: +w.weeks, start };
  if (w.kind === 'pg') return w.level === 'master' ? { kind: 'pg', level: 'master', start } : { kind: 'pg', level: w.level, len: w.plen, start };
  return { kind: 'pm', place: w.place, mins: +w.mins, len: w.len, focus: w.len === 'day' ? w.focus : '', days: w.len === 'day' ? 7 : +w.pdays, start };
}
const masterImportCard = () => `<section class="card"><div class="h3" style="margin-bottom:4px">Anatoly is inside RESET DATA</div><p class="small muted" style="margin:0 0 10px">Import <b>RESET DATA.zip</b> once — the videos and Anatoly load together. Nothing else to import.</p><label class="btn soft" style="cursor:pointer">📥 Import RESET DATA.zip<input type="file" id="vidImport" hidden></label></section>`;
function wizardHTML() {
  const w = ui.wz || (ui.wz = {});
  const flow = wzFlow(w);
  let out = `<section class="card tint-accent"><div class="h3" style="margin-bottom:4px">Choose your plan</div><p class="small" style="margin:0;color:var(--ink2)">Pick once — RESET remembers it and shows today’s workout on Home every day.</p></section>`;
  for (const qk of flow) {
    const [label, opts] = WZ_Q[qk];
    out += `<div class="wzq"><div class="eyebrow" style="margin:0 2px 8px">${label}</div><div class="wzopts ${opts.length > 3 ? 'four' : ''}">${opts.map(([v, l]) => `<button class="wzopt ${w[qk] === v ? 'on' : ''}" data-a="wzPick" data-q="${qk}" data-v="${v}">${l}</button>`).join('')}</div>${WZ_HINT[qk] && w.kind === 'pg' ? `<p class="small muted" style="margin:8px 2px 0">${WZ_HINT[qk]}</p>` : ''}</div>`;
    if (!w[qk]) break;
  }
  if (w.kind === 'pg' && w.level === 'master' && !S.customPrograms?.anatoly) out += masterImportCard();
  if (wzReady(w)) {
    const p = wzToPlan(w), first = planOn(p, TODAY());
    out += `<section class="card"><div class="eyebrow">Your plan</div><div class="h3" style="margin:4px 0 2px">${esc(planLabel(p))}</div><div class="small muted">${first?.rest ? 'Today is a rest day — your first workout appears on Home on your next training day.' : first?.session ? 'Today: ' + esc(first.session.title) : ''}</div>${planWeekPreview(p)}<button class="btn" style="margin-top:12px" data-a="wzSave">Start this plan</button></section>`;
  }
  if (curPlan()) out += `<button class="btn ghost" data-a="wzCancel">Keep my current plan</button>`;
  return out;
}
function planWeekPreview(p) {
  const mon = mondayOf(TODAY());
  const rows = Array.from({ length: 7 }, (_, i) => addD(mon, i)).map(k => ({ k, o: planOn(p, k) })).filter(x => x.o && !x.o.rest && x.o.session);
  if (!rows.length || p.len === 'day') return '';
  return `<div class="wkprev">${rows.map(({ k, o }) => `<div><b>${DAY_LETTER[dow(k)]}</b><span>${esc(o.session.title)}</span></div>`).join('')}</div>`;
}
Object.assign(A, {
  wzPick(el) { const w = ui.wz || (ui.wz = {}); const q = el.dataset.q; w[q] = el.dataset.v; Object.keys(w).forEach(k => { if (!wzFlow(w).includes(k)) delete w[k]; }); render(); },
  wzSave() { const p = wzToPlan(ui.wz || {}); S.profile.wplan = p; S.profile.lightWk = null; ui.wz = null; ui.wzOpen = false; commit(); toast('Plan saved — see Today on Home ✓'); },
  wzCancel() { ui.wz = null; ui.wzOpen = false; render(); },
  wzChange() { ui.wzOpen = true; ui.wz = {}; render(); },
  planStart() { startPlanned(planToday()); },
  planDay(el) { const o = planOn(curPlan(), el.dataset.d); if (o?.legacy) return runProgram(o.legacy); if (o?.session) sessionPreview(o.session, el.dataset.d); },
  exInfo(el) { exSheet(el.dataset.n, el.dataset.v); },
  lightWeek() { const p = curPlan(), wk = lightKey(p, mondayOf(TODAY())); S.profile.lightWk = S.profile.lightWk === wk ? null : wk; commit(); toast(S.profile.lightWk ? '🌿 Lighter week on — fewer sets, no finisher' : 'Back to the normal week 💪'); },
  quickCompound(el) { const c = COMPOUND[el.dataset.k]; sessionPreview(timedSession(c.name + ' · travel', c.items)); },
});
function planStatus(p, o) {
  const st = o.st || {}, bits = [];
  if (o.weeks > 1) bits.push(`Week ${o.week} of ${o.weeks}`);
  if (o.round > 1) bits.push(`Round ${o.round}`);
  if (st.phase) bits.push(st.phase);
  if (p.kind === 'pg' && st.level && p.level !== 'master') bits.push(capF(st.level) + (st.level !== p.level ? ' ⬆︎' : ''));
  return bits.join(' · ') || 'Every week';
}
const canLighten = (p, o) => o.st && !o.st.fixedLight && ((p.kind === 'pg' && p.level !== 'master' && o.st.L > 0) || p.kind === 'gym' || p.kind === 'home-bands');
function planScreen() {
  const p = curPlan();
  if (!p || ui.wzOpen) return wizardHTML() + (ui.cw ? '' : videoSettingsHTML());
  const t = TODAY(), o = planOn(p, t), mon = mondayOf(t), dn = sessionDone(t);
  const week = Array.from({ length: 7 }, (_, i) => addD(mon, i)).map(k => ({ k, o: planOn(p, k) }));
  const letter = q => q.session.tag || q.session.title.match(/\b([A-H])\b/)?.[1] || q.session.title[0];
  let out = `<section class="card prog-hero"><div class="row"><span class="eyebrow">${esc(planStatus(p, o))}</span><span class="spacer"></span><button class="link" data-a="wzChange">Change plan</button></div>
    <div class="small muted" style="margin-top:4px">${esc(planLabel(p))}</div>
    <div class="h2" style="margin:10px 0 2px">${o.rest ? (o.missing ? 'Load your Anatoly file' : 'Rest day 🌿') : esc(o.session.title)}</div>
    <div class="small muted">${o.rest ? (o.missing ? 'Import your Exercises Videos zip below — the Anatoly program comes inside it.' : 'Recovery is part of the plan. Walk, stretch gently or simply rest.') : o.legacy ? '' : `~${sessionMins(o.session)} min`}</div>
    ${!o.rest ? `<button class="btn" style="margin-top:14px" data-a="planStart">${I.play} ${dn ? 'Do it again' : 'Start'}</button>${dn ? '<div class="small" style="margin-top:8px;color:var(--accent-strong);font-weight:600;text-align:center">✓ Done today</div>' : ''}` : ''}
    ${o.st?.fixedLight ? '<div class="small" style="margin-top:10px;color:var(--accent-strong);text-align:center">🌿 Planned lighter week — let your body recover</div>' : canLighten(p, o) ? `<button class="btn ${o.st.light ? 'soft' : 'ghost'}" style="margin-top:8px" data-a="lightWeek">🌿 ${o.st.light ? 'Lighter week is on · tap to undo' : 'Lighter week'}</button>` : ''}</section>
    <div class="weekstrip">${week.map(({ k, o: q }) => `<button class="wsd ${k === t ? 'today' : ''} ${sessionDone(k) ? 'ok' : ''}" ${q && !q.rest ? `data-a="planDay" data-d="${k}"` : ''}><small>${DAY_LETTER[dow(k)]}</small><b>${q && !q.rest ? esc(letter(q)) : '–'}</b>${sessionDone(k) ? '<i>✓</i>' : ''}</button>`).join('')}</div>`;
  if (o.missing) out += masterImportCard();
  if (!o.rest && !o.legacy) {
    const s = o.session;
    out += sectionT('Today’s exercises', `<span class="small muted">${s.items.length}</span>`) + `<div class="exgrid">${s.items.map((e, i) => `<button class="excard" data-a="exInfo" data-n="${esc(e.n)}" data-v="${esc(e.v)}">${evbox(e, 'vthumb', 0)}<span class="exn"><b>${i + 1}</b> ${esc(e.n)}${e.slot === 'lowback' ? ' 🛡️' : ''}<em>${s.mode === 'timed' ? ` · ${s.work}s` : ` · ${e.sets}×${esc(String(e.reps))}`}</em></span></button>`).join('')}</div>`;
    if (s.finisher) out += `<p class="small muted" style="margin:-6px 2px 16px">+ Finisher: ${s.finisher.items.map(e => esc(e.n)).join(' & ')} · ${s.finisher.rounds} rounds</p>`;
  }
  out += sectionT('This week') + listCard(week.filter(x => x.o && !x.o.rest).map(({ k, o: q }) => `<button class="nrow" data-a="planDay" data-d="${k}"><span class="ni">${sessionDone(k) ? '✅' : DAY_LETTER[dow(k)]}</span><span class="body"><span class="t">${esc(q.session.title)}</span><span class="m">${fmt(k, { weekday: 'long' })}${q.legacy ? '' : ' · ~' + sessionMins(q.session) + ' min'}</span></span><span class="chev">${I.right}</span></button>`).join('') || `<div class="item"><div class="body"><div class="t">No sessions this week</div></div></div>`);
  if ((S.lifts || []).length) {
    const names = [...new Set(S.lifts.filter(x => x.w != null).map(x => x.n).reverse())].slice(0, 10);
    out += sectionT('Your weights', '<span class="small muted">tap for history</span>') + listCard(names.map(n => { const L = S.lifts.filter(x => x.n === n && x.w != null), last = L[L.length - 1], best = Math.max(...L.map(x => +x.w)); return `<button class="nrow" data-a="exInfo" data-n="${esc(n)}"><span class="body"><span class="t">${esc(n)}</span><span class="m">Last ${last.w} kg × ${esc(String(last.reps || ''))} · best ${best} kg</span></span><span class="chev">${I.right}</span></button>`; }).join(''));
  }
  out += oneDayCardHTML();
  return out + videoSettingsHTML();
}
function videoSettingsHTML() {
  vKeys().then(ks => { const e = $('.js-vcount'); if (e) { const g = [...ks].filter(k => k.startsWith('gy:')).length; e.textContent = (ks.size ? `${ks.size} videos on this device${g ? ` (${g} gym)` : ''}.` : 'No videos yet — import your Exercises Videos zip.') + (S.customPrograms?.anatoly ? ' Anatoly ✓' : ''); } });
  return sectionT('Videos & files') + `<section class="card"><p class="small muted js-vcount" style="margin:0 0 12px">Checking…</p>
    <label class="btn soft" style="cursor:pointer">🎬 Import videos (.zip) or program file<input type="file" id="vidImport" multiple hidden></label>
    <button class="btn ghost" style="margin-top:8px" data-a="progVidClear">Remove videos from this device</button>
    <p class="small muted" style="margin:12px 0 0">Your zip can contain your Exercises Videos zip (all folders + the Anatoly program inside). Importing again replaces the old videos. Everything stays private on this phone.</p></section>`;
}
/* import: program json — on its own or inside the videos zip */
const _importVideoFiles = importVideoFiles;
async function importProgramJSON(text) {
  try { const d = JSON.parse(text); if (d.resetProgram && Array.isArray(d.weeks)) { S.customPrograms = S.customPrograms || {}; S.customPrograms[d.resetProgram] = d; _wkCache.clear(); commit(); return true; } } catch (e) { }
  return false;
}
/* Android often hands files over without their extension — recognise them by content */
async function sniffFile(f) {
  try {
    const h = new Uint8Array(await f.slice(0, 4).arrayBuffer()), nm = f.name || 'file', ext = (nm.split('.').pop() || '').toLowerCase();
    if (h[0] === 0x50 && h[1] === 0x4B && ext !== 'zip') return new File([f], nm + '.zip', { type: 'application/zip' });
    if (h[0] === 0x7B && ext !== 'json') return new File([f], nm + '.json', { type: 'application/json' });
    if (!VTYPES[ext] && /^video\//.test(f.type || '')) return new File([f], nm + '.' + ((f.type.split('/')[1] || 'mp4').replace('quicktime', 'mov')), { type: f.type });
    if (!VTYPES[ext] && h[0] === 0x47 && h[1] === 0x49 && h[2] === 0x46) return new File([f], nm + '.gif', { type: 'image/gif' });
  } catch (e) { }
  return f;
}
importVideoFiles = async function (files) {
  /* one pass: progress shows at once, the zip is opened only once, errors are shown */
  openSheet('Importing videos', `<div class="small muted" id="imp-msg">Reading ${files.length} file${files.length > 1 ? 's' : ''}…</div><div style="margin-top:12px">${pbar(0)}</div><p class="small muted" style="margin-top:14px">Keep RESET open until it finishes — about 1–3 minutes.</p>`);
  const msg = t => { const m = $('#imp-msg'); if (m) m.textContent = t; }, bar = p => { const x = $('.sheet .bar i'); if (x) x.style.width = Math.round(p * 100) + '%'; };
  let n = 0, prog = 0, batch = [];
  const flush = async () => { if (batch.length) { await vPut(batch); batch = []; } };
  try {
    files = await Promise.all(files.map(sniffFile));
    msg(files.map(f => `${f.name} · ${(f.size / 1048576).toFixed(1)} MB`).join(', '));
    for (const f of files) {
      const ext = (f.name.split('.').pop() || '').toLowerCase();
      if (ext === 'json') { if (await importProgramJSON(await f.text())) prog++; continue; }
      if (ext === 'zip') {
        msg('Opening ' + f.name + '…'); await loadZip();
        if (typeof JSZip === 'undefined') throw new Error('zip reader did not load — check internet and reopen RESET');
        const z = await JSZip.loadAsync(await f.arrayBuffer());
        const all = Object.values(z.files).filter(e => !e.dir && !/__MACOSX|\/\._|^\._/.test(e.name));
        for (const e of all) if (/\.json$/i.test(e.name) && await importProgramJSON(await e.async('string'))) prog++;
        const ents = all.filter(e => VTYPES[(e.name.split('.').pop() || '').toLowerCase()]);
        if (!ents.length) msg('No videos inside ' + f.name);
        if (ents.length > 50) { msg('Replacing old videos…'); await vClear(); if (window.vcatReset) vcatReset(); }
        for (let i = 0; i < ents.length; i++) {
          const e = ents[i], x = e.name.split('.').pop().toLowerCase();
          const blob = await e.async('blob');
          batch.push([keyForPath(e.name), new Blob([blob], { type: VTYPES[x] }), VTYPES[x]]); n++;
          if (batch.length >= 10) await flush();
          msg(`Saving ${i + 1} of ${ents.length}…`); bar((i + 1) / ents.length);
        }
      } else if (VTYPES[ext]) { batch.push([keyForPath((f.webkitRelativePath || '') + '/' + f.name), f, VTYPES[ext]]); n++; bar(n / files.length); }
    }
    await flush();
    closeSheet(); S.profile.videosAt = new Date().toISOString(); commit();
    toast(n ? `${n} exercise videos ready 🎬${prog ? ' · Anatoly ✓' : ''}` : prog ? '🏆 Anatoly program loaded ✓' : 'No videos found — pick RESET DATA.zip');
  } catch (e) {
    console.warn(e);
    openSheet('Import failed', `<p class="small">${esc(String(e && (e.message || e.name) || e))}</p><p class="small muted">Send Claude a screenshot of this message.</p>`);
  }
};

/* ---------- Home: Today's workout follows the saved plan ---------- */
HOME_RENDER.program = () => {
  const p = curPlan();
  if (!p) return `<section class="card prog-home"><button class="feature" data-a="go" data-to="health/workout"><span class="ic" style="background:var(--accent-soft);font-size:24px">🏋️</span><span class="body"><span class="h3">Choose your workout plan</span><span class="small muted">Home, gym or personalized — pick once, then today’s workout shows here.</span></span></button></section>`;
  const t = TODAY(), o = planOn(p, t), dn = sessionDone(t);
  if (o.rest) { let nx = null; for (let i = 1; i <= 7 && !nx; i++) { const q = planOn(p, addD(t, i)); if (q && !q.rest) nx = q.session.title; } return `<section class="card prog-home rest"><div class="row"><span class="pic">🌿</span><div class="body" style="flex:1"><div class="eyebrow">${o.weeks > 1 ? `Week ${o.week}/${o.weeks}` : 'Today'}</div><div class="h3">${o.missing ? 'Load your Anatoly file' : 'Rest day'}</div><div class="small muted">${o.missing ? 'Workout Planner › Import your videos zip' : nx ? 'Next: ' + esc(nx) : 'Recover and enjoy.'}</div></div></div></section>`; }
  const s = o.session, items = s.items || [];
  return `<section class="card prog-home"><div class="row" style="align-items:flex-start"><div class="body" style="flex:1"><div class="eyebrow">Today’s workout${o.weeks > 1 ? ` · Week ${o.week}/${o.weeks}` : ''}</div><div class="h2" style="margin:4px 0 2px">${esc(s.title)}</div><div class="small muted">${o.legacy ? '' : `${items.length} exercises · ~${sessionMins(s)} min`}</div></div>${dn ? '<span class="tag">✓ Done</span>' : ''}</div>
    ${items.length ? `<div class="thumbrow">${items.slice(0, 4).map(e => evbox(e, 'vthumb sm', 0)).join('')}<button class="more" data-a="go" data-to="health/workout">${items.length > 4 ? '+' + (items.length - 4) : '›'}</button></div>` : ''}
    <button class="btn ${dn ? 'soft' : ''}" style="margin-top:12px" data-a="planStart">${I.play} ${dn ? 'Do it again' : 'Start workout'}</button></section>`;
};
/* remove the Steps card */
delete HOME_CARDS.health;
{ const i = DEFAULT_HOME.findIndex(x => x[0] === 'health'); if (i >= 0) DEFAULT_HOME.splice(i, 1); }

(function v11migrate() {
  if ((S.v || 10) < 11) {
    if (Array.isArray(S.profile.home)) S.profile.home = S.profile.home.filter(x => x[0] !== 'health' && x[0] !== 'steps');
    S.lifts = S.lifts || []; S.customPrograms = S.customPrograms || {};
    S.v = 11; save();
  }
})();
(function v12migrate() {
  if ((S.v || 11) < 13) {
    S.lifts = S.lifts || []; S.customPrograms = S.customPrograms || {};
    const p = S.profile.wplan;
    if (p) {
      if (p.kind === 'anatoly') { S.profile.wplan = { kind: 'pg', level: 'master', start: p.start }; }
      else if (p.kind === 'pg' && p.level !== 'master' && !p.len) p.len = '8w';
      else if (p.kind === 'pm' && p.len !== 'day') { p.focus = ''; if (!PM_SPLIT[+p.days]) p.days = 3; }
      else if (p.kind === 'home-bands' && !p.weeks) p.weeks = 4;
    }
    S.v = 13; save();
  }
})();

/* =========================================================
   v13 — DIETA tab · Lunch/Snack/Dinner plan · auto shopping list
   ========================================================= */
const MP_SLOTS = [['lunch', 'Lunch'], ['snack', 'Snack'], ['dinner', 'Dinner']];
const dietOK = () => !!(window.RK_DATA && window.DIET_DATA);
const dietArtCat = r => r.cat === 'Snack' ? (/Smoothie|Cooler/.test(r.title) ? 'Smoothies' : 'Breakfast') : r.cat;
/* which recipes appear in each meal's dropdown */
function mpOptions(slot) {
  const R = (window.RK_DATA || []).filter(r => slot === 'snack' ? r.cat === 'Smoothies' : r.cat === (slot === 'lunch' ? 'Lunch' : 'Dinner')).map(r => r.title).sort();
  const Dd = (window.DIET_DATA || []).filter(r => r.cat.toLowerCase() === slot).map(r => r.title).sort();
  const M = (S.recipes || []).map(r => r.name).filter(Boolean).sort();
  return { R, D: Dd, M };
}
function mpSelect(d, slot, label, cur) {
  const o = mpOptions(slot), all = new Set([...o.R, ...o.D, ...o.M]);
  const opt = (v, pre) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${pre} · ${esc(v)}</option>`;
  return `<select class="mini-input mpsel ${cur ? 'set' : ''}" data-save="mplan:${d}:${slot}" aria-label="${label}">
    <option value="">${label}…</option>
    ${cur && !all.has(cur) ? `<option value="${esc(cur)}" selected>✏️ ${esc(cur)}</option>` : ''}
    ${o.D.length ? `<optgroup label="D · Dieta">${o.D.map(v => opt(v, 'D')).join('')}</optgroup>` : ''}
    ${o.R.length ? `<optgroup label="R · Recipes">${o.R.map(v => opt(v, 'R')).join('')}</optgroup>` : ''}
    ${o.M.length ? `<optgroup label="My recipes">${o.M.map(v => opt(v, 'M')).join('')}</optgroup>` : ''}
  </select>`;
}

/* ---------- ingredient parser: turns every recipe line into amount + unit + item ---------- */
const ING_FR = { '½': .5, '¼': .25, '¾': .75, '⅓': 1 / 3, '⅔': 2 / 3 };
const ingNum = s => { s = String(s); const m = /^(\d+)([½¼¾⅓⅔])$/.exec(s); if (m) return +m[1] + ING_FR[m[2]]; if (ING_FR[s]) return ING_FR[s]; if (/^\d+\/\d+$/.test(s)) { const [a, b] = s.split('/'); return a / b; } return parseFloat(s); };
const ING_DROP = /\b(of choice|to serve|optional|fresh|chopped|diced|sliced|halved|grated|finely|roughly|thinly|crushed|minced|cooked|ripe|large|small|medium|drizzle|light)\b/gi;
const ING_ALIAS = { 'almond drink': 'almond milk', 'unsweetened almond milk': 'almond milk', 'cocoa powder': 'cacao powder', 'garlic': 'garlic clove', 'garlic cloves': 'garlic clove', 'eggs': 'egg' };
function ingClean(t, counted) {
  let x = t.toLowerCase().replace(/\(.*?\)/g, '').split(',')[0].replace(ING_DROP, '').replace(/\s+/g, ' ').trim();
  x = x.replace(/^(of|a|some)\s+/, '');
  x = x.replace(/(tomato|potato)es$/, '$1');
  x = ING_ALIAS[x] || x;
  if (counted || !/\d/.test(t)) x = x.replace(/(cloves|eggs|carrots|peppers|onions|bananas|pears|apples|lemons|limes|slices|tortillas|courgettes|mushrooms|leaves|fillets|breasts|thighs|avocados|oranges|kiwis|cucumbers|wraps|figs|dates|sprigs|sticks|spears)$/, m => m === 'leaves' ? 'leaf' : m.slice(0, -1));
  return x;
}
function ingParse(line) {
  let x = String(line).trim(), m;
  if ((m = /^(.+?)\s*\((\d+(?:\.\d+)?)\s*(g|ml|tbsp|tsp)\)$/i.exec(x))) x = `${m[2]} ${m[3]} ${m[1]}`;
  if ((m = /^handful of (.+)$/i.exec(x))) x = '30 g ' + m[1];
  if ((m = /^(?:squeeze|juice) of (?:([\d½¼¾]+) )?(lemon|lime)$/i.exec(x))) x = (m[1] || '¼') + ' ' + m[2];
  if (/^(squeeze of|juice of)/i.test(x)) x = x.replace(/^(squeeze of|juice of)\s*/i, '');
  if ((m = /^few raspberries$/i.exec(x))) x = '30 g raspberries';
  x = x.replace(/^(pinch of|few drops|few|large bunch of|bunch of|spray of|splash of)\s+/i, '');
  if ((m = /^(\d+[½¼¾⅓⅔]|\d+(?:\.\d+)?|[½¼¾⅓⅔]|\d+\/\d+)\s*(kg|g|ml|l|tsp|tbsp|cm)?\s+(.+)$/i.exec(x))) {
    let q = ingNum(m[1]), u = (m[2] || '').toLowerCase(), rest = m[3];
    if (u === 'kg') { q *= 1000; u = 'g'; } if (u === 'l') { q *= 1000; u = 'ml'; }
    if (u === 'cm') return [{ q: null, u: '', item: ingClean(rest) }];
    const parts = (u === 'tsp' || u === 'tbsp') && /,|&/.test(rest) ? rest.split(/,|&/) : [rest];
    return parts.map(p => ({ q, u, item: ingClean(p, !u) })).filter(p => p.item && !/^(hot |cold |boiling )?water$/.test(p.item));
  }
  x = x.replace(/^(dressing|dipping|curry sauce|romesco|slaw|topping):\s*/i, '');
  return x.split(/,|&|\bor\b/).map(p => p.trim()).filter(Boolean).flatMap(p => /^\d|^[½¼¾]/.test(p) ? ingParse(p) : [{ q: null, u: '', item: ingClean(p) }]).map(p => p.item === 'pepper' && /salt/i.test(x) ? Object.assign(p, { item: 'black pepper' }) : p).filter(p => p.item && !/^(ice|(hot |cold |boiling )?water)$/.test(p.item));
}
const recipeByTitle = t => (window.DIET_DATA || []).find(r => r.title === t) || (window.RK_DATA || []).find(r => r.title === t) || (S.recipes || []).map(r => ({ title: r.name, ing: String(r.ing || '').split('\n').filter(s => s.trim()) })).find(r => r.title === t);
const fmtQ = q => { const w = Math.floor(q + 1e-9), f = q - w, fr = [[.25, '¼'], [.5, '½'], [.75, '¾']].find(([v]) => Math.abs(f - v) < .06); return fr ? (w ? w : '') + fr[1] : f < .06 ? String(w) : (Math.round(q * 10) / 10).toString(); };
/* sum every ingredient of the meals planned for 7 days starting at mon */
function weekShopping(mon) {
  const agg = new Map(), meals = [], unknown = [];
  for (let i = 0; i < 7; i++) {
    const p = S.mealPlan[addD(mon, i)] || {};
    for (const [slot] of MP_SLOTS.concat([['breakfast']])) {
      const t = p[slot]; if (!t) continue;
      const r = recipeByTitle(t); if (!r) { unknown.push(t); continue; }
      meals.push(t);
      r.ing.forEach(line => ingParse(line).forEach(({ q, u, item }) => {
        const key = item; const a = agg.get(key) || { item, amt: {}, n: 0 };
        if (q == null || isNaN(q)) a.n++; else a.amt[u] = (a.amt[u] || 0) + q;
        agg.set(key, a);
      }));
    }
  }
  const lines = [...agg.values()].sort((a, b) => a.item.localeCompare(b.item)).map(a => {
    const amts = Object.entries(a.amt).map(([u, q]) => u === 'g' || u === 'ml' ? `${q >= 1000 ? (Math.round(q / 100) / 10) + (u === 'g' ? ' kg' : ' l') : Math.round(q) + ' ' + u}` : u ? `${fmtQ(q)} ${u}` : fmtQ(q));
    const name = a.item[0].toUpperCase() + a.item.slice(1);
    return amts.length ? `${name} — ${amts.join(' + ')}` : `${name}${a.n > 1 ? ` (for ${a.n} meals)` : ''}`;
  });
  return { lines, meals, unknown };
}
function addWeekToShopping(mon) {
  if (!dietOK()) { needRK(); return toast('Loading recipes… try again in a second'); }
  const { lines, meals, unknown } = weekShopping(mon);
  if (!meals.length) return toast('No meals chosen for that week yet');
  S.shopping = S.shopping.filter(s => s.done || s.auto !== mon);
  lines.forEach(t => S.shopping.push({ id: uid(), text: t, done: false, auto: mon }));
  commit();
  toast(`🛒 ${lines.length} items from ${meals.length} meals${unknown.length ? ` · ${unknown.length} without recipe` : ''}`);
}

/* ---------- Meal Planner: Plan · Recipes · Dieta · Shopping ---------- */
hMeals = function () {
  const tabs = [['plan', 'Plan'], ['recipes', 'Recipes'], ['dieta', 'Dieta'], ['shopping', 'Shopping']];
  const tab = curTab('meals', tabs);
  const [h] = modHead('meals', 'Meal Planner', 'health', tabs);
  if (tab === 'recipes') return h + kitchenScreen();
  const t = TODAY(), thisMon = addD(t, -((dow(t) + 6) % 7));
  if (tab === 'plan') {
    const ready = needRK() && dietOK();
    const mon = ui.mpWeek || thisMon; ui.mpWeek = mon;
    const days = Array.from({ length: 7 }, (_, i) => addD(mon, i));
    const n = days.reduce((a, d) => a + MP_SLOTS.filter(([s]) => (S.mealPlan[d] || {})[s]).length, 0);
    return h + `<section class="card" style="padding:10px 14px"><div class="cal-head" style="margin:0"><button class="iconbtn" data-a="mpWeek" data-v="-7" aria-label="Previous week">${I.left}</button><div class="h3">${thisMon === mon ? 'This week' : mon === addD(thisMon, 7) ? 'Next week' : fmt(mon, { day: 'numeric', month: 'short' }) + ' – ' + fmt(days[6], { day: 'numeric', month: 'short' })}</div><button class="iconbtn" data-a="mpWeek" data-v="7" aria-label="Next week">${I.right}</button></div></section>`
      + (ready ? listCard(days.map(d => { const p = S.mealPlan[d] || {}; return `<div class="dayplan ${d === t ? 'today' : ''}"><div class="dl">${fmt(d, { weekday: 'short' })}<small>${pd(d).getDate()}</small></div><div>${MP_SLOTS.map(([s, l]) => `<div class="mprow">${mpSelect(d, s, l, p[s] || '')}<button class="mpview" data-a="mpView" data-d="${d}" data-s="${s}" aria-label="Open recipe" ${p[s] ? '' : 'disabled'}>📖</button></div>`).join('')}</div></div>`; }).join(''))
        : `<section class="card">${emptyState('🍲', 'Loading recipes…')}</section>`)
      + `<button class="btn" data-a="mpShop" data-w="${mon}" style="margin-bottom:8px">${I.cart} Add this week to Shopping${n ? ` · ${n} meals` : ''}</button>`
      + `<p class="small muted" style="text-align:center">D = Dieta recipes · R = RESET Kitchen. Pick your meals, then send the whole week to Shopping — amounts are added up for you.</p>`;
  }
  if (tab === 'dieta') return h + dietScreen();
  /* shopping */
  const open = S.shopping.filter(s => !s.done), done = S.shopping.filter(s => s.done);
  return h + `<section class="card"><div class="row" style="gap:8px"><input class="input" id="shop-in" placeholder="Add an item" style="flex:1" enterkeyhint="done"><button class="addc" data-a="shopAdd" aria-label="Add">${I.plus}</button></div>
    <div class="row" style="gap:8px;margin-top:10px"><button class="btn soft sm" style="flex:1;margin:0" data-a="mpShop" data-w="${thisMon}">🛒 This week’s meals</button><button class="btn soft sm" style="flex:1;margin:0" data-a="mpShop" data-w="${addD(thisMon, 7)}">Next week’s</button></div></section>`
    + (S.shopping.length ? listCard([...open, ...done].map(s => `<div class="item ${s.done ? 'done' : ''}">${checkBtn(s.done, 'shopToggle', `data-id="${s.id}"`)}<div class="body"><div class="t">${esc(s.text)}</div>${s.auto ? `<div class="m">${s.auto === thisMon ? 'This week' : s.auto === addD(thisMon, 7) ? 'Next week' : 'Week of ' + fmt(s.auto, { day: 'numeric', month: 'short' })}</div>` : ''}</div><button class="delx" data-a="shopDel" data-id="${s.id}" aria-label="Remove">${I.x}</button></div>`).join('')) + (done.length ? `<button class="btn danger" data-a="shopClear">Clear checked items</button>` : '') + `<button class="btn ghost" data-a="shopClearAll">Empty the whole list</button>` : `<section class="card">${emptyState('🛒', 'Your shopping list is empty. Plan your meals and tap “This week’s meals”.')}</section>`);
};

/* ---------- Dieta tab ---------- */
const DIET_TAGS = { fish: 'Fish', meat: 'Chicken', veg: 'Eggs', vegan: 'Plant-based', highprotein: 'High protein', quick: 'Quick' };
function dietList() {
  const c = ui.dtCat || 'All', q = (ui.dtQ || '').toLowerCase(), tg = ui.dtTag || '';
  return DIET_DATA.map((r, i) => [r, i]).filter(([r]) => (c === 'All' || (c === 'Saved' ? rkFav().includes(r.title) : r.cat === c)) && (!tg || r.tags.includes(tg)) && (!q || r.title.toLowerCase().includes(q) || r.ing.join(' ').toLowerCase().includes(q)));
}
const dietGrid = () => { const L = dietList(); return L.length ? L.map(([r, i]) => `<button class="rk-card" data-a="dtOpen" data-i="${i}"><span class="rk-art" data-dtart="${i}"></span><i class="rk-code">D</i>${rkFav().includes(r.title) ? '<i class="rk-heart">♥</i>' : ''}<span class="rk-t">${esc(r.title)}</span><span class="rk-m">${r.cat} · ${r.kcal} kcal · ${r.protein} g P</span></button>`).join('') : `<div class="small muted" style="grid-column:1/-1;text-align:center;padding:30px">No recipes match.</div>`; };
function dietScreen() {
  if (!needRK() || !dietOK()) return `<section class="card">${emptyState('🥗', 'Loading Dieta…')}</section>`;
  const c = ui.dtCat || 'All', cats = ['All', 'Lunch', 'Snack', 'Dinner', 'Saved'];
  return `<section class="card tint-accent" style="padding:14px 16px"><div class="h3" style="margin-bottom:2px">Dieta · ${DIET_DATA.length} recipes</div><p class="small" style="margin:0;color:var(--ink2)">Gluten-free · dairy-free · no added sugar. Only foods from your list · amounts for 1 person.</p></section>
  <div class="chips rk-cats">${cats.map(x => `<button class="chip ${c === x ? 'on' : ''}" data-a="dtCat" data-v="${x}">${x === 'Saved' ? '♥ Saved' : x}</button>`).join('')}</div>
  <input class="input" id="dt-q" placeholder="Search Dieta recipes or ingredients…" value="${esc(ui.dtQ || '')}" autocomplete="off" style="margin-bottom:10px">
  <div class="chips" style="margin-bottom:12px">${Object.entries(DIET_TAGS).map(([k, l]) => `<button class="chip sm ${ui.dtTag === k ? 'on' : ''}" data-a="dtTag" data-v="${k}">${l}</button>`).join('')}</div>
  <div class="row" style="margin:0 2px 10px"><span class="small muted js-dt-count">${dietList().length} recipes</span></div>
  <div class="rk-grid" id="dt-grid">${dietGrid()}</div>`;
}
document.addEventListener('input', e => { if (e.target.id === 'dt-q') { ui.dtQ = e.target.value; const g = $('#dt-grid'); if (g) g.innerHTML = dietGrid(); const c = $('.js-dt-count'); if (c) c.textContent = dietList().length + ' recipes'; } });
function dietOpen(i) {
  const r = DIET_DATA[i], fav = () => rkFav().includes(r.title), slot = r.cat.toLowerCase();
  const d = openFull(`<div class="rk-full"><div class="rk-hero" data-dtart="${i}" data-wide="1"></div><div class="rk-body"><div class="eyebrow">D · Dieta · ${r.cat}</div><h1 class="title sm" style="margin:4px 0 12px">${esc(r.title)}</h1>
    <div class="rk-stats"><div><b>${r.kcal}</b><small>kcal</small></div><div><b>${r.protein} g</b><small>protein</small></div><div><b>${r.mins}</b><small>minutes</small></div></div>
    <div class="row" style="gap:6px;flex-wrap:wrap;margin:12px 0 4px"><span class="tag">Gluten-free</span><span class="tag">Dairy-free</span>${r.tags.map(t => `<span class="tag">${DIET_TAGS[t]}</span>`).join('')}</div>
    <div class="h3" style="margin:16px 0 6px">Ingredients · 1 person</div><ul class="rk-ing">${r.ing.map(x => `<li><button data-a="rkTick"><i></i>${esc(x)}</button></li>`).join('')}</ul>
    <div class="h3" style="margin:16px 0 6px">Method</div><ol class="rk-steps">${r.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <div class="rk-actions"><button class="btn" data-a="dtPlan">📅 Plan for today’s ${slot}</button><button class="btn soft" data-a="dtShop">${I.cart} Add to shopping list</button><button class="btn ghost" data-a="dtLog">🍽️ Log as today’s ${slot}</button><button class="btn ghost js-rkfav" data-a="rkFav">${fav() ? '♥ Saved' : '♡ Save recipe'}</button></div>
    <p class="small muted" style="margin-top:10px">Values are approximate per serving.</p></div></div>`, {
    rkTick(el) { el.classList.toggle('ck'); },
    dtPlan() { const k = TODAY(), m = S.mealPlan[k] = S.mealPlan[k] || {}; m[slot] = r.title; save(); toast(`Added to today’s ${slot} 📅`); },
    dtShop() { r.ing.forEach(line => ingParse(line).forEach(({ q, u, item }) => { const name = item[0].toUpperCase() + item.slice(1), t = q == null ? name : `${name} — ${u === 'g' || u === 'ml' ? Math.round(q) + ' ' + u : fmtQ(q) + (u ? ' ' + u : '')}`; if (!S.shopping.some(s => !s.done && s.text.toLowerCase() === t.toLowerCase())) S.shopping.push({ id: uid(), text: t, done: false }); })); save(); toast('Added to shopping list 🛒'); },
    dtLog() { const k = TODAY(), m = slot === 'snack' ? 'snacks' : slot, day = S.food[k] = S.food[k] || {}; (day[m] = day[m] || []).push({ id: uid(), name: r.title, kcal: r.kcal, p: r.protein, c: 0, f: 0 }); save(); toast(`Logged to ${slot} ✓`); },
    rkFav() { const f = rkFav(), j = f.indexOf(r.title); j >= 0 ? f.splice(j, 1) : f.push(r.title); save(); const b = $('.js-rkfav', d); if (b) b.textContent = fav() ? '♥ Saved' : '♡ Save recipe'; },
  }, () => { if (route().tab === 'health') render(); });
}
function hydrateDietArt(el) { if (!window.RK_ART || !window.DIET_DATA) return; const r = DIET_DATA[+el.dataset.dtart]; if (!r) return; el.dataset.done = '1'; el.innerHTML = RK_ART(Object.assign({}, r, { cat: dietArtCat(r) }), el.dataset.wide === '1'); }
new MutationObserver(() => $$('[data-dtart]:not([data-done])').forEach(hydrateDietArt)).observe(document.body, { childList: true, subtree: true });
Object.assign(A, {
  mpShop(el) { addWeekToShopping(el.dataset.w); },
  mpView(el) {
    const t = (S.mealPlan[el.dataset.d] || {})[el.dataset.s]; if (!t) return toast('Choose a meal first');
    const di = (window.DIET_DATA || []).findIndex(r => r.title === t); if (di >= 0) return dietOpen(di);
    const ri = (window.RK_DATA || []).findIndex(r => r.title === t); if (ri >= 0) return rkOpen(ri);
    toast('That meal has no saved recipe');
  },
  shopClearAll() { S.shopping = []; commit(); },
  dtCat(el) { ui.dtCat = el.dataset.v; render(); },
  dtTag(el) { ui.dtTag = ui.dtTag === el.dataset.v ? '' : el.dataset.v; render(); },
  dtOpen(el) { dietOpen(+el.dataset.i); },
});
SAVERS.mplan = (el, [d, slot]) => { const m = S.mealPlan[d] = S.mealPlan[d] || {}; m[slot] = el.value; el.classList.toggle('set', !!el.value); const b = el.parentElement?.querySelector('.mpview'); if (b) b.disabled = !el.value; };

/* =========================================================
   v14 — fresh start · own videos only · Workout & Nutrition tabs · cleaner Home
   ========================================================= */
window.VALIAS = {"bench press with 4-second pause at the bottom":"barbell bench press","box deadlift":"barbell deadlift","rack pulls":"barbell deadlift","trap bar deadlift":"barbell deadlift","cable crossover":"low cable fly","dumbbell walking lunge":"dumbbell forward lunge","ez-bar skull crusher":"dumbbell skull crusher","plate press":"dumbbell hex press","prayer bench press":"dumbbell hex press","pullover":"dumbbell pullover","reverse-grip ez-bar curl":"ez-bar curl","standing arm swings":"backward arm circles","back & forth squat":"back and forth squat","back plank & kick":"back plank and kick","calf & ham stretch":"calf and ham stretch","push-up":"push-ups","reclined cobbler's pose":"reclined cobblers pose","squat & knee kick":"squat and knee kick","squat & reach":"squat and reach","arnold press":"dumbbell arnold press","bent-over dumbbell reverse fly":"dumbbell bent over reverse fly","decline dumbbell press":"dumbbell decline bench press","incline dumbbell press":"dumbbell incline bench press","dumbbell lateral raise":"dumbbell lateral raises","barbell bent-over row":"dumbbell bent over row","one-arm dumbbell row":"dumbbell one arm row","hammer curl":"dumbbell hammer curl","incline dumbbell fly":"dumbbell incline fly","single-leg dumbbell calf raise":"dumbbell single leg calf raise","seated calf raise":"dumbbell seated calf raises","incline dumbbell curl":"dumbbell incline curl","seated dumbbell shoulder press":"dumbbell wide shoulder press","chin-up":"chin-ups","pull-up":"pull-ups","hack squat machine":"smith hack squat","belt squat machine":"machine belt squat","lying leg curl machine":"machine kneeling leg curl","standing single-leg curl machine":"standing single leg curl machine","nordic hamstring curl":"assisted nordic hamstring curl","sumo deadlift":"barbell sumo deadlift","conventional barbell deadlift":"barbell deadlift","back extension":"back extension 45 degree","standing calf raise machine":"machine standing calf raise","incline barbell bench press":"barbell incline bench press","decline barbell bench press":"barbell decline bench press","incline machine chest press":"machine incline chest press","chest dip":"assisted chest dip machine","lat pulldown":"lat pulldown wide grip","close-grip lat pulldown":"cable close grip lat pulldown","straight-arm cable pulldown":"straight arm cable pulldown","machine row":"machine chest supported row overhand","inverted row":"smith inverted row","barbell shrug back":"barbell shrug","standing barbell overhead press":"barbell behind the neck press","preacher curl machine":"machine preacher curl","concentration curl":"dumbbell concentration curl","close-grip bench press":"barbell close grip bench press","squat & press":"squat and press","squat & reverse fly":"squat and reverse fly"};
/* video categories (folder of each video in the zip) — kept on this device */
const VCAT_KEY = 'reset-vcat';
let VCAT = (() => { try { return JSON.parse(localStorage.getItem(VCAT_KEY)) || {}; } catch (e) { return {}; } })(), _vcT = null;
function vcatAdd(k, folder, name) { VCAT[k] = [folder, name]; clearTimeout(_vcT); _vcT = setTimeout(() => { try { localStorage.setItem(VCAT_KEY, JSON.stringify(VCAT)); } catch (e) { } }, 300); }
function vcatReset() { VCAT = {}; try { localStorage.removeItem(VCAT_KEY); } catch (e) { } }
const vcatIn = folders => Object.entries(VCAT).filter(([, [f]]) => folders.includes(f)).map(([k, [f, n]]) => ({ k, f, n })).sort((a, b) => a.n.localeCompare(b.n));
const VFOLDER_IC = { 'Gym Machines': '⚙️', 'Gym Free Weights': '🏋️', 'Bodyweight': '🧍', 'Calisthenics': '🤸', 'Resistance Bands': '➰', 'HIIT and Cardio': '🔥', 'Yoga': '🧘', 'Mobility and Stretch': '🙆', 'Chair Soft': '🪑' };
const W_FOLDERS = ['Gym Machines', 'Gym Free Weights', 'Bodyweight', 'Calisthenics', 'Resistance Bands', 'HIIT and Cardio'];
const M_FOLDERS = ['Mobility and Stretch', 'Yoga', 'Chair Soft'];

/* fresh start: everything back to zero (asked for in v14) */
(function v14migrate() {
  if ((S.v || 13) < 14) {
    localStorage.setItem(KEY, JSON.stringify({ v: 7, created: TODAY() }));
    S = load(); S.habits = []; S.lifts = []; S.customPrograms = {}; S.v = 14; save();
  }
})();

/* old stock photos are gone: only your own videos */
needMedia = function () { return false; };
exImg = function (id, cls = '') { return id && String(id).startsWith('vk:') ? `<div class="pl-vid runvid ${cls}" data-vk="${esc(String(id).slice(3))}" data-live="1" data-ph="🎬"></div>` : ''; };

/* tabs: Profile lives behind the gear icon */
TABS.splice(0, TABS.length, ['home', 'Home', I.home], ['plan', 'To do', I.plan], ['health', 'Health', I.health], ['growth', 'Growth', I.growth], ['progress', 'Progress', I.progress]);
const W_SUBS = ['workout', 'mobility'], N_SUBS = ['meals', 'nutrition', 'fasting', 'water'];
const _healthScreen = SCREENS.health;
const tileSub = (id, t) => { try { return HEALTH_MODS[id][2](t); } catch (e) { return ''; } };
SCREENS.health = r => {
  if (r.sub) return _healthScreen(r);
  const t = TODAY(), n = vcatIn(W_FOLDERS).length, m = vcatIn(M_FOLDERS).length;
  return `${WAVES}${appHead()}<h1 class="title">Health</h1><p class="hub-sub">Train with your own videos · eat well, plan ahead.</p>
  <div class="eyebrow" style="margin:4px 2px 10px">💪 Workout</div>
  ${hubTiles([['health/workout', 'Workout Planner', I.dumbbell, n ? `Gym · Home · ${n} exercises` : 'Gym · Home'], ['health/mobility', 'Mobility & Flexibility', I.stretch, m ? `Stretch · Yoga · Chair · ${m}` : 'Stretch · Yoga · Chair']])}
  ${n + m ? '' : `<section class="card">${emptyState('🎬', 'No videos on this phone yet.<br><button class="link" data-a="goImport">Import RESET DATA.zip</button>')}</section>`}
  <div class="eyebrow" style="margin:18px 2px 10px">🥗 Nutrition</div>
  ${hubTiles(N_SUBS.map(id => ['health/' + id, HEALTH_MODS[id][0], HEALTH_MODS[id][1](), tileSub(id, t)]))}`;
};
SCREENS.workout = r => { location.replace('#/health/' + (r.sub || '')); return ''; };
SCREENS.nutrition = SCREENS.workout;
/* video library (search + categories) */
function vLibrary(folders) {
  const all = vcatIn(folders);
  if (!all.length) return `<section class="card">${emptyState('🎬', 'No videos yet.<br><button class="link" data-a="goImport">Import RESET DATA.zip</button>')}</section>`;
  const cat = folders.includes(ui.vcat) ? ui.vcat : '', list = all.filter(x => !cat || x.f === cat);
  return `<input class="input js-vsearch" type="search" placeholder="Search ${all.length} exercises" autocomplete="off" style="margin:0 0 10px">
  <div class="chips" style="margin:0 0 10px"><button class="chip ${cat ? '' : 'on'}" data-a="vCat" data-v="">All</button>${folders.filter(f => all.some(x => x.f === f)).map(f => `<button class="chip ${cat === f ? 'on' : ''}" data-a="vCat" data-v="${f}">${VFOLDER_IC[f] || ''} ${f} · ${all.filter(x => x.f === f).length}</button>`).join('')}</div>
  <div class="js-vlist">${listCard(list.map(x => `<button class="nrow" data-a="exInfo" data-n="${esc(x.n)}" data-v="${esc(x.k)}" data-s="${esc(x.n.toLowerCase())}"><span class="ni" style="font-size:20px">${VFOLDER_IC[x.f] || '🎬'}</span><span class="body"><span class="t">${esc(x.n)}</span>${cat ? '' : `<span class="m">${x.f}</span>`}</span><span class="chev">${I.right}</span></button>`).join(''))}</div>`;
}
A.goImport = () => { ui.mt.workout = 'program'; ui.wzOpen = false; go('health/workout'); setTimeout(() => $('#vidImport')?.closest('section')?.scrollIntoView({ behavior: 'smooth' }), 300); };
A.vCat = el => { ui.vcat = el.dataset.v; render(); };
document.addEventListener('input', e => { if (e.target.classList?.contains('js-vsearch')) { const q = e.target.value.trim().toLowerCase(); $$('.js-vlist [data-s]').forEach(b => { b.style.display = !q || b.dataset.s.includes(q) ? '' : 'none'; }); } });
if (!A.exInfo) A.exInfo = el => exSheet(el.dataset.n, el.dataset.v);

/* Workout Planner: My Plan · Library · Progress */
hWorkout = function () {
  const [h, tab] = modHead('workout', 'Workout Planner', 'health', [['program', 'My Plan'], ['library', 'Library'], ['progress', 'Progress']]);
  if (tab === 'program') return h + planScreen();
  if (tab === 'library') return h + vLibrary(W_FOLDERS);
  const t = TODAY(), weeks = 8, mon = addD(t, -((dow(t) + 6) % 7) - (weeks - 1) * 7);
  const wk = Array.from({ length: weeks }, (_, i) => { const s = addD(mon, i * 7), e = addD(s, 6); return S.workoutLog.filter(l => l.date >= s && l.date <= e).length; });
  const recent = [...S.workoutLog].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
  return h + `<div class="grid2"><div class="card stat" style="margin:0"><div class="v">${S.workoutLog.length}</div><div class="k">Workouts done</div></div><div class="card stat" style="margin:0"><div class="v">${sum(S.workoutLog.map(l => l.mins))}<small> min</small></div><div class="k">Training time</div></div></div>
    <section class="card"><div class="card-head"><span class="eyebrow">Sessions per week</span></div>${bars(wk, wk.map((_, i) => i === weeks - 1 ? 'Now' : `-${weeks - 1 - i}w`), { color: 'var(--accent)' })}</section>
    ${recent.length ? sectionT('Recent') + listCard(recent.map(l => `<div class="item"><span style="font-size:22px">💪</span><div class="body"><div class="t">${esc(l.name)}</div><div class="m">${relDay(l.date)} · ${l.mins} min</div></div></div>`).join('')) : `<section class="card">${emptyState('💪', 'Your finished workouts show up here.')}</section>`}`;
};

/* Mobility & Flexibility: routines built from your own videos */
const MOB_V = [
  { id: 'mv-stretch', name: 'Stretch & Mobility', ic: '🙆', folders: ['Mobility and Stretch'], n: 12, secs: 40 },
  { id: 'mv-back', name: 'Lower Back Care', ic: '🛡️', folders: ['Mobility and Stretch', 'Yoga', 'Bodyweight'], re: /back|spin|lumbar|\bcat\b|\bcow\b|child|bird dog|bridge|cobra|sphinx|superman|knees? to chest|pigeon|hip flexor|wind.relieving|puppy/i, n: 10, secs: 45 },
  { id: 'mv-yoga', name: 'Yoga Flow', ic: '🧘', folders: ['Yoga'], n: 14, secs: 50 },
  { id: 'mv-neck', name: 'Neck & Shoulders', ic: '💆', folders: ['Mobility and Stretch'], re: /neck|shoulder|arm|wrist|chest|deltoid|tricep|eagle|upper back|cactus|wiper/i, n: 8, secs: 40 },
  { id: 'mv-chair', name: 'Chair Soft Workout', ic: '🪑', folders: ['Chair Soft'], n: 14, secs: 45 },
];
function mobPick(r, seed) {
  let pool = vcatIn(r.folders); if (r.re) pool = pool.filter(x => r.re.test(x.n));
  if (r.id !== 'mv-chair' && typeof XC !== 'undefined') { const ch = new Set(XC.filter(x => x.e === 'chair').map(x => x.n)); pool = pool.filter(x => !ch.has(x.n)); }
  const a = [...pool]; let s = Math.abs(seed) % 233280 || 7;
  for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  const out = [], fams = new Set(); for (const x of a) { if (out.length >= r.n) break; const f = famOf(x.n); if (!fams.has(f)) { fams.add(f); out.push(x); } }
  return out;
}
const mobSeed = r => dayNum(TODAY()) * 31 + r.id.length * 7 + (ui.mobShuffle || 0);
function startMobV(id) {
  const r = MOB_V.find(x => x.id === id), picks = mobPick(r, mobSeed(r));
  if (!picks.length) return toast('Import your videos first (Workout Planner → My Plan)');
  runSteps({ label: r.ic + ' ' + r.name, steps: picks.flatMap((x, i) => [{ title: x.n, secs: r.secs, note: '', img: 'vk:' + x.k }, ...(i < picks.length - 1 ? [{ title: 'Rest · next: ' + picks[i + 1].n, secs: 15, note: 'Breathe slowly and shake it out.' }] : [])]), auto: true,
    onFinish: m => { const mins = Math.max(m, 1); S.mobilityLog.push({ id: uid(), date: TODAY(), rid: r.id, name: r.name, mins }); S.moves.push({ id: uid(), date: TODAY(), type: 'stretch', mins, label: r.name }); } });
}
A.mobV = el => startMobV(el.dataset.id);
A.mobShuffle = () => { ui.mobShuffle = (ui.mobShuffle || 0) + 1; render(); toast('New exercises picked'); };
hMobility = function () {
  const [h, tab] = modHead('mobility', 'Mobility & Flexibility', 'health', [['routines', 'Routines'], ['library', 'Library'], ['progress', 'Progress']]);
  const t = TODAY();
  if (tab === 'library') return h + vLibrary(M_FOLDERS);
  if (tab === 'routines') {
    if (!vcatIn(M_FOLDERS).length) return h + `<section class="card">${emptyState('🎬', 'Routines are built from your videos.<br><button class="link" data-a="goImport">Import RESET DATA.zip</button>')}</section>`;
    return h + listCard(MOB_V.map(r => { const c = mobPick(r, mobSeed(r)).length; return c ? nrow(`<span style="font-size:20px">${r.ic}</span>`, r.name, `${Math.max(1, Math.round(c * r.secs / 60))} min · ${c} exercises`, `data-a="mobV" data-id="${r.id}"`, I.play) : ''; }).join(''))
      + `<button class="btn ghost" style="margin-top:4px" data-a="mobShuffle">🔀 Pick different exercises</button>`;
  }
  const weeks = 8, mon = addD(t, -((dow(t) + 6) % 7) - (weeks - 1) * 7);
  const wk = Array.from({ length: weeks }, (_, i) => { const s = addD(mon, i * 7), e = addD(s, 6); return sum(S.mobilityLog.filter(l => l.date >= s && l.date <= e).map(l => l.mins)); });
  let st = 0, k = S.mobilityLog.some(l => l.date === t) ? t : addD(t, -1); while (S.mobilityLog.some(l => l.date === k)) { st++; k = addD(k, -1); }
  return h + `<div class="grid2"><div class="card stat" style="margin:0"><div class="v">${S.mobilityLog.length}</div><div class="k">Sessions</div></div><div class="card stat" style="margin:0"><div class="v">🔥 ${st}</div><div class="k">Day streak</div></div></div>
    <section class="card"><div class="card-head"><span class="eyebrow">Minutes per week</span></div>${bars(wk, wk.map((_, i) => i === weeks - 1 ? 'Now' : `-${weeks - 1 - i}w`), { color: 'var(--accent)' })}</section>`;
};

/* Home: smaller workout card, habits as a checklist, no routine / recipe / reading cards */
HOME_RENDER.program = () => {
  const p = curPlan();
  if (!p) return `<section class="card wk-mini"><div class="body"><div class="eyebrow">Today’s workout</div><div class="h3">Choose your plan</div></div><button class="playc" data-a="go" data-to="health/workout" aria-label="Choose plan">${I.right}</button></section>`;
  const t = TODAY(), o = planOn(p, t), dn = sessionDone(t);
  const title = o.rest ? (o.missing ? 'Load your Anatoly file' : 'Rest day 🌿') : (o.session?.title || 'Workout');
  return `<section class="card wk-mini"><div class="body"><div class="eyebrow">Today’s workout${dn ? ' · done ✓' : ''}</div><div class="h3">${esc(title)}</div></div>${o.rest ? '' : `<button class="playc" data-a="planStart" aria-label="Start workout">${I.play}</button>`}</section>`;
};
HOME_RENDER.habits = () => {
  const t = TODAY(), hs = habitsFor(t);
  return `<section class="card"><div class="card-head"><span class="eyebrow">Today’s habits</span><button class="link" data-a="plan" data-seg="habits">Manage</button></div>
  ${hs.length ? `<div class="hlist">${hs.map(h => { const on = isDone(h, t), lbl = hCountLabel(h, t); return `<button class="hrow ${on ? 'on' : ''}" data-a="habit" data-id="${h.id}" data-d="${t}"><span class="hck">${on ? '✓' : ''}</span><span class="t">${esc(h.title)}</span>${lbl ? `<span class="s">${lbl}</span>` : ''}</button>`; }).join('')}</div>`
    : emptyState('🌱', `No habits yet.<br><button class="link" data-a="newHabit">Create your first habit</button>`)}</section>`;
};
['routine', 'recipe', 'reading'].forEach(k => { delete HOME_CARDS[k]; delete HOME_RENDER[k]; });
for (let i = DEFAULT_HOME.length - 1; i >= 0; i--) if (!HOME_CARDS[DEFAULT_HOME[i][0]]) DEFAULT_HOME.splice(i, 1);
if (!DEFAULT_HOME.some(x => x[0] === 'program')) DEFAULT_HOME.splice(2, 0, ['program', 1]);
{ const i = SCORE_PARTS.findIndex(x => x[0] === 'routine'); if (i >= 0) SCORE_PARTS.splice(i, 1); }
if (Array.isArray(S.profile.home)) S.profile.home = S.profile.home.filter(x => HOME_CARDS[x[0]]);

/* =========================================================
   v15 — Build my routine (custom engine) · 1 Day Workout · supersets & circuits · swap
   ========================================================= */
const XC = [["bw:abdominal hip raises", "Abdominal Hip Raises", "Bodyweight", "core", "core", "flex", "body", ""], ["bw:air row", "Air Row", "Bodyweight", "strength", "back", "hpull", "body", "c"], ["bw:alternating leg raises", "Alternating Leg Raises", "Bodyweight", "core", "core", "flex", "body", "u"], ["bw:alternating plank", "Alternating Plank", "Bodyweight", "core", "core", "antiext", "body", "u"], ["bw:ankle twist", "Ankle Twist", "Mobility and Stretch", "mobility", "core", "rotate", "body", ""], ["bw:armpit check stretch", "Armpit Check Stretch", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:back and forth squat", "Back and Forth Squat", "Bodyweight", "strength", "quads", "squat", "body", "c"], ["bw:back neck stretch", "Back Neck Stretch", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:back plank and kick", "Back Plank and Kick", "Bodyweight", "core", "core", "antiext", "body", ""], ["bw:backward arm circles", "Backward Arm Circles", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:backward shoulder circles", "Backward Shoulder Circles", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:belly penguin", "Belly Penguin", "Bodyweight", "core", "core", "flex", "body", ""], ["bw:bent over twist", "Bent Over Twist", "Mobility and Stretch", "mobility", "core", "rotate", "body", ""], ["bw:bicycle crunches", "Bicycle Crunches", "Bodyweight", "core", "core", "flex", "body", ""], ["bw:bird dog", "Bird Dog", "Bodyweight", "strength", "lowback", "lowback", "body", "b"], ["bw:bouncing squat", "Bouncing Squat", "Bodyweight", "strength", "quads", "squat", "body", "c"], ["bw:bridge kick", "Bridge Kick", "Bodyweight", "strength", "glutes", "glute", "body", ""], ["bw:bridge kicker", "Bridge Kicker", "Bodyweight", "strength", "glutes", "glute", "body", ""], ["bw:bridge marching", "Bridge Marching", "Bodyweight", "strength", "glutes", "glute", "body", "b"], ["bw:bridges", "Bridges", "Bodyweight", "strength", "glutes", "glute", "body", "b"], ["bw:bulgarian squat", "Bulgarian Squat", "Bodyweight", "strength", "quads", "lunge", "body", "cu"], ["bw:burpees", "Burpees", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", "x"], ["bw:butt kickers", "Butt Kickers", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", ""], ["bw:butt kicks", "Butt Kicks", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", ""], ["bw:calf and ham stretch", "Calf and Ham Stretch", "Mobility and Stretch", "mobility", "calves", "calf", "body", ""], ["bw:cancan jump", "Cancan Jump", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", "x"], ["bw:chair pose twist", "Chair Pose Twist", "Yoga", "yoga", "core", "rotate", "chair", "e"], ["bw:corkscrew", "Corkscrew", "Bodyweight", "core", "core", "rotate", "body", "x"], ["bw:crab walk", "Crab Walk", "Bodyweight", "strength", "glutes", "glute", "body", ""], ["bw:crow pose", "Crow Pose", "Yoga", "yoga", "", "", "body", "a"], ["bw:crunches", "Crunches", "Bodyweight", "core", "core", "flex", "body", ""], ["bw:decline push-ups", "Decline Push-Ups", "Calisthenics", "strength", "chest", "hpush", "body", "c"], ["bw:deltoid stretch", "Deltoid Stretch", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:diamond push-ups", "Diamond Push-Ups", "Calisthenics", "strength", "chest", "hpush", "body", "c"], ["bw:easy side plank", "Easy Side Plank", "Bodyweight", "core", "core", "antiext", "body", "beu"], ["bw:elbow to the knee", "Elbow to the Knee", "Bodyweight", "core", "core", "flex", "body", ""], ["bw:elevated crunches", "Elevated Crunches", "Bodyweight", "core", "core", "flex", "body", ""], ["bw:extended arm circles", "Extended Arm Circles", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:fish pose", "Fish Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:forearm stretch", "Forearm Stretch", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:forward arm circles", "Forward Arm Circles", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:forward bend", "Forward Bend", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:forward fold", "Forward Fold", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:frog jumps", "Frog Jumps", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", "x"], ["bw:front wrist stretch", "Front Wrist Stretch", "Mobility and Stretch", "mobility", "forearms", "wrist", "body", ""], ["bw:grasshopper push-ups", "Grasshopper Push-Ups", "Calisthenics", "strength", "chest", "hpush", "body", "ac"], ["bw:half triangle", "Half Triangle", "Yoga", "yoga", "", "", "body", ""], ["bw:hamstring kickback", "Hamstring Kickback", "Bodyweight", "strength", "hamstrings", "legcurl", "body", ""], ["bw:heel touches", "Heel Touches", "Bodyweight", "core", "core", "rotate", "body", ""], ["bw:heisman lunges", "Heisman Lunges", "Bodyweight", "strength", "quads", "lunge", "body", "cu"], ["bw:hero jump", "Hero Jump", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", "x"], ["bw:high knees", "High Knees", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", ""], ["bw:hindu push-ups", "Hindu Push-Ups", "Calisthenics", "strength", "chest", "hpush", "body", "ac"], ["bw:hip circles", "Hip Circles", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:hip flexion", "Hip Flexion", "Bodyweight", "core", "core", "flex", "body", ""], ["bw:hip flexor stretch", "Hip Flexor Stretch", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:hundred pike", "Hundred Pike", "Bodyweight", "core", "core", "flex", "body", ""], ["bw:hurdler stretch", "Hurdler Stretch", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:incline push-ups", "Incline Push-Ups", "Bodyweight", "strength", "chest", "hpush", "body", "ec"], ["bw:inner thigh raises", "Inner Thigh Raises", "Bodyweight", "strength", "adductors", "adduct", "body", ""], ["bw:jump squats", "Jump Squats", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", "x"], ["bw:jumping jacks", "Jumping Jacks", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", "x"], ["bw:jumping lunges", "Jumping Lunges", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", "xu"], ["bw:knee circles", "Knee Circles", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:lazy pigeon", "Lazy Pigeon", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:leg lifts", "Leg Lifts", "Bodyweight", "core", "core", "flex", "body", ""], ["bw:low jacks", "Low Jacks", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", ""], ["bw:low jump jacks", "Low Jump Jacks", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", "x"], ["bw:low runner", "Low Runner", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", ""], ["bw:lunges", "Lunges", "Bodyweight", "strength", "quads", "lunge", "body", "cu"], ["bw:lying glute stretch", "Lying Glute Stretch", "Mobility and Stretch", "mobility", "glutes", "glute", "body", ""], ["bw:mountain climbers", "Mountain Climbers", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", ""], ["bw:mountain runner", "Mountain Runner", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", ""], ["bw:mountain walkers", "Mountain Walkers", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", ""], ["bw:narrow push-ups", "Narrow Push-Ups", "Bodyweight", "strength", "chest", "hpush", "body", "c"], ["bw:neck looking around", "Neck Looking Around", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:oblique rotations", "Oblique Rotations", "Bodyweight", "core", "core", "rotate", "body", ""], ["bw:one leg side hops", "One Leg Side Hops", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", "u"], ["bw:opposite arm circles", "Opposite Arm Circles", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:outer thigh raises", "Outer Thigh Raises", "Bodyweight", "strength", "glutes", "glute", "body", ""], ["bw:outer thigh triangle", "Outer Thigh Triangle", "Bodyweight", "strength", "glutes", "glute", "body", ""], ["bw:overhead clap", "Overhead Clap", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", "a"], ["bw:pistol squats", "Pistol Squats", "Calisthenics", "strength", "quads", "squat", "body", "ac"], ["bw:plank jacks", "Plank Jacks", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", ""], ["bw:plank-ins", "Plank-Ins", "Bodyweight", "core", "core", "antiext", "body", ""], ["bw:plank", "Plank", "Bodyweight", "core", "core", "antiext", "body", "b"], ["bw:plow pose", "Plow Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:punching squats", "Punching Squats", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", ""], ["bw:puppet hops", "Puppet Hops", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", ""], ["bw:puppet spin", "Puppet Spin", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", ""], ["bw:push-up burpees", "Push-Up Burpees", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", "x"], ["bw:push-ups", "Push-Ups", "Bodyweight", "strength", "chest", "hpush", "body", "c"], ["bw:rear lunges", "Rear Lunges", "Bodyweight", "strength", "quads", "lunge", "body", "cu"], ["bw:reclined cobblers pose", "Reclined Cobblers Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:resisted chest stretch", "Resisted Chest Stretch", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:reverse plank", "Reverse Plank", "Bodyweight", "core", "core", "antiext", "body", ""], ["bw:roll like a ball", "Roll Like a Ball", "Bodyweight", "core", "core", "flex", "body", ""], ["bw:roll-outs", "Roll-Outs", "Bodyweight", "core", "core", "antiext", "body", ""], ["bw:roof pose", "Roof Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:rotation resistance", "Rotation Resistance", "Mobility and Stretch", "mobility", "core", "rotate", "body", ""], ["bw:russian twist", "Russian Twist", "Bodyweight", "core", "core", "rotate", "body", "x"], ["bw:scapular planks", "Scapular Planks", "Bodyweight", "core", "core", "antiext", "body", "b"], ["bw:scapular push-ups", "Scapular Push-Ups", "Bodyweight", "strength", "chest", "hpush", "body", "c"], ["bw:scissor run", "Scissor Run", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", ""], ["bw:seal push-ups", "Seal Push-Ups", "Calisthenics", "strength", "chest", "hpush", "body", "ac"], ["bw:seated core twist", "Seated Core Twist", "Bodyweight", "core", "core", "rotate", "body", "e"], ["bw:seated forward bend", "Seated Forward Bend", "Mobility and Stretch", "mobility", "", "", "body", "e"], ["bw:shoulder opener", "Shoulder Opener", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:shoulder push-ups", "Shoulder Push-Ups", "Calisthenics", "strength", "chest", "hpush", "body", "c"], ["bw:shoulder roof", "Shoulder Roof", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:shoulder tap plank", "Shoulder Tap Plank", "Bodyweight", "core", "core", "antiext", "body", ""], ["bw:shoulder tap push-ups", "Shoulder Tap Push-Ups", "Calisthenics", "strength", "chest", "hpush", "body", "c"], ["bw:side angle extension", "Side Angle Extension", "Yoga", "yoga", "", "", "body", "u"], ["bw:side bend", "Side Bend", "Mobility and Stretch", "mobility", "core", "rotate", "body", "u"], ["bw:side crunches", "Side Crunches", "Bodyweight", "core", "core", "flex", "body", "u"], ["bw:side leg lift", "Side Leg Lift", "Bodyweight", "strength", "glutes", "glute", "body", "u"], ["bw:side lunge march", "Side Lunge March", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", "u"], ["bw:side neck stretch", "Side Neck Stretch", "Mobility and Stretch", "mobility", "", "", "body", "u"], ["bw:side plank", "Side Plank", "Bodyweight", "core", "core", "antiext", "body", "bu"], ["bw:side-to-side jump squat", "Side-to-Side Jump Squat", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", "xu"], ["bw:single calf raises", "Single Calf Raises", "Bodyweight", "strength", "calves", "calf", "body", "u"], ["bw:single leg circles", "Single Leg Circles", "Bodyweight", "core", "core", "flex", "body", "u"], ["bw:single leg plank", "Single Leg Plank", "Bodyweight", "core", "core", "antiext", "body", "u"], ["bw:single leg push-ups", "Single Leg Push-Ups", "Calisthenics", "strength", "chest", "hpush", "body", "acu"], ["bw:single leg runner", "Single Leg Runner", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", "u"], ["bw:sit-ups", "Sit-Ups", "Bodyweight", "core", "core", "flex", "body", "x"], ["bw:skaters", "Skaters", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", ""], ["bw:ski sit", "Ski Sit", "Bodyweight", "strength", "quads", "squat", "body", "c"], ["bw:slalom hops", "Slalom Hops", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", ""], ["bw:slow box", "Slow Box", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", ""], ["bw:squat and knee kick", "Squat and Knee Kick", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", ""], ["bw:squat and reach", "Squat and Reach", "Bodyweight", "strength", "quads", "squat", "body", "c"], ["bw:squats", "Squats", "Bodyweight", "strength", "quads", "squat", "body", "c"], ["bw:standing butterfly stroke", "Standing Butterfly Stroke", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", ""], ["bw:standing chest stretch", "Standing Chest Stretch", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:standing crawl stroke", "Standing Crawl Stroke", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", ""], ["bw:standing torso twist", "Standing Torso Twist", "Mobility and Stretch", "mobility", "core", "rotate", "body", ""], ["bw:step touch", "Step Touch", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", ""], ["bw:superman", "Superman", "Bodyweight", "strength", "lowback", "lowback", "body", "x"], ["bw:supine hamstring stretch", "Supine Hamstring Stretch", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:supine marching", "Supine Marching", "Bodyweight", "core", "core", "flex", "body", ""], ["bw:swan pose", "Swan Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:swimmer", "Swimmer", "Bodyweight", "strength", "lowback", "lowback", "body", "b"], ["bw:t chin-ups", "T Chin-Ups", "Bodyweight", "strength", "back", "vpull", "bar", "c"], ["bw:t raise", "T Raise", "Bodyweight", "strength", "shoulders", "raise", "body", ""], ["bw:table pose", "Table Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:threading the needle", "Threading the Needle", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:toe touch squat", "Toe Touch Squat", "Bodyweight", "strength", "quads", "squat", "body", "c"], ["bw:toe touches", "Toe Touches", "Bodyweight", "core", "core", "flex", "body", ""], ["bw:triangle pose", "Triangle Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:tricep pikes", "Tricep Pikes", "Calisthenics", "strength", "triceps", "ext", "body", ""], ["bw:tricep stretch", "Tricep Stretch", "Mobility and Stretch", "mobility", "triceps", "ext", "body", ""], ["bw:twisted mountain climber", "Twisted Mountain Climber", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", ""], ["bw:two point plank", "Two Point Plank", "Bodyweight", "core", "core", "antiext", "body", ""], ["bw:upper back stretch", "Upper Back Stretch", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:v sit rowing", "V Sit Rowing", "Bodyweight", "strength", "back", "hpull", "body", "c"], ["bw:walking plank", "Walking Plank", "Bodyweight", "core", "core", "antiext", "body", ""], ["bw:wall sit", "Wall Sit", "Bodyweight", "strength", "quads", "squat", "body", "ec"], ["bw:warrior ii", "Warrior II", "Yoga", "yoga", "", "", "body", ""], ["bw:wide arm push-ups", "Wide Arm Push-Ups", "Bodyweight", "strength", "chest", "hpush", "body", "c"], ["bw:wide leg bend", "Wide Leg Bend", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:wide legged bend", "Wide Legged Bend", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:windmill", "Windmill", "Bodyweight", "core", "core", "rotate", "body", ""], ["bw:wrist circles", "Wrist Circles", "Mobility and Stretch", "mobility", "forearms", "wrist", "body", ""], ["bw:y raise", "Y Raise", "Bodyweight", "strength", "shoulders", "raise", "body", ""], ["bw:chair 4-point reach", "Chair 4-point Reach", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair 90-90 hip rotation", "Chair 90-90 Hip Rotation", "Mobility and Stretch", "mobility", "core", "rotate", "chair", "e"], ["bw:chair active forward fold", "Chair Active Forward Fold", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair active warrior pose", "Chair Active Warrior Pose", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair alternating heel tap kicks", "Chair Alternating Heel Tap Kicks", "Chair Soft", "soft", "", "", "chair", "eu"], ["bw:chair alternating knee to chest", "Chair Alternating Knee to Chest", "Chair Soft", "soft", "", "", "chair", "eu"], ["bw:chair arm arc knee tap", "Chair Arm Arc Knee Tap", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair arm circle bends", "Chair Arm Circle Bends", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair arm circle leg bounce", "Chair Arm Circle Leg Bounce", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair arm circles walk", "Chair Arm Circles Walk", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair arm cross kick", "Chair Arm Cross Kick", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair arm cross march", "Chair Arm Cross March", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair arm crosses", "Chair Arm Crosses", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair arm extension taps", "Chair Arm Extension Taps", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair arm hold heel raise", "Chair Arm Hold Heel Raise", "Chair Soft", "soft", "calves", "calf", "chair", "e"], ["bw:chair arm push knee raises", "Chair Arm Push Knee Raises", "Chair Soft", "soft", "core", "flex", "chair", "e"], ["bw:chair arm raise march", "Chair Arm Raise March", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair arm reach taps", "Chair Arm Reach Taps", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair arm rotations", "Chair Arm Rotations", "Mobility and Stretch", "mobility", "core", "rotate", "chair", "e"], ["bw:chair arm swing kicks", "Chair Arm Swing Kicks", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair arm windshield wipers", "Chair Arm Windshield Wipers", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair backward shoulder rolls", "Chair Backward Shoulder Rolls", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair bend and reach", "Chair Bend and Reach", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair bow and arrow", "Chair Bow and Arrow", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair cactus rotations", "Chair Cactus Rotations", "Mobility and Stretch", "mobility", "core", "rotate", "chair", "e"], ["bw:chair heel lift", "Chair Heel Lift", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair chest fly to reach kick", "Chair Chest Fly to Reach Kick", "Mobility and Stretch", "mobility", "chest", "fly", "chair", "e"], ["bw:chair chest press and reach", "Chair Chest Press and Reach", "Mobility and Stretch", "mobility", "chest", "hpush", "chair", "ec"], ["bw:chair chest presses", "Chair Chest Presses", "Chair Soft", "soft", "chest", "hpush", "chair", "ec"], ["bw:chair criss-cross leg swing", "Chair Criss-Cross Leg Swing", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair cross body foot tap", "Chair Cross Body Foot Tap", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair cross legged spine lengthen", "Chair Cross Legged Spine Lengthen", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair crossover reach tap", "Chair Crossover Reach Tap", "Chair Soft", "soft", "chest", "fly", "chair", "e"], ["bw:chair curl extension", "Chair Curl Extension", "Chair Soft", "soft", "biceps", "curl", "chair", "e"], ["bw:chair disco dance", "Chair Disco Dance", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair double arm swing", "Chair Double Arm Swing", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair dual bow and arrow", "Chair Dual Bow and Arrow", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair dynamic back stretch", "Chair Dynamic Back Stretch", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair dynamic hamstring stretch", "Chair Dynamic Hamstring Stretch", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair eagle arms hold", "Chair Eagle Arms Hold", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair elbow inward rotations", "Chair Elbow Inward Rotations", "Mobility and Stretch", "mobility", "core", "rotate", "chair", "e"], ["bw:chair sun salutation", "Chair Sun Salutation", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:seated jack taps", "Seated Jack Taps", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair feet tap", "Chair Feet Tap", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair fist pumps", "Chair Fist Pumps", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair forward bends", "Chair Forward Bends", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair forward fold hold", "Chair Forward Fold Hold", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair forward fold row", "Chair Forward Fold Row", "Mobility and Stretch", "mobility", "back", "hpull", "chair", "ec"], ["bw:chair forward fold", "Chair Forward Fold", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair forward shoulder rolls", "Chair Forward Shoulder Rolls", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair hamstring slide", "Chair Hamstring Slide", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair heel bounce push", "Chair Heel Bounce Push", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair heel lift punches", "Chair Heel Lift Punches", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair heel lift twist", "Chair Heel Lift Twist", "Mobility and Stretch", "mobility", "core", "rotate", "chair", "e"], ["bw:chair hero pose", "Chair Hero Pose", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair high knees", "Chair High Knees", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair hip bridge", "Chair Hip Bridge", "Chair Soft", "soft", "glutes", "glute", "chair", "e"], ["bw:chair hip kicks", "Chair Hip Kicks", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair kick circle", "Chair Kick Circle", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair knee drive reach", "Chair Knee Drive Reach", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair knee raise full crunch", "Chair Knee Raise Full Crunch", "Chair Soft", "soft", "core", "flex", "chair", "e"], ["bw:chair knee raise hold", "Chair Knee Raise Hold", "Chair Soft", "soft", "core", "flex", "chair", "e"], ["bw:chair knee raises", "Chair Knee Raises", "Chair Soft", "soft", "core", "flex", "chair", "e"], ["bw:chair lateral stretch", "Chair Lateral Stretch", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair leg kicks", "Chair Leg Kicks", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair leg lift pump", "Chair Leg Lift Pump", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair leg swoop combo", "Chair Leg Swoop Combo", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair neck and arm stretch", "Chair Neck and Arm Stretch", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair neck stretch", "Chair Neck Stretch", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair oblique hold", "Chair Oblique Hold", "Chair Soft", "soft", "core", "rotate", "chair", "e"], ["bw:chair oblique side bends", "Chair Oblique Side Bends", "Chair Soft", "soft", "core", "rotate", "chair", "eu"], ["bw:chair open arm kicks", "Chair Open Arm Kicks", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair open arms leg hold", "Chair Open Arms Leg Hold", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair overhead punches", "Chair Overhead Punches", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair overhead side bends", "Chair Overhead Side Bends", "Mobility and Stretch", "mobility", "core", "rotate", "chair", "eu"], ["bw:chair punch kick", "Chair Punch Kick", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair push down kicks", "Chair Push Down Kicks", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair push twist", "Chair Push Twist", "Mobility and Stretch", "mobility", "core", "rotate", "chair", "e"], ["bw:chair reverse kick circle", "Chair Reverse Kick Circle", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair running arm pump", "Chair Running Arm Pump", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:seated arm-leg kicks", "Seated Arm-Leg Kicks", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:seated back stretch", "Seated Back Stretch", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:seated cross reach low", "Seated Cross Reach Low", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:seated leg swings", "Seated Leg Swings", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:seated side reach high", "Seated Side Reach High", "Mobility and Stretch", "mobility", "", "", "chair", "eu"], ["bw:seated star taps", "Seated Star Taps", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair shoulder presses", "Chair Shoulder Presses", "Chair Soft", "soft", "shoulders", "vpush", "chair", "ec"], ["bw:chair shoulder rolls", "Chair Shoulder Rolls", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair side arm and leg kick", "Chair Side Arm and Leg Kick", "Chair Soft", "soft", "", "", "chair", "eu"], ["bw:chair side arm-leg reach", "Chair Side Arm-Leg Reach", "Mobility and Stretch", "mobility", "", "", "chair", "eu"], ["bw:chair side bends", "Chair Side Bends", "Mobility and Stretch", "mobility", "core", "rotate", "chair", "eu"], ["bw:chair side lean kicks", "Chair Side Lean Kicks", "Chair Soft", "soft", "", "", "chair", "eu"], ["bw:chair side reach stretch", "Chair Side Reach Stretch", "Mobility and Stretch", "mobility", "", "", "chair", "eu"], ["bw:chair side reach", "Chair Side Reach", "Mobility and Stretch", "mobility", "", "", "chair", "eu"], ["bw:chair side snap bounce", "Chair Side Snap Bounce", "Chair Soft", "soft", "", "", "chair", "eu"], ["bw:chair side step touch", "Chair Side Step Touch", "Chair Soft", "soft", "", "", "chair", "eu"], ["bw:chair side stretch hold", "Chair Side Stretch Hold", "Mobility and Stretch", "mobility", "", "", "chair", "eu"], ["bw:chair side tap shuffle", "Chair Side Tap Shuffle", "Chair Soft", "soft", "", "", "chair", "eu"], ["bw:chair sky stretch", "Chair Sky Stretch", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair spinal twist hold", "Chair Spinal Twist Hold", "Mobility and Stretch", "mobility", "core", "rotate", "chair", "e"], ["bw:chair spinal twist", "Chair Spinal Twist", "Mobility and Stretch", "mobility", "core", "rotate", "chair", "e"], ["bw:chair star to toe touch", "Chair Star to Toe Touch", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair straight leg kicks", "Chair Straight Leg Kicks", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair thoracic push hold", "Chair Thoracic Push Hold", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair toe bounce jumps", "Chair Toe Bounce Jumps", "Chair Soft", "soft", "", "", "chair", "xe"], ["bw:chair toe tap and clap", "Chair Toe Tap and Clap", "Chair Soft", "soft", "", "", "chair", "ae"], ["bw:chair torso circle", "Chair Torso Circle", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair torso twist", "Chair Torso Twist", "Mobility and Stretch", "mobility", "core", "rotate", "chair", "e"], ["bw:chair tuck and roll", "Chair Tuck and Roll", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair twist and lift", "Chair Twist and Lift", "Mobility and Stretch", "mobility", "core", "rotate", "chair", "e"], ["bw:chair twisting knee lift", "Chair Twisting Knee Lift", "Mobility and Stretch", "mobility", "core", "rotate", "chair", "e"], ["bw:chair upper body reach", "Chair Upper Body Reach", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair upwards stretch", "Chair Upwards Stretch", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair v-reach stretch", "Chair V-Reach Stretch", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair walking arms", "Chair Walking Arms", "Chair Soft", "soft", "", "", "chair", "e"], ["bw:chair wide curl to bend", "Chair Wide Curl to Bend", "Mobility and Stretch", "mobility", "biceps", "curl", "chair", "e"], ["bw:chair wide stance circles", "Chair Wide Stance Circles", "Mobility and Stretch", "mobility", "", "", "chair", "e"], ["bw:chair windmill", "Chair Windmill", "Mobility and Stretch", "mobility", "core", "rotate", "chair", "e"], ["bw:chair y hand foot touch", "Chair Y Hand Foot Touch", "Chair Soft", "soft", "", "", "chair", "e"], ["gy:dumbbell atg split squat", "Dumbbell ATG Split Squat", "Gym Free Weights", "strength", "quads", "lunge", "dumbbell", "cu"], ["gy:dumbbell alternating bench press", "Dumbbell Alternating Bench Press", "Gym Free Weights", "strength", "chest", "hpush", "dumbbell", "cu"], ["gy:dumbbell alternating hammer curls", "Dumbbell Alternating Hammer Curls", "Gym Free Weights", "strength", "biceps", "curl", "dumbbell", "u"], ["gy:dumbbell alternating rows", "Dumbbell Alternating Rows", "Gym Free Weights", "strength", "back", "hpull", "dumbbell", "cu"], ["gy:dumbbell alternating shoulder press", "Dumbbell Alternating Shoulder Press", "Gym Free Weights", "strength", "shoulders", "vpush", "dumbbell", "cu"], ["gy:dumbbell arnold press", "Dumbbell Arnold Press", "Gym Free Weights", "strength", "shoulders", "vpush", "dumbbell", "c"], ["gy:dumbbell bench supported curl", "Dumbbell Bench Supported Curl", "Gym Free Weights", "strength", "biceps", "curl", "dumbbell", "e"], ["gy:dumbbell bent over reverse fly", "Dumbbell Bent Over Reverse Fly", "Gym Free Weights", "strength", "shoulders", "raise", "dumbbell", ""], ["gy:dumbbell bent over triceps kickback", "Dumbbell Bent Over Triceps Kickback", "Gym Free Weights", "strength", "triceps", "ext", "dumbbell", ""], ["gy:dumbbell bent over y raise", "Dumbbell Bent Over Y Raise", "Gym Free Weights", "strength", "shoulders", "raise", "dumbbell", ""], ["gy:dumbbell box squat", "Dumbbell Box Squat", "Gym Free Weights", "strength", "quads", "squat", "dumbbell", "c"], ["gy:dumbbell bulgarian squat", "Dumbbell Bulgarian Squat", "Gym Free Weights", "strength", "quads", "lunge", "dumbbell", "cu"], ["gy:dumbbell calf raises", "Dumbbell Calf Raises", "Gym Free Weights", "strength", "calves", "calf", "dumbbell", ""], ["gy:dumbbell close grip press", "Dumbbell Close Grip Press", "Gym Free Weights", "strength", "triceps", "ext", "dumbbell", ""], ["gy:dumbbell cross-body hammer curls", "Dumbbell Cross-Body Hammer Curls", "Gym Free Weights", "strength", "biceps", "curl", "dumbbell", ""], ["gy:dumbbell curl to press", "Dumbbell Curl to Press", "Gym Free Weights", "strength", "full", "full", "dumbbell", "c"], ["gy:dumbbell deadlift", "Dumbbell Deadlift", "Gym Free Weights", "strength", "hamstrings", "hinge", "dumbbell", "xc"], ["gy:dumbbell decline bench press", "Dumbbell Decline Bench Press", "Gym Free Weights", "strength", "chest", "hpush", "dumbbell", "c"], ["gy:dumbbell plie squat", "Dumbbell Plie Squat", "Gym Free Weights", "strength", "quads", "squat", "dumbbell", "c"], ["gy:dumbbell thrusters", "Dumbbell Thrusters", "Gym Free Weights", "strength", "full", "full", "dumbbell", "xc"], ["gy:dumbbell bench press", "Dumbbell Bench Press", "Gym Free Weights", "strength", "chest", "hpush", "dumbbell", "c"], ["gy:dumbbell incline bench press", "Dumbbell Incline Bench Press", "Gym Free Weights", "strength", "chest", "hpush", "dumbbell", "c"], ["gy:dumbbell single leg deadlift", "Dumbbell Single Leg Deadlift", "Gym Free Weights", "strength", "hamstrings", "hinge", "dumbbell", "xcu"], ["gy:dumbbell lateral raises", "Dumbbell Lateral Raises", "Gym Free Weights", "strength", "shoulders", "raise", "dumbbell", ""], ["gy:dumbbell bent over row", "Dumbbell Bent Over Row", "Gym Free Weights", "strength", "back", "hpull", "dumbbell", "xc"], ["gy:dumbbell one arm deadlift", "Dumbbell One Arm Deadlift", "Gym Free Weights", "strength", "hamstrings", "hinge", "dumbbell", "xcu"], ["gy:dumbbell romanian deadlift", "Dumbbell Romanian Deadlift", "Gym Free Weights", "strength", "hamstrings", "hinge", "dumbbell", "xc"], ["gy:dumbbell one arm row", "Dumbbell One Arm Row", "Gym Free Weights", "strength", "back", "hpull", "dumbbell", "cu"], ["gy:dumbbell alternating rotational curls", "Dumbbell Alternating Rotational Curls", "Gym Free Weights", "strength", "biceps", "curl", "dumbbell", "u"], ["gy:dumbbell alternating bicep curls", "Dumbbell Alternating Bicep Curls", "Gym Free Weights", "strength", "biceps", "curl", "dumbbell", "u"], ["gy:dumbbell side to side lunge", "Dumbbell Side to Side Lunge", "Gym Free Weights", "strength", "quads", "lunge", "dumbbell", "cu"], ["gy:dumbbell mason twist", "Dumbbell Mason Twist", "Gym Free Weights", "core", "core", "rotate", "dumbbell", "x"], ["gy:dumbbell plank rows", "Dumbbell Plank Rows", "Gym Free Weights", "strength", "back", "hpull", "dumbbell", "c"], ["gy:dumbbell farmers walk", "Dumbbell Farmers Walk", "Gym Free Weights", "strength", "full", "carry", "dumbbell", "c"], ["gy:dumbbell floor press", "Dumbbell Floor Press", "Gym Free Weights", "strength", "chest", "hpush", "dumbbell", "c"], ["gy:dumbbell fly to press", "Dumbbell Fly to Press", "Gym Free Weights", "strength", "chest", "fly", "dumbbell", ""], ["gy:dumbbell front raise", "Dumbbell Front Raise", "Gym Free Weights", "strength", "shoulders", "raise", "dumbbell", ""], ["gy:dumbbell good mornings", "Dumbbell Good Mornings", "Gym Free Weights", "strength", "lowback", "lowback", "dumbbell", "x"], ["gy:dumbbell hammer curl", "Dumbbell Hammer Curl", "Gym Free Weights", "strength", "biceps", "curl", "dumbbell", ""], ["gy:dumbbell hamstring curl", "Dumbbell Hamstring Curl", "Gym Free Weights", "strength", "hamstrings", "legcurl", "dumbbell", ""], ["gy:dumbbell hang clean", "Dumbbell Hang Clean", "Gym Free Weights", "strength", "full", "full", "dumbbell", "xc"], ["gy:dumbbell hex press", "Dumbbell Hex Press", "Gym Free Weights", "strength", "chest", "hpush", "dumbbell", "c"], ["gy:dumbbell incline fly", "Dumbbell Incline Fly", "Gym Free Weights", "strength", "chest", "fly", "dumbbell", ""], ["gy:dumbbell incline hammer curls", "Dumbbell Incline Hammer Curls", "Gym Free Weights", "strength", "biceps", "curl", "dumbbell", ""], ["gy:dumbbell kneeled narrow push-ups", "Dumbbell Kneeled Narrow Push-Ups", "Gym Free Weights", "strength", "chest", "hpush", "dumbbell", "ec"], ["gy:dumbbell kneeled wide arm push-ups", "Dumbbell Kneeled Wide Arm Push-Ups", "Gym Free Weights", "strength", "chest", "hpush", "dumbbell", "ec"], ["gy:dumbbell narrow bent over row", "Dumbbell Narrow Bent Over Row", "Gym Free Weights", "strength", "back", "hpull", "dumbbell", "xc"], ["gy:dumbbell narrow push-ups", "Dumbbell Narrow Push-Ups", "Gym Free Weights", "strength", "chest", "hpush", "dumbbell", "c"], ["gy:dumbbell neutral grip bench press", "Dumbbell Neutral Grip Bench Press", "Gym Free Weights", "strength", "chest", "hpush", "dumbbell", "c"], ["gy:dumbbell neutral grip front raise", "Dumbbell Neutral Grip Front Raise", "Gym Free Weights", "strength", "shoulders", "raise", "dumbbell", ""], ["gy:dumbbell one arm bench press", "Dumbbell One Arm Bench Press", "Gym Free Weights", "strength", "chest", "hpush", "dumbbell", "cu"], ["gy:dumbbell one arm hang clean", "Dumbbell One Arm Hang Clean", "Gym Free Weights", "strength", "full", "full", "dumbbell", "xcu"], ["gy:dumbbell one arm romanian lift", "Dumbbell One Arm Romanian Lift", "Gym Free Weights", "strength", "hamstrings", "hinge", "dumbbell", "cu"], ["gy:dumbbell single leg calf raise", "Dumbbell Single Leg Calf Raise", "Gym Free Weights", "strength", "calves", "calf", "dumbbell", "u"], ["gy:dumbbell one leg balance pass", "Dumbbell One Leg Balance Pass", "Gym Free Weights", "core", "core", "rotate", "dumbbell", "u"], ["gy:dumbbell palms-down wrist curls", "Dumbbell Palms-Down Wrist Curls", "Gym Free Weights", "strength", "forearms", "wrist", "dumbbell", ""], ["gy:dumbbell palms-up wrist curls", "Dumbbell Palms-Up Wrist Curls", "Gym Free Weights", "strength", "forearms", "wrist", "dumbbell", ""], ["gy:dumbbell plank drag", "Dumbbell Plank Drag", "Gym Free Weights", "core", "core", "antiext", "dumbbell", ""], ["gy:dumbbell pullover", "Dumbbell Pullover", "Gym Free Weights", "strength", "back", "vpull", "dumbbell", "c"], ["gy:dumbbell rotational bench press", "Dumbbell Rotational Bench Press", "Gym Free Weights", "strength", "chest", "hpush", "dumbbell", "c"], ["gy:dumbbell rotational curls", "Dumbbell Rotational Curls", "Gym Free Weights", "strength", "biceps", "curl", "dumbbell", ""], ["gy:dumbbell russian twist", "Dumbbell Russian Twist", "Gym Free Weights", "core", "core", "rotate", "dumbbell", "x"], ["gy:dumbbell scarecrow", "Dumbbell Scarecrow", "Gym Free Weights", "strength", "shoulders", "raise", "dumbbell", "a"], ["gy:dumbbell seated calf raises", "Dumbbell Seated Calf Raises", "Gym Free Weights", "strength", "calves", "calf", "dumbbell", "e"], ["gy:dumbbell incline curl", "Dumbbell Incline Curl", "Gym Free Weights", "strength", "biceps", "curl", "dumbbell", ""], ["gy:dumbbell shrug circles", "Dumbbell Shrug Circles", "Gym Free Weights", "strength", "back", "shrug", "dumbbell", ""], ["gy:dumbbell shrug", "Dumbbell Shrug", "Gym Free Weights", "strength", "back", "shrug", "dumbbell", ""], ["gy:dumbbell side bends", "Dumbbell Side Bends", "Gym Free Weights", "core", "core", "rotate", "dumbbell", "u"], ["gy:single dumbbell squat", "Single Dumbbell Squat", "Gym Free Weights", "strength", "quads", "squat", "dumbbell", "cu"], ["gy:dumbbell squat and reach", "Dumbbell Squat and Reach", "Gym Free Weights", "strength", "quads", "squat", "dumbbell", "c"], ["gy:dumbbell standing oblique twists", "Dumbbell Standing Oblique Twists", "Gym Free Weights", "core", "core", "rotate", "dumbbell", ""], ["gy:dumbbell suitcase walk", "Dumbbell Suitcase Walk", "Gym Free Weights", "strength", "full", "carry", "dumbbell", "c"], ["gy:dumbbell supine biceps curls", "Dumbbell Supine Biceps Curls", "Gym Free Weights", "strength", "biceps", "curl", "dumbbell", ""], ["gy:dumbbell triceps kickback", "Dumbbell Triceps Kickback", "Gym Free Weights", "strength", "triceps", "ext", "dumbbell", ""], ["gy:dumbbell upright row", "Dumbbell Upright Row", "Gym Free Weights", "strength", "shoulders", "raise", "dumbbell", ""], ["gy:dumbbell wide grip push-ups", "Dumbbell Wide Grip Push-Ups", "Gym Free Weights", "strength", "chest", "hpush", "dumbbell", "c"], ["gy:dumbbell wide shoulder press", "Dumbbell Wide Shoulder Press", "Gym Free Weights", "strength", "shoulders", "vpush", "dumbbell", "c"], ["gy:dumbbell wood choppers", "Dumbbell Wood Choppers", "Gym Free Weights", "core", "core", "rotate", "dumbbell", ""], ["gy:dumbbell wrist roll-ups", "Dumbbell Wrist Roll-Ups", "Gym Free Weights", "strength", "forearms", "wrist", "dumbbell", "x"], ["gy:dumbbell wrist turnovers", "Dumbbell Wrist Turnovers", "Gym Free Weights", "strength", "forearms", "wrist", "dumbbell", ""], ["gy:dumbbell z-press", "Dumbbell Z-Press", "Gym Free Weights", "strength", "shoulders", "vpush", "dumbbell", "c"], ["bw:chin-ups", "Chin-Ups", "Calisthenics", "strength", "back", "vpull", "bar", "c"], ["bw:pull-ups", "Pull-Ups", "Calisthenics", "strength", "back", "vpull", "bar", "c"], ["gy:barbell back squat", "Barbell Back Squat", "Gym Free Weights", "strength", "quads", "squat", "barbell", "xc"], ["gy:barbell front squat", "Barbell Front Squat", "Gym Free Weights", "strength", "quads", "squat", "barbell", "xc"], ["gy:goblet squat", "Goblet Squat", "Gym Free Weights", "strength", "quads", "squat", "dumbbell", "c"], ["gy:smith hack squat", "Smith Hack Squat", "Gym Machines", "strength", "quads", "squat", "smith", "c"], ["gy:leg press", "Leg Press", "Gym Machines", "strength", "quads", "squat", "machine", "c"], ["gy:leg extension machine", "Leg Extension Machine", "Gym Machines", "strength", "quads", "legext", "machine", ""], ["gy:dumbbell reverse lunge", "Dumbbell Reverse Lunge", "Gym Free Weights", "strength", "quads", "lunge", "dumbbell", "cu"], ["gy:dumbbell forward lunge", "Dumbbell Forward Lunge", "Gym Free Weights", "strength", "quads", "lunge", "dumbbell", "cu"], ["gy:machine belt squat", "Machine Belt Squat", "Gym Machines", "strength", "quads", "squat", "machine", "c"], ["gy:machine kneeling leg curl", "Machine Kneeling Leg Curl", "Gym Machines", "strength", "hamstrings", "legcurl", "machine", "e"], ["gy:standing single leg curl machine", "Standing Single Leg Curl Machine", "Gym Machines", "strength", "hamstrings", "legcurl", "machine", "u"], ["gy:barbell romanian deadlift", "Barbell Romanian Deadlift", "Gym Free Weights", "strength", "hamstrings", "hinge", "barbell", "xc"], ["bw:assisted nordic hamstring curl", "Assisted Nordic Hamstring Curl", "Calisthenics", "strength", "hamstrings", "legcurl", "body", "e"], ["gy:barbell hip thrust", "Barbell Hip Thrust", "Gym Free Weights", "strength", "glutes", "glute", "barbell", "b"], ["gy:machine hip thrust", "Machine Hip Thrust", "Gym Machines", "strength", "glutes", "glute", "machine", "b"], ["gy:cable glute kickback", "Cable Glute Kickback", "Gym Machines", "strength", "glutes", "glute", "cable", ""], ["gy:hip adduction machine", "Hip Adduction Machine", "Gym Machines", "strength", "adductors", "adduct", "machine", ""], ["gy:cable hip abduction", "Cable Hip Abduction", "Gym Machines", "strength", "glutes", "glute", "cable", ""], ["gy:barbell sumo deadlift", "Barbell Sumo Deadlift", "Gym Free Weights", "strength", "hamstrings", "hinge", "barbell", "xc"], ["gy:dumbbell sumo squat", "Dumbbell Sumo Squat", "Gym Free Weights", "strength", "quads", "squat", "dumbbell", "c"], ["gy:barbell deadlift", "Barbell Deadlift", "Gym Free Weights", "strength", "hamstrings", "hinge", "barbell", "xc"], ["gy:back extension 45 degree", "Back Extension 45 Degree", "Gym Machines", "strength", "lowback", "lowback", "machine", "b"], ["gy:reverse hyperextension machine", "Reverse Hyperextension Machine", "Gym Machines", "strength", "lowback", "lowback", "machine", "b"], ["gy:machine standing calf raise", "Machine Standing Calf Raise", "Gym Machines", "strength", "calves", "calf", "machine", ""], ["gy:leg press calf raise", "Leg Press Calf Raise", "Gym Machines", "strength", "calves", "calf", "machine", ""], ["gy:barbell bench press", "Barbell Bench Press", "Gym Free Weights", "strength", "chest", "hpush", "barbell", "c"], ["gy:barbell incline bench press", "Barbell Incline Bench Press", "Gym Free Weights", "strength", "chest", "hpush", "barbell", "c"], ["gy:barbell decline bench press", "Barbell Decline Bench Press", "Gym Free Weights", "strength", "chest", "hpush", "barbell", "c"], ["gy:machine chest press", "Machine Chest Press", "Gym Machines", "strength", "chest", "hpush", "machine", "c"], ["gy:machine incline chest press", "Machine Incline Chest Press", "Gym Machines", "strength", "chest", "hpush", "machine", "c"], ["gy:dumbbell chest fly", "Dumbbell Chest Fly", "Gym Free Weights", "strength", "chest", "fly", "dumbbell", ""], ["gy:low cable fly", "Low Cable Fly", "Gym Machines", "strength", "chest", "fly", "cable", ""], ["gy:assisted chest dip machine", "Assisted Chest Dip Machine", "Gym Machines", "strength", "triceps", "ext", "machine", "e"], ["gy:lat pulldown wide grip", "Lat Pulldown Wide Grip", "Gym Machines", "strength", "back", "vpull", "cable", "c"], ["gy:cable close grip lat pulldown", "Cable Close Grip Lat Pulldown", "Gym Machines", "strength", "back", "vpull", "cable", "c"], ["gy:straight arm cable pulldown", "Straight Arm Cable Pulldown", "Gym Machines", "strength", "back", "vpull", "cable", "c"], ["gy:assisted pull-up machine", "Assisted Pull-Up Machine", "Gym Machines", "strength", "back", "vpull", "machine", "ec"], ["gy:seated cable row", "Seated Cable Row", "Gym Machines", "strength", "back", "hpull", "cable", "ec"], ["gy:machine chest supported row overhand", "Machine Chest Supported Row Overhand", "Gym Machines", "strength", "back", "hpull", "machine", "ec"], ["gy:t-bar row", "T-Bar Row", "Gym Free Weights", "strength", "back", "hpull", "barbell", "xc"], ["gy:smith inverted row", "Smith Inverted Row", "Gym Machines", "strength", "back", "hpull", "smith", "c"], ["gy:barbell shrug", "Barbell Shrug", "Gym Free Weights", "strength", "back", "shrug", "barbell", ""], ["gy:barbell behind the neck press", "Barbell Behind the Neck Press", "Gym Free Weights", "strength", "shoulders", "vpush", "barbell", "xc"], ["gy:machine shoulder press", "Machine Shoulder Press", "Gym Machines", "strength", "shoulders", "vpush", "machine", "c"], ["gy:landmine press", "Landmine Press", "Gym Free Weights", "strength", "shoulders", "vpush", "barbell", "c"], ["gy:cable lateral raise", "Cable Lateral Raise", "Gym Machines", "strength", "shoulders", "raise", "cable", ""], ["gy:machine lateral raise", "Machine Lateral Raise", "Gym Machines", "strength", "shoulders", "raise", "machine", ""], ["gy:face pull", "Face Pull", "Gym Machines", "strength", "back", "hpull", "cable", "c"], ["gy:barbell curl", "Barbell Curl", "Gym Free Weights", "strength", "biceps", "curl", "barbell", ""], ["gy:ez-bar curl", "EZ-Bar Curl", "Gym Free Weights", "strength", "biceps", "curl", "barbell", ""], ["gy:dumbbell biceps curl", "Dumbbell Biceps Curl", "Gym Free Weights", "strength", "biceps", "curl", "dumbbell", ""], ["gy:machine preacher curl", "Machine Preacher Curl", "Gym Machines", "strength", "biceps", "curl", "machine", ""], ["gy:cable biceps curl", "Cable Biceps Curl", "Gym Machines", "strength", "biceps", "curl", "cable", ""], ["gy:dumbbell concentration curl", "Dumbbell Concentration Curl", "Gym Free Weights", "strength", "biceps", "curl", "dumbbell", ""], ["gy:cable triceps pushdown", "Cable Triceps Pushdown", "Gym Machines", "strength", "triceps", "ext", "cable", ""], ["gy:overhead cable triceps extension", "Overhead Cable Triceps Extension", "Gym Machines", "strength", "triceps", "ext", "cable", ""], ["gy:overhead dumbbell triceps extension", "Overhead Dumbbell Triceps Extension", "Gym Free Weights", "strength", "triceps", "ext", "dumbbell", ""], ["gy:cable skull crusher", "Cable Skull Crusher", "Gym Machines", "strength", "triceps", "ext", "cable", ""], ["gy:dumbbell skull crusher", "Dumbbell Skull Crusher", "Gym Free Weights", "strength", "triceps", "ext", "dumbbell", ""], ["gy:barbell close grip bench press", "Barbell Close Grip Bench Press", "Gym Free Weights", "strength", "triceps", "ext", "barbell", ""], ["bw:wide grip pull-ups", "Wide Grip Pull-Ups", "Calisthenics", "strength", "back", "vpull", "bar", "c"], ["bd:archer", "Resistance Band Archer", "Resistance Bands", "strength", "back", "hpull", "band", "ac"], ["bd:backward glute raises", "Resistance Band Backward Glute Raises", "Resistance Bands", "strength", "glutes", "glute", "band", ""], ["bd:bicep curls", "Resistance Band Bicep Curls", "Resistance Bands", "strength", "biceps", "curl", "band", ""], ["bd:bicep side pull", "Resistance Band Bicep Side Pull", "Resistance Bands", "strength", "biceps", "curl", "band", "u"], ["bd:chest crossover", "Resistance Band Chest Crossover", "Resistance Bands", "strength", "chest", "fly", "band", ""], ["bd:core resistance twist", "Resistance Band Core Resistance Twist", "Resistance Bands", "core", "core", "rotate", "band", ""], ["bd:hammer grip curls", "Resistance Band Hammer Grip Curls", "Resistance Bands", "strength", "biceps", "curl", "band", ""], ["bd:outer thigh raises", "Resistance Band Outer Thigh Raises", "Resistance Bands", "strength", "glutes", "glute", "band", ""], ["bd:overhead pulldown", "Resistance Band Overhead Pulldown", "Resistance Bands", "strength", "back", "vpull", "band", "c"], ["bd:overhead squat", "Resistance Band Overhead Squat", "Resistance Bands", "strength", "quads", "squat", "band", "c"], ["bd:21s curl", "Resistance Band 21s Curl", "Resistance Bands", "strength", "biceps", "curl", "band", ""], ["bd:chest fly", "Resistance Band Chest Fly", "Resistance Bands", "strength", "chest", "fly", "band", ""], ["bd:chest press", "Resistance Band Chest Press", "Resistance Bands", "strength", "chest", "hpush", "band", "c"], ["bd:clamshell", "Resistance Band Clamshell", "Resistance Bands", "strength", "glutes", "glute", "band", ""], ["bd:close-grip press", "Resistance Band Close-Grip Press", "Resistance Bands", "strength", "chest", "hpush", "band", "c"], ["bd:concentration curl", "Resistance Band Concentration Curl", "Resistance Bands", "strength", "biceps", "curl", "band", ""], ["bd:drag curl", "Resistance Band Drag Curl", "Resistance Bands", "strength", "biceps", "curl", "band", ""], ["bd:glute bridge", "Resistance Band Glute Bridge", "Resistance Bands", "strength", "glutes", "glute", "band", "b"], ["bd:high curl", "Resistance Band High Curl", "Resistance Bands", "strength", "biceps", "curl", "band", ""], ["bd:pull-aparts", "Resistance Band Pull-Aparts", "Resistance Bands", "strength", "back", "hpull", "band", "c"], ["bd:reverse curl", "Resistance Band Reverse Curl", "Resistance Bands", "strength", "biceps", "curl", "band", ""], ["bd:seated row", "Resistance Band Seated Row", "Resistance Bands", "strength", "back", "hpull", "band", "ec"], ["bd:single arm curl", "Resistance Band Single Arm Curl", "Resistance Bands", "strength", "biceps", "curl", "band", "u"], ["bd:single arm overhead extension", "Resistance Band Single Arm Overhead Extension", "Resistance Bands", "strength", "triceps", "ext", "band", "u"], ["bd:skull crusher", "Resistance Band Skull Crusher", "Resistance Bands", "strength", "triceps", "ext", "band", ""], ["bd:triceps extension", "Resistance Band Triceps Extension", "Resistance Bands", "strength", "triceps", "ext", "band", ""], ["bd:triceps kickback", "Resistance Band Triceps Kickback", "Resistance Bands", "strength", "triceps", "ext", "band", ""], ["bd:triceps pushdown", "Resistance Band Triceps Pushdown", "Resistance Bands", "strength", "triceps", "ext", "band", ""], ["bd:wide curl", "Resistance Band Wide Curl", "Resistance Bands", "strength", "biceps", "curl", "band", ""], ["bd:resisted lunge", "Resistance Band Resisted Lunge", "Resistance Bands", "strength", "quads", "lunge", "band", "cu"], ["bd:reverse fly", "Resistance Band Reverse Fly", "Resistance Bands", "strength", "shoulders", "raise", "band", ""], ["bd:shoulder front raise", "Resistance Band Shoulder Front Raise", "Resistance Bands", "strength", "shoulders", "raise", "band", ""], ["bd:side lunges", "Resistance Band Side Lunges", "Resistance Bands", "strength", "quads", "lunge", "band", "cu"], ["bd:squat and press", "Resistance Band Squat and Press", "Resistance Bands", "strength", "full", "full", "band", "c"], ["bd:squat and reverse fly", "Resistance Band Squat and Reverse Fly", "Resistance Bands", "strength", "full", "full", "band", "c"], ["bd:squats", "Resistance Band Squats", "Resistance Bands", "strength", "quads", "squat", "band", "c"], ["bd:triangle", "Resistance Band Triangle", "Resistance Bands", "strength", "shoulders", "raise", "band", ""], ["bd:tricep pulls", "Resistance Band Tricep Pulls", "Resistance Bands", "strength", "triceps", "ext", "band", ""], ["bd:upper back row", "Resistance Band Upper Back Row", "Resistance Bands", "strength", "back", "hpull", "band", "c"], ["bd:upright raises", "Resistance Band Upright Raises", "Resistance Bands", "strength", "shoulders", "raise", "band", ""], ["bw:arm clap push-ups", "Arm Clap Push-Ups", "Calisthenics", "strength", "chest", "hpush", "body", "ac"], ["bw:captains chair knee raise", "Captains Chair Knee Raise", "Calisthenics", "core", "core", "flex", "bar", "e"], ["gy:assisted chin-up machine", "Assisted Chin-Up Machine", "Gym Machines", "strength", "back", "vpull", "machine", "ec"], ["bw:banded narrow pull-ups", "Banded Narrow Pull-Ups", "Calisthenics", "strength", "back", "vpull", "bar", "ec"], ["bw:banded neutral pull-ups", "Banded Neutral Pull-Ups", "Calisthenics", "strength", "back", "vpull", "bar", "ec"], ["gy:bent over cable chest fly", "Bent Over Cable Chest Fly", "Gym Machines", "strength", "chest", "fly", "cable", ""], ["bw:treadmill brisk incline walking", "Treadmill Brisk Incline Walking", "HIIT and Cardio", "cardio", "cardio", "cardio", "cardio", ""], ["bw:treadmill brisk walking", "Treadmill Brisk Walking", "HIIT and Cardio", "cardio", "cardio", "cardio", "cardio", ""], ["gy:cable chest press", "Cable Chest Press", "Gym Machines", "strength", "chest", "hpush", "cable", "c"], ["gy:cable close-grip high row", "Cable Close-Grip High Row", "Gym Machines", "strength", "back", "hpull", "cable", "c"], ["gy:cable decline press", "Cable Decline Press", "Gym Machines", "strength", "chest", "hpush", "cable", "c"], ["gy:cable high row", "Cable High Row", "Gym Machines", "strength", "back", "hpull", "cable", "c"], ["gy:cable half-kneeling one-arm lat pulldown", "Cable Half-Kneeling One-Arm Lat Pulldown", "Gym Machines", "strength", "back", "vpull", "cable", "ec"], ["gy:cable hip extension", "Cable Hip Extension", "Gym Machines", "strength", "glutes", "glute", "cable", ""], ["gy:cable incline close-grip shoulder press", "Cable Incline Close-Grip Shoulder Press", "Gym Machines", "strength", "shoulders", "vpush", "cable", "c"], ["gy:cable incline cross body curl", "Cable Incline Cross Body Curl", "Gym Machines", "strength", "biceps", "curl", "cable", ""], ["gy:cable incline curl", "Cable Incline Curl", "Gym Machines", "strength", "biceps", "curl", "cable", ""], ["gy:cable incline press", "Cable Incline Press", "Gym Machines", "strength", "chest", "hpush", "cable", "c"], ["gy:cable incline squeeze press", "Cable Incline Squeeze Press", "Gym Machines", "strength", "chest", "hpush", "cable", "c"], ["gy:cable incline triceps extension", "Cable Incline Triceps Extension", "Gym Machines", "strength", "triceps", "ext", "cable", ""], ["gy:cable kneeling pull-through", "Cable Kneeling Pull-Through", "Gym Machines", "strength", "hamstrings", "hinge", "cable", "bec"], ["gy:cable one-arm side crunch", "Cable One-Arm Side Crunch", "Gym Machines", "core", "core", "flex", "cable", "u"], ["gy:cable preacher curl", "Cable Preacher Curl", "Gym Machines", "strength", "biceps", "curl", "cable", ""], ["gy:cable romanian deadlift", "Cable Romanian Deadlift", "Gym Machines", "strength", "hamstrings", "hinge", "cable", "c"], ["gy:cable seated crunch", "Cable Seated Crunch", "Gym Machines", "core", "core", "flex", "cable", "e"], ["gy:cable seated decline wide-grip row", "Cable Seated Decline Wide-Grip Row", "Gym Machines", "strength", "back", "hpull", "cable", "ec"], ["gy:cable side bend", "Cable Side Bend", "Gym Machines", "core", "core", "rotate", "cable", "u"], ["gy:cable side straight-arm pulldown", "Cable Side Straight-Arm Pulldown", "Gym Machines", "strength", "back", "vpull", "cable", "cu"], ["gy:cable standing hip flexion", "Cable Standing Hip Flexion", "Gym Machines", "core", "core", "flex", "cable", ""], ["gy:cable straight arm pushdown", "Cable Straight Arm Pushdown", "Gym Machines", "strength", "back", "vpull", "cable", "c"], ["gy:cable standing one-arm pulldown", "Cable Standing One-Arm Pulldown", "Gym Machines", "strength", "back", "vpull", "cable", "c"], ["gy:cable upright row", "Cable Upright Row", "Gym Machines", "strength", "shoulders", "raise", "cable", ""], ["gy:calf machine", "Calf Machine", "Gym Machines", "strength", "calves", "calf", "machine", ""], ["gy:decline rotation crunch", "Decline Rotation Crunch", "Gym Machines", "core", "core", "rotate", "machine", ""], ["gy:decline weighted crunch", "Decline Weighted Crunch", "Gym Machines", "core", "core", "flex", "machine", ""], ["bw:elliptical trainer", "Elliptical Trainer", "HIIT and Cardio", "cardio", "cardio", "cardio", "cardio", ""], ["bw:elliptical static walk", "Elliptical Static Walk", "HIIT and Cardio", "cardio", "cardio", "cardio", "cardio", ""], ["gy:barbell palms-up wrist curls", "Barbell Palms-Up Wrist Curls", "Gym Free Weights", "strength", "forearms", "wrist", "barbell", ""], ["bw:march and clap", "March and Clap", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", "a"], ["bw:high jump", "High Jump", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", "x"], ["bw:the hundred", "The Hundred", "Bodyweight", "core", "core", "flex", "body", ""], ["bw:dynamic roll-ups", "Dynamic Roll-Ups", "Bodyweight", "core", "core", "flex", "body", "x"], ["gy:dumbbell weighted crunches", "Dumbbell Weighted Crunches", "Gym Free Weights", "core", "core", "flex", "dumbbell", ""], ["gy:decline sit-ups", "Decline Sit-Ups", "Gym Machines", "core", "core", "flex", "machine", "x"], ["bw:air bike", "Air Bike", "HIIT and Cardio", "cardio", "cardio", "cardio", "cardio", ""], ["gy:lever kneeling twist", "Lever Kneeling Twist", "Gym Machines", "core", "core", "rotate", "machine", "e"], ["gy:machine decline chest press", "Machine Decline Chest Press", "Gym Machines", "strength", "chest", "hpush", "machine", "c"], ["gy:machine hip extension", "Machine Hip Extension", "Gym Machines", "strength", "lowback", "lowback", "machine", "b"], ["gy:cable lying face pull", "Cable Lying Face Pull", "Gym Machines", "strength", "back", "hpull", "cable", "c"], ["gy:machine forward facing v squat", "Machine Forward Facing V Squat", "Gym Machines", "strength", "quads", "squat", "machine", "c"], ["bw:front lever hold", "Front Lever Hold", "Calisthenics", "core", "core", "antiext", "bar", "a"], ["bw:front neck resistance", "Front Neck Resistance", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:hanging around the world", "Hanging Around the World", "Calisthenics", "core", "core", "rotate", "bar", "a"], ["gy:barbell high pull", "Barbell High Pull", "Gym Free Weights", "strength", "shoulders", "raise", "barbell", ""], ["bw:inchworms", "Inchworms", "Mobility and Stretch", "mobility", "", "", "body", ""], ["bw:jacks and burpees", "Jacks and Burpees", "HIIT and Cardio", "hiit", "cardio", "hiit", "body", "x"], ["bw:hanging knee raises", "Hanging Knee Raises", "Calisthenics", "core", "core", "flex", "bar", ""], ["gy:cable kneeling lat pulldown", "Cable Kneeling Lat Pulldown", "Gym Machines", "strength", "back", "vpull", "cable", "ec"], ["gy:cable kneeling low high chop", "Cable Kneeling Low High Chop", "Gym Machines", "core", "core", "rotate", "cable", "e"], ["gy:cable kneeling woodchop", "Cable Kneeling Woodchop", "Gym Machines", "core", "core", "rotate", "cable", "e"], ["gy:lat pulldown", "Lat Pulldown", "Gym Machines", "strength", "back", "vpull", "cable", "c"], ["bw:hanging leg raises", "Hanging Leg Raises", "Calisthenics", "core", "core", "flex", "bar", ""], ["gy:lever crossover lat pulldown", "Lever Crossover Lat Pulldown", "Gym Machines", "strength", "back", "vpull", "cable", "c"], ["gy:lever deadlift", "Lever Deadlift", "Gym Machines", "strength", "hamstrings", "hinge", "machine", "xc"], ["gy:lever pullover", "Lever Pullover", "Gym Machines", "strength", "back", "vpull", "machine", "c"], ["gy:lever romanian deadlift", "Lever Romanian Deadlift", "Gym Machines", "strength", "hamstrings", "hinge", "machine", "c"], ["gy:cable low high chop", "Cable Low High Chop", "Gym Machines", "core", "core", "rotate", "cable", ""], ["gy:machine alternating curl", "Machine Alternating Curl", "Gym Machines", "strength", "biceps", "curl", "machine", "u"], ["gy:machine bicep curl", "Machine Bicep Curl", "Gym Machines", "strength", "biceps", "curl", "machine", ""], ["gy:machine chest-supported row", "Machine Chest-Supported Row", "Gym Machines", "strength", "back", "hpull", "machine", "ec"], ["gy:machine crossover pulldown", "Machine Crossover Pulldown", "Gym Machines", "strength", "back", "vpull", "cable", "c"], ["gy:machine one-arm lat pulldown", "Machine One-Arm Lat Pulldown", "Gym Machines", "strength", "back", "vpull", "cable", "c"], ["gy:machine seated dip", "Machine Seated Dip", "Gym Machines", "strength", "triceps", "ext", "machine", "e"], ["gy:machine seated shoulder press", "Machine Seated Shoulder Press", "Gym Machines", "strength", "shoulders", "vpush", "machine", "ec"], ["gy:machine seated triceps extension", "Machine Seated Triceps Extension", "Gym Machines", "strength", "triceps", "ext", "machine", "e"], ["gy:machine seated triceps press", "Machine Seated Triceps Press", "Gym Machines", "strength", "triceps", "ext", "machine", "e"], ["gy:lever military press", "Lever Military Press", "Gym Machines", "strength", "shoulders", "vpush", "machine", "c"], ["gy:machine shrug", "Machine Shrug", "Gym Machines", "strength", "back", "shrug", "machine", ""], ["gy:machine triceps extension", "Machine Triceps Extension", "Gym Machines", "strength", "triceps", "ext", "machine", ""], ["bw:hanging oblique knee raises", "Hanging Oblique Knee Raises", "Calisthenics", "core", "core", "rotate", "bar", ""], ["gy:cable oblique rotation", "Cable Oblique Rotation", "Gym Machines", "core", "core", "rotate", "cable", ""], ["gy:cable one arm chest press", "Cable One Arm Chest Press", "Gym Machines", "strength", "chest", "hpush", "cable", "cu"], ["gy:cable one arm kneeling press", "Cable One Arm Kneeling Press", "Gym Machines", "strength", "chest", "hpush", "cable", "ecu"], ["gy:cable one arm overhead press", "Cable One Arm Overhead Press", "Gym Machines", "strength", "shoulders", "vpush", "cable", "cu"], ["gy:cable one arm rotational row", "Cable One Arm Rotational Row", "Gym Machines", "strength", "back", "hpull", "cable", "cu"], ["gy:cable one arm shoulder press", "Cable One Arm Shoulder Press", "Gym Machines", "strength", "shoulders", "vpush", "cable", "cu"], ["gy:cable one arm chest fly", "Cable One Arm Chest Fly", "Gym Machines", "strength", "chest", "fly", "cable", "u"], ["gy:cable one arm underhand triceps extension", "Cable One Arm Underhand Triceps Extension", "Gym Machines", "strength", "triceps", "ext", "cable", "u"], ["gy:barbell pronated grip row", "Barbell Pronated Grip Row", "Gym Free Weights", "strength", "back", "hpull", "barbell", "c"], ["bw:recumbent bike", "Recumbent Bike", "HIIT and Cardio", "cardio", "cardio", "cardio", "cardio", ""], ["bw:treadmill relaxed walking", "Treadmill Relaxed Walking", "HIIT and Cardio", "cardio", "cardio", "cardio", "cardio", ""], ["gy:reverse grip cable row", "Reverse Grip Cable Row", "Gym Machines", "strength", "back", "hpull", "cable", "c"], ["gy:reverse grip lat pulldown", "Reverse Grip Lat Pulldown", "Gym Machines", "strength", "back", "vpull", "cable", "c"], ["gy:reverse grip pull down machine", "Reverse Grip Pull Down Machine", "Gym Machines", "strength", "back", "vpull", "cable", "c"], ["bw:roman chair leg raise", "Roman Chair Leg Raise", "Calisthenics", "core", "core", "flex", "bar", "e"], ["gy:cable rope squat", "Cable Rope Squat", "Gym Machines", "strength", "quads", "squat", "cable", "c"], ["gy:machine rotary torso", "Machine Rotary Torso", "Gym Machines", "core", "core", "rotate", "machine", ""], ["bw:rowing machine", "Rowing Machine", "HIIT and Cardio", "cardio", "cardio", "cardio", "cardio", ""], ["gy:seated machine hamstring curl", "Seated Machine Hamstring Curl", "Gym Machines", "strength", "hamstrings", "legcurl", "machine", "e"], ["gy:seated one leg hamstring curl", "Seated One Leg Hamstring Curl", "Gym Machines", "strength", "hamstrings", "legcurl", "machine", "eu"], ["gy:cable seated overhead curl", "Cable Seated Overhead Curl", "Gym Machines", "strength", "biceps", "curl", "cable", "e"], ["gy:machine triceps dip", "Machine Triceps Dip", "Gym Machines", "strength", "triceps", "ext", "machine", ""], ["gy:barbell shoulder press", "Barbell Shoulder Press", "Gym Free Weights", "strength", "shoulders", "vpush", "barbell", "c"], ["bw:side neck resistance", "Side Neck Resistance", "Mobility and Stretch", "mobility", "", "", "body", "u"], ["bw:treadmill slow incline walking", "Treadmill Slow Incline Walking", "HIIT and Cardio", "cardio", "cardio", "cardio", "cardio", ""], ["gy:smith behind the neck press", "Smith Behind the Neck Press", "Gym Machines", "strength", "shoulders", "vpush", "smith", "xc"], ["gy:smith bench press", "Smith Bench Press", "Gym Machines", "strength", "chest", "hpush", "smith", "c"], ["gy:smith bulgarian split squat", "Smith Bulgarian Split Squat", "Gym Machines", "strength", "quads", "lunge", "smith", "cu"], ["gy:smith decline bench press", "Smith Decline Bench Press", "Gym Machines", "strength", "chest", "hpush", "smith", "c"], ["gy:smith incline bench press", "Smith Incline Bench Press", "Gym Machines", "strength", "chest", "hpush", "smith", "c"], ["gy:smith leg press", "Smith Leg Press", "Gym Machines", "strength", "quads", "squat", "smith", "c"], ["gy:smith reverse calf raise", "Smith Reverse Calf Raise", "Gym Machines", "strength", "calves", "calf", "smith", ""], ["gy:smith seated overhead press", "Smith Seated Overhead Press", "Gym Machines", "strength", "shoulders", "vpush", "smith", "ec"], ["gy:smith shrug", "Smith Shrug", "Gym Machines", "strength", "back", "shrug", "smith", ""], ["gy:smith standing calf raise", "Smith Standing Calf Raise", "Gym Machines", "strength", "calves", "calf", "smith", ""], ["gy:smith upright row", "Smith Upright Row", "Gym Machines", "strength", "shoulders", "raise", "smith", ""], ["gy:smith wide shrug", "Smith Wide Shrug", "Gym Machines", "strength", "back", "shrug", "smith", ""], ["bw:spiderman push-ups", "Spiderman Push-Ups", "Calisthenics", "strength", "chest", "hpush", "body", "ac"], ["gy:cable standing rope row", "Cable Standing Rope Row", "Gym Machines", "strength", "back", "hpull", "cable", "c"], ["bw:stepmill", "StepMill", "HIIT and Cardio", "cardio", "cardio", "cardio", "cardio", ""], ["bw:stepper machine", "Stepper Machine", "HIIT and Cardio", "cardio", "cardio", "cardio", "cardio", ""], ["gy:barbell supinated grip row", "Barbell Supinated Grip Row", "Gym Free Weights", "strength", "back", "hpull", "barbell", "c"], ["bw:teaser", "Teaser", "Bodyweight", "core", "core", "antiext", "body", "x"], ["bw:tricep dips", "Tricep Dips", "Calisthenics", "strength", "triceps", "ext", "body", ""], ["gy:cable upper chest fly", "Cable Upper Chest Fly", "Gym Machines", "strength", "chest", "fly", "cable", ""], ["gy:machine v squat", "Machine V Squat", "Gym Machines", "strength", "quads", "squat", "machine", "c"], ["gy:v-bar pulldown", "V-Bar Pulldown", "Gym Machines", "strength", "back", "vpull", "cable", "c"], ["bw:v-sit hold", "V-Sit Hold", "Calisthenics", "core", "core", "antiext", "body", "x"], ["gy:wide grip lat pulldown", "Wide Grip Lat Pulldown", "Gym Machines", "strength", "back", "vpull", "cable", "c"], ["gy:barbell wide grip row", "Barbell Wide Grip Row", "Gym Free Weights", "strength", "back", "hpull", "barbell", "xc"], ["gy:machine wide-grip lat pulldown", "Machine Wide-Grip Lat Pulldown", "Gym Machines", "strength", "back", "vpull", "cable", "c"], ["bw:cross legged lumbar twist", "Cross Legged Lumbar Twist", "Mobility and Stretch", "mobility", "core", "rotate", "body", ""], ["gy:barbell zercher squat", "Barbell Zercher Squat", "Gym Free Weights", "strength", "quads", "squat", "barbell", "xc"], ["bw:8-point salute", "8-Point Salute", "Yoga", "yoga", "", "", "body", ""], ["bw:accomplished eagle", "Accomplished Eagle", "Yoga", "yoga", "", "", "body", ""], ["bw:awkward pose", "Awkward Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:bird of paradise", "Bird of Paradise", "Yoga", "yoga", "", "", "body", ""], ["bw:boat", "Boat", "Yoga", "yoga", "", "", "body", ""], ["bw:bound side angle", "Bound Side Angle", "Yoga", "yoga", "", "", "body", "u"], ["bw:bow pose", "Bow Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:bridge", "Bridge", "Yoga", "yoga", "glutes", "glute", "body", ""], ["bw:camel", "Camel", "Yoga", "yoga", "", "", "body", ""], ["bw:cat", "Cat", "Yoga", "yoga", "", "", "body", "b"], ["bw:chair pose", "Chair Pose", "Yoga", "yoga", "", "", "chair", "e"], ["bw:chair twist", "Chair Twist", "Yoga", "yoga", "core", "rotate", "chair", "e"], ["bw:chapasana", "Chapasana", "Yoga", "yoga", "", "", "body", ""], ["bw:childs pose", "Childs Pose", "Yoga", "yoga", "", "", "body", "b"], ["bw:cobra", "Cobra", "Yoga", "yoga", "", "", "body", "b"], ["bw:cow", "Cow", "Yoga", "yoga", "", "", "body", "b"], ["bw:yoga crow pose", "Yoga Crow Pose", "Yoga", "yoga", "", "", "body", "a"], ["bw:dancer", "Dancer", "Yoga", "yoga", "", "", "body", ""], ["bw:downward facing hero", "Downward Facing Hero", "Yoga", "yoga", "", "", "body", ""], ["bw:eagle", "Eagle", "Yoga", "yoga", "", "", "body", ""], ["bw:easy lizard", "Easy Lizard", "Yoga", "yoga", "", "", "body", "e"], ["bw:easy marichi", "Easy Marichi", "Yoga", "yoga", "", "", "body", "e"], ["bw:easy wild thing", "Easy Wild Thing", "Yoga", "yoga", "", "", "body", "e"], ["bw:extended arms chair pose", "Extended Arms Chair Pose", "Yoga", "yoga", "", "", "body", "e"], ["bw:fire log pose", "Fire Log Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:yoga fish pose", "Yoga Fish Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:foot-to-finger i", "Foot-to-Finger I", "Yoga", "yoga", "", "", "body", ""], ["bw:foot-to-finger ii", "Foot-to-Finger II", "Yoga", "yoga", "", "", "body", ""], ["bw:foot-to-finger iii", "Foot-to-Finger III", "Yoga", "yoga", "", "", "body", ""], ["bw:forearm plank", "Forearm Plank", "Yoga", "yoga", "core", "antiext", "body", "b"], ["bw:forward fold with hands behind", "Forward Fold with Hands Behind", "Yoga", "yoga", "", "", "body", ""], ["bw:frog pose", "Frog Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:full cobra", "Full Cobra", "Yoga", "yoga", "", "", "body", "b"], ["bw:gate pose", "Gate Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:goddess", "Goddess", "Yoga", "yoga", "", "", "body", ""], ["bw:half boat", "Half Boat", "Yoga", "yoga", "", "", "body", ""], ["bw:half frog", "Half Frog", "Yoga", "yoga", "", "", "body", ""], ["bw:half moon pose", "Half Moon Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:herons pose", "Herons Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:high lunge", "High Lunge", "Yoga", "yoga", "quads", "lunge", "body", "cu"], ["bw:high plank", "High Plank", "Yoga", "yoga", "core", "antiext", "body", ""], ["bw:high prayer variation", "High Prayer Variation", "Yoga", "yoga", "", "", "body", ""], ["bw:humble warrior", "Humble Warrior", "Yoga", "yoga", "", "", "body", ""], ["bw:lazy bird", "Lazy Bird", "Yoga", "yoga", "", "", "body", ""], ["bw:lizard pose", "Lizard Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:locust pose variation", "Locust Pose Variation", "Yoga", "yoga", "lowback", "lowback", "body", "b"], ["bw:locust pose", "Locust Pose", "Yoga", "yoga", "lowback", "lowback", "body", "b"], ["bw:locust with fingers interlaced", "Locust with Fingers Interlaced", "Yoga", "yoga", "lowback", "lowback", "body", "b"], ["bw:lotus pose", "Lotus Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:low lunge with twist", "Low Lunge with Twist", "Yoga", "yoga", "quads", "lunge", "body", "cu"], ["bw:low lunge", "Low Lunge", "Yoga", "yoga", "quads", "lunge", "body", "cu"], ["bw:marichis pose", "Marichis Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:modified side angle", "Modified Side Angle", "Yoga", "yoga", "", "", "body", "u"], ["bw:modified side plank", "Modified Side Plank", "Yoga", "yoga", "core", "antiext", "body", "bu"], ["bw:mountain pose", "Mountain Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:puppy pose", "Puppy Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:reclining bound angle", "Reclining Bound Angle", "Yoga", "yoga", "", "", "body", ""], ["bw:revolved head-to-knee variation", "Revolved Head-to-Knee Variation", "Yoga", "yoga", "", "", "body", ""], ["bw:seated forward fold", "Seated Forward Fold", "Yoga", "yoga", "", "", "body", "e"], ["bw:seated hero", "Seated Hero", "Yoga", "yoga", "", "", "body", "e"], ["bw:seated side bend", "Seated Side Bend", "Yoga", "yoga", "core", "rotate", "body", "eu"], ["bw:seated spinal twist", "Seated Spinal Twist", "Yoga", "yoga", "core", "rotate", "body", "e"], ["bw:shoulder stand", "Shoulder Stand", "Yoga", "yoga", "", "", "body", ""], ["bw:side bend with fingers interlaced", "Side Bend with Fingers Interlaced", "Yoga", "yoga", "core", "rotate", "body", "u"], ["bw:side crow", "Side Crow", "Yoga", "yoga", "", "", "body", "au"], ["bw:single leg bridge", "Single Leg Bridge", "Yoga", "yoga", "glutes", "glute", "body", "bu"], ["bw:single leg side plank", "Single Leg Side Plank", "Yoga", "yoga", "core", "antiext", "body", "bu"], ["bw:sphinx pose", "Sphinx Pose", "Yoga", "yoga", "", "", "body", "b"], ["bw:staff pose", "Staff Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:standing backbend", "Standing Backbend", "Yoga", "yoga", "", "", "body", ""], ["bw:standing foot lift", "Standing Foot Lift", "Yoga", "yoga", "", "", "body", ""], ["bw:standing forward fold", "Standing Forward Fold", "Yoga", "yoga", "", "", "body", ""], ["bw:standing side bend", "Standing Side Bend", "Yoga", "yoga", "core", "rotate", "body", "u"], ["bw:standing split", "Standing Split", "Yoga", "yoga", "", "", "body", "u"], ["bw:supine spinal twist", "Supine Spinal Twist", "Yoga", "yoga", "core", "rotate", "body", ""], ["bw:supported standing backbend", "Supported Standing Backbend", "Yoga", "yoga", "", "", "body", "e"], ["bw:tiger with bow", "Tiger with Bow", "Yoga", "yoga", "", "", "body", ""], ["bw:tiger", "Tiger", "Yoga", "yoga", "", "", "body", ""], ["bw:tree pose", "Tree Pose", "Yoga", "yoga", "", "", "body", ""], ["bw:twisted forward fold", "Twisted Forward Fold", "Yoga", "yoga", "core", "rotate", "body", ""], ["bw:upward facing bound angle", "Upward Facing Bound Angle", "Yoga", "yoga", "", "", "body", ""], ["bw:upward facing bow", "Upward Facing Bow", "Yoga", "yoga", "", "", "body", ""], ["bw:vishnus couch", "Vishnus Couch", "Yoga", "yoga", "", "", "body", ""], ["bw:warrior i", "Warrior I", "Yoga", "yoga", "", "", "body", ""], ["bw:yoga warrior ii", "Yoga Warrior II", "Yoga", "yoga", "", "", "body", ""], ["bw:warrior iii", "Warrior III", "Yoga", "yoga", "", "", "body", ""], ["bw:wide angle seated forward bend", "Wide Angle Seated Forward Bend", "Yoga", "yoga", "", "", "body", "e"], ["bw:wide fold with hands behind", "Wide Fold with Hands Behind", "Yoga", "yoga", "", "", "body", ""], ["bw:wide stance forward fold ii", "Wide Stance Forward Fold II", "Yoga", "yoga", "", "", "body", ""], ["bw:wide stance forward fold", "Wide Stance Forward Fold", "Yoga", "yoga", "", "", "body", ""], ["bw:wide stance side stretch", "Wide Stance Side Stretch", "Yoga", "yoga", "", "", "body", "u"], ["bw:wide stance twisted fold", "Wide Stance Twisted Fold", "Yoga", "yoga", "core", "rotate", "body", ""], ["bw:wild thing", "Wild Thing", "Yoga", "yoga", "", "", "body", ""], ["bw:wind-relieving pose variation", "Wind-Relieving Pose Variation", "Yoga", "yoga", "", "", "body", ""], ["bw:x legged spinal twist", "X Legged Spinal Twist", "Yoga", "yoga", "core", "rotate", "body", ""], ["bw:yoga squat with bind", "Yoga Squat with Bind", "Yoga", "yoga", "quads", "squat", "body", "c"], ["bw:yoga squat", "Yoga Squat", "Yoga", "yoga", "quads", "squat", "body", "c"]].map(([k, n, f, kind, m, p, e, fl]) => ({ k, n, f, kind, m, p, e, fl }));
const FAM_DROP = /\b(dumbbell|barbell|cable|machine|smith|lever|resistance|band|banded|alternating|single|one|arm|leg|seated|standing|chair|yoga|easy|modified|dynamic|active|hold|variation|ii|iii|i|weighted|assisted|kneeling|kneeled|half|full|wide|narrow|close|grip|reverse|side|lying|bent|over|overhead|low|high|front|back|with|and|to|the|ez|bar|plate|loaded|version|duration|chest)\b/g;
const FAM_KEY = [[/plank/i, 'plank'], [/bridge/i, 'bridge'], [/crunch|sit-?up/i, 'crunch'], [/forward fold|forward bend|\bfold\b/i, 'fold'], [/twist/i, 'twist'], [/circle/i, 'circle'], [/\bkicks?\b/i, 'kick'], [/side bend/i, 'side bend'], [/neck/i, 'neck'], [/\bcat\b|\bcow\b/i, 'cat-cow'], [/warrior/i, 'warrior'], [/cobra|sphinx|upward facing/i, 'backbend'], [/child/i, 'child'], [/pigeon/i, 'pigeon'], [/lunge/i, 'lunge'], [/hip flexor/i, 'hip flexor'], [/hamstring stretch|calf and ham/i, 'hamstring stretch'], [/locust|superman/i, 'locust'], [/bird dog/i, 'bird dog'], [/jack/i, 'jacks'], [/burpee/i, 'burpee'], [/mountain/i, 'mountain climber'], [/knee raise|leg raise|leg lift/i, 'leg raise']];
const famOf = n => { const k = FAM_KEY.find(([rx]) => rx.test(n)); return k ? k[1] : famOf0(n); };
const famOf0 = n => { const w = n.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(FAM_DROP, ' ').trim().split(/\s+/).filter(Boolean).map(x => x.length > 3 ? x.replace(/s$/, '') : x); return w.slice(-2).join(' ') || n.toLowerCase(); };
const BODY_REGIONS = [/neck/i, /shoulder|arm|chest|deltoid|tricep|eagle|cactus|wiper|wrist|forearm|punch|pec/i, /back|spin|thoracic|\bcat\b|\bcow\b|thread|twist|lumbar|cobra|sphinx|child|puppy|locust|\bbow\b|bird dog|bridge/i, /hip|glute|pigeon|butterfly|cobbler|frog|90-90|lizard|squat|bound angle/i, /hamstring|fold|forward bend|hurdler|calf|knee|ankle|leg|toe|heel|staff/i, /quad|lunge|flexor|hero|warrior|dancer/i, /side|lateral|bend|windmill|triangle|gate|reach|half moon/i];
/* full-body variety: one per body region in turn, never two of the same exercise family */
function xVaried(pool, n, r, seed = []) {
  const sh = shuffleS(pool, r), out = [...seed], fams = new Set(seed.map(x => famOf(x.n)));
  for (let pass = 0; out.length < n && pass < 4; pass++) for (const rx of BODY_REGIONS) { if (out.length >= n) break; const x = sh.find(y => !out.includes(y) && rx.test(y.n) && !fams.has(famOf(y.n))); if (x) { out.push(x); fams.add(famOf(x.n)); } }
  for (const y of sh) { if (out.length >= n) break; if (!out.includes(y) && !fams.has(famOf(y.n))) { out.push(y); fams.add(famOf(y.n)); } }
  return out.slice(0, n);
}
const hashS = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const shuffleS = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const MINS = [15, 30, 45, 60, 90, 120];
const NEX = { build: { ss: [4, 6, 8, 10, 14, 16], no: [3, 4, 6, 8, 11, 13] }, lose: { ss: [5, 8, 11, 14, 18, 20], no: [4, 6, 8, 10, 14, 16] }, both: { ss: [4, 7, 9, 12, 16, 18], no: [3, 5, 7, 9, 13, 15] } };
const nexFor = (goal, mins, ss) => NEX[goal || 'both'][ss ? 'ss' : 'no'][Math.max(0, MINS.indexOf(+mins))];
const LEGS = new Set(['quads', 'hamstrings', 'glutes', 'calves', 'adductors']);
const XT = {
  fullA: ['quads:squat', 'chest:hpush', 'back:hpull', 'hamstrings:hinge', 'shoulders:vpush', 'back:vpull', 'glutes:glute', 'core:antiext', 'biceps:curl', 'triceps:ext', 'quads:lunge', 'shoulders:raise', 'chest:fly', 'hamstrings:legcurl', 'calves:calf', 'core:rotate', 'core:flex', 'back:hpull', 'full:full', 'chest:hpush'],
  fullB: ['hamstrings:hinge', 'back:vpull', 'chest:hpush', 'quads:lunge', 'shoulders:raise', 'back:hpull', 'core:flex', 'triceps:ext', 'biceps:curl', 'glutes:glute', 'chest:fly', 'quads:squat', 'shoulders:vpush', 'calves:calf', 'core:rotate', 'hamstrings:legcurl', 'core:antiext', 'chest:hpush', 'back:shrug', 'full:carry'],
  fullC: ['quads:squat', 'back:hpull', 'shoulders:vpush', 'glutes:glute', 'chest:hpush', 'back:vpull', 'core:rotate', 'hamstrings:legcurl', 'biceps:curl', 'triceps:ext', 'quads:lunge', 'chest:fly', 'shoulders:raise', 'core:antiext', 'calves:calf', 'back:shrug', 'core:flex', 'full:full', 'hamstrings:hinge', 'back:hpull'],
  upper: ['chest:hpush', 'back:vpull', 'shoulders:vpush', 'back:hpull', 'chest:fly', 'biceps:curl', 'triceps:ext', 'shoulders:raise', 'chest:hpush', 'back:hpull', 'biceps:curl', 'triceps:ext', 'core:antiext', 'shoulders:raise', 'back:shrug', 'forearms:wrist', 'core:rotate', 'chest:fly', 'back:vpull', 'triceps:ext'],
  lower: ['quads:squat', 'hamstrings:hinge', 'quads:lunge', 'hamstrings:legcurl', 'glutes:glute', 'quads:legext', 'calves:calf', 'core:flex', 'adductors:adduct', 'glutes:glute', 'core:rotate', 'quads:squat', 'core:antiext', 'hamstrings:hinge', 'calves:calf', 'quads:lunge', 'glutes:glute', 'core:flex', 'hamstrings:legcurl', 'core:rotate'],
  push: ['chest:hpush', 'shoulders:vpush', 'chest:hpush', 'chest:fly', 'shoulders:raise', 'triceps:ext', 'triceps:ext', 'chest:fly', 'shoulders:raise', 'core:antiext', 'chest:hpush', 'shoulders:vpush', 'triceps:ext', 'core:flex', 'shoulders:raise', 'chest:fly', 'core:rotate', 'triceps:ext', 'chest:hpush', 'shoulders:raise'],
  pull: ['back:vpull', 'back:hpull', 'back:vpull', 'back:hpull', 'shoulders:raise', 'biceps:curl', 'biceps:curl', 'back:shrug', 'core:flex', 'back:hpull', 'biceps:curl', 'forearms:wrist', 'back:vpull', 'core:rotate', 'shoulders:raise', 'biceps:curl', 'back:hpull', 'core:antiext', 'back:vpull', 'forearms:wrist'],
  chestBi: ['chest:hpush', 'biceps:curl', 'chest:hpush', 'biceps:curl', 'chest:fly', 'biceps:curl', 'chest:hpush', 'core:flex', 'chest:fly', 'biceps:curl', 'core:antiext', 'forearms:wrist', 'chest:hpush', 'core:rotate', 'chest:fly', 'biceps:curl', 'back:vpull', 'core:flex'],
  backTri: ['back:vpull', 'triceps:ext', 'back:hpull', 'triceps:ext', 'back:vpull', 'triceps:ext', 'back:hpull', 'core:rotate', 'back:shrug', 'triceps:ext', 'core:antiext', 'back:hpull', 'triceps:ext', 'core:flex', 'back:vpull', 'chest:hpush', 'back:hpull', 'triceps:ext'],
  legsSh: ['quads:squat', 'shoulders:vpush', 'hamstrings:hinge', 'shoulders:raise', 'quads:lunge', 'shoulders:raise', 'hamstrings:legcurl', 'glutes:glute', 'shoulders:vpush', 'calves:calf', 'quads:legext', 'shoulders:raise', 'core:flex', 'adductors:adduct', 'core:antiext', 'calves:calf', 'glutes:glute', 'shoulders:raise'],
  chestTri: ['chest:hpush', 'triceps:ext', 'chest:hpush', 'chest:fly', 'triceps:ext', 'chest:hpush', 'triceps:ext', 'chest:fly', 'core:antiext', 'triceps:ext', 'chest:hpush', 'core:flex', 'chest:fly', 'triceps:ext', 'core:rotate', 'chest:hpush'],
  backBi: ['back:vpull', 'back:hpull', 'biceps:curl', 'back:vpull', 'biceps:curl', 'back:hpull', 'back:shrug', 'biceps:curl', 'core:flex', 'back:hpull', 'biceps:curl', 'forearms:wrist', 'back:vpull', 'core:rotate', 'biceps:curl', 'back:hpull'],
  legsGl: ['quads:squat', 'hamstrings:hinge', 'glutes:glute', 'quads:lunge', 'hamstrings:legcurl', 'glutes:glute', 'quads:legext', 'calves:calf', 'adductors:adduct', 'glutes:glute', 'core:flex', 'quads:squat', 'core:antiext', 'calves:calf', 'hamstrings:hinge', 'glutes:glute'],
  shAbs: ['shoulders:vpush', 'core:flex', 'shoulders:raise', 'core:antiext', 'shoulders:raise', 'core:rotate', 'shoulders:vpush', 'core:flex', 'shoulders:raise', 'back:shrug', 'core:antiext', 'shoulders:raise', 'core:rotate', 'shoulders:vpush', 'core:flex', 'shoulders:raise'],
  isoChest: ['chest:hpush', 'chest:hpush', 'chest:fly', 'chest:hpush', 'chest:fly', 'chest:hpush', 'core:antiext', 'chest:fly', 'core:flex', 'chest:hpush', 'chest:fly', 'core:rotate', 'chest:hpush', 'chest:fly', 'core:flex', 'chest:hpush'],
  isoBack: ['back:vpull', 'back:hpull', 'back:vpull', 'back:hpull', 'back:shrug', 'back:vpull', 'back:hpull', 'core:rotate', 'back:vpull', 'back:hpull', 'core:antiext', 'back:shrug', 'back:hpull', 'core:flex', 'back:vpull', 'back:hpull'],
  isoLegs: ['quads:squat', 'hamstrings:hinge', 'quads:lunge', 'hamstrings:legcurl', 'quads:legext', 'glutes:glute', 'calves:calf', 'quads:squat', 'adductors:adduct', 'hamstrings:hinge', 'glutes:glute', 'calves:calf', 'quads:lunge', 'core:flex', 'hamstrings:legcurl', 'glutes:glute'],
  isoShoulders: ['shoulders:vpush', 'shoulders:raise', 'shoulders:raise', 'shoulders:vpush', 'shoulders:raise', 'back:shrug', 'shoulders:raise', 'core:antiext', 'shoulders:vpush', 'shoulders:raise', 'core:rotate', 'shoulders:raise', 'back:shrug', 'core:flex', 'shoulders:vpush', 'shoulders:raise'],
  isoArms: ['biceps:curl', 'triceps:ext', 'biceps:curl', 'triceps:ext', 'biceps:curl', 'triceps:ext', 'forearms:wrist', 'biceps:curl', 'triceps:ext', 'core:flex', 'biceps:curl', 'triceps:ext', 'forearms:wrist', 'biceps:curl', 'triceps:ext', 'core:antiext'],
  isoCore: ['core:antiext', 'core:flex', 'core:rotate', 'core:antiext', 'core:flex', 'core:rotate', 'LB', 'core:antiext', 'core:flex', 'core:rotate', 'glutes:glute', 'core:antiext', 'core:flex', 'core:rotate', 'LB', 'core:flex'],
  compound: ['quads:squat', 'chest:hpush', 'back:hpull', 'hamstrings:hinge', 'shoulders:vpush', 'back:vpull', 'quads:lunge', 'full:full', 'full:carry', 'chest:hpush', 'back:hpull', 'core:antiext', 'quads:squat', 'back:vpull', 'hamstrings:hinge', 'shoulders:vpush', 'core:rotate', 'full:full', 'quads:lunge', 'chest:hpush'],
};
const XT_TITLE = { fullA: 'Full Body A', fullB: 'Full Body B', fullC: 'Full Body C', upper: 'Upper Body', lower: 'Lower Body', push: 'Push · Chest, Shoulders, Triceps', pull: 'Pull · Back & Biceps', chestBi: 'Chest & Biceps', backTri: 'Back & Triceps', legsSh: 'Legs & Shoulders', chestTri: 'Chest & Triceps', backBi: 'Back & Biceps', legsGl: 'Legs & Glutes', shAbs: 'Shoulders & Abs', isoChest: 'Chest', isoBack: 'Back', isoLegs: 'Legs', isoShoulders: 'Shoulders', isoArms: 'Arms', isoCore: 'Core & Abs', compound: 'Full Compound' };
const XT_TAG = { fullA: 'A', fullB: 'B', fullC: 'C', upper: 'U', lower: 'L', push: 'P', pull: 'Pl', chestBi: 'CB', backTri: 'BT', legsSh: 'LS', chestTri: 'CT', backBi: 'BB', legsGl: 'LG', shAbs: 'SA', isoChest: 'Ch', isoBack: 'Bk', isoLegs: 'Lg', isoShoulders: 'Sh', isoArms: 'Ar', isoCore: 'Co', compound: 'C' };
const XSPLIT = { full: ['fullA', 'fullB', 'fullC'], ul: ['upper', 'lower'], ppl: ['push', 'pull', 'lower'], pairs: ['chestBi', 'backTri', 'legsSh'], iso: ['isoChest', 'isoBack', 'isoLegs', 'isoShoulders', 'isoArms', 'isoCore'], compound: ['compound'] };
const XSPLIT_NAME = { auto: '✨ Recommended', full: 'Full Body', ul: 'Upper / Lower', ppl: 'Push / Pull / Legs', pairs: 'Pairs · 2 muscles a day', iso: 'Isolation · 1 muscle a day', compound: 'Compound · many muscles' };
const autoSplit = n => n <= 3 ? 'full' : n === 4 ? 'ul' : n === 5 ? 'syn5' : 'ppl';
const splitList = p => { const s = p.split === 'auto' || !p.split ? autoSplit(p.days.length) : p.split; return s === 'syn5' ? ['chestTri', 'backBi', 'legsGl', 'shAbs', 'fullA'] : XSPLIT[s]; };
const splitName = p => { const s = p.split === 'auto' || !p.split ? autoSplit(p.days.length) : p.split; return s === 'syn5' ? 'Chest·Tri / Back·Bi / Legs / Shoulders·Abs / Full' : XSPLIT_NAME[s]; };
const PREF = { gym: { machine: 3.5, cable: 3, smith: 2, barbell: 2, dumbbell: 2 }, home: { dumbbell: 3, band: 2.5, bar: 2.5, body: 2, chair: 1 } };
const eqSet = (place, equip) => place === 'gym' ? new Set(['machine', 'cable', 'smith', 'barbell', 'dumbbell']) : new Set(['body', ...(equip || [])]);
const HOLD = /plank|hold|wall sit|hollow|front lever|v-sit|bird dog|superman|swimmer|ski sit/i;

/* gym supersets: first exercise on a machine, second right next to it */
const EQ_MACH = new Set(['machine', 'cable', 'smith']);
const SSX_NAME = { mm: 'Machine + Machine', md: 'Machine + Dumbbells', mb: 'Machine + Bodyweight' };
const STAND_BW = new Set(['Squats', 'Lunges', 'Rear Lunges', 'Heisman Lunges', 'Back and Forth Squat', 'Squat and Reach', 'Toe Touch Squat', 'Bouncing Squat', 'Bulgarian Squat', 'Wall Sit', 'Ski Sit', 'Single Calf Raises', 'Air Row', 'Incline Push-Ups', 'Tricep Dips']);
const xRegion = m => m === 'LB' || m === 'core' || m === 'full' || m === 'lowback' ? '*' : LEGS.has(m) ? 'L' : 'U';
const REGION_M = { U: ['chest', 'back', 'shoulders', 'biceps', 'triceps'], L: ['quads', 'hamstrings', 'glutes', 'calves'] };
function xPick(m, p, ctx, avoid = new Set()) {
  let pool = m === 'LB' ? XC.filter(x => x.fl.includes('b') && (x.kind === 'strength' || x.kind === 'core'))
    : XC.filter(x => (x.kind === 'strength' || x.kind === 'core') && x.m === m && (p === '*' || x.p === p));
  pool = pool.filter(x => ctx.eq.has(x.e));
  if (ctx.stand) pool = pool.filter(x => STAND_BW.has(x.n));
  else if (ctx.place === 'gym') pool = pool.filter(x => !/push-?up|plank/i.test(x.n));
  if (ctx.main && ctx.place === 'gym' && pool.some(x => x.e !== 'body' && x.e !== 'band')) pool = pool.filter(x => x.e !== 'body' && x.e !== 'band');
  if (ctx.back) pool = pool.filter(x => !x.fl.includes('x'));
  if (ctx.easy) pool = pool.filter(x => !x.fl.includes('a'));
  const fam = ctx.fams || new Set();
  let fresh = pool.filter(x => !ctx.used.has(x.k) && !avoid.has(x.k) && !fam.has(famOf(x.n)));
  if (!fresh.length) fresh = pool.filter(x => !avoid.has(x.k) && !fam.has(famOf(x.n)));
  if (!fresh.length) return null;
  let tot = 0; const w = fresh.map(x => { const v = (ctx.pref[x.e] || 1) * (x.fl.includes('c') && ctx.main ? 1.6 : 1) * (x.fl.includes('e') && ctx.easy ? 1.5 : 1); tot += v; return v; });
  let t = ctx.rand() * tot; for (let i = 0; i < fresh.length; i++) { t -= w[i]; if (t <= 0) return fresh[i]; } return fresh[fresh.length - 1];
}
function xAlts(x, ctx) {
  const okA = y => ctx.eq.has(y.e) && (!ctx.stand || STAND_BW.has(y.n)) && (ctx.stand || ctx.place !== 'gym' || !/push-?up|plank/i.test(y.n));
  let pool = XC.filter(y => y.k !== x.k && y.m === x.m && y.p === x.p && okA(y) && (!ctx.back || !y.fl.includes('x')));
  if (!pool.length) pool = XC.filter(y => y.k !== x.k && y.m === x.m && (y.kind === 'strength' || y.kind === 'core') && okA(y) && (!ctx.back || !y.fl.includes('x')));
  const r = rng(hashS(x.k)), sc = y => (ctx.pref[y.e] || 1) + (y.e !== x.e ? .5 : 0) + r();
  return pool.map(y => [sc(y), y]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(([, y]) => ({ n: y.n, v: y.k }));
}
function xDose(goal, x, main, ctx) {
  const hold = HOLD.test(x.n);
  let sets = goal === 'build' ? (main ? 4 : 3) : 3;
  if (ctx.easy) sets = Math.min(sets, 3);
  if (ctx.light) sets = Math.max(2, sets - 1);
  let reps = hold ? (goal === 'lose' ? '40s' : '30s') : goal === 'build' ? (main ? '6–8' : '8–12') : goal === 'lose' ? '12–15' : '10–12';
  if (!hold && (x.m === 'calves' || x.m === 'core' || x.m === 'forearms')) reps = goal === 'lose' ? '15–20' : '12–15';
  if (!hold && x.fl.includes('u')) reps += ' / side';
  const rest = goal === 'build' ? (main ? 90 : 60) : goal === 'lose' ? 30 : 45;
  return { sets, reps, rest };
}
const timedEx = x => ({ n: x.n, v: x.k });
const RX_WARM = /circle|rotation|roll|swing|march|twist|inchworm|reach|opener|wiper|cactus/i, RX_COOL = /stretch|fold|pigeon|child|bend|hurdler|lumbar|neck/i;
/* warm-up = the muscles you are about to train, all standing — no mat, works anywhere in the gym */
const WARM_Z = {
  sh: ['Forward Arm Circles', 'Backward Arm Circles', 'Backward Shoulder Circles', 'Extended Arm Circles', 'Opposite Arm Circles'],
  ch: ['Shoulder Opener', 'Standing Chest Stretch'],
  bk: ['Upper Back Stretch', 'Rotation Resistance'],
  ar: ['Wrist Circles', 'Tricep Stretch', 'Deltoid Stretch'],
  tr: ['Standing Torso Twist'],
  hip: ['Hip Circles'],
  kn: ['Knee Circles', 'Ankle Twist'],
  lg: ['Squats', 'Lunges', 'Rear Lunges', 'Squat and Reach'],
  ham: ['Butt Kicks', 'High Knees', 'Step Touch'],
};
const WARM_ORDER = { U: ['sh', 'ch', 'bk', 'ar', 'tr'], L: ['hip', 'lg', 'kn', 'ham', 'tr'], F: ['sh', 'ch', 'tr', 'hip', 'lg'] };
function xZone(items) { let u = 0, l = 0; items.forEach(it => { const x = XC.find(y => y.k === it.v); if (!x) return; const g = xRegion(x.m); if (g === 'U') u++; else if (g === 'L') l++; }); return !l && !u ? 'F' : !l ? 'U' : !u ? 'L' : u / (u + l) >= .75 ? 'U' : l / (u + l) >= .75 ? 'L' : 'F'; }
function xWarm(zone, n, r, back) {
  const out = []; for (const z of WARM_ZONE_LIST(zone)) { if (out.length >= n) break; const opts = shuffleS(WARM_Z[z].map(nm => XC.find(x => x.n === nm && x.e !== 'chair')).filter(x => x && (!back || !x.fl.includes('x'))), r); if (opts[0]) out.push(opts[0]); }
  return out;
}
const WARM_ZONE_LIST = zone => WARM_ORDER[zone] || WARM_ORDER.F;
function xWarmCardio(zone, r, back) {
  const names = zone === 'U' ? ['Rowing Machine', 'Elliptical Trainer'] : zone === 'L' ? ['Recumbent Bike', 'Stepper Machine', 'Treadmill Brisk Incline Walking'] : ['Elliptical Trainer', 'Rowing Machine', 'Air Bike'];
  const pool = names.filter(nm => !(back && nm === 'Rowing Machine')).map(nm => XC.find(x => x.n === nm)).filter(Boolean);
  return shuffleS(pool, r)[0] || null;
}
function xFill(kind, rx, n, r, back) {
  let pool = XC.filter(x => x.kind === kind && x.e !== 'chair' && (!rx || rx.test(x.n)));
  if (back) pool = pool.filter(x => !x.fl.includes('x') && !/jump|burpee|tuck|frog|hop/i.test(x.n));
  return xVaried(pool, n, r);
}
/* one strength session */
function xSession(p, tk, mins, ctx, di) {
  const goal = p.goal || 'both', ss = p.ss !== false, N = Math.min(Math.round(nexFor(goal, mins, ss) * 1.5) + 2, NEX[goal].ss[5] + (ss ? 0 : -2)), nLB = ctx.back ? (mins <= 30 ? 1 : 2) : 0;
  let slots = []; let legs = 0;
  const tpl = XT[tk];
  for (let i = 0; slots.length < N + 8 && i < tpl.length * 2; i++) {
    const s = tpl[i % tpl.length]; const m = s.split(':')[0];
    if (ctx.back && LEGS.has(m)) { legs++; if (legs % 5 === 2 || legs % 5 === 4) continue; }
    slots.push(s);
  }
  slots = slots.slice(0, N - nLB);
  if (nLB) slots.splice(Math.min(2, slots.length), 0, 'LB');
  if (nLB > 1) slots.splice(Math.min(6, slots.length), 0, 'LB');
  const FOC = { arms: di % 2 ? 'triceps:ext' : 'biceps:curl', glutes: 'glutes:glute', abs: 'core:*', shoulders: 'shoulders:raise', back: 'back:hpull' };
  (p.focus || []).forEach(f => FOC[f] && slots.push(FOC[f]));
  const gymSS = ss && ctx.place === 'gym', ssx = SSX_NAME[p.ssx] ? p.ssx : 'md', solo = goal === 'build' ? 1 : 0;
  if (gymSS) { const rest = slots.slice(solo), ord = slots.slice(0, solo); const R = t => xRegion(t.split(':')[0]); while (rest.length) { const a = rest.shift(); ord.push(a); if (!rest.length) break; let j = rest.findIndex(b => b !== 'LB' && (R(a) === '*' || R(b) === '*' || R(a) === R(b))); if (j < 0) j = rest.findIndex(b => b !== 'LB'); if (j < 0) continue; ord.push(rest.splice(j, 1)[0]); } slots = ord; }
  const items = [], avoid = new Set(); ctx.fams = new Set(); let leadM = null;
  slots.forEach((s, i) => {
    const role = !gymSS ? '' : i < solo ? 'solo' : (i - solo) % 2 === 0 ? 'lead' : 'partner', grp = !gymSS ? 0 : i < solo ? 0 : solo + Math.floor((i - solo) / 2);
    ctx.main = role !== 'partner' && (i === 0 || (goal === 'build' && i < 2));
    const [m, pp] = s === 'LB' ? ['LB', '*'] : s.split(':');
    let x = null; const eq0 = ctx.eq;
    if (role === 'lead' || role === 'partner') {
      if (role === 'lead') leadM = null;
      ctx.eq = role === 'lead' || ssx === 'mm' ? EQ_MACH : ssx === 'md' ? new Set(['dumbbell']) : new Set(['body']);
      ctx.stand = role === 'partner' && ssx === 'mb';
      const reg = role === 'partner' && leadM ? xRegion(leadM) : xRegion(m);
      if (role !== 'partner' || !leadM || ssx !== 'mm' || xRegion(m) === '*' || reg === '*' || xRegion(m) === reg) x = xPick(m, pp || '*', ctx, avoid);
      if (!x && role === 'partner' && m !== 'LB') { const r0 = rng(hashS(ctx.seed + '|' + i)); const tryM = [...(REGION_M[reg === '*' ? xRegion(m) : reg] || []), 'core']; for (const mm of shuffleS(tryM, r0)) { x = xPick(mm, '*', ctx, avoid); if (x) break; } }
      if (!x && role === 'lead' && m !== 'LB') x = xPick(m, '*', ctx, avoid);
      if (!x && role === 'lead' && m !== 'LB') { const rg = xRegion(m), r0 = rng(hashS(ctx.seed + '|L' + i)); for (const mm of shuffleS(rg === '*' ? [...REGION_M.U, ...REGION_M.L] : REGION_M[rg], r0)) { x = xPick(mm, '*', ctx, avoid); if (x) break; } }
      if (!x) ctx.eq = eq0, ctx.stand = false;
      if (!x && (role === 'lead' || m === 'LB')) x = xPick(m, pp || '*', ctx, avoid);
      if (x && role === 'lead') leadM = x.m;
      if (!x) { ctx.eq = eq0; ctx.stand = false; return; }
    } else x = xPick(m, pp || '*', ctx, avoid);
    if (!x) return;
    avoid.add(x.k); ctx.used.add(x.k); ctx.fams.add(famOf(x.n));
    const d = xDose(goal, x, i === 0 && x.fl.includes('c'), ctx);
    const ll = lastLift(x.n, x.k), top = +String(d.reps).split('–').pop().replace(/\D.*$/, '');
    const note = s === 'LB' ? '🛡️ Lower-back care' : ll && +String(ll.reps).replace(/\D.*$/, '') >= top && x.k.startsWith('gy') ? `⬆️ You hit ${ll.reps} last time — try ${+ll.w + 2.5} kg` : '';
    items.push({ n: x.n, v: x.k, sets: d.sets, reps: d.reps, rest: d.rest, note, slot: s === 'LB' ? 'lowback' : '', alts: xAlts(x, ctx), grp });
    ctx.eq = eq0; ctx.stand = false;
  });
  /* groups: supersets (pairs) or circuits */
  const regroup = () => { if (gymSS) { const gm = new Map(); items.forEach((it, j) => { if (!gm.has(it.grp)) gm.set(it.grp, []); gm.get(it.grp).push(j); }); return [...gm.values()]; } const groups = []; let i = 0; if (ss && goal === 'build' && items.length) { groups.push([0]); i = 1; } const gs = !ss ? 1 : goal === 'lose' ? (items.length >= 10 ? 4 : 3) : 2; while (i < items.length) { groups.push(Array.from({ length: Math.min(gs, items.length - i) }, (_, j) => i + j)); i += gs; } return groups; };
  const r = rng(hashS(tk + ctx.seed + di));
  const s = { title: XT_TITLE[tk], tag: XT_TAG[tk], custom: true, items, groups: regroup(), innerRest: goal === 'lose' && ss ? 15 : 0, groupRest: goal === 'build' ? 75 : goal === 'lose' ? 60 : 60 };
  const gym = ctx.place === 'gym', cardioM = () => shuffleS(XC.filter(x => x.kind === 'cardio' && !/relaxed|slow/i.test(x.n)), r)[0];
  const gx = gym ? [p.gymx || 'none'].flat() : [];
  const zone = xZone(items);
  s.warm = xWarm(zone, mins <= 15 ? (zone === 'F' ? 3 : 2) : zone === 'F' ? 5 : 4, r, ctx.back).map(timedEx);
  if (gym && mins > 15) { const c = xWarmCardio(zone, r, ctx.back); if (c) s.warm.unshift({ ...timedEx(c), secs: 300 }); }
  s.cool = xFill('mobility', RX_COOL, mins <= 15 ? 2 : gym ? (gx.includes('stretch') ? 10 : 6) : 3, r, ctx.back).map(timedEx);

  /* keep the session inside the chosen time */
  for (let g = 0; g < 30 && items.length > 3 && sessionMins(s) > mins * 1.05; g++) {
    if (gymSS) { const lbN = items.filter(it => it.slot === 'lowback').length, gs0 = [...new Set(items.map(it => it.grp))].reverse().filter(q => q !== 0); let gr = gs0.find(q => !items.some(it => it.grp === q && it.slot === 'lowback')); if (gr == null) gr = gs0.find(q => lbN - items.filter(it => it.grp === q && it.slot === 'lowback').length >= nLB); if (gr == null) break; for (let j = items.length - 1; j >= 0; j--) if (items[j].grp === gr) items.splice(j, 1); }
    else { let j = items.length - 1; while (j > 0 && items[j].slot === 'lowback') j--; items.splice(j, 1); }
    s.groups = regroup();
  }
  if (xZone(items) !== zone) { const cw = s.warm.length && s.warm[0].secs === 300 ? [s.warm[0]] : []; s.warm = [...cw, ...xWarm(xZone(items), s.warm.length - cw.length, r, ctx.back).map(timedEx)]; }
  for (let g = 0; g < 40 && sessionMins(s) < mins * 0.92; g++) { const it = items.filter(x => !HOLD.test(x.n)).sort((x, y) => x.sets - y.sets)[0]; if (!it || it.sets >= 5) break; it.sets++; }
  /* gym days close with what you chose: treadmill, cardio HIIT, stretching, bodyweight or nothing */
  const close = gym ? gx[0] : 'none';
  if (close === 'treadmill') { const c = XC.find(x => /treadmill brisk incline/i.test(x.n)) || cardioM(); if (c) s.cardio = { ...timedEx(c), secs: (mins >= 60 ? 15 : 10) * 60 }; }
  if (close === 'hiit') { const c = shuffleS(XC.filter(x => x.kind === 'cardio' && /bike|row|elliptical|stepmill|stepper/i.test(x.n)), r)[0]; if (c) s.finisher = { items: [timedEx(c)], rounds: mins >= 60 ? 8 : 6, work: 40, rest: 20, label: 'Cardio HIIT' }; }
  if (close === 'body') s.finisher = { items: xVaried(XC.filter(x => (x.kind === 'strength' || x.kind === 'core') && x.e === 'body' && !x.fl.includes('a') && (!ctx.back || !x.fl.includes('x'))), 3, r).map(timedEx), rounds: 2, work: 40, rest: 20, label: 'Bodyweight finisher' };
  return s;
}
/* recovery / extra days: HIIT, Yoga, Stretch, Mobility, Chair Soft, Cardio */
const XREC = { hiit: ['🔥', 'HIIT'], yoga: ['🧘', 'Yoga'], stretch: ['🙆', 'Stretch'], mobility: ['🛡️', 'Mobility & Back care'], soft: ['🪑', 'Home soft workout'], cardio: ['🚶', 'Cardio'], rest: ['🌿', 'Rest'] };
function xRecovery(type, mins, ctx, seed) {
  const M = Math.min(Math.max(15, Math.round((+mins || 30) / 2)), 30), r = rng(hashS(type + seed));
  if (type === 'hiit') { const it = xFill('hiit', null, 6, r, ctx.back || ctx.easy).map(timedEx); return { title: 'HIIT', mode: 'timed', items: it, work: 40, rest: 20, rounds: Math.max(2, Math.min(4, Math.round(M / 6))), roundRest: 60, warm: false }; }
  if (type === 'cardio') { const c = XC.filter(x => x.kind === 'cardio' && (ctx.place === 'gym' || /walking/i.test(x.n))); const x = shuffleS(c, r)[0]; return { title: ctx.place === 'gym' ? 'Cardio' : 'Cardio · brisk walk', mode: 'timed', items: x ? [timedEx(x)] : [], work: M * 60, rest: 0, rounds: 1, roundRest: 0, warm: false }; }
  /* few exercises, repeated in rounds, with real rest: [folder, filter, work s, rest s, exercises] */
  const src = { yoga: ['yoga', null, 60, 15], stretch: ['mobility', RX_COOL, 45, 15], mobility: ['mobility', null, 45, 15], soft: ['soft', null, 45, 15] }[type];
  const nEx = Math.max(6, Math.min(15, Math.round(M * 60 / (2 * (src[2] + src[3])))));
  const ADV_Y = /crow|shoulder stand|bird of paradise|standing split|upward facing bow|wild thing|lotus|plow|handstand/i;
  const chairOK = type === 'soft';
  const RX_YSTRETCH = /fold|stretch|child|pigeon|cobra|sphinx|twist|bend|lizard|frog|hero|bound angle|puppy|\bcat\b|\bcow\b|low lunge|gate|wind/i;
  let pool = XC.filter(x => x.kind === src[0] && (chairOK || x.e !== 'chair') && (!src[1] || src[1].test(x.n)) && !(type === 'yoga' && (ctx.back || ctx.easy) && ADV_Y.test(x.n)));
  if (type === 'stretch') pool = [...pool, ...XC.filter(x => x.kind === 'yoga' && RX_YSTRETCH.test(x.n) && !ADV_Y.test(x.n) && !/chair/i.test(x.n))];
  let lbSeed = [];
  if (type === 'mobility') lbSeed = xVaried(XC.filter(x => x.fl.includes('b') && (x.kind === 'yoga' || (x.kind === 'core' && x.e === 'body')) && !/plank|v-sit|teaser/i.test(x.n)), 3, r);
  let it = xVaried(pool, nEx, r, lbSeed);
  const rounds = 2;
  return { title: type === 'yoga' ? 'Yoga · Stretch' : type === 'stretch' ? 'Stretch' : type === 'mobility' ? 'Mobility & Back care · Stretch' : 'Home soft workout', mode: 'timed', items: it.map(timedEx), work: src[2], rest: src[3], rounds, roundRest: 45, warm: false };
}
/* minutes ramp: fastest healthy way from start to goal */
const STEP_W = { 15: 2, 30: 3, 45: 4, 60: 6, 90: 8, 120: 8 };
function xRamp(p) {
  const a = MINS.indexOf(+p.m0), b = MINS.indexOf(+p.m1);
  if (a < 0 || b < 0 || a === b) return [[+p.m0 || 45, 0]];
  const dir = b > a ? 1 : -1, lv = []; for (let i = a; i !== b; i += dir) lv.push(MINS[i]);
  const k = p.gap === '6+' ? 1.25 : p.gap === 'now' ? .75 : 1;
  let ws = lv.map(m => dir > 0 ? STEP_W[m] * k : 2);
  const tot = ws.reduce((x, y) => x + y, 0), R = +p.ramp || tot; if (tot > R) ws = ws.map(w => Math.max(1, w * R / tot));
  let acc = 0; const out = lv.map((m, i) => { const st = Math.round(acc); acc += ws[i]; return [m, st]; }); out.push([MINS[b], Math.round(acc)]); return out;
}
const xMinsAt = (p, wAbs) => { const r = xRamp(p); let m = r[0][0]; r.forEach(([mm, st]) => { if (wAbs >= st) m = mm; }); return m; };
const DOW_ORDER = d => (d + 6) % 7;
const _xWk = new Map();
function xWeek(p, wAbs) {
  const key = JSON.stringify(p) + '|' + wAbs + '|' + (S.lifts || []).length;
  if (_xWk.has(key)) return _xWk.get(key);
  const days = [...p.days].map(Number).sort((a, b) => DOW_ORDER(a) - DOW_ORDER(b)), sl = splitList(p), mins = xMinsAt(p, wAbs);
  const light = wAbs > 0 && (wAbs + 1) % 6 === 0, block = Math.floor(Math.max(0, wAbs) / 4), seed = (p.start || '') + '|' + block;
  const ctx = { used: new Set(), rand: rng(hashS(seed)), back: !!p.back, easy: p.gap === '6+' && wAbs < 8, light, seed };
  const out = {};
  days.forEach((d, i) => {
    const place = (p.dayPlace && p.dayPlace[d]) || (p.place === 'both' ? (i % 2 ? 'home' : 'gym') : p.place);
    Object.assign(ctx, { place, eq: eqSet(place, p.equip), pref: PREF[place] });
    const tk = sl[(wAbs * days.length + i) % sl.length], s = xSession(p, tk, mins, ctx, i);
    if (p.place === 'both') s.title += place === 'gym' ? ' · Gym' : ' · Home';
    if (light) s.title += ' · 🌿 light';
    out[d] = s;
  });
  Object.entries(p.other || {}).forEach(([d, t]) => { if (t && t !== 'rest' && !out[d]) { const place = p.place === 'gym' ? 'gym' : 'home'; Object.assign(ctx, { place, eq: eqSet(place, p.equip), pref: PREF[place] }); out[d] = Object.assign(xRecovery(t, mins, ctx, seed + d), { tag: XREC[t][0], rec: true }); } });
  const w = { days: out, st: { phase: `${mins} min${light ? ' · 🌿 lighter week' : ''}`, mins, light } };
  if (_xWk.size > 100) _xWk.clear(); _xWk.set(key, w); return w;
}
function xOn(p, k) {
  const len = +p.len || 12, mon0 = mondayOf(p.start), wAbs = Math.floor((dayNum(k) - dayNum(mon0)) / 7);
  const base = { week: ((wAbs % len) + len) % len + 1, weeks: len, round: Math.floor(Math.max(0, wAbs) / len) + 1, wAbs };
  if (k < p.start) return Object.assign(base, { rest: true });
  const w = xWeek(p, wAbs), s = w.days[dow(k)];
  return s ? Object.assign(base, { session: s, st: w.st }) : Object.assign(base, { rest: true, st: w.st });
}
const _planOn = planOn;
planOn = function (p, k) { return p && p.kind === 'custom' ? xOn(p, k) : _planOn(p, k); };
const _planLabel = planLabel;
planLabel = function (p) {
  if (!p || p.kind !== 'custom') return _planLabel(p);
  const G = { lose: 'Lose weight', build: 'Gain muscle', both: 'Lose & build' }[p.goal], P = { gym: 'Gym', home: 'Home', both: 'Gym + Home' }[p.place];
  const dp = Object.values(p.dayPlace || {}), DAYS = p.place === 'both' && dp.length ? `${dp.filter(x => x === 'gym').length} gym + ${dp.filter(x => x === 'home').length} home days` : `${p.days.length} days`;
  return `${P} · ${G} · ${DAYS} · ${splitName(p)} · ${p.m0 === p.m1 ? p.m0 + ' min' : p.m0 + '→' + p.m1 + ' min'}${p.back ? ' · 🛡️' : ''}`;
};

/* player: supersets, circuits, warm-up & cool-down from your videos */
const _buildQueue = buildQueue;
buildQueue = function (s) {
  if (!s.custom) return _buildQueue(s);
  const q = [];
  (s.warm || []).forEach(e => q.push({ t: 'timed', e, secs: e.secs || 30, phase: e.secs ? 'Warm-up · cardio' : 'Warm-up · mobility' }));
  const G = s.groups || s.items.map((_, i) => [i]);
  G.forEach((g, gi) => {
    const its = g.map(i => s.items[i]), sets = Math.max(...its.map(e => +e.sets || 1)), lab = its.length === 2 ? 'Superset' : its.length > 2 ? 'Circuit' : '';
    for (let k = 1; k <= sets; k++) its.forEach((e, j) => {
      if (k > (+e.sets || 1)) return;
      q.push({ t: 'set', e, set: k, sets: +e.sets || 1, tag: lab ? `${lab} ${String.fromCharCode(65 + gi)}${j + 1}` : '' });
      const lastOfRound = j === its.length - 1, veryLast = gi === G.length - 1 && k === sets && lastOfRound;
      if (!lastOfRound) { if (s.innerRest) q.push({ t: 'rest', secs: s.innerRest }); }
      else if (!veryLast) q.push({ t: 'rest', secs: its.length > 1 ? s.groupRest || 90 : (+e.rest || 90) });
    });
  });
  if (s.finisher) { q.push({ t: 'rest', secs: 60 }); for (let r = 0; r < s.finisher.rounds; r++) s.finisher.items.forEach((e, i) => { q.push({ t: 'timed', e, secs: s.finisher.work, phase: `${s.finisher.label || 'Finisher'} · round ${r + 1}` }); if (!(r === s.finisher.rounds - 1 && i === s.finisher.items.length - 1)) q.push({ t: 'rest', secs: s.finisher.rest }); }); }
  if (s.cardio) q.push({ t: 'timed', e: s.cardio, secs: s.cardio.secs, phase: 'Cardio' });
  (s.cool || []).forEach(e => q.push({ t: 'timed', e, secs: 40, phase: 'Cool-down · stretch' }));
  return q;
};
const _sessionMins = sessionMins;
sessionMins = function (s) {
  if (!s || !s.custom) return _sessionMins(s);
  const lift = sum(s.items.map(i => (+i.sets || 1) * 35)), G = s.groups || s.items.map((_, i) => [i]);
  const rests = sum(G.map(g => { const its = g.map(i => s.items[i]), sets = Math.max(...its.map(e => +e.sets || 1)); return sets * (its.length > 1 ? (s.groupRest || 90) + (its.length - 1) * (s.innerRest || 10) : (+its[0].rest || 90)); }));
  return Math.round((lift + rests + sum((s.warm || []).map(e => e.secs || 30)) + (s.cool || []).length * 40 + (s.finisher ? s.finisher.items.length * s.finisher.rounds * 60 : 0) + (s.cardio ? s.cardio.secs : 0)) / 60);
};

/* ---------- Build my routine: one question per screen ---------- */
const DAYS7 = [[1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri'], [6, 'Sat'], [0, 'Sun']];
const CWQ = [
  { k: 'place', q: 'Where will you train?', o: [['gym', '🏋️ Gym'], ['home', '🏠 Home'], ['both', '🔁 Both · alternate']] },
  { k: 'equip', q: 'What do you have at home?', hint: 'Pick all that apply — leave empty for no equipment.', multi: 1, when: a => a.place !== 'gym', o: [['dumbbell', '🏋️ Dumbbells'], ['band', '➰ Elastic bands'], ['bar', '🤸 Pull-up bar'], ['chair', '🪑 Chair']] },
  { k: 'week', q: 'Plan your week', hint: 'Tap each day: where you train, a recovery session, or rest.', week: 1 },
  { k: 'gymx', q: '🏁 How do you want to finish your gym days?', hint: 'Added after your machine workout, on top of your time. Every gym day already ends with a full stretch.', when: a => a.place !== 'home', o: [['treadmill', '🚶 Treadmill walk · 10–15 min'], ['hiit', '🔥 Cardio HIIT · bike / rower'], ['stretch', '🙆 Extra stretching · 10 stretches'], ['body', '💪 Bodyweight finisher'], ['none', '✖️ Nothing']] },
  { k: 'goal', q: 'Your main goal', o: [['lose', '🔥 Lose weight'], ['build', '💪 Gain muscle'], ['both', '⚖️ Both · tone up']] },
  { k: 'gap', q: 'How long since you trained regularly?', hint: 'A safe start, then RESET speeds up.', o: [['now', 'I train now'], ['1-6', '1–6 months'], ['6+', 'More than 6 months']] },
  { k: 'split', q: 'How do you want to split it?', split: 1 },
  { k: 'ss', q: 'Supersets & circuits?', hint: 'Two or more exercises back to back — about 30 % more work in the same time.', o: [['1', '✅ Yes · recommended'], ['0', 'No · classic sets']] },
  { k: 'ssx', q: '🔗 How do you want your supersets at the gym?', hint: 'First exercise always on a machine, the second right next to it. Machine + Machine: same zone · Dumbbells: bring them to the machine · Bodyweight: standing, no mat.', when: a => a.place !== 'home' && a.ss === '1', o: [['mm', 'Machine + Machine'], ['md', 'Machine + Dumbbells'], ['mb', 'Machine + Bodyweight']] },
  { k: 'm0', q: '⏱️ How long should your workouts be at the START?', hint: 'Choose what you can do today. Haven’t trained in a while? Start short — 15 or 30 min.', o: MINS.map(m => [String(m), m + ' min']) },
  { k: 'm1', q: a => `🎯 Your GOAL: how long do you want your workouts to be in the end?`, hint: a => `You start at ${a.m0} min. Pick where you want to get to — or the same ${a.m0} min to keep it constant.`, o: MINS.map(m => [String(m), m + ' min']) },
  { k: 'ramp', q: a => `📈 How fast do you want to go from ${a.m0} to ${a.m1} min?`, hint: 'RESET builds up the fastest healthy way — never more than +15 min every 2 weeks.', when: a => a.m0 && a.m1 && a.m0 !== a.m1, o: [['1', '1 week'], ['2', '2 weeks'], ['4', '4 weeks'], ['8', '8 weeks'], ['12', '12 weeks'], ['26', '6 months'], ['52', '1 year']] },
  { k: 'back', q: '🛡️ Lower back care?', hint: 'Yes = 40 % less leg work, no heavy spinal loading, and 2 lower-back exercises every session.', o: [['1', '🛡️ Yes'], ['0', 'No']] },
  { k: 'focus', q: '💪 Want extra work on a muscle group?', hint: 'Optional — each one you pick adds one extra exercise for it every session.', multi: 1, o: [['arms', '💪 Arms'], ['glutes', '🍑 Glutes'], ['abs', '🔥 Abs'], ['shoulders', '🏔️ Shoulders'], ['back', '🦅 Back']] },
  { k: 'len', q: 'Program length', o: [['4', '4 weeks'], ['8', '8 weeks'], ['12', '12 weeks'], ['26', '6 months'], ['52', '1 year']] },
  { k: 'start', q: 'When do you start?', o: [['today', 'Today'], ['monday', 'Next Monday']] },
];
const cwFlow = a => CWQ.filter(x => !x.when || x.when(a));
const cwWeekParts = a => { const w = a.week || {}, days = [], dayPlace = {}, other = {}; Object.entries(w).forEach(([d, v]) => { if (v === 'gym' || v === 'home') { days.push(+d); dayPlace[d] = v; } else if (v && v !== 'rest') other[d] = v; }); return { days, dayPlace, other }; };
const cwPlan = a => ({ kind: 'custom', place: a.place, equip: a.place === 'gym' ? [] : (a.equip || []), gymx: a.place === 'home' ? 'none' : (a.gymx || 'none'), goal: a.goal, gap: a.gap, ...cwWeekParts(a), split: a.split || 'auto', ss: a.ss !== '0', ssx: a.place !== 'home' && a.ss !== '0' ? (a.ssx || 'md') : undefined, m0: +a.m0, m1: +a.m1, ramp: a.m0 === a.m1 ? 0 : +a.ramp, back: a.back === '1', focus: a.focus || [], len: +a.len, start: a.start === 'monday' ? addD(mondayOf(TODAY()), 7) : TODAY() });
function cwHTML() {
  const c = ui.cw, a = c.a, fl = cwFlow(a), i = Math.min(c.i, fl.length), done = i >= fl.length;
  const head = `<section class="card tint-accent"><div class="row"><span class="eyebrow">🛠️ Build my routine</span><span class="spacer"></span><span class="small muted">${Math.min(i + 1, fl.length)} / ${fl.length}</span></div>${pbar(i / fl.length)}</section>`;
  const nav = (next) => `<div class="row" style="gap:8px;margin-top:6px">${i > 0 ? `<button class="btn ghost" style="flex:1" data-a="cwBack">Back</button>` : `<button class="btn ghost" style="flex:1" data-a="cwCancel">Cancel</button>`}${next ? `<button class="btn" style="flex:2" data-a="cwNext">Next</button>` : ''}</div>`;
  if (done) {
    const p = cwPlan(a), r = xRamp(p), first = xOn(p, p.start), wk = xWeek(p, 0);
    const reach = r.length > 1 ? `Goal ${p.m1} min reached in week ${r[r.length - 1][1] + 1}: ` + r.map(([m, st]) => `${m} min${st ? ' (wk ' + (st + 1) + ')' : ''}`).join(' → ') : `${p.m0} min every session`;
    return head + `<section class="card"><div class="eyebrow">Your routine</div><div class="h3" style="margin:4px 0 8px">${esc(planLabel(p))}</div>
      <p class="small" style="margin:0 0 10px">⏱️ ${esc(reach)}</p>
      <div class="wkprev">${DAYS7.map(([d, l]) => wk.days[d] ? `<div><b>${l[0]}</b><span>${esc(wk.days[d].title)}</span></div>` : '').join('')}</div>
      <p class="small muted" style="margin:10px 0 0">Exercises rotate every 4 weeks · no repeats in a week · lighter week every 6th week · every exercise has 2–3 swaps.</p></section>
      <button class="btn" data-a="cwSave">${I.check} Save my routine</button>${nav(false)}`;
  }
  const Q = fl[i]; let body = '';
  const qq = typeof Q.q === 'function' ? Q.q(a) : Q.q, qh = typeof Q.hint === 'function' ? Q.hint(a) : Q.hint;
  if (Q.week) {
    const base = a.place === 'gym' ? [['gym', '🏋️ Gym']] : a.place === 'home' ? [['home', '🏠 Home']] : [['gym', '🏋️ Gym'], ['home', '🏠 Home']];
    const opts = [...base, ...Object.entries(XREC).filter(([t]) => t !== 'rest').map(([t, [ic, nm]]) => [t, ic + ' ' + nm]), ['rest', '🌿 Rest']];
    const w = a.week || {}, cnt = { gym: 0, home: 0, rec: 0 }; Object.values(w).forEach(v => { if (v === 'gym' || v === 'home') cnt[v]++; else if (v && v !== 'rest') cnt.rec++; });
    body = `<p class="small" style="margin:0 0 6px;color:var(--accent-strong);font-weight:600">${[a.place !== 'home' ? cnt.gym + ' gym' : '', a.place !== 'gym' ? cnt.home + ' home' : '', cnt.rec + ' recovery'].filter(Boolean).join(' · ')}</p>` + DAYS7.map(([d, l]) => `<div class="eyebrow" style="margin:12px 2px 6px">${l}</div><div class="chips" style="margin:0">${opts.map(([v, t]) => `<button class="chip ${(w[d] || 'rest') === v ? 'on' : ''}" data-a="cwWeek" data-d="${d}" data-v="${v}">${t}</button>`).join('')}</div>`).join('');
  }
  else if (Q.days) body = `<div class="wzopts four">${DAYS7.map(([d, l]) => `<button class="wzopt ${(a.days || []).includes(d) ? 'on' : ''}" data-a="cwDay" data-v="${d}">${l}</button>`).join('')}</div>`;
  else if (Q.other) body = DAYS7.filter(([d]) => !(a.days || []).includes(d)).map(([d, l]) => `<div class="eyebrow" style="margin:12px 2px 6px">${l}</div><div class="chips" style="margin:0">${Object.entries(XREC).map(([t, [ic, nm]]) => `<button class="chip ${((a.other || {})[d] || 'rest') === t ? 'on' : ''}" data-a="cwOther" data-d="${d}" data-v="${t}">${ic} ${nm}</button>`).join('')}</div>`).join('');
  else if (Q.split) { const n = cwWeekParts(a).days.length, rec = autoSplit(n); const DESC = { auto: `${rec === 'syn5' ? 'Chest·Tri / Back·Bi / Legs / Shoulders·Abs / Full' : XSPLIT_NAME[rec]} — best for ${n} training days`, full: 'Whole body every session', ul: 'Upper body one day, lower body the next', ppl: 'Push muscles, pull muscles, legs', pairs: 'Chest+Biceps · Back+Triceps · Legs+Shoulders', iso: 'One muscle group per day', compound: 'Big multi-muscle lifts every session' }; body = listCard(Object.entries(XSPLIT_NAME).map(([v, l]) => `<button class="nrow" data-a="cwPick" data-q="split" data-v="${v}"><span class="ni" style="font-size:18px">${(a.split || '') === v ? '✅' : '○'}</span><span class="body"><span class="t">${l}</span><span class="m">${DESC[v]}</span></span><span class="chev">${I.right}</span></button>`).join('')); }
  else body = `<div class="wzopts ${Q.o.length > 3 ? 'four' : ''}">${Q.o.map(([v, l]) => `<button class="wzopt ${(Q.multi ? (a[Q.k] || []).includes(v) : a[Q.k] === v) ? 'on' : ''}" data-a="${Q.multi ? 'cwTog' : 'cwPick'}" data-q="${Q.k}" data-v="${v}">${l}</button>`).join('')}</div>`;
  const needNext = Q.multi || Q.days || Q.other || Q.week || (a[Q.k] != null && !Q.split);
  return head + `<section class="card"><div class="h3" style="margin-bottom:4px">${qq}</div>${qh ? `<p class="small muted" style="margin:0 0 12px">${qh}</p>` : ''}${body}</section>${nav(needNext)}`;
}
Object.assign(A, {
  cwStart() { ui.cw = { i: 0, a: {} }; ui.wzOpen = true; render(); },
  cwCancel() { ui.cw = null; ui.wzOpen = false; render(); },
  cwBack() { ui.cw.i = Math.max(0, ui.cw.i - 1); render(); },
  cwWeek(el) { const a = ui.cw.a; a.week = a.week || {}; a.week[el.dataset.d] = el.dataset.v; render(); },
  cwNext() { const fl = cwFlow(ui.cw.a), Q = fl[ui.cw.i]; if (Q?.week) { const n = cwWeekParts(ui.cw.a).days.length; if (n < 1 || n > 6) return toast('Pick 1 to 6 training days (Gym or Home)'); } ui.cw.i++; render(); window.scrollTo(0, 0); },
  cwPick(el) { const a = ui.cw.a; if (el.dataset.q === 'place' && a.place !== el.dataset.v) { delete a.week; delete a.gymx; if (el.dataset.v === 'gym') delete a.equip; } a[el.dataset.q] = el.dataset.v; ui.cw.i++; render(); window.scrollTo(0, 0); },
  cwTog(el) { const a = ui.cw.a, k = el.dataset.q, v = el.dataset.v; a[k] = (a[k] || []).includes(v) ? a[k].filter(x => x !== v) : [...(a[k] || []), v]; render(); },
  cwDay(el) { const a = ui.cw.a, d = +el.dataset.v; a.days = (a.days || []).includes(d) ? a.days.filter(x => x !== d) : [...(a.days || []), d]; if (a.other) delete a.other[d]; render(); },
  cwOther(el) { const a = ui.cw.a; a.other = a.other || {}; a.other[el.dataset.d] = el.dataset.v; render(); },
  cwSave() { S.profile.wplan = cwPlan(ui.cw.a); S.profile.homeEq = S.profile.wplan.equip; ui.cw = null; ui.wzOpen = false; _xWk.clear(); commit(); toast('Routine saved — today’s workout is on Home ✓'); },
  anaStart() { if (!S.customPrograms?.anatoly) { ui.anaNeed = true; render(); return toast('Import your Exercises Videos zip first'); } S.profile.wplan = { kind: 'pg', level: 'master', start: mondayOf(TODAY()) }; ui.wzOpen = false; ui.cw = null; commit(); toast('🏆 Anatoly is your plan'); },
  wzChange() { ui.wzOpen = true; ui.cw = null; render(); },
});
wizardHTML = function () {
  if (ui.cw) return cwHTML();
  const p = curPlan();
  return `<section class="card tint-accent"><div class="h3" style="margin-bottom:4px">Your workout plan</div><p class="small" style="margin:0;color:var(--ink2)">Answer a few questions and RESET builds a routine for you — or follow Anatoly.</p></section>`
    + listCard(nrow('<span style="font-size:22px">🛠️</span>', 'Build my routine', 'Gym or home · your days, minutes & goal', 'data-a="cwStart"') + nrow('<span style="font-size:22px">🏆</span>', 'Anatoly', '8-week powerbuilding program', 'data-a="anaStart"'))
    + (ui.anaNeed && !S.customPrograms?.anatoly ? masterImportCard() : '')
    + oneDayCardHTML()
    + (p ? `<button class="btn ghost" data-a="wzCancel">Keep my current plan</button>` : '');
};

/* ---------- 1 Day Workout: a one-off that never moves your plan ---------- */
function oneDayCardHTML() { return sectionT('1 Day Workout', '<span class="small muted">doesn’t change your plan</span>') + listCard(nrow('<span style="font-size:22px">⚡</span>', 'Quick one-off workout', 'Can’t do your routine today? Build one for now.', 'data-a="oneDay"')); }
const ODQ = [['place', 'Where?', [['gym', '🏋️ Gym'], ['home', '🏠 Home']]], ['mins', 'How long?', MINS.map(m => [String(m), m + ' min'])], ['focus', 'Focus', [['upper', 'Upper'], ['lower', 'Lower'], ['full', 'Full body'], ['core', 'Core'], ['hiit', '🔥 HIIT'], ['yoga', '🧘 Yoga'], ['stretch', '🙆 Stretch']]]];
A.oneDay = () => {
  const o = ui.od || (ui.od = { place: curPlan()?.place === 'home' ? 'home' : 'gym', mins: '30', focus: 'full' });
  const paint = () => ODQ.map(([k, l, opts]) => `<div class="eyebrow" style="margin:12px 2px 6px">${l}</div><div class="chips" style="margin:0">${opts.map(([v, t]) => `<button class="chip ${o[k] === v ? 'on' : ''}" data-a="odPick" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>`).join('');
  openSheet('⚡ 1 Day Workout', `<div class="js-od">${paint()}</div><button class="btn" style="margin-top:18px" data-a="odGo">${I.play} Build & start</button><p class="small muted" style="margin:10px 2px 0">Saved in your history — your routine continues tomorrow as planned.</p>`, {
    odPick(el) { o[el.dataset.k] = el.dataset.v; $('.js-od').innerHTML = paint(); },
    odGo() {
      const p = curPlan() || {}, place = o.place, mins = +o.mins;
      const ctx = { used: new Set(), rand: rng(hashS(TODAY() + JSON.stringify(o))), back: !!p.back, easy: p.gap === '6+', light: false, seed: TODAY(), place, eq: eqSet(place, place === 'home' ? (p.equip || S.profile.homeEq || []) : []), pref: PREF[place] };
      const tk = { upper: 'upper', lower: 'lower', full: 'fullA', core: 'isoCore' }[o.focus];
      const s = tk ? xSession({ goal: p.goal || 'both', ss: true, focus: [] }, tk, mins, ctx, 0) : xRecovery(o.focus, mins, ctx, TODAY());
      s.title = '⚡ ' + s.title; s.oneday = true; closeSheet(); runSession(s, { kind: 'oneday' });
    },
  });
};

/* =========================================================
   v16 — RESET Kitchen: Healthy + Dairy, Gluten & Sugar Free · real macros · multiplier · paste recipe
   ========================================================= */
let rk2State = 0;
function needRK2() {
  if (window.RK2) return true;
  if (rk2State) return false; rk2State = 1;
  const s = document.createElement('script'); s.src = 'recipes.js?v=16';
  s.onload = () => { rk2State = 2; if (!sheetActs && !fullEl) render(); };
  s.onerror = () => { rk2State = 0; };
  document.head.appendChild(s); return false;
}
const NUT_KEYS = [['kcal', 'Calories', 'kcal'], ['p', 'Protein', 'g'], ['c', 'Carbs', 'g'], ['fib', 'Fiber', 'g'], ['sug', 'Sugars', 'g'], ['fat', 'Fat', 'g'], ['sat', 'Saturated fat', 'g'], ['na', 'Sodium', 'mg']];
const BOOK = { H: ['🥗', 'Healthy'], D: ['🌾', 'Dairy, Gluten & Sugar Free'], M: ['✏️', 'My recipes'] };
const MULTS = [1, 2, 4, 6, 8];
const rkAll = () => [...((window.RK2 || {}).R || []), ...(S.recipes || []).filter(r => r.parts).map(r => Object.assign({ b: 'M' }, r))];
const rkById = id => rkAll().find(r => r.id === id);
function rkNut(r) {
  if (r.nut) return r.nut;
  const F = (window.RK2 || {}).F || {}, n = { kcal: 0, p: 0, c: 0, fib: 0, sug: 0, fat: 0, sat: 0, na: 0 }, K = ['kcal', 'p', 'c', 'fib', 'sug', 'fat', 'sat', 'na'];
  let miss = 0;
  r.parts.forEach(([, its]) => its.forEach(([f, g]) => { const v = F[f]; if (!v) { miss++; return; } K.forEach((k, i) => { n[k] += v[i] * g / 100; }); }));
  n.miss = miss; if (r.b !== 'M') r.nut = n; return n;
}
const gFmt = g => g >= 1000 ? (Math.round(g / 10) / 100).toString().replace('.', ',') + ' kg' : g < 5 ? (Math.round(g * 10) / 10) + ' g' : Math.round(g) + ' g';
const nFmt = (v, u) => u === 'kcal' ? Math.round(v) + '' : u === 'mg' ? Math.round(v) + ' mg' : (Math.round(v * 10) / 10) + ' g';
const foodLabel = f => f.replace(/\s*\((?:raw|dry|canned, drained|drained|skinless, raw|raw, peeled|raw, lean|plain, 0%|100% almonds|100% peanuts|unsalted|extra virgin|unseasoned|grated|lox|jarred|cooked|frozen|gluten-free|edible)\)/g, '').replace(/\s*\((.*?)\)/g, ' ($1)');

/* ---------- recipe list ---------- */
function rkListHTML(book) {
  if (!needRK2()) return `<section class="card">${emptyState('🍲', 'Loading recipes…')}</section>`;
  const cats = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Snack', '★ Saved'], cat = cats.includes(ui.rkCat) ? ui.rkCat : 'All';
  const fav = S.rkFav || [];
  let L = rkAll().filter(r => r.b === book && (cat === 'All' || (cat === '★ Saved' ? fav.includes(r.id) : r.c === cat)));
  const head = book === 'M' ? `<button class="btn" data-a="rkPaste" style="margin-bottom:12px">📋 Paste a recipe</button><p class="small muted" style="margin:-4px 2px 12px">Copy a recipe from your book or a website, paste it, and RESET splits title, ingredients and steps and calculates the macros. It stays only on this phone.</p>`
    : `<section class="card tint-accent" style="padding:12px 16px"><div class="h3">${BOOK[book][0]} ${BOOK[book][1]}</div><div class="small muted">${L.length} recipes · real macros per serving · base 1 serving, cook ×2 to ×8 for meal prep</div></section>`;
  if (!L.length && book === 'M') return head + `<section class="card">${emptyState('✏️', 'No recipes of your own yet.')}</section>`;
  return head + `<input class="input js-rksearch" type="search" placeholder="Search recipes or ingredients" autocomplete="off" style="margin:0 0 10px">
  <div class="chips" style="margin:0 0 10px">${cats.map(c => `<button class="chip ${cat === c ? 'on' : ''}" data-a="rkCat" data-v="${c}">${c}</button>`).join('')}</div>
  <div class="js-rklist">${listCard(L.map(r => { const n = rkNut(r); return `<button class="nrow" data-a="rkOpen2" data-id="${esc(r.id)}" data-s="${esc((r.t + ' ' + r.parts.map(p => p[1].map(i => i[0]).join(' ')).join(' ')).toLowerCase())}"><span class="body"><span class="t">${fav.includes(r.id) ? '★ ' : ''}${esc(r.t)}</span><span class="m">${r.c} · ${Math.round(n.kcal)} kcal · P ${Math.round(n.p)} g · ${(r.p || 0) + (r.k || 0)} min</span></span><span class="chev">${I.right}</span></button>`; }).join(''))}</div>`;
}
document.addEventListener('input', e => { if (e.target.classList?.contains('js-rksearch')) { const q = e.target.value.trim().toLowerCase(); $$('.js-rklist [data-s]').forEach(b => { b.style.display = !q || b.dataset.s.includes(q) ? '' : 'none'; }); } });
A.rkCat = el => { ui.rkCat = el.dataset.v; render(); };

/* ---------- recipe detail with multiplier & nutrition table ---------- */
function rkDetailHTML(r, m) {
  const n = rkNut(r), fav = (S.rkFav || []).includes(r.id);
  const ing = r.parts.map(([name, its]) => `<div class="eyebrow" style="margin:16px 2px 6px">${esc(name)}</div><ul class="rk-ing">${its.map(([f, g, h]) => r.b === 'M' ? `<li><b>${g ? gFmt(g * m) : '—'}</b><span>${esc(h)}<small>${f !== 'unrecognised' ? '≈ ' + esc(foodLabel(f)) : 'not recognised — not in the macros'}</small></span></li>` : `<li><b>${gFmt(g * m)}</b><span>${esc(foodLabel(f))}${h ? `<small>${m === 1 ? esc(h) : '1 serving: ' + esc(h)}</small>` : ''}</span></li>`).join('')}</ul>`).join('');
  const table = `<table class="rk-nut"><thead><tr><th></th><th>Per serving</th>${m > 1 ? `<th>Total ×${m}</th>` : ''}</tr></thead><tbody>${NUT_KEYS.map(([k, l, u]) => `<tr><td>${l}</td><td>${nFmt(n[k], u)}</td>${m > 1 ? `<td>${nFmt(n[k] * m, u)}</td>` : ''}</tr>`).join('')}</tbody></table>
    <p class="small muted" style="margin:6px 2px 0">${r.b === 'M' ? 'Approximate — calculated from the ingredients RESET recognised' + (n.miss ? ` (${n.miss} not recognised)` : '') + '.' : 'Calculated from the grams above × USDA FoodData Central values per 100 g (raw weights).'}</p>`;
  return `<div class="rk-d"><div class="eyebrow">${BOOK[r.b][0]} ${BOOK[r.b][1]} · ${r.c}</div><h2 class="h2" style="margin:6px 0 4px">${esc(r.t)}</h2>${r.d ? `<p class="small muted" style="margin:0 0 10px">${esc(r.d)}</p>` : ''}
    <div class="chips" style="margin:0 0 6px"><span class="tag">⏱ ${(r.p || 0) + (r.k || 0)} min</span>${r.kp ? `<span class="tag">🧊 ${esc(r.kp)}</span>` : ''}${r.fr && r.fr !== 'No' ? `<span class="tag">❄️ ${esc(r.fr)}</span>` : ''}</div>
    <div class="rk-macros"><div><b>${Math.round(n.kcal * m)}</b><small>kcal</small></div><div><b>${Math.round(n.p * m)}</b><small>protein</small></div><div><b>${Math.round(n.c * m)}</b><small>carbs</small></div><div><b>${Math.round(n.fat * m)}</b><small>fat</small></div><div><b>${Math.round(n.fib * m)}</b><small>fiber</small></div></div>
    <div class="eyebrow" style="margin:14px 2px 6px">Servings · cook for meal prep</div>
    <div class="seg rk-mult">${MULTS.map(x => `<button class="${x === m ? 'on' : ''}" data-a="rkMult" data-v="${x}">×${x}</button>`).join('')}</div>
    ${ing}
    <div class="eyebrow" style="margin:18px 2px 6px">Method</div><ol class="steps">${r.s.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
    <div class="eyebrow" style="margin:18px 2px 6px">Nutrition</div>${table}
    <div class="row" style="gap:8px;margin-top:18px;flex-wrap:wrap"><button class="btn" style="flex:1 1 100%" data-a="rkShop2">🛒 Add ×${m} to Shopping</button>
    <button class="btn soft" style="flex:1" data-a="rkPlan2">📅 Add to today</button><button class="btn soft" style="flex:1" data-a="rkLog">📓 Log to diary</button><button class="btn ghost" style="flex:1" data-a="rkFav2">${fav ? '★ Saved' : '☆ Save'}</button>${r.b === 'M' ? `<button class="btn ghost" style="flex:1" data-a="rkDelMine">Delete</button>` : ''}</div></div>`;
}
const slotFor = c => ({ Breakfast: 'breakfast', Lunch: 'lunch', Dinner: 'dinner', Snack: 'snack' })[c] || 'lunch';
function rkOpen2(id) {
  const r = rkById(id); if (!r) return toast('Recipe not found');
  let m = 1;
  const d = openFull(`<div class="js-rkd rk-full">${rkDetailHTML(r, m)}</div>`, {
    rkMult(el) { m = +el.dataset.v; $('.js-rkd', d).innerHTML = rkDetailHTML(r, m); },
    rkShop2() { addItemsToShopping(rkIngTotals([[r, m]])); toast(`🛒 Added ingredients for ${m} serving${m > 1 ? 's' : ''}`); },
    rkPlan2() { const k = TODAY(), p = S.mealPlan[k] = S.mealPlan[k] || {}; p[slotFor(r.c)] = r.id; save(); toast(`Added to today’s ${slotFor(r.c)} 📅`); },
    rkLog() { const n = rkNut(r), k = TODAY(), meal = { Breakfast: 'breakfast', Lunch: 'lunch', Dinner: 'dinner', Snack: 'snacks' }[r.c] || 'lunch'; const day = S.food[k] = S.food[k] || {}; (day[meal] = day[meal] || []).push({ id: uid(), name: r.t, kcal: Math.round(n.kcal), p: Math.round(n.p), c: Math.round(n.c), f: Math.round(n.fat) }); save(); toast('Logged to today’s food diary 📓'); },
    rkFav2() { const f = S.rkFav = S.rkFav || []; const i = f.indexOf(r.id); if (i >= 0) f.splice(i, 1); else f.push(r.id); save(); $('.js-rkd', d).innerHTML = rkDetailHTML(r, m); },
    rkDelMine() { S.recipes = (S.recipes || []).filter(x => x.id !== r.id); save(); closeFull(); render(); toast('Deleted'); },
  });
}
A.rkOpen2 = el => rkOpen2(el.dataset.id);

/* ---------- shopping: add up grams per ingredient ---------- */
function rkIngTotals(list) {
  const tot = {};
  list.forEach(([r, m]) => r.parts.forEach(([, its]) => its.forEach(([f, g, h]) => { if (f === 'water') return; tot[f] = (tot[f] || 0) + g * m; })));
  return Object.entries(tot).sort((a, b) => a[0].localeCompare(b[0])).map(([f, g]) => `${foodLabel(f)[0].toUpperCase() + foodLabel(f).slice(1)} — ${gFmt(g)}`);
}
function addItemsToShopping(lines, tag) {
  if (tag) S.shopping = S.shopping.filter(s => s.done || s.auto !== tag);
  lines.forEach(t => { if (!S.shopping.some(s => !s.done && s.text === t)) S.shopping.push({ id: uid(), text: t, done: false, auto: tag || '' }); });
  save();
}
A.mpShop = el => {
  if (!needRK2()) return toast('Recipes are still loading');
  const mon = el.dataset.w, sv = +(ui.mpServ || 1), list = [];
  for (let i = 0; i < 7; i++) { const p = S.mealPlan[addD(mon, i)] || {}; MP4.forEach(([s]) => { const r = p[s] && rkById(p[s]); if (r) list.push([r, sv]); }); }
  if (!list.length) return toast('Plan some meals first');
  addItemsToShopping(rkIngTotals(list), mon); render();
  toast(`🛒 ${list.length} meals${sv > 1 ? ` ×${sv}` : ''} added up in Shopping`);
};

/* ---------- Meal Planner: Plan · Healthy · DGS-Free · Mine · Shopping ---------- */
const MP4 = [['breakfast', 'Breakfast'], ['lunch', 'Lunch'], ['snack', 'Snack'], ['dinner', 'Dinner']];
function mpSelect4(d, slot, label, cur) {
  const cat = { breakfast: 'Breakfast', lunch: 'Lunch', snack: 'Snack', dinner: 'Dinner' }[slot];
  const all = rkAll(), g = b => all.filter(r => r.b === b && (b === 'M' || r.c === cat)).sort((x, y) => x.t.localeCompare(y.t));
  const opt = r => `<option value="${esc(r.id)}" ${r.id === cur ? 'selected' : ''}>${r.b} · ${esc(r.t)}</option>`;
  return `<select class="mini-input mpsel ${cur ? 'set' : ''}" data-save="mplan:${d}:${slot}" aria-label="${label}"><option value="">${label}…</option>
    <optgroup label="🌾 Dairy, Gluten & Sugar Free">${g('D').map(opt).join('')}</optgroup><optgroup label="🥗 Healthy">${g('H').map(opt).join('')}</optgroup>${g('M').length ? `<optgroup label="✏️ My recipes">${g('M').map(opt).join('')}</optgroup>` : ''}</select>`;
}
hMeals = function () {
  const tabs = [['plan', 'Plan'], ['healthy', 'Healthy'], ['dgsf', 'DGS-Free'], ['mine', 'Mine'], ['shopping', 'Shop']];
  const tab = curTab('meals', tabs), [h] = modHead('meals', 'Meal Planner', 'health', tabs);
  if (tab === 'healthy') return h + rkListHTML('H');
  if (tab === 'dgsf') return h + rkListHTML('D');
  if (tab === 'mine') return h + rkListHTML('M');
  const t = TODAY(), thisMon = addD(t, -((dow(t) + 6) % 7));
  if (tab === 'plan') {
    const ready = needRK2(), mon = ui.mpWeek || thisMon; ui.mpWeek = mon;
    const days = Array.from({ length: 7 }, (_, i) => addD(mon, i)), sv = +(ui.mpServ || 1);
    const n = days.reduce((a, d) => a + MP4.filter(([s]) => (S.mealPlan[d] || {})[s]).length, 0);
    const dayTot = d => { const p = S.mealPlan[d] || {}; let k = 0, pr = 0; MP4.forEach(([s]) => { const r = p[s] && rkById(p[s]); if (r) { const x = rkNut(r); k += x.kcal; pr += x.p; } }); return k ? `<div class="small muted" style="margin-top:4px">${Math.round(k)} kcal · P ${Math.round(pr)} g</div>` : ''; };
    return h + `<section class="card" style="padding:10px 14px"><div class="cal-head" style="margin:0"><button class="iconbtn" data-a="mpWeek" data-v="-7" aria-label="Previous week">${I.left}</button><div class="h3">${thisMon === mon ? 'This week' : mon === addD(thisMon, 7) ? 'Next week' : fmt(mon, { day: 'numeric', month: 'short' })}</div><button class="iconbtn" data-a="mpWeek" data-v="7" aria-label="Next week">${I.right}</button></div></section>`
      + (ready ? listCard(days.map(d => { const p = S.mealPlan[d] || {}; return `<div class="dayplan ${d === t ? 'today' : ''}"><div class="dl">${fmt(d, { weekday: 'short' })}<small>${pd(d).getDate()}</small></div><div style="flex:1;min-width:0">${MP4.map(([s, l]) => `<div class="mprow">${mpSelect4(d, s, l, p[s] || '')}${p[s] ? `<button class="iconbtn sm" data-a="mpOpen2" data-id="${esc(p[s])}" aria-label="Open recipe">📖</button>` : ''}</div>`).join('')}${dayTot(d)}</div></div>`; }).join('')) : `<section class="card">${emptyState('🍲', 'Loading recipes…')}</section>`)
      + `<div class="eyebrow" style="margin:6px 2px 6px">Shopping for how many servings per meal?</div><div class="seg" style="margin-bottom:10px">${[1, 2, 4].map(x => `<button class="${x === sv ? 'on' : ''}" data-a="mpServ" data-v="${x}">×${x}</button>`).join('')}</div>`
      + `<button class="btn" data-a="mpShop" data-w="${mon}" style="margin-bottom:8px">${I.cart} Add this week to Shopping${n ? ` · ${n} meals` : ''}</button>`
      + `<p class="small muted" style="text-align:center">D = Dairy, Gluten & Sugar Free · H = Healthy · M = your recipes. Amounts are added up per ingredient.</p>`;
  }
  const open = S.shopping.filter(s => !s.done), done = S.shopping.filter(s => s.done);
  return h + `<section class="card"><div class="row" style="gap:8px"><input class="input" id="shop-in" placeholder="Add an item" style="flex:1" enterkeyhint="done"><button class="addc" data-a="shopAdd" aria-label="Add">${I.plus}</button></div>
    <div class="row" style="gap:8px;margin-top:10px"><button class="btn soft sm" style="flex:1;margin:0" data-a="mpShop" data-w="${thisMon}">🛒 This week’s meals</button><button class="btn soft sm" style="flex:1;margin:0" data-a="mpShop" data-w="${addD(thisMon, 7)}">Next week’s</button></div></section>`
    + (S.shopping.length ? listCard([...open, ...done].map(s => `<div class="item ${s.done ? 'done' : ''}">${checkBtn(s.done, 'shopToggle', `data-id="${s.id}"`)}<div class="body"><div class="t">${esc(s.text)}</div></div><button class="iconbtn sm" data-a="shopDel" data-id="${s.id}" aria-label="Delete">✕</button></div>`).join('')) + `<div class="row" style="gap:8px"><button class="btn ghost" style="flex:1" data-a="shopClear">Clear ticked</button><button class="btn ghost" style="flex:1" data-a="shopClearAll">Clear all</button></div>` : `<section class="card">${emptyState('🛒', 'Your list is empty.')}</section>`);
};
A.mpServ = el => { ui.mpServ = +el.dataset.v; render(); };
A.mpOpen2 = el => rkOpen2(el.dataset.id);
A.shopClearAll = () => { S.shopping = []; commit(); };
if (HEALTH_MODS.meals) HEALTH_MODS.meals[2] = () => '353 recipes · real macros · plan · shopping';

/* ---------- Paste recipe: your own recipes, macros worked out on this phone ---------- */
const PASTE_UNITS = { g: 1, gr: 1, gram: 1, grams: 1, kg: 1000, ml: 1, l: 1000, tbsp: 15, tablespoon: 15, tablespoons: 15, tsp: 5, teaspoon: 5, teaspoons: 5, cup: 240, cups: 240, oz: 28.35, lb: 453.6, pinch: 0.4, clove: 4, cloves: 4, slice: 35, slices: 35, can: 240, tin: 240 };
const PIECE_G = { egg: 50, eggs: 50, onion: 110, shallot: 40, garlic: 4, lemon: 30, lime: 25, tomato: 120, tomatoes: 120, potato: 170, 'sweet potato': 150, avocado: 140, banana: 110, apple: 180, carrot: 70, pepper: 150, zucchini: 200, courgette: 200, cucumber: 300, 'chicken breast': 170, 'chicken thigh': 100, fillet: 150, tortilla: 25, pita: 60, scallion: 15 };
const FOOD_ALIAS = [[/chicken breast/, 'chicken breast (skinless, raw)'], [/chicken thigh/, 'chicken thigh (skinless, raw)'], [/\bchicken\b/, 'chicken breast (skinless, raw)'], [/salmon/, 'salmon fillet (raw)'], [/\bcod\b/, 'cod fillet (raw)'], [/prawn|shrimp/, 'shrimp (raw, peeled)'], [/minced beef|ground beef|beef mince/, 'lean ground beef 93% (raw)'], [/steak|beef/, 'beef sirloin (raw, lean)'], [/turkey/, 'lean ground turkey 93% (raw)'], [/pork/, 'pork tenderloin (raw)'], [/tuna/, 'tuna in water (canned, drained)'], [/tofu/, 'firm tofu'], [/egg white/, 'egg whites'], [/\beggs?\b/, 'egg (whole)'], [/olive oil|\boil\b/, 'olive oil (extra virgin)'], [/sesame oil/, 'toasted sesame oil'], [/garlic/, 'garlic'], [/red onion/, 'red onion'], [/spring onion|scallion|green onion/, 'scallion'], [/shallot/, 'shallot'], [/onion/, 'onion'], [/ginger/, 'fresh ginger'], [/lemon/, 'lemon juice'], [/lime/, 'lime juice'], [/coconut milk/, 'coconut milk (canned)'], [/almond milk/, 'unsweetened almond milk'], [/greek yogh?urt|yogh?urt/, 'greek yogurt (plain, 0%)'], [/feta/, 'feta cheese'], [/parmesan/, 'parmesan (grated)'], [/mozzarella/, 'part-skim mozzarella'], [/cheddar|cheese/, 'cheddar cheese'], [/\bmilk\b/, 'milk 2%'], [/sweet potato/, 'sweet potato'], [/potato/, 'potato'], [/quinoa/, 'quinoa (dry)'], [/brown rice/, 'brown rice (dry)'], [/\brice noodle/, 'rice noodles (dry)'], [/\brice\b/, 'jasmine rice (dry)'], [/oat/, 'rolled oats'], [/lentil/, 'red lentils (dry)'], [/chickpea/, 'chickpeas (canned, drained)'], [/black bean/, 'black beans (canned, drained)'], [/kidney bean/, 'kidney beans (canned, drained)'], [/white bean|cannellini|butter bean/, 'white beans (canned, drained)'], [/spinach/, 'baby spinach'], [/kale/, 'kale'], [/broccoli/, 'broccoli / broccolini'], [/cauliflower/, 'cauliflower'], [/courgette|zucchini/, 'zucchini'], [/aubergine|eggplant/, 'eggplant'], [/mushroom/, 'mushrooms'], [/cherry tomato/, 'cherry tomatoes'], [/tinned tomato|canned tomato|chopped tomato|crushed tomato/, 'canned crushed tomatoes'], [/tomato puree|tomato paste/, 'tomato paste'], [/tomato/, 'tomato'], [/red pepper|bell pepper|\bpepper\b(?!corn)/, 'red bell pepper'], [/carrot/, 'carrot'], [/celery/, 'celery'], [/cucumber/, 'cucumber'], [/avocado/, 'avocado'], [/cabbage/, 'cabbage (green)'], [/lettuce|salad leaves|rocket|arugula/, 'mixed salad leaves'], [/peas/, 'frozen peas'], [/sweetcorn|corn/, 'sweet corn kernels'], [/green bean/, 'green beans'], [/asparagus/, 'asparagus'], [/banana/, 'banana'], [/blueberr/, 'blueberries'], [/strawberr/, 'strawberries'], [/raspberr/, 'raspberries'], [/berr/, 'mixed berries (frozen)'], [/apple/, 'apple'], [/mango/, 'mango'], [/almond butter/, 'almond butter (100% almonds)'], [/peanut butter/, 'natural peanut butter (100% peanuts)'], [/almond/, 'almonds'], [/walnut/, 'walnuts'], [/cashew/, 'cashews'], [/peanut/, 'roasted peanuts (unsalted)'], [/pumpkin seed/, 'pumpkin seeds'], [/chia/, 'chia seeds'], [/sesame/, 'sesame seeds'], [/tahini/, 'tahini'], [/tamari/, 'tamari (gluten-free)'], [/soy sauce/, 'soy sauce'], [/miso/, 'white miso'], [/honey/, 'honey'], [/maple/, 'maple syrup'], [/balsamic/, 'balsamic vinegar'], [/cider vinegar/, 'apple cider vinegar'], [/vinegar/, 'red wine vinegar'], [/mustard/, 'dijon mustard'], [/olive/, 'kalamata olives'], [/caper/, 'capers (drained)'], [/stock|broth/, 'low-sodium stock'], [/cocoa|cacao/, 'unsweetened cocoa powder'], [/cinnamon/, 'ground cinnamon'], [/cumin/, 'ground cumin'], [/paprika/, 'smoked paprika'], [/turmeric/, 'ground turmeric'], [/coriander seed|ground coriander/, 'ground coriander'], [/coriander|cilantro/, 'fresh cilantro'], [/parsley/, 'fresh parsley'], [/basil/, 'fresh basil'], [/mint/, 'fresh mint'], [/dill/, 'fresh dill'], [/chilli|chili/, 'chili flakes'], [/salt/, 'sea salt'], [/black pepper|peppercorn/, 'black pepper'], [/water/, 'water']];
const fracN = s => s.replace(/½/g, '.5').replace(/¼/g, '.25').replace(/¾/g, '.75').replace(/⅓/g, '.33').replace(/⅔/g, '.67').replace(/(\d+)\s*\/\s*(\d+)/g, (_, a, b) => String(+a / +b)).replace(/,(\d)/g, '.$1');
function pasteParseLine(line) {
  const raw = line.replace(/^[-•*·]\s*/, '').trim(), l = fracN(raw.toLowerCase());
  const m = l.match(/^(\d*\.?\d+)\s*(?:-\s*\d*\.?\d+)?\s*([a-z]+)?\.?\s*(?:of\s+)?(.*)$/);
  const name = (m ? m[3] || '' : l) + ' ' + l;
  const food = (FOOD_ALIAS.find(([rx]) => rx.test(name)) || [])[1] || null;
  let g = null;
  if (m) {
    const q = +m[1], u = (m[2] || '').toLowerCase();
    if (PASTE_UNITS[u]) g = q * PASTE_UNITS[u];
    else { const pk = Object.keys(PIECE_G).find(k => (u + ' ' + (m[3] || '')).includes(k)); g = q * (pk ? PIECE_G[pk] : 100); }
  }
  return { text: line.trim(), food, g };
}
function pasteParse(text) {
  const lines = text.split(/\n/).map(s => s.trim()).filter(Boolean);
  const title = lines.shift() || 'My recipe';
  const isIng = s => /^[-•*·]?\s*(\d|½|¼|¾|⅓|⅔)/.test(s) && s.length < 90 && !/^\d+[.)]\s+[A-Z][a-z]+.*\s.*\s.*\s/.test(s);
  const ing = [], steps = [];
  let mode = '';
  lines.forEach(s => { const low = s.toLowerCase(); if (/^(ingredients?|ingredientes)\b/.test(low)) { mode = 'i'; return; } if (/^(method|instructions|directions|steps|preparación|elaboración)\b/.test(low)) { mode = 's'; return; } if (mode === 's') { steps.push(s.replace(/^\d+[.)]\s*/, '')); return; } if (mode === 'i' || isIng(s)) ing.push(pasteParseLine(s)); else steps.push(s.replace(/^\d+[.)]\s*/, '')); });
  return { title, ing, steps };
}
A.rkPaste = () => {
  openSheet('📋 Paste a recipe', `<p class="small muted" style="margin:0 0 8px">First line = title. Ingredient lines start with an amount (e.g. "200 g chicken breast", "1 tbsp olive oil"). The rest becomes the method.</p>
    <textarea class="input" id="rk-paste" rows="12" placeholder="Paste the recipe here…"></textarea>
    <label class="small" style="display:flex;gap:8px;align-items:center;margin:10px 2px"><span>Servings this recipe makes</span><input class="input" id="rk-serv" inputmode="numeric" value="1" style="width:70px"></label>
    <label class="small" style="display:flex;gap:8px;align-items:center;margin:0 2px 10px"><span>Meal</span><select class="input" id="rk-cat"><option>Lunch</option><option>Dinner</option><option>Breakfast</option><option>Snack</option></select></label>
    <button class="btn" data-a="rkPasteSave">Save recipe</button>`, {
    rkPasteSave() {
      const txt = val('#rk-paste'); if (!txt.trim()) return toast('Paste a recipe first');
      const p = pasteParse(txt), sv = Math.max(1, +val('#rk-serv') || 1);
      const its = p.ing.map(x => [x.food || 'unrecognised', x.g ? Math.round(x.g / sv * 10) / 10 : 0, x.text]);
      const r = { id: 'm-' + uid(), b: 'M', c: val('#rk-cat') || 'Lunch', t: p.title, d: '', p: 0, k: 0, kp: '', fr: '', parts: [['Ingredients (per serving)', its]], s: p.steps.length ? p.steps : ['—'], tg: ['mine'] };
      S.recipes = (S.recipes || []).filter(x => x.parts); S.recipes.push(r); save(); closeSheet(); ui.mt.meals = 'mine'; render(); rkOpen2(r.id);
    },
  });
};

/* =========================================================
   v17 — Move today's workout to tomorrow (the week shifts until the next rest day)
   ========================================================= */
const _planOnV15 = planOn;
const isFreeDay = o => !o || o.rest || (o.session && o.session.rec);
function postponedWeek(p, mon) {
  const out = Array.from({ length: 7 }, (_, i) => _planOnV15(p, addD(mon, i)));
  (S.profile.postpone || []).filter(x => x >= mon && x <= addD(mon, 6)).sort().forEach(date => {
    const i = dayNum(date) - dayNum(mon); if (isFreeDay(out[i])) return;
    let carry = out[i]; out[i] = Object.assign({}, out[i], { rest: true, postponed: true, session: null });
    for (let j = i + 1; j < 7 && carry; j++) { const cur = out[j]; out[j] = Object.assign({}, carry, { moved: true }); carry = isFreeDay(cur) ? null : cur; }
    if (carry) out.dropped = carry.session?.title || '';
  });
  return out;
}
planOn = function (p, k) {
  if (!p) return null;
  const mon = mondayOf(k), pp = S.profile.postpone || [];
  if (!pp.some(x => x >= mon && x <= addD(mon, 6))) return _planOnV15(p, k);
  return postponedWeek(p, mon)[dayNum(k) - dayNum(mon)];
};
Object.assign(A, {
  postponeToday() {
    const k = TODAY(), p = curPlan(), o = p && planOn(p, k);
    if (!o || o.rest) return toast('Nothing to move today');
    if (o.session?.rec) return toast('Recovery days are flexible — just skip it or do it later');
    S.profile.postpone = [...new Set([...(S.profile.postpone || []), k])];
    const w = postponedWeek(p, mondayOf(k)); commit();
    toast(w.dropped ? `Moved to tomorrow ✓ · “${w.dropped}” doesn’t fit this week` : 'Moved to tomorrow ✓ — your week shifts one day until the next rest day');
  },
  postponeUndo() { const k = TODAY(); S.profile.postpone = (S.profile.postpone || []).filter(x => x !== k); commit(); toast('Back to the original plan'); },
});
const _planScreenV16 = planScreen;
planScreen = function () {
  let out = _planScreenV16();
  const p = curPlan(); if (!p || ui.wzOpen) return out;
  const o = planOn(p, TODAY());
  if (o?.postponed) return `<section class="card tint-accent" style="padding:12px 16px"><div class="row"><span>⏭ Today’s workout moved to tomorrow.</span><span class="spacer"></span><button class="link" data-a="postponeUndo">Undo</button></div></section>` + out;
  if (o && !o.rest && !o.session?.rec && !sessionDone(TODAY())) out = out.replace(/(data-a="planStart"[^>]*>[\s\S]*?<\/button>)/, `$1<button class="btn ghost" style="margin-top:8px" data-a="postponeToday">⏭ Can’t today? Move to tomorrow</button>`);
  return out;
};
const _homeProgram = HOME_RENDER.program;
HOME_RENDER.program = () => {
  const p = curPlan(), o = p && planOn(p, TODAY());
  if (o?.postponed) return `<section class="card wk-mini"><div class="body"><div class="eyebrow">Today’s workout</div><div class="h3">Moved to tomorrow ⏭</div></div><button class="link" data-a="postponeUndo">Undo</button></section>`;
  let h = _homeProgram();
  if (o && !o.rest && !o.session?.rec && !sessionDone(TODAY())) h = h.replace('<button class="playc"', '<button class="iconbtn" data-a="postponeToday" aria-label="Move to tomorrow" title="Move to tomorrow" style="font-size:18px">⏭</button><button class="playc"');
  return h;
};

/* ---------- v18: gym superset style (Machine + Machine / Dumbbells / Bodyweight) ---------- */
Object.assign(A, {
  setSsx(el) { const p = curPlan(); if (!p || !SSX_NAME[el.dataset.v]) return; p.ssx = el.dataset.v; _xWk.clear(); commit(); toast('Supersets: ' + SSX_NAME[p.ssx] + ' ✓'); },
});
const _planScreenV17 = planScreen;
planScreen = function () {
  const out = _planScreenV17(), p = curPlan();
  if (!p || ui.wzOpen || ui.cw || p.kind !== 'custom' || p.place === 'home' || p.ss === false) return out;
  const cur = SSX_NAME[p.ssx] ? p.ssx : 'md';
  const card = `<section class="card" style="padding:12px 16px"><div class="eyebrow">🔗 Gym supersets</div><div class="small muted" style="margin:4px 0 8px">First exercise on a machine, the second right next to it.</div><div class="chips">${Object.entries(SSX_NAME).map(([k, n]) => `<button class="chip${k === cur ? ' on' : ''}" data-a="setSsx" data-v="${k}">${n}</button>`).join('')}</div></section>`;
  const i = out.indexOf('data-a="planStart"'), j = i < 0 ? -1 : out.indexOf('</section>', i);
  return j < 0 ? card + out : out.slice(0, j + 10) + card + out.slice(j + 10);
};

/* ---------- day rollover: refresh when the date changes ---------- */
let lastDay = TODAY();
setInterval(() => { if (TODAY() !== lastDay) { lastDay = TODAY(); if (!sheetActs && !fullEl) render(); } }, 60000);

/* ---------- boot ---------- */
render();
if (!S.profile.onboarded) { S.profile.onboarded = true; if (!S.profile.name) setTimeout(() => nameSheet(true), 450); }
save();
try { navigator.storage?.persist?.(); } catch (e) { }
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => { });
}
