'use strict';

/* ===== 設定 ===== */
// 復習間隔（日）。忘却曲線に沿って段階的に伸ばす。
const INTERVALS = [1, 3, 7, 14, 30, 60, 120, 240, 365];
const STORAGE_KEY = 'kioku.v1';
const APP_VERSION = '1.5.2';
// フォルダの色（追加順に割り当てる）
const FOLDER_COLORS = ['#7c5cff', '#ff6b4a', '#14b8c4', '#ffb020', '#22c55e', '#ff5c9a', '#3b82f6'];
const CHEERS = ['いい調子です', 'この積み重ねが記憶になります', '今日もよくがんばりました', '明日の自分が楽になります', '記憶がしっかり育っています'];

// 評価: 難しい=1日に戻す / 少し難しい=据え置き / 普通=1段階 / 簡単=2段階
const GRADES = [
  { key: 'hard', label: '難しい', cls: 'g-hard' },
  { key: 'semi', label: '少し難しい', cls: 'g-semi' },
  { key: 'good', label: '普通', cls: 'g-good' },
  { key: 'easy', label: '簡単', cls: 'g-easy' },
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
function fmtDate(dateStr) {
  const [, m, d] = dateStr.split('-').map(Number);
  return m + '月' + d + '日';
}
function fmtInterval(days) {
  if (days < 30) return days + '日';
  if (days < 365) return Math.round(days / 30) + 'か月';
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
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyDb();
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.decks) || !Array.isArray(data.cards)) return emptyDb();
    if (data.decks.length === 0) data.decks.push({ id: uid(), name: '一般' });
    return data;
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
  return (d && d.color) || FOLDER_COLORS[Math.max(i, 0) % FOLDER_COLORS.length];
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
function isEnglish(s) { return /[A-Za-z]/.test(s) && !RE_JP.test(s); }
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
  const tm = addDays(today(), 1);
  let n = 0, fresh = waiting;
  for (const c of db.cards) {
    if (!c.reviews) continue;   // 未復習の単語は順番待ち（waiting）に数えてある
    const dir = c.due === tm ? 'f' : reverseUnlocked(c) && stateOf(c, 'r').due === tm ? 'r' : null;
    if (!dir) continue;
    if (stateOf(c, dir).reviews) n++; else fresh++;
  }
  return n + Math.min(fresh, setting('newPerDay'));
}

/* ===== 苦手な単語 =====
   「難しい」「まだ」が合わせて2回以上で苦手に入り、
   別の日に2回「普通」か「簡単」で答えられたら外れる。 */
const WEAK_AT = 2;
function markMiss(st) { st.miss = (st.miss || 0) + 1; st.ok = 0; st.okDay = null; }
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

/* ===== 発音 ===== */
const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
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
  const v = speechSynthesis.getVoices().find(x => x.lang.replace('_', '-') === 'en-US' && x.localService);
  if (v) u.voice = v;
  u.rate = 0.9;
  speechSynthesis.speak(u);
}
function stopSpeak() { if (canSpeak) speechSynthesis.cancel(); }

function newCard(deckId, q, a) {
  const t = today();
  return {
    id: uid(), deckId, q, a,
    step: 0,                // INTERVALS の何段階目にいるか
    due: t,                 // 新規カードは登録した日から出題
    created: t, updated: t, lastReviewed: null, reviews: 0,
  };
}
/* 評価後の段階と間隔（純粋関数） */
function nextStep(step, grade) {
  const last = INTERVALS.length - 1;
  switch (grade) {
    case 'hard': return 0;
    case 'semi': return Math.min(step, last);
    case 'good': return Math.min(step + 1, last);
    case 'easy': return Math.min(step + 2, last);
  }
  return step;
}
function intervalFor(step, grade) {
  return grade === 'hard' ? 1 : INTERVALS[nextStep(step, grade)];
}

/* ===== 共通UI ===== */
const main = document.getElementById('main');
const navbar = document.getElementById('navbar');
function esc(s) {
  return String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
function deckOptions(selected, includeAll) {
  let html = includeAll ? `<option value="all"${selected === 'all' ? ' selected' : ''}>すべて</option>` : '';
  for (const d of db.decks) html += `<option value="${d.id}"${d.id === selected ? ' selected' : ''}>${esc(d.name)}</option>`;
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
    const bd = document.createElement('div'); bd.className = 'sheet-backdrop';
    const sh = document.createElement('div'); sh.className = 'sheet';
    sh.innerHTML = `<div class="grp">${title ? `<div class="title">${esc(title)}</div>` : ''}${actions.map((a, i) =>
      `<button data-i="${i}" class="${a.destructive ? 'red' : ''}">${esc(a.label)}</button>`).join('')}</div>
      <button class="cancel" data-i="-1">キャンセル</button>`;
    document.body.append(bd, sh);
    requestAnimationFrame(() => { bd.classList.add('show'); sh.classList.add('show'); });
    const close = i => {
      bd.classList.remove('show'); sh.classList.remove('show');
      setTimeout(() => { bd.remove(); sh.remove(); }, 300);
      resolve(i >= 0 ? actions[i].value : null);
    };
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
  if (b.dataset.tab === currentTab && !session && !editingId) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  currentTab = b.dataset.tab;
  session = null; editingId = null; recordMonth = null; stopSpeak();
  render(); window.scrollTo(0, 0);
});

function render() {
  renderTabbar();
  let v;
  if (currentTab === 'review') v = session ? viewSession() : viewReviewHome();
  else if (currentTab === 'cards') v = editingId ? viewEdit() : viewCards();
  else if (currentTab === 'add') v = viewAdd();
  else if (currentTab === 'record') v = viewRecord();
  else v = viewSettings();
  document.getElementById('navTitle').textContent = v.title;
  document.getElementById('navLeft').innerHTML = v.left || '';
  document.getElementById('navRight').innerHTML = v.right || '';
  navbar.classList.toggle('solid', !!v.solid);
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
// mode: 'due'=今日の分 / 'free'=いつでも復習（全カード） / 'weak'=苦手だけ
function startSession(deckId, mode = 'due') {
  const t = today();
  let queue;
  if (mode === 'weak') {
    queue = shuffle(weakItems(deckId));
    if (!queue.length) return hud('苦手な単語はありません', false);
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
  session = { deckId, mode, queue, again: new Set(), total: queue.length, revealed: false, grown: 0, bloomed: 0 };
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
    html += `<button class="cell tap" data-act="deckReview" data-deck="${d.id}">
        <span class="icon-tile" style="background:${deckColor(d.id)}">${ICON.folder}</span>
        <span class="grow"><span class="ellipsis" style="display:block;font-weight:700">${esc(d.name)}</span><span class="t3">全${all}枚</span></span>
        ${n ? `<span class="badge">${n}</span>` : `<span class="detail">0</span>`}${ICON.chev}
      </button>`;
  }
  html += `</div><div class="section-footer">フォルダを押すと、今日の分・全部・苦手から選んで復習できます。予定より早い復習では「難しい」だけが次の予定に反映されます。</div></div>`;
  return { title: '復習', titleExtra: streakChip(), html };
}

let cardAnim = 'enter';   // 次に表示するカードの動き
function faceHtml(cls, text) {
  const btn = canSpeak && isEnglish(text)
    ? `<button class="speak" data-act="speak" data-text="${esc(text)}" aria-label="発音を聞く">${ICON.speaker}</button>` : '';
  return `<div class="${cls}">${esc(text)}${btn}</div>`;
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
        <button class="btn soft" style="margin-top:12px" data-act="openRecord">きろくを見る</button></div>`,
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
  const pct = Math.round(doneCount / session.total * 100);
  const note = [dirLabel(card, it.dir), isAgain ? 'もう一度' : !st.reviews ? '新しい単語' : ''].filter(Boolean).join('・');
  const anim = cardAnim; cardAnim = '';
  let html = `<div class="session-top">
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
    html += `<button class="btn soft" data-act="reveal">答えを見る</button>`;
  } else if (isAgain) {
    // 次の出題日は最初の「難しい」で明日に決まっている。ここでは覚えるまで繰り返すだけ
    html += `<div class="grades two">
        <button class="grade g-hard" data-act="again" data-ok="0">まだ<small>もう一度出す</small></button>
        <button class="grade g-easy" data-act="again" data-ok="1">覚えた<small>明日また確認</small></button>
      </div>`;
  } else {
    html += `<div class="grades">` + GRADES.map(g =>
      `<button class="grade ${g.cls}" data-act="grade" data-grade="${g.key}">${g.label}<small>${
        g.key === 'hard' ? 'もう一度' : isEarly(st) ? '予定のまま' : fmtInterval(intervalFor(st.step, g.key)) + '後'
      }</small></button>`
    ).join('') + `</div>`;
  }
  html += `</div>`;
  return { title: '', solid: true, left, html };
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
function throwCard(dir, then) {
  const el = document.getElementById('frontCard');
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) { then(); return; }
  el.classList.remove('enter', 'flip');
  void el.offsetWidth;
  el.classList.add('out-' + dir);
  setTimeout(() => { if (session) then(); else busy = false; }, 260);
}
let busy = false;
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
function gradeCurrent(grade) {
  if (busy || !session || !session.revealed) return;
  busy = true;
  const it = session.queue[0];
  const card = cardById(it.id);
  if (card) {
    const t = today();
    const st = stateForWrite(card, it.dir);
    const stageBefore = stageOf(card), bestBefore = bestStep(card);
    if (!isEarly(st)) {
      st.due = addDays(t, intervalFor(st.step, grade));
      st.step = nextStep(st.step, grade);
    } else if (grade === 'hard') {
      // 予定外の復習は「難しい」だけ反映して明日に回す。ほかは予定のまま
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
      <button class="cell tap" data-act="edit" data-id="${c.id}">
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
  if (!c) { editingId = null; return viewCards(); }
  return {
    title: 'カードを編集', solid: true,
    left: `<button class="nav-btn" data-act="cancelEdit">${ICON.back}カード</button>`,
    right: `<button class="nav-btn bold" data-act="saveEdit">保存</button>`,
    html: `<div style="height:20px"></div>
      <div class="section"><div class="group">${pickerCell('eDeck', 'フォルダ', c.deckId)}</div></div>
      <div class="section"><div class="section-header">問題</div><div class="group"><div class="cell input"><textarea class="field-area" id="eQ">${esc(c.q)}</textarea></div></div></div>
      <div class="section"><div class="section-header">答え</div><div class="group"><div class="cell input"><textarea class="field-area" id="eA">${esc(c.a)}</textarea></div></div></div>
      <div class="section"><div class="group">
        ${dirsOf(c).map(dir => {
          const st = stateOf(c, dir), lb = dirLabel(c, dir) ? `（${dirLabel(c, dir)}）` : '';
          return `<div class="cell"><span class="grow">次回の出題${lb}</span><span class="detail">${st.reviews ? fmtDate(st.due) : '新しい単語'}</span></div>
        <div class="cell"><span class="grow">復習した回数${lb}</span><span class="detail">${st.reviews || 0}回</span></div>`;
        }).join('')}
      </div></div>
      <div class="section"><div class="group">
        <button class="cell tap destructive" data-act="resetCard">学習状況をリセット</button>
        <button class="cell tap destructive" data-act="deleteCard">カードを削除</button>
      </div></div>`,
  };
}

/* ===== 追加・一括登録 ===== */
// 1行を「問題」と「答え」に分ける。分けられなければ null
const RE_EN_JP = new RegExp(`^([^${JP}]*[^${JP}\\s])[\\s,，、=＝:：]+(\\S*[${JP}].*)$`);
const RE_JP_EN = new RegExp(`^(.*?[${JP}].*?)[\\s,，、=＝:：]+([^${JP}]*[A-Za-z][^${JP}]*)$`);
function splitLine(line) {
  const trimSep = s => s.replace(/^[\s,，、=＝:：]+|[\s,，、=＝:：]+$/g, '');
  const pair = (q, a) => { q = trimSep(q); a = trimSep(a); return q && a ? { q, a } : null; };
  const tab = line.indexOf('\t');
  if (tab >= 0 && line.slice(0, tab).trim()) return pair(line.slice(0, tab), line.slice(tab + 1));
  // 行頭の番号や記号（「1. 」「・」「- 」）は取り除く
  line = line.trim().replace(/^(?:\d+[.)．）]\s+|[・•]\s*|[-*]\s+)/, '');
  let m = line.match(RE_EN_JP) || line.match(RE_JP_EN);   // 英語と日本語の境目で分ける
  if (m) return pair(m[1], m[2]);
  m = line.match(/^(.+?)\s*[,，=＝]\s*(.+)$/) || line.match(/^(.+?)(?:\s{2,}|　)(.+)$/) || line.match(/^(\S+)\s+(\S+)$/);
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

/* ===== きろく（単語の庭・カレンダー・バッジ） ===== */
// これまでに到達した一番長い間隔で育ち具合を決める。まちがえても下がらない
const STAGES = [
  { label: '種', note: 'まだ復習していない' },
  { label: '芽', note: '覚えはじめ' },
  { label: '葉', note: '7日以上あけて復習' },
  { label: '花', note: '30日以上あけて復習' },
];
const FLOWER = STAGES.length - 1;
function bestStep(card) { return Math.max(card.best || 0, card.step || 0); }
function stageOf(card) {
  if (!card.reviews) return 0;
  const days = INTERVALS[bestStep(card)];
  return days >= 30 ? 3 : days >= 7 ? 2 : 1;
}
// 育った単語を「難しい」で1日に戻したあと、次に答えられるまで
function isThirsty(card) { return stageOf(card) >= 2 && card.step === 0; }

function hashOf(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
const PETALS = ['#ff6b4a', '#ff5c9a', '#7c5cff', '#ffb020'];
function plantSvg(stage, hash = 0, thirsty = false) {
  const stem = thirsty ? '#a89a5b' : '#4d9a2a';
  let g = '';
  if (stage === 0) g = '<ellipse cx="20" cy="43" rx="5" ry="3.6" fill="#8a5a2b"/>';
  else if (stage === 1) g = `<path d="M20 45V34M20 36q-8 0-8-8 8 0 8 8zM20 34q0-8 8-8 0 8-8 8z" fill="${stem}" stroke="${stem}" stroke-width="2" stroke-linejoin="round"/>`;
  else {
    g = `<path d="M20 45V${stage === 3 ? 18 : 15}" stroke="${stem}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M20 40q-10 0-11-9 10 0 11 9zM20 33q0-9 11-10 0 10-11 10z" fill="${stem}"/>`;
    if (stage === 2) g += `<path d="M20 26q-8-1-8-9 8 1 8 9zM20 20q-4-6 0-12 4 6 0 12z" fill="${stem}"/>`;
    else {
      const c = PETALS[hash % PETALS.length];
      for (let i = 0; i < 5; i++) g += `<circle cx="${(20 + 6.4 * Math.sin(i * 1.2566)).toFixed(1)}" cy="${(14 - 6.4 * Math.cos(i * 1.2566)).toFixed(1)}" r="5.2" fill="${c}"/>`;
      g += `<circle cx="20" cy="14" r="4" fill="${c === '#ffb020' ? '#a3570a' : '#ffe08a'}"/>`;
    }
  }
  if (thirsty) g = `<g transform="rotate(14 20 45)" opacity=".8">${g}</g><path d="M34 22q-4.5 5.5-4.5 8.5a4.5 4.5 0 0 0 9 0q0-3-4.5-8.5z" fill="#3b82f6"/>`;
  return `<svg viewBox="0 0 40 48" aria-hidden="true">${g}</svg>`;
}

// 庭に並べる単語を選ぶ。枚数が多いときは、育ち具合の割合に合わせて間引く
const GARDEN_MAX = 35;
function gardenCards() {
  const by = STAGES.map(() => []);
  const list = db.cards.map(c => ({ c, h: hashOf(c.id) })).sort((a, b) => a.h - b.h);
  for (const x of list) by[stageOf(x.c)].push(x);
  if (list.length <= GARDEN_MAX) return list;
  const quota = by.map(l => l.length ? Math.max(1, Math.floor(l.length / list.length * GARDEN_MAX)) : 0);
  let left = GARDEN_MAX - quota.reduce((a, b) => a + b, 0);
  for (let i = FLOWER; left > 0; i = (i + FLOWER) % STAGES.length) if (quota[i] < by[i].length) { quota[i]++; left--; }
  while (left < 0) { quota[quota.indexOf(Math.max(...quota))]--; left++; }
  // 今日咲いた花と、水やりが必要な単語は優先して見せる
  const t = today(), pri = x => (x.c.bloom === t || isThirsty(x.c) ? 0 : 1);
  return by.flatMap((l, i) => l.sort((a, b) => pri(a) - pri(b)).slice(0, quota[i])).sort((a, b) => a.h - b.h);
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
    cells += `<span class="cal-d lv${lv} ${key === t ? 'today' : ''} ${key > t ? 'future' : ''}" aria-label="${m}月${d}日 ${n}枚">${d}</span>`;
  }
  const nav = (dir, on, label) => `<button class="cal-nav ${dir > 0 ? 'next' : ''}" data-act="recordMonth" data-dir="${dir}" aria-label="${label}" ${on ? '' : 'disabled'}>${ICON.back}</button>`;
  return `<div class="cal-head">${nav(-1, month > first, '前の月')}<b>${y}年${m}月<small>${stamped}日復習</small></b>${nav(1, month < cur, '次の月')}</div>
    <div class="cal">${cells}</div>
    <div class="cal-key"><span class="cal-d lv1"></span>1枚〜<span class="cal-d lv2"></span>10枚〜<span class="cal-d lv3"></span>20枚〜</div>`;
}

function viewRecord() {
  const stats = recordStats();
  const counts = STAGES.map((_, i) => db.cards.filter(c => stageOf(c) === i).length);
  const thirsty = db.cards.filter(isThirsty).length;
  const bloomed = db.cards.filter(c => c.bloom === today()).length;
  const { n: streak } = streakDays();
  const total = db.cards.length;
  const plants = gardenCards();
  const doneToday = (db.history || {})[today()] || 0;
  const msg = bloomed ? `今日は花が${bloomed}つ咲きました` : doneToday ? `今日は${doneToday}回復習しました` : total ? '今日の復習で庭を育てましょう' : 'カードを登録すると、ここに種が植わります';
  let html = `<div class="section"><div class="group garden-card">
      <div class="garden-top"><span><span class="cap">咲いた単語</span><span class="num">${counts[FLOWER]}<small>/ ${total}</small></span></span></div>
      <div class="garden">${plants.map(({ c, h }) =>
        `<button data-act="plant" data-id="${c.id}" aria-label="${esc(c.q)}：${STAGES[stageOf(c)].label}">${plantSvg(stageOf(c), h, isThirsty(c))}</button>`).join('')}</div>
      <div class="garden-msg">${msg}</div>
      <div class="stages">${STAGES.map((s, i) => `<span>${plantSvg(i)}<b>${counts[i]}</b><small>${s.label}</small></span>`).join('')}</div>
    </div>
    <div class="section-footer">${total > plants.length ? `${total}枚のうち${plants.length}枚を並べています。` : ''}${total ? '草花を押すと単語が見られます。芽は覚えはじめ、葉は7日以上、花は30日以上あけて復習する単語です。' : ''}${thirsty ? `<br>水やりが必要：${thirsty}枚（次に予定の復習で「普通」か「簡単」なら元気に戻ります）` : ''}</div></div>`;

  html += `<div class="section"><div class="section-header">カレンダー</div>
    <div class="record-nums"><div><b>${streak}<small>日</small></b>連続</div><div><b>${stats.longest}<small>日</small></b>最長記録</div><div><b>${stats.days.length}<small>日</small></b>合計</div></div>
    <div class="group cal-card">${calendarHtml(stats)}</div></div>`;

  const value = { streak: stats.longest, flower: stats.flowers, total: stats.total };
  const nextStreak = BADGES.find(b => b.type === 'streak' && b.n > stats.longest);
  const nextFlower = BADGES.find(b => b.type === 'flower' && b.n > stats.flowers);
  const icon = { streak: ICON.flame, flower: plantSvg(FLOWER, 1), total: ICON.cards() };
  html += `<div class="section"><div class="section-header">次の目標</div><div class="group">
      ${nextStreak ? goalHtml(`${nextStreak.n}日連続`, streak, nextStreak.n, '日') : ''}
      ${nextFlower ? goalHtml(nextFlower.n === 1 ? 'はじめての花' : `花を${nextFlower.n}咲かせる`, stats.flowers, nextFlower.n, '枚') : ''}
      ${!nextStreak && !nextFlower ? '<div class="cell">すべて達成しました</div>' : ''}
    </div></div>
    <div class="section"><div class="section-header">バッジ（${BADGES.filter(b => value[b.type] >= b.n).length} / ${BADGES.length}）</div>
    <div class="group badges">${BADGES.map(b => {
      const got = value[b.type] >= b.n;
      return `<div class="bdg ${got ? 'got ' + b.type : ''}"><span>${got ? icon[b.type] : ICON.lock}</span>${b.label}</div>`;
    }).join('')}</div></div>`;
  return { title: 'きろく', titleExtra: streakChip(), html };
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
          <button class="cell tap" data-act="deckMenu" data-id="${d.id}">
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
      const data = JSON.parse(reader.result);
      if (!data || !Array.isArray(data.decks) || !Array.isArray(data.cards) || data.decks.length === 0) throw new Error('形式が違います');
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
    case 'home': session = null; stopSpeak(); render(); return window.scrollTo(0, 0);

    case 'openRecord': session = null; currentTab = 'record'; stopSpeak(); render(); return window.scrollTo(0, 0);
    case 'plant': {
      const c = cardById(el.dataset.id);
      return hud(`${c.q}　${c.a}`, false);
    }
    case 'recordMonth': {
      const [y, m] = (recordMonth || today().slice(0, 7)).split('-').map(Number);
      recordMonth = ymd(new Date(y, m - 1 + Number(el.dataset.dir), 1)).slice(0, 7);
      const card = document.querySelector('.cal-card');
      card.innerHTML = calendarHtml(recordStats());
      return;
    }

    case 'edit': editingId = el.dataset.id; render(); return window.scrollTo(0, 0);
    case 'cancelEdit': editingId = null; return render();
    case 'saveEdit': {
      const c = db.cards.find(x => x.id === editingId);
      const q = document.getElementById('eQ').value.trim();
      const a = document.getElementById('eA').value.trim();
      if (!q || !a) return alert('問題と答えを入力してください。');
      c.q = q; c.a = a; c.deckId = document.getElementById('eDeck').value; c.updated = today();
      save(); editingId = null; render(); return hud('保存しました');
    }
    case 'resetCard': {
      if (!confirm('このカードを新規の状態に戻します。今日の復習に入ります。')) return;
      const c = db.cards.find(x => x.id === editingId);
      c.step = 0; c.due = today(); c.reviews = 0; c.lastReviewed = null;
      for (const k of ['rev', 'first', 'miss', 'ok', 'okDay', 'best', 'bloom']) delete c[k];
      save(); render(); return hud('リセットしました');
    }
    case 'deleteCard': {
      const v = await actionSheet('このカードを削除しますか？元に戻せません。', [{ label: 'カードを削除', destructive: true, value: 'del' }]);
      if (v !== 'del') return;
      db.cards = db.cards.filter(x => x.id !== editingId);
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

// 日付が変わったまま開きっぱなしの場合に備え、画面に戻ったら再描画
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && !session && !editingId && currentTab !== 'add') render();
});

/* ===== オフライン対応 ===== */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(err => console.warn('SW登録失敗', err));
}

render();
