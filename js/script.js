// =========================================================================
// 1. 初期データ・定数定義
// =========================================================================
const STORAGE_KEY = 'teacher_student_calendar_v2';
const DEFAULT_SIM_DATE = '2026-11-12'; // 初期基準日: 11/16が4日前(編集可)、11/15以前が3日前以内(ロック)

// 生徒マスタ
const STUDENTS = [
  { id: 'stu_a', shortLabel: '生徒: A (自分)', name: '山田 太郎', code: 'S001' },
  { id: 'stu_b', shortLabel: '生徒: B', name: '佐藤 花子', code: 'S002' },
  { id: 'stu_c', shortLabel: '生徒: C', name: '鈴木 一郎', code: 'S003' }
];

// 日本の祝日（2026年メイン）
const JAPAN_HOLIDAYS_2026 = {
  '2026-01-01': '元日',
  '2026-01-12': '成人の日',
  '2026-02-11': '建国記念の日',
  '2026-02-23': '天皇誕生日',
  '2026-03-20': '春分の日',
  '2026-04-29': '昭和の日',
  '2026-05-03': '憲法記念日',
  '2026-05-04': 'みどりの日',
  '2026-05-05': 'こどもの日',
  '2026-05-06': '振替休日',
  '2026-07-20': '海の日',
  '2026-08-11': '山の日',
  '2026-09-21': '敬老の日',
  '2026-09-22': '国民の休日',
  '2026-09-23': '秋分の日',
  '2026-10-12': 'スポーツの日',
  '2026-11-03': '文化の日',
  '2026-11-23': '勤労感謝の日'
};

// 出席ステータスの定義
const ATTENDANCE_STATUS = {
  unconfirmed: { label: '未確認', badgeClass: 'bg-slate-100 text-slate-600 border-slate-200', icon: '⏳' },
  present:     { label: '出席済', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: '✅' },
  late:        { label: '遅刻',   badgeClass: 'bg-amber-50 text-amber-700 border-amber-200', icon: '⏰' },
  absent:      { label: '欠席',   badgeClass: 'bg-rose-50 text-rose-700 border-rose-200', icon: '❌' }
};

// 初回サンプルデータ生成（2026年11月＆12月）
// enrollments[stuId].mode: 'online' | 'in_person' | null (nullは未選択＝自動対面)
function createInitialData() {
  return {
    classes: [
      // --- 基準日(11/12)より過去・または3日前以内のロック対象サンプル ---
      {
        id: 'cls_1110_1',
        date: '2026-11-10',
        period: 1,
        subject: '情報リテラシー基礎',
        room: '201教室 / Zoom',
        allowOnline: true,
        enrollments: {
          stu_a: { mode: 'online', attendance: 'present' },
          stu_b: { mode: null, attendance: 'present' }, // 未選択のまま期限経過→自動対面
          stu_c: { mode: 'in_person', attendance: 'present' }
        }
      },
      {
        id: 'cls_1113_2',
        date: '2026-11-13', // 11/12から1日後 -> ロック済み
        period: 2,
        subject: 'システム設計演習',
        room: '302教室 / Zoom',
        allowOnline: true,
        enrollments: {
          stu_a: { mode: null, attendance: 'unconfirmed' }, // 未選択のまま3日前経過 -> 自動対面確定！
          stu_b: { mode: 'online', attendance: 'unconfirmed' },
          stu_c: { mode: null, attendance: 'unconfirmed' }
        }
      },
      {
        id: 'cls_1114_3',
        date: '2026-11-14', // 11/12から2日後 -> ロック済み
        period: 3,
        subject: 'UI/UXデザイン概論',
        room: 'PC演習室B / Zoom',
        allowOnline: true,
        enrollments: {
          stu_a: { mode: 'online', attendance: 'unconfirmed' }, // 期限前にオンライン選択済みでロック
          stu_b: { mode: null, attendance: 'unconfirmed' },
          stu_c: { mode: 'in_person', attendance: 'unconfirmed' }
        }
      },
      // --- 基準日(11/12)から4日後 -> 編集可能（締切当日！） ---
      {
        id: 'cls_1116_2',
        date: '2026-11-16',
        period: 2,
        subject: 'Java',
        room: 'PC演習室A / Zoom',
        allowOnline: true,
        enrollments: {
          stu_a: { mode: 'online', attendance: 'unconfirmed' },
          stu_b: { mode: 'in_person', attendance: 'unconfirmed' },
          stu_c: { mode: null, attendance: 'unconfirmed' } // まだ未選択（放置すると明日自動対面）
        }
      },
      // --- 基準日(11/12)から6日以上先 -> 余裕をもって編集可能 ---
      {
        id: 'cls_1118_1',
        date: '2026-11-18',
        period: 1,
        subject: 'データベース設計',
        room: '301教室 / Zoom',
        allowOnline: true,
        enrollments: {
          stu_a: { mode: null, attendance: 'unconfirmed' }, // 未選択状態（デフォルト対面表示）
          stu_b: { mode: 'in_person', attendance: 'unconfirmed' },
          stu_c: { mode: 'online', attendance: 'unconfirmed' }
        }
      },
      {
        id: 'cls_1118_3',
        date: '2026-11-18',
        period: 3,
        subject: 'Webアプリ開発演習',
        room: 'PC演習室B',
        allowOnline: false, // 対面必須の授業サンプル
        enrollments: {
          stu_a: { mode: 'in_person', attendance: 'unconfirmed' },
          stu_b: { mode: 'in_person', attendance: 'unconfirmed' },
          stu_c: { mode: 'in_person', attendance: 'unconfirmed' }
        }
      },
      {
        id: 'cls_1120_2',
        date: '2026-11-20',
        period: 2,
        subject: 'ネットワーク基礎',
        room: '204教室 / Zoom',
        allowOnline: true,
        enrollments: {
          stu_a: { mode: 'online', attendance: 'unconfirmed' },
          stu_b: { mode: null, attendance: 'unconfirmed' },
          stu_c: { mode: 'in_person', attendance: 'unconfirmed' }
        }
      },
      {
        id: 'cls_1125_2',
        date: '2026-11-25',
        period: 2,
        subject: 'アルゴリズム論',
        room: '302教室 / Zoom',
        allowOnline: true,
        enrollments: {
          stu_a: { mode: null, attendance: 'unconfirmed' },
          stu_b: { mode: 'in_person', attendance: 'unconfirmed' },
          stu_c: { mode: 'online', attendance: 'unconfirmed' }
        }
      },
      {
        id: 'cls_1127_1',
        date: '2026-11-27',
        period: 1,
        subject: 'セキュリティ実践',
        room: 'PC演習室A',
        allowOnline: false,
        enrollments: {
          stu_a: { mode: 'in_person', attendance: 'unconfirmed' },
          stu_b: { mode: 'in_person', attendance: 'unconfirmed' },
          stu_c: { mode: 'in_person', attendance: 'unconfirmed' }
        }
      },
      // --- 2026年12月のサンプル ---
      {
        id: 'cls_1202_2',
        date: '2026-12-02',
        period: 2,
        subject: 'Javaオブジェクト指向',
        room: 'PC演習室A / Zoom',
        allowOnline: true,
        enrollments: {
          stu_a: { mode: 'online', attendance: 'unconfirmed' },
          stu_b: { mode: 'in_person', attendance: 'unconfirmed' },
          stu_c: { mode: null, attendance: 'unconfirmed' }
        }
      },
      {
        id: 'cls_1207_2',
        date: '2026-12-07',
        period: 2,
        subject: 'クラウド構築演習',
        room: 'PC演習室B / Zoom',
        allowOnline: true,
        enrollments: {
          stu_a: { mode: null, attendance: 'unconfirmed' },
          stu_b: { mode: 'online', attendance: 'unconfirmed' },
          stu_c: { mode: 'in_person', attendance: 'unconfirmed' }
        }
      }
    ]
  };
}

// =========================================================================
// 2. アプリケーション状態管理 (State)
// =========================================================================
let appState = {
  mode: 'student',          // 'student' | 'teacher'
  currentStudentId: 'stu_a',
  referenceDate: DEFAULT_SIM_DATE, // 基準日（シミュレーション上の「今日」）
  viewYear: 2026,
  viewMonth: 11,            // 1〜12
  selectedDate: '2026-11-16',
  searchQuery: '',
  data: null
};

// ローカルストレージから読み込み
function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.classes)) {
        appState.data = parsed;
        return;
      }
    }
  } catch (e) {
    console.warn('ローカルストレージの読み込みに失敗しました:', e);
  }
  appState.data = createInitialData();
  saveData();
}

// ローカルストレージへ保存
function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState.data));
  } catch (e) {
    console.warn('ローカルストレージの保存に失敗しました:', e);
  }
}

// =========================================================================
// 3. ユーティリティ関数
// =========================================================================
function formatDateStr(year, month, day) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function parseDateStr(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return { year: y, month: m, day: d };
}

function getJapaneseWeekday(dateStr) {
  const { year, month, day } = parseDateStr(dateStr);
  const date = new Date(year, month - 1, day);
  const days = ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'];
  return days[date.getDay()];
}

function getShortWeekday(dateStr) {
  const { year, month, day } = parseDateStr(dateStr);
  const date = new Date(year, month - 1, day);
  const days = ['日', '月', '火', '水', '木', '金', '土'];
  return days[date.getDay()];
}

// 日数差計算: (targetDateStr - baseDateStr) のカレンダー日数
function getDaysDifference(targetDateStr, baseDateStr) {
  const t = parseDateStr(targetDateStr);
  const b = parseDateStr(baseDateStr);
  const tUtc = Date.UTC(t.year, t.month - 1, t.day);
  const bUtc = Date.UTC(b.year, b.month - 1, b.day);
  return Math.round((tUtc - bUtc) / (1000 * 60 * 60 * 24));
}

// 指定日に日数を加減算した YYYY-MM-DD を返す
function addDaysToDateStr(dateStr, deltaDays) {
  const { year, month, day } = parseDateStr(dateStr);
  const dt = new Date(year, month - 1, day + deltaDays);
  return formatDateStr(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
}

// 3日前締切ルール判定ヘルパー
// 授業日の4日前まで変更可（daysUntilClass >= 4）。3日前以降はロック（daysUntilClass <= 3）
function getCutoffInfo(classDateStr) {
  const daysUntilClass = getDaysDifference(classDateStr, appState.referenceDate);
  const isLocked = daysUntilClass <= 3;
  const deadlineDateStr = addDaysToDateStr(classDateStr, -4); // 変更可能な最終日（4日前）
  const { month, day } = parseDateStr(deadlineDateStr);
  const deadlineFormatted = `${month}月${day}日(${getShortWeekday(deadlineDateStr)})`;
  const daysLeftToEdit = daysUntilClass - 3; // 4日前なら「あと1日（本日締切）」

  return {
    daysUntilClass,
    isLocked,
    deadlineDateStr,
    deadlineFormatted,
    daysLeftToEdit
  };
}

// 生徒の「実効受講形態」と「未選択状態」を解決するヘルパー
// 未選択 (mode === null || mode === undefined) の場合は自動的に 'in_person'（対面）になる
function resolveEnrollmentMode(cls, studentId) {
  if (!cls.allowOnline) {
    return { effectiveMode: 'in_person', isUnselected: false, isMandatoryInPerson: true };
  }
  const enroll = cls.enrollments[studentId];
  const rawMode = enroll ? enroll.mode : null;
  if (rawMode === 'online') {
    return { effectiveMode: 'online', isUnselected: false, isMandatoryInPerson: false };
  }
  if (rawMode === 'in_person') {
    return { effectiveMode: 'in_person', isUnselected: false, isMandatoryInPerson: false };
  }
  // 未選択（null）の場合は自動で対面（in_person）
  return { effectiveMode: 'in_person', isUnselected: true, isMandatoryInPerson: false };
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  const colors = {
    info: 'bg-slate-800 text-white border-slate-700',
    success: 'bg-emerald-600 text-white border-emerald-500',
    warning: 'bg-amber-600 text-white border-amber-500'
  };
  toast.className = `px-4 py-2.5 rounded-xl shadow-lg border text-xs sm:text-sm font-medium flex items-center gap-2 transition-all duration-300 transform translate-y-2 opacity-0 ${colors[type] || colors.info}`;
  toast.textContent = message;
  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  });

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 2800);
}

// カスタムモーダル制御
function openModal({ title, message, extraHtml = '', confirmText = 'OK', showCancel = true, onConfirm = null }) {
  const modal = document.getElementById('custom-modal');
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-message').textContent = message;
  const extraEl = document.getElementById('modal-extra-content');
  if (extraHtml) {
    extraEl.innerHTML = extraHtml;
    extraEl.classList.remove('hidden');
  } else {
    extraEl.innerHTML = '';
    extraEl.classList.add('hidden');
  }

  const confirmBtn = document.getElementById('modal-confirm-btn');
  const cancelBtn = document.getElementById('modal-cancel-btn');
  confirmBtn.textContent = confirmText;
  cancelBtn.style.display = showCancel ? 'inline-block' : 'none';

  modal.classList.remove('hidden');
  modal.classList.add('flex');

  const close = () => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  };

  cancelBtn.onclick = close;
  confirmBtn.onclick = () => {
    close();
    if (onConfirm) onConfirm();
  };
}

// =========================================================================
// 4. ビジネスロジック（登校判定・集計・検索フィルタ）
// =========================================================================
function getClassesForDate(dateStr, applySearch = false) {
  let list = appState.data.classes.filter(c => c.date === dateStr);
  if (applySearch && appState.searchQuery.trim() !== '') {
    const q = appState.searchQuery.trim().toLowerCase();
    list = list.filter(c => {
      const matchSubject = c.subject.toLowerCase().includes(q);
      const matchRoom = (c.room || '').toLowerCase().includes(q);
      const matchStudent = STUDENTS.some(s => s.name.toLowerCase().includes(q));
      return matchSubject || matchRoom || matchStudent;
    });
  }
  return list.sort((a, b) => a.period - b.period);
}

// 特定の生徒にとっての「ある日の登校判定」
// 戻り値: 'none' (授業なし) | 'online_ok' (すべてオンライン＝在宅OK) | 'go_school' (1つでも対面あり＝登校)
function evaluateDayStatusForStudent(dateStr, studentId) {
  const classes = getClassesForDate(dateStr, false);
  if (classes.length === 0) return 'none';

  let hasInPerson = false;
  for (const cls of classes) {
    const { effectiveMode } = resolveEnrollmentMode(cls, studentId);
    if (effectiveMode === 'in_person') {
      hasInPerson = true;
      break;
    }
  }
  return hasInPerson ? 'go_school' : 'online_ok';
}

// 表示中の月のサマリーを計算
function calculateMonthlySummary() {
  const prefix = `${appState.viewYear}-${String(appState.viewMonth).padStart(2, '0')}-`;
  const monthClasses = appState.data.classes.filter(c => c.date.startsWith(prefix));

  if (appState.mode === 'student') {
    const uniqueDates = [...new Set(monthClasses.map(c => c.date))];
    let goSchoolDays = 0;
    let onlineOkDays = 0;

    uniqueDates.forEach(d => {
      const status = evaluateDayStatusForStudent(d, appState.currentStudentId);
      if (status === 'go_school') goSchoolDays++;
      else if (status === 'online_ok') onlineOkDays++;
    });

    return { goSchoolDays, onlineOkDays, totalClasses: monthClasses.length };
  } else {
    // 先生モードサマリー
    let totalSlots = 0;
    let presentCount = 0;
    let inPersonTotal = 0;
    let onlineTotal = 0;

    monthClasses.forEach(cls => {
      STUDENTS.forEach(stu => {
        totalSlots++;
        const { effectiveMode } = resolveEnrollmentMode(cls, stu.id);
        const en = cls.enrollments[stu.id] || { attendance: 'unconfirmed' };
        if (effectiveMode === 'in_person') inPersonTotal++;
        else onlineTotal++;
        if (en.attendance === 'present' || en.attendance === 'late') presentCount++;
      });
    });

    return {
      totalClasses: monthClasses.length,
      inPersonTotal,
      onlineTotal,
      attendanceRate: totalSlots > 0 ? Math.round((presentCount / totalSlots) * 100) : 0
    };
  }
}

// =========================================================================
// 5. UIレンダリング関数
// =========================================================================
function renderAll() {
  renderHeaderAndSubheader();
  renderCalendarGrid();
  renderSidePanel();
}

// ヘッダー＆サブヘッダーの更新
function renderHeaderAndSubheader() {
  const isStudent = appState.mode === 'student';
  const currentStudent = STUDENTS.find(s => s.id === appState.currentStudentId) || STUDENTS[0];

  // サブタイトル
  const subtitleEl = document.getElementById('header-subtitle');
  if (isStudent) {
    subtitleEl.textContent = `生徒モード（${currentStudent.name}）：授業ごとに対面 / オンラインを選択`;
    subtitleEl.className = 'text-xs text-blue-600 font-medium mt-0.5';
  } else {
    subtitleEl.textContent = '先生モード：授業スケジュール登録・受講形態管理・出席確認';
    subtitleEl.className = 'text-xs text-indigo-600 font-medium mt-0.5';
  }

  // 年月表示
  document.getElementById('current-month-display').textContent = `${appState.viewYear}年 ${appState.viewMonth}月`;

  // モード切替ボタンスタイル
  const stuBtn = document.getElementById('mode-student-btn');
  const teaBtn = document.getElementById('mode-teacher-btn');
  const stuSelectorWrap = document.getElementById('student-selector-wrapper');

  if (isStudent) {
    stuBtn.className = 'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition flex items-center gap-1.5 bg-blue-600 text-white shadow-xs';
    teaBtn.className = 'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition flex items-center gap-1.5 text-slate-600 hover:text-slate-900';
    stuSelectorWrap.classList.remove('hidden');
  } else {
    stuBtn.className = 'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition flex items-center gap-1.5 text-slate-600 hover:text-slate-900';
    teaBtn.className = 'px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition flex items-center gap-1.5 bg-indigo-600 text-white shadow-xs';
    stuSelectorWrap.classList.add('hidden');
  }

  // サブヘッダーバッジと説明
  const badgeEl = document.getElementById('screen-badge');
  const instEl = document.getElementById('screen-instruction');
  if (isStudent) {
    badgeEl.textContent = '生徒画面';
    badgeEl.className = 'px-2.5 py-0.5 rounded-md font-bold text-xs bg-blue-600 text-white shadow-2xs shrink-0';
    instEl.innerHTML = '授業の<strong class="text-slate-800">4日前まで</strong>に「🏫 対面」か「💻 オンライン」を選択します（3日前以降はロックされ、未選択は自動対面）。';
  } else {
    badgeEl.textContent = '先生画面';
    badgeEl.className = 'px-2.5 py-0.5 rounded-md font-bold text-xs bg-indigo-600 text-white shadow-2xs shrink-0';
    instEl.textContent = '授業のセット、生徒ごとの受講形態（未選択・自動対面含む）の確認、出席チェックを行えます。';
  }

  // 基準日インプットの同期
  const simInput = document.getElementById('sim-date-input');
  if (simInput && simInput.value !== appState.referenceDate) {
    simInput.value = appState.referenceDate;
  }

  // 今月の予定サマリー
  const summary = calculateMonthlySummary();
  const summaryBox = document.getElementById('monthly-summary-box');
  if (isStudent) {
    summaryBox.innerHTML = `
      <span class="text-slate-500 font-medium">今月の予定:</span>
      <span class="font-bold text-rose-600 flex items-center gap-1">🏫 登校 ${summary.goSchoolDays}日</span>
      <span class="text-slate-300">|</span>
      <span class="font-bold text-blue-600 flex items-center gap-1">💻 在宅OK ${summary.onlineOkDays}日</span>
    `;
  } else {
    summaryBox.innerHTML = `
      <span class="text-slate-500 font-medium">今月の授業:</span>
      <span class="font-bold text-indigo-600">📚 全${summary.totalClasses}コマ</span>
      <span class="text-slate-300">|</span>
      <span class="font-bold text-emerald-600">✅ 出席率 ${summary.attendanceRate}%</span>
    `;
  }
}

// 月間カレンダー（月曜始まり）の描画
function renderCalendarGrid() {
  const grid = document.getElementById('calendar-days-grid');
  grid.innerHTML = '';

  const year = appState.viewYear;
  const month = appState.viewMonth;

  // 月初めの曜日（0:日, 1:月 ... 6:土）を月曜始まり（0:月 ... 6:日）に変換
  const firstDayRaw = new Date(year, month - 1, 1).getDay();
  const startDayIndex = (firstDayRaw + 6) % 7;

  const daysInMonth = new Date(year, month, 0).getDate();
  const prevMonthDays = new Date(year, month - 1, 0).getDate();

  // 合計セル数（35または42）
  const totalCells = Math.ceil((startDayIndex + daysInMonth) / 7) * 7;

  // シミュレーション基準日を「今日」として扱う
  const simTodayStr = appState.referenceDate;

  for (let i = 0; i < totalCells; i++) {
    let cellYear, cellMonth, cellDay, isCurrentMonth;

    if (i < startDayIndex) {
      // 前月
      cellMonth = month === 1 ? 12 : month - 1;
      cellYear = month === 1 ? year - 1 : year;
      cellDay = prevMonthDays - startDayIndex + i + 1;
      isCurrentMonth = false;
    } else if (i >= startDayIndex + daysInMonth) {
      // 次月
      cellMonth = month === 12 ? 1 : month + 1;
      cellYear = month === 12 ? year + 1 : year;
      cellDay = i - (startDayIndex + daysInMonth) + 1;
      isCurrentMonth = false;
    } else {
      // 当月
      cellYear = year;
      cellMonth = month;
      cellDay = i - startDayIndex + 1;
      isCurrentMonth = true;
    }

    const dateStr = formatDateStr(cellYear, cellMonth, cellDay);
    const dayOfWeekIndex = i % 7; // 0:月 ... 5:土, 6:日
    const holidayName = JAPAN_HOLIDAYS_2026[dateStr];
    const isSelected = dateStr === appState.selectedDate;
    const isToday = dateStr === simTodayStr;
    const cutoff = getCutoffInfo(dateStr);

    const classes = getClassesForDate(dateStr, true);
    const hasSearchMatch = appState.searchQuery.trim() !== '' && classes.length > 0;

    // セルのスタイル構築
    const cell = document.createElement('div');
    let cellClasses = 'calendar-cell p-1.5 sm:p-2 flex flex-col justify-between cursor-pointer relative group ';

    if (!isCurrentMonth) {
      cellClasses += 'bg-slate-50/70 text-slate-400 hover:bg-slate-100/70 ';
    } else if (isSelected) {
      cellClasses += 'bg-blue-50/30 ring-2 ring-inset ring-blue-500 z-10 ';
    } else {
      cellClasses += 'bg-white hover:bg-slate-50/90 ';
    }

    if (hasSearchMatch) {
      cellClasses += 'bg-amber-50/50 ';
    }

    cell.className = cellClasses;
    cell.onclick = () => {
      appState.selectedDate = dateStr;
      if (!isCurrentMonth) {
        appState.viewYear = cellYear;
        appState.viewMonth = cellMonth;
      }
      renderAll();
    };

    // 日付数字の色（土曜青・日曜/祝日赤）
    let numColor = 'text-slate-700';
    if (!isCurrentMonth) {
      numColor = dayOfWeekIndex === 5 ? 'text-blue-300' : (dayOfWeekIndex === 6 || holidayName ? 'text-rose-300' : 'text-slate-400');
    } else {
      if (dayOfWeekIndex === 6 || holidayName) numColor = 'text-rose-500';
      else if (dayOfWeekIndex === 5) numColor = 'text-blue-600';
    }

    // 上段：日付数字 ＋ 祝日名 ＋ ステータスバッジ
    let topBadgeHtml = '';
    if (classes.length > 0 && isCurrentMonth) {
      if (appState.mode === 'student') {
        const status = evaluateDayStatusForStudent(dateStr, appState.currentStudentId);
        const lockMark = cutoff.isLocked ? '🔒' : '';
        if (status === 'online_ok') {
          topBadgeHtml = `<span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-600 border border-blue-200/80 flex items-center gap-0.5 shrink-0">${lockMark}💻 <span class="hidden sm:inline">在宅OK</span></span>`;
        } else if (status === 'go_school') {
          topBadgeHtml = `<span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-200/80 flex items-center gap-0.5 shrink-0">${lockMark}🏫 <span class="hidden sm:inline">登校</span></span>`;
        }
      } else {
        // 先生モード時：授業コマ数と出席完了チェック
        const allConfirmed = classes.every(c => STUDENTS.every(s => (c.enrollments[s.id]?.attendance || 'unconfirmed') !== 'unconfirmed'));
        if (allConfirmed) {
          topBadgeHtml = `<span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">✅ 確認済</span>`;
        } else {
          topBadgeHtml = `<span class="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">${classes.length}コマ</span>`;
        }
      }
    }

    const dayNumBadge = isSelected
      ? `<span class="w-6 h-6 rounded-full bg-slate-800 text-white flex items-center justify-center text-xs font-bold shadow-2xs">${cellDay}</span>`
      : isToday
        ? `<span class="px-1.5 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center text-[11px] font-bold" title="現在の基準日">${cellDay}</span>`
        : `<span class="text-xs sm:text-sm font-bold ${numColor} px-1">${cellDay}</span>`;

    // 中段・下段：授業ピル一覧
    let classPillsHtml = '';
    if (classes.length > 0) {
      classPillsHtml = `<div class="mt-1.5 flex flex-col gap-1 overflow-hidden">`;
      classes.forEach(cls => {
        if (appState.mode === 'student') {
          const { effectiveMode, isUnselected } = resolveEnrollmentMode(cls, appState.currentStudentId);
          const isOnline = effectiveMode === 'online';
          const pillBg = isOnline
            ? 'bg-blue-50/90 text-blue-800 border-blue-200/70'
            : 'bg-rose-50/90 text-rose-800 border-rose-200/70';
          const modeIcon = isOnline ? '💻' : (isUnselected ? '🏫*' : '🏫');

          classPillsHtml += `
            <div class="px-1.5 py-0.5 rounded-md border text-[11px] font-medium flex items-center justify-between gap-1 truncate ${pillBg}">
              <span class="truncate"><span class="font-bold">${cls.period}限</span> ${cls.subject}</span>
              <span class="shrink-0 text-[10px]">${modeIcon}</span>
            </div>
          `;
        } else {
          // 先生モード：対面人数（未選択自動対面を含む）・オンライン人数を表示
          let inPersonCnt = 0;
          let onlineCnt = 0;
          STUDENTS.forEach(s => {
            const { effectiveMode } = resolveEnrollmentMode(cls, s.id);
            if (effectiveMode === 'in_person') inPersonCnt++;
            else onlineCnt++;
          });

          classPillsHtml += `
            <div class="px-1.5 py-0.5 rounded-md border border-indigo-100 bg-indigo-50/70 text-indigo-900 text-[11px] font-medium flex items-center justify-between gap-1 truncate">
              <span class="truncate"><span class="font-bold">${cls.period}限</span> ${cls.subject}</span>
              <span class="shrink-0 text-[10px] font-bold text-slate-600 bg-white/80 px-1 rounded">🏫${inPersonCnt} 💻${onlineCnt}</span>
            </div>
          `;
        }
      });
      classPillsHtml += `</div>`;
    }

    cell.innerHTML = `
      <div>
        <div class="flex items-center justify-between gap-1">
          <div class="flex items-center gap-1.5 min-w-0">
            ${dayNumBadge}
            ${holidayName ? `<span class="text-[10px] font-medium text-rose-500 truncate">${holidayName}</span>` : ''}
          </div>
          ${topBadgeHtml}
        </div>
        ${classPillsHtml}
      </div>
    `;

    grid.appendChild(cell);
  }
}

// 右側サイドパネルの描画
function renderSidePanel() {
  const dateStr = appState.selectedDate;
  const { year, month, day } = parseDateStr(dateStr);
  const weekday = getJapaneseWeekday(dateStr);
  const holidayName = JAPAN_HOLIDAYS_2026[dateStr];
  const isStudent = appState.mode === 'student';

  // 日付見出し更新
  const weekdayEl = document.getElementById('selected-weekday');
  weekdayEl.textContent = weekday;
  weekdayEl.className = `text-xs font-bold ${weekday === '日曜日' || holidayName ? 'text-rose-500' : (weekday === '土曜日' ? 'text-blue-600' : 'text-blue-600')}`;

  const holidayBadge = document.getElementById('selected-holiday-badge');
  if (holidayName) {
    holidayBadge.textContent = holidayName;
    holidayBadge.classList.remove('hidden');
  } else {
    holidayBadge.classList.add('hidden');
  }

  document.getElementById('selected-date-title').textContent = `${year}年${month}月${day}日`;

  // 先生モードの「授業をセット」ボタン表示制御
  const addBtn = document.getElementById('btn-toggle-add-class');
  const formCard = document.getElementById('add-class-form-card');
  if (isStudent) {
    addBtn.classList.add('hidden');
    formCard.classList.add('hidden');
  } else {
    addBtn.classList.remove('hidden');
  }

  const classes = getClassesForDate(dateStr, false);
  const studentBanner = document.getElementById('student-status-banner');
  const teacherBanner = document.getElementById('teacher-status-banner');
  const listContainer = document.getElementById('daily-classes-container');

  if (isStudent) {
    studentBanner.classList.remove('hidden');
    teacherBanner.classList.add('hidden');
    renderStudentDayBanner(studentBanner, dateStr, classes);
  } else {
    studentBanner.classList.add('hidden');
    teacherBanner.classList.remove('hidden');
    renderTeacherDayBanner(teacherBanner, dateStr, classes);
  }

  // 授業カード一覧の描画
  listContainer.innerHTML = '';
  if (classes.length === 0) {
    listContainer.innerHTML = `
      <div class="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center">
        <div class="text-3xl mb-2">📭</div>
        <p class="text-sm font-bold text-slate-700">この日の授業予定はありません</p>
        <p class="text-xs text-slate-500 mt-1">
          ${isStudent ? '先生が授業をセットするとここに表示されます。' : '右上の「＋ 授業をセット」から新しい授業を追加できます。'}
        </p>
      </div>
    `;
    return;
  }

  classes.forEach(cls => {
    if (isStudent) {
      listContainer.appendChild(createStudentClassCard(cls));
    } else {
      listContainer.appendChild(createTeacherClassCard(cls));
    }
  });
}

// 生徒モード用：登校判定バナー
function renderStudentDayBanner(container, dateStr, classes) {
  if (classes.length === 0) {
    container.className = 'rounded-2xl p-4 bg-white border border-slate-200 shadow-2xs';
    container.innerHTML = `
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center text-2xl">☕</div>
        <div>
          <span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-600">授業なし</span>
          <p class="text-sm font-bold text-slate-800 mt-1">登録されている授業はありません</p>
        </div>
      </div>
    `;
    return;
  }

  const dayStatus = evaluateDayStatusForStudent(dateStr, appState.currentStudentId);
  const hasSwitchable = classes.some(c => c.allowOnline);
  const cutoff = getCutoffInfo(dateStr);

  // 期限ステータスバーHTML
  let deadlineAlertHtml = '';
  if (cutoff.isLocked) {
    deadlineAlertHtml = `
      <div class="mt-3 px-3 py-2 rounded-xl bg-slate-800 text-white text-xs flex items-center justify-between gap-2">
        <span class="font-bold flex items-center gap-1.5">🔒 変更期限終了（3日前以降は変更不可）</span>
        <span class="text-[11px] text-slate-300 shrink-0">締切: ${cutoff.deadlineFormatted}</span>
      </div>
    `;
  } else {
    const urgencyText = cutoff.daysLeftToEdit === 1 ? '本日が変更締切日です！' : `変更期限まであと${cutoff.daysLeftToEdit}日`;
    deadlineAlertHtml = `
      <div class="mt-3 px-3 py-2 rounded-xl bg-white/90 border border-slate-200/80 text-xs flex items-center justify-between gap-2">
        <span class="font-semibold text-slate-700">⏰ 変更期限: <strong>${cutoff.deadlineFormatted}</strong>まで</span>
        <span class="px-2 py-0.5 rounded-md font-bold text-[11px] ${cutoff.daysLeftToEdit === 1 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-50 text-emerald-700'}">${urgencyText}</span>
      </div>
    `;
  }

  if (dayStatus === 'online_ok') {
    container.className = 'rounded-2xl p-4 bg-blue-50/70 border border-blue-200/90 shadow-2xs';
    container.innerHTML = `
      <div class="flex items-start gap-3.5">
        <div class="w-12 h-12 rounded-xl bg-white border border-blue-100 shadow-2xs flex items-center justify-center text-2xl shrink-0">💻</div>
        <div class="flex-1">
          <span class="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-blue-600 text-white shadow-2xs">登校不要・自宅オンラインOK</span>
          <h3 class="text-base font-bold text-slate-800 mt-1.5">すべての授業をオンラインで受講します</h3>
        </div>
      </div>
      ${deadlineAlertHtml}
      ${hasSwitchable && !cutoff.isLocked ? `
        <div class="mt-3 pt-3 border-t border-blue-200/60 flex items-center justify-between gap-2">
          <span class="text-xs font-semibold text-blue-700">切替可能な授業:</span>
          <button onclick="bulkSwitchStudentMode('${dateStr}', 'in_person')" class="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition active:scale-95">
            <span>🏫</span> 対面（登校）に切り替える
          </button>
        </div>
      ` : ''}
    `;
  } else {
    const allMandatory = classes.every(c => !c.allowOnline);
    const hasUnselectedAuto = classes.some(c => resolveEnrollmentMode(c, appState.currentStudentId).isUnselected);

    container.className = 'rounded-2xl p-4 bg-rose-50/80 border border-rose-200/90 shadow-2xs';
    container.innerHTML = `
      <div class="flex items-start gap-3.5">
        <div class="w-12 h-12 rounded-xl bg-white border border-rose-100 shadow-2xs flex items-center justify-center text-2xl shrink-0">🏫</div>
        <div class="flex-1">
          <span class="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-rose-600 text-white shadow-2xs">登校が必要です</span>
          <h3 class="text-base font-bold text-slate-800 mt-1.5">対面で受講する授業が含まれています</h3>
          ${allMandatory ? `<p class="text-xs text-rose-700 mt-0.5 font-medium">※この日は対面必須の授業のみ設定されています</p>` : ''}
          ${!allMandatory && hasUnselectedAuto ? `<p class="text-xs text-rose-700 mt-0.5 font-medium">※未選択の授業は自動的に「対面（登校）」扱いになります</p>` : ''}
        </div>
      </div>
      ${deadlineAlertHtml}
      ${hasSwitchable && !cutoff.isLocked ? `
        <div class="mt-3 pt-3 border-t border-rose-200/60 flex items-center justify-between gap-2">
          <span class="text-xs font-semibold text-rose-700">切替可能な授業:</span>
          <button onclick="bulkSwitchStudentMode('${dateStr}', 'online')" class="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition active:scale-95">
            <span>💻</span> すべてオンラインに切り替える
          </button>
        </div>
      ` : ''}
    `;
  }
}

// 先生モード用：その日のサマリーバナー
function renderTeacherDayBanner(container, dateStr, classes) {
  let totalInPerson = 0;
  let totalOnline = 0;
  classes.forEach(c => {
    STUDENTS.forEach(s => {
      const { effectiveMode } = resolveEnrollmentMode(c, s.id);
      if (effectiveMode === 'in_person') totalInPerson++;
      else totalOnline++;
    });
  });

  const cutoff = getCutoffInfo(dateStr);
  const lockBadge = cutoff.isLocked
    ? `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-800 text-white">🔒 生徒側選択ロック中（3日前以降）</span>`
    : `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">生徒側選択受付中（期限: ${cutoff.deadlineFormatted}）</span>`;

  container.innerHTML = `
    <div class="flex flex-col gap-2.5">
      <div class="flex items-center justify-between">
        <span class="text-xs font-bold text-indigo-600">👩‍🏫 先生用・日次管理パネル</span>
        ${lockBadge}
      </div>
      <div class="flex items-center justify-between">
        <p class="text-sm font-bold text-slate-800">登録授業数: ${classes.length}コマ</p>
        <div class="flex items-center gap-2 text-xs font-bold">
          <span class="px-2.5 py-1 rounded-xl bg-rose-50 text-rose-700 border border-rose-200">🏫 対面延べ ${totalInPerson}名</span>
          <span class="px-2.5 py-1 rounded-xl bg-blue-50 text-blue-700 border border-blue-200">💻 オンライン延べ ${totalOnline}名</span>
        </div>
      </div>
    </div>
  `;
}

// 生徒モード用：個別授業カード
function createStudentClassCard(cls) {
  const stuId = appState.currentStudentId;
  const enroll = cls.enrollments[stuId] || { mode: null, attendance: 'unconfirmed' };
  const { effectiveMode, isUnselected, isMandatoryInPerson } = resolveEnrollmentMode(cls, stuId);
  const isOnline = effectiveMode === 'online';
  const attInfo = ATTENDANCE_STATUS[enroll.attendance || 'unconfirmed'];
  const cutoff = getCutoffInfo(cls.date);

  const card = document.createElement('div');
  card.className = `bg-white border rounded-2xl p-4 shadow-2xs transition ${cutoff.isLocked ? 'border-slate-200 bg-slate-50/40' : 'border-slate-200/90 hover:border-blue-300'}`;

  // 対面 / オンライン切替スイッチまたはロック表示
  let toggleControlHtml = '';
  if (isMandatoryInPerson) {
    toggleControlHtml = `
      <div class="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-1 shrink-0">
        <span>🏫</span> 対面必須
      </div>
    `;
  } else if (cutoff.isLocked) {
    // 3日前以降：ロック状態（変更不可）
    toggleControlHtml = `
      <div class="flex flex-col items-end gap-1 shrink-0">
        <div class="bg-slate-100 p-1 rounded-xl flex items-center border border-slate-200 opacity-90 cursor-not-allowed" title="授業の3日前以降は変更できません">
          <span class="px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${!isOnline ? 'bg-rose-600 text-white shadow-2xs' : 'text-slate-400'}">
            <span>${!isOnline ? '🔒' : '🏫'}</span> 対面
          </span>
          <span class="px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${isOnline ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-400'}">
            <span>${isOnline ? '🔒' : '💻'}</span> オンライン
          </span>
        </div>
        ${isUnselected ? `<span class="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded">未選択のため自動対面確定</span>` : `<span class="text-[10px] font-semibold text-slate-500">🔒 変更期限終了</span>`}
      </div>
    `;
  } else {
    // 4日前まで：選択・変更可能
    toggleControlHtml = `
      <div class="flex flex-col items-end gap-1 shrink-0">
        <div class="bg-slate-100 p-1 rounded-xl flex items-center border border-slate-200/70">
          <button onclick="setStudentClassMode('${cls.id}', '${stuId}', 'in_person')"
            class="px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition ${!isOnline ? 'bg-rose-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'}">
            <span>🏫</span> 対面
          </button>
          <button onclick="setStudentClassMode('${cls.id}', '${stuId}', 'online')"
            class="px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition ${isOnline ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'}">
            <span>💻</span> オンライン
          </button>
        </div>
        ${isUnselected ? `<span class="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">未選択（期限経過で自動対面）</span>` : `<span class="text-[10px] font-semibold text-emerald-600">✓ 選択済み</span>`}
      </div>
    `;
  }

  card.innerHTML = `
    <div class="flex items-start justify-between gap-2">
      <div>
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-0.5 rounded-md bg-slate-800 text-white text-xs font-bold">${cls.period}限</span>
          <span class="text-xs font-medium text-slate-500 flex items-center gap-1">📍 ${cls.room || '教室未定'}</span>
        </div>
        <h4 class="text-base sm:text-lg font-bold text-slate-800 mt-2">${cls.subject}</h4>
      </div>
      ${toggleControlHtml}
    </div>

    <!-- 先生の出席確認ステータス表示 -->
    <div class="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
      <span class="text-slate-500 font-medium">先生の出席確認ステータス:</span>
      <span class="px-2.5 py-0.5 rounded-md border font-bold ${attInfo.badgeClass}">
        ${attInfo.icon} ${attInfo.label}
      </span>
    </div>
  `;
  return card;
}

// 先生モード用：個別授業カード（受講予定一覧＆出席確認コントロール）
function createTeacherClassCard(cls) {
  const card = document.createElement('div');
  card.className = 'bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs';

  // 受講人数カウント（未選択の自動対面も含めて集計）
  let inPersonCount = 0;
  let onlineCount = 0;
  STUDENTS.forEach(s => {
    const { effectiveMode } = resolveEnrollmentMode(cls, s.id);
    if (effectiveMode === 'in_person') inPersonCount++;
    else onlineCount++;
  });

  // 生徒ごとの行HTML
  let studentRowsHtml = '';
  STUDENTS.forEach(stu => {
    const en = cls.enrollments[stu.id] || { mode: null, attendance: 'unconfirmed' };
    const { effectiveMode, isUnselected } = resolveEnrollmentMode(cls, stu.id);
    const isOnline = effectiveMode === 'online';
    const att = en.attendance || 'unconfirmed';

    // 受講形態ラベル（未選択ならその旨も表示）
    let modeBadgeLabel = isOnline ? '💻 オンライン' : '🏫 対面';
    if (!isOnline && isUnselected && cls.allowOnline) {
      modeBadgeLabel = '🏫 対面 (未選択・自動)';
    }

    studentRowsHtml += `
      <div class="py-2.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <!-- 生徒名＆受講形態（先生側からは期限後も例外変更可能） -->
        <div class="flex items-center justify-between sm:justify-start gap-2">
          <div class="flex items-center gap-1.5">
            <span class="w-6 h-6 rounded-full bg-slate-100 text-slate-700 font-bold text-[11px] flex items-center justify-center">${stu.name.charAt(0)}</span>
            <span class="text-xs font-bold text-slate-800">${stu.name}</span>
          </div>

          ${cls.allowOnline ? `
            <button onclick="toggleStudentModeByTeacher('${cls.id}', '${stu.id}')" title="先生権限で受講形態を変更（期限後も可）"
              class="px-2 py-0.5 rounded-md text-[11px] font-bold border transition cursor-pointer ${isOnline ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100' : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'}">
              ${modeBadgeLabel} ⇄
            </button>
          ` : `
            <span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">🏫 対面必須</span>
          `}
        </div>

        <!-- 出席確認ボタン群 -->
        <div class="flex items-center gap-1 self-end sm:self-auto">
          <button onclick="setAttendance('${cls.id}', '${stu.id}', 'present')"
            class="px-2 py-1 rounded-lg text-[11px] font-bold border transition ${att === 'present' ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs' : 'bg-white text-slate-600 border-slate-200 hover:bg-emerald-50'}">
            ✅ 出席
          </button>
          <button onclick="setAttendance('${cls.id}', '${stu.id}', 'late')"
            class="px-2 py-1 rounded-lg text-[11px] font-bold border transition ${att === 'late' ? 'bg-amber-500 text-white border-amber-500 shadow-2xs' : 'bg-white text-slate-600 border-slate-200 hover:bg-amber-50'}">
            ⏰ 遅刻
          </button>
          <button onclick="setAttendance('${cls.id}', '${stu.id}', 'absent')"
            class="px-2 py-1 rounded-lg text-[11px] font-bold border transition ${att === 'absent' ? 'bg-rose-600 text-white border-rose-600 shadow-2xs' : 'bg-white text-slate-600 border-slate-200 hover:bg-rose-50'}">
            ❌ 欠席
          </button>
        </div>
      </div>
    `;
  });

  card.innerHTML = `
    <div class="flex items-start justify-between gap-2 mb-3">
      <div>
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-0.5 rounded-md bg-indigo-600 text-white text-xs font-bold">${cls.period}限</span>
          <span class="text-xs font-medium text-slate-500">📍 ${cls.room || '教室未定'}</span>
        </div>
        <h4 class="text-base sm:text-lg font-bold text-slate-800 mt-1.5">${cls.subject}</h4>
      </div>

      <div class="flex items-center gap-1.5">
        <button onclick="markAllPresent('${cls.id}')" class="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition" title="この授業の全員を出席にする">
          全員出席
        </button>
        <button onclick="deleteClass('${cls.id}')" class="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition" title="この授業を削除">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
        </button>
      </div>
    </div>

    <!-- 受講予定内訳バー -->
    <div class="bg-slate-50 rounded-xl px-3 py-2 mb-2 flex items-center justify-between text-xs font-bold">
      <span class="text-slate-600">生徒の受講予定・出席確認:</span>
      <div class="flex items-center gap-2">
        <span class="text-rose-600">🏫 対面: ${inPersonCount}名</span>
        <span class="text-slate-300">|</span>
        <span class="text-blue-600">💻 オンライン: ${onlineCount}名</span>
      </div>
    </div>

    <!-- 生徒リスト＆出席チェック -->
    <div>
      ${studentRowsHtml}
    </div>
  `;

  return card;
}

// =========================================================================
// 6. インタラクション・操作ハンドラ
// =========================================================================
// 生徒：個別授業の対面/オンライン切替（3日前以降はブロック）
window.setStudentClassMode = function(classId, studentId, newMode) {
  const cls = appState.data.classes.find(c => c.id === classId);
  if (!cls || !cls.allowOnline) return;

  const cutoff = getCutoffInfo(cls.date);
  if (cutoff.isLocked) {
    showToast('🔒 授業の3日前以降は変更できません（未選択は自動対面になります）', 'warning');
    return;
  }

  if (!cls.enrollments[studentId]) {
    cls.enrollments[studentId] = { mode: newMode, attendance: 'unconfirmed' };
  } else {
    cls.enrollments[studentId].mode = newMode;
  }

  saveData();
  renderAll();
  showToast(`${cls.period}限「${cls.subject}」を${newMode === 'online' ? '💻 オンライン' : '🏫 対面'}に変更しました`, 'info');
};

// 生徒：その日の切替可能な授業を一括変更（3日前以降はブロック）
window.bulkSwitchStudentMode = function(dateStr, targetMode) {
  const cutoff = getCutoffInfo(dateStr);
  if (cutoff.isLocked) {
    showToast('🔒 授業の3日前以降は変更できません', 'warning');
    return;
  }

  const classes = getClassesForDate(dateStr, false);
  const stuId = appState.currentStudentId;
  let changedCount = 0;

  classes.forEach(cls => {
    if (cls.allowOnline) {
      if (!cls.enrollments[stuId]) {
        cls.enrollments[stuId] = { mode: targetMode, attendance: 'unconfirmed' };
      } else {
        cls.enrollments[stuId].mode = targetMode;
      }
      changedCount++;
    }
  });

  if (changedCount > 0) {
    saveData();
    renderAll();
    showToast(targetMode === 'online' ? '切替可能な授業をすべてオンラインにしました' : '対面（登校）受講に切り替えました', 'success');
  }
};

// 先生：生徒の受講形態を代理でトグル切替（先生は期限後も変更可能）
window.toggleStudentModeByTeacher = function(classId, studentId) {
  const cls = appState.data.classes.find(c => c.id === classId);
  if (!cls || !cls.allowOnline) return;

  const { effectiveMode } = resolveEnrollmentMode(cls, studentId);
  const next = effectiveMode === 'online' ? 'in_person' : 'online';
  if (!cls.enrollments[studentId]) {
    cls.enrollments[studentId] = { mode: next, attendance: 'unconfirmed' };
  } else {
    cls.enrollments[studentId].mode = next;
  }

  saveData();
  renderAll();
  const stu = STUDENTS.find(s => s.id === studentId);
  showToast(`【先生操作】${stu?.name || '生徒'}の受講予定を「${next === 'online' ? 'オンライン' : '対面'}」に変更しました`, 'info');
};

// 先生：個別生徒の出席ステータス記録
window.setAttendance = function(classId, studentId, status) {
  const cls = appState.data.classes.find(c => c.id === classId);
  if (!cls) return;

  if (!cls.enrollments[studentId]) {
    cls.enrollments[studentId] = { mode: null, attendance: status };
  } else {
    // 同じボタンを再クリックしたら未確認に戻す
    cls.enrollments[studentId].attendance = cls.enrollments[studentId].attendance === status ? 'unconfirmed' : status;
  }

  saveData();
  renderAll();
};

// 先生：授業の全生徒を一括出席にする
window.markAllPresent = function(classId) {
  const cls = appState.data.classes.find(c => c.id === classId);
  if (!cls) return;

  STUDENTS.forEach(s => {
    if (!cls.enrollments[s.id]) {
      cls.enrollments[s.id] = { mode: null, attendance: 'present' };
    } else {
      cls.enrollments[s.id].attendance = 'present';
    }
  });

  saveData();
  renderAll();
  showToast(`「${cls.subject}」の全員を出席済みにしました`, 'success');
};

// 先生：授業削除
window.deleteClass = function(classId) {
  const cls = appState.data.classes.find(c => c.id === classId);
  if (!cls) return;

  openModal({
    title: '授業の削除確認',
    message: `${cls.date} ${cls.period}限「${cls.subject}」をカレンダーから削除しますか？`,
    confirmText: '削除する',
    onConfirm: () => {
      appState.data.classes = appState.data.classes.filter(c => c.id !== classId);
      saveData();
      renderAll();
      showToast('授業を削除しました', 'warning');
    }
  });
};

// =========================================================================
// 7. イベントリスナーの初期化
// =========================================================================
function initEventListeners() {
  // 生徒セレクトボックス生成
  const stuSelect = document.getElementById('student-select');
  STUDENTS.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = s.shortLabel;
    stuSelect.appendChild(opt);
  });
  stuSelect.value = appState.currentStudentId;
  stuSelect.addEventListener('change', (e) => {
    appState.currentStudentId = e.target.value;
    renderAll();
    const stu = STUDENTS.find(s => s.id === appState.currentStudentId);
    showToast(`${stu.name} のカレンダーに切り替えました`, 'info');
  });

  // モード切替
  document.getElementById('mode-student-btn').addEventListener('click', () => {
    if (appState.mode !== 'student') {
      appState.mode = 'student';
      renderAll();
    }
  });
  document.getElementById('mode-teacher-btn').addEventListener('click', () => {
    if (appState.mode !== 'teacher') {
      appState.mode = 'teacher';
      renderAll();
    }
  });

  // シミュレーション基準日コントロール
  const simDateInput = document.getElementById('sim-date-input');
  simDateInput.addEventListener('change', (e) => {
    if (e.target.value) {
      appState.referenceDate = e.target.value;
      const { year, month } = parseDateStr(appState.referenceDate);
      appState.viewYear = year;
      appState.viewMonth = month;
      renderAll();
      showToast(`基準日を ${appState.referenceDate} に変更しました`, 'info');
    }
  });

  document.getElementById('btn-sim-prev').addEventListener('click', () => {
    appState.referenceDate = addDaysToDateStr(appState.referenceDate, -1);
    simDateInput.value = appState.referenceDate;
    renderAll();
  });

  document.getElementById('btn-sim-next').addEventListener('click', () => {
    appState.referenceDate = addDaysToDateStr(appState.referenceDate, 1);
    simDateInput.value = appState.referenceDate;
    renderAll();
  });

  document.getElementById('btn-today').addEventListener('click', () => {
    const { year, month } = parseDateStr(appState.referenceDate);
    appState.viewYear = year;
    appState.viewMonth = month;
    appState.selectedDate = appState.referenceDate;
    renderAll();
    showToast(`基準日（${appState.referenceDate}）に移動しました`, 'info');
  });

  // 前月・次月移動
  document.getElementById('btn-prev-month').addEventListener('click', () => {
    if (appState.viewMonth === 1) {
      appState.viewYear--;
      appState.viewMonth = 12;
    } else {
      appState.viewMonth--;
    }
    renderAll();
  });

  document.getElementById('btn-next-month').addEventListener('click', () => {
    if (appState.viewMonth === 12) {
      appState.viewYear++;
      appState.viewMonth = 1;
    } else {
      appState.viewMonth++;
    }
    renderAll();
  });

  // 検索ボックス
  const searchInput = document.getElementById('search-input');
  const clearSearchBtn = document.getElementById('clear-search-btn');
  searchInput.addEventListener('input', (e) => {
    appState.searchQuery = e.target.value;
    if (appState.searchQuery) {
      clearSearchBtn.classList.remove('hidden');
    } else {
      clearSearchBtn.classList.add('hidden');
    }
    renderCalendarGrid();
  });
  clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    appState.searchQuery = '';
    clearSearchBtn.classList.add('hidden');
    renderCalendarGrid();
  });

  // 先生モード：授業追加フォーム開閉
  const formCard = document.getElementById('add-class-form-card');
  document.getElementById('btn-toggle-add-class').addEventListener('click', () => {
    formCard.classList.toggle('hidden');
    if (!formCard.classList.contains('hidden')) {
      document.getElementById('input-subject').focus();
    }
  });
  document.getElementById('btn-close-add-class').addEventListener('click', () => formCard.classList.add('hidden'));
  document.getElementById('btn-cancel-add-class').addEventListener('click', () => formCard.classList.add('hidden'));

  // 先生モード：新規授業保存（生徒の初期選択は null = 未選択・自動対面）
  document.getElementById('add-class-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const period = Number(document.getElementById('input-period').value);
    const subject = document.getElementById('input-subject').value.trim();
    const room = document.getElementById('input-room').value.trim();
    const allowOnline = document.getElementById('input-allow-online').value === 'true';

    if (!subject) return;

    // 全生徒の初期登録状態を生成（オンライン可の授業は未選択 null = 未選択時は自動対面）
    const enrollments = {};
    STUDENTS.forEach(s => {
      enrollments[s.id] = {
        mode: allowOnline ? null : 'in_person',
        attendance: 'unconfirmed'
      };
    });

    const newClass = {
      id: 'cls_' + Date.now(),
      date: appState.selectedDate,
      period,
      subject,
      room: room || (allowOnline ? '教室 / Zoom' : '指定教室'),
      allowOnline,
      enrollments
    };

    appState.data.classes.push(newClass);
    saveData();

    // フォームリセット
    document.getElementById('input-subject').value = '';
    document.getElementById('input-room').value = '';
    formCard.classList.add('hidden');

    renderAll();
    showToast(`${appState.selectedDate} ${period}限「${subject}」をセットしました`, 'success');
  });

  // 共有・保存（JSONクリップボードコピー）
  document.getElementById('btn-export').addEventListener('click', () => {
    const jsonStr = JSON.stringify(appState.data, null, 2);
    openModal({
      title: '予定・出席データの共有・保存',
      message: '現在のカレンダー登録状況と出席データをJSON形式でコピー・バックアップできます。',
      extraHtml: `<textarea id="export-textarea" readonly class="w-full h-32 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-700 focus:outline-none">${jsonStr}</textarea>`,
      confirmText: 'クリップボードにコピー',
      onConfirm: () => {
        const textarea = document.getElementById('export-textarea');
        if (textarea) {
          textarea.select();
          document.execCommand('copy');
          showToast('データをクリップボードにコピーしました', 'success');
        }
      }
    });
  });

  // 初期データにリセット
  document.getElementById('btn-reset').addEventListener('click', () => {
    openModal({
      title: '初期サンプルデータへリセット',
      message: 'すべての変更内容を破棄し、初期状態のサンプルデータ（基準日 2026-11-12）に戻しますか？',
      confirmText: 'リセットする',
      onConfirm: () => {
        appState.data = createInitialData();
        appState.referenceDate = DEFAULT_SIM_DATE;
        appState.viewYear = 2026;
        appState.viewMonth = 11;
        appState.selectedDate = '2026-11-16';
        saveData();
        renderAll();
        showToast('初期サンプルデータにリセットしました', 'info');
      }
    });
  });
}

// アプリ起動
window.addEventListener('DOMContentLoaded', () => {
  loadData();
  initEventListeners();
  renderAll();
});
