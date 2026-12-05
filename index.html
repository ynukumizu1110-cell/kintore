(() => {
const KEY = 'workout-log-v1';
const MODES = {
single:   { label: '単発', slots: 1 },
superset: { label: 'スーパー', slots: 2 },
giant:    { label: 'ジャイアント', slots: 3 },
};
const MAX_SETS = 20;
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => {
const n = document.createElement(tag);
if (cls) n.className = cls;
if (text !== undefined) n.textContent = text;
return n;
};
const today = () => {
const d = new Date();
return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const num = v => {
if (v === '' || v === null || v === undefined) return '';
const n = Number(v);
return Number.isFinite(n) && n >= 0 ? n : '';
};
const volume = sets => Math.round(sets.reduce((sum, s) =>
sum + s.weights.reduce((a, w, i) => a + (Number(w) || 0) * (Number(s.reps[i]) || 0), 0), 0) * 100) / 100;
// 保存データや読込ファイルを安全な形にそろえる
function normalize(r) {
if (!r || !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) return null;
const mode = Object.hasOwn(MODES, r.mode) ? r.mode : 'single';
const slots = Array.from({ length: MODES[mode].slots }, (_, i) => i);
// 旧形式（トレ名と重量が1つ）はトレ1に引き継ぐ
const list = Array.isArray(r.exercises) ? r.exercises : [r.exercise];
const exercises = slots.map(i => String(list[i] || '').trim());
if (!exercises[0]) return null;
const sets = (Array.isArray(r.sets) ? r.sets : []).slice(0, MAX_SETS).map(s => ({
weights: slots.map(i => num(Array.isArray(s?.weights) ? s.weights[i] : (i === 0 ? s?.weight : ''))),
reps: slots.map(i => num(s?.reps?.[i])),
}));
return { id: String(r.id || newId()), date: r.date, mode, exercises, sets,
memo: String(r.memo || ''), createdAt: Number(r.createdAt) || Date.now() };
}
let records = [];
try { records = (JSON.parse(localStorage.getItem(KEY)) || []).map(normalize).filter(Boolean); }
catch (e) { setTimeout(() => toast('保存データを読み込めませんでした', true), 0); }
let mode = 'single';
let rows = [];
let names = ['', '', ''];
let target = 0; // 履歴タップの入力先
let editingId = null;
let autoRows = false; // セット欄を前回の記録から自動で作ったか
function save(next) {
try { localStorage.setItem(KEY, JSON.stringify(next)); }
catch (e) { toast('保存に失敗しました（ブラウザの容量・設定を確認）', true); return false; }
records = next;
return true;
}
function toast(message, isError) {
const t = el('div', 'px-4 py-3 rounded-xl text-sm font-bold text-white shadow-lg ' +
(isError ? 'bg-rose-600' : 'bg-brand-600'), message);
$('toast-container').appendChild(t);
setTimeout(() => t.remove(), 2800);
}
let onConfirm = null;
function ask(title, message, action) {
$('modal-title').textContent = title;
$('modal-message').textContent = message;
onConfirm = action;
$('confirm-modal').classList.remove('hidden');
}
const closeModal = () => { $('confirm-modal').classList.add('hidden'); onConfirm = null; };
$('modal-cancel').onclick = closeModal;
$('modal-confirm').onclick = () => { const f = onConfirm; closeModal(); if (f) f(); };
// ---------- 入力フォーム ----------
const blankRow = () => ({ weights: ['', '', ''], reps: ['', '', ''], auto: [false, false, false] });
const slotList = () => Array.from({ length: MODES[mode].slots }, (_, i) => i);
const currentSets = () => rows.map(r => ({
weights: slotList().map(i => num(r.weights[i])), reps: slotList().map(i => num(r.reps[i])) }));
const updateVolume = () => { $('live-volume').textContent = volume(currentSets()).toLocaleString(); };
const newest = list => [...list].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
// 同じトレ名の直近の記録（どの方式・何番目でも対象）
function previous(slot) {
const name = names[slot].trim();
if (!name || editingId) return null;
for (const r of newest(records)) {
const k = r.exercises.indexOf(name);
if (k >= 0) return { date: r.date, sets: r.sets.map(x => ({ weight: x.weights[k], reps: x.reps[k] })) };
}
return null;
}
function fillWeights() {
slotList().forEach(i => {
const prev = previous(i);
rows.forEach((r, n) => {
const w = prev?.sets[n]?.weight;
if (r.weights[i] === '' && w !== undefined && w !== '') { r.weights[i] = w; r.auto[i] = true; }
});
});
}
const untouched = r => r.weights.every((w, i) => w === '' || r.auto[i]) && r.reps.every(x => x === '');
let manualCount = false;
function applyPrevious(slot) {
if (editingId) return;
rows.forEach(r => { if (r.auto[slot]) { r.weights[slot] = ''; r.auto[slot] = false; } });
if (!manualCount && rows.every(untouched)) {
const count = Math.max(1, ...slotList().map(i => previous(i)?.sets.length || 0));
while (rows.length < count) rows.push(blankRow());
rows.length = count;
}
fillWeights();
renderRows();
}
function numberInput(value, label, decimal, hint, onInput) {
const i = el('input', 'rounded-lg bg-white dark:bg-darkinput border border-transparent focus:border-brand-500 outline-none text-center font-bold text-sm');
i.style.cssText = 'width:100%;min-width:0;height:40px;padding:0 2px;box-sizing:border-box';
i.type = 'number'; i.min = '0'; i.step = decimal ? 'any' : '1';
i.inputMode = decimal ? 'decimal' : 'numeric';
i.setAttribute('aria-label', label);
i.value = value;
i.placeholder = hint ?? '';
i.oninput = () => { onInput(i.value); updateVolume(); };
return i;
}
// 1セットは必ず横1行
function line() {
const n = el('div', '');
n.style.cssText = `display:grid;align-items:center;gap:3px;grid-template-columns:22px repeat(${MODES[mode].slots * 2}, minmax(0, 1fr)) 20px`;
return n;
}
function renderRows() {
const box = $('sets-rows-container');
box.replaceChildren();
const multi = MODES[mode].slots > 1;
const head = line();
head.appendChild(el('span', ''));
['重量', 'レップ'].forEach(kind => slotList().forEach(i => {
const t = el('span', 'text-[10px] font-bold text-slate-400 text-center', kind === '重量' ? '重' + (multi ? i + 1 : '量') : (multi ? '回' + (i + 1) : 'レップ'));
t.style.whiteSpace = 'nowrap';
head.appendChild(t);
}));
box.appendChild(head);
rows.forEach((row, n) => {
const card = line();
card.className = 'set-line';
card.appendChild(el('span', 'text-xs font-extrabold text-slate-500 text-center', String(n + 1)));
slotList().forEach(i => card.appendChild(numberInput(row.weights[i], `セット${n + 1} トレ${i + 1} 重量kg`, true,
previous(i)?.sets[n]?.weight, v => { row.weights[i] = v; row.auto[i] = false; })));
slotList().forEach(i => card.appendChild(numberInput(row.reps[i], `セット${n + 1} レップ${i + 1}`, false,
previous(i)?.sets[n]?.reps, v => row.reps[i] = v)));
const del = el('button', 'text-slate-400 hover:text-rose-500', rows.length > 1 ? '✕' : '');
del.type = 'button';
del.disabled = rows.length <= 1;
del.setAttribute('aria-label', 'セット' + (n + 1) + 'を削除');
del.onclick = () => { rows.splice(n, 1); manualCount = true; renderRows(); };
card.appendChild(del);
box.appendChild(card);
});
updateVolume();
updatePrevious();
}
function updatePrevious() {
const lines = [];
slotList().forEach(i => {
const prev = previous(i);
if (!prev) return;
lines.push(`${names[i].trim()}（前回 ${prev.date}）`);
prev.sets.forEach((x, n) => lines.push(`  セット${n + 1}:  ${x.weight === '' ? '-' : x.weight} kg × ${x.reps === '' ? '-' : x.reps} 回`));
});
$('prev-record').classList.toggle('hidden', !lines.length);
$('prev-record').textContent = lines.join('\n');
}
function renderNames() {
const multi = MODES[mode].slots > 1;
$('exercise-inputs').replaceChildren(...slotList().map(i => {
const input = el('input', 'w-full px-3.5 py-3 rounded-xl bg-slate-100 dark:bg-darkinput border border-transparent focus:border-brand-500 outline-none text-sm font-bold');
input.type = 'text'; input.id = 'exercise-' + i;
input.setAttribute('list', 'exercise-datalist');
input.autocomplete = 'off';
input.placeholder = multi ? `トレ${i + 1}の名前` : 'トレ名';
input.setAttribute('aria-label', input.placeholder);
input.value = names[i];
input.onfocus = () => target = i;
input.oninput = () => { names[i] = input.value; applyPrevious(i); };
return input;
}));
}
function setMode(next) {
mode = next;
target = 0;
document.querySelectorAll('.mode-btn').forEach(b => {
const on = b.dataset.mode === mode;
b.className = 'mode-btn py-2.5 px-2 rounded-lg text-xs sm:text-sm font-extrabold transition ' + (on
? 'bg-white dark:bg-darkcard text-brand-600 dark:text-brand-400 shadow-sm'
: 'text-slate-500 dark:text-slate-400');
});
$('mode-helper-text').textContent = `トレ名 ${MODES[mode].slots}つ（${MODES[mode].label}）`;
if (!rows.length) rows = [blankRow()];
fillWeights();
renderNames();
renderRows();
}
function fill(r) {
names = [0, 1, 2].map(i => r.exercises[i] || '');
rows = r.sets.map(x => ({ weights: [0, 1, 2].map(i => x.weights[i] ?? ''), reps: [0, 1, 2].map(i => x.reps[i] ?? ''), auto: [false, false, false] }));
setMode(r.mode);
}
function resetForm(keepDate) {
editingId = null;
if (!keepDate) $('input-date').value = today();
$('input-memo').value = '';
names = ['', '', ''];
rows = [];
manualCount = false;
$('workout-form').querySelector('[type=submit] span').textContent = '記録を追加';
setMode('single');
}
$('workout-form').onsubmit = e => {
e.preventDefault();
if (slotList().some(i => !names[i].trim())) return toast('トレ名をすべて入力してください', true);
const old = records.find(r => r.id === editingId);
const record = normalize({ id: old?.id, createdAt: old?.createdAt, date: $('input-date').value,
mode, exercises: names, sets: currentSets(), memo: $('input-memo').value.trim() });
if (!record) return toast('日付とトレ名を入力してください', true);
const next = old ? records.map(r => r.id === old.id ? record : r) : [...records, record];
if (!save(next)) return;
toast(old ? '記録を更新しました' : '記録を追加しました');
resetForm(true);
render();
};
document.querySelectorAll('.mode-btn').forEach(b => b.onclick = () => setMode(b.dataset.mode));
$('append-set-row-btn').onclick = () => {
if (rows.length >= MAX_SETS) return;
rows.push(blankRow()); manualCount = true; fillWeights(); renderRows();
};
$('today-date-btn').onclick = () => $('input-date').value = today();
$('reset-form-btn').onclick = () => resetForm(false);
const title = r => r.exercises.filter(Boolean).join(' ＋ ');
const detail = (r, x) => r.exercises.map((name, i) =>
`${r.exercises.length > 1 ? (name || 'トレ' + (i + 1)) + ' ' : ''}${x.weights[i] === '' ? '-' : x.weights[i]} kg × ${x.reps[i] === '' ? '-' : x.reps[i]} 回`);
// ---------- 履歴 ----------
function render() {
const sorted = newest(records);
const known = [...new Set(sorted.flatMap(r => r.exercises).filter(Boolean))];
$('header-today-vol').textContent = records.filter(r => r.date === today())
.reduce((a, r) => a + volume(r.sets), 0).toLocaleString();
$('header-total-days').textContent = new Set(records.map(r => r.date)).size;
$('total-records-badge').textContent = records.length + '件';
$('exercise-datalist').replaceChildren(...known.map(n => { const o = el('option'); o.value = n; return o; }));
const chips = known.slice(0, 20).map(n => {
const b = el('button', 'shrink-0 px-3 py-1.5 rounded-full text-xs font-bold bg-white dark:bg-darkinput border border-slate-200 dark:border-slate-700', n);
b.type = 'button';
b.onclick = () => {
names[target] = n; $('exercise-' + target).value = n; applyPrevious(target);
target = (target + 1) % MODES[mode].slots;
};
return b;
});
$('history-chips').replaceChildren(...(chips.length ? chips : [el('span', 'text-xs text-slate-400 py-1', '記録すると、ここに履歴が並びます')]));
const q = $('search-input').value.trim().toLowerCase();
const shown = sorted.filter(r => !q || `${r.date} ${title(r)} ${r.memo}`.toLowerCase().includes(q));
const box = $('logs-container');
box.replaceChildren();
if (!shown.length) box.appendChild(el('p', 'text-center text-sm text-slate-400 py-10', q ? '該当する記録がありません' : 'まだ記録がありません'));
let date = '', group;
shown.forEach(r => {
if (r.date !== date) {
date = r.date;
group = el('div', 'space-y-2');
const total = shown.filter(x => x.date === date).reduce((a, x) => a + volume(x.sets), 0);
group.appendChild(el('h3', 'text-xs font-extrabold text-slate-500 px-1', `${date}　合計 ${total.toLocaleString()} kg`));
box.appendChild(group);
}
const card = el('article', 'rounded-2xl p-4 bg-white dark:bg-darkcard border border-slate-200 dark:border-slate-800');
const head = el('div', 'flex items-start justify-between gap-2');
const heading = el('div', 'min-w-0');
heading.appendChild(el('p', 'font-extrabold break-words', title(r)));
heading.appendChild(el('p', 'text-[11px] font-bold text-brand-500', `${MODES[r.mode].label}・${r.sets.length}セット・${volume(r.sets).toLocaleString()} kg`));
const actions = el('div', 'flex gap-1 shrink-0');
const edit = el('button', 'px-2 py-1 text-xs font-bold text-slate-400 hover:text-brand-500', '編集');
const del = el('button', 'px-2 py-1 text-xs font-bold text-slate-400 hover:text-rose-500', '削除');
edit.type = del.type = 'button';
edit.onclick = () => {
editingId = r.id;
$('input-date').value = r.date;
$('input-memo').value = r.memo;
fill(r);
$('workout-form').querySelector('[type=submit] span').textContent = '記録を更新';
window.scrollTo({ top: 0, behavior: 'smooth' });
};
del.onclick = () => ask('記録の削除', `${r.date}「${title(r)}」を削除しますか？`, () => {
if (!save(records.filter(x => x.id !== r.id))) return;
if (editingId === r.id) resetForm(false);
render(); renderRows(); toast('削除しました');
});
actions.append(edit, del);
head.append(heading, actions);
card.appendChild(head);
r.sets.forEach((x, i) => card.appendChild(el('p', 'text-sm mt-1 whitespace-pre-line text-slate-600 dark:text-slate-300',
`セット${i + 1}\n  ${detail(r, x).join('\n  ')}`)));
if (r.memo) card.appendChild(el('p', 'text-xs mt-2 text-slate-400 break-words', r.memo));
group.appendChild(card);
});
}
$('search-input').oninput = render;
// ---------- ツール ----------
$('toggle-tools-btn').onclick = () => $('tools-panel').classList.toggle('hidden');
function download(name, text, type) {
const a = el('a');
a.href = URL.createObjectURL(new Blob([text], { type }));
a.download = name;
document.body.appendChild(a); a.click(); a.remove();
setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function toText() {
const sorted = newest(records);
const dates = [...new Set(sorted.map(r => r.date))];
const kg = list => list.reduce((a, r) => a + volume(r.sets), 0).toLocaleString();
const out = ['筋トレ記録', `出力日: ${today()}`, `記録: ${records.length}件 / ${dates.length}日 / 総負荷量 ${kg(records)} kg`];
dates.forEach(date => {
const day = sorted.filter(r => r.date === date).reverse(); // 同じ日は記録した順
const w = '日月火水木金土'[new Date(date + 'T00:00:00').getDay()];
out.push('', '==============================', `${date}（${w}）  合計 ${kg(day)} kg`, '==============================');
day.forEach(r => {
out.push('', `■ ${title(r)}［${MODES[r.mode].label}］`);
r.sets.forEach((x, i) => out.push(`  セット${i + 1}`, ...detail(r, x).map(t => '    ' + t)));
if (r.sets.length) out.push(`  負荷量: ${volume(r.sets).toLocaleString()} kg`);
if (r.memo) out.push(`  メモ: ${r.memo}`);
});
});
return out.join('\r\n') + '\r\n';
}
$('export-txt-btn').onclick = () => {
if (!records.length) return toast('出力する記録がありません', true);
download(`workout-${today()}.txt`, '﻿' + toText(), 'text/plain;charset=utf-8');
};
$('export-json-btn').onclick = () => download(`workout-${today()}.json`, JSON.stringify(records, null, 2), 'application/json');
$('export-csv-btn').onclick = () => {
const cell = v => {
let s = String(v);
if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // 表計算ソフトで数式扱いされるのを防ぐ
return '"' + s.replace(/"/g, '""') + '"';
};
const lines = [['日付', '方式', 'セット', 'トレ名1', '重量kg1', 'レップ1', 'トレ名2', '重量kg2', 'レップ2', 'トレ名3', '重量kg3', 'レップ3', 'メモ']];
newest(records).forEach(r => (r.sets.length ? r.sets : [null]).forEach((x, n) => lines.push(
[r.date, MODES[r.mode].label, x ? n + 1 : '',
...[0, 1, 2].flatMap(i => [r.exercises[i] ?? '', x?.weights[i] ?? '', x?.reps[i] ?? '']), r.memo])));
download(`workout-${today()}.csv`, '﻿' + lines.map(l => l.map(cell).join(',')).join('\r\n'), 'text/csv');
};
$('import-json-input').onchange = async e => {
const file = e.target.files[0];
e.target.value = '';
if (!file) return;
try {
const data = JSON.parse(await file.text());
const incoming = Array.isArray(data) ? data.map(normalize).filter(Boolean) : [];
if (!incoming.length) return toast('読み込める記録がありません', true);
ask('JSON読込', `${incoming.length}件を読み込みます（同じIDの記録は上書き）。`, () => {
const map = new Map(records.map(r => [r.id, r]));
incoming.forEach(r => map.set(r.id, r));
if (save([...map.values()])) { render(); renderRows(); toast('読み込みました'); }
});
} catch (err) { toast('JSONファイルを読み込めませんでした', true); }
};
$('clear-all-btn').onclick = () => ask('全削除', 'すべての記録を削除します。元に戻せません。', () => {
if (save([])) { resetForm(false); render(); toast('全て削除しました'); }
});
function applyTheme(dark) {
document.documentElement.classList.toggle('dark', dark);
$('theme-icon').className = 'fa-solid ' + (dark ? 'fa-sun' : 'fa-moon');
}
let dark = true;
try { dark = localStorage.getItem(KEY + '-theme') !== 'light'; } catch (e) {}
applyTheme(dark);
$('theme-toggle').onclick = () => {
dark = !dark; applyTheme(dark);
try { localStorage.setItem(KEY + '-theme', dark ? 'dark' : 'light'); } catch (e) {}
};
resetForm(false);
render();
})();
