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
sum + (Number(s.weight) || 0) * s.reps.reduce((a, r) => a + (Number(r) || 0), 0), 0) * 100) / 100;
// 保存データや読込ファイルを安全な形にそろえる
function normalize(r) {
if (!r || typeof r.exercise !== 'string' || !r.exercise.trim()) return null;
if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date)) return null;
const mode = Object.hasOwn(MODES, r.mode) ? r.mode : 'single';
const sets = (Array.isArray(r.sets) ? r.sets : []).slice(0, MAX_SETS).map(s => ({
weight: num(s && s.weight),
reps: Array.from({ length: MODES[mode].slots }, (_, i) => num(s && s.reps && s.reps[i])),
}));
return { id: String(r.id || newId()), date: r.date, mode, exercise: r.exercise.trim(),
sets, memo: String(r.memo || ''), createdAt: Number(r.createdAt) || Date.now() };
}
let records = [];
try { records = (JSON.parse(localStorage.getItem(KEY)) || []).map(normalize).filter(Boolean); }
catch (e) { setTimeout(() => toast('保存データを読み込めませんでした', true), 0); }
let mode = 'single';
let rows = [];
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
const blankRow = () => ({ weight: '', reps: ['', '', ''] });
function setCount(n) {
n = Math.max(0, Math.min(MAX_SETS, Math.floor(Number(n) || 0)));
while (rows.length < n) rows.push(blankRow());
rows.length = n;
autoRows = false;
fillWeights();
$('input-set-count').value = n || '';
renderRows();
}
const previous = () => editingId ? undefined : lastOf($('input-exercise').value.trim());
// 空の重量欄に、前回の同じセットの重量を入れる
function fillWeights() {
const prev = previous();
rows.forEach((r, i) => {
const w = prev?.sets[i]?.weight;
if (r.weight === '' && w !== undefined && w !== '') { r.weight = w; r.auto = true; }
});
}
function applyPrevious() {
if (editingId) return;
// トレ名が変わったら、前に自動で入れた値は消す（手入力した値は残す）
rows.forEach(r => { if (r.auto) { r.weight = ''; r.auto = false; } });
if (autoRows && rows.every(r => r.weight === '' && r.reps.every(x => x === ''))) rows = [];
autoRows = false;
const prev = previous();
if (prev && !rows.length && prev.sets.length) {
rows = prev.sets.map(blankRow);
autoRows = true;
}
fillWeights();
$('input-set-count').value = rows.length || '';
renderRows();
}
const currentSets = () => rows.map(r => ({
weight: num(r.weight), reps: r.reps.slice(0, MODES[mode].slots).map(num) }));
const updateVolume = () => { $('live-volume').textContent = volume(currentSets()).toLocaleString(); };
function numberInput(value, placeholder, decimal, onInput) {
const i = el('input', 'w-full min-w-0 h-10 px-2 rounded-lg bg-white dark:bg-darkinput border border-transparent focus:border-brand-500 outline-none text-center font-bold text-sm');
i.type = 'number'; i.min = '0'; i.step = decimal ? 'any' : '1';
i.inputMode = decimal ? 'decimal' : 'numeric';
i.placeholder = placeholder; i.value = value;
i.setAttribute('aria-label', placeholder);
i.oninput = () => { onInput(i.value); updateVolume(); };
return i;
}
function renderRows() {
const box = $('sets-rows-container');
box.replaceChildren();
if (rows.length) {
const head = el('div', 'flex items-center gap-1.5 px-2 text-[10px] font-bold text-slate-400');
head.append(el('span', 'w-12 shrink-0'), el('span', 'flex-1 text-center', '重量(kg)'), el('span', 'invisible', '×'));
for (let s = 0; s < MODES[mode].slots; s++) head.appendChild(el('span', 'flex-1 text-center', MODES[mode].slots > 1 ? 'レップ' + (s + 1) : 'レップ'));
head.appendChild(el('span', 'w-7 shrink-0'));
box.appendChild(head);
}
rows.forEach((row, idx) => {
const line = el('div', 'flex items-center gap-1.5 p-2 rounded-xl bg-slate-100 dark:bg-slate-900/70');
line.appendChild(el('span', 'w-12 shrink-0 text-xs font-extrabold text-slate-500', 'セット' + (idx + 1)));
line.appendChild(numberInput(row.weight, '重量kg', true, v => { row.weight = v; row.auto = false; }));
line.appendChild(el('span', 'text-xs text-slate-400', '×'));
for (let s = 0; s < MODES[mode].slots; s++) {
line.appendChild(numberInput(row.reps[s], MODES[mode].slots > 1 ? 'レップ' + (s + 1) : 'レップ', false, v => row.reps[s] = v));
}
const del = el('button', 'w-7 h-7 shrink-0 text-slate-400 hover:text-rose-500', '✕');
del.type = 'button';
del.setAttribute('aria-label', 'セット' + (idx + 1) + 'を削除');
del.onclick = () => { rows.splice(idx, 1); setCount(rows.length); };
line.appendChild(del);
box.appendChild(line);
});
updateVolume();
}
function setMode(next) {
mode = next;
document.querySelectorAll('.mode-btn').forEach(b => {
const on = b.dataset.mode === mode;
b.className = 'mode-btn py-2.5 px-2 rounded-lg text-xs sm:text-sm font-extrabold transition ' + (on
? 'bg-white dark:bg-darkcard text-brand-600 dark:text-brand-400 shadow-sm'
: 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200');
});
$('mode-helper-text').textContent = `レップ欄 ${MODES[mode].slots}枠（${MODES[mode].label}）`;
renderRows();
}
const newest = list => [...list].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
const lastOf = name => newest(records).find(r => r.exercise === name && r.id !== editingId);
function updateExerciseUI() {
const name = $('input-exercise').value.trim();
$('clear-exercise-btn').classList.toggle('hidden', !name);
$('apply-last-session-btn').classList.toggle('hidden', !lastOf(name));
const prev = previous();
$('prev-record').classList.toggle('hidden', !prev);
$('prev-record').textContent = !prev ? '' : [`前回 ${prev.date}（${MODES[prev.mode].label}）`,
...(prev.sets.length ? prev.sets.map((s, i) => `セット${i + 1}:  ${s.weight === '' ? '-' : s.weight} kg × ${s.reps.map(x => x === '' ? '-' : x).join(' / ')} 回`) : ['重量の記録なし'])].join('\n');
}
function fill(record) {
autoRows = false;
rows = record.sets.map(s => ({ weight: s.weight, reps: [0, 1, 2].map(i => s.reps[i] ?? '') }));
$('input-set-count').value = rows.length || '';
setMode(record.mode);
}
function resetForm(keepDate) {
editingId = null;
if (!keepDate) $('input-date').value = today();
$('input-exercise').value = '';
$('input-memo').value = '';
rows = [];
autoRows = false;
$('input-set-count').value = '';
$('workout-form').querySelector('[type=submit] span').textContent = '記録を追加';
setMode('single');
updateExerciseUI();
}
$('workout-form').onsubmit = e => {
e.preventDefault();
const old = records.find(r => r.id === editingId);
const record = normalize({ id: old?.id, createdAt: old?.createdAt, date: $('input-date').value,
mode, exercise: $('input-exercise').value, sets: currentSets(), memo: $('input-memo').value.trim() });
if (!record) return toast('日付とトレ名を入力してください', true);
const next = old ? records.map(r => r.id === old.id ? record : r) : [...records, record];
if (!save(next)) return;
toast(old ? '記録を更新しました' : '記録を追加しました');
resetForm(true);
render();
};
document.querySelectorAll('.mode-btn').forEach(b => b.onclick = () => setMode(b.dataset.mode));
document.querySelectorAll('.preset-set-btn').forEach(b => b.onclick = () => setCount(b.dataset.count));
$('input-set-count').oninput = e => { if (e.target.value !== '') setCount(e.target.value); };
$('input-set-count').onchange = e => setCount(e.target.value);
$('decrease-sets-btn').onclick = () => setCount(rows.length - 1);
$('increase-sets-btn').onclick = () => setCount(rows.length + 1);
$('append-set-row-btn').onclick = () => setCount(rows.length + 1);
$('today-date-btn').onclick = () => $('input-date').value = today();
$('reset-form-btn').onclick = () => resetForm(false);
const onExerciseChange = () => { applyPrevious(); updateExerciseUI(); };
$('input-exercise').oninput = onExerciseChange;
$('clear-exercise-btn').onclick = () => { $('input-exercise').value = ''; onExerciseChange(); $('input-exercise').focus(); };
$('apply-last-session-btn').onclick = () => {
const last = lastOf($('input-exercise').value.trim());
if (last) { fill(last); toast(last.date + ' の値を反映しました'); }
};
// ---------- 履歴 ----------
function render() {
const sorted = newest(records);
const names = [...new Set(sorted.map(r => r.exercise))];
$('header-today-vol').textContent = records.filter(r => r.date === today())
.reduce((a, r) => a + volume(r.sets), 0).toLocaleString();
$('header-total-days').textContent = new Set(records.map(r => r.date)).size;
$('total-records-badge').textContent = records.length + '件';
$('exercise-datalist').replaceChildren(...names.map(n => { const o = el('option'); o.value = n; return o; }));
const chips = names.slice(0, 20).map(n => {
const b = el('button', 'shrink-0 px-3 py-1.5 rounded-full text-xs font-bold bg-white dark:bg-darkinput border border-slate-200 dark:border-slate-700', n);
b.type = 'button';
b.onclick = () => { $('input-exercise').value = n; onExerciseChange(); };
return b;
});
$('history-chips').replaceChildren(...(chips.length ? chips : [el('span', 'text-xs text-slate-400 py-1', '記録すると、ここに履歴が並びます')]));
const q = $('search-input').value.trim().toLowerCase();
const shown = sorted.filter(r => !q || `${r.date} ${r.exercise} ${r.memo}`.toLowerCase().includes(q));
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
const title = el('div', 'min-w-0');
title.appendChild(el('p', 'font-extrabold break-words', r.exercise));
title.appendChild(el('p', 'text-[11px] font-bold text-brand-500', `${MODES[r.mode].label}・${r.sets.length}セット・${volume(r.sets).toLocaleString()} kg`));
const actions = el('div', 'flex gap-1 shrink-0');
const edit = el('button', 'px-2 py-1 text-xs font-bold text-slate-400 hover:text-brand-500', '編集');
const del = el('button', 'px-2 py-1 text-xs font-bold text-slate-400 hover:text-rose-500', '削除');
edit.type = del.type = 'button';
edit.onclick = () => {
editingId = r.id;
$('input-date').value = r.date;
$('input-exercise').value = r.exercise;
$('input-memo').value = r.memo;
fill(r);
updateExerciseUI();
$('workout-form').querySelector('[type=submit] span').textContent = '記録を更新';
window.scrollTo({ top: 0, behavior: 'smooth' });
};
del.onclick = () => ask('記録の削除', `${r.date}「${r.exercise}」を削除しますか？`, () => {
if (!save(records.filter(x => x.id !== r.id))) return;
if (editingId === r.id) resetForm(false);
render(); updateExerciseUI(); toast('削除しました');
});
actions.append(edit, del);
head.append(title, actions);
card.appendChild(head);
r.sets.forEach((s, i) => card.appendChild(el('p', 'text-sm mt-1 text-slate-600 dark:text-slate-300',
`セット${i + 1}: ${s.weight === '' ? '-' : s.weight} kg × ${s.reps.map(x => x === '' ? '-' : x).join(' / ')} 回`)));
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
out.push('', `■ ${r.exercise}［${MODES[r.mode].label}］`);
r.sets.forEach((s, i) => out.push(`  セット${i + 1}:  ${s.weight === '' ? '-' : s.weight} kg × ${s.reps.map(x => x === '' ? '-' : x).join(' / ')} 回`));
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
const lines = [['日付', '方式', 'トレ名', 'セット', '重量kg', 'レップ1', 'レップ2', 'レップ3', 'メモ']];
newest(records).forEach(r => (r.sets.length ? r.sets : [null]).forEach((s, i) => lines.push(
[r.date, MODES[r.mode].label, r.exercise, s ? i + 1 : '', s ? s.weight : '',
...[0, 1, 2].map(k => s?.reps[k] ?? ''), r.memo])));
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
if (save([...map.values()])) { render(); updateExerciseUI(); toast('読み込みました'); }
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
