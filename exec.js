(function () {
  'use strict';
  const C = window.HR_CONFIG || {};
  const T = {
    en: {
      title: 'Executive Summary', branch: 'Riyadh Branch', portal: 'General Manager Portal . Secure Session',
      enter_title: 'Executive Summary', enter_sub: 'Enter the access password to view the branch overview.', password: 'Access password', open: 'Open summary',
      invalid: 'The password is not correct.', locked: 'Too many attempts. Please wait 15 minutes and try again.', not_set: 'Access is not set up yet. Ask HR to set the password.', err: 'Could not load the summary. Check the connection and try again.',
      updated: 'Last updated', refresh: 'Refresh', lock: 'Lock', signout: 'Sign out', viewer: 'Executive viewer',
      morning: 'Good morning', afternoon: 'Good afternoon', evening: 'Good evening', overview: 'Riyadh Branch Overview', authorized: 'Authorized access', cycle: 'Cycle',
      headcount: 'Headcount', headcount_s: 'Active staff in branch', on_leave: 'On leave today', on_leave_s: 'Approved leave', on_trip: 'On business trip', on_trip_s: 'Currently traveling', pending: 'Pending approvals', pending_s: '{n} awaiting the GM', attendance: 'Attendance', attendance_s: 'Present on working days this cycle',
      away: "Who's away", away_s: 'Next 30 days', leg_leave: 'Leave', leg_trip: 'Business trip', leg_pending: 'Awaiting approval', nobody: 'Nobody is away in the next 30 days.',
      tm_spend_m: 'Trip spend this month', tm_sar: 'SAR', tm_year: 'This year', tm_month: 'Spend this month', tm_n: '{n} trips', tm_adv: 'Advance', tm_note: 'Spend = settlement total of approved trips, or the advance when the settlement is not in yet.', trips_month: 'Business trips this month', trips_month_s: 'Destinations', per_diem_total: 'Per diem total', no_trips: 'No business trips this month.', intl: 'international',
      pipeline: 'Approvals pipeline', pipeline_s: 'Requests waiting at each step', hr: 'HR', reviewer: 'Review', manager: 'Manager', gm_action: 'GM action', n_pending: '{n} pending',
      contracts: 'Contracts ending in 90 days', contracts_s: '{n} contracts need a decision', no_contracts: 'No contracts ending in the next 90 days.', ends: 'Ends {d}', days_left: '{n} days left',
      dept: 'By department', department: 'Department', head: 'Headcount', leave_now: 'On leave', trips_now: 'On trip', violations: 'Violations (180d)', att: 'Attendance', payroll: 'Payroll',
      trend: 'Last 6 months', t_leave: 'Leave days', t_trips: 'Trip days', t_vio: 'Violations', days: 'days', unassigned: 'Unassigned',
      lk_annual: 'Annual leave', lk_sick: 'Sick leave', lk_emergency: 'Emergency leave', lk_unpaid: 'Unpaid leave', lk_business_trip: 'Business trip', lk_other: 'Leave', awaiting: 'awaiting approval', print: 'Print'
    },
    ar: {
      title: 'الملخص التنفيذي', branch: 'فرع الرياض', portal: 'بوابة المدير العام . جلسة آمنة',
      enter_title: 'الملخص التنفيذي', enter_sub: 'أدخل كلمة مرور الوصول لعرض نظرة عامة على الفرع.', password: 'كلمة مرور الوصول', open: 'عرض الملخص',
      invalid: 'كلمة المرور غير صحيحة.', locked: 'محاولات كثيرة. انتظر 15 دقيقة ثم حاول مرة أخرى.', not_set: 'لم يتم إعداد الوصول بعد. اطلب من الموارد البشرية تعيين كلمة المرور.', err: 'تعذر تحميل الملخص. تحقق من الاتصال وحاول مرة أخرى.',
      updated: 'آخر تحديث', refresh: 'تحديث', lock: 'قفل', signout: 'خروج', viewer: 'عرض تنفيذي',
      morning: 'صباح الخير', afternoon: 'مساء الخير', evening: 'مساء الخير', overview: 'نظرة عامة على فرع الرياض', authorized: 'وصول مصرح', cycle: 'الدورة',
      headcount: 'عدد الموظفين', headcount_s: 'الموظفون على رأس العمل', on_leave: 'في إجازة اليوم', on_leave_s: 'إجازات معتمدة', on_trip: 'في انتداب', on_trip_s: 'مسافرون حاليا', pending: 'موافقات معلقة', pending_s: '{n} بانتظار المدير العام', attendance: 'الحضور', attendance_s: 'نسبة الحضور في أيام العمل لهذه الدورة',
      away: 'الغائبون', away_s: 'الثلاثون يوما القادمة', leg_leave: 'إجازة', leg_trip: 'انتداب', leg_pending: 'بانتظار الموافقة', nobody: 'لا يوجد غياب خلال الثلاثين يوما القادمة.',
      tm_spend_m: 'مصروف الانتدابات هذا الشهر', tm_sar: 'ريال', tm_year: 'هذي السنة', tm_month: 'المصروف هذا الشهر', tm_n: '{n} انتداب', tm_adv: 'السلف', tm_note: 'المصروف = إجمالي تسوية الانتدابات المعتمدة، أو السلفة إذا التسوية ما وصلت للحين.', trips_month: 'انتدابات هذا الشهر', trips_month_s: 'الوجهات', per_diem_total: 'إجمالي البدلات', no_trips: 'لا توجد انتدابات هذا الشهر.', intl: 'خارجي',
      pipeline: 'مسار الموافقات', pipeline_s: 'الطلبات المنتظرة في كل مرحلة', hr: 'الموارد البشرية', reviewer: 'المراجعة', manager: 'المدير المباشر', gm_action: 'قرار المدير العام', n_pending: '{n} معلقة',
      contracts: 'عقود تنتهي خلال 90 يوما', contracts_s: '{n} عقود تحتاج قرار', no_contracts: 'لا توجد عقود تنتهي خلال 90 يوما.', ends: 'تنتهي {d}', days_left: 'باقي {n} يوم',
      dept: 'حسب القسم', department: 'القسم', head: 'العدد', leave_now: 'في إجازة', trips_now: 'في انتداب', violations: 'المخالفات (180 يوم)', att: 'الحضور', payroll: 'الرواتب',
      trend: 'آخر 6 أشهر', t_leave: 'أيام الإجازات', t_trips: 'أيام الانتداب', t_vio: 'المخالفات', days: 'يوم', unassigned: 'غير محدد',
      lk_annual: 'إجازة سنوية', lk_sick: 'إجازة مرضية', lk_emergency: 'إجازة اضطرارية', lk_unpaid: 'إجازة بدون راتب', lk_business_trip: 'انتداب', lk_other: 'إجازة', awaiting: 'بانتظار الموافقة', print: 'طباعة'
    },
    ja: {
      title: 'エグゼクティブサマリー', branch: 'リヤド支店', portal: 'ゼネラルマネージャー専用 . 安全なセッション',
      enter_title: 'エグゼクティブサマリー', enter_sub: '支店の概要を表示するにはアクセスパスワードを入力してください。', password: 'アクセスパスワード', open: 'サマリーを開く',
      invalid: 'パスワードが正しくありません。', locked: '試行回数が多すぎます。15分後に再度お試しください。', not_set: 'アクセスがまだ設定されていません。人事にパスワードの設定を依頼してください。', err: 'サマリーを読み込めませんでした。接続を確認して再度お試しください。',
      updated: '最終更新', refresh: '更新', lock: 'ロック', signout: 'サインアウト', viewer: 'エグゼクティブ閲覧',
      morning: 'おはようございます', afternoon: 'こんにちは', evening: 'こんばんは', overview: 'リヤド支店の概要', authorized: '認証済みアクセス', cycle: '期間',
      headcount: '従業員数', headcount_s: '在籍中の従業員', on_leave: '本日休暇中', on_leave_s: '承認済み休暇', on_trip: '出張中', on_trip_s: '現在移動中', pending: '承認待ち', pending_s: 'うちGM判断待ち {n}件', attendance: '出勤率', attendance_s: '今期の勤務日の出勤率',
      away: '不在予定', away_s: '今後30日間', leg_leave: '休暇', leg_trip: '出張', leg_pending: '承認待ち', nobody: '今後30日間に不在予定はありません。',
      tm_spend_m: '今月の出張費', tm_sar: 'SAR', tm_year: '今年', tm_month: '今月の出張費', tm_n: '{n}件', tm_adv: '前借', tm_note: '出張費＝承認済み出張の精算合計（未精算は前借額）。', trips_month: '今月の出張', trips_month_s: '行き先', per_diem_total: '日当合計', no_trips: '今月の出張はありません。', intl: '海外',
      pipeline: '承認パイプライン', pipeline_s: '各段階で待機中の申請', hr: '人事', reviewer: 'レビュー', manager: '上司', gm_action: 'GM判断', n_pending: '{n}件待ち',
      contracts: '90日以内に終了する契約', contracts_s: '{n}件の判断が必要', no_contracts: '90日以内に終了する契約はありません。', ends: '{d} 終了', days_left: '残り{n}日',
      dept: '部門別', department: '部門', head: '人数', leave_now: '休暇中', trips_now: '出張中', violations: '違反（180日）', att: '出勤率', payroll: '給与総額',
      trend: '過去6か月', t_leave: '休暇日数', t_trips: '出張日数', t_vio: '違反件数', days: '日', unassigned: '未設定',
      lk_annual: '年次休暇', lk_sick: '病気休暇', lk_emergency: '緊急休暇', lk_unpaid: '無給休暇', lk_business_trip: '出張', lk_other: '休暇', awaiting: '承認待ち', print: '印刷'
    }
  };
  Object.assign(T.en, { rk_title: 'Who takes the most', rk_sub: 'Top 10 employees by approved requests. Pick any type from the list.', rk_all_leave: 'All leave (no trips)', rk_p_year: 'This year', rk_p_12m: 'Last 12 months', rk_p_90d: 'Last 90 days', rk_by_days: 'By days', rk_by_n: 'By times', rk_days: 'days', rk_times: 'times', rk_none: 'Nothing for this choice', tr_k_line: '📈 Line', tr_k_bar: '📊 Bars', tr_title: 'Monthly trend', tr_sub: 'Approved requests per month, by start date', tr_last: 'Last {n} months', tr_both: 'Both', tr_leave: 'Leave', tr_trips: 'Business trips', tr_all_leave: 'All leave types', trips_n_intl: '{n} international', present: 'Present today', present_s: 'Not on leave or trip today', off_day: 'Weekend or holiday', requests: 'Leave and trip requests', requests_s: 'Search and filter every request', search_name: 'Search by name', all_types: 'All types', all_status: 'All statuses', f_from: 'From', f_to: 'To', showing: 'Showing {n} of {total}', st_pending_hr: 'With HR', st_pending_reviewer: 'With reviewer', st_pending_manager: 'With manager', st_pending_gm: 'With GM', st_approved: 'Approved', st_rejected: 'Rejected', st_cancelled: 'Cancelled', employee: 'Employee', type: 'Type', dates: 'Dates', status: 'Status', reset: 'Reset', none_found: 'No requests match' });
  Object.assign(T.ar, { rk_title: 'الأكثر إجازات', rk_sub: 'أعلى 10 موظفين في الطلبات المعتمدة. اختر أي نوع من القائمة.', rk_all_leave: 'كل الإجازات (بدون انتدابات)', rk_p_year: 'هذي السنة', rk_p_12m: 'آخر 12 شهر', rk_p_90d: 'آخر 90 يوم', rk_by_days: 'بالأيام', rk_by_n: 'بعدد المرات', rk_days: 'يوم', rk_times: 'مرة', rk_none: 'ما فيه شي لهذا الاختيار', tr_k_line: '📈 خط', tr_k_bar: '📊 أعمدة', tr_title: 'الاتجاه الشهري', tr_sub: 'عدد الطلبات المعتمدة لكل شهر حسب تاريخ البداية', tr_last: 'آخر {n} أشهر', tr_both: 'الاثنين', tr_leave: 'إجازات', tr_trips: 'انتدابات', tr_all_leave: 'كل أنواع الإجازات', trips_n_intl: '{n} خارجي', present: 'الحاضرين اليوم', present_s: 'غير المجازين أو المنتدبين اليوم', off_day: 'عطلة أو إجازة رسمية', requests: 'طلبات الإجازات والانتدابات', requests_s: 'ابحث وفلتر كل الطلبات', search_name: 'ابحث بالاسم', all_types: 'كل الأنواع', all_status: 'كل الحالات', f_from: 'من', f_to: 'إلى', showing: 'يعرض {n} من {total}', st_pending_hr: 'عند الموارد البشرية', st_pending_reviewer: 'عند المراجعة', st_pending_manager: 'عند المدير المباشر', st_pending_gm: 'عند المدير العام', st_approved: 'معتمد', st_rejected: 'مرفوض', st_cancelled: 'ملغى', employee: 'الموظف', type: 'النوع', dates: 'التاريخ', status: 'الحالة', reset: 'مسح', none_found: 'ما فيه طلبات مطابقة' });
  Object.assign(T.ja, { rk_title: '取得の多い従業員', rk_sub: '承認済み申請の上位10名。リストから種類を選べます。', rk_all_leave: 'すべての休暇（出張を除く）', rk_p_year: '今年', rk_p_12m: '直近12か月', rk_p_90d: '直近90日', rk_by_days: '日数順', rk_by_n: '回数順', rk_days: '日', rk_times: '回', rk_none: '該当なし', tr_k_line: '📈 折れ線', tr_k_bar: '📊 棒グラフ', tr_title: '月別の推移', tr_sub: '開始日ごとの月別承認件数', tr_last: '直近{n}か月', tr_both: '両方', tr_leave: '休暇', tr_trips: '出張', tr_all_leave: 'すべての休暇', trips_n_intl: '海外 {n}件', present: '本日の出勤', present_s: '本日休暇・出張でない人数', off_day: '週末または祝日', requests: '休暇・出張申請', requests_s: 'すべての申請を検索・絞り込み', search_name: '名前で検索', all_types: 'すべての種類', all_status: 'すべての状態', f_from: '開始', f_to: '終了', showing: '{total}件中{n}件', st_pending_hr: '人事確認中', st_pending_reviewer: 'レビュー中', st_pending_manager: '上司確認中', st_pending_gm: 'GM確認中', st_approved: '承認済み', st_rejected: '却下', st_cancelled: '取消', employee: '従業員', type: '種類', dates: '期間', status: '状態', reset: 'リセット', none_found: '該当する申請はありません' });
  let lang = localStorage.getItem('hr_lang') || C.DEFAULT_LANG || 'en';
  const linkKey = new URLSearchParams(location.search).get('k');
  const F = { q: '', type: '', st: '', from: '', to: '' };
  const TR = { months: 6, show: 'both', type: '', kind: 'line' };
  const RK = { type: 'sick', period: 'year', by: 'days' };
  function rankHtml(d) {
    const td = d.today;
    const from = RK.period === 'year' ? td.slice(0, 4) + '-01-01' : RK.period === '12m' ? addDays(td, -365) : addDays(td, -90);
    const list = (d.requests || []).filter((r) => r.status === 'approved' && r.start >= from && r.start <= td && (RK.type === '__leave' ? r.kind !== 'business_trip' && r.kind !== 'carry_over' : !RK.type || r.kind === RK.type));
    const agg = {};
    list.forEach((r) => { const k = r.name_en; agg[k] = agg[k] || { x: r, days: 0, n: 0 }; agg[k].days += Number(r.days) || 0; agg[k].n += 1; });
    const rows = Object.values(agg).sort((a, b) => b[RK.by] - a[RK.by] || b.n - a.n).slice(0, 10);
    if (!rows.length) return `<div class="x-empty">${t('rk_none')}</div>`;
    const max = Math.max(...rows.map((r) => r[RK.by]));
    const col = RK.type === 'business_trip' ? '#1F5FBF' : '#C8102E';
    return `<div class="x-rank">${rows.map((r, i) => `<div class="rk"><span class="rk-no ${i < 3 ? 'top' : ''}">${i + 1}</span><div class="rk-nm"><b>${esc(name(r.x))}</b><small>${esc(r.x.department || '')}</small></div><div class="rk-bar"><i style="width:${Math.max(4, Math.round((r[RK.by] / max) * 100))}%;background:${col}"></i></div><div class="rk-vl"><b>${r[RK.by]}</b><small>${RK.by === 'days' ? t('rk_days') : t('rk_times')}${RK.by === 'days' ? ' . ' + r.n + ' ' + t('rk_times') : ' . ' + r.days + ' ' + t('rk_days')}</small></div></div>`).join('')}</div>`;
  }
  function trendSvg(d) {
    const td = d.today;
    const ms = [];
    const base = parse(td.slice(0, 7) + '-01');
    for (let i = TR.months - 1; i >= 0; i--) { const x = new Date(base.getFullYear(), base.getMonth() - i, 1); ms.push(`${x.getFullYear()}-${pad(x.getMonth() + 1)}`); }
    const ok = (d.requests || []).filter((r) => r.status === 'approved');
    const cnt = (m, trip) => ok.filter((r) => r.start.slice(0, 7) === m && (trip ? r.kind === 'business_trip' : r.kind !== 'business_trip' && r.kind !== 'carry_over' && (!TR.type || r.kind === TR.type))).length;
    const series = [];
    if (TR.show !== 'trips') series.push({ k: 'leave', c: '#C8102E', v: ms.map((m) => cnt(m, false)) });
    if (TR.show !== 'leave') series.push({ k: 'trips', c: '#1F5FBF', v: ms.map((m) => cnt(m, true)) });
    const W = 1000, H = 260, L = 56, R = 56, T = 22, B = 38;
    const max = Math.max(2, ...series.flatMap((x) => x.v));
    const step = Math.ceil(max / 4);
    const top = step * 4;
    const rtl = lang === 'ar';
    const X0 = (i) => L + (ms.length === 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (ms.length - 1));
    const X = (i) => (rtl ? W - R - (X0(i) - L) : X0(i));
    const Y = (v) => T + (H - T - B) * (1 - v / top);
    let g = '';
    for (let k = 0; k <= 4; k++) { const v = step * k; g += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#ECEEF2"/><text x="${rtl ? W - R + 8 : L - 8}" y="${Y(v) + 4}" text-anchor="${rtl ? 'start' : 'end'}" font-size="12" fill="#9AA0AA">${v}</text>`; }
    if (TR.kind !== 'bar') ms.forEach((m, i) => (g += `<text x="${X(i)}" y="${H - 10}" text-anchor="middle" font-size="13" fill="#6B7280">${parse(m + '-01').toLocaleDateString(loc(), { month: 'short' })}${i === 0 || m.endsWith('-01') ? ' ' + m.slice(0, 4) : ''}</text>`));
    if (TR.kind === 'bar') {
      const slot = (W - L - R) / ms.length;
      const bw = Math.min(34, (slot * 0.7) / series.length);
      const X1 = (i) => { const c = L + slot * (i + 0.5); return rtl ? W - c : c; };
      ms.forEach((m, i) => (g += `<text x="${X1(i)}" y="${H - 10}" text-anchor="middle" font-size="13" fill="#6B7280">${parse(m + '-01').toLocaleDateString(loc(), { month: 'short' })}${i === 0 || m.endsWith('-01') ? ' ' + m.slice(0, 4) : ''}</text>`));
      series.forEach((s, k) => s.v.forEach((v, i) => {
        const off = (k - (series.length - 1) / 2) * (bw + 4) * (rtl ? -1 : 1);
        const x = X1(i) + off - bw / 2, y = Y(v), h = Math.max(0, Y(0) - y);
        g += `<rect x="${x}" y="${y}" width="${bw}" height="${h || 1.5}" rx="5" fill="${s.c}" opacity="${v ? 0.9 : 0.25}" data-tip="${esc(parse(ms[i] + '-01').toLocaleDateString(loc(), { month: 'long', year: 'numeric' }) + ': ' + v + ' ' + t('tr_' + s.k))}"/><text x="${x + bw / 2}" y="${y - 6}" text-anchor="middle" font-size="13" font-weight="700" fill="${s.c}">${v}</text>`;
      }));
    } else series.forEach((s) => {
      const pts = s.v.map((v, i) => `${X(i)},${Y(v)}`).join(' ');
      g += `<polyline points="${pts}" fill="none" stroke="${s.c}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
      s.v.forEach((v, i) => (g += `<circle cx="${X(i)}" cy="${Y(v)}" r="5" fill="#fff" stroke="${s.c}" stroke-width="2.6" data-tip="${esc(parse(ms[i] + '-01').toLocaleDateString(loc(), { month: 'long', year: 'numeric' }) + ': ' + v + ' ' + t('tr_' + s.k))}"/><text x="${X(i)}" y="${Y(v) - 10}" text-anchor="middle" font-size="13" font-weight="700" fill="${s.c}">${v}</text>`));
    });
    const tot = series.map((s) => `<span style="display:inline-flex;align-items:center;gap:6px;margin-inline-end:16px"><i style="width:14px;height:3px;border-radius:2px;background:${s.c};display:inline-block"></i>${t('tr_' + s.k)}: <b>${s.v.reduce((a, b) => a + b, 0)}</b></span>`).join('');
    return `<div style="font-size:13px;color:#3A3F4A;margin-bottom:6px">${tot}</div><svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;overflow:visible" role="img">${g}</svg>`;
  }
  const kindName = (k) => { const x = (data && data.leave_types || []).find((y) => y.code === k); return x ? (x[lang] || x.en) : t('lk_' + k); };
  const t = (k, v) => { let s = (T[lang] && T[lang][k]) || T.en[k] || k; if (v) Object.keys(v).forEach((x) => (s = s.split('{' + x + '}').join(v[x]))); return s; };
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const diff = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
  const loc = () => (lang === 'ar' ? 'ar-u-ca-gregory-nu-latn' : lang === 'ja' ? 'ja-JP' : 'en-GB');
  const fd = (s, o) => parse(s).toLocaleDateString(loc(), o || { day: 'numeric', month: 'short' });
  const money = (n) => (Number(n) || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
  const P = {
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    check: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    refresh: '<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
    printer: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>'
  };
  const ic = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

  let sb = null, data = null, pass = null, chart = 'leave', timer = null;

  const setLang = (l) => {
    lang = l;
    localStorage.setItem('hr_lang', l);
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    document.title = `${t('title')} | Marubeni`;
  };
  const langSel = () => `<div class="lang-sel">${['en', 'ja', 'ar'].map((l) => `<button data-lang="${l}" class="${lang === l ? 'on' : ''}">${{ en: 'EN', ja: '日本語', ar: 'عربي' }[l]}</button>`).join('')}</div>`;
  const bindLang = (redraw) => $$('[data-lang]').forEach((b) => (b.onclick = () => { setLang(b.dataset.lang); redraw(); }));
  const credit = () => { const c = C.CREDIT || ''; return typeof c === 'string' ? c : c[lang] || c.en || ''; };
  const name = (x) => (lang === 'ar' && x.name_ar ? x.name_ar : x.name_en);

  function login(msg) {
    clearInterval(timer);
    document.body.className = '';
    document.body.innerHTML = `<div class="x-login"><form class="x-login-card" id="xf">
      <div class="flex between" style="align-items:flex-start"><img src="marubeni-logo.png" alt="Marubeni">${langSel()}</div>
      <div class="x-lock">${ic('lock')}</div>
      <h2>${t('enter_title')}</h2><p>${t('enter_sub')}</p>
      ${msg ? `<div class="alert err">${esc(msg)}</div>` : ''}
      <div class="field mb"><label>${t('password')}</label><input class="input" type="password" id="xp" autocomplete="current-password" required></div>
      <button class="btn primary block" type="submit">${t('open')}</button>
    </form></div><div class="x-foot">${esc(credit())}</div>`;
    bindLang(() => login(msg));
    $('#xp').focus();
    $('#xf').onsubmit = async (e) => {
      e.preventDefault();
      const btn = $('button[type=submit]');
      btn.disabled = true;
      const ok = await load($('#xp').value);
      if (!ok) btn.disabled = false;
    };
  }

  if (!document.getElementById('xtmcss')) { const st = document.createElement('style'); st.id = 'xtmcss'; st.textContent = '.x-tm{display:grid;grid-template-columns:1fr 1fr;gap:10px}.x-tm>div{background:#F4F8FE;border:1px solid #E2ECFA;border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:2px;min-width:0}.x-tm span{font-size:12px;color:#5B6B85}.x-tm b{font-size:19px;color:#1F5FBF;line-height:1.35}.x-tm small{font-size:11.5px;color:#6B7280;line-height:1.4}.x-tm-n{font-size:11px;color:#9AA0AA;margin:8px 0 0;line-height:1.5}@media(min-width:1181px){.x-kpis{grid-template-columns:repeat(7,minmax(0,1fr))}}@media(max-width:420px){.x-tm{grid-template-columns:1fr}}'; document.head.appendChild(st); }
  async function load(p, quiet) {
    try {
      const { data: d, error } = await sb.rpc('exec_summary', { pass: p });
      if (error) throw error;
      if (d && d.error) {
        sessionStorage.removeItem('hr_exec');
        if (linkKey) { document.body.innerHTML = `<div class="x-login"><div class="x-login-card"><img src="marubeni-logo.png" alt="Marubeni"><h2>${t('enter_title')}</h2><p>${t('invalid')}</p></div></div>`; return false; }
        login(t(d.error === 'locked' ? 'locked' : 'invalid'));
        return false;
      }
      data = d;
      try { const tm = await sb.rpc('exec_trip_money', { pass: p }); data.tm = tm.data && !tm.data.error ? tm.data : null; } catch (e2) { data.tm = null; }
      pass = p;
      if (!linkKey) sessionStorage.setItem('hr_exec', btoa(unescape(encodeURIComponent(p))));
      render();
      clearInterval(timer);
      timer = setInterval(() => load(pass, true), 5 * 60 * 1000);
      return true;
    } catch (e) {
      console.error(e);
      if (!quiet) login(t('err'));
      return false;
    }
  }

  function render() {
    const d = data;
    const td = d.today;
    const mods = d.modules || {};
    const vioOn = mods.violations !== false, attOn = mods.attendance !== false;
    const away = d.away || [];
    const approved = away.filter((x) => x.status === 'approved');
    const now = approved.filter((x) => x.start <= td && x.end >= td);
    const leaveNow = now.filter((x) => x.kind !== 'business_trip');
    const tripNow = now.filter((x) => x.kind === 'business_trip');
    const p = d.pending || {};
    const gmN = (p.gm || 0) + (p.violations_gm || 0) + (p.letters_gm || 0);
    const pendAll = (p.hr || 0) + (p.reviewer || 0) + (p.manager || 0) + gmN;
    const rate = d.attendance && d.attendance.expected ? Math.round((d.attendance.present / d.attendance.expected) * 100) : null;
    const hr = new Date().getHours();
    const greet = hr < 12 ? t('morning') : hr < 17 ? t('afternoon') : t('evening');
    const upd = new Date(d.generated_at).toLocaleString(loc(), { dateStyle: 'medium', timeStyle: 'short' });

    // gantt
    const N = 30;
    const days = Array.from({ length: N }, (_, i) => addDays(td, i));
    const weekend = [5, 6];
    // back to back records of the same leave (for example one split at the balance date) show as one bar
    const joined = [];
    away.slice().sort((a, b) => (a.name_en + a.kind + a.status + a.start).localeCompare(b.name_en + b.kind + b.status + b.start)).forEach((x) => {
      const p = joined[joined.length - 1];
      if (p && p.name_en === x.name_en && p.kind === x.kind && p.status === x.status && x.start <= addDays(p.end, 1)) {
        if (x.end > p.end) p.end = x.end;
        p.days = Number(p.days || 0) + Number(x.days || 0);
      } else joined.push({ ...x });
    });
    const inRange = joined.filter((x) => x.end >= td && x.start <= days[N - 1]);
    const people = [];
    inRange.forEach((x) => { const k = x.name_en; if (!people.find((p2) => p2.k === k)) people.push({ k, x }); });
    let gantt = '';
    if (people.length) {
      let cells = `<div class="g-name" style="grid-row:1;grid-column:1"></div>`;
      days.forEach((ds, i) => {
        const dd = parse(ds);
        const showM = i === 0 || dd.getDate() === 1;
        cells += `<div class="g-day ${weekend.includes(dd.getDay()) ? 'we' : ''} ${i === 0 ? 'today' : ''}" style="grid-row:1;grid-column:${i + 2}"><small>${showM ? dd.toLocaleDateString(loc(), { month: 'short' }) : '&nbsp;'}</small>${dd.getDate()}</div>`;
      });
      people.forEach((pp, r) => {
        const row = r + 2;
        cells += `<div class="g-name" style="grid-row:${row};grid-column:1"><b>${esc(name(pp.x))}</b><span>${esc(pp.x.department || pp.x.title || '')}</span></div>`;
        days.forEach((ds, i) => (cells += `<div class="g-cell ${weekend.includes(parse(ds).getDay()) ? 'we' : ''}" style="grid-row:${row};grid-column:${i + 2}"></div>`));
        inRange.filter((x) => x.name_en === pp.k).forEach((x) => {
          const s = Math.max(0, diff(td, x.start)), e = Math.min(N - 1, diff(td, x.end));
          const cls = x.status !== 'approved' ? 'pending' : x.kind === 'business_trip' ? 'trip' : 'leave';
          const label = x.kind === 'business_trip' ? (x.destination || t('lk_business_trip')) : kindName(x.kind);
          const tip = `${name(x)}<br>${kindName(x.kind)}${x.destination ? ' . ' + esc(x.destination) : ''}<br>${fd(x.start)} - ${fd(x.end)} (${x.days} ${t('days')})${x.status !== 'approved' ? '<br>' + t('awaiting') : ''}`;
          cells += `<div class="g-bar ${cls}" style="grid-row:${row};grid-column:${s + 2} / ${e + 3}" data-tip="${esc(tip)}"><b>${x.start === x.end ? parse(x.start).getDate() : parse(x.start).getDate() + ' - ' + parse(x.end).getDate()}</b><span>${esc(label)}</span></div>`;
        });
      });
      gantt = `<div class="gantt"><div class="g-grid" style="grid-template-columns:190px repeat(${N}, minmax(30px,1fr))">${cells}</div></div>`;
    } else gantt = `<div class="x-empty">${t('nobody')}</div>`;

    const mon = td.slice(0, 7);
    const trips = away.filter((x) => x.kind === 'business_trip' && x.start.slice(0, 7) === mon);
    const contracts = d.contracts || [];
    const deps = d.departments || [];
    const months = d.leave_months || [];
    const seriesKey = chart === 'trips' ? 'trips' : chart === 'vio' ? 'violations' : 'leave';
    const vals = months.map((m) => Number(m[seriesKey]) || 0);
    const maxV = Math.max(1, ...vals);

    document.body.className = 'x-body';
    document.body.innerHTML = `
      <header class="x-top">
        <div class="x-brand"><img src="marubeni-logo.png" alt="Marubeni"><span>${t('branch')}</span></div>
        <div class="x-title"><b>${t('title')} . ${t('branch')}</b><span>${ic('lock')}${t('portal')}</span></div>
        <div class="x-grow"></div>
        ${langSel()}
        <button class="x-chip upd" id="xr" title="${t('refresh')}">${ic('refresh')}<span>${t('updated')}: ${esc(upd)}</span></button>
        <button class="x-chip" id="xpr" title="${t('print')}">${ic('printer')}</button>
        ${linkKey ? '' : `<button class="x-chip" id="xl" title="${t('lock')}">${ic('lock')}</button>
        <button class="x-chip" id="xo">${ic('out')}<span>${t('signout')}</span></button>`}
        <div class="x-user"><div class="avatar">GM</div><div><b>GM</b><span>${t('viewer')}</span></div></div>
      </header>
      <main class="x-wrap">
        <section class="x-hero">
          <div><h1>${greet}</h1><p>${parse(td).toLocaleDateString(loc(), { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} . ${t('overview')}</p></div>
          <span class="x-chip">${t('authorized')} . ${t('cycle')}: ${fd(d.cycle.start)} - ${fd(d.cycle.end, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
        </section>
        <section class="x-kpis">
          <button class="x-kpi" data-go="dept"><div class="ic ic-red">${ic('users')}</div><div class="l">${t('headcount')}</div><div class="v" data-count="${d.headcount}">0</div><div class="s">${t('headcount_s')}</div></button>
          <button class="x-kpi" data-go="away"><div class="ic ic-green">${ic('cal')}</div><div class="l">${t('on_leave')}</div><div class="v" data-count="${leaveNow.length}">0</div><div class="s">${t('on_leave_s')}</div></button>
          <button class="x-kpi" data-go="trips"><div class="ic ic-blue">${ic('plane')}</div><div class="l">${t('on_trip')}</div><div class="v" data-count="${tripNow.length}">0</div><div class="s">${t('on_trip_s')}</div></button>
          <button class="x-kpi" data-go="pipe"><div class="ic ic-red">${ic('inbox')}</div><div class="l">${t('pending')}</div><div class="v" data-count="${pendAll}">0</div><div class="s">${t('pending_s', { n: gmN })}</div></button>
          <button class="x-kpi" data-go="dept"><div class="ic ic-violet">${ic('check')}</div><div class="l">${t('present')}</div><div class="v" data-count="${d.present_today || 0}">0</div><div class="s">${d.workday_today === false ? t('off_day') : t('present_s')}</div></button>
          <button class="x-kpi" data-go="trips"><div class="ic ic-blue">${ic('plane')}</div><div class="l">${t('trips_month')}</div><div class="v" data-count="${d.trips_month.count}">0</div><div class="s">${t("trips_n_intl", { n: d.trips_month.international || 0 })}</div></button>
          ${d.tm ? `<button class="x-kpi" data-go="trips"><div class="ic ic-green">${ic('plane')}</div><div class="l">${t('tm_spend_m')}</div><div class="v">${money(d.tm.month.spend)}</div><div class="s">${t('tm_sar')} . ${t('tm_year')}: ${money(d.tm.year.spend)} (${d.tm.year.count})</div></button>` : ''}
        </section>

        <section class="x-card" id="away">
          <div class="x-card-h"><div><h3>${t('away')}</h3><p>${t('away_s')} (${fd(days[0])} - ${fd(days[N - 1], { day: 'numeric', month: 'short', year: 'numeric' })})</p></div>
            <div class="legend"><span><i class="lg-leave"></i>${t('leg_leave')}</span><span><i class="lg-trip"></i>${t('leg_trip')}</span><span><i class="lg-pending"></i>${t('leg_pending')}</span></div></div>
          <div class="x-card-b">${gantt}</div>
        </section>

        <section class="x-row3">
          <div class="x-card" id="trips"><div class="x-card-h"><div><h3>${t('trips_month')}</h3><p>${t('trips_month_s')} . ${parse(td).toLocaleDateString(loc(), { month: 'long', year: 'numeric' })}</p></div></div>
            ${d.tm ? `<div class="x-card-b" style="padding-bottom:0"><div class="x-tm"><div><span>${t('tm_month')}</span><b>${money(d.tm.month.spend)} ${t('tm_sar')}</b><small>${t('tm_n', { n: d.tm.month.count })} . ${t('tm_adv')}: ${money(d.tm.month.advance)}</small></div><div><span>${t('tm_year')}</span><b>${money(d.tm.year.spend)} ${t('tm_sar')}</b><small>${t('tm_n', { n: d.tm.year.count })} . ${t('tm_adv')}: ${money(d.tm.year.advance)}</small></div></div><p class="x-tm-n">${t('tm_note')}</p></div>` : ''}
            <div class="x-card-b">${trips.length ? `<div class="x-list">${trips.map((x) => `<div class="it"><b>${esc(name(x))}</b><span>${esc(x.destination || '')}${x.scope === 'international' ? ` <small style="display:inline">(${t('intl')})</small>` : ''} . ${fd(x.start)} - ${fd(x.end)}</span></div>`).join('')}</div>
              ` : `<div class="x-empty">${t('no_trips')}</div>`}</div></div>
          <div class="x-card" id="pipe"><div class="x-card-h"><div><h3>${t('pipeline')}</h3><p>${t('pipeline_s')}</p></div></div>
            <div class="x-card-b"><div class="pipe">
              <div class="st"><small>${t('hr')}</small><b>${p.hr || 0}</b></div>
              <div class="st"><small>${t('reviewer')}</small><b>${p.reviewer || 0}</b></div>
              ${p.manager ? `<div class="st"><small>${t('manager')}</small><b>${p.manager}</b></div>` : ''}
              ${gmN ? `<div class="st gm"><small>${t('gm_action')}</small><b>${t('n_pending', { n: gmN })}</b></div>` : ''}
            </div></div></div>
          <div class="x-card"><div class="x-card-h"><div><h3>${t('contracts')}</h3><p>${t('contracts_s', { n: contracts.length })}</p></div></div>
            <div class="x-card-b">${contracts.length ? `<div class="x-list">${contracts.map((c) => { const left = diff(td, c.end); return `<div class="it"><div><b>${esc(name(c))}</b><small>${t('ends', { d: fd(c.end, { day: 'numeric', month: 'short', year: 'numeric' }) })} . ${t('days_left', { n: left })}</small></div><span>${esc(c.title || '')}</span></div>`; }).join('')}</div>` : `<div class="x-empty">${t('no_contracts')}</div>`}</div></div>
        </section>

        <section class="x-row2">
          <div class="x-card" id="dept" style="grid-column:1/-1"><div class="x-card-h"><h3>${t('dept')}</h3></div>
            <div class="table-wrap"><table class="t" style="min-width:560px"><thead><tr><th>${t('department')}</th><th class="num">${t('head')}</th><th class="num">${t('leave_now')}</th><th class="num">${t('trips_now')}</th>${vioOn ? `<th class="num">${t('violations')}</th>` : ''}${attOn ? `<th class="num">${t('att')}</th>` : ''}</tr></thead><tbody>
            ${deps.map((x) => { const dn = x.name || ''; const ln = leaveNow.filter((a) => (a.department || '') === dn).length; const tn = tripNow.filter((a) => (a.department || '') === dn).length; const ar = x.expected ? Math.round((x.present / x.expected) * 100) : null; return `<tr><td>${esc(dn || t('unassigned'))}</td><td class="num">${x.n}</td><td class="num">${ln}</td><td class="num">${tn}</td>${vioOn ? `<td class="num">${x.violations || 0}</td>` : ''}${attOn ? `<td class="num">${ar == null ? '-' : `<span class="badge ${ar >= 95 ? 'b-green' : ar >= 85 ? 'b-amber' : 'b-red'}">${ar}%</span>`}</td>` : ''}</tr>`; }).join('')}
            </tbody></table></div></div>
          <div class="x-card" id="trend" style="grid-column:1/-1"><div class="x-card-h"><div><h3>${t('tr_title')}</h3><p>${t('tr_sub')}</p></div></div>
            <div class="x-filters" style="padding-top:0">
              <select class="input" id="tr-m">${[3, 6, 12].map((n) => `<option value="${n}" ${TR.months === n ? 'selected' : ''}>${t('tr_last', { n })}</option>`).join('')}</select>
              <div class="x-seg">${['both', 'leave', 'trips'].map((k) => `<button data-tr="${k}" class="${TR.show === k ? 'on' : ''}">${t('tr_' + k)}</button>`).join('')}</div>
              <div class="x-seg">${['line', 'bar'].map((k) => `<button data-trk="${k}" class="${TR.kind === k ? 'on' : ''}">${t('tr_k_' + k)}</button>`).join('')}</div>
              <select class="input" id="tr-t"><option value="">${t('tr_all_leave')}</option>${(d.leave_types || []).filter((x) => x.code !== 'business_trip' && x.code !== 'carry_over').map((x) => `<option value="${esc(x.code)}" ${TR.type === x.code ? 'selected' : ''}>${esc(x[lang] || x.en)}</option>`).join('')}</select>
            </div>
            <div class="x-card-b">${trendSvg(d)}</div></div>
        </section>
        <section class="x-card" id="rank"><div class="x-card-h"><div><h3>${t('rk_title')}</h3><p>${t('rk_sub')}</p></div></div>
          <div class="x-filters" style="padding-top:0">
            <select class="input" id="rk-t"><option value="__leave" ${RK.type === '__leave' ? 'selected' : ''}>${t('rk_all_leave')}</option>${(d.leave_types || []).map((x) => `<option value="${esc(x.code)}" ${RK.type === x.code ? 'selected' : ''}>${esc(x[lang] || x.en)}</option>`).join('')}</select>
            <select class="input" id="rk-p">${['year', '12m', '90d'].map((k) => `<option value="${k}" ${RK.period === k ? 'selected' : ''}>${t('rk_p_' + k)}</option>`).join('')}</select>
            <div class="x-seg">${['days', 'n'].map((k) => `<button data-rkb="${k}" class="${RK.by === k ? 'on' : ''}">${t('rk_by_' + k)}</button>`).join('')}</div>
          </div>
          <div class="x-card-b">${rankHtml(d)}</div>
        </section>
        <section class="x-card" id="reqs"><div class="x-card-h"><div><h3>${t('requests')}</h3><p>${t('requests_s')}</p></div><span class="x-pill" id="rq-n"></span></div>
          <div class="x-filters">
            <input class="input" id="rq-q" placeholder="${t('search_name')}" value="${esc(F.q)}">
            <select class="input" id="rq-t"><option value="">${t('all_types')}</option>${(d.leave_types || []).map((x) => `<option value="${esc(x.code)}" ${F.type === x.code ? 'selected' : ''}>${esc(x[lang] || x.en)}</option>`).join('')}</select>
            <select class="input" id="rq-s"><option value="">${t('all_status')}</option>${['pending_hr', 'pending_reviewer', 'pending_gm', 'approved', 'rejected', 'cancelled'].map((k) => `<option value="${k}" ${F.st === k ? 'selected' : ''}>${t('st_' + k)}</option>`).join('')}</select>
            <label>${t('f_from')} <input class="input" type="date" id="rq-f" value="${F.from}"></label>
            <label>${t('f_to')} <input class="input" type="date" id="rq-e" value="${F.to}"></label>
            <button class="x-chip" id="rq-r">${t('reset')}</button>
          </div>
          <div class="table-wrap"><table class="t" style="min-width:720px"><thead><tr><th>${t('employee')}</th><th>${t('type')}</th><th>${t('dates')}</th><th class="num">${t('days')}</th><th>${t('status')}</th></tr></thead><tbody id="rq-b"></tbody></table></div>
        </section>
      </main>
      <div class="x-foot">${esc(credit())}</div>`;

    const all = d.requests || [];
    const stCls = (x) => (x === 'approved' ? 'b-green' : x === 'rejected' ? 'b-red' : x === 'cancelled' ? 'b-grey' : 'b-amber');
    const norm = (x) => String(x || '').toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
    const drawReq = () => {
      const q = norm(F.q);
      const list = all.filter((x) => (!q || norm(x.name_en + ' ' + (x.name_ar || '') + ' ' + (x.department || '')).includes(q)) && (!F.type || x.kind === F.type) && (!F.st || x.status === F.st) && (!F.from || x.end >= F.from) && (!F.to || x.start <= F.to));
      $('#rq-n').textContent = t('showing', { n: list.length, total: all.length });
      $('#rq-b').innerHTML = list.length ? list.map((x) => `<tr><td><b>${esc(name(x))}</b><div class="small muted">${esc(x.department || '')}</div></td><td>${esc(kindName(x.kind))}${x.destination ? `<div class="small muted">${esc(x.destination)}</div>` : ''}</td><td>${fd(x.start, { day: 'numeric', month: 'short', year: 'numeric' })} - ${fd(x.end, { day: 'numeric', month: 'short', year: 'numeric' })}</td><td class="num">${x.days}</td><td><span class="badge ${stCls(x.status)}">${t('st_' + x.status)}</span></td></tr>`).join('') : `<tr><td colspan="5"><div class="x-empty">${t('none_found')}</div></td></tr>`;
    };
    $('#rq-q').oninput = (e) => { F.q = e.target.value; drawReq(); };
    $('#rq-t').onchange = (e) => { F.type = e.target.value; drawReq(); };
    $('#rq-s').onchange = (e) => { F.st = e.target.value; drawReq(); };
    $('#rq-f').onchange = (e) => { F.from = e.target.value; drawReq(); };
    $('#rq-e').onchange = (e) => { F.to = e.target.value; drawReq(); };
    $('#rq-r').onclick = () => { Object.assign(F, { q: '', type: '', st: '', from: '', to: '' }); render(); };
    drawReq();
    bindLang(render);
    $('#xr').onclick = () => load(pass);
    $('#xpr').onclick = () => window.print();
    if ($('#xl')) { $('#xl').onclick = () => { sessionStorage.removeItem('hr_exec'); data = null; pass = null; login(); }; $('#xo').onclick = $('#xl').onclick; }
    $$('[data-go]').forEach((b) => (b.onclick = () => { const el = document.getElementById(b.dataset.go); el && el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }));
    $$('[data-tr]').forEach((b) => (b.onclick = () => { TR.show = b.dataset.tr; render(); setTimeout(() => { const el = document.getElementById('trend'); el && el.scrollIntoView({ block: 'center' }); }, 30); }));
    $$('[data-trk]').forEach((b) => (b.onclick = () => { TR.kind = b.dataset.trk; render(); setTimeout(() => document.getElementById('trend').scrollIntoView({ block: 'center' }), 30); }));
    const goRank = () => { render(); setTimeout(() => document.getElementById('rank').scrollIntoView({ block: 'center' }), 30); };
    $('#rk-t').onchange = (e) => { RK.type = e.target.value; goRank(); };
    $('#rk-p').onchange = (e) => { RK.period = e.target.value; goRank(); };
    $$('[data-rkb]').forEach((b) => (b.onclick = () => { RK.by = b.dataset.rkb; goRank(); }));
    $('#tr-m').onchange = (e) => { TR.months = +e.target.value; render(); setTimeout(() => document.getElementById('trend').scrollIntoView({ block: 'center' }), 30); };
    $('#tr-t').onchange = (e) => { TR.type = e.target.value; render(); setTimeout(() => document.getElementById('trend').scrollIntoView({ block: 'center' }), 30); };
    $$('[data-count]').forEach((el) => {
      const to = Number(el.dataset.count) || 0;
      const st = performance.now();
      const step = (now2) => { const k = Math.min(1, (now2 - st) / 700); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))).toLocaleString('en-US'); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    let tip = null;
    $$('[data-tip]').forEach((el) => {
      el.onmouseenter = () => { tip = document.createElement('div'); tip.className = 'x-tip'; tip.innerHTML = el.dataset.tip; document.body.appendChild(tip); };
      el.onmousemove = (e) => { if (tip) { tip.style.left = Math.min(window.innerWidth - 270, e.clientX + 12) + 'px'; tip.style.top = e.clientY + 14 + 'px'; } };
      el.onmouseleave = () => { tip && tip.remove(); tip = null; };
    });
  }

  window.HRX = {
    start() {
      setLang(lang);
      if (!window.supabase || /YOUR-/.test((C.SUPABASE_URL || '') + (C.SUPABASE_ANON_KEY || ''))) {
        document.body.innerHTML = `<div class="x-login"><div class="x-login-card"><img src="marubeni-logo.png" alt="Marubeni"><h2>${t('enter_title')}</h2><p>${t('not_set')}</p></div></div>`;
        return;
      }
      sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, { auth: { persistSession: false } });
      if (linkKey) { load(linkKey); return; }
      const saved = sessionStorage.getItem('hr_exec');
      if (saved) { try { load(decodeURIComponent(escape(atob(saved)))); return; } catch (e) { /* ignore */ } }
      login();
    }
  };
})();
