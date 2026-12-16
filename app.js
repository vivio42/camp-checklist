// =============================================
// キャンプ持ち物チェックリスト
// 条件（人数・季節・泊数・スタイル・ペット）から持ち物リストを作る
// =============================================

// ---- 持ち物の元データ ----
// when: この持ち物が必要になる条件（書いていない条件は「いつでも必要」）
// qty : 人数や泊数から数量を計算する関数
const ITEM_MASTER = [
  // テント・寝具
  { category: "テント・寝具", name: "テント", when: { minNights: 1 } },
  { category: "テント・寝具", name: "グランドシート", when: { minNights: 1 } },
  { category: "テント・寝具", name: "寝袋（シュラフ）", when: { minNights: 1 }, qty: (c) => `${c.people}個` },
  { category: "テント・寝具", name: "マット", when: { minNights: 1 }, qty: (c) => `${c.people}枚` },
  { category: "テント・寝具", name: "まくら", when: { minNights: 1 }, qty: (c) => `${c.people}個` },
  { category: "テント・寝具", name: "タープ" },
  { category: "テント・寝具", name: "ペグ・ハンマー" },

  // リビング
  { category: "リビング", name: "テーブル" },
  { category: "リビング", name: "チェア", qty: (c) => `${c.people}脚` },
  { category: "リビング", name: "ランタン", qty: (c) => `${Math.max(1, Math.ceil(c.people / 2))}個` },
  { category: "リビング", name: "予備の電池・モバイルバッテリー" },

  // キッチン
  { category: "キッチン", name: "バーナー・ガス缶" },
  { category: "キッチン", name: "クッカー（鍋）" },
  { category: "キッチン", name: "食器・カトラリー", qty: (c) => `${c.people}人分` },
  { category: "キッチン", name: "クーラーボックス" },
  { category: "キッチン", name: "飲み水", qty: (c) => `約${c.people * 2 * Math.max(1, c.nights)}L` },
  { category: "キッチン", name: "ゴミ袋" },
  { category: "キッチン", name: "キッチンペーパー・ウェットティッシュ" },
  { category: "キッチン", name: "焚き火台・炭・着火剤" },

  // 服装
  { category: "服装", name: "着替え", when: { minNights: 1 }, qty: (c) => `${c.people}人×${c.nights}日分` },
  { category: "服装", name: "雨具（レインウェア）" },
  { category: "服装", name: "帽子" },
  { category: "服装", name: "サンダル" },
  { category: "服装", name: "ダウン・防寒着", when: { seasons: ["spring", "autumn", "winter"] } },
  { category: "服装", name: "ニット帽・手袋", when: { seasons: ["winter"] } },
  { category: "服装", name: "カイロ", when: { seasons: ["autumn", "winter"] } },

  // 季節の対策
  { category: "季節の対策", name: "虫よけスプレー", when: { seasons: ["spring", "summer", "autumn"] } },
  { category: "季節の対策", name: "日焼け止め", when: { seasons: ["spring", "summer"] } },
  { category: "季節の対策", name: "扇風機（充電式）", when: { seasons: ["summer"] } },
  { category: "季節の対策", name: "経口補水液・塩分タブレット", when: { seasons: ["summer"] } },
  { category: "季節の対策", name: "電気毛布・湯たんぽ", when: { seasons: ["winter"], minNights: 1 } },
  { category: "季節の対策", name: "一酸化炭素チェッカー", when: { seasons: ["winter"], minNights: 1 } },

  // 衛生・安全
  { category: "衛生・安全", name: "救急セット" },
  { category: "衛生・安全", name: "常備薬" },
  { category: "衛生・安全", name: "タオル", qty: (c) => `${c.people}枚以上` },
  { category: "衛生・安全", name: "歯ブラシ・洗面用具", when: { minNights: 1 } },
  { category: "衛生・安全", name: "ヘッドライト", qty: (c) => `${c.people}個` },

  // スタイル別
  { category: "スタイル別", name: "子どもの遊び道具", when: { styles: ["family"] } },
  { category: "スタイル別", name: "子ども用の着替え（予備）", when: { styles: ["family"] } },
  { category: "スタイル別", name: "大きめのクーラーボックス（追加）", when: { styles: ["group"] } },
  { category: "スタイル別", name: "延長コード・電源タップ", when: { styles: ["group"] } },
  { category: "スタイル別", name: "コンパクトな調理器具（メスティンなど）", when: { styles: ["solo"] } },
  { category: "スタイル別", name: "暇つぶし（本・音楽・イヤホン）", when: { styles: ["solo"] } },
  { category: "スタイル別", name: "小さめの焚き火台", when: { styles: ["solo"] } },

  // ソロの安全チェック（くわしい説明は guide-safety-check.html）
  { category: "ソロの安全チェック", name: "行き先・帰宅予定を家族や友人に連絡", when: { styles: ["solo"] } },
  { category: "ソロの安全チェック", name: "ホイッスル・防犯ブザー", when: { styles: ["solo"] } },
  { category: "ソロの安全チェック", name: "キャンプ場の名前・住所・電話番号をメモ", when: { styles: ["solo"] } },
  { category: "ソロの安全チェック", name: "スマホの位置情報（写真・SNS）をオフ", when: { styles: ["solo"] } },
  { category: "ソロの安全チェック", name: "SNSの投稿は帰ってからにする", when: { styles: ["solo"] } },
  { category: "ソロの安全チェック", name: "寝る前にライトを枕元に置く", when: { styles: ["solo"], minNights: 1 } },

  // ペット
  { category: "ペット", name: "リード・係留用ワイヤー", when: { pet: true } },
  { category: "ペット", name: "ペットフード・水入れ", when: { pet: true } },
  { category: "ペット", name: "トイレ用品・ウンチ袋", when: { pet: true } },
  { category: "ペット", name: "ペット用ベッド・マット", when: { pet: true, minNights: 1 } },

  // その他
  { category: "その他", name: "キャンプ場の予約確認" },
  { category: "その他", name: "現金・身分証" },
  { category: "その他", name: "スマホの充電器" },
];

// 季節ごとの注意メッセージ
const SEASON_TIPS = {
  spring: "🌸 春は朝晩が冷えます。昼と夜の気温差に注意しましょう。",
  summer: "☀️ 夏は熱中症に注意！こまめな水分・塩分補給と、日陰の確保を忘れずに。",
  autumn: "🍂 秋は日が短く、夜は冷え込みます。明かりと防寒具を多めに。",
  winter: "❄️ 冬はテント内で火気を使わないでください。一酸化炭素中毒の危険があります。",
};

const STORAGE_KEY = "camp-checklist-v1";

// ---- 画面の部品を取得 ----
const conditionForm = document.getElementById("condition-form");
const listCard = document.getElementById("list-card");
const checklistEl = document.getElementById("checklist");
const progressText = document.getElementById("progress-text");
const progressBar = document.getElementById("progress-bar");
const seasonTip = document.getElementById("season-tip");
const addForm = document.getElementById("add-form");
const newItemInput = document.getElementById("new-item");

// ---- アプリの状態（今の条件とリスト） ----
let state = {
  condition: null, // { people, season, nights, style, pet }
  items: [],       // { id, category, name, qty, checked }
};

// フォームから条件を読み取る
function readCondition() {
  return {
    people: Math.min(20, Math.max(1, parseInt(document.getElementById("people").value, 10) || 1)),
    season: document.getElementById("season").value,
    nights: parseInt(document.getElementById("nights").value, 10),
    style: document.getElementById("style").value,
    pet: document.getElementById("pet").checked,
  };
}

// 条件に合う持ち物かどうかを判定する
function matches(item, c) {
  const w = item.when || {};
  if (w.minNights !== undefined && c.nights < w.minNights) return false;
  if (w.seasons && !w.seasons.includes(c.season)) return false;
  if (w.styles && !w.styles.includes(c.style)) return false;
  if (w.pet && !c.pet) return false;
  return true;
}

// 条件から持ち物リストを作る
function buildItems(c) {
  return ITEM_MASTER.filter((item) => matches(item, c)).map((item, index) => ({
    id: `item-${index}-${Date.now()}`,
    category: item.category,
    name: item.name,
    qty: item.qty ? item.qty(c) : "",
    checked: false,
  }));
}

// ---- 保存と読み込み（ブラウザ内に保存） ----
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    // プライベートモードなどで保存できない場合は何もしない
  }
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.items)) return saved;
  } catch (e) {
    // 読み込めない場合は初期状態で始める
  }
  return null;
}

// フォームに保存済みの条件を戻す
function fillForm(c) {
  document.getElementById("people").value = c.people;
  document.getElementById("season").value = c.season;
  document.getElementById("nights").value = String(c.nights);
  document.getElementById("style").value = c.style;
  document.getElementById("pet").checked = c.pet;
}

// ---- 画面の描画 ----
function render() {
  if (!state.condition) {
    listCard.hidden = true;
    seasonTip.hidden = true;
    return;
  }

  listCard.hidden = false;
  seasonTip.hidden = false;
  seasonTip.textContent = SEASON_TIPS[state.condition.season];

  // カテゴリごとにまとめる（並び順は登場順）
  const groups = new Map();
  state.items.forEach((item) => {
    if (!groups.has(item.category)) groups.set(item.category, []);
    groups.get(item.category).push(item);
  });

  checklistEl.innerHTML = "";
  groups.forEach((items, category) => {
    const section = document.createElement("div");
    section.className = "category";

    const title = document.createElement("h3");
    title.textContent = category;
    section.appendChild(title);

    const ul = document.createElement("ul");
    items.forEach((item) => ul.appendChild(createItemRow(item)));
    section.appendChild(ul);

    checklistEl.appendChild(section);
  });

  updateProgress();
}

// 持ち物1行分の部品を作る
function createItemRow(item) {
  const li = document.createElement("li");
  if (item.checked) li.classList.add("done");

  const label = document.createElement("label");
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = item.checked;
  checkbox.addEventListener("change", () => {
    item.checked = checkbox.checked;
    li.classList.toggle("done", item.checked);
    updateProgress();
    save();
  });

  const name = document.createElement("span");
  name.className = "item-name";
  name.textContent = item.name; // textContent を使い、入力値をそのまま表示（安全対策）

  label.append(checkbox, name);
  if (item.qty) {
    const qty = document.createElement("span");
    qty.className = "qty";
    qty.textContent = item.qty;
    label.appendChild(qty);
  }

  const del = document.createElement("button");
  del.type = "button";
  del.className = "delete-btn";
  del.setAttribute("aria-label", `${item.name}を削除`);
  del.textContent = "✕";
  del.addEventListener("click", () => {
    const index = state.items.findIndex((i) => i.id === item.id);
    if (index === -1) return;
    const [removed] = state.items.splice(index, 1);
    save();
    render();
    showUndo(removed, index); // 間違えて消してもすぐ戻せるように
  });

  li.append(label, del);
  return li;
}

// 進み具合（チェック済みの数）を更新する
function updateProgress() {
  const total = state.items.length;
  const done = state.items.filter((i) => i.checked).length;
  progressText.textContent = `${done} / ${total}`;
  progressBar.style.width = total ? `${(done / total) * 100}%` : "0";
}

// ---- 削除の「元に戻す」 ----
// 消した持ち物を数秒だけ覚えておき、画面下のお知らせから戻せるようにする
const UNDO_MS = 6000;
let lastDeleted = null; // { item, index }
let undoTimer = null;

const undoBar = document.createElement("div");
undoBar.className = "undo-bar";
undoBar.hidden = true;
undoBar.setAttribute("role", "status");
undoBar.setAttribute("aria-live", "polite");
const undoMsg = document.createElement("span");
const undoBtn = document.createElement("button");
undoBtn.type = "button";
undoBtn.className = "undo-btn";
undoBtn.textContent = "元に戻す";
undoBar.append(undoMsg, undoBtn);
document.body.appendChild(undoBar);

function showUndo(item, index) {
  lastDeleted = { item, index };
  undoMsg.textContent = `「${item.name}」を削除しました`; // textContent で安全に表示
  undoBar.hidden = false;
  clearTimeout(undoTimer);
  undoTimer = setTimeout(hideUndo, UNDO_MS);
}

function hideUndo() {
  clearTimeout(undoTimer);
  lastDeleted = null;
  undoBar.hidden = true;
}

undoBtn.addEventListener("click", () => {
  if (!lastDeleted) return;
  const { item, index } = lastDeleted;
  state.items.splice(Math.min(index, state.items.length), 0, item);
  hideUndo();
  save();
  render();
});

// ---- イベント（ボタン操作など） ----

// 「リストを作る」
conditionForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const hasChecked = state.items.some((i) => i.checked);
  if (hasChecked && !confirm("今のチェック状況はリセットされます。リストを作り直しますか？")) {
    return;
  }
  hideUndo(); // 作り直したら、前のリストの「元に戻す」は使えなくする
  state.condition = readCondition();
  state.items = buildItems(state.condition);
  save();
  render();
  listCard.scrollIntoView({ behavior: "smooth" });
});

// 持ち物を追加
addForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = newItemInput.value.trim();
  if (!name) return;
  state.items.push({
    id: `custom-${Date.now()}`,
    category: "追加した持ち物",
    name,
    qty: "",
    checked: false,
  });
  newItemInput.value = "";
  save();
  render();
});

// チェックを全部外す
document.getElementById("uncheck-all").addEventListener("click", () => {
  const checkedCount = state.items.filter((i) => i.checked).length;
  if (checkedCount === 0) return; // 外すチェックがなければ何もしない
  if (!confirm(`チェック済みの${checkedCount}個をすべて外します。よろしいですか？`)) {
    return;
  }
  state.items.forEach((i) => (i.checked = false));
  save();
  render();
});

// 印刷
document.getElementById("print-list").addEventListener("click", () => window.print());

// ---- 起動時：前回の内容があれば復元 ----
const saved = load();
if (saved && saved.condition) {
  state = saved;
  fillForm(state.condition);
}
render();
