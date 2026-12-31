'use strict';

/* ===== 設定 ===== */
// 育ち具合（芽・葉・花）を決める段階の区切り（日）。次の復習日は FSRS で計算する。
const INTERVALS = [1, 3, 7, 14, 30, 60, 120, 240, 365];
const STORAGE_KEY = 'kioku.v1';
const APP_VERSION = '1.10.0';
// フォルダの色（追加順に割り当てる）
const OLD_FOLDER_COLORS = ['#7c5cff', '#ff6b4a', '#14b8c4', '#ffb020', '#22c55e', '#ff5c9a', '#3b82f6'];
const FOLDER_COLORS = ['#7468c8', '#dd6a4e', '#3b98a3', '#cf9430', '#549b6c', '#c9658f', '#4d7fbd'];
const CHEERS = ['いい調子です', 'この積み重ねが記憶になります', '今日もよくがんばりました', '明日の自分が楽になります', '記憶がしっかり育っています'];

// 評価: FSRS の Again / Hard / Good / Easy に対応する
const GRADES = [
  { key: 'hard', label: '忘れた', cls: 'g-hard' },
  { key: 'semi', label: 'なんとか', cls: 'g-semi' },
  { key: 'good', label: '覚えてた', cls: 'g-good' },
  { key: 'easy', label: '余裕', cls: 'g-easy' },
];

/* ===== アイコン（SF Symbols 風の線画を自作） ===== */
const ICON = {
  review: f => `<svg width="28" height="24" viewBox="0 0 28 24" fill="${f ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="8" y="2" width="17" height="13" rx="3" opacity="${f ? .45 : 1}"/><rect x="3" y="7" width="17" height="14" rx="3" ${f ? '' : 'fill="var(--bar)"'}/></svg>`,
  cards: () => `<svg width="28" height="24" viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="5" cy="6" r="1.4" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="5" cy="18" r="1.4" fill="currentColor" stroke="none"/><path d="M10 6h14M10 12h14M10 18h14"/></svg>`,
  add: f => `<svg width="28" height="24" viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="14" cy="12" r="10" ${f ? 'fill="currentColor"' : ''}/><path d="M14 7v10M9 12h10" stroke="${f ? 'var(--bar)' : 'currentColor'}" stroke-width="2"/></svg>`,
  settings: () => `<svg width="28" height="24" viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 6h20M4 12h20M4 18h20"/><circle cx="10" cy="6" r="2.6" fill="var(--bar)"/><circle cx="18" cy="12" r="2.6" fill="var(--bar)"/><circle cx="8" cy="18" r="2.6" fill="var(--bar)"/></svg>`,
  record: f => `<svg width="28" height="24" viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 22v-8M14 20q-7 0-7-5 7 0 7 5zM14 19q0-5 7-5 0 5-7 5z" ${f ? 'fill="currentColor"' : ''}/><circle cx="14" cy="7" r="5" ${f ? 'fill="currentColor"' : ''}/></svg>`,
  lock: `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="9" width="12" height="8" rx="2"/><path d="M7 9V6.5a3 3 0 0 1 6 0V9"/></svg>`,
  chev: `<svg class="chev" width="8" height="13" viewBox="0 0 8 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5 6.5 6.5l-5 5"/></svg>`,
  back: `<svg width="12" height="20" viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2 2 10l8 8"/></svg>`,
  undo: `<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7.500 4 3.500 8l4 4M4 8h8.500a5 5 0 0 1 0 10H8"/></svg>`,
  pencil: `<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m4 18 .9-4L14.500 4.400a2 2 0 0 1 2.900 0l.2.2a2 2 0 0 1 0 2.900L8 17.100z"/></svg>`,
  search: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="6.8" cy="6.8" r="5.3"/><path d="m10.8 10.8 3.7 3.7"/></svg>`,
  check: `<svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="currentColor"/><path d="M19 33l9 9 17-19" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  checkSmall: `<svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M8 19l7 7 13-15"/></svg>`,
  folder: `<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><path d="M1.5 4.5A1.5 1.5 0 0 1 3 3h3.6l1.6 1.8H15a1.5 1.5 0 0 1 1.5 1.5v7.2A1.5 1.5 0 0 1 15 15H3a1.5 1.5 0 0 1-1.5-1.5z"/></svg>`,
  plus: `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 3v12M3 9h12"/></svg>`,
  up: `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11V2M5.5 5.5 9 2l3.5 3.5M4 8H3v8h12V8h-1"/></svg>`,
  down: `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2v9M5.5 7.5 9 11l3.5-3.5M4 8H3v8h12V8h-1"/></svg>`,
  flame: `<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8.6 1c.3 2.2-1 3.3-2 4.4C5.5 6.6 4 8 4 10.2A4 4 0 0 0 8 14.5a4 4 0 0 0 4-4.2c0-1.8-.8-3-1.6-3.9-.1 1-.6 1.8-1.3 2.1.6-2.6-.2-5.6-.5-7.5z"/></svg>`,
  speaker: `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7.5v5h3l4 3.5v-12l-4 3.5z" fill="currentColor"/><path d="M13 7.5a3.5 3.5 0 0 1 0 5M15.3 5a7 7 0 0 1 0 10"/></svg>`,
  weak: `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 9a5.5 5.5 0 1 1 1.6 3.9M3.2 13.6v-3h3"/></svg>`,
  star: `<svg width="44" height="44" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/></svg>`,
  stack: `<svg width="54" height="54" viewBox="0 0 54 54" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><rect x="16" y="8" width="30" height="22" rx="5"/><rect x="8" y="18" width="30" height="24" rx="5" fill="var(--bg)"/></svg>`,
};

/* ===== 日付ユーティリティ（端末のローカル日付で扱う） ===== */
function ymd(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function today() { return ymd(new Date()); }
function addDays(dateStr, n) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return ymd(new Date(y, m - 1, d + n));
}
function daysBetween(from, to) {
  const n = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 86400000; };
  return n(to) - n(from);
}
function fmtDate(dateStr) {
  const [, m, d] = dateStr.split('-').map(Number);
  return m + '月' + d + '日';
}
function fmtInterval(days) {
  if (days < 30) return days + '日';
  if (days < 365) return Math.round(days / 3) / 10 + 'か月';
  return Math.round(days / 365) + '年';
}

/* ===== データ ===== */
function uid() {
  if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
function emptyDb() {
  return { version: 1, decks: [{ id: uid(), name: '一般' }], cards: [], lastBackup: null };
}
const RE_HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const RE_YMD = /^\d{4}-\d{2}-\d{2}$/;
function sanitizeDb(data, strict = false) {
  if (!data || typeof data !== 'object' || !Array.isArray(data.decks) || !Array.isArray(data.cards)) return null;
  const seenDecks = new Set();
  const decks = [];
  for (const d of data.decks) {
    if (!d || typeof d !== 'object' || typeof d.id !== 'string' || !d.id.trim() || typeof d.name !== 'string' || !d.name.trim()) {
      if (strict) return null;
      continue;
    }
    if (seenDecks.has(d.id)) {
      if (strict) return null;
      continue;
    }
    seenDecks.add(d.id);
    const out = { ...d, id: d.id, name: d.name };
    if (typeof out.color !== 'string' || (!RE_HEX_COLOR.test(out.color) && !OLD_FOLDER_COLORS.includes(out.color))) delete out.color;
    decks.push(out);
  }
  if (decks.length === 0) {
    if (strict) return null;
    decks.push({ id: uid(), name: '一般' });
  }
  const deckIds = new Set(decks.map(d => d.id));
  const fallbackDeck = decks[0].id;
  const t = today();
  const num0 = v => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0);
  const ymdOr = (v, fb) => (typeof v === 'string' && RE_YMD.test(v) ? v : fb);
  const cards = [];
  for (const c of data.cards) {
    if (!c || typeof c !== 'object' || Array.isArray(c) || typeof c.q !== 'string' || typeof c.a !== 'string') {
      if (strict) return null;
      continue;
    }
    const card = {
      ...c,
      id: typeof c.id === 'string' && c.id.trim() ? c.id : uid(),
      deckId: deckIds.has(c.deckId) ? c.deckId : fallbackDeck,
      due: ymdOr(c.due, t),
      step: num0(c.step),
      reviews: num0(c.reviews),
    };
    if (c.rev && typeof c.rev === 'object' && !Array.isArray(c.rev)) {
      card.rev = { ...c.rev, due: ymdOr(c.rev.due, t), step: num0(c.rev.step), reviews: num0(c.rev.reviews) };
    } else if ('rev' in card) {
      delete card.rev;
    }
    cards.push(card);
  }
  const out = { version: 1, decks, cards, lastBackup: ymdOr(data.lastBackup, null) };
  if (data.history && typeof data.history === 'object' && !Array.isArray(data.history)) out.history = data.history;
  if (data.settings && typeof data.settings === 'object' && !Array.isArray(data.settings)) out.settings = data.settings;
  return out;
}
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyDb();
    return sanitizeDb(JSON.parse(raw), false) || emptyDb();
  } catch (e) {
    console.error(e);
    return emptyDb();
  }
}
let db = load();
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (e) {
    alert('保存に失敗しました。端末の空き容量を確認してください。\n' + e.message);
  }
}
// 端末の容量不足時にデータを消されにくくする（対応ブラウザのみ）
if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist().catch(() => {});
}

function deckById(id) { return db.decks.find(d => d.id === id); }
function deckName(id) { const d = deckById(id); return d ? d.name : '（不明）'; }
function deckColor(id) {
  const i = db.decks.findIndex(d => d.id === id);
  const d = db.decks[i];
  // 1.8.0 以前に保存した色は、同じ系統の今の色に読みかえる
  const old = d && d.color ? OLD_FOLDER_COLORS.indexOf(d.color) : -1;
  if (old >= 0) return FOLDER_COLORS[old];
  if (d && typeof d.color === 'string' && RE_HEX_COLOR.test(d.color)) return d.color;
  return FOLDER_COLORS[Math.max(i, 0) % FOLDER_COLORS.length];
}
// 復習した日の記録と、連続日数
function recordReview() {
  db.history = db.history || {};
  const t = today();
  db.history[t] = (db.history[t] || 0) + 1;
}
function streakDays() {
  const h = db.history || {};
  let d = today();
  if (!h[d]) d = addDays(d, -1);   // 今日まだなら昨日から数える
  let n = 0;
  while (h[d]) { n++; d = addDays(d, -1); }
  return { n, todayDone: !!h[today()] };
}
function streakChip() {
  const { n, todayDone } = streakDays();
  if (n === 0) return `<span class="streak off">${ICON.flame}0日</span>`;
  return `<span class="streak ${todayDone ? '' : 'off'}">${ICON.flame}${n}日連続</span>`;
}
/* ===== 学習の設定 ===== */
const DEFAULT_SETTINGS = { newPerDay: 20, reverse: false, speak: true };
function setting(key) { return { ...DEFAULT_SETTINGS, ...(db.settings || {}) }[key]; }
function setSetting(key, value) { db.settings = { ...(db.settings || {}), [key]: value }; save(); }

/* ===== 出題の向き =====
   1枚のカードは「表→裏」(f) と「裏→表」(r) の2つの記録を持つ。
   f の記録はカード本体に、r の記録は card.rev に入れる（以前のデータもそのまま使える）。 */
const JP = 'ぁ-んァ-ヶｦ-ﾟ一-龠々〆ー';
const RE_JP = new RegExp(`[${JP}]`);
function isEnglish(s) {
  const base = s.replace(/[(（\[［][^)）\]］]*[)）\]］]/g, '').trim() || s;
  return /[A-Za-z]/.test(base) && !RE_JP.test(base);
}
// 片面だけが英語のカード（単語カード）だけ、逆向きにも出題する
function isWordPair(card) { return isEnglish(card.q) !== isEnglish(card.a); }
function stateOf(card, dir) {
  return dir === 'r' ? (card.rev || { step: 0, due: today(), reviews: 0 }) : card;
}
function stateForWrite(card, dir) {
  if (dir !== 'r') return card;
  if (!card.rev) card.rev = { step: 0, due: today(), reviews: 0, lastReviewed: null };
  return card.rev;
}
// 逆向きは、表→裏を一度覚えてから始める
function reverseUnlocked(card) {
  if (!setting('reverse') || !isWordPair(card)) return false;
  return !!(card.rev && card.rev.reviews) || (card.step >= 1 && card.reviews > 0);
}
function dirsOf(card) { return reverseUnlocked(card) ? ['f', 'r'] : ['f']; }
function faces(card, dir) {
  return dir === 'r' ? { front: card.a, back: card.q } : { front: card.q, back: card.a };
}
function dirLabel(card, dir) {
  if (!setting('reverse') || !isWordPair(card)) return '';   // 片方向だけのときは表示しない
  return isEnglish(faces(card, dir).front) ? '英→日' : '日→英';
}
function itemKey(it) { return it.id + '|' + it.dir; }
function cardById(id) { return db.cards.find(c => c.id === id); }

/* ===== 今日の出題 ===== */
// 指定日に出せるものを、復習と新規に分けて返す
function collectItems(t) {
  const review = [], freshByDeck = {};
  const add = (c, dir) => {
    const st = stateOf(c, dir);
    const it = { id: c.id, dir, deckId: c.deckId, due: st.due, isNewToday: c.created === t };
    if (st.reviews) review.push(it);
    else (freshByDeck[c.deckId] = freshByDeck[c.deckId] || []).push(it);
  };
  for (const c of db.cards) {
    if (c.due <= t || !c.reviews) add(c, 'f');   // まだ復習していない単語は、登録した日から出す
    // 同じ単語の両方向が同じ日に並ぶと答えが分かってしまうので、逆向きは別の日に回す
    else if (reverseUnlocked(c) && c.lastReviewed !== t && stateOf(c, 'r').due <= t) add(c, 'r');
  }
  // 今日追加した単語を先に出す。その中ではフォルダを順番に回して、1つのフォルダに偏らないようにする
  const fresh = [], lists = Object.values(freshByDeck);
  for (let i = 0; lists.some(l => i < l.length); i++) for (const l of lists) if (i < l.length) fresh.push(l[i]);
  fresh.sort((a, b) => b.isNewToday - a.isNewToday);
  return { review, fresh };
}
function newLeftToday() {
  const t = today();
  let used = 0;
  for (const c of db.cards) {
    if (c.first === t) used++;
    if (c.rev && c.rev.first === t) used++;
  }
  return Math.max(0, setting('newPerDay') - used);
}
function todayPlan() {
  const { review, fresh } = collectItems(today());
  // 今日追加した単語は上限に関係なく全部出す。順番待ちの単語は、上限に余りがある分だけ足す
  const left = Math.max(newLeftToday(), fresh.filter(it => it.isNewToday).length);
  return { review, fresh: fresh.slice(0, left), waiting: Math.max(0, fresh.length - left) };
}
function dueItems(deckId) {
  const p = todayPlan();
  return [...p.review, ...p.fresh].filter(it => deckId === 'all' || it.deckId === deckId);
}
function tomorrowCount(waiting) {
  const t = today(), tm = addDays(t, 1);
  let n = 0, fresh = waiting;
  for (const c of db.cards) {
    if (!c.reviews) continue;   // 未復習の単語は順番待ち（waiting）に数えてある
    if (c.due === tm) { n++; continue; }
    if (!reverseUnlocked(c)) continue;
    const r = stateOf(c, 'r');
    if (r.reviews) { if (r.due === tm) n++; }
    else if (c.lastReviewed === t) fresh++;   // 今日、表を覚えて明日解禁される裏
  }
  return n + Math.min(fresh, setting('newPerDay'));
}

/* ===== 苦手な単語 =====
   「忘れた」「まだ」が合わせて2回以上で苦手に入り、
   別の日に2回「覚えてた」か「余裕」で答えられたら外れる。
   ランキング用に、克服後も残る通算回数（totalMiss）も記録する。 */
const WEAK_AT = 2;
function totalMissOf(st) { return Math.max(st.totalMiss || 0, st.miss || 0); }
function markMiss(st) {
  st.totalMiss = totalMissOf(st) + 1;
  st.miss = (st.miss || 0) + 1;
  st.ok = 0; st.okDay = null;
}
function markOk(st) {
  if (!st.miss || st.okDay === today()) return;
  st.ok = (st.ok || 0) + 1; st.okDay = today();
  if (st.ok >= 2) { st.miss = 0; st.ok = 0; st.okDay = null; }
}
function weakItems(deckId) {
  const out = [];
  for (const c of db.cards) {
    if (deckId !== 'all' && c.deckId !== deckId) continue;
    for (const dir of dirsOf(c)) if ((stateOf(c, dir).miss || 0) >= WEAK_AT) out.push({ id: c.id, dir, deckId: c.deckId });
  }
  return out;
}
function cardTotalMiss(c) { return totalMissOf(c) + (c.rev ? totalMissOf(c.rev) : 0); }
function isCardWeak(c) { return dirsOf(c).some(dir => (stateOf(c, dir).miss || 0) >= WEAK_AT); }
function rankingCards() {
  return db.cards
    .map(c => ({
      c,
      miss: cardTotalMiss(c),
      weak: isCardWeak(c),
      diff: Math.max(memoryOf(c)?.d || 0, c.rev ? (memoryOf(c.rev)?.d || 0) : 0),
    }))
    .filter(x => x.miss > 0)
    .sort((a, b) => b.miss - a.miss || Number(b.weak) - Number(a.weak) || b.diff - a.diff || a.c.q.localeCompare(b.c.q));
}

/* ===== 発音 ===== */
const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
let enVoice = null;
function refreshEnVoice() {
  if (!canSpeak) return;
  enVoice = speechSynthesis.getVoices().find(x => x.lang.replace('_', '-') === 'en-US' && x.localService) || null;
}
if (canSpeak) {
  refreshEnVoice();
  if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', refreshEnVoice);
}
function englishSide(card) {
  return isEnglish(card.q) ? card.q : isEnglish(card.a) ? card.a : '';
}
function speak(text) {
  if (!canSpeak) return;
  // 品詞などのかっこ書きと「〜」は読まない
  const clean = text.replace(/[(（\[［][^)）\]］]*[)）\]］]/g, ' ').replace(/[~〜～]/g, ' ').trim();
  if (!clean) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = 'en-US';
  if (!enVoice) refreshEnVoice();
  if (enVoice) u.voice = enVoice;
  u.rate = 0.9;
  speechSynthesis.speak(u);
}
function stopSpeak() { if (canSpeak) speechSynthesis.cancel(); }

function newCard(deckId, q, a) {
  const t = today();
  return {
    id: uid(), deckId, q, a,
    step: 0,                // 今の間隔が INTERVALS の何段階目か
    due: t,                 // 新規カードは登録した日から出題
    created: t, updated: t, lastReviewed: null, reviews: 0,
  };
}
/* ===== 復習間隔（FSRS-6） =====
   記憶の状態を fsrs = { s, d, at } に持つ。
   s=安定度（思い出せる確率が90%に下がるまでの日数）、d=難易度（1〜10）、at=最後に計算へ反映した復習日。
   式と標準パラメータは open-spaced-repetition/ts-fsrs（MIT）と同じ。 */
const FSRS_W = [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796,
  1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542];
const RETENTION = 0.9;       // 復習日に思い出せる確率の目標
const MAX_INTERVAL = 365;    // 間隔の上限（日）
const RATING = { hard: 1, semi: 2, good: 3, easy: 4 };
const FSRS_FACTOR = Math.pow(0.9, -1 / FSRS_W[20]) - 1;
function clamp(x, lo, hi) { return Math.min(Math.max(x, lo), hi); }
function initDifficulty(g) { return FSRS_W[4] - Math.exp((g - 1) * FSRS_W[5]) + 1; }

// 今の記憶の状態。FSRS にする前の記録は、そのときの間隔から初期値を作る
function memoryOf(st) {
  if (st.fsrs) return st.fsrs;
  if (!st.reviews) return null;
  const days = INTERVALS[clamp(st.step || 0, 0, INTERVALS.length - 1)];
  return { s: days, d: st.miss ? 7 : 5, at: addDays(st.due, -days) };
}
// day に grade で答えたあとの記憶の状態（st は書きかえない）
function nextMemory(st, grade, day) {
  const w = FSRS_W, g = RATING[grade], m = memoryOf(st);
  if (!m) return { s: w[g - 1], d: clamp(initDifficulty(g), 1, 10), at: day };
  const { s, d } = m, t = Math.max(0, daysBetween(m.at, day));
  const recall = Math.pow(1 + FSRS_FACTOR * t / s, -w[20]);
  let ns;
  if (t === 0) {
    const inc = Math.pow(s, -w[19]) * Math.exp(w[17] * (g - 3 + w[18]));
    ns = s * (g >= 3 ? Math.max(inc, 1) : inc);
  } else if (g === 1) {
    ns = Math.min(s / Math.exp(w[17] * w[18]),
      w[11] * Math.pow(d, -w[12]) * (Math.pow(s + 1, w[13]) - 1) * Math.exp((1 - recall) * w[14]));
  } else {
    ns = s * (1 + Math.exp(w[8]) * (11 - d) * Math.pow(s, -w[9]) * (Math.exp((1 - recall) * w[10]) - 1)
      * (g === 2 ? w[15] : 1) * (g === 4 ? w[16] : 1));
  }
  const moved = d - w[6] * (g - 3) * (10 - d) / 9;
  return { s: clamp(ns, 0.001, 36500), d: clamp(w[7] * initDifficulty(4) + (1 - w[7]) * moved, 1, 10), at: day };
}
// day に grade で答えたときの次の間隔（日）。「忘れた」は必ず翌日に確認する
function intervalFor(st, grade, day = today()) {
  if (grade === 'hard') return 1;
  const raw = g => Math.round(nextMemory(st, g, day).s * (Math.pow(RETENTION, -1 / FSRS_W[20]) - 1) / FSRS_FACTOR);
  // 丸めても「なんとか < 覚えてた < 余裕」の順になるようにする
  let days = Math.max(1, raw('semi'));
  if (grade !== 'semi') days = Math.max(days + 1, raw('good'));
  if (grade === 'easy') days = Math.max(days + 1, raw('easy'));
  return Math.min(days, MAX_INTERVAL);
}
// 間隔に対応する段階。庭の育ち具合と「日本語→英語」の開始に使う
function stepAfter(st, grade, days) {
  if (grade === 'hard') return 0;
  // 育った単語をまちがえたあとは、「覚えてた」か「余裕」で答えるまで水やり待ちのまま
  if (grade === 'semi' && st.step === 0 && INTERVALS[st.best || 0] >= 7) return 0;
  const step = INTERVALS.filter(d => d <= days).length - 1;
  return grade === 'semi' ? step : Math.max(1, step);
}

/* ===== 共通UI ===== */
const main = document.getElementById('main');
const navbar = document.getElementById('navbar');
function esc(s) {
  return String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
function deckOptions(selected, includeAll) {
  let html = includeAll ? `<option value="all"${selected === 'all' ? ' selected' : ''}>すべて</option>` : '';
  for (const d of db.decks) html += `<option value="${esc(d.id)}"${d.id === selected ? ' selected' : ''}>${esc(d.name)}</option>`;
  return html;
}
// ネイティブのピッカーを重ねた選択セル
function pickerCell(id, label, selected, includeAll) {
  const shown = selected === 'all' ? 'すべて' : deckName(selected);
  return `<label class="cell">
      <span class="grow">${label}</span>
      <span class="detail" data-picked="${id}">${esc(shown)}</span>${ICON.chev}
      <select class="overlay-select" id="${id}">${deckOptions(selected, includeAll)}</select>
    </label>`;
}
document.addEventListener('change', e => {
  if (!e.target.classList.contains('overlay-select')) return;
  const span = document.querySelector(`[data-picked="${e.target.id}"]`);
  if (span) span.textContent = e.target.selectedOptions[0].textContent;
});

let hudTimer;
function hud(msg, withCheck = true) {
  const el = document.getElementById('hud');
  el.innerHTML = (withCheck ? ICON.checkSmall : '') + esc(msg);
  el.classList.add('show');
  clearTimeout(hudTimer);
  hudTimer = setTimeout(() => el.classList.remove('show'), 1400);
}

// iOS のアクションシート
function actionSheet(title, actions) {
  return new Promise(resolve => {
    const prevFocus = document.activeElement;
    const bd = document.createElement('div'); bd.className = 'sheet-backdrop';
    const sh = document.createElement('div'); sh.className = 'sheet';
    sh.setAttribute('role', 'dialog');
    sh.setAttribute('aria-modal', 'true');
    if (title) sh.setAttribute('aria-label', title);
    sh.innerHTML = `<div class="grp">${title ? `<div class="title">${esc(title)}</div>` : ''}${actions.map((a, i) =>
      `<button data-i="${i}" class="${a.destructive ? 'red' : ''}">${esc(a.label)}</button>`).join('')}</div>
      <button class="cancel" data-i="-1">キャンセル</button>`;
    document.body.append(bd, sh);
    let closed = false;
    const close = i => {
      if (closed) return;
      closed = true;
      document.removeEventListener('keydown', onKey);
      bd.classList.remove('show'); sh.classList.remove('show');
      setTimeout(() => { bd.remove(); sh.remove(); }, 300);
      if (prevFocus && typeof prevFocus.focus === 'function' && prevFocus.isConnected) prevFocus.focus();
      resolve(i >= 0 ? actions[i].value : null);
    };
    const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); close(-1); } };
    document.addEventListener('keydown', onKey);
    requestAnimationFrame(() => {
      bd.classList.add('show'); sh.classList.add('show');
      const first = sh.querySelector('button');
      if (first) first.focus();
    });
    bd.addEventListener('click', () => close(-1));
    sh.addEventListener('click', e => { const b = e.target.closest('button'); if (b) close(Number(b.dataset.i)); });
  });
}

/* ===== 画面の組み立て ===== */
const TABS = [
  { key: 'review', label: '復習' },
  { key: 'cards', label: 'カード' },
  { key: 'add', label: '追加' },
  { key: 'record', label: 'きろく' },
  { key: 'settings', label: '設定' },
];
let currentTab = 'review';
let session = null;   // { deckId, mode, queue:[{id,dir}], again:Set, total, revealed }
let editingId = null;
let listFilter = { q: '', deck: 'all' };
let lastDeckForAdd = null;

let renderedTab = null;
function renderTabbar() {
  if (renderedTab === currentTab) return;   // タブが変わったときだけ描き直す（アイコンが弾む）
  renderedTab = currentTab;
  document.getElementById('tabbar').innerHTML = TABS.map(t => {
    const on = t.key === currentTab;
    return `<button data-tab="${t.key}" class="${on ? 'active' : ''}">${ICON[t.key](on)}${t.label}</button>`;
  }).join('');
}
document.getElementById('tabbar').addEventListener('click', e => {
  const b = e.target.closest('button[data-tab]');
  if (!b) return;
  if (b.dataset.tab === currentTab && !session && !editingId && !zukanOpen && !rankingOpen) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  currentTab = b.dataset.tab;
  cancelThrow();
  session = null; editingId = null; recordMonth = null; zukanOpen = false; rankingOpen = false; stopSpeak();
  render(); window.scrollTo(0, 0);
});

function render() {
  renderTabbar();
  let v;
  if (currentTab === 'review') v = !session ? viewReviewHome() : editingId ? viewEdit() : viewSession();
  else if (currentTab === 'cards') v = editingId ? viewEdit() : viewCards();
  else if (currentTab === 'add') v = viewAdd();
  else if (currentTab === 'record') v = editingId ? viewEdit() : viewRecord();
  else v = viewSettings();
  document.getElementById('navTitle').textContent = v.title;
  document.getElementById('navLeft').innerHTML = v.left || '';
  document.getElementById('navRight').innerHTML = v.right || '';
  navbar.classList.toggle('solid', !!v.solid);
  document.body.classList.toggle('immersive', !!v.immersive);   // 復習中は下のタブを隠す
  const head = v.solid ? '' : v.titleExtra
    ? `<div class="title-row"><h1 class="large-title">${esc(v.title)}</h1>${v.titleExtra}</div>`
    : `<h1 class="large-title">${esc(v.title)}</h1>`;
  main.innerHTML = head + v.html;
  if (v.after) v.after();
  onScroll();
}
function onScroll() { navbar.classList.toggle('scrolled', window.scrollY > 30); }
window.addEventListener('scroll', onScroll, { passive: true });

/* ===== 復習 ===== */
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
// mode: 'due'=今日の分 / 'free'=いつでも復習（全カード） / 'weak'=苦手だけ / 'ranking'=忘れやすい上位
function startSession(deckId, mode = 'due') {
  cancelThrow();
  const t = today();
  let queue;
  if (mode === 'weak') {
    queue = shuffle(weakItems(deckId));
    if (!queue.length) return hud('苦手な単語はありません', false);
  } else if (mode === 'ranking') {
    queue = rankingCards().slice(0, 10).map(({ c }) => ({
      id: c.id,
      dir: reverseUnlocked(c) && totalMissOf(stateOf(c, 'r')) > totalMissOf(c) ? 'r' : 'f',
      deckId: c.deckId,
    }));
    if (!queue.length) return hud('まちがえた単語はありません', false);
  } else if (mode === 'free') {
    queue = shuffle(db.cards.filter(c => deckId === 'all' || c.deckId === deckId).map(c => {
      let dir = 'f';
      if (c.due > t && reverseUnlocked(c)) dir = stateOf(c, 'r').due <= t || Math.random() < .5 ? 'r' : 'f';
      return { id: c.id, dir, deckId: c.deckId };
    }));
    if (!queue.length) return hud('カードがありません', false);
  } else {
    const items = dueItems(deckId);
    if (!items.length) return hud('今日の復習はありません', false);
    // 復習を期限の古い順に出し、新しい単語は最後。同じ日付の中はランダム
    const groups = {};
    for (const it of items) {
      const k = stateOf(cardById(it.id), it.dir).reviews ? it.due : '9999';
      (groups[k] = groups[k] || []).push(it);
    }
    queue = Object.keys(groups).sort().flatMap(k => shuffle(groups[k]));
  }
  currentTab = 'review'; zukanOpen = false; rankingOpen = false;
  session = { deckId, mode, queue, again: new Set(), total: queue.length, revealed: false, grown: 0, bloomed: 0, undo: [] };
  cardAnim = 'enter';
  render(); window.scrollTo(0, 0);
}
// 予定外（まだ出題日が来ていない）か
function isEarly(st) { return !!st.reviews && st.due > today(); }

function viewReviewHome() {
  const plan = todayPlan();
  const items = [...plan.review, ...plan.fresh];
  const total = items.length;
  const weak = weakItems('all').length;
  const { todayDone } = streakDays();
  const allCount = db.cards.length;
  const msg = allCount === 0 ? 'まずはカードを登録しましょう'
    : total ? `復習 ${plan.review.length}枚・新しい単語 ${plan.fresh.length}枚`
    : todayDone ? '今日の分はおしまい。復習したいときは下から' : '今日の予定はありません';
  let html = `<div class="section"><div class="group hero">
      <div class="deco"><div class="p1"></div><div class="p2"></div></div>
      <div class="cap">今日の復習</div>
      <div class="num">${total}<small>枚</small></div>
      <div class="msg">${msg}</div>
      ${total ? `<button class="btn" data-act="start" data-deck="all">復習をはじめる</button>` : ''}
      ${allCount ? `<button class="btn ${total ? 'soft' : ''}" style="${total ? 'margin-top:10px' : ''}" data-act="start" data-deck="all" data-mode="free">いつでも復習（全${allCount}枚）</button>` : ''}
    </div>
    <div class="section-footer">明日の予定：約${tomorrowCount(plan.waiting)}枚${plan.waiting ? `<br>順番待ちの新しい単語：${plan.waiting}枚（1日${newLabel(setting('newPerDay'))}ずつ）` : ''}</div></div>`;
  if (allCount === 0) {
    html += `<div class="empty"><b>カードを作ってみましょう</b>「追加」タブから登録できます。<br>登録したカードは、すぐに今日の復習に入ります。</div>`;
    return { title: '復習', titleExtra: streakChip(), html };
  }
  html += `<div class="section"><div class="group">
      <button class="cell tap" data-act="start" data-deck="all" data-mode="weak">
        <span class="icon-tile" style="background:var(--red)">${ICON.weak}</span>
        <span class="grow"><span style="display:block;font-weight:700">苦手な単語だけ復習</span><span class="t3">${weak ? '別の日に2回答えられたら外れます' : '2回以上まちがえた単語が入ります'}</span></span>
        ${weak ? `<span class="badge" style="background:var(--red)">${weak}</span>` : `<span class="detail">0</span>`}${ICON.chev}
      </button></div></div>`;
  html += `<div class="section"><div class="section-header">フォルダ</div><div class="group">`;
  for (const d of db.decks) {
    const n = items.filter(it => it.deckId === d.id).length;
    const all = db.cards.filter(c => c.deckId === d.id).length;
    html += `<button class="cell tap" data-act="deckReview" data-deck="${esc(d.id)}">
        <span class="icon-tile" style="background:${deckColor(d.id)}">${ICON.folder}</span>
        <span class="grow"><span class="ellipsis" style="display:block;font-weight:700">${esc(d.name)}</span><span class="t3">全${all}枚</span></span>
        ${n ? `<span class="badge">${n}</span>` : `<span class="detail">0</span>`}${ICON.chev}
      </button>`;
  }
  html += `</div><div class="section-footer">フォルダを押すと、今日の分・全部・苦手から選んで復習できます。予定より早い復習では「忘れた」だけが次の予定に反映されます。</div></div>`;
  return { title: '復習', titleExtra: streakChip(), html };
}

let cardAnim = 'enter';   // 次に表示するカードの動き
function faceHtml(cls, text) {
  const btn = canSpeak && isEnglish(text)
    ? `<button class="speak" data-act="speak" data-text="${esc(text)}" aria-label="発音を聞く">${ICON.speaker}</button>` : '';
  const long = text.length > (isEnglish(text) ? 28 : 18) ? ' long' : '';   // 長い文は小さめの文字にする
  return `<div class="${cls}${long}"><span>${esc(text)}</span>${btn}</div>`;
}
// 復習を終えた画面に出す、今回育った単語
function growthHtml() {
  const { bloomed, grown } = session;
  if (!bloomed && !grown) return '';
  const item = (stage, text) => `<span>${plantSvg(stage, stage === FLOWER ? 1 : 0)}${text}</span>`;
  return `<div class="growth">${bloomed ? item(FLOWER, `花が${bloomed}つ咲きました`) : ''}${grown ? item(1, `${grown}枚の単語が育ちました`) : ''}</div>`;
}
function viewSession() {
  const left = `<button class="nav-btn" data-act="quit">終了</button>`;
  while (session.queue.length && !cardById(session.queue[0].id)) session.queue.shift();
  if (session.queue.length === 0) {
    const done = session.total;
    const cheer = CHEERS[Math.floor(Math.random() * CHEERS.length)];
    return {
      title: '', solid: true, left: '',
      html: `<div class="done"><div class="medal">${ICON.star}</div>
        <h2>おつかれさま！</h2><p>${done}枚の復習が終わりました。<br>${cheer}。</p>
        ${growthHtml()}
        ${streakChip()}
        <button class="btn" data-act="home">閉じる</button>
        <button class="btn soft" style="margin-top:12px" data-act="openRecord">きろくを見る</button>
        ${session.undo.length ? `<button class="text-btn" data-act="undo">${ICON.undo}最後の評価を取り消す</button>` : ''}</div>`,
      after: confetti,
    };
  }
  const it = session.queue[0];
  const card = cardById(it.id);
  const st = stateOf(card, it.dir);
  const { front, back } = faces(card, it.dir);
  const isAgain = session.again.has(itemKey(it));
  const rest = session.queue.length;
  const doneCount = Math.max(0, session.total - rest);   // 覚えるまで残るので、残り枚数から数える
  const pct = session.total ? Math.round(doneCount / session.total * 100) : 100;
  const note = [dirLabel(card, it.dir), isAgain ? 'もう一度' : !st.reviews ? '新しい単語' : ''].filter(Boolean).join('・');
  const anim = cardAnim; cardAnim = '';
  let html = `<div class="session"><div class="session-top">
      <div class="progress"><div style="width:${pct}%"></div></div>
      <span class="count">${doneCount} / ${session.total}</span>
    </div>
    <div class="deck-stage">
      ${rest > 2 ? '<div class="paper back2"></div>' : ''}
      ${rest > 1 ? '<div class="paper back1"></div>' : ''}
      <div class="paper front ${anim}" id="frontCard" data-act="${session.revealed ? '' : 'reveal'}">
        <span class="hole"></span>
        ${note ? `<span class="again ${isAgain ? '' : 'note'}">${note}</span>` : ''}
        <span class="tag" style="background:${deckColor(card.deckId)}33;border-left:3px solid ${deckColor(card.deckId)}">${esc(deckName(card.deckId))}</span>
        ${faceHtml('q', front)}
        ${session.revealed ? faceHtml('a', back) : `<div class="hint">タップでめくる</div>`}
      </div>
    </div><div class="actions">`;
  if (!session.revealed) {
    html += `<button class="btn" data-act="reveal">答えを見る</button>`;
  } else if (isAgain) {
    // 次の出題日は最初の「忘れた」で明日に決まっている。ここでは覚えるまで繰り返すだけ
    html += `<div class="grades two">
        <button class="grade g-hard" data-act="again" data-ok="0">まだ<small>もう一度出す</small></button>
        <button class="grade g-easy" data-act="again" data-ok="1">覚えた<small>明日また確認</small></button>
      </div>`;
  } else {
    html += `<div class="grades">` + GRADES.map(g =>
      `<button class="grade ${g.cls}" data-act="grade" data-grade="${g.key}">${g.label}<small>${
        g.key === 'hard' ? 'もう一度' : isEarly(st) ? '予定のまま' : fmtInterval(intervalFor(st, g.key)) + '後'
      }</small></button>`
    ).join('') + `</div>`;
  }
  html += `</div></div>`;
  const right = (session.undo.length ? `<button class="nav-btn" data-act="undo" aria-label="1つ戻す">${ICON.undo}</button>` : '')
    + (session.revealed ? `<button class="nav-btn" data-act="editInSession" data-id="${esc(card.id)}" aria-label="このカードを編集">${ICON.pencil}</button>` : '');
  return { title: '', solid: true, immersive: true, left, right, html };
}
function reveal() {
  if (busy || !session || session.revealed) return;
  session.revealed = true; cardAnim = 'flip';
  // iPhoneではタップ処理の中で呼ばないと音が出ない
  const card = cardById(session.queue[0].id);
  if (setting('speak') && card && englishSide(card)) speak(englishSide(card));
  render();
}

// 今のカードを飛ばしてから次へ
let busy = false;
let throwTimer = null;
function cancelThrow() { clearTimeout(throwTimer); throwTimer = null; busy = false; }
function throwCard(dir, then) {
  const el = document.getElementById('frontCard');
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) { then(); return; }
  el.classList.remove('enter', 'flip');
  void el.offsetWidth;
  el.classList.add('out-' + dir);
  const s = session;
  clearTimeout(throwTimer);
  throwTimer = setTimeout(() => { throwTimer = null; if (session === s) then(); else busy = false; }, 260);
}
const AGAIN_GAP = 4;   // まちがえたカードは、間に4枚はさんでもう一度出す
function advance(dir, repeat) {
  throwCard(dir, () => {
    const it = session.queue.shift();
    if (repeat) {
      session.again.add(itemKey(it));
      session.queue.splice(Math.min(AGAIN_GAP, session.queue.length), 0, it);
    }
    session.revealed = false; cardAnim = 'enter'; busy = false;
    render();
  });
}
/* 評価の取り消し。評価する直前のカードと進み具合を積んでおく */
function pushUndo() {
  const card = cardById(session.queue[0].id), t = today();
  if (!card) return;
  session.undo.push({
    card: JSON.stringify(card), day: t, count: (db.history || {})[t] || 0,
    queue: [...session.queue], again: new Set(session.again), grown: session.grown, bloomed: session.bloomed,
  });
}
function undoGrade() {
  if (busy || !session || !session.undo.length) return;
  const u = session.undo.pop(), before = JSON.parse(u.card);
  const i = db.cards.findIndex(c => c.id === before.id);
  if (i < 0) return render();
  // 評価のあとで直した文字やフォルダは、そのまま残す
  const { q, a, deckId } = db.cards[i];
  db.cards[i] = { ...before, q, a, deckId };
  if (u.count) db.history[u.day] = u.count; else if (db.history) delete db.history[u.day];
  save();
  Object.assign(session, { queue: u.queue, again: u.again, grown: u.grown, bloomed: u.bloomed, revealed: true });
  document.querySelectorAll('.confetti').forEach(el => el.remove());
  stopSpeak(); cardAnim = 'enter'; render(); window.scrollTo(0, 0);
}
function gradeCurrent(grade) {
  if (busy || !session || !session.revealed) return;
  busy = true;
  pushUndo();
  const it = session.queue[0];
  const card = cardById(it.id);
  if (card) {
    const t = today();
    const st = stateForWrite(card, it.dir);
    const stageBefore = stageOf(card), bestBefore = bestStep(card);
    if (!isEarly(st)) {
      const days = intervalFor(st, grade, t);
      st.fsrs = nextMemory(st, grade, t);
      st.due = addDays(t, days);
      st.step = stepAfter(st, grade, days);
    } else if (grade === 'hard') {
      // 予定外の復習は「忘れた」だけ反映して明日に回す。ほかは予定のまま
      st.fsrs = nextMemory(st, grade, t);
      st.due = addDays(t, 1);
      st.step = 0;
    }
    if (!st.reviews) st.first = t;   // 1日の新規枚数を数えるため、始めた日を残す
    if (grade === 'hard') markMiss(st);
    else if (grade !== 'semi') markOk(st);
    st.lastReviewed = t;
    st.reviews = (st.reviews || 0) + 1;
    card.updated = t;
    if (it.dir === 'f') {
      card.best = Math.max(bestBefore, card.step);   // 1日に戻っても、育った段階は残す
      const stage = stageOf(card);
      if (stage > stageBefore) {
        if (stage === FLOWER) { card.bloom = t; session.bloomed++; } else session.grown++;
      }
    }
    recordReview();
    save();
  }
  advance(grade === 'hard' ? 'down' : grade === 'semi' ? 'left' : 'right', grade === 'hard');
}
function answerAgain(ok) {
  if (busy || !session || !session.revealed) return;
  busy = true;
  pushUndo();
  const it = session.queue[0];
  const card = cardById(it.id);
  if (!ok && card) { markMiss(stateForWrite(card, it.dir)); save(); }
  advance(ok ? 'right' : 'down', !ok);
}

// 紙吹雪
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div');
  box.className = 'confetti';
  const colors = ['#ff6b4a', '#ffb020', '#7c5cff', '#22c55e', '#3b82f6', '#ff5c9a'];
  for (let i = 0; i < 70; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + 'vw';
    p.style.background = colors[i % colors.length];
    p.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
    p.style.setProperty('--rot', (Math.random() * 900 - 450) + 'deg');
    p.style.animationDuration = (1.6 + Math.random() * 1.4) + 's';
    p.style.animationDelay = (Math.random() * .4) + 's';
    if (i % 3 === 0) p.style.borderRadius = '50%';
    box.appendChild(p);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3600);
}

/* ===== カード一覧・編集 ===== */
function viewCards() {
  const html = `
    <div class="search">${ICON.search}<input type="search" id="search" placeholder="検索" value="${esc(listFilter.q)}" autocomplete="off"></div>
    <div class="section"><div class="group">${pickerCell('deckFilter', 'フォルダ', listFilter.deck, true)}</div></div>
    <div id="list"></div>`;
  return {
    title: 'カード', html,
    after() {
      document.getElementById('search').addEventListener('input', e => { listFilter.q = e.target.value; renderList(); });
      document.getElementById('deckFilter').addEventListener('change', e => { listFilter.deck = e.target.value; renderList(); });
      renderList();
    },
  };
}
function renderList() {
  const q = listFilter.q.trim().toLowerCase();
  const items = db.cards.filter(c =>
    (listFilter.deck === 'all' || c.deckId === listFilter.deck) &&
    (!q || c.q.toLowerCase().includes(q) || c.a.toLowerCase().includes(q))
  ).sort((a, b) => a.due.localeCompare(b.due));
  const el = document.getElementById('list');
  if (items.length === 0) {
    el.innerHTML = `<div class="empty"><b>${q ? '結果なし' : 'カードがありません'}</b>${q ? '別のキーワードで検索してください。' : ''}</div>`;
    return;
  }
  const LIMIT = 300;
  el.innerHTML = `<div class="section"><div class="section-header">${items.length}枚</div><div class="group">` +
    items.slice(0, LIMIT).map(c => `
      <button class="cell tap" data-act="edit" data-id="${esc(c.id)}">
        <span class="grow">
          <span class="ellipsis" style="display:block">${esc(c.q)}</span>
          <span class="t2 ellipsis" style="display:block">${esc(c.a)}</span>
          <span class="t3" style="display:flex;align-items:center;gap:6px"><span class="dot" style="background:${deckColor(c.deckId)};width:8px;height:8px"></span>${esc(deckName(c.deckId))}・${c.reviews ? '次回 ' + fmtDate(c.due) : '新しい単語'}</span>
        </span>${ICON.chev}
      </button>`).join('') +
    `</div>${items.length > LIMIT ? `<div class="section-footer">ほか${items.length - LIMIT}枚。検索で絞り込んでください。</div>` : ''}</div>`;
}
function viewEdit() {
  const c = db.cards.find(x => x.id === editingId);
  if (!c) { editingId = null; return currentTab === 'record' ? viewRecord() : viewCards(); }
  return {
    title: 'カードを編集', solid: true,
    left: `<button class="nav-btn" data-act="cancelEdit">${ICON.back}${session ? '復習' : currentTab === 'record' ? 'きろく' : 'カード'}</button>`,
    immersive: !!session,
    right: `<button class="nav-btn bold" data-act="saveEdit">保存</button>`,
    html: `<div style="height:20px"></div>
      <div class="section"><div class="group">${pickerCell('eDeck', 'フォルダ', c.deckId)}</div></div>
      <div class="section"><div class="section-header">問題</div><div class="group"><div class="cell input"><textarea class="field-area" id="eQ" aria-label="問題">${esc(c.q)}</textarea></div></div></div>
      <div class="section"><div class="section-header">答え</div><div class="group"><div class="cell input"><textarea class="field-area" id="eA" aria-label="答え">${esc(c.a)}</textarea></div></div></div>
      <div class="section"><div class="group">
        ${dirsOf(c).map(dir => {
          const st = stateOf(c, dir), lb = dirLabel(c, dir) ? `（${dirLabel(c, dir)}）` : '';
          return `<div class="cell"><span class="grow">次回の出題${lb}</span><span class="detail">${st.reviews ? fmtDate(st.due) : '新しい単語'}</span></div>
        <div class="cell"><span class="grow">復習した回数${lb}</span><span class="detail">${st.reviews || 0}回</span></div>`;
        }).join('')}
      </div></div>
      <div class="section"><div class="group">
        ${session ? '' : '<button class="cell tap destructive" data-act="resetCard">学習状況をリセット</button>'}
        <button class="cell tap destructive" data-act="deleteCard">カードを削除</button>
      </div></div>`,
  };
}

/* ===== 追加・一括登録 ===== */
// 1行を「問題」と「答え」に分ける。分けられなければ null
const RE_EN_JP = new RegExp(`^([^${JP}]*[^${JP}\\s])[\\s,，、=＝:：]+(\\S*[${JP}].*)$`);
const RE_JP_EN = new RegExp(`^(.*?[${JP}].*?)[\\s,，、=＝:：]+([^${JP}]*[A-Za-z][^${JP}]*)$`);
function splitLine(line) {
  const trimSep = s => s.replace(/^(?:[\s,，、=＝:：]|[-–—/／]+\s+)+|(?:[\s,，、=＝:：]|\s+[-–—/／]+)+$/g, '').replace(/^[-–—/／]+$/, '');
  const pair = (q, a) => { q = trimSep(q); a = trimSep(a); return q && a ? { q, a } : null; };
  const tab = line.indexOf('\t');
  if (tab >= 0 && line.slice(0, tab).trim()) return pair(line.slice(0, tab), line.slice(tab + 1));
  // 行頭の番号や記号（「1. 」「・」「- 」）は取り除く
  line = line.trim().replace(/^(?:\d+[.)．）]\s+|[・•]\s*|[-*]\s+)/, '');
  let m = line.match(RE_EN_JP) || line.match(RE_JP_EN);   // 英語と日本語の境目で分ける
  if (m) return pair(m[1], m[2]);
  m = line.match(/^(.+?)\s*[,，=＝]\s*(.+)$/) || line.match(/^(.+?)(?:\s{2,}|　)(.+)$/) || line.match(/^(.+?)\s+[-–—/／]\s+(.+)$/) || line.match(/^(\S+)\s+(\S+)$/);
  return m ? pair(m[1], m[2]) : null;
}
function parseBulk(text) {
  const ok = [], bad = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const r = splitLine(line);
    if (r) ok.push(r); else bad.push(line);
  }
  return { ok, bad };
}
function renderBulkPreview() {
  const { ok, bad } = parseBulk(document.getElementById('bText').value);
  const btn = document.querySelector('[data-act="addBulk"]');
  btn.textContent = ok.length ? `${ok.length}枚をまとめて登録` : 'まとめて登録';
  const SHOW = 5;
  document.getElementById('bPreview').innerHTML = !ok.length && !bad.length ? '' :
    `<div class="section-header" style="padding-top:16px">こう登録されます</div><div class="group">` +
    ok.slice(0, SHOW).map(r => `<div class="cell"><span class="grow"><span style="display:block">${esc(r.q)}</span><span class="t2" style="display:block">${esc(r.a)}</span></span></div>`).join('') +
    (ok.length > SHOW ? `<div class="cell"><span class="detail">ほか${ok.length - SHOW}枚</span></div>` : '') +
    bad.slice(0, SHOW).map(l => `<div class="cell"><span class="grow ellipsis" style="color:var(--red)">分けられません：${esc(l)}</span></div>`).join('') +
    `</div>`;
}
function viewAdd() {
  const deck = lastDeckForAdd && deckById(lastDeckForAdd) ? lastDeckForAdd : db.decks[0].id;
  const noFix = 'autocapitalize="off" autocorrect="off" spellcheck="false"';
  return {
    title: '追加',
    html: `
      <div class="section"><div class="section-header">1枚ずつ追加</div><div class="group">
        ${pickerCell('aDeck', 'フォルダ', deck)}
        <div class="cell input"><textarea class="field-area" id="aQ" placeholder="問題" ${noFix}></textarea></div>
        <div class="cell input"><textarea class="field-area" id="aA" placeholder="答え" ${noFix}></textarea></div>
      </div>
      <div class="section-footer">追加したカードは、すぐに今日の復習に入ります。</div>
      <div style="margin-top:16px"><button class="btn" data-act="addOne">追加</button></div></div>

      <div class="section"><div class="section-header">まとめて登録</div><div class="group">
        ${pickerCell('bDeck', 'フォルダ', deck)}
        <div class="cell input"><textarea class="field-area" id="bText" style="min-height:150px" placeholder="apple りんご&#10;give up 諦める&#10;take off 脱ぐ、離陸する" ${noFix}></textarea></div>
      </div>
      <div class="section-footer">1行に1枚、「英語 スペース 日本語」で書きます。メモアプリや表計算アプリからの貼り付けもできます。</div>
      <div id="bPreview"></div>
      <div style="margin-top:16px"><button class="btn soft" data-act="addBulk">まとめて登録</button></div></div>`,
    after() { document.getElementById('bText').addEventListener('input', renderBulkPreview); },
  };
}

/* ===== きろく（単語の庭・図鑑・カレンダー・バッジ） ===== */
// これまでに到達した一番長い間隔で育ち具合を決める。まちがえても下がらない
const STAGES = [{ label: '種' }, { label: '芽' }, { label: '葉' }, { label: '花' }];
const FLOWER = STAGES.length - 1;
function bestStep(card) { return Math.max(card.best || 0, card.step || 0); }
function stageOf(card) {
  if (!card.reviews) return 0;
  const days = INTERVALS[bestStep(card)];
  return days >= 30 ? 3 : days >= 7 ? 2 : 1;
}
// 育った単語を「忘れた」で1日に戻したあと、次に答えられるまで
function isThirsty(card) { return stageOf(card) >= 2 && card.step === 0; }

function hashOf(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
const PETALS = ['#ff6b4a', '#ff5c9a', '#7c5cff', '#ffb020'];
// 花の種類。根元を (0,0) として上に描く
const SPECIES = [
  { name: 'デイジー', stem: 24, head: c => ring(6, -30, 7, 3.8, 6.4, c) + `<circle cy="-30" r="4" fill="${c === '#ffb020' ? '#a3570a' : '#ffe08a'}"/>` },
  { name: 'チューリップ', stem: 24, head: c => `<path d="M-9-39l4.5 4.5 4.5-7 4.5 7 4.5-4.500q2 16-9 17-11-1-9-17z" fill="${c}"/>` },
  { name: 'ひまわり', stem: 28, head: () => ring(12, -32, 9, 2.8, 5.2, '#ffb020') + '<circle cy="-32" r="6.5" fill="#7a4a1a"/>' },
  { name: 'ラベンダー', stem: 24, head: () => [0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${i === 6 ? 0 : i % 2 ? 3 : -3}" cy="${-20 - i * 3.5}" r="3.3" fill="${i % 2 ? '#8f7bff' : '#7c5cff'}"/>`).join('') },
  { name: 'バラ', stem: 26, head: c => `<circle cy="-32" r="9.5" fill="${c}"/><path d="M-6-33a6 6 0 0 1 12 0a4.5 4.5 0 0 1-9 1a3 3 0 0 1 5.5-1" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.7" stroke-linecap="round"/>` },
  { name: 'すずらん', stem: 34, head: () => '<path d="M0-34q9-7 13 3M0-29q-8-6-12 3" fill="none" stroke="#4d9a2a" stroke-width="1.8"/>' + [[13, -28], [-12, -23], [5, -33]].map(([x, y]) => `<path d="M${x - 4.5} ${y + 5}q0-9 4.5-9t4.5 9l-2.2-1.5-2.3 2-2.3-2z" fill="#fff" stroke="#b9c7d8" stroke-width=".8"/>`).join('') },
];
function ring(n, cy, dist, rx, ry, c) {
  let g = '';
  for (let i = 0; i < n; i++) g += `<ellipse cy="${-dist}" rx="${rx}" ry="${ry}" fill="${c}" transform="translate(0 ${cy}) rotate(${i * 360 / n})"/>`;
  return g;
}
function speciesOf(hash) { return SPECIES[hash % SPECIES.length]; }
function plantG(stage, hash = 0, thirsty = false) {
  const green = thirsty ? '#a89a5b' : '#4d9a2a';
  let g;
  if (stage === 0) g = '<ellipse cy="-1" rx="10" ry="3.5" fill="#a9713c"/><ellipse cy="-4" rx="4" ry="3" fill="#6e4318"/>';
  else if (stage === 1) g = `<path d="M0 0V-11M0-9q-9 0-9-9 9 0 9 9zM0-11q0-9 9-9 0 9-9 9z" fill="${green}" stroke="${green}" stroke-width="2" stroke-linejoin="round"/>`;
  else {
    const sp = speciesOf(hash), h = stage === 3 ? sp.stem : 28;
    g = `<path d="M0 0V${-h}" stroke="${green}" stroke-width="2.6" stroke-linecap="round"/><path d="M0-4q-11 0-12-10 11 0 12 10zM0-10q0-9 11-10 0 10-11 10z" fill="${green}"/>`;
    g += stage === 2 ? `<path d="M0-18q-8-1-8-9 8 1 8 9zM0-24q-4-6 0-13 4 7 0 13z" fill="${green}"/>` : sp.head(PETALS[(hash >>> 4) % PETALS.length]);
  }
  if (thirsty) g = `<g transform="rotate(14)" opacity=".8">${g}</g><path d="M14-24q-4.5 5.5-4.5 8.500a4.5 4.5 0 0 0 9 0q0-3-4.5-8.500z" fill="#3b82f6" stroke="#fff"/>`;
  return g;
}
function plantSvg(stage, hash = 0, thirsty = false) {
  return `<svg viewBox="-20 -46 40 48" aria-hidden="true">${plantG(stage, hash, thirsty)}</svg>`;
}

// 庭に並べる単語を選ぶ。枚数が多いときは、育ち具合の割合に合わせて間引く
// 位置は [x, y, 大きさ]。手前（下）ほど大きい
const CENTER_SLOTS = [
  [40, 282, 1.35], [256, 284, 1.35], [90, 286, 1.3], [208, 286, 1.3], [62, 246, 1.1], [240, 248, 1.1], [24, 240, 1.1], [278, 252, 1.1],
  [98, 250, 1.05], [203, 250, 1.05], [56, 208, .88], [232, 214, .88], [22, 202, .85], [272, 214, .88], [92, 214, .85], [196, 212, .85],
  [208, 182, .7], [262, 184, .7], [172, 176, .66], [48, 172, .62], [24, 162, .6], [182, 152, .58],
];
// 左右に広がる庭（1画面=幅300）。小道がないので真ん中にも植える
const SIDE_SLOTS = [[150, 285, 1.35], [122, 247, 1.1], [168, 246, 1.1], [150, 212, .88], [118, 206, .85],
  ...CENTER_SLOTS.filter(([, y]) => y >= 180)].sort((a, b) => b[1] - a[1]);
// まず中央に植え、あふれた分を左右へ交互に植える
const SLOTS = [...CENTER_SLOTS, ...SIDE_SLOTS.flatMap(([x, y, z]) => [[-x, y, z], [300 + x, y, z]])];
const GARDEN_MAX = SLOTS.length;
function gardenCards() {
  const by = STAGES.map(() => []);
  const list = db.cards.map(c => ({ c, h: hashOf(c.id) })).sort((a, b) => a.h - b.h);
  for (const x of list) by[stageOf(x.c)].push(x);
  let quota = by.map(l => l.length);
  if (list.length > GARDEN_MAX) {
    quota = by.map(l => l.length ? Math.max(1, Math.floor(l.length / list.length * GARDEN_MAX)) : 0);
    let left = GARDEN_MAX - quota.reduce((a, b) => a + b, 0);
    for (let i = FLOWER; left > 0; i = (i + FLOWER) % STAGES.length) if (quota[i] < by[i].length) { quota[i]++; left--; }
    while (left < 0) { quota[quota.indexOf(Math.max(...quota))]--; left++; }
  }
  // 今日咲いた花と、水やりが必要な単語は優先して見せる
  const t = today(), pri = x => (x.c.bloom === t || isThirsty(x.c) ? 0 : 1);
  // よく育ったものから手前に植える
  return by.flatMap((l, i) => l.sort((a, b) => pri(a) - pri(b)).slice(0, quota[i])).sort((a, b) => stageOf(b.c) - stageOf(a.c));
}

// 咲いた単語の数で、庭に物が増えていく
const LEVELS = [
  { n: 0, add: '野原' }, { n: 1, add: '小道' }, { n: 5, add: '柵' }, { n: 10, add: '池' }, { n: 20, add: '木' },
  { n: 35, add: '家' }, { n: 50, add: 'カモ' }, { n: 100, add: '風車' }, { n: 200, add: '気球' }, { n: 300, add: '虹' },
];
function levelOf(flowers) { return LEVELS.filter(l => flowers >= l.n).length; }

function timeOfDay(h = new Date().getHours()) { return h >= 5 && h < 10 ? 'morning' : h >= 10 && h < 16 ? 'day' : h >= 16 && h < 19 ? 'evening' : 'night'; }
function seasonOf(m = new Date().getMonth() + 1) { return m === 12 || m <= 2 ? 'winter' : m <= 5 ? 'spring' : m <= 8 ? 'summer' : 'autumn'; }
const SKY = {
  morning: { sky: '#fde3cf', cloud: '#fff', sun: [54, 62, '#ffb77a'] },
  day: { sky: '#b9defa', cloud: '#fff', sun: [240, 40, '#ffc83d'] },
  evening: { sky: '#f8b795', cloud: '#fde0d2', sun: [236, 74, '#ff6b4a'] },
  night: { sky: '#28235f', cloud: '#4b4590', sun: [238, 40, '#fdf0c4'] },
};
const LAND = {
  spring: ['#cfe8a6', '#acd573', '#8cc152'], summer: ['#b4dc8c', '#8cc75a', '#68ad3e'],
  autumn: ['#ecd08a', '#dcb25c', '#b9984a'], winter: ['#f3f8fd', '#e1ebf5', '#cfdeec'],
};
const TREE = { spring: '#ffb3cc', summer: '#3f8f35', autumn: '#e8772e', winter: '#f3f8fd' };
function sceneSvg(plants, level, time = timeOfDay(), season = seasonOf()) {
  const sky = SKY[time], land = LAND[season], night = time === 'night', snow = season === 'winter';
  const has = n => level >= n;
  // 景色は x=-300〜600 の3画面分。中央（0〜300）に建物などを置く
  const HILL = 'M-300 92Q-210 60-120 96T0 108Q60 62 130 100T300 84Q380 41 450 84T600 88V292H-300Z';
  const trees = has(5) ? [[21, 94, 1], [-262, 100, 1.1], [-222, 108, .85], [-120, 106, 1], [-76, 112, .75], [372, 92, .85], [548, 98, 1.1], [584, 108, .8]] : [];
  const crown = ([x, y, k]) => [[x, y, 17 * k], [x - 11 * k, y + 9 * k, 10 * k], [x + 12 * k, y + 9 * k, 10 * k]];
  let s = `<rect x="-300" width="900" height="292" fill="${sky.sky}"/>`;
  if (night) for (let i = 0; i < 72; i++) s += `<circle ${i % 4 ? '' : 'class="twinkle"'} cx="${(i * 71 + 20) % 900 - 300}" cy="${(i * 37 + 8) % 88}" r="${i % 3 ? 1 : 1.7}" fill="#f1eeff"/>`;
  s += `<circle cx="${sky.sun[0]}" cy="${sky.sun[1]}" r="18" fill="${sky.sun[2]}"/>`;
  if (night) s += `<circle cx="${sky.sun[0] - 8}" cy="${sky.sun[1] - 5}" r="15" fill="${sky.sky}"/>`;
  if (has(10)) ['#ff6b4a', '#ffb020', '#7ccf6b', '#4aa3f0', '#8f7bff'].forEach((c, i) => { s += `<circle cx="150" cy="140" r="${122 - i * 5}" fill="none" stroke="${c}" stroke-width="5" opacity="${night ? .35 : .7}"/>`; });
  s += `<g class="cloud" fill="${sky.cloud}"><ellipse cx="60" cy="40" rx="24" ry="9"/><ellipse cx="72" cy="33" rx="14" ry="10"/><ellipse cx="160" cy="24" rx="18" ry="6"/><ellipse cx="152" cy="20" rx="9" ry="7"/>${[[-210, 34], [-70, 22], [365, 26], [500, 44]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="24" ry="8"/><ellipse cx="${x + 9}" cy="${y - 7}" rx="13" ry="9"/>`).join('')}</g>`;
  if (has(9)) s += '<g class="balloon"><path d="M112 58l4 12h8l4-12" fill="none" stroke="#7a4a1a"/><rect x="115" y="69" width="10" height="7" rx="1.5" fill="#a9713c"/><circle cx="120" cy="44" r="17" fill="#ff5c7a"/><ellipse cx="120" cy="44" rx="7" ry="17" fill="#ffe08a"/></g>';
  s += `<path d="${HILL}" fill="${land[0]}"/>`;
  if (has(8)) s += `<path d="M203 104l4-36h10l4 36z" fill="#fff6e6"/><path d="M205 69l7-9 7 9z" fill="#c2503a"/><g class="mill"><circle cx="212" cy="70" r="24" fill="none"/>${[0, 90, 180, 270].map(a => `<path d="M212 70v-24h7v18z" fill="#fff" stroke="#b99b72" stroke-width=".8" transform="rotate(${a} 212 70)"/>`).join('')}</g>`;
  s += `<path d="M-300 124Q-240 100-165 130T0 132Q90 104 180 128T300 120Q330 88 440 124T600 116V292H-300Z" fill="${land[1]}"/>`;
  if (has(3)) { s += '<path d="M112 116H196M112 122H196" stroke="#fff" stroke-width="2.2"/>'; for (let x = 114; x < 196; x += 13) s += `<rect x="${x}" y="110" width="4" height="18" rx="1.5" fill="#fff"/>`; }
  for (const t of trees) {
    const [x, y, k] = t;
    s += `<path d="M${x - 3 * k} ${y + 40 * k}v${-30 * k}h${6 * k}v${30 * k}z" fill="#8a5a2b"/>` + crown(t).map(([cx, cy, cr]) => `<circle cx="${cx}" cy="${cy}" r="${cr}" fill="${TREE[season]}"/>`).join('');
  }
  s += `<path d="M-300 186Q-120 216 0 190Q120 164 300 184Q450 201 600 178V292H-300Z" fill="${land[2]}"/>`;
  // 左右の茂み
  for (const [x, y] of [[-278, 172], [-168, 176], [-34, 170], [345, 176], [495, 178], [575, 170]]) s += `<path d="M${x - 17} ${y}a9 9 0 0 1 8-12a11 11 0 0 1 19-1a9 9 0 0 1 8 13z" fill="${snow ? '#fff' : land[2]}" stroke="${land[1]}" stroke-width="1.5"/>`;
  if (has(2)) s += `<path d="M78 124Q96 160 150 186T176 292H124Q128 220 108 186T64 124Z" fill="${snow ? '#fff' : '#efd9ab'}"/>`;
  if (has(6)) s += `<rect x="86" y="74" width="7" height="14" fill="#a9713c"/><rect x="50" y="90" width="42" height="36" fill="#fff1d8"/><path d="M42 92L71 67l29 25z" fill="${snow ? '#fff' : '#e2603c'}" ${snow ? 'stroke="#cfdeec"' : ''}/><path d="M65 126v-15a6 6 0 0 1 12 0v15z" fill="#8a5a2b"/>`;
  // 池から右の庭へ流れる小川
  if (has(4)) s += `<path d="M262 151Q350 136 430 153T606 148" fill="none" stroke="${snow ? '#c5e2f7' : '#6db5ea'}" stroke-width="11"/><path class="ripple" d="M330 146h15M392 148h13M505 158h16" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/><path d="M418 160Q431 134 446 162" fill="none" stroke="#a9713c" stroke-width="7"/><path d="M416 151Q431 126 448 153" fill="none" stroke="#8a5a2b" stroke-width="2.5"/>`;
  if (has(4)) s += `<ellipse cx="236" cy="150" rx="41" ry="14" fill="${snow ? '#c5e2f7' : '#6db5ea'}"/><path class="ripple" d="M212 148h16M240 155h18" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`;
  if (has(7)) s += '<g class="duck"><ellipse cx="236" cy="146" rx="9" ry="5.5" fill="#fff"/><circle cx="243" cy="139" r="4.5" fill="#fff"/><path d="M247 138l5 1.5-5 1.500z" fill="#ffb020"/><circle cx="244" cy="138" r=".9" fill="#2b2140"/></g>';
  if (night) {
    // 地面と建物をまとめて1つの形で暗くする（重なりが二重に暗くならないように）
    const disc = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0z`;
    const dark = HILL + (has(3) ? 'M114 110h4v18h-4zM127 110h4v18h-4zM140 110h4v18h-4zM153 110h4v18h-4zM166 110h4v18h-4zM179 110h4v18h-4zM192 110h4v18h-4z' : '')
      + trees.flatMap(crown).map(c => disc(...c)).join('')
      + (has(6) ? 'M42 92L71 67l29 25zM86 74h7v14h-7z' : '') + (has(8) ? 'M203 104l4-36h10l4 36z' : '');
    s += `<path d="${dark}" fill="#191650" opacity=".45"/>`;
  }
  if (has(6)) s += `<rect x="80" y="100" width="8" height="8" rx="1" fill="${night || time === 'evening' ? '#ffd45e' : '#8cc6ee'}"/><rect x="54" y="100" width="8" height="8" rx="1" fill="${night || time === 'evening' ? '#ffd45e' : '#8cc6ee'}"/>`;
  // 奥から順に描いて、手前の花が重なるようにする
  s += plants.map((p, i) => ({ ...p, at: SLOTS[i] })).sort((a, b) => a.at[1] - b.at[1]).map(({ c, h, at }) =>
    `<g class="plant" data-act="plant" data-id="${esc(c.id)}" role="button" tabindex="0" aria-label="${esc(c.q)}：${STAGES[stageOf(c)].label}" transform="translate(${at[0]} ${at[1]}) scale(${at[2]})"><rect x="-15" y="-44" width="30" height="47" fill="transparent"/><g ${stageOf(c) ? `class="sway" style="animation-delay:-${h % 35 / 10}s"` : ''}>${plantG(stageOf(c), h, isThirsty(c))}</g></g>`).join('');
  s += '<g pointer-events="none">';
  if (season === 'summer' ? night : false) for (let i = 0; i < 24; i++) s += `<circle class="firefly" style="animation-delay:-${i * .7}s" cx="${(i * 53 + 20) % 880 - 290}" cy="${150 + i * 31 % 110}" r="2.3" fill="#f5f08a"/>`;
  else if (season !== 'summer') {
    const c = { winter: '#fff', spring: '#ffb3cc', autumn: '#e8772e' }[season];
    for (let i = 0; i < (snow ? 66 : 27); i++) s += `<ellipse class="fall-bit" style="animation-delay:-${(i * 1.7 % 9).toFixed(1)}s" cx="${(i * 83 + 11) % 900 - 300}" cy="-6" rx="${snow ? 1.6 + i % 2 * .7 : 3.2}" ry="${snow ? 1.6 + i % 2 * .7 : 2}" fill="${c}"/>`;
  }
  if (!night && !snow) s += '<g class="butterfly"><ellipse cx="66" cy="167" rx="5" ry="6" fill="#ff5c9a"/><ellipse cx="74" cy="167" rx="5" ry="6" fill="#ff5c9a"/><path d="M70 163v11" stroke="#4b1528" stroke-width="1.6" stroke-linecap="round"/></g>';
  return `<div class="scene-scroll"><svg class="scene" viewBox="-300 0 900 292" role="group" aria-label="単語の庭">${s}</g></svg></div>`;
}

function recordStats() {
  const h = db.history || {};
  const days = Object.keys(h).filter(d => h[d]).sort();
  let longest = 0, run = 0, prev = null, total = 0;
  for (const d of days) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    longest = Math.max(longest, run); prev = d; total += h[d];
  }
  return { days, longest, total, flowers: db.cards.filter(c => stageOf(c) === FLOWER).length };
}

const BADGES = [
  ...[3, 7, 30, 100, 365].map(n => ({ type: 'streak', n, label: `${n}日連続` })),
  ...[1, 10, 50, 100, 300].map(n => ({ type: 'flower', n, label: n === 1 ? 'はじめての花' : `花${n}` })),
  ...[100, 1000].map(n => ({ type: 'total', n, label: `復習${n}回` })),
];
function goalHtml(label, now, next, unit) {
  return `<div class="cell goal"><span class="goal-row"><span>${label}</span><b>あと${next - now}${unit}</b></span>
    <span class="goal-bar"><span style="width:${Math.min(100, Math.round(now / next * 100))}%"></span></span></div>`;
}

let recordMonth = null;   // 'YYYY-MM'。null は今月
let zukanOpen = false;
let rankingOpen = false;
// 復習した日に押す花のスタンプ。枚数が多いほど大きい
function stampSvg(lv, seed) {
  const r = [0, 8.5, 11.5, 14.5][lv];
  let g = '';
  for (let i = 0; i < 6; i++) g += `<circle cx="${(r * .68 * Math.sin(i * 1.0472)).toFixed(1)}" cy="${(-r * .68 * Math.cos(i * 1.0472)).toFixed(1)}" r="${(r * .52).toFixed(1)}"/>`;
  return `<svg viewBox="-18 -18 36 36" aria-hidden="true"><g fill="${PETALS[seed % PETALS.length]}" transform="rotate(${seed * 23 % 40 - 20})">${g}<circle r="${(r * .7).toFixed(1)}" class="stamp-core"/></g></svg>`;
}
function calendarHtml(stats) {
  const t = today(), h = db.history || {};
  const cur = t.slice(0, 7), first = (stats.days[0] || t).slice(0, 7);
  const month = recordMonth || cur;
  const [y, m] = month.split('-').map(Number);
  const lead = new Date(y, m - 1, 1).getDay(), last = new Date(y, m, 0).getDate();
  let cells = '日月火水木金土'.split('').map(d => `<span class="cal-w">${d}</span>`).join('') + '<span></span>'.repeat(lead);
  let stamped = 0;
  for (let d = 1; d <= last; d++) {
    const key = `${month}-${String(d).padStart(2, '0')}`;
    const n = h[key] || 0;
    if (n) stamped++;
    const lv = n >= 20 ? 3 : n >= 10 ? 2 : n ? 1 : 0;
    cells += `<span class="cal-d ${lv ? 'on' : ''} ${key === t ? 'today' : ''} ${key > t ? 'future' : ''}" aria-label="${m}月${d}日 ${n}枚">${lv ? stampSvg(lv, d) : ''}<b>${d}</b></span>`;
  }
  const nav = (dir, on, label) => `<button class="cal-nav ${dir > 0 ? 'next' : ''}" data-act="recordMonth" data-dir="${dir}" aria-label="${label}" ${on ? '' : 'disabled'}>${ICON.back}</button>`;
  return `<div class="cal-head">${nav(-1, month > first, '前の月')}<b>${y}年${m}月<small>${stamped}日復習</small></b>${nav(1, month < cur, '次の月')}</div>
    <div class="cal">${cells}</div>
    <div class="cal-key">${stampSvg(1, 1)}1枚〜${stampSvg(2, 1)}10枚〜${stampSvg(3, 1)}20枚〜</div>`;
}
function weekHtml() {
  const t = today(), h = db.history || {};
  const vals = [6, 5, 4, 3, 2, 1, 0].map(i => { const d = addDays(t, -i); return { d, n: h[d] || 0 }; });
  const sum = vals.reduce((a, v) => a + v.n, 0);
  let before = 0;
  for (let i = 7; i < 14; i++) before += h[addDays(t, -i)] || 0;
  const max = Math.max(1, ...vals.map(v => v.n));
  const note = before && sum > before ? `前の7日間より${sum - before}枚多い` : `合計${sum}枚`;
  return `<div class="section"><div class="group week"><div class="week-head"><b>この7日間</b><span>${note}</span></div>
    <div class="week-bars">${vals.map(v => {
      const [yy, mm, dd] = v.d.split('-').map(Number);
      return `<span class="${v.d === t ? 'now' : ''}"><small>${v.n || ''}</small><i style="height:${v.n ? Math.max(6, Math.round(v.n / max * 72)) : 3}px"></i>${v.d === t ? '今日' : '日月火水木金土'[new Date(yy, mm - 1, dd).getDay()]}</span>`;
    }).join('')}</div></div></div>`;
}
function wordCells(cards) {
  return cards.map(c => `<button class="cell tap" data-act="plant" data-id="${esc(c.id)}"><span class="mini-plant">${plantSvg(stageOf(c), hashOf(c.id), isThirsty(c))}</span>
    <span class="grow"><span class="ellipsis" style="display:block;font-weight:700">${esc(c.q)}</span><span class="t2 ellipsis" style="display:block">${esc(c.a)}</span></span></button>`).join('');
}

function viewZukan() {
  const list = db.cards.filter(c => stageOf(c) === FLOWER).map(c => ({ c, h: hashOf(c.id) }))
    .sort((a, b) => (b.c.bloom || '').localeCompare(a.c.bloom || '') || a.c.q.localeCompare(b.c.q));
  const count = SPECIES.map((_, i) => list.filter(x => x.h % SPECIES.length === i).length);
  const LIMIT = 300;
  return {
    title: '花の図鑑', solid: true,
    left: `<button class="nav-btn" data-act="closeZukan">${ICON.back}きろく</button>`,
    html: `<div style="height:16px"></div>
      <div class="section"><div class="section-header">見つけた花（${count.filter(Boolean).length} / ${SPECIES.length}種類）</div>
      <div class="group species">${SPECIES.map((s, i) => `<div class="${count[i] ? '' : 'none'}">${plantSvg(FLOWER, i)}${count[i] ? s.name : '？'}<small>${count[i]}</small></div>`).join('')}</div></div>
      <div class="section"><div class="section-header">咲いた単語（${list.length}）</div>
      ${list.length ? `<div class="group zukan">${list.slice(0, LIMIT).map(({ c, h }) => `<button data-act="plant" data-id="${esc(c.id)}">${plantSvg(FLOWER, h, isThirsty(c))}<span>${esc(c.q)}</span></button>`).join('')}</div>
        <div class="section-footer">${list.length > LIMIT ? `新しく咲いた${LIMIT}枚を並べています。` : ''}押すと意味が見られます。</div>`
      : `<div class="empty"><b>まだ花は咲いていません</b>復習の間隔が30日になると咲きます。</div>`}</div>`,
  };
}

function rankingRowHtml({ c, miss, weak }, rank) {
  const ok = !weak && miss >= WEAK_AT;
  const tag = weak ? '<span class="rank-tag weak">苦手</span>' : ok ? '<span class="rank-tag ok">克服</span>' : '';
  return `<button class="cell tap" data-act="edit" data-id="${esc(c.id)}">
      <span class="rank-num ${rank <= 3 ? 'r' + rank : ''}">${rank}</span>
      <span class="grow">
        <span class="rank-q"><span class="ellipsis" style="font-weight:700">${esc(c.q)}</span>${tag}</span>
        <span class="t2 ellipsis" style="display:block">${esc(c.a)}</span>
        <span class="t3" style="display:flex;align-items:center;gap:6px"><span class="dot" style="background:${deckColor(c.deckId)};width:8px;height:8px"></span>${esc(deckName(c.deckId))}・${STAGES[stageOf(c)].label}</span>
      </span>
      <span class="rank-miss ${ok ? 'ok' : ''}"><b>${miss}</b>回</span>${ICON.chev}
    </button>`;
}

function viewRanking() {
  const ranked = rankingCards();
  const LIMIT = 30;
  const topN = Math.min(ranked.length, 10);
  return {
    title: '忘れやすい単語ランキング', solid: true,
    left: `<button class="nav-btn" data-act="closeRanking">${ICON.back}きろく</button>`,
    html: `<div style="height:16px"></div>` +
      (ranked.length
        ? `<div class="section"><div class="group">
            <button class="cell tap action" data-act="start" data-deck="all" data-mode="ranking"><span class="grow">上位${topN}枚をまとめて復習</span>${ICON.chev}</button>
          </div></div>
          <div class="section"><div class="section-header">上位${Math.min(ranked.length, LIMIT)}枚（全${ranked.length}枚）</div>
          <div class="group">${ranked.slice(0, LIMIT).map((item, i) => rankingRowHtml(item, i + 1)).join('')}</div>
          <div class="section-footer">「忘れた」「まだ」を押した通算回数が多い順です。克服した単語も記録に残ります。</div></div>`
        : `<div class="empty"><b>まだまちがえた単語はありません</b>「忘れた」「まだ」を押した単語が回数順に並びます。</div>`),
  };
}

function viewRecord() {
  if (zukanOpen) return viewZukan();
  if (rankingOpen) return viewRanking();
  const stats = recordStats(), t = today();
  const counts = STAGES.map((_, i) => db.cards.filter(c => stageOf(c) === i).length);
  const thirsty = db.cards.filter(isThirsty).length;
  const bloomed = db.cards.filter(c => c.bloom === t);
  // 次に「覚えてた」で答えたら咲く単語
  const soon = db.cards.filter(c => stageOf(c) === 2 && intervalFor(c, 'good', c.due > t ? c.due : t) >= 30).sort((a, b) => a.due.localeCompare(b.due));
  const { n: streak } = streakDays();
  const total = db.cards.length;
  const plants = gardenCards();
  const level = levelOf(stats.flowers), next = LEVELS[level];
  let html = `<div class="section"><div class="group garden-card">
      ${sceneSvg(plants, level)}
      <div class="garden-info"><div><span class="cap">咲いた単語</span><span class="num">${counts[FLOWER]}<small>/ ${total}</small></span></div>
        <div class="lv"><b>庭レベル${level}</b>${next ? `あと${next.n - stats.flowers}輪で「${next.add}」` : '庭が完成しました'}</div></div>
      <div class="stages">${STAGES.map((s, i) => `<span>${plantSvg(i)}<b>${counts[i]}</b><small>${s.label}</small></span>`).join('')}</div>
      <button class="cell tap action" data-act="openZukan"><span class="grow">花の図鑑を見る</span>${ICON.chev}</button>
    </div>
    <div class="section-footer">${total ? `${total > plants.length ? `${total}枚のうち${plants.length}枚を植えています。` : ''}左右に動かすと庭を見渡せます。草花を押すと単語が見られます。葉は7日以上、花は30日以上あけて復習する単語です。` : 'カードを登録すると、ここに種が植わります。'}${thirsty ? `<br>水やりが必要：${thirsty}枚（次に予定の復習で「覚えてた」か「余裕」なら元気に戻ります）` : ''}</div></div>`;
  if (bloomed.length) html += `<div class="section"><div class="section-header">今日咲いた花（${bloomed.length}）</div><div class="group">${wordCells(bloomed.slice(0, 5))}</div></div>`;
  else if (soon.length) html += `<div class="section"><div class="section-header">もうすぐ咲く単語（${soon.length}）</div><div class="group">${wordCells(soon.slice(0, 3))}</div><div class="section-footer">次の予定の復習で「覚えてた」か「余裕」なら咲きます。</div></div>`;

  const ranked = rankingCards();
  if (ranked.length) {
    const topN = Math.min(ranked.length, 10);
    html += `<div class="section"><div class="section-header">忘れやすい単語ランキング</div><div class="group">` +
      ranked.slice(0, 5).map((item, i) => rankingRowHtml(item, i + 1)).join('') +
      (ranked.length > 5 ? `<button class="cell tap action" data-act="openRanking"><span class="grow">ランキングをすべて見る（全${ranked.length}枚）</span>${ICON.chev}</button>` : '') +
      `<button class="cell tap action" data-act="start" data-deck="all" data-mode="ranking"><span class="grow">上位${topN}枚をまとめて復習</span>${ICON.chev}</button>` +
      `</div><div class="section-footer">「忘れた」「まだ」を押した通算回数が多い順です。克服した単語も記録に残ります。</div></div>`;
  } else if (total > 0) {
    html += `<div class="section"><div class="section-header">忘れやすい単語ランキング</div><div class="group">` +
      `<div class="cell"><span class="grow"><span style="display:block;font-weight:700">まだまちがえた単語はありません</span><span class="t3">「忘れた」「まだ」を押した単語が回数順に並びます</span></span></div>` +
      `</div></div>`;
  }

  html += `<div class="section"><div class="section-header">カレンダー</div>
    <div class="record-nums"><div><b>${streak}<small>日</small></b>連続</div><div><b>${stats.longest}<small>日</small></b>最長記録</div><div><b>${stats.days.length}<small>日</small></b>合計</div></div>
    <div class="group cal-card">${calendarHtml(stats)}</div></div>${weekHtml()}`;

  const value = { streak: stats.longest, flower: stats.flowers, total: stats.total };
  const nextStreak = BADGES.find(b => b.type === 'streak' && b.n > stats.longest);
  const nextFlower = BADGES.find(b => b.type === 'flower' && b.n > stats.flowers);
  const icon = { streak: ICON.flame, flower: plantSvg(FLOWER, 1), total: ICON.cards() };
  html += `<div class="section"><div class="section-header">次の目標</div><div class="group">
      ${nextStreak ? goalHtml(`${nextStreak.n}日連続`, streak, nextStreak.n, '日') : ''}
      ${nextFlower ? goalHtml(nextFlower.n === 1 ? 'はじめての花' : `花を${nextFlower.n}咲かせる`, stats.flowers, nextFlower.n, '輪') : ''}
      ${!nextStreak && !nextFlower ? '<div class="cell">すべて達成しました</div>' : ''}
    </div></div>
    <div class="section"><div class="section-header">バッジ（${BADGES.filter(b => value[b.type] >= b.n).length} / ${BADGES.length}）</div>
    <div class="group badges">${BADGES.map(b => {
      const got = value[b.type] >= b.n;
      return `<div class="bdg ${got ? 'got ' + b.type : ''}"><span>${got ? icon[b.type] : ICON.lock}</span>${b.label}</div>`;
    }).join('')}</div></div>`;
  return {
    title: 'きろく', titleExtra: streakChip(), html,
    after() {   // 最初は庭の中央（小道のあたり）を見せる
      const el = document.querySelector('.scene-scroll');
      if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    },
  };
}

/* ===== 設定（フォルダ・バックアップ） ===== */
const NEW_OPTIONS = [5, 10, 20, 30, 50, 9999];
function newLabel(n) { return n >= 9999 ? '制限なし' : n + '枚'; }
function toggleCell(key, label) {
  return `<button class="cell" data-act="toggle" data-key="${key}" role="switch" aria-checked="${setting(key)}"><span class="grow">${label}</span><span class="switch"></span></button>`;
}
function viewSettings() {
  const counts = {};
  for (const c of db.cards) counts[c.deckId] = (counts[c.deckId] || 0) + 1;
  return {
    title: '設定',
    html: `
      <div class="section"><div class="section-header">学習</div><div class="group">
        <label class="cell"><span class="grow">1日の新しい単語</span>
          <span class="detail" data-picked="sNew">${newLabel(setting('newPerDay'))}</span>${ICON.chev}
          <select class="overlay-select" id="sNew">${NEW_OPTIONS.map(n => `<option value="${n}"${n === setting('newPerDay') ? ' selected' : ''}>${newLabel(n)}</option>`).join('')}</select>
        </label>
        ${toggleCell('reverse', '日本語→英語でも出題')}
        ${toggleCell('speak', '答えを見たら発音を流す')}
      </div>
      <div class="section-footer">今日追加した単語は、1日の枚数に関係なく全部出ます。枚数の制限は、順番待ちの単語にかかります。<br>「日本語→英語でも出題」をオンにすると、一度覚えた単語から逆向きでも出ます。</div></div>

      <div class="section"><div class="section-header">フォルダ</div><div class="group">
        ${db.decks.map(d => `
          <button class="cell tap" data-act="deckMenu" data-id="${esc(d.id)}">
            <span class="icon-tile" style="background:${deckColor(d.id)}">${ICON.folder}</span>
            <span class="grow ellipsis">${esc(d.name)}</span><span class="detail">${counts[d.id] || 0}枚</span>${ICON.chev}
          </button>`).join('')}
        <button class="cell tap action" data-act="addDeck">
          <span class="icon-tile" style="background:var(--green)">${ICON.plus}</span><span class="grow">フォルダを追加</span>
        </button>
      </div></div>

      <div class="section"><div class="section-header">バックアップ</div><div class="group">
        <button class="cell tap action" data-act="exportData"><span class="icon-tile" style="background:var(--blue)">${ICON.up}</span><span class="grow">バックアップを書き出す</span></button>
        <button class="cell tap action" data-act="importData"><span class="icon-tile" style="background:var(--orange)">${ICON.down}</span><span class="grow">バックアップから復元</span></button>
      </div>
      <div class="section-footer">データはこのiPhoneの中だけに保存されています。定期的に書き出して「ファイル」アプリに保存してください。<br>最終バックアップ：${db.lastBackup ? fmtDate(db.lastBackup) : 'なし'}</div>
      <input type="file" id="importFile" accept="application/json,.json" hidden></div>

      <div class="section"><div class="section-header">情報</div><div class="group">
        <div class="cell"><span class="grow">カードの枚数</span><span class="detail">${db.cards.length}枚</span></div>
        <div class="cell"><span class="grow">バージョン</span><span class="detail">${APP_VERSION}</span></div>
      </div></div>`,
    after() {
      document.getElementById('importFile').addEventListener('change', onImportFile);
      document.getElementById('sNew').addEventListener('change', e => setSetting('newPerDay', Number(e.target.value)));
    },
  };
}

async function exportData() {
  const t = today();
  const json = JSON.stringify({ ...db, lastBackup: t }, null, 1);
  const name = `kioku-backup-${t}.json`;
  const file = new File([json], name, { type: 'application/json' });
  // iPhone では共有シートから「"ファイル"に保存」を選べる
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name });
      db.lastBackup = t; save(); render();
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  db.lastBackup = t; save(); render();
}
function onImportFile(e) {
  const f = e.target.files[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = sanitizeDb(JSON.parse(reader.result), true);
      if (!data) throw new Error('形式が違います');
      if (!confirm(`バックアップ（フォルダ${data.decks.length}、カード${data.cards.length}枚）で、今のデータをすべて置き換えます。`)) return;
      db = data;
      save(); render(); hud('復元しました');
    } catch (err) {
      alert('読み込めませんでした：' + err.message);
    }
  };
  reader.readAsText(f);
  e.target.value = '';
}

/* ===== タップ処理 ===== */
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]');
  if (!el || !el.dataset.act || el.closest('.sheet')) return;
  const act = el.dataset.act;
  switch (act) {
    case 'start': return startSession(el.dataset.deck, el.dataset.mode);
    case 'deckReview': {
      const d = deckById(el.dataset.deck);
      if (!d) return;
      const n = dueItems(d.id).length;
      const weak = weakItems(d.id).length;
      const all = db.cards.filter(c => c.deckId === d.id).length;
      if (!all) return hud('カードがありません', false);
      const acts = [];
      if (n) acts.push({ label: `今日の分を復習（${n}枚）`, value: 'due' });
      acts.push({ label: `全部を復習（${all}枚）`, value: 'free' });
      if (weak) acts.push({ label: `苦手だけ復習（${weak}枚）`, value: 'weak' });
      const v = await actionSheet(d.name, acts);
      if (v) startSession(d.id, v);
      return;
    }
    case 'reveal': return reveal();
    case 'speak': return speak(el.dataset.text);
    case 'grade': return gradeCurrent(el.dataset.grade);
    case 'again': return answerAgain(el.dataset.ok === '1');
    case 'quit':
    case 'home': cancelThrow(); session = null; stopSpeak(); render(); return window.scrollTo(0, 0);

    case 'openRecord': cancelThrow(); session = null; currentTab = 'record'; zukanOpen = false; rankingOpen = false; stopSpeak(); render(); return window.scrollTo(0, 0);
    case 'openZukan': zukanOpen = true; rankingOpen = false; render(); return window.scrollTo(0, 0);
    case 'closeZukan': zukanOpen = false; render(); return window.scrollTo(0, 0);
    case 'openRanking': rankingOpen = true; zukanOpen = false; render(); return window.scrollTo(0, 0);
    case 'closeRanking': rankingOpen = false; render(); return window.scrollTo(0, 0);
    case 'plant': {
      const c = cardById(el.dataset.id);
      if (!c) return;
      return hud(`${c.q}　${c.a}`, false);
    }
    case 'recordMonth': {
      const card = document.querySelector('.cal-card');
      if (!card) return;
      const [y, m] = (recordMonth || today().slice(0, 7)).split('-').map(Number);
      recordMonth = ymd(new Date(y, m - 1 + Number(el.dataset.dir), 1)).slice(0, 7);
      card.innerHTML = calendarHtml(recordStats());
      return;
    }

    case 'undo': return undoGrade();
    case 'editInSession': if (busy) return; stopSpeak(); editingId = el.dataset.id; render(); return window.scrollTo(0, 0);
    case 'edit': editingId = el.dataset.id; render(); return window.scrollTo(0, 0);
    case 'cancelEdit': editingId = null; return render();
    case 'saveEdit': {
      const c = db.cards.find(x => x.id === editingId);
      if (!c) { editingId = null; return render(); }
      const q = document.getElementById('eQ').value.trim();
      const a = document.getElementById('eA').value.trim();
      if (!q || !a) return alert('問題と答えを入力してください。');
      c.q = q; c.a = a; c.deckId = document.getElementById('eDeck').value; c.updated = today();
      save(); editingId = null; render(); return hud('保存しました');
    }
    case 'resetCard': {
      if (!confirm('このカードを新規の状態に戻します。今日の復習に入ります。')) return;
      const c = db.cards.find(x => x.id === editingId);
      if (!c) { editingId = null; return render(); }
      c.step = 0; c.due = today(); c.reviews = 0; c.lastReviewed = null;
      for (const k of ['fsrs', 'rev', 'first', 'miss', 'totalMiss', 'ok', 'okDay', 'best', 'bloom']) delete c[k];
      save(); render(); return hud('リセットしました');
    }
    case 'deleteCard': {
      const deletedId = editingId;
      const v = await actionSheet('このカードを削除しますか？元に戻せません。', [{ label: 'カードを削除', destructive: true, value: 'del' }]);
      if (v !== 'del') return;
      db.cards = db.cards.filter(x => x.id !== deletedId);
      if (session) {
        const frontDeleted = session.queue.length > 0 && session.queue[0].id === deletedId;
        const beforeLen = session.queue.length;
        session.queue = session.queue.filter(it => it.id !== deletedId);
        session.total = Math.max(0, session.total - (beforeLen - session.queue.length));
        if (frontDeleted) { session.revealed = false; cardAnim = 'enter'; }
        for (const k of [...session.again]) if (k.startsWith(deletedId + '|')) session.again.delete(k);
        session.undo = session.undo
          .filter(u => JSON.parse(u.card).id !== deletedId)
          .map(u => ({
            ...u,
            queue: u.queue.filter(it => it.id !== deletedId),
            again: new Set([...u.again].filter(k => !k.startsWith(deletedId + '|'))),
          }));
        if (session.queue.length === 0 && session.total === 0) session = null;
      }
      save(); editingId = null; render(); return hud('削除しました');
    }

    case 'addOne': {
      const deckId = document.getElementById('aDeck').value;
      const qEl = document.getElementById('aQ'), aEl = document.getElementById('aA');
      const q = qEl.value.trim(), a = aEl.value.trim();
      if (!q || !a) return alert('問題と答えを入力してください。');
      db.cards.push(newCard(deckId, q, a));
      lastDeckForAdd = deckId;
      save();
      qEl.value = ''; aEl.value = ''; qEl.focus();
      return hud('追加しました');
    }
    case 'addBulk': {
      const deckId = document.getElementById('bDeck').value;
      const tEl = document.getElementById('bText');
      const { ok, bad } = parseBulk(tEl.value);
      if (ok.length === 0) return alert('登録できる行がありません。「apple りんご」のように、問題と答えの間にスペースを入れてください。');
      for (const r of ok) db.cards.push(newCard(deckId, r.q, r.a));
      lastDeckForAdd = deckId;
      save();
      tEl.value = bad.join('\n');   // 分けられなかった行は、直せるように残す
      renderBulkPreview();
      if (bad.length) alert(`${ok.length}枚を登録しました。\n分けられなかった${bad.length}行は入力欄に残してあります。`);
      else hud(`${ok.length}枚を登録しました`);
      return;
    }
    case 'toggle': {
      const key = el.dataset.key;
      setSetting(key, !setting(key));
      el.setAttribute('aria-checked', setting(key));
      return;
    }

    case 'addDeck': {
      const name = prompt('新しいフォルダ', '');
      if (!name || !name.trim()) return;
      db.decks.push({ id: uid(), name: name.trim(), color: FOLDER_COLORS[db.decks.length % FOLDER_COLORS.length] });
      save(); return render();
    }
    case 'deckMenu': {
      const d = deckById(el.dataset.id);
      if (!d) return;
      const v = await actionSheet(d.name, [
        { label: '名前を変更', value: 'rename' },
        { label: 'フォルダを削除', destructive: true, value: 'delete' },
      ]);
      if (v === 'rename') {
        const name = prompt('フォルダ名', d.name);
        if (name && name.trim()) { d.name = name.trim(); save(); render(); }
      } else if (v === 'delete') {
        if (db.decks.length <= 1) return alert('最後のフォルダは削除できません。');
        const n = db.cards.filter(c => c.deckId === d.id).length;
        if (!confirm(n ? `「${d.name}」と、中のカード${n}枚を削除します。元に戻せません。` : `「${d.name}」を削除します。`)) return;
        db.cards = db.cards.filter(c => c.deckId !== d.id);
        db.decks = db.decks.filter(x => x.id !== d.id);
        if (listFilter.deck === d.id) listFilter.deck = 'all';
        save(); render();
      }
      return;
    }
    case 'exportData': return exportData();
    case 'importData': return document.getElementById('importFile').click();
  }
});

/* ===== キーボード操作（PC / iPad 外付けキーボード向け） ===== */
document.addEventListener('keydown', e => {
  const active = document.activeElement;
  const tag = active ? active.tagName : '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.querySelector('.sheet')) return;

  // 庭の草花をキーボードで開く
  const plantEl = e.target && e.target.closest ? e.target.closest('[data-act="plant"]') : null;
  if (plantEl && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    const c = cardById(plantEl.dataset.id);
    if (c) hud(`${c.q}　${c.a}`, false);
    return;
  }

  if (currentTab !== 'review' || !session || editingId) return;
  if ((e.key === 'z' || e.key === 'Z') && !e.altKey) {
    e.preventDefault();
    return undoGrade();
  }
  if (!session.queue.length || e.ctrlKey || e.metaKey || e.altKey) return;
  const isAgain = session.again.has(itemKey(session.queue[0]));
  if (!session.revealed) {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); reveal(); }
  } else if (isAgain) {
    if (e.key === '1') { e.preventDefault(); answerAgain(false); }
    else if (e.key === '2' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); answerAgain(true); }
  } else {
    const keyGrade = { '1': 'hard', '2': 'semi', '3': 'good', '4': 'easy' }[e.key];
    if (keyGrade) { e.preventDefault(); gradeCurrent(keyGrade); }
  }
});

// 日付が変わったまま開きっぱなしの場合に備え、画面に戻ったら再描画
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && !session && !editingId && currentTab !== 'add') render();
});

/* ===== オフライン対応 ===== */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(err => console.warn('SW登録失敗', err));
}

render();
