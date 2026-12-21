'use strict';

/* ===== 設定 ===== */
// 復習間隔（日）。忘却曲線に沿って段階的に伸ばす。
const INTERVALS = [1, 3, 7, 14, 30, 60, 120, 240, 365];
const STORAGE_KEY = 'kioku.v1';
const APP_VERSION = '1.3.0';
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
function isDue(card, t) { return card.due <= t; }
function dueCards(deckId) {
  const t = today();
  return db.cards.filter(c => isDue(c, t) && (deckId === 'all' || c.deckId === deckId));
}
function newCard(deckId, q, a) {
  const t = today();
  return {
    id: uid(), deckId, q, a,
    step: 0,                // INTERVALS の何段階目にいるか
    due: addDays(t, 1),     // 新規カードは翌日から出題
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
  { key: 'settings', label: '設定' },
];
let currentTab = 'review';
let session = null;   // { deckId, queue, again:Set, total, revealed }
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
  session = null; editingId = null;
  render(); window.scrollTo(0, 0);
});

function render() {
  renderTabbar();
  let v;
  if (currentTab === 'review') v = session ? viewSession() : viewReviewHome();
  else if (currentTab === 'cards') v = editingId ? viewEdit() : viewCards();
  else if (currentTab === 'add') v = viewAdd();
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
// free=true は「いつでも復習」：予定に関係なく、そのフォルダの全カードを出す
function startSession(deckId, free = false) {
  const cards = free
    ? db.cards.filter(c => deckId === 'all' || c.deckId === deckId)
    : dueCards(deckId);
  if (cards.length === 0) return hud(free ? 'カードがありません' : '今日の復習はありません', false);
  // 期限が古いものを先に、同じ日付の中はランダム
  const byDue = {};
  for (const c of cards) (byDue[c.due] = byDue[c.due] || []).push(c.id);
  const queue = Object.keys(byDue).sort().flatMap(k => shuffle(byDue[k]));
  session = { deckId, free, queue, again: new Set(), total: queue.length, revealed: false, finished: false };
  render(); window.scrollTo(0, 0);
}
// 予定外（まだ出題日が来ていない）のカードか
function isEarly(card) { return card.due > today(); }

function viewReviewHome() {
  const t = today();
  const total = dueCards('all').length;
  const tomorrow = db.cards.filter(c => c.due === addDays(t, 1)).length;
  const { todayDone } = streakDays();
  const msg = db.cards.length === 0 ? 'まずはカードを登録しましょう'
    : total ? 'カードがあなたを待っています'
    : todayDone ? '今日の分はおしまい。復習したいときは下から' : '今日の予定はありません';
  const allCount = db.cards.length;
  let html = `<div class="section"><div class="group hero">
      <div class="deco"><div class="p1"></div><div class="p2"></div></div>
      <div class="cap">今日の復習</div>
      <div class="num">${total}<small>枚</small></div>
      <div class="msg">${msg}</div>
      ${total ? `<button class="btn" data-act="start" data-deck="all">復習をはじめる</button>` : ''}
      ${allCount ? `<button class="btn ${total ? 'soft' : ''}" style="${total ? 'margin-top:10px' : ''}" data-act="start" data-deck="all" data-free="1">いつでも復習（全${allCount}枚）</button>` : ''}
    </div>
    <div class="section-footer">明日の予定：${tomorrow}枚</div></div>`;
  if (db.cards.length === 0) {
    html += `<div class="empty"><b>カードを作ってみましょう</b>「追加」タブから登録できます。<br>登録したカードは「いつでも復習」ですぐに練習でき、翌日から予定にも入ります。</div>`;
    return { title: '復習', titleExtra: streakChip(), html };
  }
  html += `<div class="section"><div class="section-header">フォルダ</div><div class="group">`;
  for (const d of db.decks) {
    const n = db.cards.filter(c => c.deckId === d.id && isDue(c, t)).length;
    const all = db.cards.filter(c => c.deckId === d.id).length;
    html += `<button class="cell tap" data-act="deckReview" data-deck="${d.id}">
        <span class="icon-tile" style="background:${deckColor(d.id)}">${ICON.folder}</span>
        <span class="grow"><span class="ellipsis" style="display:block;font-weight:700">${esc(d.name)}</span><span class="t3">全${all}枚</span></span>
        ${n ? `<span class="badge">${n}</span>` : `<span class="detail">0</span>`}${ICON.chev}
      </button>`;
  }
  html += `</div><div class="section-footer">フォルダを押すと、今日の分だけか全部かを選んで復習できます。予定外の復習では「難しい」だけが次の予定に反映されます。</div></div>`;
  return { title: '復習', titleExtra: streakChip(), html };
}

let cardAnim = 'enter';   // 次に表示するカードの動き
function viewSession() {
  const left = `<button class="nav-btn" data-act="quit">終了</button>`;
  if (session.queue.length === 0) {
    const done = session.total;
    const cheer = CHEERS[Math.floor(Math.random() * CHEERS.length)];
    return {
      title: '', solid: true, left: '',
      html: `<div class="done"><div class="medal">${ICON.star}</div>
        <h2>おつかれさま！</h2><p>${done}枚の復習が終わりました。<br>${cheer}。</p>
        ${streakChip()}
        <button class="btn" data-act="home">閉じる</button></div>`,
      after: confetti,
    };
  }
  const id = session.queue[0];
  const card = db.cards.find(c => c.id === id);
  if (!card) { session.queue.shift(); return viewSession(); }
  const isAgain = session.again.has(id);
  const doneCount = session.total - session.queue.filter(x => !session.again.has(x)).length;
  const pct = Math.round(doneCount / session.total * 100);
  const rest = session.queue.length;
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
        ${isAgain ? '<span class="again">もう一度</span>' : ''}
        <span class="tag" style="background:${deckColor(card.deckId)}33;border-left:3px solid ${deckColor(card.deckId)}">${esc(deckName(card.deckId))}</span>
        <div class="q">${esc(card.q)}</div>
        ${session.revealed ? `<div class="a">${esc(card.a)}</div>` : `<div class="hint">タップでめくる</div>`}
      </div>
    </div><div class="actions">`;
  if (!session.revealed) {
    html += `<button class="btn soft" data-act="reveal">答えを見る</button>`;
  } else if (isAgain) {
    // 2回目は評価に関係なく翌日へ（カードはすでに1日後に設定済み）
    html += `<button class="btn" data-act="next">次へ（明日また出題）</button>`;
  } else {
    html += `<div class="grades">` + GRADES.map(g =>
      `<button class="grade ${g.cls}" data-act="grade" data-grade="${g.key}">${g.label}<small>${
        isEarly(card) && g.key !== 'hard' ? '予定のまま' : fmtInterval(intervalFor(card.step, g.key)) + '後'
      }</small></button>`
    ).join('') + `</div>`;
  }
  html += `</div>`;
  return { title: '', solid: true, left, html };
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
function gradeCurrent(grade) {
  if (busy) return;
  busy = true;
  const id = session.queue[0];
  const card = db.cards.find(c => c.id === id);
  if (card) {
    const t = today();
    if (!isEarly(card)) {
      card.due = addDays(t, intervalFor(card.step, grade));
      card.step = nextStep(card.step, grade);
    } else if (grade === 'hard') {
      // 予定外の復習は「難しい」だけ反映して明日に回す。ほかは予定のまま
      card.due = addDays(t, 1);
      card.step = 0;
    }
    card.lastReviewed = t;
    card.reviews = (card.reviews || 0) + 1;
    card.updated = t;
    recordReview();
    save();
  }
  const dir = grade === 'hard' ? 'down' : grade === 'semi' ? 'left' : 'right';
  throwCard(dir, () => {
    session.queue.shift();
    if (grade === 'hard') { session.again.add(id); session.queue.push(id); }
    session.revealed = false;
    cardAnim = 'enter';
    busy = false;
    render();
  });
}
function nextAgain() {
  if (busy) return;
  busy = true;
  throwCard('right', () => {
    session.queue.shift(); session.revealed = false; cardAnim = 'enter'; busy = false; render();
  });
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
          <span class="t3" style="display:flex;align-items:center;gap:6px"><span class="dot" style="background:${deckColor(c.deckId)};width:8px;height:8px"></span>${esc(deckName(c.deckId))}・次回 ${fmtDate(c.due)}</span>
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
        <div class="cell"><span class="grow">次回の出題</span><span class="detail">${fmtDate(c.due)}</span></div>
        <div class="cell"><span class="grow">現在の間隔</span><span class="detail">${fmtInterval(INTERVALS[c.step])}</span></div>
        <div class="cell"><span class="grow">復習した回数</span><span class="detail">${c.reviews || 0}回</span></div>
      </div></div>
      <div class="section"><div class="group">
        <button class="cell tap destructive" data-act="resetCard">学習状況をリセット</button>
        <button class="cell tap destructive" data-act="deleteCard">カードを削除</button>
      </div></div>`,
  };
}

/* ===== 追加・一括登録 ===== */
function parseBulk(text) {
  const ok = [], bad = [];
  text.split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    const idx = line.indexOf('\t');
    if (idx < 0) { bad.push(i + 1); return; }
    const q = line.slice(0, idx).trim();
    const a = line.slice(idx + 1).trim();
    if (!q || !a) { bad.push(i + 1); return; }
    ok.push({ q, a });
  });
  return { ok, bad };
}
function viewAdd() {
  const deck = lastDeckForAdd && deckById(lastDeckForAdd) ? lastDeckForAdd : db.decks[0].id;
  return {
    title: '追加',
    html: `
      <div class="section"><div class="section-header">1枚ずつ追加</div><div class="group">
        ${pickerCell('aDeck', 'フォルダ', deck)}
        <div class="cell input"><textarea class="field-area" id="aQ" placeholder="問題"></textarea></div>
        <div class="cell input"><textarea class="field-area" id="aA" placeholder="答え"></textarea></div>
      </div>
      <div class="section-footer">追加したカードは「いつでも復習」ですぐ練習でき、翌日から今日の復習にも入ります。</div>
      <div style="margin-top:16px"><button class="btn" data-act="addOne">追加</button></div></div>

      <div class="section"><div class="section-header">まとめて登録</div><div class="group">
        ${pickerCell('bDeck', 'フォルダ', deck)}
        <div class="cell input"><textarea class="field-area" id="bText" style="min-height:150px" placeholder="apple&#9;りんご&#10;dog&#9;犬"></textarea></div>
      </div>
      <div class="section-footer">1行に1枚、問題と答えをタブで区切ります。表計算アプリで2列をコピーして貼り付けると、そのまま登録できます。</div>
      <div style="margin-top:16px"><button class="btn tinted" data-act="addBulk">まとめて登録</button></div></div>`,
  };
}

/* ===== 設定（フォルダ・バックアップ） ===== */
function viewSettings() {
  const counts = {};
  for (const c of db.cards) counts[c.deckId] = (counts[c.deckId] || 0) + 1;
  return {
    title: '設定',
    html: `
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
    after() { document.getElementById('importFile').addEventListener('change', onImportFile); },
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
    case 'start': return startSession(el.dataset.deck, el.dataset.free === '1');
    case 'deckReview': {
      const d = deckById(el.dataset.deck);
      const n = dueCards(d.id).length;
      const all = db.cards.filter(c => c.deckId === d.id).length;
      if (!all) return hud('カードがありません', false);
      const acts = [];
      if (n) acts.push({ label: `今日の分を復習（${n}枚）`, value: 'due' });
      acts.push({ label: `全部を復習（${all}枚）`, value: 'free' });
      const v = await actionSheet(d.name, acts);
      if (v) startSession(d.id, v === 'free');
      return;
    }
    case 'reveal': if (busy) return; session.revealed = true; cardAnim = 'flip'; return render();
    case 'grade': return gradeCurrent(el.dataset.grade);
    case 'next': return nextAgain();
    case 'quit':
    case 'home': session = null; render(); return window.scrollTo(0, 0);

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
      if (!confirm('このカードを新規の状態に戻します。明日から出題されます。')) return;
      const c = db.cards.find(x => x.id === editingId);
      c.step = 0; c.due = addDays(today(), 1); c.reviews = 0; c.lastReviewed = null;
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
      if (ok.length === 0) return alert('登録できる行がありません。問題と答えがタブで区切られているか確認してください。');
      for (const r of ok) db.cards.push(newCard(deckId, r.q, r.a));
      lastDeckForAdd = deckId;
      save();
      tEl.value = '';
      if (bad.length) alert(`${ok.length}枚を登録しました。\n${bad.length}行は形式が違うため登録していません（${bad.slice(0, 10).join('、')}${bad.length > 10 ? '…' : ''}行目）。`);
      else hud(`${ok.length}枚を登録しました`);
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
