/* ═══════════════════════════════════════════════════════════════
   Time Management — App Logic
   دروست کراوە لە لایان کۆمپانیای Itqana
   ═══════════════════════════════════════════════════════════════ */
'use strict';

/* ─── CONSTANTS ─────────────────────────────────────────────── */

const PRAYERS = [
  { id: 'fajr',    nameKu: 'بەیانی',  color: '#5b8def', icon: 'sunrise' },
  { id: 'dhuhr',   nameKu: 'نیوەڕۆ',  color: '#e8b860', icon: 'sun'     },
  { id: 'asr',     nameKu: 'عەسر',    color: '#d97757', icon: 'sun-dim' },
  { id: 'maghrib', nameKu: 'مەغریب',  color: '#b87fb0', icon: 'sunset'  },
  { id: 'isha',    nameKu: 'عیشا',    color: '#5b6fa8', icon: 'moon'    }
];

const BLOCKS = [
  { id: 'before_fajr',     nameKu: 'پێش بەیانی',      color: '#5b6fa8' },
  { id: 'fajr_to_dhuhr',   nameKu: 'بەیانی تا نیوەڕۆ', color: '#5b8def' },
  { id: 'dhuhr_to_asr',    nameKu: 'نیوەڕۆ تا عەسر',   color: '#e8b860' },
  { id: 'asr_to_maghrib',  nameKu: 'عەسر تا مەغریب',   color: '#d97757' },
  { id: 'maghrib_to_isha', nameKu: 'مەغریب تا عیشا',   color: '#b87fb0' },
  { id: 'after_isha',      nameKu: 'پاش عیشا',          color: '#5b6fa8' }
];

const DEFAULT_TAGS = [
  { id: 'worship',  nameKu: 'عیبادە',  color: '#d4af37' },
  { id: 'study',    nameKu: 'خوێندن',  color: '#5b8def' },
  { id: 'work',     nameKu: 'کار',     color: '#6dc394' },
  { id: 'sport',    nameKu: 'وەرزش',   color: '#d97757' },
  { id: 'family',   nameKu: 'خێزان',   color: '#b87fb0' },
  { id: 'rest',     nameKu: 'پشوو',    color: '#7da8e0' },
  { id: 'food',     nameKu: 'خواردن',  color: '#e8b860' },
  { id: 'personal', nameKu: 'تایبەتی', color: '#a8b0c8' },
  { id: 'other',    nameKu: 'هیتر',    color: '#8a91ab' }
];

const KURDISH_MONTHS = [
  'کانوونی دووەم','شوبات','ئادار','نیسان','ئایار','حوزەیران',
  'تەمموز','ئاب','ئەیلوول','تشرینی یەکەم','تشرینی دووەم','کانوونی یەکەم'
];

const KURDISH_DAYS = [
  'یەکشەممە','دووشەممە','سێشەممە','چوارشەممە','پێنجشەممە','هەینی','شەممە'
];

const QUOTES = [
  '«إِنَّ الصَّلَاةَ تَنْهَىٰ عَنِ الْفَحْشَاءِ وَالْمُنكَرِ»',
  '«وَأَقِمِ الصَّلَاةَ لِذِكْرِي»',
  '«حَافِظُوا عَلَى الصَّلَوَاتِ وَالصَّلَاةِ الْوُسْطَىٰ»',
  '«إِنَّ مَعَ الْعُسْرِ يُسْرًا»',
  '«وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ»',
  '«ڕێکخستنی کات یەکێکە لە مەرجەکانی سەرکەوتن»',
  '«ئەو کەسەی کاتی خۆی ڕێک دەخات، ژیانی ڕێک دەخات»',
  '«کات گرانبەهاترین گەنجینەی ژیانە»'
];

const STORAGE_KEYS = {
  SETTINGS:  'tm_settings_v2',
  PLANS:     'tm_plans_v1',
  TAGS:      'tm_tags_v1',
  TEMPLATES: 'tm_templates_v1',
  STREAK:    'tm_streak_v1'
};

const DEFAULT_SETTINGS = {
  notificationsEnabled:  true,
  activityNotifications: true,
  vibrate:               true,
  fontSize:              100
};

/* ─── HELPERS ───────────────────────────────────────────────── */

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c =>
    ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c])
  );
}

// كاتی ١٢ سەعات:  "14:30" → "2:30 PM"
function fmt12(t) {
  if (!t) return '';
  const [hh, mm] = t.split(':').map(Number);
  const ap = hh >= 12 ? 'PM' : 'AM';
  const h  = hh % 12 || 12;
  return `${h}:${String(mm).padStart(2,'0')} ${ap}`;
}

/* ─── STORAGE ───────────────────────────────────────────────── */

const Storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { Toast.error('کێشە لە هەڵگرتنی داتا'); return false; }
  },
  remove(key) { try { localStorage.removeItem(key); } catch {} },
  exportAll() {
    const d = {};
    Object.values(STORAGE_KEYS).forEach(k => { const v = this.get(k); if (v != null) d[k] = v; });
    d._exportedAt = new Date().toISOString();
    d._version = '2.0.0';
    return d;
  },
  importAll(data) {
    if (!data || typeof data !== 'object') return false;
    Object.keys(data).forEach(k => {
      if (Object.values(STORAGE_KEYS).includes(k)) this.set(k, data[k]);
    });
    return true;
  }
};

/* ─── STATE ─────────────────────────────────────────────────── */

const State = {
  settings:    { ...DEFAULT_SETTINGS },
  plans:       {},
  tags:        [...DEFAULT_TAGS],
  templates:   [],
  streak:      { current: 0, best: 0, lastDate: null },
  currentView: 'today',
  scheduledNotifs: new Map(),

  load() {
    this.settings  = { ...DEFAULT_SETTINGS, ...(Storage.get(STORAGE_KEYS.SETTINGS) || {}) };
    this.plans     = Storage.get(STORAGE_KEYS.PLANS)     || {};
    this.tags      = Storage.get(STORAGE_KEYS.TAGS)      || [...DEFAULT_TAGS];
    this.templates = Storage.get(STORAGE_KEYS.TEMPLATES) || [];
    this.streak    = Storage.get(STORAGE_KEYS.STREAK)    || { current: 0, best: 0, lastDate: null };
  },

  saveSettings()  { Storage.set(STORAGE_KEYS.SETTINGS,  this.settings);  },
  savePlans()     { Storage.set(STORAGE_KEYS.PLANS,     this.plans);     },
  saveTags()      { Storage.set(STORAGE_KEYS.TAGS,      this.tags);      },
  saveTemplates() { Storage.set(STORAGE_KEYS.TEMPLATES, this.templates); },
  saveStreak()    { Storage.set(STORAGE_KEYS.STREAK,    this.streak);    },

  getPlan(date) {
    if (!this.plans[date]) this.plans[date] = { activities: [] };
    if (!Array.isArray(this.plans[date].activities)) this.plans[date].activities = [];
    return this.plans[date];
  },

  addActivity(date, act) {
    const plan = this.getPlan(date);
    plan.activities.push({
      id: 'a_' + Date.now() + '_' + Math.random().toString(36).slice(2,7),
      ...act, createdAt: Date.now(), completed: false
    });
    this.savePlans();
  },

  updateActivity(date, id, updates) {
    const a = this.getPlan(date).activities.find(x => x.id === id);
    if (a) { Object.assign(a, updates); this.savePlans(); }
  },

  deleteActivity(date, id) {
    const plan = this.getPlan(date);
    plan.activities = plan.activities.filter(x => x.id !== id);
    this.savePlans();
  },

  toggleActivity(date, id) {
    const a = this.getPlan(date).activities.find(x => x.id === id);
    if (!a) return;
    a.completed  = !a.completed;
    a.completedAt = a.completed ? Date.now() : null;
    this.savePlans();
    this._updateStreak();
  },

  _updateStreak() {
    const today = DateUtil.todayKey();
    const plan  = this.plans[today];
    if (!plan || !plan.activities.length) return;
    const done = plan.activities.filter(a => a.completed).length;
    if (done / plan.activities.length < 0.7) return;
    const yesterday = DateUtil.addDays(today, -1);
    if (this.streak.lastDate === yesterday) { this.streak.current++; this.streak.lastDate = today; }
    else if (this.streak.lastDate !== today) { this.streak.current = 1; this.streak.lastDate = today; }
    if (this.streak.current > this.streak.best) this.streak.best = this.streak.current;
    this.saveStreak();
  }
};

/* ─── DATE UTIL ─────────────────────────────────────────────── */

const DateUtil = {
  todayKey() { return this.toKey(new Date()); },
  toKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  },
  fromKey(k) { const [y,m,d]=k.split('-').map(Number); return new Date(y,m-1,d); },
  addDays(k,n) { const d=this.fromKey(k); d.setDate(d.getDate()+n); return this.toKey(d); },
  formatKurdish(d) {
    if (typeof d==='string') d=this.fromKey(d);
    return `${KURDISH_DAYS[d.getDay()]}، ${d.getDate()}ی ${KURDISH_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  },
  formatKurdishShort(d) {
    if (typeof d==='string') d=this.fromKey(d);
    return `${d.getDate()}ی ${KURDISH_MONTHS[d.getMonth()]}`;
  },
  formatDuration(ms) {
    const t=Math.max(0,Math.floor(ms/60000)), h=Math.floor(t/60), m=t%60;
    return h>0 ? `${h}:${String(m).padStart(2,'0')}` : `${m} خولەک`;
  },
  nowTime() {
    const d=new Date();
    return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
  }
};

/* ─── APPROX BLOCK (بەبێ API) ───────────────────────────────── */

function getApproxBlock() {
  const h = new Date().getHours();
  if (h <  5) return BLOCKS[0];
  if (h < 12) return BLOCKS[1];
  if (h < 15) return BLOCKS[2];
  if (h < 18) return BLOCKS[3];
  if (h < 20) return BLOCKS[4];
  return BLOCKS[5];
}

/* ─── NOTIFICATIONS ─────────────────────────────────────────── */

const Notif = {
  permission: 'default',
  async init()    { if (!('Notification' in window)) return false; this.permission = Notification.permission; return this.permission==='granted'; },
  async request() { if (!('Notification' in window)) return false; const r=await Notification.requestPermission(); this.permission=r; return r==='granted'; },

  schedule({ id, title, body, timestamp }) {
    if (this.permission!=='granted' || !State.settings.notificationsEnabled) return;
    const delay = timestamp - Date.now();
    if (delay <= 0) return;
    if (State.scheduledNotifs.has(id)) clearTimeout(State.scheduledNotifs.get(id));
    State.scheduledNotifs.set(id, setTimeout(() => { this.show({title,body,tag:id}); State.scheduledNotifs.delete(id); }, delay));
  },

  cancel(id) { if (State.scheduledNotifs.has(id)) { clearTimeout(State.scheduledNotifs.get(id)); State.scheduledNotifs.delete(id); } },
  cancelAll() { State.scheduledNotifs.forEach(id=>clearTimeout(id)); State.scheduledNotifs.clear(); },

  async show({ title, body, tag }) {
    if (this.permission !== 'granted') return;
    try {
      if (navigator.serviceWorker?.ready) {
        const reg = await navigator.serviceWorker.ready;
        await reg.showNotification(title, { body, tag, icon:'./icon-192.png', vibrate: State.settings.vibrate?[200,100,200]:[], dir:'rtl', lang:'ckb', renotify:true });
      } else { new Notification(title, { body, icon:'./icon-192.png' }); }
    } catch {}
  },

  scheduleToday() {
    if (this.permission!=='granted' || !State.settings.notificationsEnabled || !State.settings.activityNotifications) return;
    this.cancelAll();
    const today = DateUtil.todayKey();
    State.getPlan(today).activities.forEach(a => {
      if (a.completed || !a.startTime) return;
      const d = DateUtil.fromKey(today);
      const [h,m] = a.startTime.split(':').map(Number);
      d.setHours(h,m,0,0);
      const ts = d.getTime();
      if (ts > Date.now()) this.schedule({ id:`act_${today}_${a.id}`, title:`🔔 ${a.title}`, body:`کاتی دەستپێکردن: ${fmt12(a.startTime)}`, timestamp:ts });
    });
  }
};

/* ─── TOAST (ئۆتۆماتیک پاش ٢ چرکە) ────────────────────────── */

const Toast = {
  el: null, timeout: null,
  init() { this.el = document.getElementById('toast'); },

  show(msg, type='info', dur=2000) {
    if (!this.el) this.init();
    if (!this.el) return;

    // هەر تایمئاوتێکی پێشووم لابدە
    if (this.timeout) { clearTimeout(this.timeout); this.timeout = null; }

    // سەرەتا بیخەرەوە بەبێ ئەنیمەیشن
    this.el.classList.remove('show');

    const icon = type === 'success' ? Icons.check : type === 'error' ? Icons.alert : Icons.info;
    this.el.className = `toast ${type}`;
    this.el.innerHTML = `<div class="toast-icon">${icon}</div><div>${msg}</div>`;

    // لە فرەیمی داهاتوودا نیشانی بدە (CSS transition کار بکات)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        this.el.classList.add('show');
      });
    });

    // پاش ٢ چرکە (2000ms) خۆکاری لاببە
    this.timeout = setTimeout(() => {
      this.el.classList.remove('show');
      this.timeout = null;
    }, dur);
  },

  success(m) { this.show(m, 'success'); },
  error(m)   { this.show(m, 'error');   },
  info(m)    { this.show(m, 'info');    }
};

/* ─── ICONS ─────────────────────────────────────────────────── */

const Icons = {
  sunrise:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 18a5 5 0 0 0-10 0"/><line x1="12" y1="2" x2="12" y2="9"/><line x1="4.22" y1="10.22" x2="5.64" y2="11.64"/><line x1="1" y1="18" x2="3" y2="18"/><line x1="21" y1="18" x2="23" y2="18"/><line x1="18.36" y1="11.64" x2="19.78" y2="10.22"/><line x1="23" y1="22" x2="1" y2="22"/><polyline points="8 6 12 2 16 6"/></svg>`,
  sun:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
  'sun-dim':`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 4h.01M20 12h.01M12 20h.01M4 12h.01M17.657 6.343h.01M17.657 17.657h.01M6.343 17.657h.01M6.343 6.343h.01"/></svg>`,
  sunset:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 18a5 5 0 0 0-10 0"/><line x1="12" y1="9" x2="12" y2="2"/><line x1="4.22" y1="10.22" x2="5.64" y2="11.64"/><line x1="1" y1="18" x2="3" y2="18"/><line x1="21" y1="18" x2="23" y2="18"/><line x1="18.36" y1="11.64" x2="19.78" y2="10.22"/><line x1="23" y1="22" x2="1" y2="22"/><polyline points="16 5 12 9 8 5"/></svg>`,
  moon:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  check:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  edit:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  trash:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
  plus:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  clock:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  calendar:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  history:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><polyline points="3 3 3 8 8 8"/><path d="M12 7v5l3 2"/></svg>`,
  settings:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 4.6a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 .35 1.65 1.65 0 0 0 10 1.85V2a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  bell:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
  target:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
  zap:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  trophy:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`,
  layers:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
  tag:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`,
  template:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M3 9h6"/></svg>`,
  copy:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  download:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  upload:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
  info:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
  alert:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  chevronLeft:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
  chevronRight:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
  empty:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>`,
  sparkles:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z"/><path d="M19 14l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7L19 14z"/><path d="M5 14l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7L5 14z"/></svg>`,
  ornament:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L13 11L22 12L13 13L12 22L11 13L2 12L11 11Z"/></svg>`,
  'building-2':`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4M10 10h4M10 14h4M10 18h4"/></svg>`,
  book:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
  briefcase:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
  activity:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
  heart:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  coffee:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>`,
  utensils:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/></svg>`,
  user:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  star:`<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
};

/* ─── MODAL ─────────────────────────────────────────────────── */

const Modal = {
  el: null, contentEl: null,
  init() {
    this.el = document.getElementById('modal');
    this.contentEl = document.getElementById('modal-content');
    this.el.addEventListener('click', e => {
      if (e.target===this.el || e.target.classList.contains('modal-backdrop')) this.close();
    });
  },
  open(id, html) {
    this.contentEl.innerHTML = `<div class="modal-handle"></div>${html}`;
    this.el.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  },
  close() {
    this.el.classList.remove('is-open');
    document.body.style.overflow = '';
  },
  confirm(msg, yesText='بەڵێ', noText='نەخێر') {
    return new Promise(resolve => {
      this.open('confirm', `
        <div class="modal-title">${Icons.alert} <span>پشتڕاستکردنەوە</span></div>
        <p style="text-align:center;color:var(--text-secondary);margin-bottom:1.5rem;line-height:1.8">${msg}</p>
        <div class="modal-actions">
          <button class="btn btn-ghost" id="m-no">${noText}</button>
          <button class="btn" id="m-yes" style="background:var(--danger-bg);color:var(--danger);border:1px solid rgba(224,125,125,.25);flex:1">${yesText}</button>
        </div>
      `);
      document.getElementById('m-no').onclick  = () => { this.close(); resolve(false); };
      document.getElementById('m-yes').onclick = () => { this.close(); resolve(true);  };
    });
  }
};

/* ─── ROUTER ─────────────────────────────────────────────────── */

const Router = {
  views: ['today','plan','review','settings'],
  init() {
    document.querySelectorAll('.nav-item').forEach(b => b.addEventListener('click', () => this.go(b.dataset.view)));
    const p = new URLSearchParams(window.location.search).get('view');
    this.go(this.views.includes(p) ? p : 'today');
  },
  go(view) {
    if (!this.views.includes(view)) return;
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById(`view-${view}`).classList.add('active');
    document.querySelector(`.nav-item[data-view="${view}"]`).classList.add('active');
    State.currentView = view;
    window.scrollTo({ top:0, behavior:'smooth' });
    switch (view) {
      case 'today':    Views.today.render();    break;
      case 'plan':     Views.plan.render();     break;
      case 'review':   Views.review.render();   break;
      case 'settings': Views.settings.render(); break;
    }
  }
};

/* ═══════════════════════════════════════════════════════════════
   VIEWS
   ═══════════════════════════════════════════════════════════════ */

const Views = {};

/* ─── TODAY ─────────────────────────────────────────────────── */

Views.today = {
  timer: null,

  render() {
    const root  = document.getElementById('view-today');
    const today = DateUtil.todayKey();
    const now   = new Date();
    const plan  = State.getPlan(today);
    const total = plan.activities.length;
    const done  = plan.activities.filter(a=>a.completed).length;
    const pct   = total ? Math.round(done/total*100) : 0;
    const curBlock = getApproxBlock();

    root.innerHTML = `
      ${this._hero(today, now)}
      ${this._streak()}
      ${this._stats(total, done, pct)}
      ${this._timeline(today, plan, curBlock)}
    `;
    this._bind(root, today);
    this._startTimer();
  },

  _hero(date, now) {
    const quote = QUOTES[Math.floor(Math.random()*QUOTES.length)];
    return `
      <div class="hero">
        <div class="hero-row">
          <div class="hero-date">${DateUtil.formatKurdish(date)}</div>
          <div class="hero-clock"><span id="live-time">${this._fmtClock(now)}</span></div>
        </div>
        <div class="hero-quote display">${quote}</div>
      </div>`;
  },

  _fmtClock(d) {
    let h=d.getHours(), m=String(d.getMinutes()).padStart(2,'0'), s=String(d.getSeconds()).padStart(2,'0');
    const ap = h>=12?'PM':'AM'; h=h%12||12;
    return `${h}:${m}<span class="hero-clock-sec">:${s}</span><span class="hero-ampm"> ${ap}</span>`;
  },

  _streak() {
    if (!State.streak.current && !State.streak.best) return '';
    return `<div class="streak">
      <div class="streak-fire">🔥</div>
      <div class="streak-info">
        <div class="streak-value num">${State.streak.current} ڕۆژ</div>
        <div class="streak-label">زنجیرەی پەیڕەوکردن • باشترین: ${State.streak.best} ڕۆژ</div>
      </div>
    </div>`;
  },

  _stats(total, done, pct) {
    return `<div class="stats-row">
      <div class="stat-card" style="--stat-color:var(--gold-glow)">
        <div class="stat-icon">${Icons.target}</div>
        <div class="stat-value num">${total}</div>
        <div class="stat-label">پلانی ئەمڕۆ</div>
      </div>
      <div class="stat-card" style="--stat-color:rgba(109,195,148,.3)">
        <div class="stat-icon" style="color:var(--success)">${Icons.check}</div>
        <div class="stat-value num">${done}</div>
        <div class="stat-label">تەواوبوو</div>
      </div>
      <div class="stat-card" style="--stat-color:rgba(244,208,111,.3)">
        <div class="stat-icon">${Icons.zap}</div>
        <div class="stat-value num">${pct}%</div>
        <div class="stat-label">سەرکەوتن</div>
      </div>
    </div>`;
  },

  _timeline(date, plan, curBlock) {
    const nowT = DateUtil.nowTime();
    const blocks = BLOCKS.map(block => {
      const items = plan.activities
        .filter(a => a.blockId === block.id)
        .sort((a,b) => (a.startTime||'').localeCompare(b.startTime||''));
      const isCur = block.id === curBlock.id;
      const badge = items.length ? `<div class="block-badge">${items.filter(a=>a.completed).length}/${items.length}</div>` : '';
      const cards = items.length
        ? items.map(a => this.actCard(a, nowT)).join('')
        : `<div class="block-empty">هیچ کارێک بۆ ئەم بەشە تۆمار نەکراوە</div>`;
      return `<div class="timeline-block ${isCur?'is-current':''}" style="--prayer-color:${block.color}">
        <div class="timeline-block-header">
          <div class="timeline-block-title">${block.nameKu}</div>
          ${badge}
        </div>
        ${cards}
      </div>`;
    }).join('');

    return `
      <div class="ornament">${Icons.ornament}</div>
      <div class="section-title">${Icons.calendar} <span>تایم‌لاینی ئەمڕۆ</span></div>
      <div class="timeline">${blocks}</div>`;
  },

  actCard(a, nowT) {
    const tag = State.tags.find(t=>t.id===a.tag) || State.tags[State.tags.length-1];
    const isCur = !a.completed && nowT>=(a.startTime||'') && (!a.endTime||nowT<a.endTime);
    const timeStr = a.startTime ? fmt12(a.startTime)+(a.endTime?` — ${fmt12(a.endTime)}`:'') : '';
    return `<div class="activity ${a.completed?'is-completed':''} ${isCur?'is-current':''}"
         style="--activity-color:${tag.color}" data-id="${a.id}">
      <div class="activity-check" data-toggle>${Icons.check}</div>
      <div class="activity-content">
        <div class="activity-title">${escapeHtml(a.title)}</div>
        <div class="activity-meta">
          ${timeStr?`<span class="activity-time num">${Icons.clock} ${timeStr}</span>`:''}
          <span class="activity-tag" style="--tag-color:${tag.color};--tag-bg:${tag.color}22">
            <span class="tag-dot" style="background:${tag.color}"></span>${tag.nameKu}
          </span>
        </div>
      </div>
      <div class="activity-actions">
        <button class="activity-action" data-edit>${Icons.edit}</button>
        <button class="activity-action" data-del>${Icons.trash}</button>
      </div>
    </div>`;
  },

  _bind(root, date) {
    root.querySelectorAll('.activity').forEach(el => {
      const id = el.dataset.id;
      el.querySelector('[data-toggle]')?.addEventListener('click', e => {
        e.stopPropagation();
        State.toggleActivity(date, id);
        const isDone = State.getPlan(date).activities.find(x=>x.id===id)?.completed;
        Toast.success(isDone ? 'تەواو کرا ✓' : 'دووبارە کرایەوە');
        this.render();
      });
      el.querySelector('[data-edit]')?.addEventListener('click', e => {
        e.stopPropagation();
        const a = State.getPlan(date).activities.find(x=>x.id===id);
        if (a) Views.plan.openModal(date, a);
      });
      el.querySelector('[data-del]')?.addEventListener('click', async e => {
        e.stopPropagation();
        if (await Modal.confirm('دڵنیایت لە سڕینەوەی ئەم کارە؟','سڕینەوە','پاشگەزبوون')) {
          State.deleteActivity(date, id);
          Notif.cancel(`act_${date}_${id}`);
          Toast.success('کار سڕایەوە');
          this.render();
        }
      });
    });
  },

  _startTimer() {
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      if (State.currentView !== 'today') { clearInterval(this.timer); this.timer=null; return; }
      const el = document.getElementById('live-time');
      if (el) el.innerHTML = this._fmtClock(new Date());
    }, 1000);
  }
};

/* ─── PLAN ──────────────────────────────────────────────────── */

Views.plan = {
  selectedDate: null,

  render() {
    const root = document.getElementById('view-plan');
    // دیفۆڵت: ئەمڕۆ
    if (!this.selectedDate) this.selectedDate = DateUtil.todayKey();
    const plan = State.getPlan(this.selectedDate);
    root.innerHTML = `${this._nav()}${this._toolbar(plan)}${this._blocks(plan)}`;
    this._bind(root);
  },

  _nav() {
    const today = DateUtil.todayKey(), tom = DateUtil.addDays(today,1);
    const isT = this.selectedDate===today, isTom = this.selectedDate===tom;
    const label = isT?'ئەمڕۆ': isTom?'سبەینێ': DateUtil.formatKurdishShort(this.selectedDate);
    return `<div class="card card-elevated" style="margin-bottom:1rem">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:.75rem">
        <button class="header-btn" id="p-prev">${Icons.chevronRight}</button>
        <div style="text-align:center;flex:1">
          <div style="font-weight:600;color:var(--gold-bright);font-size:1.05rem">${label}</div>
          <div class="tiny dim">${DateUtil.formatKurdish(this.selectedDate)}</div>
        </div>
        <button class="header-btn" id="p-next">${Icons.chevronLeft}</button>
      </div>
      <div style="display:flex;gap:.5rem;margin-top:.75rem">
        <input type="date" class="form-control" id="p-date" value="${this.selectedDate}" style="flex:1">
        <button class="btn btn-ghost btn-sm" id="p-today" style="white-space:nowrap">ئەمڕۆ</button>
        <button class="btn btn-ghost btn-sm" id="p-tom"   style="white-space:nowrap">سبەینێ</button>
      </div>
    </div>`;
  },

  _toolbar(plan) {
    const has = plan.activities.length > 0;
    return `<div style="display:flex;gap:.5rem;margin-bottom:1rem;flex-wrap:wrap">
      <button class="btn btn-ghost btn-sm" id="p-tpls">${Icons.template} <span>تێمپلەیتەکان</span></button>
      <button class="btn btn-ghost btn-sm" id="p-save-tpl" ${has?'':'disabled style="opacity:.4"'}>${Icons.copy} <span>پاشەکەوت وەک تێمپلەیت</span></button>
      <button class="btn btn-ghost btn-sm" id="p-clear"    ${has?'':'disabled style="opacity:.4"'}>${Icons.trash} <span>سڕینەوەی هەموو</span></button>
    </div>`;
  },

  _blocks(plan) {
    return `<div class="section-title">${Icons.layers} <span>پلانی ڕۆژ بەپێی بلۆکەکان</span></div>
    ${BLOCKS.map(b => {
      const items = plan.activities.filter(a=>a.blockId===b.id)
        .sort((x,y)=>(x.startTime||'').localeCompare(y.startTime||''));
      const badge = items.length ? `<div class="block-badge">${items.filter(a=>a.completed).length}/${items.length}</div>` : '';
      return `<div class="timeline-block" style="--prayer-color:${b.color}">
        <div class="timeline-block-header">
          <div class="timeline-block-title">
            <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${b.color};box-shadow:0 0 8px ${b.color}"></span>
            ${b.nameKu}
          </div>
          ${badge}
        </div>
        ${items.length
          ? items.map(a=>Views.today.actCard(a,'00:00')).join('')
          : `<div class="block-empty">هیچ کارێک تۆمار نەکراوە</div>`}
        <button class="btn btn-ghost btn-sm btn-block" data-add="${b.id}" style="margin-top:.5rem">
          ${Icons.plus} زیادکردنی کار
        </button>
      </div>`;
    }).join('')}`;
  },

  _bind(root) {
    root.querySelector('#p-prev')?.addEventListener('click', () => { this.selectedDate=DateUtil.addDays(this.selectedDate,-1); this.render(); });
    root.querySelector('#p-next')?.addEventListener('click', () => { this.selectedDate=DateUtil.addDays(this.selectedDate,1);  this.render(); });
    root.querySelector('#p-today')?.addEventListener('click',() => { this.selectedDate=DateUtil.todayKey();                    this.render(); });
    root.querySelector('#p-tom')?.addEventListener('click',  () => { this.selectedDate=DateUtil.addDays(DateUtil.todayKey(),1);this.render(); });
    root.querySelector('#p-date')?.addEventListener('change', e => { this.selectedDate=e.target.value; this.render(); });

    root.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => this.openModal(this.selectedDate, null, b.dataset.add)));

    root.querySelectorAll('.activity').forEach(el => {
      const id = el.dataset.id;
      el.querySelector('[data-toggle]')?.addEventListener('click', e => {
        e.stopPropagation();
        State.toggleActivity(this.selectedDate, id);
        Toast.success(State.getPlan(this.selectedDate).activities.find(x=>x.id===id)?.completed?'تەواو کرا ✓':'دووبارە کرایەوە');
        this.render();
      });
      el.querySelector('[data-edit]')?.addEventListener('click', e => {
        e.stopPropagation();
        const a=State.getPlan(this.selectedDate).activities.find(x=>x.id===id);
        if(a) this.openModal(this.selectedDate,a);
      });
      el.querySelector('[data-del]')?.addEventListener('click', async e => {
        e.stopPropagation();
        if(await Modal.confirm('دڵنیایت لە سڕینەوەی ئەم کارە؟','سڕینەوە','پاشگەزبوون')) {
          State.deleteActivity(this.selectedDate,id);
          Toast.success('کار سڕایەوە');
          this.render();
          if(this.selectedDate===DateUtil.todayKey()) Notif.scheduleToday();
        }
      });
    });

    root.querySelector('#p-tpls')?.addEventListener('click',    () => this.openTemplates());
    root.querySelector('#p-save-tpl')?.addEventListener('click',() => this.saveTemplate());
    root.querySelector('#p-clear')?.addEventListener('click', async () => {
      if(await Modal.confirm('دڵنیایت لە سڕینەوەی هەموو کارەکانی ئەم ڕۆژە؟','هەموو بسڕەوە','پاشگەزبوون')) {
        State.getPlan(this.selectedDate).activities=[];
        State.savePlans();
        Toast.success('هەموو کارەکان سڕایەوە');
        this.render();
        if(this.selectedDate===DateUtil.todayKey()) Notif.scheduleToday();
      }
    });
  },

  openModal(date, act=null, defBlock=null) {
    const isEdit = !!act;
    const a = act || { title:'', description:'', startTime:'', endTime:'', tag:'personal', blockId:defBlock||getApproxBlock().id };

    Modal.open('act-form', `
      <div class="modal-title">${isEdit?Icons.edit:Icons.plus} <span>${isEdit?'دەستکاریکردنی کار':'زیادکردنی کاری نوێ'}</span></div>

      <div class="form-group">
        <label class="form-label">ناوی کار *</label>
        <input type="text" class="form-control" id="f-title" value="${escapeHtml(a.title)}" placeholder="بۆ نموونە: وەرزش، خوێندن، کار..." autofocus>
      </div>

      <div class="form-group">
        <label class="form-label">بلۆکی کات</label>
        <div class="block-selector">
          ${BLOCKS.map(b=>`
            <div class="block-option ${b.id===a.blockId?'is-selected':''}" data-block="${b.id}"
                 style="--prayer-color:${b.color};--prayer-color-soft:${b.color}22">
              <div class="block-option-name">${b.nameKu}</div>
            </div>`).join('')}
        </div>
      </div>

      <div class="form-group">
        <div class="form-row">
          <div>
            <label class="form-label">کاتی دەستپێک</label>
            <input type="time" class="form-control" id="f-start" value="${a.startTime||''}">
          </div>
          <div>
            <label class="form-label">کاتی کۆتایی <span class="dim tiny">(ئیختیاری)</span></label>
            <input type="time" class="form-control" id="f-end" value="${a.endTime||''}">
          </div>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">کاتیگۆری</label>
        <div class="tag-picker">
          ${State.tags.map(t=>`
            <div class="tag-option ${t.id===a.tag?'is-selected':''}" data-tag="${t.id}"
                 style="--tag-color:${t.color};--tag-bg:${t.color}22">
              <span class="tag-dot" style="background:${t.color}"></span>${t.nameKu}
            </div>`).join('')}
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">تێبینی <span class="dim tiny">(ئیختیاری)</span></label>
        <textarea class="form-control" id="f-desc" placeholder="هەر زانیاری زیادە...">${escapeHtml(a.description||'')}</textarea>
      </div>

      <div class="modal-actions">
        <button class="btn btn-ghost" id="f-cancel">پاشگەزبوونەوە</button>
        <button class="btn btn-primary" id="f-save">${isEdit?'پاشەکەوتکردن':'زیادکردن'}</button>
      </div>
    `);

    let selBlock=a.blockId, selTag=a.tag;
    document.querySelectorAll('.block-option').forEach(el=>el.addEventListener('click',()=>{
      document.querySelectorAll('.block-option').forEach(x=>x.classList.remove('is-selected'));
      el.classList.add('is-selected'); selBlock=el.dataset.block;
    }));
    document.querySelectorAll('.tag-option').forEach(el=>el.addEventListener('click',()=>{
      document.querySelectorAll('.tag-option').forEach(x=>x.classList.remove('is-selected'));
      el.classList.add('is-selected'); selTag=el.dataset.tag;
    }));

    document.getElementById('f-cancel').onclick = ()=>Modal.close();
    document.getElementById('f-save').onclick = ()=>{
      const title=document.getElementById('f-title').value.trim();
      const start=document.getElementById('f-start').value;
      const end  =document.getElementById('f-end').value;
      const desc =document.getElementById('f-desc').value.trim();

      if (!title) return Toast.error('تکایە ناوی کار بنووسە');
      if (end && start && end<=start) return Toast.error('کاتی کۆتایی دەبێت دوای دەستپێک بێت');

      const data={title,startTime:start,endTime:end,description:desc,tag:selTag,blockId:selBlock};
      if (isEdit) { State.updateActivity(date,act.id,data); Toast.success('کار نوێ کرایەوە ✓'); }
      else        { State.addActivity(date,data);            Toast.success('کار زیاد کرا ✓');    }

      Modal.close();
      this.render();
      if (date===DateUtil.todayKey()) { Notif.scheduleToday(); Views.today.render(); }
    };
  },

  saveTemplate() {
    const plan=State.getPlan(this.selectedDate);
    if (!plan.activities.length) return Toast.error('هیچ کارێک نییە');
    Modal.open('save-tpl', `
      <div class="modal-title">${Icons.copy} <span>پاشەکەوت وەک تێمپلەیت</span></div>
      <div class="form-group">
        <label class="form-label">ناوی تێمپلەیت</label>
        <input type="text" class="form-control" id="tpl-name" placeholder="بۆ نموونە: ڕۆژی ئاسایی" autofocus>
      </div>
      <p class="muted small">${plan.activities.length} کار هەڵدەگیرێت</p>
      <div class="modal-actions">
        <button class="btn btn-ghost" id="t-cancel">پاشگەزبوونەوە</button>
        <button class="btn btn-primary" id="t-save">پاشەکەوتکردن</button>
      </div>
    `);
    document.getElementById('t-cancel').onclick=()=>Modal.close();
    document.getElementById('t-save').onclick=()=>{
      const name=document.getElementById('tpl-name').value.trim();
      if(!name) return Toast.error('تکایە ناوێک بنووسە');
      State.templates.push({ id:'t_'+Date.now(), name,
        activities:plan.activities.map(a=>({title:a.title,description:a.description,startTime:a.startTime,endTime:a.endTime,tag:a.tag,blockId:a.blockId})),
        createdAt:Date.now() });
      State.saveTemplates(); Toast.success('تێمپلەیت پاشەکەوت کرا ✓'); Modal.close();
    };
  },

  openTemplates() {
    if (!State.templates.length) return Toast.info('هیچ تێمپلەیتێک نییە');
    Modal.open('tpls',`
      <div class="modal-title">${Icons.template} <span>تێمپلەیتەکان</span></div>
      <p class="muted small" style="margin-bottom:1rem">بۆ: ${DateUtil.formatKurdishShort(this.selectedDate)}</p>
      <div style="display:flex;flex-direction:column;gap:.5rem">
        ${State.templates.map(t=>`
          <div class="card" style="display:flex;align-items:center;gap:.75rem">
            <div style="flex:1">
              <div style="font-weight:600">${escapeHtml(t.name)}</div>
              <div class="tiny dim">${t.activities.length} کار</div>
            </div>
            <button class="btn btn-primary btn-sm" data-apply="${t.id}">بەکاربهێنە</button>
            <button class="activity-action" data-del="${t.id}">${Icons.trash}</button>
          </div>`).join('')}
      </div>
      <div class="modal-actions"><button class="btn btn-ghost btn-block" id="tpl-close">داخستن</button></div>
    `);
    document.getElementById('tpl-close').onclick=()=>Modal.close();
    document.querySelectorAll('[data-apply]').forEach(b=>b.addEventListener('click',async()=>{
      const t=State.templates.find(x=>x.id===b.dataset.apply); if(!t)return;
      if(await Modal.confirm(`بەکارهێنانی «${escapeHtml(t.name)}»؟\nکارە ئێستاکان دەسڕێتەوە.`,'بەڵێ','پاشگەزبوون')){
        const plan=State.getPlan(this.selectedDate);
        plan.activities=t.activities.map(a=>({...a,id:'a_'+Date.now()+'_'+Math.random().toString(36).slice(2,7),completed:false,createdAt:Date.now()}));
        State.savePlans(); Toast.success('تێمپلەیت بەکارهات ✓'); Modal.close(); this.render();
        if(this.selectedDate===DateUtil.todayKey()) Notif.scheduleToday();
      }
    }));
    document.querySelectorAll('[data-del]').forEach(b=>b.addEventListener('click',async()=>{
      if(await Modal.confirm('دڵنیایت لە سڕینەوەی ئەم تێمپلەیتە؟','سڕینەوە','پاشگەزبوون')){
        State.templates=State.templates.filter(x=>x.id!==b.dataset.del);
        State.saveTemplates(); Toast.success('سڕایەوە'); this.openTemplates();
      }
    }));
  }
};

/* ─── REVIEW ────────────────────────────────────────────────── */

Views.review = {
  period: 'week',
  render() {
    const root=document.getElementById('view-review');
    root.innerHTML=`
      <div class="section-title">${Icons.history} <span>پێداچوونەوە بە پلانی ڕابردوو</span></div>
      <div class="tabs">
        <div class="tab ${this.period==='day'  ?'active':''}" data-p="day">ڕۆژانە</div>
        <div class="tab ${this.period==='week' ?'active':''}" data-p="week">هەفتانە</div>
        <div class="tab ${this.period==='month'?'active':''}" data-p="month">مانگانە</div>
      </div>
      <div id="rv-body"></div>`;
    root.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>{
      root.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));
      t.classList.add('active'); this.period=t.dataset.p; this._body();
    }));
    this._body();
  },

  _body() {
    const body=document.getElementById('rv-body');
    const dates=this._dates(), s=this._sum(dates);
    if(!s.total){ body.innerHTML=`<div class="empty"><div class="empty-icon">${Icons.empty}</div><div class="empty-title">هیچ پلانێک نییە</div><div class="empty-text">دەستپێ بکە بە تۆمارکردنی پلانەکان لە ڕووی «پلان»</div></div>`; return; }
    body.innerHTML=`${this._sumCard(s)}${this._tagChart(s.tags)}${this._daysList(dates)}`;
    body.querySelectorAll('[data-day]').forEach(el=>el.addEventListener('click',()=>this._dayModal(el.dataset.day)));
  },

  _dates() {
    const t=DateUtil.todayKey(), c=this.period==='day'?1:this.period==='week'?7:30, d=[];
    for(let i=0;i<c;i++) d.push(DateUtil.addDays(t,-i));
    return d;
  },

  _sum(dates) {
    let total=0,done=0; const tags={};
    dates.forEach(d=>{ const p=State.plans[d]; if(!p)return; p.activities.forEach(a=>{ total++; if(a.completed)done++; tags[a.tag||'other']=(tags[a.tag||'other']||0)+1; }); });
    return { total, done, pct:total?Math.round(done/total*100):0, tags };
  },

  _sumCard(s) {
    return `<div class="card card-elevated" style="margin-bottom:1rem">
      <div class="card-title">${Icons.trophy} <span>کۆی گشتی</span></div>
      <div class="stats-row" style="margin-bottom:0">
        <div class="stat-card" style="--stat-color:var(--gold-glow)"><div class="stat-icon">${Icons.target}</div><div class="stat-value num">${s.total}</div><div class="stat-label">کۆی کار</div></div>
        <div class="stat-card" style="--stat-color:rgba(109,195,148,.3)"><div class="stat-icon" style="color:var(--success)">${Icons.check}</div><div class="stat-value num">${s.done}</div><div class="stat-label">تەواوبوو</div></div>
        <div class="stat-card" style="--stat-color:rgba(244,208,111,.3)"><div class="stat-icon">${Icons.zap}</div><div class="stat-value num">${s.pct}%</div><div class="stat-label">سەرکەوتن</div></div>
      </div>
    </div>`;
  },

  _tagChart(tags) {
    const total=Object.values(tags).reduce((a,b)=>a+b,0); if(!total)return '';
    const sorted=Object.entries(tags).sort((a,b)=>b[1]-a[1]);
    return `<div class="card" style="margin-bottom:1rem">
      <div class="card-title">${Icons.tag} <span>دابەشبوونی کاتیگۆریەکان</span></div>
      <div style="display:flex;flex-direction:column;gap:.75rem">
        ${sorted.map(([tid,cnt])=>{
          const tg=State.tags.find(t=>t.id===tid)||{nameKu:'هیتر',color:'#888'};
          const p=Math.round(cnt/total*100);
          return `<div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.25rem">
              <span style="display:flex;align-items:center;gap:.5rem;font-size:.85rem"><span class="tag-dot" style="background:${tg.color}"></span>${tg.nameKu}</span>
              <span class="tiny dim num">${cnt} کار • ${p}%</span>
            </div>
            <div class="progress"><div class="progress-bar" style="width:${p}%;background:linear-gradient(90deg,${tg.color}aa,${tg.color})"></div></div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  },

  _daysList(dates) {
    const today=DateUtil.todayKey();
    return `<div class="section-title">${Icons.calendar} <span>ڕۆژەکان</span></div>
    <div style="display:flex;flex-direction:column;gap:.5rem">
      ${dates.map(d=>{
        const p=State.plans[d], t=p?.activities.length||0, dn=p?.activities.filter(a=>a.completed).length||0;
        const pct=t?Math.round(dn/t*100):0, isT=d===today, dd=DateUtil.fromKey(d);
        return `<div class="card" data-day="${d}" style="cursor:pointer;padding:.875rem">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:.5rem">
            <div>
              <span style="font-weight:600;font-size:.92rem">${KURDISH_DAYS[dd.getDay()]}</span>
              ${isT?`<span class="activity-tag" style="--tag-color:var(--gold);--tag-bg:var(--gold-soft);margin-right:.5rem">ئەمڕۆ</span>`:''}
              <div class="tiny dim">${DateUtil.formatKurdishShort(d)}</div>
            </div>
            <div style="text-align:left;font-family:var(--font-mono)">
              <div style="color:var(--gold-bright);font-weight:600">${pct}%</div>
              <div class="tiny dim">${dn}/${t} کار</div>
            </div>
          </div>
          ${t?`<div class="progress"><div class="progress-bar" style="width:${pct}%"></div></div>`:`<div class="tiny dim">هیچ پلانێک نییە</div>`}
        </div>`;
      }).join('')}
    </div>`;
  },

  _dayModal(date) {
    const p=State.plans[date];
    if(!p||!p.activities.length) return Toast.info('هیچ پلانێکی ئەو ڕۆژە نییە');
    const t=p.activities.length, dn=p.activities.filter(a=>a.completed).length;
    Modal.open('day',`
      <div class="modal-title">${Icons.calendar} <span>${DateUtil.formatKurdish(DateUtil.fromKey(date))}</span></div>
      <div class="stats-row">
        <div class="stat-card"><div class="stat-value num">${t}</div><div class="stat-label">کۆی کار</div></div>
        <div class="stat-card"><div class="stat-value num" style="color:var(--success)">${dn}</div><div class="stat-label">تەواوبوو</div></div>
        <div class="stat-card"><div class="stat-value num" style="color:var(--gold-bright)">${t?Math.round(dn/t*100):0}%</div><div class="stat-label">سەرکەوتن</div></div>
      </div>
      <div class="section-title" style="margin-top:1rem">${Icons.layers} <span>کارەکان</span></div>
      <div style="display:flex;flex-direction:column;gap:.4rem">
        ${BLOCKS.map(b=>{
          const items=p.activities.filter(a=>a.blockId===b.id).sort((x,y)=>(x.startTime||'').localeCompare(y.startTime||''));
          if(!items.length)return '';
          return `<div style="margin-top:.5rem">
            <div class="tiny" style="color:${b.color};font-weight:600;margin-bottom:.25rem">${b.nameKu}</div>
            ${items.map(a=>Views.today.actCard(a,'00:00')).join('')}
          </div>`;
        }).join('')}
      </div>
      <div class="modal-actions"><button class="btn btn-ghost btn-block" id="d-close">داخستن</button></div>
    `);
    document.getElementById('d-close').onclick=()=>Modal.close();
  }
};

/* ─── SETTINGS ──────────────────────────────────────────────── */

Views.settings = {
  render() {
    const root=document.getElementById('view-settings'), s=State.settings;
    root.innerHTML=`
      <div class="section-title">${Icons.settings} <span>ڕێکخستنەکان</span></div>

      <div class="setting-group">
        <div class="setting-group-title">ئاگاداری</div>
        <div class="setting-row">
          <div class="setting-icon">${Icons.bell}</div>
          <div class="setting-info">
            <div class="setting-name">ئاگاداری چالاک</div>
            <div class="setting-desc">${Notif.permission==='granted'?'✓ ڕێگەپێدراوە':'ڕێگە پێ نەدراوە'}</div>
          </div>
          <div class="toggle ${s.notificationsEnabled?'is-on':''}" data-tog="notificationsEnabled"></div>
        </div>
        <div class="setting-row">
          <div class="setting-icon">${Icons.target}</div>
          <div class="setting-info">
            <div class="setting-name">ئاگاداری کارەکان</div>
            <div class="setting-desc">ئاگاداربوون لە کاتی دەستپێکردنی هەر کارێک</div>
          </div>
          <div class="toggle ${s.activityNotifications?'is-on':''}" data-tog="activityNotifications"></div>
        </div>
        <div class="setting-row">
          <div class="setting-icon">${Icons.zap}</div>
          <div class="setting-info">
            <div class="setting-name">بزواندنی ئامێر (Vibrate)</div>
            <div class="setting-desc">لەگەڵ ئاگاداریەکان</div>
          </div>
          <div class="toggle ${s.vibrate?'is-on':''}" data-tog="vibrate"></div>
        </div>
      </div>

      <div class="setting-group">
        <div class="setting-group-title">ڕووکار</div>
        <div class="setting-row" style="display:block">
          <div style="display:flex;align-items:center;gap:.75rem;margin-bottom:.75rem">
            <div class="setting-icon">${Icons.zap}</div>
            <div class="setting-info"><div class="setting-name">سایزی فۆنت</div><div class="setting-desc">گەورەیی تێکستی سیستەمەکە</div></div>
            <div id="font-lbl" style="font-family:var(--font-mono);font-weight:600;color:var(--gold-bright);min-width:48px;text-align:left">${s.fontSize||100}٪</div>
          </div>
          <input type="range" min="80" max="130" step="5" value="${s.fontSize||100}" id="font-slider" class="font-slider">
          <div style="display:flex;justify-content:space-between;margin-top:.4rem;font-size:.7rem;color:var(--text-tertiary);font-family:var(--font-mono)"><span>٨٠٪</span><span>١٠٠٪</span><span>١٣٠٪</span></div>
          <div style="display:flex;gap:.4rem;margin-top:.75rem">
            <button class="btn btn-ghost btn-sm" data-fp="90"  style="flex:1">بچووک</button>
            <button class="btn btn-ghost btn-sm" data-fp="100" style="flex:1">ئاسایی</button>
            <button class="btn btn-ghost btn-sm" data-fp="110" style="flex:1">گەورە</button>
            <button class="btn btn-ghost btn-sm" data-fp="120" style="flex:1">زۆر گەورە</button>
          </div>
        </div>
      </div>

      <div class="setting-group">
        <div class="setting-group-title">داتا و پاشەکەوت</div>
        <div class="setting-row">
          <div class="setting-icon">${Icons.download}</div>
          <div class="setting-info"><div class="setting-name">Export — داگرتنی پاشەکەوت</div><div class="setting-desc">هەموو پلانەکانت بە JSON</div></div>
          <button class="btn btn-ghost btn-sm" id="s-export">داگرتن</button>
        </div>
        <div class="setting-row">
          <div class="setting-icon">${Icons.upload}</div>
          <div class="setting-info"><div class="setting-name">Import — گەڕاندنەوە</div><div class="setting-desc">فایلی پاشەکەوت بار بکە</div></div>
          <button class="btn btn-ghost btn-sm" id="s-import">بارکردن</button>
          <input type="file" accept="application/json" id="s-file" style="display:none">
        </div>
        <div class="setting-row">
          <div class="setting-icon" style="background:var(--danger-bg);color:var(--danger)">${Icons.trash}</div>
          <div class="setting-info"><div class="setting-name">سڕینەوەی هەموو داتا</div><div class="setting-desc">ئاگاداربە — ناگەڕێتەوە</div></div>
          <button class="btn btn-danger btn-sm" id="s-clear">سڕینەوە</button>
        </div>
      </div>

      <div class="setting-group">
        <div class="setting-group-title">دەربارە</div>
        <div class="setting-row">
          <div class="setting-icon" style="background:var(--gold-soft);color:var(--gold)">${Icons['building-2']}</div>
          <div class="setting-info">
            <div class="setting-name">Itqana Company</div>
            <div class="setting-desc">دروست کراوە لە لایان کۆمپانیای Itqana</div>
          </div>
        </div>
        <div class="setting-row">
          <div class="setting-icon">${Icons.info}</div>
          <div class="setting-info">
            <div class="setting-name">بەڕێوەبردنی کات</div>
            <div class="setting-desc">گۆڕاوی ٢.٠.٠ • سیستەمی ڕێکخستنی ژیان</div>
          </div>
        </div>
      </div>

      <p class="tiny dim" style="text-align:center;margin-top:2rem;padding-bottom:1rem">«وَأَقِمِ الصَّلَاةَ لِذِكْرِي»</p>
    `;
    this._bind(root);
  },

  _bind(root) {
    root.querySelectorAll('[data-tog]').forEach(el=>el.addEventListener('click',()=>this._toggle(el.dataset.tog)));

    const slider=root.querySelector('#font-slider');
    if(slider){
      slider.addEventListener('input',e=>{ const v=+e.target.value; State.settings.fontSize=v; applyFontSize(v); document.getElementById('font-lbl').textContent=v+'٪'; });
      slider.addEventListener('change',e=>{ State.settings.fontSize=+e.target.value; State.saveSettings(); Toast.success('سایزی فۆنت گۆڕدرا'); });
    }
    root.querySelectorAll('[data-fp]').forEach(b=>b.addEventListener('click',()=>{
      const v=+b.dataset.fp; State.settings.fontSize=v; applyFontSize(v); State.saveSettings(); Toast.success(`سایز کرا بە ${v}٪`); this.render();
    }));

    root.querySelector('#s-export')?.addEventListener('click',()=>this._export());
    root.querySelector('#s-import')?.addEventListener('click',()=>root.querySelector('#s-file').click());
    root.querySelector('#s-file')?.addEventListener('change',e=>this._import(e.target.files[0]));
    root.querySelector('#s-clear')?.addEventListener('click',()=>this._clear());
  },

  async _toggle(key) {
    const s=State.settings;
    if(key==='notificationsEnabled'&&!s[key]){
      if(!await Notif.request()){ Toast.error('ڕێگە بە ئاگاداری نەدرا'); return; }
    }
    s[key]=!s[key]; State.saveSettings(); this.render();
    if(['notificationsEnabled','activityNotifications'].includes(key)) Notif.scheduleToday();
  },

  _export() {
    const blob=new Blob([JSON.stringify(Storage.exportAll(),null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=url; a.download=`itqana-backup-${DateUtil.todayKey()}.json`; a.click(); URL.revokeObjectURL(url);
    Toast.success('پاشەکەوت داگیرا ✓');
  },

  _import(file) {
    if(!file)return;
    const r=new FileReader();
    r.onload=async e=>{
      try {
        const data=JSON.parse(e.target.result);
        if(!await Modal.confirm('داتای ئێستات لێ دەسڕێتەوە. بەردەوام بیت؟','بارکردن','پاشگەزبوون')) return;
        Storage.importAll(data); State.load(); Toast.success('پاشەکەوت بارکرا ✓'); Router.go(State.currentView);
      } catch { Toast.error('فایل دروست نییە'); }
    };
    r.readAsText(file);
  },

  async _clear() {
    if(!await Modal.confirm('هەموو پلانەکان، تێمپلەیتەکان و ڕێکخستنەکانت دەسڕێتەوە.\nئەمە ناگەڕێتەوە!','هەموو بسڕەوە','پاشگەزبوون')) return;
    Object.values(STORAGE_KEYS).forEach(k=>Storage.remove(k));
    State.load(); Notif.cancelAll(); Toast.success('هەموو داتاکان سڕایەوە');
    setTimeout(()=>location.reload(),1500);
  }
};

/* ─── FONT SIZE ─────────────────────────────────────────────── */

function applyFontSize(p) {
  document.documentElement.style.fontSize=`${Math.min(150,Math.max(70,+p||100))}%`;
}

/* ─── APP INIT ──────────────────────────────────────────────── */

const App = {
  async init() {
    document.documentElement.classList.add('preload');
    State.load();
    applyFontSize(State.settings.fontSize||100);
    Toast.init();
    Modal.init();

    if('serviceWorker' in navigator){
      try { await navigator.serviceWorker.register('./service-worker.js'); } catch {}
    }

    await Notif.init();
    Router.init();

    const openPlan=()=>{ Router.go('plan'); setTimeout(()=>Views.plan.openModal(Views.plan.selectedDate||DateUtil.todayKey()),300); };
    document.getElementById('fab')?.addEventListener('click',openPlan);
    document.getElementById('header-add')?.addEventListener('click',openPlan);

    if(State.settings.notificationsEnabled) setTimeout(()=>Notif.scheduleToday(),1000);
    setInterval(()=>{ if(State.settings.notificationsEnabled) Notif.scheduleToday(); }, 3600000);

    document.addEventListener('visibilitychange',()=>{
      if(!document.hidden && State.currentView==='today') Views.today.render();
    });

    if(Notif.permission==='default' && State.settings.notificationsEnabled){
      setTimeout(async()=>{ if(await Notif.request()){ Toast.success('ئاگاداری چالاک کرا 🔔'); Notif.scheduleToday(); } },3000);
    }

    requestAnimationFrame(()=>document.documentElement.classList.remove('preload'));
  }
};

document.readyState==='loading'
  ? document.addEventListener('DOMContentLoaded',()=>App.init())
  : App.init();
