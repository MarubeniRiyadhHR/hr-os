(function () {
  'use strict';
  const HR = window.HR;
  const { S, t, esc, ic, $, $$, q } = HR;

  const who = (e, sub) =>
    `<div class="who"><div class="avatar">${esc(HR.initials(e ? e.full_name_en : '?'))}</div><div class="n"><b>${esc(HR.ename(e))}</b><span>${esc(sub != null ? sub : (e && e.job_title) || '')}</span></div></div>`;
  HR.who = who;

  const empOptions = (sel, opts = {}) =>
    (opts.blank ? `<option value="">${esc(opts.blank)}</option>` : '') +
    S.emps
      .filter((e) => opts.all || e.status !== 'terminated' || e.id === sel)
      .map((e) => `<option value="${e.id}" ${e.id === sel ? 'selected' : ''}>${esc(HR.ename(e))}${e.emp_no ? ' (' + esc(e.emp_no) + ')' : ''}</option>`)
      .join('');
  HR.empOptions = empOptions;

  const vtOptions = (sel) => S.vtypes.filter((v) => v.active || v.code === Number(sel)).map((v) => `<option value="${v.code}" ${v.code === Number(sel) ? 'selected' : ''}>${v.code} . ${esc(HR.vtName(v.code))}</option>`).join('');
  HR.vtOptions = vtOptions;

  const kpi = (label, value, sub, icon, tone) =>
    `<div class="card kpi ${tone || 'red'}"><div class="ic">${ic(icon)}</div><div class="l">${esc(label)}</div><div class="v">${value}</div>${sub ? `<div class="s">${sub}</div>` : ''}</div>`;
  HR.kpi = kpi;

  // ======================================================== attention feed
  HR.attention = () => {
    const out = [];
    const td = HR.today();
    S.emps.filter((e) => e.status !== 'terminated' && e.contract_end).forEach((e) => {
      const left = HR.contractLeft(e);
      if (left <= 90) out.push({ tone: left < 0 ? 'red' : left <= 60 ? 'amber' : 'blue', icon: 'briefcase', title: t('att_contract', { name: HR.ename(e) }), sub: left < 0 ? t('overdue_by', { n: -left }) : t('contract_in', { n: left, d: HR.fmtDate(e.contract_end) }), date: e.contract_end, go: 'employees' });
    });
    (S.data.violations || []).forEach((v) => {
      const dl = HR.vioDeadline(v);
      if (!dl) return;
      const left = HR.diffDays(td, dl.date);
      if (left <= 10) out.push({ tone: left < 0 ? 'red' : 'amber', icon: 'alert', title: t(dl.kind === 'inv' ? 'att_inv' : 'att_pen', { name: HR.empName(v.employee_id) }), sub: `${HR.vtName(v.code)} . ${left < 0 ? t('overdue_by', { n: -left }) : t('days_left', { n: left })}`, date: dl.date, go: 'violations' });
    });
    (S.data.letters || []).filter((l) => ['delivered', 'refused'].includes(l.status) && l.delivered_on).forEach((l) => {
      const end = HR.addDaysSkipHolidays(l.delivered_on, 30);
      const left = HR.diffDays(td, end);
      if (left >= 0 && left <= 30) out.push({ tone: 'grey', icon: 'file', title: t('att_appeal', { name: HR.empName(l.employee_id) }), sub: t('appeal_until', { d: HR.fmtDate(end) }), date: end, go: 'letters' });
    });
    (S.data.leaves || []).filter(HR.canActLeave).forEach((r) => out.push({ tone: 'amber', icon: 'calendar', title: t('att_leave', { name: HR.empName(r.employee_id) }), sub: `${HR.kindLabel(r.kind)} . ${HR.fmtDate(r.start_date)}`, date: r.start_date, go: 'manager' }));
    if (HR.can.hr()) (S.data.documents || []).filter((d) => d.status === 'submitted').forEach((d) => out.push({ tone: 'blue', icon: 'folder', title: t('att_doc', { name: HR.empName(d.employee_id) }), sub: d.title, date: d.created_at.slice(0, 10), go: 'documents' }));
    (S.data.documents || []).filter((d) => d.expires_on && HR.diffDays(td, d.expires_on) <= 30).forEach((d) => out.push({ tone: 'amber', icon: 'folder', title: t('att_doc_exp', { name: HR.empName(d.employee_id) }), sub: `${d.title} . ${HR.fmtDate(d.expires_on)}`, date: d.expires_on, go: 'documents' }));
    const rank = { red: 0, amber: 1, blue: 2, grey: 3 };
    return out.sort((a, b) => rank[a.tone] - rank[b.tone] || (a.date < b.date ? -1 : 1));
  };
  const attentionList = (items, max) =>
    items.length
      ? `<div class="list">${items
          .slice(0, max || 8)
          .map((a) => `<div class="li"><div class="dot b-${a.tone}">${ic(a.icon)}</div><div class="tx"><b>${esc(a.title)}</b><span>${esc(a.sub)}</span></div><div class="act"><button class="btn sm ghost" onclick="HR.go('${a.go}')">${ic(S.lang === 'ar' ? 'left' : 'right')}</button></div></div>`)
          .join('')}</div>`
      : HR.empty(t('all_clear'), 'check');
  HR.attentionList = attentionList;

  // ======================================================== EXECUTIVE SUMMARY
  HR.views.exec = async (v) => {
    await HR.need('violations', 'leaves', 'letters', 'documents');
    const attOn = HR.modOn('attendance'), vioOn = HR.modOn('violations');
    const td = HR.today();
    const cyc = HR.cycleOf(td);
    const att = attOn ? await HR.attendance(cyc.start, td) : [];
    const active = S.emps.filter((e) => e.status !== 'terminated');
    const payroll = active.reduce((a, e) => a + HR.wage(e).total, 0);

    const recBy = {};
    att.forEach((r) => (recBy[r.employee_id + '|' + r.work_date] = r));
    const depStat = {};
    let expected = 0, present = 0, lateDays = 0;
    const lateEmp = new Set();
    active.forEach((e) => {
      const k = e.department || t('unassigned');
      depStat[k] = depStat[k] || { n: 0, pay: 0, exp: 0, pres: 0, vio: 0 };
      depStat[k].n++;
      depStat[k].pay += HR.wage(e).total;
      if (!attOn) return;
      const lv = HR.leaveDaySet(e.id);
      HR.datesIn(cyc.start, HR.addDays(td, -1)).forEach((d) => {
        if (!HR.isWorkday(d) || lv.has(d) || (e.hire_date && d < e.hire_date)) return;
        expected++; depStat[k].exp++;
        const info = HR.dayInfo(d, recBy[e.id + '|' + d], false);
        if (!['absent', 'remote_noreport', 'missing_in'].includes(info.k)) { present++; depStat[k].pres++; }
        if (info.late) { lateDays++; lateEmp.add(e.id); }
      });
    });
    const rate = expected ? Math.round((present / expected) * 100) : 100;

    const vios = vioOn ? S.data.violations.filter((x) => x.status !== 'cancelled') : [];
    vios.filter((x) => HR.diffDays(x.date_from, td) <= 180).forEach((x) => { const e = HR.emp(x.employee_id); if (e) { const k = e.department || t('unassigned'); if (depStat[k]) depStat[k].vio++; } });
    const inCycle = vios.filter((x) => x.date_from >= cyc.start && x.date_from <= cyc.end);
    const ded = inCycle.reduce((a, x) => a + (+x.fine_amount || 0) + (+x.wage_deduction || 0), 0);

    const L = S.data.leaves;
    const pendingLeave = L.filter((r) => r.status.startsWith('pending'));
    const pendingAll = pendingLeave.length + vios.filter((x) => ['review', 'gm'].includes(x.status)).length + (HR.modOn('letters') ? S.data.letters.filter((l) => ['review', 'gm'].includes(l.status)).length : 0);
    const waitingGM = L.filter((r) => r.status === 'pending_gm').length + vios.filter((x) => x.status === 'gm').length + (HR.modOn('letters') ? S.data.letters.filter((l) => l.status === 'gm').length : 0);
    const contracts90 = active.filter((e) => e.contract_end && HR.contractLeft(e) <= 90);
    const away = L.filter((r) => r.status === 'approved' && r.start_date <= td && r.end_date >= td);
    const awayLeave = away.filter((r) => r.kind !== 'business_trip');
    const awayTrip = away.filter((r) => r.kind === 'business_trip');
    const mon = td.slice(0, 7);
    const tripsMonth = L.filter((r) => r.kind === 'business_trip' && r.status !== 'rejected' && r.status !== 'cancelled' && r.start_date.slice(0, 7) === mon);
    const perDiemMonth = tripsMonth.reduce((a, r) => a + (+r.per_diem || 0), 0);
    const yr = td.slice(0, 4);
    const leaveDaysYear = L.filter((r) => r.status === 'approved' && r.kind !== 'business_trip' && r.start_date.slice(0, 4) === yr).reduce((a, r) => a + (+r.days || 0), 0);
    const upcoming = L.filter((r) => r.status === 'approved' && r.end_date >= td && r.start_date <= HR.addDays(td, 30)).sort((a, b) => (a.start_date < b.start_date ? -1 : 1));

    const months = [];
    const d0 = new Date();
    for (let i = 5; i >= 0; i--) { const d = new Date(d0.getFullYear(), d0.getMonth() - i, 1); months.push(`${d.getFullYear()}-${HR.pad(d.getMonth() + 1)}`); }
    const trendV = months.map((m) => vios.filter((x) => x.date_from.slice(0, 7) === m).length);
    const trendL = months.map((m) => L.filter((r) => r.status === 'approved' && r.start_date.slice(0, 7) === m).reduce((a, r) => a + (+r.days || 0), 0));
    const trend = vioOn ? trendV : trendL;
    const maxT = Math.max(1, ...trend);

    const byType = {};
    vios.filter((x) => HR.diffDays(x.date_from, td) <= 180).forEach((x) => (byType[x.code] = (byType[x.code] || 0) + 1));
    const topType = Object.entries(byType).sort((a, b) => b[1] - a[1])[0];
    const watch = active.map((e) => ({ e, n: vios.filter((x) => x.employee_id === e.id && HR.diffDays(x.date_from, td) <= 180).length })).filter((x) => x.n >= 2).sort((a, b) => b.n - a.n);

    const insights = [];
    if (attOn) insights.push(t('ins_rate', { r: rate }));
    insights.push(t('ins_away', { l: awayLeave.length, t: awayTrip.length }));
    if (pendingLeave.length) insights.push(t('ins_pending_leave', { n: pendingLeave.length }));
    if (tripsMonth.length) insights.push(t('ins_trips', { n: tripsMonth.length, a: HR.money(perDiemMonth) }));
    if (attOn && lateEmp.size) insights.push(t('ins_late', { n: lateEmp.size, d: lateDays }));
    if (contracts90.length) insights.push(t('ins_contracts', { n: contracts90.length }));
    if (waitingGM) insights.push(t('ins_gm', { n: waitingGM }));
    if (topType) insights.push(t('ins_top', { name: HR.vtName(topType[0]), n: topType[1] }));
    if (vioOn) insights.push(t('ins_ded', { a: HR.money(ded) }));

    const quick = HR.can.hr()
      ? `<div class="quick mb">
          <button data-qa="emp">${ic('users')}${t('add_employee')}</button>
          <button data-qa="leave">${ic('calendar')}${t('new_request')}</button>
          <button data-qa="trip">${ic('briefcase')}${t('new_trip')}</button>
          ${vioOn ? `<button data-qa="vio">${ic('alert')}${t('new_violation')}</button>` : ''}
          ${HR.modOn('documents') ? `<button data-qa="doc">${ic('upload')}${t('upload_for_emp')}</button>` : ''}
        </div>`
      : '';

    v.innerHTML = `
      <div class="exec-hero">
        <div><h2>${t('exec_title')}</h2><p>${t('exec_sub', { d: HR.fmtDate(td, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) })}</p></div>
        <div class="flex"><span class="tag">${t('cycle')}: ${esc(HR.cycleLabel(cyc))}</span><button class="btn" id="xprint">${ic('printer')}${t('print')}</button></div>
      </div>
      ${quick}
      <div class="grid g4">
        ${kpi(t('k_headcount'), HR.int(active.length), t('k_away_s', { n: away.length }), 'users', 'red')}
        ${kpi(t('k_payroll'), HR.money(payroll) + ' <small class="unit">SAR</small>', t('sar_month'), 'money', 'green')}
        ${attOn ? kpi(t('k_attendance'), rate + '%', t('k_attendance_s'), 'clock', 'blue') : kpi(t('k_trips_month'), HR.int(tripsMonth.length), t('per_diem_total') + ': ' + HR.money(perDiemMonth), 'briefcase', 'blue')}
        ${kpi(t('k_pending'), HR.int(pendingAll), t('k_pending_s', { n: waitingGM }), 'inbox', 'amber')}
      </div>
      <div class="grid g21 mt">
        <div class="card">
          <div class="card-h"><h3>${ic('sparkle').replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-3px;color:#7A4FD1"')} ${t('key_insights')}</h3><span class="badge b-green">${t('auto_generated')}</span></div>
          <div class="card-b"><div class="ins-list">${insights.map((x) => `<div class="ins">${ic('trend')}<span>${esc(x)}</span></div>`).join('')}</div></div>
        </div>
        ${attOn ? `<div class="card">
          <div class="card-h"><h3>${t('attendance_health')}</h3></div>
          <div class="card-b">
            <div style="display:grid;place-items:center;padding:6px 0 14px"><div class="ring lg" style="--p:${rate}"><span>${rate}%</span></div></div>
            <div class="calc-row"><span>${t('present_days')}</span><b>${HR.int(present)}</b></div>
            <div class="calc-row"><span>${t('expected_days')}</span><b>${HR.int(expected)}</b></div>
            <div class="calc-row"><span>${t('late_days')}</span><b>${HR.int(lateDays)}</b></div>
            ${vioOn ? `<div class="calc-row"><span>${t('deductions_cycle')}</span><b>SAR ${HR.money(ded)}</b></div>` : ''}
          </div>
        </div>` : `<div class="card"><div class="card-h"><h3>${t('leave_year')}</h3></div><div class="card-b"><div class="calc-row"><span>${t('leave_days_taken')}</span><b>${HR.int(leaveDaysYear)}</b></div><div class="calc-row"><span>${t('pending')}</span><b>${pendingLeave.length}</b></div></div></div>`}
      </div>

      <div class="card mt">
        <div class="card-h"><h3>${ic('calendar').replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-3px"')} ${t('leave_trips_overview')}</h3><button class="btn sm" onclick="HR.go('leave')">${t('view')}</button></div>
        <div class="card-b">
          <div class="grid g4" style="gap:10px">
            <div class="stat-pill"><div class="l">${t('on_leave_today')}</div><div class="v">${awayLeave.length}</div></div>
            <div class="stat-pill"><div class="l">${t('on_trip_today')}</div><div class="v">${awayTrip.length}</div></div>
            <div class="stat-pill"><div class="l">${t('trips_this_month')}</div><div class="v">${tripsMonth.length} <span class="small muted">. SAR ${HR.money(perDiemMonth)}</span></div></div>
            <div class="stat-pill"><div class="l">${t('leave_days_year')}</div><div class="v">${HR.int(leaveDaysYear)}</div></div>
          </div>
          <div class="table-wrap mt"><table class="t" style="min-width:640px"><thead><tr><th>${t('employee')}</th><th>${t('type')}</th><th>${t('dates')}</th><th class="num">${t('days')}</th><th>${t('details')}</th></tr></thead><tbody>
            ${upcoming.slice(0, 8).map((r) => `<tr><td>${HR.who(HR.emp(r.employee_id))}</td><td>${r.kind === 'business_trip' ? HR.badge(t('leave_business_trip'), 'blue') : HR.badge(HR.kindLabel(r.kind), 'green')}</td><td class="nowrap">${HR.fmtDate(r.start_date)} - ${HR.fmtDate(r.end_date)}</td><td class="num">${r.days}</td><td class="small">${r.kind === 'business_trip' ? `${r.trip_scope === 'international' ? '✈ ' : ''}${esc(r.destination || '')}${r.per_diem ? ' . SAR ' + HR.money(r.per_diem) : ''}` : r.start_date <= td ? t('away_now') : ''}</td></tr>`).join('') || `<tr><td colspan="5">${HR.empty(t('no_upcoming'), 'calendar')}</td></tr>`}
          </tbody></table></div>
        </div>
      </div>

      <div class="grid g2 mt">
        <div class="card">
          <div class="card-h"><h3>${vioOn ? t('vio_trend') : t('leave_trend')}</h3><span class="note">${t('last_6_months')}</span></div>
          <div class="card-b"><div class="spark">${trend.map((n, i) => `<div class="col"><b>${n}</b><i style="height:${Math.round((n / maxT) * 86) + 4}px"></i><span>${HR.fmtDate(months[i] + '-01', { month: 'short' })}</span></div>`).join('')}</div></div>
        </div>
        <div class="card">
          <div class="card-h"><h3>${t('by_department')}</h3></div>
          <div class="table-wrap"><table class="t" style="min-width:0"><thead><tr><th>${t('department')}</th><th class="num">${t('headcount')}</th>${attOn ? `<th class="num">${t('attendance')}</th>` : ''}${vioOn ? `<th class="num">${t('violations')}</th>` : ''}<th class="num">${t('payroll')}</th></tr></thead><tbody>
          ${Object.entries(depStat).sort((a, b) => b[1].n - a[1].n).map(([k, d]) => `<tr><td>${esc(k)}</td><td class="num">${d.n}</td>${attOn ? `<td class="num">${d.exp ? Math.round((d.pres / d.exp) * 100) + '%' : '-'}</td>` : ''}${vioOn ? `<td class="num">${d.vio}</td>` : ''}<td class="num">${HR.money(d.pay)}</td></tr>`).join('') || `<tr><td colspan="5">${HR.empty()}</td></tr>`}
          </tbody></table></div>
        </div>
      </div>
      <div class="grid g2 mt">
        <div class="card"><div class="card-h"><h3>${t('needs_attention')}</h3></div><div class="card-b">${attentionList(HR.attention(), 6)}</div></div>
        ${vioOn ? `<div class="card"><div class="card-h"><h3>${t('watchlist')}</h3><span class="note">${t('watchlist_s')}</span></div>
          <div class="card-b">${watch.length ? `<div class="list">${watch.map((w) => `<div class="li"><div class="tx">${who(w.e, w.e.department)}</div><div class="act">${HR.badge(t('n_cases', { n: w.n }), w.n >= 3 ? 'red' : 'amber')}</div></div>`).join('')}</div>` : HR.empty(t('watch_clear'), 'check')}</div></div>` : ''}
      </div>`;

    $$('[data-qa]').forEach((b) => (b.onclick = () => {
      const k = b.dataset.qa;
      if (k === 'emp') HR.editEmployee();
      if (k === 'leave') HR.newLeave('annual', () => HR.route());
      if (k === 'trip') HR.newLeave('business_trip', () => HR.route());
      if (k === 'vio') HR.editViolation();
      if (k === 'doc') HR.go('documents');
    }));
    $('#xprint').onclick = () => {
      HR.printHTML(t('exec_title'), `<h2>${t('exec_title')}</h2><div class="meta"><span>${HR.fmtDate(td)}</span><span>${t('cycle')}: ${esc(HR.cycleLabel(cyc))}</span></div>
        <table><tr><th>${t('k_headcount')}</th><th>${t('k_payroll')}</th>${attOn ? `<th>${t('k_attendance')}</th>` : ''}<th>${t('k_pending')}</th><th>${t('on_leave_today')}</th><th>${t('on_trip_today')}</th></tr>
        <tr><td>${active.length}</td><td>${HR.money(payroll)}</td>${attOn ? `<td>${rate}%</td>` : ''}<td>${pendingAll}</td><td>${awayLeave.length}</td><td>${awayTrip.length}</td></tr></table>
        <h3 style="margin-top:22px">${t('key_insights')}</h3><ul>${insights.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        <h3 style="margin-top:22px">${t('leave_trips_overview')}</h3>
        <table><tr><th>${t('employee')}</th><th>${t('type')}</th><th>${t('dates')}</th><th>${t('details')}</th></tr>${upcoming.map((r) => `<tr><td>${esc(HR.empName(r.employee_id))}</td><td>${HR.kindLabel(r.kind)}</td><td>${HR.fmtDate(r.start_date)} - ${HR.fmtDate(r.end_date)}</td><td>${esc(r.destination || '')}</td></tr>`).join('')}</table>
        <h3 style="margin-top:22px">${t('by_department')}</h3>
        <table><tr><th>${t('department')}</th><th>${t('headcount')}</th><th>${t('payroll')}</th></tr>${Object.entries(depStat).map(([k, d]) => `<tr><td>${esc(k)}</td><td>${d.n}</td><td>${HR.money(d.pay)}</td></tr>`).join('')}</table>`);
    };
  };

  // ======================================================== HR DASHBOARD
  HR.views.dash = async (v) => {
    await HR.need('violations', 'leaves', 'letters', 'documents');
    const cyc = HR.cycleOf(HR.today());
    const active = S.emps.filter((e) => e.status !== 'terminated');
    const vios = S.data.violations.filter((x) => x.status !== 'cancelled');
    const inCycle = vios.filter((x) => x.date_from >= cyc.start && x.date_from <= cyc.end);
    const ded = inCycle.reduce((a, x) => a + (+x.fine_amount || 0) + (+x.wage_deduction || 0), 0);
    const open = vios.filter((x) => !['applied', 'approved'].includes(x.status));
    const c90 = active.filter((e) => e.contract_end && HR.contractLeft(e) <= 90);
    const byType = {};
    inCycle.forEach((x) => (byType[x.code] = (byType[x.code] || 0) + 1));
    const maxB = Math.max(1, ...Object.values(byType));
    const upcoming = S.data.leaves.filter((r) => r.status === 'approved' && r.end_date >= HR.today() && r.start_date <= HR.addDays(HR.today(), 21)).sort((a, b) => (a.start_date < b.start_date ? -1 : 1));
    const name = (S.profile.full_name || '').split(' ')[0];

    v.innerHTML = `
      <div class="hero">
        <div><h2>${t('hello', { name: esc(name) })}</h2><p>${t('dash_sub')}</p></div>
        <div class="cyc">${t('cycle')}<br><b>${esc(HR.cycleLabel(cyc))}</b></div>
      </div>
      <div class="grid g4">
        ${kpi(t('k_active'), HR.int(active.length), '', 'users', 'red')}
        ${kpi(t('k_contracts'), HR.int(c90.length), t('within_90'), 'briefcase', 'amber')}
        ${kpi(t('k_open_cases'), HR.int(open.length), t('k_open_cases_s'), 'alert', 'blue')}
        ${kpi(t('k_deductions'), HR.money(ded), t('sar_cycle'), 'money', 'green')}
      </div>
      <div class="grid g21 mt">
        <div class="card"><div class="card-h"><h3>${t('needs_attention')}</h3><button class="btn sm" onclick="HR.go('automation')">${ic('zap')}${t('nav_automation')}</button></div><div class="card-b">${attentionList(HR.attention(), 10)}</div></div>
        <div class="grid" style="align-content:start">
          <div class="card"><div class="card-h"><h3>${t('vio_by_type')}</h3><span class="note">${t('this_cycle')}</span></div>
            <div class="card-b">${
              Object.keys(byType).length
                ? `<div class="bars">${Object.entries(byType).sort((a, b) => b[1] - a[1]).map(([c, n]) => `<div class="bar-row"><div><div class="lb">${esc(HR.vtName(c))}</div><div class="bar"><i style="width:${(n / maxB) * 100}%"></i></div></div><div class="vv">${n}</div></div>`).join('')}</div>`
                : HR.empty(t('no_vio_cycle'), 'check')
            }</div></div>
          <div class="card"><div class="card-h"><h3>${t('upcoming_leave')}</h3></div>
            <div class="card-b">${
              upcoming.length
                ? `<div class="list">${upcoming.slice(0, 6).map((r) => `<div class="li"><div class="tx">${who(HR.emp(r.employee_id), `${HR.kindLabel(r.kind)} . ${HR.fmtDate(r.start_date)} - ${HR.fmtDate(r.end_date)}`)}</div></div>`).join('')}</div>`
                : HR.empty(t('no_upcoming'), 'calendar')
            }</div></div>
        </div>
      </div>`;
  };

  // ======================================================== EMPLOYEES
  const EMP_FIELDS = ['emp_no', 'device_id', 'full_name_en', 'full_name_ar', 'job_title', 'department', 'nationality', 'email', 'phone', 'hire_date', 'contract_type', 'contract_end', 'basic_salary', 'housing_allowance', 'other_allowance', 'status'];

  HR.views.employees = async (v) => {
    const canEdit = HR.can.hr();
    let filter = '', status = 'active';
    const draw = () => {
      const rows = S.emps.filter((e) => (status === 'all' || e.status === status) && (!filter || JSON.stringify([e.full_name_en, e.full_name_ar, e.emp_no, e.job_title, e.department, e.email]).toLowerCase().includes(filter)));
      $('#etb').innerHTML = rows.length
        ? rows
            .map((e) => {
              const left = HR.contractLeft(e);
              const cb = e.contract_type === 'indefinite' ? HR.badge(t('ct_indefinite'), 'green') : e.contract_end ? HR.badge(left < 0 ? t('expired') : t('days_left', { n: left }), left < 0 ? 'red' : left <= 60 ? 'amber' : left <= 90 ? 'blue' : 'grey') : '-';
              return `<tr class="click" data-id="${e.id}"><td>${who(e)}</td><td class="nowrap">${esc(e.emp_no || '-')}</td><td>${esc(e.department || '-')}</td><td class="nowrap">${e.contract_end ? HR.fmtDate(e.contract_end) : '-'}<div>${cb}</div></td>${HR.can.staff() ? `<td class="num">${HR.money(HR.wage(e).total)}</td>` : ''}<td>${HR.badge(t('es_' + e.status), { active: 'green', on_leave: 'blue', terminated: 'grey' }[e.status])}</td></tr>`;
            })
            .join('')
        : `<tr><td colspan="6">${HR.empty()}</td></tr>`;
      $$('#etb tr[data-id]').forEach((tr) => (tr.onclick = () => HR.openEmployee(tr.dataset.id)));
      $('#ecount').textContent = t('n_records', { n: rows.length });
    };
    v.innerHTML = `
      <div class="toolbar">
        <div class="search">${ic('search')}<input class="input" id="eq" placeholder="${t('search_emp')}"></div>
        <select class="select input" id="es" style="width:auto"><option value="active">${t('es_active')}</option><option value="on_leave">${t('es_on_leave')}</option><option value="terminated">${t('es_terminated')}</option><option value="all">${t('all')}</option></select>
        <span class="small muted" id="ecount"></span>
        <div class="grow"></div>
        ${canEdit ? `<button class="btn" id="eimp">${ic('upload')}${t('import_csv')}</button>` : ''}
        <button class="btn" id="eexp">${ic('download')}${t('export')}</button>
        ${canEdit ? `<button class="btn primary" id="eadd">${ic('plus')}${t('add_employee')}</button>` : ''}
      </div>
      <div class="card"><div class="table-wrap"><table class="t"><thead><tr><th>${t('employee')}</th><th>${t('emp_no')}</th><th>${t('department')}</th><th>${t('contract_end')}</th>${HR.can.staff() ? `<th class="num">${t('total_salary')}</th>` : ''}<th>${t('status')}</th></tr></thead><tbody id="etb"></tbody></table></div></div>`;
    $('#eq').oninput = (e) => { filter = e.target.value.toLowerCase().trim(); draw(); };
    $('#es').onchange = (e) => { status = e.target.value; draw(); };
    $('#eexp').onclick = () => HR.downloadCSV('employees.csv', [EMP_FIELDS, ...S.emps.map((e) => EMP_FIELDS.map((f) => e[f]))]);
    if (canEdit) {
      $('#eadd').onclick = () => HR.editEmployee();
      $('#eimp').onclick = importEmployees;
    }
    draw();
  };

  HR.editEmployee = (id) => {
    const e = id ? HR.emp(id) : { contract_type: 'fixed', status: 'active' };
    const f = (k, type = 'text', extra = '') => `<input class="input" name="${k}" type="${type}" value="${esc(e[k] == null ? '' : e[k])}" ${extra}>`;
    const m = HR.modal({
      title: id ? t('edit_employee') : t('add_employee'),
      size: 'wide',
      body: `<form class="form" id="ef">
        <h4>${t('sec_identity')}</h4>
        <div class="field"><label>${t('full_name_en')} *</label>${f('full_name_en', 'text', 'required')}</div>
        <div class="field"><label>${t('full_name_ar')}</label>${f('full_name_ar', 'text', 'dir="rtl"')}</div>
        <div class="field"><label>${t('emp_no')}</label>${f('emp_no')}</div>
        <div class="field"><label>${t('device_id')}</label>${f('device_id')}<span class="hint">${t('device_id_hint')}</span></div>
        <div class="field"><label>${t('job_title')}</label>${f('job_title')}</div>
        <div class="field"><label>${t('department')}</label>${f('department', 'text', 'list="deplist"')}<datalist id="deplist">${[...new Set(S.emps.map((x) => x.department).filter(Boolean))].map((d) => `<option value="${esc(d)}">`).join('')}</datalist></div>
        <div class="field"><label>${t('nationality')}</label>${f('nationality')}</div>
        <div class="field"><label>${t('direct_manager')}</label><select class="select input" name="manager_id">${empOptions(e.manager_id, { blank: t('none') })}</select></div>
        <div class="field"><label>${t('email')}</label>${f('email', 'email')}<span class="hint">${t('email_link_hint')}</span></div>
        <div class="field"><label>${t('phone')}</label>${f('phone')}</div>
        <h4>${t('sec_contract')}</h4>
        <div class="field"><label>${t('hire_date')}</label>${f('hire_date', 'date')}</div>
        <div class="field"><label>${t('contract_type')}</label><select class="select input" name="contract_type"><option value="fixed" ${e.contract_type === 'fixed' ? 'selected' : ''}>${t('ct_fixed')}</option><option value="indefinite" ${e.contract_type === 'indefinite' ? 'selected' : ''}>${t('ct_indefinite')}</option></select></div>
        <div class="field"><label>${t('contract_end')}</label>${f('contract_end', 'date')}<span class="hint">${t('qiwa_hint')}</span></div>
        <h4>${t('sec_leave')}</h4>
        <div class="field"><label>${t('lv_opening')}</label>${f('leave_opening', 'number', 'step="0.5"')}<span class="hint">${t('lv_opening_hint')}</span></div>
        <div class="field"><label>${t('lv_opening_date')}</label>${f('leave_opening_date', 'date')}</div>
        <div class="field"><label>${t('lv_per_year')}</label><input class="input" type="number" step="0.5" min="0" name="leave_per_year" value="${esc(e.leave_per_year == null ? 30 : e.leave_per_year)}"><span class="hint">${t('lv_per_year_hint')}</span></div>
        <div class="field"><label>${t('lv_carry_exp')}</label>${f('carry_expire_days', 'number', 'step="0.5" min="0"')}</div>
        <div class="field"><label>${t('lv_carry_exp_date')}</label>${f('carry_expire_date', 'date')}<span class="hint">${t('lv_carry_exp_hint')}</span></div>
        <div class="field"><label>${t('status')}</label><select class="select input" name="status">${['active', 'on_leave', 'terminated'].map((s) => `<option value="${s}" ${e.status === s ? 'selected' : ''}>${t('es_' + s)}</option>`).join('')}</select></div>
        <h4>${t('sec_salary')}</h4>
        <div class="field"><label>${t('basic_salary')}</label>${f('basic_salary', 'number', 'step="0.01" min="0"')}</div>
        <div class="field"><label>${t('housing_allowance')}</label>${f('housing_allowance', 'number', 'step="0.01" min="0"')}</div>
        <div class="field"><label>${t('other_allowance')}</label>${f('other_allowance', 'number', 'step="0.01" min="0"')}</div>
        <div class="field"><label>${t('wage_preview')}</label><div class="calc" id="wp"></div></div>
        <div class="field full"><label>${t('notes')}</label><textarea class="input" name="notes">${esc(e.notes || '')}</textarea></div>
      </form>`,
      foot: `${id ? `<button class="btn ghost" data-del style="color:var(--red)">${ic('trash')}${t('delete')}</button><div class="grow"></div>` : ''}<button class="btn" data-n>${t('cancel')}</button><button class="btn primary" data-y>${t('save')}</button>`
    });
    const form = $('#ef', m.el);
    const wp = () => {
      const fd = new FormData(form);
      const w = HR.wage({ basic_salary: fd.get('basic_salary'), housing_allowance: fd.get('housing_allowance'), other_allowance: fd.get('other_allowance') });
      $('#wp', m.el).innerHTML = `<div class="calc-row"><span>${t('total_salary')}</span><b>${HR.money(w.total)}</b></div><div class="calc-row"><span>${t('daily_wage')}</span><b>${HR.money(w.daily)}</b></div><div class="calc-row"><span>${t('hourly_wage')}</span><b>${HR.money(w.hourly)}</b></div>`;
    };
    form.oninput = wp;
    wp();
    $('[data-n]', m.el).onclick = m.close;
    if (id) $('[data-del]', m.el).onclick = async () => {
      if (!(await HR.confirm(t('confirm_delete_emp'), t('delete')))) return;
      try { await q(HR.sb().from('employees').delete().eq('id', id)); await HR.reloadEmps(); m.close(); $('.drawer-o') && closeDrawer(); HR.route(); HR.toast(t('deleted'), 'ok'); }
      catch (err) { HR.fail(err); }
    };
    $('[data-y]', m.el).onclick = async () => {
      if (!form.reportValidity()) return;
      const fd = new FormData(form);
      const row = {};
      for (const [k, val] of fd.entries()) row[k] = val === '' ? null : val;
      ['basic_salary', 'housing_allowance', 'other_allowance', 'carry_expire_days'].forEach((k) => (row[k] = Number(row[k] || 0)));
      row.leave_per_year = row.leave_per_year == null ? 30 : Number(row.leave_per_year);
      row.leave_opening = row.leave_opening == null ? null : Number(row.leave_opening);
      try {
        if (id) await q(HR.sb().from('employees').update(row).eq('id', id));
        else await q(HR.sb().from('employees').insert(row));
        await HR.reloadEmps();
        m.close();
        HR.toast(t('saved'), 'ok');
        if (id && $('.drawer')) HR.openEmployee(id);
        HR.route();
      } catch (err) { HR.fail(err); }
    };
  };

  async function importEmployees() {
    const m = HR.modal({
      title: t('import_employees'),
      body: `<p class="muted" style="margin-top:0">${t('import_emp_hint')}</p>
        <div class="flex mb"><button class="btn sm" id="tpl">${ic('download')}${t('download_template')}</button></div>
        <input type="file" accept=".csv,.txt" id="ef" class="input">
        <div id="prev" class="mt"></div>`,
      foot: `<button class="btn" data-n>${t('cancel')}</button><button class="btn primary" data-y disabled>${t('import')}</button>`
    });
    $('[data-n]', m.el).onclick = m.close;
    $('#tpl', m.el).onclick = () => HR.downloadCSV('employees_template.csv', [EMP_FIELDS]);
    let rows = [];
    $('#ef', m.el).onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const data = HR.parseCSV(await HR.readFile(f));
      const head = data[0].map((h) => h.trim().toLowerCase());
      rows = data.slice(1).map((r) => {
        const o = {};
        head.forEach((h, i) => { if (EMP_FIELDS.includes(h)) o[h] = (r[i] || '').trim() || null; });
        ['basic_salary', 'housing_allowance', 'other_allowance'].forEach((k) => (o[k] = Number(String(o[k] || 0).replace(/,/g, '')) || 0));
        if (!o.contract_type) o.contract_type = 'fixed';
        if (!o.status) o.status = 'active';
        return o;
      }).filter((o) => o.full_name_en);
      $('#prev', m.el).innerHTML = `<div class="alert ${rows.length ? 'ok' : 'warn'}">${ic('info')}<div>${t('rows_ready', { n: rows.length })}</div></div>`;
      $('[data-y]', m.el).disabled = !rows.length;
    };
    $('[data-y]', m.el).onclick = async () => {
      try {
        const withNo = rows.filter((r) => r.emp_no), noNo = rows.filter((r) => !r.emp_no);
        if (withNo.length) await q(HR.sb().from('employees').upsert(withNo, { onConflict: 'emp_no' }));
        if (noNo.length) await q(HR.sb().from('employees').insert(noNo));
        await HR.reloadEmps();
        m.close();
        HR.toast(t('imported_n', { n: rows.length }), 'ok');
        HR.route();
      } catch (err) { HR.fail(err); }
    };
  }

  // ---------- employee drawer
  function closeDrawer() {
    $$('.drawer,.drawer-o').forEach((x) => x.remove());
  }
  HR.closeDrawer = closeDrawer;
  HR.openEmployee = async (id) => {
    closeDrawer();
    await HR.need('violations', 'leaves', 'letters', 'documents');
    const e = HR.emp(id);
    if (!e) return;
    const w = HR.wage(e);
    const left = HR.contractLeft(e);
    const o = document.createElement('div');
    o.className = 'drawer-o';
    o.onclick = closeDrawer;
    const d = document.createElement('div');
    d.className = 'drawer';
    const mgr = e.manager_id ? HR.emp(e.manager_id) : null;
    const years = e.hire_date ? (HR.diffDays(e.hire_date, HR.today()) / 365.25).toFixed(1) : null;
    d.innerHTML = `
      <div class="drawer-h">
        <div class="flex between" style="flex-wrap:nowrap;align-items:flex-start">
          <div class="portal-head"><div class="avatar xl">${esc(HR.initials(e.full_name_en))}</div><div><h3 style="margin:0;font-size:19px;line-height:1.4">${esc(HR.ename(e))}</h3><div class="muted">${esc(e.job_title || '')}${e.department ? ' . ' + esc(e.department) : ''}</div><div class="flex mt" style="margin-top:6px">${HR.badge(t('es_' + e.status), e.status === 'active' ? 'green' : 'grey')}${e.emp_no ? `<span class="tag">#${esc(e.emp_no)}</span>` : ''}</div></div></div>
          <div class="flex" style="flex-wrap:nowrap">${HR.can.hr() ? `<button class="btn sm" id="dedit">${ic('edit')}${t('edit')}</button>` : ''}<button class="icon-btn" id="dx">${ic('x')}</button></div>
        </div>
        <div class="tabs">${['overview', 'leave', 'attendance', 'violations', 'letters', 'documents'].filter((k) => (k !== 'violations' || HR.can.staff()) && (['overview', 'leave'].includes(k) || HR.modOn(k))).map((k, i) => `<button data-tab="${k}" class="${i ? '' : 'on'}">${t('tab_' + k)}</button>`).join('')}</div>
      </div>
      <div class="drawer-b" id="dbody"></div>`;
    document.body.append(o, d);
    $('#dx', d).onclick = closeDrawer;
    if ($('#dedit', d)) $('#dedit', d).onclick = () => HR.editEmployee(id);

    const tabs = {
      overview: () => `
        ${e.contract_type === 'fixed' && years >= 3 ? `<div class="alert info">${ic('info')}<div>${t('art55_note', { y: years })}</div></div>` : ''}
        ${left != null && left <= 90 ? `<div class="alert ${left < 0 ? 'err' : 'warn'}">${ic('alert')}<div>${left < 0 ? t('contract_expired') : t('contract_soon', { n: left })} ${t('art75_note')}</div></div>` : ''}
        <div class="card"><div class="card-b"><dl class="kv" style="margin:0">
          <div><dt>${t('email')}</dt><dd>${esc(e.email || '-')}</dd></div>
          <div><dt>${t('phone')}</dt><dd>${esc(e.phone || '-')}</dd></div>
          <div><dt>${t('nationality')}</dt><dd>${esc(e.nationality || '-')}</dd></div>
          <div><dt>${t('direct_manager')}</dt><dd>${esc(mgr ? HR.ename(mgr) : '-')}</dd></div>
          <div><dt>${t('hire_date')}</dt><dd>${HR.fmtDate(e.hire_date)}${years ? ` <span class="muted small">(${years} ${t('years')})</span>` : ''}</dd></div>
          <div><dt>${t('contract')}</dt><dd>${t('ct_' + e.contract_type)}${e.contract_end ? ' . ' + HR.fmtDate(e.contract_end) : ''}</dd></div>
          <div><dt>${t('device_id')}</dt><dd>${esc(e.device_id || e.emp_no || '-')}</dd></div>
          <div><dt>${t('leave_balance')}</dt><dd>${HR.leaveBalance(e)} / ${HR.leaveEntitlement(e)}</dd></div>
        </dl></div></div>
        ${HR.can.staff() ? `<div class="card mt"><div class="card-h"><h3>${t('sec_salary')}</h3></div><div class="card-b"><div class="calc">
          <div class="calc-row"><span>${t('basic_salary')}</span><b>${HR.money(e.basic_salary)}</b></div>
          <div class="calc-row"><span>${t('housing_allowance')}</span><b>${HR.money(e.housing_allowance)}</b></div>
          <div class="calc-row"><span>${t('other_allowance')}</span><b>${HR.money(e.other_allowance)}</b></div>
          <div class="calc-row total"><span>${t('total_salary')}</span><b>${HR.money(w.total)}</b></div>
          <div class="calc-row"><span>${t('daily_wage')}</span><b>${HR.money(w.daily)}</b></div>
          <div class="calc-row"><span>${t('hourly_wage')}</span><b>${HR.money(w.hourly)}</b></div>
        </div></div></div>` : ''}
        ${e.notes ? `<div class="card mt"><div class="card-b" style="white-space:pre-wrap">${esc(e.notes)}</div></div>` : ''}`,
      attendance: async () => {
        const c = HR.cycleOf(HR.today());
        return HR.attendanceTable(e, c, await HR.attendance(c.start, c.end, e.id), true);
      },
      violations: () => {
        const list = S.data.violations.filter((x) => x.employee_id === id);
        return `<div class="flex mb">${HR.can.hr() ? `<button class="btn sm primary" id="dnv">${ic('plus')}${t('new_violation')}</button>` : ''}</div>
          <div class="card"><div class="table-wrap"><table class="t"><thead><tr><th>${t('date')}</th><th>${t('violation')}</th><th>${t('penalty')}</th><th class="num">${t('deduction')}</th><th>${t('status')}</th></tr></thead><tbody>
          ${list.map((x) => `<tr class="click" data-v="${x.id}"><td class="nowrap">${HR.fmtDate(x.date_from)}${x.date_to !== x.date_from ? ' - ' + HR.fmtDate(x.date_to) : ''}</td><td>${esc(HR.vtName(x.code))}<div class="small muted">${t('occurrence_n', { n: x.occurrence })}</div></td><td>${esc(HR.stepText({ k: x.penalty_kind, v: x.penalty_value }))}</td><td class="num">${HR.money(+x.fine_amount + +x.wage_deduction)}</td><td>${HR.statusBadge('vs', x.status)}</td></tr>`).join('') || `<tr><td colspan="5">${HR.empty()}</td></tr>`}
          </tbody></table></div></div>`;
      },
      leave: () => {
        const list = S.data.leaves.filter((x) => x.employee_id === id);
        void list;
        return `${HR.can.hr() ? `<div class="flex mb"><button class="btn sm primary" data-nl="annual">${ic('calendar')}${t('new_request')}</button><button class="btn sm" data-nl="business_trip">${ic('briefcase')}${t('new_trip')}</button></div>` : ''}<div class="card"><div class="table-wrap"><table class="t"><thead><tr><th>${t('type')}</th><th>${t('dates')}</th><th class="num">${t('days')}</th><th>${t('status')}</th></tr></thead><tbody>
          ${list.map((r) => `<tr class="click" data-lv="${r.id}"><td>${HR.kindLabel(r.kind)}${r.destination ? `<div class="small muted">${esc(r.destination)}</div>` : ''}</td><td class="nowrap">${HR.fmtDate(r.start_date)} - ${HR.fmtDate(r.end_date)}</td><td class="num">${r.days}</td><td>${HR.statusBadge('ls', r.status)}</td></tr>`).join('') || `<tr><td colspan="4">${HR.empty()}</td></tr>`}
          </tbody></table></div></div>`;
      },
      letters: () => {
        const list = S.data.letters.filter((x) => x.employee_id === id);
        return `<div class="card"><div class="table-wrap"><table class="t"><thead><tr><th>${t('ref')}</th><th>${t('subject')}</th><th>${t('status')}</th></tr></thead><tbody>
          ${list.map((l) => `<tr class="click" data-l="${l.id}"><td class="nowrap">${esc(l.ref_no)}</td><td>${esc(l.subject || t('lk_' + l.kind))}</td><td>${HR.statusBadge('lts', l.status)}</td></tr>`).join('') || `<tr><td colspan="3">${HR.empty()}</td></tr>`}
          </tbody></table></div></div>`;
      },
      documents: () => HR.docsList(S.data.documents.filter((x) => x.employee_id === id), { employeeId: id })
    };
    const show = async (k) => {
      $$('[data-tab]', d).forEach((b) => b.classList.toggle('on', b.dataset.tab === k));
      const body = $('#dbody', d);
      body.innerHTML = HR.spinner();
      body.innerHTML = await tabs[k]();
      $$('[data-v]', body).forEach((tr) => (tr.onclick = () => HR.editViolation(tr.dataset.v)));
      $$('[data-l]', body).forEach((tr) => (tr.onclick = () => HR.editLetter(tr.dataset.l)));
      $$('[data-lv]', body).forEach((tr) => (tr.onclick = () => HR.viewLeave(tr.dataset.lv, () => show('leave'))));
      if ($('#dnv', body)) $('#dnv', body).onclick = () => HR.editViolation(null, { employee_id: id });
      $$('[data-nl]', body).forEach((b) => (b.onclick = () => HR.newLeave(b.dataset.nl, () => HR.openEmployee(id).then(() => $('[data-tab=leave]') && $('[data-tab=leave]').click()), id)));
      HR.bindDocs && HR.bindDocs(body, () => show('documents'));
      HR.bindAttendance && HR.bindAttendance(body, e, () => show('attendance'));
    };
    $$('[data-tab]', d).forEach((b) => (b.onclick = () => show(b.dataset.tab)));
    show('overview');
  };

  // ======================================================== ATTENDANCE
  HR.attendanceTable = (e, c, recs, compact) => {
    const by = {};
    recs.forEach((r) => (by[r.work_date] = r));
    const lv = HR.leaveDaySet(e.id);
    let late = 0, lateMin = 0, absent = 0, present = 0;
    const rows = HR.datesIn(c.start, c.end).map((d) => {
      const rec = by[d];
      const info = HR.dayInfo(d, rec, lv.has(d));
      if (info.late) { late++; lateMin += info.late; }
      if (['absent', 'remote_noreport', 'missing_in'].includes(info.k)) absent++;
      if (['ontime', 'late', 'remote', 'remote_late'].includes(info.k)) present++;
      const can = HR.can.hr();
      const issue = ['late', 'absent', 'remote_late', 'remote_noreport'].includes(info.k);
      return `<tr class="${['weekend', 'holiday'].includes(info.k) ? 'row-weekend' : ''}">
        <td class="nowrap">${HR.fmtDay(d)}</td>
        <td class="nowrap">${rec ? (rec.is_remote ? `${ic('mail').replace('<svg', '<svg style="width:14px;height:14px;vertical-align:-2px"')} ${HR.time(rec.remote_start)}` : HR.time(rec.check_in)) : '-'}</td>
        <td class="nowrap">${rec ? (rec.is_remote ? HR.time(rec.remote_end) : HR.time(rec.check_out)) : '-'}</td>
        <td>${HR.dayBadge(info)}${rec && rec.notes ? `<div class="small muted">${esc(rec.notes)}</div>` : ''}</td>
        ${can ? `<td class="right nowrap"><button class="icon-btn" data-edit-att="${d}" title="${t('edit')}">${ic('edit')}</button>${issue && HR.can.hr() ? `<button class="icon-btn" data-make-vio="${d}" data-k="${info.k}" data-late="${info.late || 0}" title="${t('new_violation')}" style="color:var(--red)">${ic('alert')}</button>` : ''}</td>` : ''}
      </tr>`;
    });
    return `
      <div class="grid g4 mb" style="gap:10px">
        <div class="stat-pill"><div class="l">${t('present_days')}</div><div class="v">${present}</div></div>
        <div class="stat-pill"><div class="l">${t('late_days')}</div><div class="v">${late}</div></div>
        <div class="stat-pill"><div class="l">${t('late_minutes')}</div><div class="v">${lateMin}</div></div>
        <div class="stat-pill"><div class="l">${t('absent_days')}</div><div class="v" style="color:${absent ? 'var(--red)' : 'inherit'}">${absent}</div></div>
      </div>
      <div class="card"><div class="table-wrap"><table class="t" style="min-width:${compact ? 520 : 640}px"><thead><tr><th>${t('date')}</th><th>${t('in')}</th><th>${t('out')}</th><th>${t('status')}</th>${HR.can.hr() ? '<th></th>' : ''}</tr></thead><tbody>${rows.join('')}</tbody></table></div></div>`;
  };

  HR.bindAttendance = (root, e, refresh) => {
    $$('[data-edit-att]', root).forEach((b) => (b.onclick = () => HR.editAttendance(e.id, b.dataset.editAtt, refresh)));
    $$('[data-make-vio]', root).forEach((b) => (b.onclick = () => {
      const k = b.dataset.k, late = +b.dataset.late, d = b.dataset.makeVio;
      const code = k === 'absent' ? 11 : k.startsWith('remote') ? 900 : late > 60 ? 7 : 1;
      HR.editViolation(null, { employee_id: e.id, code, date_from: d, date_to: d, late_minutes: k === 'late' ? late : 0, absent_days: k === 'absent' ? 1 : 0 });
    }));
  };

  HR.editAttendance = async (empId, date, refresh) => {
    const ex = (await q(HR.sb().from('attendance').select('*').eq('employee_id', empId).eq('work_date', date)))[0] || {};
    const m = HR.modal({
      title: `${t('attendance_record')} . ${HR.fmtDate(date)}`,
      size: 'narrow',
      body: `<form class="form" id="af" style="grid-template-columns:1fr 1fr">
        <div class="field full"><label class="check"><input type="checkbox" name="is_remote" ${ex.is_remote ? 'checked' : ''}> ${t('remote_day')}</label></div>
        <div class="field" data-o><label>${t('in')}</label><input class="input" type="time" name="check_in" value="${HR.time(ex.check_in) === '-' ? '' : HR.time(ex.check_in)}"></div>
        <div class="field" data-o><label>${t('out')}</label><input class="input" type="time" name="check_out" value="${HR.time(ex.check_out) === '-' ? '' : HR.time(ex.check_out)}"></div>
        <div class="field" data-r><label>${t('remote_start')}</label><input class="input" type="time" name="remote_start" value="${HR.time(ex.remote_start) === '-' ? '' : HR.time(ex.remote_start)}"></div>
        <div class="field" data-r><label>${t('remote_end')}</label><input class="input" type="time" name="remote_end" value="${HR.time(ex.remote_end) === '-' ? '' : HR.time(ex.remote_end)}"></div>
        <div class="field full"><label>${t('notes')}</label><input class="input" name="notes" value="${esc(ex.notes || '')}"></div>
      </form>`,
      foot: `${ex.id ? `<button class="btn ghost" data-del style="color:var(--red)">${ic('trash')}</button><div class="grow"></div>` : ''}<button class="btn" data-n>${t('cancel')}</button><button class="btn primary" data-y>${t('save')}</button>`
    });
    const form = $('#af', m.el);
    const tog = () => {
      const r = form.is_remote.checked;
      $$('[data-o]', form).forEach((x) => x.classList.toggle('hidden', r));
      $$('[data-r]', form).forEach((x) => x.classList.toggle('hidden', !r));
    };
    form.is_remote.onchange = tog;
    tog();
    $('[data-n]', m.el).onclick = m.close;
    if (ex.id) $('[data-del]', m.el).onclick = async () => {
      try { await q(HR.sb().from('attendance').delete().eq('id', ex.id)); m.close(); refresh && refresh(); } catch (err) { HR.fail(err); }
    };
    $('[data-y]', m.el).onclick = async () => {
      const fd = new FormData(form);
      const row = {
        employee_id: empId, work_date: date, is_remote: !!fd.get('is_remote'),
        check_in: fd.get('check_in') || null, check_out: fd.get('check_out') || null,
        remote_start: fd.get('remote_start') || null, remote_end: fd.get('remote_end') || null,
        notes: fd.get('notes') || null, source: fd.get('is_remote') ? 'email' : 'manual'
      };
      try {
        await q(HR.sb().from('attendance').upsert(row, { onConflict: 'employee_id,work_date' }));
        m.close();
        HR.toast(t('saved'), 'ok');
        refresh && refresh();
      } catch (err) { HR.fail(err); }
    };
  };

  HR.views.attendance = async (v) => {
    await HR.need('leaves');
    let cyc = HR.cycleOf(HR.today());
    let empId = '';
    const visible = S.emps.filter((e) => e.status !== 'terminated');
    const draw = async () => {
      $('#acyc').textContent = HR.cycleLabel(cyc);
      const box = $('#abody');
      box.innerHTML = HR.spinner();
      if (empId) {
        const e = HR.emp(empId);
        box.innerHTML = HR.attendanceTable(e, cyc, await HR.attendance(cyc.start, cyc.end, empId));
        HR.bindAttendance(box, e, draw);
        return;
      }
      const recs = await HR.attendance(cyc.start, cyc.end);
      const by = {};
      recs.forEach((r) => (by[r.employee_id + '|' + r.work_date] = r));
      const rows = visible.map((e) => {
        const lv = HR.leaveDaySet(e.id);
        let late = 0, lateMin = 0, absent = 0, present = 0, remote = 0;
        HR.datesIn(cyc.start, cyc.end).forEach((d) => {
          if (e.hire_date && d < e.hire_date) return;
          const r = by[e.id + '|' + d];
          const info = HR.dayInfo(d, r, lv.has(d));
          if (info.late) { late++; lateMin += info.late; }
          if (['absent', 'remote_noreport', 'missing_in'].includes(info.k)) absent++;
          if (['ontime', 'late', 'remote', 'remote_late'].includes(info.k)) present++;
          if (r && r.is_remote) remote++;
        });
        return { e, late, lateMin, absent, present, remote };
      });
      box.innerHTML = `<div class="card"><div class="table-wrap"><table class="t"><thead><tr><th>${t('employee')}</th><th class="num">${t('present_days')}</th><th class="num">${t('remote_days')}</th><th class="num">${t('late_days')}</th><th class="num">${t('late_minutes')}</th><th class="num">${t('absent_days')}</th></tr></thead><tbody>
        ${rows.map((r) => `<tr class="click" data-e="${r.e.id}"><td>${who(r.e)}</td><td class="num">${r.present}</td><td class="num">${r.remote}</td><td class="num">${r.late ? HR.badge(r.late, 'amber') : 0}</td><td class="num">${r.lateMin}</td><td class="num">${r.absent ? HR.badge(r.absent, 'red') : 0}</td></tr>`).join('') || `<tr><td colspan="6">${HR.empty()}</td></tr>`}
      </tbody></table></div></div>`;
      $$('[data-e]', box).forEach((tr) => (tr.onclick = () => { empId = tr.dataset.e; $('#aemp').value = empId; draw(); }));
    };
    v.innerHTML = `
      <div class="toolbar">
        <select class="select input" id="aemp" style="width:auto;min-width:220px"><option value="">${t('all_employees')}</option>${visible.map((e) => `<option value="${e.id}">${esc(HR.ename(e))}</option>`).join('')}</select>
        <div class="flex" style="flex-wrap:nowrap"><button class="icon-btn" id="aprev">${ic(S.lang === 'ar' ? 'right' : 'left')}</button><span class="tag" id="acyc" style="padding:4px 12px"></span><button class="icon-btn" id="anext">${ic(S.lang === 'ar' ? 'left' : 'right')}</button></div>
        <div class="grow"></div>
        ${HR.can.hr() ? `<button class="btn" id="aimp">${ic('upload')}${t('import_device')}</button><button class="btn primary" id="adet">${ic('zap')}${t('auto_detect')}</button>` : ''}
      </div>
      <div class="alert info">${ic('info')}<div>${t('att_rules', { s: S.cfg.work_start || '08:00', e: S.cfg.work_end || '16:15' })}</div></div>
      <div id="abody"></div>`;
    $('#aemp').onchange = (e) => { empId = e.target.value; draw(); };
    $('#aprev').onclick = () => { cyc = HR.shiftCycle(cyc, -1); draw(); };
    $('#anext').onclick = () => { cyc = HR.shiftCycle(cyc, 1); draw(); };
    if ($('#aimp')) {
      $('#aimp').onclick = () => importDevice(draw);
      $('#adet').onclick = () => HR.runDetect(cyc);
    }
    draw();
  };

  const parseDT = (str) => {
    str = String(str || '').trim();
    let m, y, mo, d, h, mi, ap;
    if ((m = str.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})[ T]+(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?/i))) [, y, mo, d, h, mi, ap] = m;
    else if ((m = str.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})[ T]+(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?/i))) [, d, mo, y, h, mi, ap] = m;
    else return null;
    h = +h;
    if (ap) { if (/pm/i.test(ap) && h < 12) h += 12; if (/am/i.test(ap) && h === 12) h = 0; }
    return { date: `${y}-${HR.pad(mo)}-${HR.pad(d)}`, time: `${HR.pad(h)}:${mi}` };
  };

  function importDevice(after) {
    const m = HR.modal({
      title: t('import_device'),
      body: `<p class="muted" style="margin-top:0">${t('import_device_hint')}</p><input type="file" accept=".csv,.txt" id="df" class="input"><div id="dprev" class="mt"></div>`,
      foot: `<button class="btn" data-n>${t('cancel')}</button><button class="btn primary" data-y disabled>${t('import')}</button>`
    });
    $('[data-n]', m.el).onclick = m.close;
    let out = [];
    $('#df', m.el).onchange = async (ev) => {
      const f = ev.target.files[0];
      if (!f) return;
      const rows = HR.parseCSV(await HR.readFile(f));
      const head = rows[0].map((h) => h.trim().toLowerCase());
      const idIdx = head.findIndex((h) => /^(ac[- ]?no\.?|no\.?|emp(loyee)?[ _]?(no|id|code)|user[ _]?id|id|badge|enroll(number)?|person id|pin)$/.test(h));
      let dtIdx = head.findIndex((h) => /(date[ _]?time|datetime|check[ _]?time|punch[ _]?time|^time$)/.test(h));
      const dIdx = head.findIndex((h) => /^date$/.test(h));
      const tIdx = head.findIndex((h) => /^time$/.test(h));
      const map = {};
      S.emps.forEach((e) => { if (e.device_id) map[String(e.device_id).trim()] = e.id; if (e.emp_no && !map[String(e.emp_no).trim()]) map[String(e.emp_no).trim()] = e.id; });
      const unknown = new Set();
      const g = {};
      let bad = 0;
      rows.slice(1).forEach((r) => {
        const key = String(r[idIdx] || '').trim();
        let p = null;
        if (dIdx >= 0 && tIdx >= 0 && dIdx !== tIdx) p = parseDT(r[dIdx] + ' ' + r[tIdx]);
        else if (dtIdx >= 0) p = parseDT(r[dtIdx]);
        if (!p) { bad++; return; }
        const emp = map[key];
        if (!emp) { unknown.add(key); return; }
        const k = emp + '|' + p.date;
        g[k] = g[k] || { employee_id: emp, work_date: p.date, times: [] };
        g[k].times.push(p.time);
      });
      out = Object.values(g).map((x) => {
        x.times.sort();
        const first = x.times[0], last = x.times[x.times.length - 1];
        const single = x.times.length === 1;
        return { employee_id: x.employee_id, work_date: x.work_date, check_in: single && first >= '12:00' ? null : first, check_out: single ? (first >= '12:00' ? first : null) : last, source: 'device', is_remote: false };
      });
      $('#dprev', m.el).innerHTML = `
        ${idIdx < 0 ? `<div class="alert err">${ic('alert')}<div>${t('csv_no_id')}</div></div>` : ''}
        <div class="alert ${out.length ? 'ok' : 'warn'}">${ic('info')}<div>${t('device_ready', { n: out.length })}${bad ? ' ' + t('device_bad', { n: bad }) : ''}</div></div>
        ${unknown.size ? `<div class="alert warn">${ic('alert')}<div>${t('device_unknown')}: ${esc([...unknown].slice(0, 20).join(', '))}</div></div>` : ''}`;
      $('[data-y]', m.el).disabled = !out.length;
    };
    $('[data-y]', m.el).onclick = async () => {
      try {
        for (let i = 0; i < out.length; i += 500) await q(HR.sb().from('attendance').upsert(out.slice(i, i + 500), { onConflict: 'employee_id,work_date' }));
        m.close();
        HR.toast(t('imported_n', { n: out.length }), 'ok');
        after && after();
      } catch (err) { HR.fail(err); }
    };
  }

  // ======================================================== VIOLATIONS
  HR.views.violations = async (v) => {
    await HR.need('violations');
    let cyc = HR.cycleOf(HR.today()), scope = 'cycle', st = 'open', fq = '';
    const draw = () => {
      $('#vcyc').textContent = scope === 'cycle' ? HR.cycleLabel(cyc) : t('all_time');
      const list = S.data.violations.filter((x) => {
        if (scope === 'cycle' && (x.date_from < cyc.start || x.date_from > cyc.end)) return false;
        if (st === 'open' && ['applied', 'cancelled'].includes(x.status)) return false;
        if (st !== 'open' && st !== 'all' && x.status !== st) return false;
        if (fq && !(HR.empName(x.employee_id) + ' ' + HR.vtName(x.code)).toLowerCase().includes(fq)) return false;
        return true;
      });
      const total = list.filter((x) => x.status !== 'cancelled').reduce((a, x) => a + (+x.fine_amount || 0) + (+x.wage_deduction || 0), 0);
      $('#vsum').innerHTML = `${t('n_records', { n: list.length })} . ${t('total_deductions')}: <b>${HR.money(total)}</b>`;
      $('#vtb').innerHTML = list.length
        ? list.map((x) => `<tr class="click" data-v="${x.id}">
            <td>${who(HR.emp(x.employee_id))}</td>
            <td><b style="font-weight:600">${esc(HR.vtName(x.code))}</b><div class="small muted">${t('item')} ${x.code} . ${t('occurrence_n', { n: x.occurrence })}</div></td>
            <td class="nowrap">${HR.fmtDate(x.date_from)}${x.date_to !== x.date_from ? '<br>' + HR.fmtDate(x.date_to) : ''}</td>
            <td>${esc(HR.stepText({ k: x.penalty_kind, v: x.penalty_value }))}${x.capped ? ' ' + HR.badge(t('capped'), 'blue') : ''}</td>
            <td class="num">${HR.money(x.fine_amount)}</td><td class="num">${HR.money(x.wage_deduction)}</td>
            <td>${HR.statusBadge('vs', x.status)}<div style="margin-top:4px">${HR.deadlineChip(HR.vioDeadline(x))}</div></td></tr>`).join('')
        : `<tr><td colspan="7">${HR.empty()}</td></tr>`;
      $$('#vtb tr[data-v]').forEach((tr) => (tr.onclick = () => HR.editViolation(tr.dataset.v)));
    };
    v.innerHTML = `
      <div class="toolbar">
        <div class="search">${ic('search')}<input class="input" id="vq" placeholder="${t('search')}"></div>
        <select class="select input" id="vscope" style="width:auto"><option value="cycle">${t('this_cycle')}</option><option value="all">${t('all_time')}</option></select>
        <div class="flex" style="flex-wrap:nowrap" id="vnav"><button class="icon-btn" id="vprev">${ic(S.lang === 'ar' ? 'right' : 'left')}</button><span class="tag" id="vcyc" style="padding:4px 12px"></span><button class="icon-btn" id="vnext">${ic(S.lang === 'ar' ? 'left' : 'right')}</button></div>
        <select class="select input" id="vst" style="width:auto"><option value="open">${t('open_only')}</option>${['draft', 'investigation', 'review', 'gm', 'approved', 'applied', 'cancelled'].map((s) => `<option value="${s}">${t('vs_' + s)}</option>`).join('')}<option value="all">${t('all')}</option></select>
        <div class="grow"></div>
        <button class="btn" id="vexp">${ic('download')}${t('export')}</button>
        ${HR.can.hr() ? `<button class="btn primary" id="vadd">${ic('plus')}${t('new_violation')}</button>` : ''}
      </div>
      <div class="small muted mb" id="vsum"></div>
      <div class="card"><div class="table-wrap"><table class="t" style="min-width:900px"><thead><tr><th>${t('employee')}</th><th>${t('violation')}</th><th>${t('date')}</th><th>${t('penalty')}</th><th class="num">${t('fine')}</th><th class="num">${t('wage_deduction')}</th><th>${t('status')}</th></tr></thead><tbody id="vtb"></tbody></table></div></div>`;
    $('#vq').oninput = (e) => { fq = e.target.value.toLowerCase().trim(); draw(); };
    $('#vscope').onchange = (e) => { scope = e.target.value; $('#vnav').classList.toggle('hidden', scope !== 'cycle'); draw(); };
    $('#vst').onchange = (e) => { st = e.target.value; draw(); };
    $('#vprev').onclick = () => { cyc = HR.shiftCycle(cyc, -1); draw(); };
    $('#vnext').onclick = () => { cyc = HR.shiftCycle(cyc, 1); draw(); };
    $('#vexp').onclick = () =>
      HR.downloadCSV('violations.csv', [
        ['employee', 'emp_no', 'code', 'violation', 'date_from', 'date_to', 'occurrence', 'penalty', 'fine', 'wage_deduction', 'status'],
        ...S.data.violations.map((x) => { const e = HR.emp(x.employee_id) || {}; return [HR.ename(e), e.emp_no, x.code, HR.vtName(x.code), x.date_from, x.date_to, x.occurrence, HR.stepText({ k: x.penalty_kind, v: x.penalty_value }), x.fine_amount, x.wage_deduction, t('vs_' + x.status)]; })
      ]);
    if ($('#vadd')) $('#vadd').onclick = () => HR.editViolation();
    draw();
  };

  HR.editViolation = async (id, preset) => {
    await HR.need('violations');
    const ex = id ? S.data.violations.find((x) => x.id === id) : null;
    const v = ex ? { ...ex } : { employee_id: '', code: 11, date_from: HR.today(), date_to: HR.today(), late_minutes: 0, absent_days: 0, discovered_on: HR.today(), status: 'draft', ...(preset || {}) };
    const hr = HR.can.hr();
    const ro = !hr ? 'disabled' : '';
    const m = HR.modal({
      title: ex ? `${t('violation')} . ${HR.empName(v.employee_id)}` : t('new_violation'),
      size: 'wide',
      body: `<div class="grid g21" style="align-items:start">
        <form class="form" id="vf">
          <div class="field full"><label>${t('employee')} *</label><select class="select input" name="employee_id" required ${ro}>${empOptions(v.employee_id, { blank: t('choose') })}</select></div>
          <div class="field full"><label>${t('violation_type')} *</label><select class="select input" name="code" ${ro}>${vtOptions(v.code)}</select></div>
          <div class="field"><label>${t('date_from')}</label><input class="input" type="date" name="date_from" value="${v.date_from || ''}" ${ro}></div>
          <div class="field"><label>${t('date_to')}</label><input class="input" type="date" name="date_to" value="${v.date_to || ''}" ${ro}></div>
          <div class="field"><label>${t('late_minutes')}</label><input class="input" type="number" min="0" name="late_minutes" value="${v.late_minutes || 0}" ${ro}></div>
          <div class="field"><label>${t('absent_days')}</label><input class="input" type="number" min="0" name="absent_days" value="${v.absent_days || 0}" ${ro}><span class="hint">${t('absent_auto')}</span></div>
          <div class="field"><label>${t('discovered_on')}</label><input class="input" type="date" name="discovered_on" value="${v.discovered_on || ''}" ${ro}></div>
          <div class="field"><label>${t('investigation_on')}</label><input class="input" type="date" name="investigation_on" value="${v.investigation_on || ''}" ${ro}><span class="hint">${t('art44_hint')}</span></div>
          <div class="field full"><label>${t('employee_statement')}</label><textarea class="input" name="employee_statement" ${ro}>${esc(v.employee_statement || '')}</textarea></div>
          <div class="field full"><label>${t('investigation_notes')}</label><textarea class="input" name="investigation_notes">${esc(v.investigation_notes || '')}</textarea></div>
          <div class="field full"><label>${t('notes')}</label><textarea class="input" name="notes">${esc(v.notes || '')}</textarea></div>
        </form>
        <div>
          <div class="flex mb">${HR.statusBadge('vs', v.status)}</div>
          <div id="vcalc"></div>
          ${ex && (ex.history || []).length ? `<div class="card mt"><div class="card-h"><h3>${t('history')}</h3></div><div class="card-b small">${ex.history.map((h) => `<div class="li" style="padding:8px 0"><div class="tx"><b>${esc(t('vs_' + h.to))}</b><span>${esc(h.by)} . ${HR.fmtDT(h.at)}${h.note ? '<br>' + esc(h.note) : ''}</span></div></div>`).join('')}</div></div>` : ''}
        </div>
      </div>`,
      foot: `<div class="flex" id="vact"></div><div class="grow"></div><button class="btn" data-n>${t('close')}</button>${hr ? `<button class="btn primary" data-y>${t('save')}</button>` : `<button class="btn primary" data-y>${t('save_notes')}</button>`}`
    });
    const form = $('#vf', m.el);
    const read = () => {
      const fd = new FormData(form);
      const o = { ...v };
      for (const [k, val] of fd.entries()) o[k] = val;
      o.code = Number(o.code);
      o.late_minutes = Number(o.late_minutes || 0);
      o.absent_days = Number(o.absent_days || 0);
      if (!o.date_to || o.date_to < o.date_from) o.date_to = o.date_from;
      return o;
    };
    let lastAuto = null;
    const recalc = (ev) => {
      if (hr && ev && ['date_from', 'date_to', 'code'].includes(ev.target.name)) {
        const o = read();
        const vt = HR.vtype(o.code);
        if (vt && vt.category === 'absence') {
          const wd = HR.workdays(o.date_from, o.date_to);
          if (+form.absent_days.value === 0 || +form.absent_days.value === lastAuto) { form.absent_days.value = wd; lastAuto = wd; }
        }
      }
      const o = read();
      const c = HR.calcViolation(o, id);
      if (!c) { $('#vcalc', m.el).innerHTML = `<div class="calc muted small">${t('choose_emp_type')}</div>`; return; }
      const notes = [];
      if (!c.vt.verified) notes.push(`<div class="alert warn">${ic('alert')}<div>${t('unverified_type')}</div></div>`);
      if (c.prePolicy) notes.push(`<div class="alert info">${ic('info')}<div>${t('pre_policy', { d: HR.fmtDate(S.cfg.deduction_start) })}</div></div>`);
      if (c.capped) notes.push(`<div class="alert info">${ic('info')}<div>${t('capped_note', { a: HR.money(c.capAmt) })}</div></div>`);
      if (c.overlap) notes.push(`<div class="alert err">${ic('alert')}<div>${t('art42_overlap')}</div></div>`);
      if (c.step.k === 'terminate') notes.push(`<div class="alert err">${ic('alert')}<div>${t('art80_note')}</div></div>`);
      const invLeft = c.invDeadline ? HR.diffDays(HR.today(), c.invDeadline) : null;
      const penLeft = c.penDeadline ? HR.diffDays(HR.today(), c.penDeadline) : null;
      $('#vcalc', m.el).innerHTML = `${notes.join('')}
        <div class="calc">
          <div class="calc-row"><span>${t('occurrence')}</span><b>${c.occ}</b></div>
          <div class="calc-row"><span>${t('penalty')}</span><b>${esc(HR.stepText(c.step))}</b></div>
          <div class="calc-row"><span>${t('daily_wage')}</span><b>${HR.money(c.w.daily)}</b></div>
          <div class="calc-row"><span>${t('fine')}</span><b>${HR.money(c.fine)}</b></div>
          <div class="calc-row"><span>${t('wage_deduction')}</span><b>${HR.money(c.wageDed)}</b></div>
          <div class="calc-row total"><span>${t('total')}</span><b>${HR.money(c.fine + c.wageDed)}</b></div>
          <div class="calc-row small muted"><span>${t('month_fines')}</span><span>${HR.money(c.others + c.fine)} / ${HR.money(c.capAmt)}</span></div>
        </div>
        <div class="calc mt small">
          <div class="calc-row"><span>${t('deadline_inv')}</span><b>${c.invDeadline ? HR.fmtDate(c.invDeadline) : '-'}</b></div>
          ${!o.investigation_on && invLeft != null ? `<div class="right">${HR.deadlineChip({ kind: 'inv', date: c.invDeadline })}</div>` : ''}
          <div class="calc-row"><span>${t('deadline_pen')}</span><b>${c.penDeadline ? HR.fmtDate(c.penDeadline) : '-'}</b></div>
          ${penLeft != null && !['applied', 'cancelled'].includes(o.status) ? `<div class="right">${HR.deadlineChip({ kind: 'pen', date: c.penDeadline })}</div>` : ''}
        </div>`;
      return c;
    };
    form.oninput = recalc;
    form.onchange = recalc;
    recalc();

    const save = async (newStatus, note) => {
      const o = read();
      const c = HR.calcViolation(o, id);
      if (!o.employee_id) return HR.toast(t('err_required'), 'err');
      const row = {
        employee_id: o.employee_id, code: o.code, date_from: o.date_from, date_to: o.date_to,
        late_minutes: o.late_minutes, absent_days: o.absent_days,
        discovered_on: o.discovered_on || HR.today(), investigation_on: o.investigation_on || null,
        employee_statement: o.employee_statement || null, investigation_notes: o.investigation_notes || null, notes: o.notes || null
      };
      if (c && hr) Object.assign(row, { occurrence: c.occ, penalty_kind: c.step.k, penalty_value: c.step.v == null ? null : c.step.v, fine_amount: c.fine, wage_deduction: c.wageDed, capped: c.capped });
      if (!hr) ['employee_id', 'code', 'date_from', 'date_to', 'late_minutes', 'absent_days', 'discovered_on', 'investigation_on', 'employee_statement'].forEach((k) => delete row[k]);
      if (newStatus) {
        row.status = newStatus;
        row.history = [...(v.history || []), HR.histEntry(v.status, newStatus, note)];
      }
      try {
        if (id) await q(HR.sb().from('violations').update(row).eq('id', id));
        else await q(HR.sb().from('violations').insert({ ...row, status: newStatus || 'draft', history: [HR.histEntry(null, newStatus || 'draft')] }));
        HR.invalidate('violations');
        await HR.need('violations');
        m.close();
        HR.toast(t('saved'), 'ok');
        HR.route();
        if ($('.drawer')) HR.openEmployee(o.employee_id);
      } catch (err) { HR.fail(err); }
    };
    $('[data-n]', m.el).onclick = m.close;
    $('[data-y]', m.el).onclick = () => save();

    const acts = [];
    const r = S.role;
    const add = (label, to, cls, needNote) => acts.push({ label, to, cls, needNote });
    if (hr) {
      if (v.status === 'draft') add(t('va_investigate'), 'investigation', 'dark');
      if (['draft', 'investigation'].includes(v.status)) add(t('va_review'), 'review', 'primary');
      if (v.status === 'approved') add(t('va_apply'), 'applied', 'green');
      if (r === 'admin' && v.status === 'review') add(t('va_to_gm'), 'gm', 'primary');
      if (r === 'admin' && v.status === 'gm') add(t('va_approve'), 'approved', 'green');
      if (ex && !['applied', 'cancelled'].includes(v.status)) add(t('va_cancel'), 'cancelled', 'ghost', true);
    }
    if (r === 'reviewer' && v.status === 'review') { add(t('va_return'), 'investigation', '', true); add(t('va_to_gm'), 'gm', 'primary'); }
    if (r === 'gm' && v.status === 'gm') { add(t('va_return_review'), 'review', '', true); add(t('va_approve'), 'approved', 'green'); }
    $('#vact', m.el).innerHTML =
      acts.map((a, i) => `<button class="btn ${a.cls}" data-act="${i}">${esc(a.label)}</button>`).join('') +
      (ex && hr && ['approved', 'applied', 'gm', 'review'].includes(v.status) ? `<button class="btn" data-letter>${ic('file')}${t('make_letter')}</button>` : '');
    $$('[data-act]', m.el).forEach((b) => (b.onclick = async () => {
      const a = acts[+b.dataset.act];
      let note = null;
      if (a.needNote) { note = await HR.prompt(a.label, t('note_reason'), { textarea: true }); if (note === null) return; }
      if (a.to === 'review' && !read().investigation_on && v.status !== 'gm') {
        if (!(await HR.confirm(t('warn_no_investigation'), t('continue')))) return;
      }
      save(a.to, note);
    }));
    if ($('[data-letter]', m.el)) $('[data-letter]', m.el).onclick = () => { m.close(); HR.letterFromViolation(ex); };
  };
})();
