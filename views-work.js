(function () {
  'use strict';
  const HR = window.HR;
  const { S, t, esc, ic, $, $$, q } = HR;

  // ======================================================== LEAVE & TRIPS
  const chain = (r) => {
    const steps = HR.leaveSteps(r);
    const idx = steps.indexOf(r.status);
    const rej = r.status === 'rejected';
    const rejAt = rej ? r.rejected_stage || ((r.history || []).slice(-1)[0] || {}).from : null;
    const rejIdx = rej ? steps.indexOf(rejAt) : -1;
    return `<div class="chain">${steps
      .map((s, i) => {
        let cls = '';
        if (r.status === 'approved' || (idx > i && idx >= 0)) cls = 'done';
        else if (idx === i) cls = 'now';
        if (rej) cls = i < rejIdx ? 'done' : i === rejIdx ? 'no' : '';
        return `${i ? '<span class="ln"></span>' : ''}<span class="st ${cls}"><i></i>${t('chain_' + s)}</span>`;
      })
      .join('')}</div>`;
  };
  HR.leaveChain = chain;

  HR.actLeave = async (r, approve) => {
    let note = null;
    // deciding at someone else's step: ask first
    if (['pending_reviewer', 'pending_manager', 'pending_gm'].includes(r.status)) {
      const who = HR.withWhom(r) || t('ls_' + r.status);
      if (!(await HR.confirm(t(approve ? 'on_behalf_ok' : 'on_behalf_no', { who }), t(approve ? 'on_behalf_yes' : 'on_behalf_yes_rej')))) return false;
    }
    if (!approve) {
      note = await HR.prompt(t('reject_title'), t('reject_reason_label'), { textarea: true, required: true, key: `note:leave:${r.id}:no` });
      if (note === null) return false;
    } else {
      note = await HR.prompt(t('approve_confirm', { name: HR.empName(r.employee_id) }), t('approve_comment_label'), { textarea: true, key: `note:leave:${r.id}:ok` });
      if (note === null) return false;
      note = note.trim() || null;
    }
    try {
      await q(HR.sb().rpc('leave_decide', { req: r.id, approve, reason: note }));
      ['ok', 'no'].forEach((k) => HR.keep.drop(`note:leave:${r.id}:${k}`));
      HR.kickEmails();
      HR.invalidate('leaves');
      await HR.need('leaves');
      HR.toast(approve ? t('approved_ok') : t('rejected_ok'), 'ok');
      HR.pollNotifs && HR.pollNotifs();
      return true;
    } catch (e) { HR.fail(e); return false; }
  };

  HR.requestLink = () => location.href.split('#')[0].replace(/[^/]*$/, '') + 'request.html';
  HR.trackLink = (r) => HR.requestLink() + '?track=' + (r.tracking_code || '');
  HR.mailEmployee = (r) => {
    const e = HR.emp(r.employee_id) || {};
    if (!e.email) return HR.toast(t('no_email'), 'err');
    const ar = S.lang === 'ar';
    const kind = HR.kindLabel(r.kind);
    const dates = `${r.start_date} - ${r.end_date}`;
    const res = r.status === 'approved' ? t('mail_approved') : r.status === 'rejected' ? t('mail_rejected', { stage: t('chain_' + (r.rejected_stage || 'pending_hr')) }) : t('mail_progress', { stage: t('chain_' + r.status) });
    const subject = `${kind} . ${dates} . ${t('ls_' + r.status)}`;
    const body = [ar ? `${e.full_name_ar || e.full_name_en}` : `Dear ${e.full_name_en},`, '', res, `${kind}: ${dates} (${r.days} ${t('days')})`, r.rejection_reason ? `${t('reason')}: ${r.rejection_reason}` : '', r.kind === 'annual' && r.status === 'approved' && r.balance_after != null ? `${t('balance_after_done')}: ${r.balance_after}` : '', '', `${t('track_here')}: ${HR.trackLink(r)}`, '', t('role_hr')].filter((x) => x !== null).join('\n');
    HR.keep.leaving = true;   // opening the mail app does not leave this page
    setTimeout(() => (HR.keep.leaving = false), 1000);
    location.href = `mailto:${encodeURIComponent(e.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  HR.views.leave = async (v) => {
    await HR.need('leaves');
    let kind = 'all', emps = new Set(), sts = new Set(), types = new Set(), dFrom = '', dTo = '';
    const filtered = () => S.data.leaves.filter((r) =>
      (kind === 'all' || (kind === 'trip' ? r.kind === 'business_trip' : r.kind !== 'business_trip')) &&
      (!emps.size || emps.has(r.employee_id)) &&
      (!sts.size || sts.has(r.status)) &&
      (!types.size || types.has(r.kind)) &&
      (!dFrom || r.end_date >= dFrom) && (!dTo || r.start_date <= dTo));
    const draw = () => {
      const list = filtered();
      $('#lcount').textContent = t('ms_showing', { n: list.length, total: S.data.leaves.length });
      $('#lreset').classList.toggle('hidden', !(emps.size || sts.size || types.size || dFrom || dTo));
      $('#ltb').innerHTML = list.length
        ? list.map((r) => `<tr data-id="${r.id}" class="click">
            <td>${HR.who(HR.emp(r.employee_id))}</td>
            <td>${HR.kindLabel(r.kind)}${r.submitted_via === 'link' ? ' ' + HR.badge(t('via_link'), 'grey') : ''}${r.destination ? `<div class="small muted">${r.trip_scope === 'international' ? '✈ ' : ''}${esc(r.destination)}</div>` : ''}${r.entered_by_hr ? `<div>${HR.badge(t('hr_entry'), 'blue')}</div>` : ''}</td>
            <td class="nowrap">${HR.fmtDate(r.start_date)}<br>${HR.fmtDate(r.end_date)}</td>
            <td class="num">${r.days}${HR.kindDeducts(r.kind) ? `<div class="small muted nowrap">${t('after_short')}: ${r.status === 'approved' && r.balance_after != null ? r.balance_after : HR.balanceInfo(r.employee_id, r.start_date, r.id).available - r.days}</div>` : ''}</td>
            <td>${chain(r)}<div style="margin-top:4px">${HR.statusBadge('ls', r.status)}</div>${HR.withWhom(r) ? `<div class="small muted" style="margin-top:4px;display:flex;align-items:center;gap:4px"><span style="display:inline-flex;width:13px;height:13px;flex:none">${ic('clock')}</span>${esc(HR.withWhom(r))}</div>` : ''}${r.status === 'rejected' && r.rejection_reason ? `<div class="small" style="color:var(--red-d);margin-top:4px;max-width:280px">${esc(r.rejection_reason)}</div>` : ''}</td>
            <td class="right">${HR.canActLeave(r) ? `<div style="display:flex;flex-direction:column;gap:6px;align-items:stretch;min-width:84px"><button class="btn sm green" data-ok="${r.id}" style="justify-content:center">${ic('check')}${t('approve')}</button><button class="btn sm" data-no="${r.id}" style="justify-content:center">${t('reject')}</button></div>` : ''}</td></tr>`).join('')
        : `<tr><td colspan="6">${HR.empty()}</td></tr>`;
      $$('[data-ok]').forEach((b) => (b.onclick = async (e) => { e.stopPropagation(); if (await HR.actLeave(S.data.leaves.find((x) => x.id === b.dataset.ok), true)) draw(); HR.refreshInbox(); }));
      $$('[data-no]').forEach((b) => (b.onclick = async (e) => { e.stopPropagation(); if (await HR.actLeave(S.data.leaves.find((x) => x.id === b.dataset.no), false)) draw(); HR.refreshInbox(); }));
      $$('#ltb tr[data-id]').forEach((tr) => (tr.onclick = () => HR.viewLeave(tr.dataset.id, draw)));
    };
    v.innerHTML = `
      <div class="ptabs" id="lkind"><button data-k="all" class="on">${t('all')}</button><button data-k="leave">${t('leaves')}</button><button data-k="trip">${t('trips')}</button></div>
      <div class="toolbar">
        <div class="grow"></div>
        <button class="btn" id="lexp">${ic('download')}${t('export')}</button>
        ${HR.can.hr() ? `<button class="btn" id="llink">${ic('link')}${t('request_link')}</button>` : ''}
        <button class="btn" id="ltrip">${ic('briefcase')}${t('new_trip')}</button>
        <button class="btn primary" id="ladd">${ic('plus')}${t('new_request')}</button>
      </div>
      <div class="filters">
        <div id="fem"></div><div id="fst"></div><div id="fty"></div>
        <label class="fdate"><span>${t('ms_from')}</span><input class="input" type="date" id="fdf"></label>
        <label class="fdate"><span>${t('ms_to')}</span><input class="input" type="date" id="fdt"></label>
        <button class="btn sm hidden" id="lreset">${ic('x')}${t('ms_reset')}</button>
        <div class="grow"></div><span class="small muted" id="lcount"></span>
      </div>
      <div class="alert info">${ic('info')}<div>${t('leave_flow_note')}</div></div>
      <div class="card"><div class="table-wrap"><table class="t" style="min-width:760px"><thead><tr><th>${t('employee')}</th><th>${t('type')}</th><th>${t('dates')}</th><th class="num">${t('days')}</th><th>${t('approval_path')}</th><th></th></tr></thead><tbody id="ltb"></tbody></table></div></div>`;
    $$('#lkind button').forEach((b) => (b.onclick = () => { kind = b.dataset.k; $$('#lkind button').forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
    const usedEmps = new Set(S.data.leaves.map((r) => r.employee_id));
    const empOpts = S.emps.filter((e) => usedEmps.has(e.id) || e.status !== 'terminated').map((e) => ({ value: e.id, label: HR.empName(e.id), sub: [e.emp_no, e.department].filter(Boolean).join(' . '), alt: [e.full_name_en, e.full_name_ar].filter(Boolean).join(' ') }));
    const fEm = HR.multiSelect($('#fem'), { allLabel: t('ms_all_emps'), options: empOpts, search: true, icon: 'users', onChange: (x) => { emps = x; draw(); } });
    const fSt = HR.multiSelect($('#fst'), { allLabel: t('all_statuses'), icon: 'check', options: ['pending_hr', 'pending_reviewer', 'pending_manager', 'pending_gm', 'approved', 'rejected', 'cancelled'].filter((k) => k !== 'pending_manager' || (S.cfg && S.cfg.leave_manager_step)).map((k) => ({ value: k, label: t('ls_' + k) })), onChange: (x) => { sts = x; draw(); } });
    const fTy = HR.multiSelect($('#fty'), { allLabel: t('ms_all_types'), icon: 'calendar', options: HR.kindCodes().map((k) => ({ value: k, label: HR.kindLabel(k) })), onChange: (x) => { types = x; draw(); } });
    $('#fdf').onchange = (e) => { dFrom = e.target.value; draw(); };
    $('#fdt').onchange = (e) => { dTo = e.target.value; draw(); };
    $('#lreset').onclick = () => { $('#fdf').value = ''; $('#fdt').value = ''; dFrom = dTo = ''; fEm.clear(); fSt.clear(); fTy.clear(); draw(); };
    const lq = (location.hash.match(/req=([0-9a-f-]+)/) || [])[1];
    if (lq) setTimeout(() => HR.viewLeave(lq, draw), 50);
    $('#ladd').onclick = () => HR.newLeave(null, draw);
    if ($('#llink')) $('#llink').onclick = () => {
      const link = HR.requestLink();
      const m = HR.modal({ title: t('request_link'), size: 'narrow', body: `<p class="muted" style="margin-top:0">${t('request_link_hint')}</p><div class="flex"><input class="input" value="${esc(link)}" readonly dir="ltr" style="flex:1"><button class="btn primary" id="cpl">${t('copy')}</button></div>`, foot: `<a class="btn" href="${esc(link)}" target="_blank" rel="noopener">${t('open_link')}</a><button class="btn" data-n>${t('close')}</button>` });
      $('[data-n]', m.el).onclick = m.close;
      $('#cpl', m.el).onclick = async () => { try { await navigator.clipboard.writeText(link); HR.toast(t('copied'), 'ok'); } catch (e) { /* ignore */ } };
    };
    $('#ltrip').onclick = () => HR.newLeave('business_trip', draw);
    $('#lexp').onclick = () => HR.downloadCSV('leave_requests.csv', [['employee', 'type', 'start', 'end', 'days', 'scope', 'destination', 'purpose', 'per_diem', 'advance', 'status'], ...filtered().map((r) => [HR.empName(r.employee_id), HR.kindLabel(r.kind), r.start_date, r.end_date, r.days, r.trip_scope ? t('scope_' + r.trip_scope) : '', r.destination, r.purpose, r.per_diem, r.advance_amount, t('ls_' + r.status)])]);
    draw();
  };

  HR.newLeave = (kind, after, empId) => {
    const hr = HR.can.hr();
    if (!hr && !S.myEmp) return HR.toast(t('not_linked'), 'err');
    const sel = empId || (hr ? '' : S.myEmp);
    const m = HR.modal({
      title: kind === 'business_trip' ? t('new_trip') : t('new_request'),
      key: `leave:new:${kind}:${sel || ''}`,
      size: 'wide',
      body: `<form class="form" id="lf">
        <div class="field full"><label>${t('employee')} *</label>${hr ? `<select class="select input" name="employee_id" required>${HR.empOptions(sel, { blank: t('choose') })}</select>` : `<input class="input" value="${esc(HR.empName(S.myEmp))}" disabled><input type="hidden" name="employee_id" value="${S.myEmp}">`}</div>
        <div class="field full"><label>${t('type')}</label><select class="select input" name="kind">${HR.kindCodes().map((k) => `<option value="${k}" ${k === (kind || 'annual') ? 'selected' : ''}>${HR.kindLabel(k)}</option>`).join('')}</select></div>
        <div class="field"><label>${t('start_date')}</label><input class="input" type="date" name="start_date" required value="${HR.today()}"></div>
        <div class="field"><label>${t('end_date')}</label><input class="input" type="date" name="end_date" required value="${HR.today()}"></div>
        <h4 data-trip>${t('trip_details')}</h4>
        <div class="field" data-trip><label>${t('trip_scope')}</label><select class="select input" name="trip_scope"><option value="domestic">${t('scope_domestic')}</option><option value="international">${t('scope_international')}</option></select></div>
        <div class="field" data-trip><label>${t('destination')} *</label><input class="input" name="destination"></div>
        <div class="field full" data-trip><label>${t('purpose')}</label><input class="input" name="purpose"></div>
        <div class="field" data-trip><label>${t('per_diem_rate')}</label><input class="input" type="number" step="0.01" min="0" name="per_diem_rate"></div>
        <div class="field" data-trip><label>${t('advance_amount')}</label><input class="input" type="number" step="0.01" min="0" name="advance_amount"></div>
        <div class="field" data-trip><label class="check"><input type="checkbox" name="ticket_needed"> ${t('ticket_needed')}</label></div>
        <div class="field" data-trip><label class="check"><input type="checkbox" name="hotel_needed"> ${t('hotel_needed')}</label></div>
        <div class="field full"><label>${t('notes')}</label><textarea class="input" name="notes"></textarea></div>
        ${hr ? `<div class="field full"><label>${t('entry_mode')}</label><div class="ptabs" style="margin:0" id="emode"><button type="button" data-m="flow" class="on">${t('mode_flow')}</button><button type="button" data-m="approved">${t('mode_approved')}</button></div><span class="hint" id="emhint">${t('mode_flow_hint')}</span></div>` : ''}
        <div class="full" id="lcalc"></div>
      </form>`,
      foot: `<button class="btn" data-n>${t('cancel')}</button><button class="btn primary" data-y>${t('submit')}</button>`
    });
    const f = $('#lf', m.el);
    let mode = 'flow';
    if (hr) $$('#emode button', m.el).forEach((b) => (b.onclick = () => {
      mode = b.dataset.m;
      $$('#emode button', m.el).forEach((x) => x.classList.toggle('on', x === b));
      $('#emhint', m.el).textContent = t(mode === 'flow' ? 'mode_flow_hint' : 'mode_approved_hint');
    }));
    const upd = () => {
      const trip = f.kind.value === 'business_trip';
      $$('[data-trip]', f).forEach((x) => x.classList.toggle('hidden', !trip));
      f.destination.required = trip;
      const days = HR.leaveDays(f.kind.value, f.start_date.value, f.end_date.value);
      const e = HR.emp(f.employee_id.value);
      let extra = '';
      if (trip) {
        const rate = Number(f.per_diem_rate.value) || 0;
        extra = `<div class="calc-row"><span>${t('per_diem_total')}</span><b>${HR.money(rate * days)}</b></div>`;
      } else if (e && HR.kindDeducts(f.kind.value)) {
        const bi = HR.balanceInfo(e.id, f.start_date.value || HR.today());
        const aft = bi.available - days;
        extra = `<div class="calc-row"><span>${t('balance_before')}</span><b>${bi.available}</b></div><div class="calc-row total" style="color:${aft < 0 ? 'var(--red)' : 'var(--green)'}"><span>${t('balance_after')}</span><b>${aft}</b></div>${aft < 0 ? `<div class="alert warn" style="margin:8px 0 0">${ic('alert')}<div>${t('over_balance')}</div></div>` : ''}`;
      }
      $('#lcalc', m.el).innerHTML = `<div class="calc"><div class="calc-row"><span>${t(trip ? 'calendar_days' : S.cfg.leave_count === 'calendar' ? 'calendar_days' : 'working_days')}</span><b>${days}</b></div>${extra}</div>`;
    };
    f.oninput = upd;
    f.onchange = upd;
    upd();
    $('[data-n]', m.el).onclick = m.close;
    $('[data-y]', m.el).onclick = async () => {
      if (!f.reportValidity()) return;
      const fd = new FormData(f);
      const row = {};
      for (const [k, val] of fd.entries()) row[k] = val === '' ? null : val;
      if (row.end_date < row.start_date) return HR.toast(t('err_dates'), 'err');
      const trip = row.kind === 'business_trip';
      row.days = HR.leaveDays(row.kind, row.start_date, row.end_date);
      row.ticket_needed = !!fd.get('ticket_needed');
      row.hotel_needed = !!fd.get('hotel_needed');
      if (trip) {
        row.per_diem_rate = row.per_diem_rate ? Number(row.per_diem_rate) : null;
        row.per_diem = row.per_diem_rate ? HR.round2(row.per_diem_rate * row.days) : null;
        row.advance_amount = row.advance_amount ? Number(row.advance_amount) : null;
      } else ['trip_scope', 'destination', 'purpose', 'per_diem_rate', 'advance_amount'].forEach((k) => (row[k] = null));
      row.entered_by_hr = hr && row.employee_id !== S.myEmp;
      row.submitted_via = hr && row.employee_id !== S.myEmp ? 'hr' : 'app';
      row.status = hr && mode === 'approved' ? 'approved' : 'pending_hr';
      row.history = hr && mode === 'approved' ? [HR.histEntry(null, 'approved', t('recorded_approved'))] : [HR.histEntry(null, 'pending_hr')];
      try {
        await q(HR.sb().from('leave_requests').insert(row));
        HR.kickEmails();
        HR.invalidate('leaves');
        await HR.need('leaves');
        m.close();
        HR.toast(row.status === 'approved' ? t('recorded_ok') : t('submitted_ok'), 'ok');
        after ? after() : HR.route();
        HR.refreshInbox();
      } catch (e) { HR.fail(e); }
    };
  };

  HR.balanceBox = (r) => {
    if (!HR.kindDeducts(r.kind)) return `<div class="alert info mt">${ic('info')}<div>${t('not_deducted')}</div></div>`;
    const b = HR.balanceInfo(r.employee_id, r.start_date, r.id);
    const frozen = r.status === 'approved' && r.balance_before != null;
    const before = frozen ? Number(r.balance_before) : b.available;
    const after = frozen ? Number(r.balance_after) : before - Number(r.days || 0);
    return `<div class="card mt"><div class="card-h"><h3>${ic('calendar').replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-3px"')} ${t('bal_title')}</h3>${frozen ? HR.badge(t('balance_frozen'), 'green') : HR.badge(t('balance_live'), 'blue')}</div><div class="card-b"><div class="calc">
      <div class="calc-row"><span>${t('bal_opening', { d: HR.fmtDate(b.od) })}</span><b>${b.open}</b></div>
      ${b.credit ? `<div class="calc-row"><span>${t('bal_credited')}</span><b>+ ${b.credit}</b></div>` : ''}
      ${b.lost ? `<div class="calc-row"><span>${t('bal_lost')}</span><b>- ${b.lost}</b></div>` : ''}
      ${b.carryLeft ? `<div class="calc-row small" style="color:var(--amber,#B86E00)"><span>${t('bal_carry_left', { n: b.carryLeft, d: HR.fmtDate(b.carryDeadline) })}</span><span></span></div>` : ''}
      <div class="calc-row"><span>${t('bal_taken')}</span><b>- ${b.used}</b></div>
      <div class="calc-row total"><span>${t('balance_before')}</span><b>${before}</b></div>
      <div class="calc-row"><span>${t('this_request')}</span><b>- ${r.days}</b></div>
      <div class="calc-row total" style="color:${after < 0 ? 'var(--red)' : 'var(--green)'}"><span>${t(r.status === 'approved' ? 'balance_after_done' : 'balance_after')}</span><b>${after}</b></div>
      ${b.pending && r.status !== 'approved' ? `<div class="calc-row small muted"><span>${t('other_pending')}</span><span>${b.pending}</span></div>` : ''}
    </div>${after < 0 ? `<div class="alert err mt">${ic('alert')}<div>${t('over_balance_n', { n: -after })}</div></div>` : ''}</div></div>`;
  };

  // the branch's own Leave Request Form, filled from the request
  HR.printLeaveForm = (r) => {
    if (r.kind === 'business_trip' && r.form_data && r.form_data.trip && HR.printTripForm) return HR.printTripForm(r);
    if (r.kind === 'carry_over' && HR.printCarryForm) return HR.printCarryForm(r);
    const e = HR.emp(r.employee_id) || {};
    const trip = r.kind === 'business_trip';
    const fdx = r.form_data || {};
    const b = HR.balanceInfo(r.employee_id, r.start_date, r.id);
    const frozen = r.status === 'approved' && r.balance_before != null;
    const before = frozen ? Number(r.balance_before) : b.available;
    const after = frozen ? Number(r.balance_after) : before - Number(r.days || 0);
    const deducts = HR.kindDeducts(r.kind);
    const pd = (s) => { if (!s) return ''; const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
    const long = (s) => (s ? pd(s).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '');
    const join = (s) => (s ? pd(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '');
    const lt = (S.ltypes || []).find((x) => x.code === r.kind);
    const kindEn = (lt && lt.name_en) || HR.kindLabel(r.kind);
    const hist = r.history || [];
    const step = (st) => hist.find((x) => x.from === st && x.to !== 'rejected' && x.to !== 'cancelled');
    const hr = step('pending_hr');
    const chain = ['pending_hr', 'pending_reviewer', 'pending_manager', 'pending_gm'].map((st) => {
      const h = hist.find((x) => x.from === st);
      if (!h) return '';
      const lab = { pending_hr: 'HR', pending_reviewer: 'Review', pending_manager: 'Manager', pending_gm: 'GM' }[st];
      const d = new Date(h.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      return `${lab}: ${h.to === 'rejected' ? 'Rejected' : 'Approved'} by ${esc(h.by || '')} on ${d}${h.note ? ' (' + esc(h.note) + ')' : ''}`;
    }).filter(Boolean);
    const remarks = [r.status === 'rejected' ? 'Status: Rejected' : r.status === 'approved' ? 'Status: Approved' : '', ...chain].filter(Boolean).join('<br>');
    const base = location.href.split('#')[0].replace(/[^/]*$/, '');
    const w = window.open('', '_blank');
    if (!w) return HR.toast(t('popup_blocked'), 'err');
    const lab = (x) => `<td class="lb">${x}</td>`;
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${trip ? 'Business Trip' : 'Leave'} Request Form . ${esc(e.full_name_en || '')}</title>
      <meta name="author" content="Khadijah Kinanah">
      <style>
        @page{size:A4;margin:12mm}
        *{box-sizing:border-box}
        body{margin:0;font-family:Cambria,"Cambria Math",Georgia,"Times New Roman",serif;color:#000;font-size:12.5px}
        .pg{border:1px solid #000;min-height:270mm;padding:26px 34px 30px}
        .logo{text-align:center;margin:4px 0 8px}.logo img{height:34px}
        h1{text-align:center;font-size:20px;margin:6px 0 22px}
        .to{font-weight:700;margin:0 0 14px;font-size:13px;padding-inline-start:40px}
        .rule{border-top:1px solid #000;margin:10px 40px 30px}
        h2{color:#1F4E79;font-size:16px;margin:0 0 10px;padding-inline-start:40px}
        table{width:100%;border-collapse:collapse;margin-bottom:28px}
        td{border:1px solid #000;padding:7px 8px;vertical-align:middle;line-height:1.3}
        td.lb{background:#EEECE1;font-weight:700;width:20%}
        .red{color:#E00000;font-weight:700}
        .b{font-weight:700}
        .muted{color:#777}
        .sig{color:#1F4E79;font-weight:700;font-size:14px;padding-inline-start:40px;margin:6px 0 0}
        .sig span{display:inline-block;width:170px;border-bottom:1px solid #000;margin-inline-start:8px}
        .admin{width:92%;margin:34px auto 0}
        .admin td.lb{background:#fff;width:33%}
        .admin .hd{font-weight:700}.admin .hd small{display:block;font-weight:400;font-style:italic;font-size:10px}
        .foot{text-align:center;font-size:9.5px;color:#888;margin-top:14px}
        @media screen{body{background:#eee}.pg{background:#fff;max-width:210mm;margin:16px auto}}
      </style></head><body><div class="pg">
      <div class="logo"><img src="${base}marubeni-logo.png" alt="Marubeni"></div>
      <h1>${trip ? 'Business Trip Request Form' : r.kind === 'carry_over' ? 'Leave Carry-over Request Form' : 'Leave Request Form'}</h1>
      <p class="to">To: Marubeni Corporation (Riyadh Branch)</p>
      <p class="to">General Manager</p>
      <div class="rule"></div>
      <h2>Application Information:</h2>
      <table>
        <tr>${lab('Employee Name')}<td class="b" style="width:30%">${esc(e.full_name_en || '')}</td>${lab('Position')}<td class="b">${esc(e.job_title || '')}</td></tr>
        <tr>${lab('Department')}<td>${esc(e.department || '')}</td>${lab('IN / OUT')}<td class="b">${trip ? (r.trip_scope === 'international' ? 'Outside KSA' : r.trip_scope ? 'Inside KSA' : '') : esc(fdx.in_out || '')}</td></tr>
        <tr>${lab('Requesting Date')}<td>${long(r.created_at)}</td>${lab('Contact During Leave')}<td>${esc(fdx.contact || (e.phone && !/x/i.test(e.phone) ? e.phone : ''))}</td></tr>
        <tr>${lab('Ref (optional)')}<td colspan="3">${esc((r.tracking_code || '').toUpperCase())}</td></tr>
      </table>
      <h2>${trip ? 'Trip Information:' : 'Leave Information:'}</h2>
      <table>
        <tr>${lab('Date of Join:')}<td colspan="3" class="red">${join(e.hire_date)}</td></tr>
        <tr>${lab(trip ? 'Destination:' : 'Leave Type:')}<td colspan="3">${trip ? esc(r.destination || '') : esc(kindEn)}</td></tr>
        <tr>${lab('Required No. of Days:')}<td colspan="3">${r.days}</td></tr>
        <tr>${lab('From')}<td style="width:30%">${long(r.start_date)}</td>${lab('To')}<td>${long(r.end_date)}</td></tr>
        <tr>${lab('Remarks:')}<td colspan="3">${esc(r.notes || '')}</td></tr>
      </table>
      <p class="sig">Employee Signature:<span>${fdx.signature ? `<img src="${fdx.signature}" alt="" style="height:46px;vertical-align:bottom">` : fdx.signed_name ? `<i style="font-family:'Segoe Script','Brush Script MT',cursive;font-weight:400;color:#000">${esc(fdx.signed_name)}</i>` : '&nbsp;'}</span></p>${fdx.signed_at ? `<p style="padding-inline-start:40px;font-size:10.5px;color:#666;margin:2px 0 0">Signed online by ${esc(fdx.signed_name || '')} on ${new Date(fdx.signed_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</p>` : ''}
      <div class="rule" style="margin-top:30px"></div>
      <table class="admin">
        <tr><td colspan="2" class="hd">Additional Remarks:<small>Note: To be filled by administrative only.</small>${remarks ? `<div style="font-weight:400;margin-top:6px;font-size:11.5px">${remarks}</div>` : ''}</td></tr>
        <tr>${lab('Total Leave Balance:')}<td>${deducts ? before + ' days' : ''}</td></tr>
        <tr>${lab('Remaining Leave Balance:')}<td>${deducts ? (r.status === 'rejected' || r.status === 'cancelled' ? before : after) + ' days' : ''}</td></tr>
        <tr>${lab('Validated By:')}<td>${hr ? esc(hr.by || '') + ' . ' + new Date(hr.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</td></tr>
      </table>
      </div>${HR.formTools ? HR.formTools(`${trip ? 'Business_Trip' : r.kind === 'carry_over' ? 'Carry_Over' : 'Leave'}_Request_${(e.full_name_en || 'Employee').replace(/[^A-Za-z0-9]+/g, '_')}_${String(r.start_date || '').slice(0, 10)}.pdf`) : '<script>window.onload=()=>setTimeout(()=>window.print(),300)<\/script>'}</body></html>`);
    w.document.close();
  };

  HR.editLeaveDetails = (r, after) => {
    const m = HR.modal({
      title: t('edit_details'),
      key: 'leave:' + r.id,
      name: `${t('edit_details')} . ${HR.empName(r.employee_id)}`,
      body: `<div class="alert info">${ic('info')}<div>${t('edit_details_hint')}</div></div><form class="form" id="ed">
        <div class="field full"><label>${t('type')}</label><select class="select input" name="kind">${HR.kindCodes().map((k) => `<option value="${k}" ${k === r.kind ? 'selected' : ''}>${HR.kindLabel(k)}</option>`).join('')}</select></div>
        <div class="field"><label>${t('start_date')}</label><input class="input" type="date" name="start_date" value="${r.start_date}" required></div>
        <div class="field"><label>${t('end_date')}</label><input class="input" type="date" name="end_date" value="${r.end_date}" required></div>
        <div class="field"><label>${t('days')}</label><input class="input" type="number" step="0.5" min="0" name="days" value="${r.days}"><span class="hint">${t('days_auto_hint')}</span></div>
        <div class="field"><label>${t('destination')}</label><input class="input" name="destination" value="${esc(r.destination || '')}"></div>
        <div class="field"><label>${t('per_diem_rate')}</label><input class="input" type="number" step="0.01" min="0" name="per_diem_rate" value="${r.per_diem_rate || ''}"></div>
        <div class="field"><label>${t('advance_amount')}</label><input class="input" type="number" step="0.01" min="0" name="advance_amount" value="${r.advance_amount || ''}"></div>
        <div class="field full"><label>${t('notes')}</label><textarea class="input" name="notes">${esc(r.notes || '')}</textarea></div>
      </form>`,
      foot: `<button class="btn" data-n>${t('cancel')}</button><button class="btn primary" data-y>${t('save')}</button>`
    });
    const f = $('#ed', m.el);
    let auto = true;
    f.days.oninput = () => (auto = false);
    const rec = () => { if (auto) f.days.value = HR.leaveDays(f.kind.value, f.start_date.value, f.end_date.value); };
    f.start_date.onchange = rec; f.end_date.onchange = rec; f.kind.onchange = rec;
    $('[data-n]', m.el).onclick = m.close;
    $('[data-y]', m.el).onclick = async () => {
      if (!f.reportValidity()) return;
      if (f.end_date.value < f.start_date.value) return HR.toast(t('err_dates'), 'err');
      const trip = f.kind.value === 'business_trip';
      const days = Number(f.days.value) || 0;
      const rate = trip && f.per_diem_rate.value ? Number(f.per_diem_rate.value) : null;
      const row = { kind: f.kind.value, start_date: f.start_date.value, end_date: f.end_date.value, days, destination: trip ? f.destination.value || null : null, per_diem_rate: rate, per_diem: rate ? HR.round2(rate * days) : null, advance_amount: trip && f.advance_amount.value ? Number(f.advance_amount.value) : null, notes: f.notes.value || null, history: [...(r.history || []), { at: new Date().toISOString(), by: S.profile.full_name || S.profile.email, role: S.role, from: r.status, to: r.status, note: t('details_edited') }] };
      try { await q(HR.sb().from('leave_requests').update(row).eq('id', r.id)); HR.invalidate('leaves'); await HR.need('leaves'); m.close(); HR.toast(t('saved'), 'ok'); HR.viewLeave(r.id, after); } catch (e) { HR.fail(e); }
    };
  };

  HR.viewLeave = (id, after) => {
    const r = S.data.leaves.find((x) => x.id === id);
    if (!r) { HR.toast(t('req_not_found'), 'err'); return; }
    const mine = r.employee_id === S.myEmp;
    const m = HR.modal({
      title: `${HR.kindLabel(r.kind)} . ${HR.empName(r.employee_id)}`,
      body: `${r.attachment_path ? `<div class="att-banner">${ic('file')}<div><b>${t('submitted_form')}</b><span>${esc(r.attachment_path.split('/').pop().replace(/^[0-9a-f-]+_/, ''))}</span></div><button class="btn sm primary" id="latt2">${ic('eye')}${t('open_form')}</button></div>` : ''}
        <div class="mb">${chain(r)}</div>
        ${r.status === 'rejected' ? `<div class="alert err">${ic('x')}<div><b>${t('rejected_at', { stage: t('chain_' + (r.rejected_stage || 'pending_hr')) })}</b><br>${esc(r.rejection_reason || '')}</div></div>` : ''}
        ${r.status === 'approved' ? `<div class="alert ok">${ic('check')}<div>${t('fully_approved')}</div></div>` : ''}
        <dl class="kv"><div><dt>${t('dates')}</dt><dd>${HR.fmtDate(r.start_date)} - ${HR.fmtDate(r.end_date)}</dd></div><div><dt>${t('days')}</dt><dd>${r.days}</dd></div>
        ${r.destination ? `<div><dt>${t('destination')}</dt><dd>${esc(r.destination)}</dd></div>` : ''}${r.purpose ? `<div><dt>${t('purpose')}</dt><dd>${esc(r.purpose)}</dd></div>` : ''}
        ${r.trip_scope ? `<div><dt>${t('trip_scope')}</dt><dd>${t('scope_' + r.trip_scope)}</dd></div>` : ''}
        ${r.per_diem ? `<div><dt>${t('per_diem_total')}</dt><dd>${HR.money(r.per_diem)}${r.per_diem_rate ? ` <span class="small muted">(${HR.money(r.per_diem_rate)} x ${r.days})</span>` : ''}</dd></div>` : ''}
        ${r.advance_amount ? `<div><dt>${t('advance_amount')}</dt><dd>${HR.money(r.advance_amount)}</dd></div>` : ''}
        ${r.kind === 'business_trip' ? `<div><dt>${t('logistics')}</dt><dd>${[r.ticket_needed ? t('ticket_needed') : '', r.hotel_needed ? t('hotel_needed') : ''].filter(Boolean).join(' . ') || '-'}</dd></div>` : ''}
        ${r.entered_by_hr ? `<div><dt>${t('entered_by')}</dt><dd>${t('role_hr')}</dd></div>` : ''}
        <div><dt>${t('submitted_via')}</dt><dd>${t('via_' + (r.submitted_via || 'app'))}</dd></div>
        ${r.attachment_path ? `<div><dt>${t('attachment')}</dt><dd><button class="btn sm" id="latt">${ic('download')}${t('download')}</button></dd></div>` : ''}${r.notes ? `<div><dt>${t('notes')}</dt><dd>${esc(r.notes)}</dd></div>` : ''}</dl>
        ${HR.balanceBox(r)}
        <div class="card mt"><div class="card-h"><h3>${t('history')}</h3></div><div class="card-b small">${(r.history || []).map((h) => `<div class="li" style="padding:8px 0"><div class="tx"><b>${esc(h.from === h.to ? t('details_edited') : h.to === 'rejected' ? t('rejected_by_stage', { stage: t('chain_' + h.from) }) : h.from ? t('approved_by_stage', { stage: t('chain_' + h.from) }) : t('submitted_label'))}</b><span>${esc(h.by)} . ${HR.fmtDT(h.at)}${h.note ? '<br>' + esc(h.note) : ''}</span></div></div>`).join('') || '-'}</div></div>`,
      foot: `${mine && r.status.startsWith('pending') ? `<button class="btn ghost" data-c style="color:var(--red)">${t('cancel_request')}</button>` : ''}${HR.can.hr() && r.status.startsWith('pending') ? `<button class="btn" data-edit>${ic('edit')}${t('edit_details')}</button>` : ''}${HR.can.staff() ? `<button class="btn" data-pf>${ic('printer')}${t('print_form')}</button>` : ''}${HR.can.hr() && r.kind === 'business_trip' && HR.editTripMoney ? `<button class="btn" data-money>💵 ${({ ar: 'السلفة والتسوية', ja: '前借・精算' })[HR.S.lang] || 'Advance & settlement'}</button>` : ''}${HR.can.hr() ? `<button class="btn" data-mail>${ic('mail')}${t('notify_employee')}</button><button class="btn ghost" data-track title="${t('copy_track')}">${ic('link')}</button>` : ''}${HR.can.hr() ? `<button class="btn ghost" data-del style="color:var(--red)">${ic('trash')}</button>` : ''}<div class="grow"></div><button class="btn" data-n>${t('close')}</button>${HR.canActLeave(r) ? `<button class="btn" data-no>${t('reject')}</button><button class="btn green" data-ok>${t('approve')}</button>` : ''}`
    });
    $('[data-n]', m.el).onclick = m.close;
    if ($('[data-mail]', m.el)) $('[data-mail]', m.el).onclick = () => HR.mailEmployee(r);
    if ($('[data-pf]', m.el)) $('[data-pf]', m.el).onclick = () => HR.printLeaveForm(r);
    if ($('[data-money]', m.el)) $('[data-money]', m.el).onclick = () => { m.close(); HR.editTripMoney(r, after); };
    if ($('[data-track]', m.el)) $('[data-track]', m.el).onclick = async () => { try { await navigator.clipboard.writeText(HR.trackLink(r)); HR.toast(t('copied'), 'ok'); } catch (e) { HR.toast(HR.trackLink(r)); } };
    if ($('#latt2', m.el)) $('#latt2', m.el).onclick = async () => { const { data, error } = await HR.sb().storage.from('leave-forms').createSignedUrl(r.attachment_path, 300); if (error) return HR.fail(error); window.open(data.signedUrl, '_blank'); };
    if ($('[data-edit]', m.el)) $('[data-edit]', m.el).onclick = () => { m.close(); HR.editLeaveDetails(r, after); };
    if ($('#latt', m.el)) $('#latt', m.el).onclick = async () => { const { data, error } = await HR.sb().storage.from('leave-forms').createSignedUrl(r.attachment_path, 120); if (error) return HR.fail(error); window.open(data.signedUrl, '_blank'); };
    const done = () => { m.close(); after ? after() : HR.route(); HR.refreshInbox(); };
    if ($('[data-ok]', m.el)) $('[data-ok]', m.el).onclick = async () => (await HR.actLeave(r, true)) && done();
    if ($('[data-no]', m.el)) $('[data-no]', m.el).onclick = async () => (await HR.actLeave(r, false)) && done();
    if ($('[data-c]', m.el)) $('[data-c]', m.el).onclick = async () => {
      try { await q(HR.sb().from('leave_requests').update({ status: 'cancelled', history: [...(r.history || []), HR.histEntry(r.status, 'cancelled')] }).eq('id', r.id)); HR.invalidate('leaves'); await HR.need('leaves'); done(); } catch (e) { HR.fail(e); }
    };
    if ($('[data-del]', m.el)) $('[data-del]', m.el).onclick = async () => {
      if (!(await HR.confirm(t('confirm_delete'), t('delete')))) return;
      try { await q(HR.sb().from('leave_requests').delete().eq('id', r.id)); HR.invalidate('leaves'); await HR.need('leaves'); done(); } catch (e) { HR.fail(e); }
    };
  };

  // ======================================================== LETTERS
  const tpl = (kind, lang, e, vio) => {
    const L = (window.HR_TEMPLATES || {})[lang] || {};
    const T = L[kind] || L.general || { subject: '', body: '' };
    const c = vio ? HR.calcViolation(vio, vio.id) : null;
    const name = lang === 'ar' ? e.full_name_ar || e.full_name_en : e.full_name_en;
    const prev = HR.S.lang;
    HR.S.lang = lang;
    const vals = {
      name, title: e.job_title || '', emp_no: e.emp_no || '', date: HR.fmtDate(HR.today()),
      violation: vio ? HR.vtName(vio.code) : '',
      code: vio ? vio.code : '',
      dates: vio ? (vio.date_from === vio.date_to ? HR.fmtDate(vio.date_from) : `${HR.fmtDate(vio.date_from)} - ${HR.fmtDate(vio.date_to)}`) : '',
      penalty: vio ? HR.stepText({ k: vio.penalty_kind, v: vio.penalty_value }) : '',
      amount: vio ? HR.money(+vio.fine_amount + +vio.wage_deduction) : '',
      occ: vio ? vio.occurrence : '',
      contract_end: e.contract_end ? HR.fmtDate(e.contract_end) : ''
    };
    HR.S.lang = prev;
    const fill = (s) => s.replace(/\{(\w+)\}/g, (m0, k) => (vals[k] != null ? vals[k] : m0));
    return { subject: fill(T.subject || ''), body: fill(T.body || '') };
  };

  HR.letterFromViolation = (vio) => HR.editLetter(null, { employee_id: vio.employee_id, violation_id: vio.id, kind: 'warning', lang: 'ar' });

  HR.views.letters = async (v) => {
    await HR.need('letters', 'violations');
    let st = 'open';
    const draw = () => {
      const list = S.data.letters.filter((l) => st === 'all' || (st === 'open' ? !['delivered', 'refused', 'cancelled'].includes(l.status) : l.status === st));
      $('#lttb').innerHTML = list.length
        ? list.map((l) => {
            const appeal = l.delivered_on ? HR.addDaysSkipHolidays(l.delivered_on, 30) : null;
            return `<tr class="click" data-id="${l.id}"><td class="nowrap"><b style="font-weight:600">${esc(l.ref_no)}</b><div class="small muted">${HR.fmtDate(l.created_at.slice(0, 10))}</div></td><td>${HR.who(HR.emp(l.employee_id))}</td><td>${t('lk_' + l.kind)}<div class="small muted">${esc(l.subject || '')}</div></td><td>${HR.statusBadge('lts', l.status)}${appeal ? `<div class="small muted" style="margin-top:4px">${t('appeal_until', { d: HR.fmtDate(appeal) })}</div>` : ''}</td></tr>`;
          }).join('')
        : `<tr><td colspan="4">${HR.empty()}</td></tr>`;
      $$('#lttb tr[data-id]').forEach((tr) => (tr.onclick = () => HR.editLetter(tr.dataset.id)));
    };
    v.innerHTML = `
      <div class="toolbar">
        <select class="select input" id="ltst" style="width:auto"><option value="open">${t('open_only')}</option>${['draft', 'review', 'gm', 'issued', 'delivered', 'refused', 'cancelled'].map((s) => `<option value="${s}">${t('lts_' + s)}</option>`).join('')}<option value="all">${t('all')}</option></select>
        <div class="grow"></div>
        ${HR.can.hr() ? `<button class="btn primary" id="ltadd">${ic('plus')}${t('new_letter')}</button>` : ''}
      </div>
      <div class="alert info">${ic('info')}<div>${t('letter_flow_note')}</div></div>
      <div class="card"><div class="table-wrap"><table class="t"><thead><tr><th>${t('ref')}</th><th>${t('employee')}</th><th>${t('type')}</th><th>${t('status')}</th></tr></thead><tbody id="lttb"></tbody></table></div></div>`;
    $('#ltst').onchange = (e) => { st = e.target.value; draw(); };
    if ($('#ltadd')) $('#ltadd').onclick = () => HR.editLetter();
    draw();
  };

  HR.editLetter = async (id, preset) => {
    await HR.need('letters', 'violations');
    const ex = id ? S.data.letters.find((x) => x.id === id) : null;
    const l = ex ? { ...ex } : { kind: 'warning', lang: 'ar', status: 'draft', ...(preset || {}) };
    if (!ex && l.employee_id) {
      const e = HR.emp(l.employee_id);
      const vio = l.violation_id ? S.data.violations.find((x) => x.id === l.violation_id) : null;
      Object.assign(l, tpl(l.kind, l.lang, e, vio));
    }
    const r = S.role;
    const hr = HR.can.hr();
    const editable = hr ? !['issued', 'delivered', 'refused'].includes(l.status) || r === 'admin' : r === 'reviewer' && l.status === 'review';
    const ro = editable ? '' : 'disabled';
    const appeal = l.delivered_on ? HR.addDaysSkipHolidays(l.delivered_on, 30) : null;
    const empVios = (eid) => S.data.violations.filter((x) => x.employee_id === eid && x.status !== 'cancelled');
    const m = HR.modal({
      title: ex ? `${t('letter')} ${esc(ex.ref_no)}` : t('new_letter'),
      key: 'letter:' + (id || 'new:' + JSON.stringify(preset || {})),
      name: ex ? `${t('letter')} ${ex.ref_no}` : t('new_letter'),
      size: 'wide',
      body: `<div class="grid g21" style="align-items:start">
        <form class="form" id="ltf">
          <div class="field"><label>${t('employee')}</label><select class="select input" name="employee_id" ${ro || (ex ? 'disabled' : '')}>${HR.empOptions(l.employee_id, { blank: t('choose'), all: true })}</select></div>
          <div class="field"><label>${t('type')}</label><select class="select input" name="kind" ${ro}>${['warning', 'investigation', 'penalty', 'notice', 'general'].map((k) => `<option value="${k}" ${l.kind === k ? 'selected' : ''}>${t('lk_' + k)}</option>`).join('')}</select></div>
          <div class="field"><label>${t('linked_violation')}</label><select class="select input" name="violation_id" ${ro}><option value="">${t('none')}</option>${l.employee_id ? empVios(l.employee_id).map((x) => `<option value="${x.id}" ${x.id === l.violation_id ? 'selected' : ''}>${HR.fmtDate(x.date_from)} . ${esc(HR.vtName(x.code))}</option>`).join('') : ''}</select></div>
          <div class="field"><label>${t('letter_lang')}</label><select class="select input" name="lang" ${ro}>${['ar', 'en', 'ja'].map((k) => `<option value="${k}" ${l.lang === k ? 'selected' : ''}>${{ ar: 'العربية', en: 'English', ja: '日本語' }[k]}</option>`).join('')}</select></div>
          <div class="field full"><label>${t('subject')}</label><input class="input" name="subject" value="${esc(l.subject || '')}" ${ro} dir="auto"></div>
          <div class="field full"><div class="flex between"><label>${t('body')}</label>${editable ? `<button type="button" class="btn sm ghost" id="regen">${ic('refresh')}${t('regenerate')}</button>` : ''}</div><textarea class="input" name="body" style="min-height:340px;line-height:1.9" dir="auto" ${ro}>${esc(l.body || '')}</textarea></div>
          <div class="field full"><label>${t('reviewer_notes')}</label><textarea class="input" name="reviewer_notes" ${r === 'reviewer' || hr ? '' : 'disabled'}>${esc(l.reviewer_notes || '')}</textarea></div>
        </form>
        <div>
          <div class="flex mb">${HR.statusBadge('lts', l.status)}</div>
          <div class="calc small">
            <div class="calc-row"><span>${t('issued_on')}</span><b>${HR.fmtDate(l.issued_on)}</b></div>
            <div class="calc-row"><span>${t('delivered_on')}</span><b>${HR.fmtDate(l.delivered_on)}</b></div>
            ${l.witness_name ? `<div class="calc-row"><span>${t('witness')}</span><b>${esc(l.witness_name)}</b></div>` : ''}
            ${appeal ? `<div class="calc-row"><span>${t('appeal_deadline')}</span><b>${HR.fmtDate(appeal)}</b></div>` : ''}
          </div>
          <div class="alert info mt">${ic('info')}<div>${t('art68_note')}</div></div>
          ${ex && (ex.history || []).length ? `<div class="card mt"><div class="card-h"><h3>${t('history')}</h3></div><div class="card-b small">${ex.history.map((h) => `<div class="li" style="padding:8px 0"><div class="tx"><b>${esc(t('lts_' + h.to))}</b><span>${esc(h.by)} . ${HR.fmtDT(h.at)}${h.note ? '<br>' + esc(h.note) : ''}</span></div></div>`).join('')}</div></div>` : ''}
        </div>
      </div>`,
      foot: `<div class="flex" id="ltact"></div><div class="grow"></div><button class="btn" data-print>${ic('printer')}${t('print')}</button><button class="btn" data-n>${t('close')}</button>${editable || r === 'reviewer' ? `<button class="btn primary" data-y>${t('save')}</button>` : ''}`
    });
    const f = $('#ltf', m.el);
    const read = () => {
      const fd = new FormData(f);
      const o = { ...l };
      for (const [k, val] of fd.entries()) o[k] = val === '' ? null : val;
      return o;
    };
    let auto = { subject: f.subject.value, body: f.body.value };
    const byHand = () => f.subject.value !== auto.subject || f.body.value !== auto.body;
    const regen = async () => {
      const o = read();
      if (!o.employee_id) return;
      // text written by hand is only replaced after a yes
      if (byHand() && !HR.keep.restoring && !(await HR.keep.ask(HR.keep.tx('regen'), HR.keep.tx('regeny')))) return;
      const vio = o.violation_id ? S.data.violations.find((x) => x.id === o.violation_id) : null;
      const g = tpl(o.kind, o.lang, HR.emp(o.employee_id), vio);
      f.subject.value = g.subject;
      f.body.value = g.body;
      auto = { subject: f.subject.value, body: f.body.value };
      if (!HR.keep.restoring) f.dispatchEvent(new Event('input', { bubbles: true }));
    };
    if ($('#regen', m.el)) $('#regen', m.el).onclick = regen;
    if (!ex) {
      f.employee_id.onchange = () => {
        const eid = f.employee_id.value;
        f.violation_id.innerHTML = `<option value="">${t('none')}</option>` + empVios(eid).map((x) => `<option value="${x.id}">${HR.fmtDate(x.date_from)} . ${esc(HR.vtName(x.code))}</option>`).join('');
        regen();
      };
      ['kind', 'lang', 'violation_id'].forEach((k) => (f[k].onchange = regen));
    }
    const save = async (patch, quiet) => {
      const o = read();
      if (!o.employee_id) return HR.toast(t('err_required'), 'err');
      const row = { employee_id: o.employee_id, kind: o.kind, lang: o.lang, violation_id: o.violation_id || null, subject: o.subject, body: o.body, reviewer_notes: o.reviewer_notes, ...(patch || {}) };
      if (!hr && r !== 'reviewer') ['employee_id', 'kind', 'lang', 'violation_id', 'subject', 'body', 'reviewer_notes'].forEach((k) => delete row[k]);
      if (!hr && r === 'reviewer' && l.status !== 'review') ['employee_id', 'kind', 'lang', 'violation_id', 'subject', 'body'].forEach((k) => delete row[k]);
      try {
        if (ex) await q(HR.sb().from('letters').update(row).eq('id', ex.id));
        else await q(HR.sb().from('letters').insert({ ...row, status: (patch && patch.status) || 'draft', history: [HR.histEntry(null, (patch && patch.status) || 'draft')] }));
        if (patch && patch.status) HR.keep.drop(`note:letter:${id}:${patch.status}`);
        HR.invalidate('letters');
        await HR.need('letters');
        m.close();
        if (!quiet) HR.toast(t('saved'), 'ok');
        HR.route();
      } catch (e) { HR.fail(e); }
    };
    const move = async (to, extra, needNote) => {
      let note = null;
      if (needNote) { note = await HR.prompt(t('return'), t('note_reason'), { textarea: true, key: `note:letter:${id}:${to}` }); if (note === null) return; }
      save({ status: to, history: [...(l.history || []), HR.histEntry(l.status, to, note)], ...(extra || {}) });
    };
    $('[data-n]', m.el).onclick = m.close;
    if ($('[data-y]', m.el)) $('[data-y]', m.el).onclick = () => save();
    $('[data-print]', m.el).onclick = () => {
      const o = read();
      const e = HR.emp(o.employee_id) || {};
      const isAr = o.lang === 'ar';
      const lab = (en, ar, ja) => (o.lang === 'ar' ? ar : o.lang === 'ja' ? ja : en);
      HR.printHTML(o.subject || 'Letter', `<div dir="${isAr ? 'rtl' : 'ltr'}">
        <div class="meta"><span>${lab('Ref', 'الرقم', '番号')}: ${esc(l.ref_no || '-')}</span><span>${lab('Date', 'التاريخ', '日付')}: ${esc(HR.fmtDate(l.issued_on || HR.today()))}</span></div>
        <h3>${esc(o.subject || '')}</h3>
        <div class="body">${esc(o.body || '')}</div>
        <div class="sig">
          <div>${lab('Employee acknowledgment', 'توقيع الموظف بالاستلام', '従業員受領署名')}<br><br>${esc(isAr ? e.full_name_ar || e.full_name_en : e.full_name_en)}</div>
          <div>${lab('Human Resources', 'الموارد البشرية', '人事部')}</div>
          <div>${lab('General Manager', 'المدير العام', 'ゼネラルマネージャー')}</div>
          <div>${lab('Witness (if signature is refused)', 'الشاهد (في حال رفض التوقيع)', '立会人（署名拒否の場合）')}${l.witness_name ? '<br><br>' + esc(l.witness_name) : ''}</div>
        </div></div>`);
    };
    const acts = [];
    const add = (label, fn, cls) => acts.push({ label, fn, cls });
    if (hr && ex) {
      if (l.status === 'draft') add(t('la_submit'), () => move('review'), 'primary');
      if (r === 'admin' && l.status === 'review') add(t('la_to_gm'), () => move('gm'), 'primary');
      if (r === 'admin' && l.status === 'gm') add(t('la_issue'), () => move('issued', { issued_on: HR.today() }), 'green');
      if (l.status === 'issued') {
        add(t('la_delivered'), async () => { const d = await HR.prompt(t('la_delivered'), t('delivered_on'), { type: 'date', value: HR.today(), required: true }); if (d) move('delivered', { delivered_on: d }); }, 'dark');
        add(t('la_refused'), async () => { const w = await HR.prompt(t('la_refused'), t('witness_name'), { required: true }); if (!w) return; const d = await HR.prompt(t('la_refused'), t('delivered_on'), { type: 'date', value: HR.today(), required: true }); if (d) move('refused', { witness_name: w, delivered_on: d }); }, '');
      }
      if (!['delivered', 'refused', 'cancelled'].includes(l.status)) add(t('va_cancel'), () => move('cancelled', null, true), 'ghost');
    }
    if (hr && !ex) add(t('la_save_submit'), () => save({ status: 'review' }), 'dark');
    if (r === 'reviewer' && l.status === 'review') { add(t('va_return'), () => move('draft', null, true), ''); add(t('la_to_gm'), () => move('gm'), 'primary'); }
    if (r === 'gm' && l.status === 'gm') { add(t('va_return_review'), () => move('review', null, true), ''); add(t('la_issue'), () => move('issued', { issued_on: HR.today() }), 'green'); }
    $('#ltact', m.el).innerHTML = acts.map((a, i) => `<button class="btn ${a.cls}" data-a="${i}">${esc(a.label)}</button>`).join('');
    $$('[data-a]', m.el).forEach((b) => (b.onclick = () => acts[+b.dataset.a].fn()));
  };

  // ======================================================== DOCUMENTS
  HR.docsList = (list, opts = {}) => {
    const canUp = HR.can.hr() || (opts.employeeId && opts.employeeId === S.myEmp);
    return `${canUp ? `<div class="drop mb" data-drop="${opts.employeeId || ''}">${ic('upload')}<b>${t('drop_files')}</b><div class="small muted">${t('drop_hint')}</div><input type="file" class="hidden" data-file></div>` : ''}
      <div class="card"><div class="table-wrap"><table class="t" style="min-width:560px"><thead><tr><th>${t('document')}</th>${opts.showEmp ? `<th>${t('employee')}</th>` : ''}<th>${t('category')}</th><th>${t('expires_on')}</th><th>${t('status')}</th><th></th></tr></thead><tbody>
      ${list.map((d) => `<tr><td><b style="font-weight:600">${esc(d.title)}</b><div class="small muted">${HR.fmtDate(d.created_at.slice(0, 10))}${d.hr_note ? ' . ' + esc(d.hr_note) : ''}</div></td>${opts.showEmp ? `<td>${esc(HR.empName(d.employee_id))}</td>` : ''}<td>${t('dc_' + d.category)}</td><td class="nowrap">${d.expires_on ? HR.fmtDate(d.expires_on) : '-'}</td><td>${HR.statusBadge('ds', d.status)}</td>
        <td class="right nowrap"><button class="icon-btn" data-dl="${esc(d.file_path)}" title="${t('download')}">${ic('download')}</button>${HR.can.hr() && d.status === 'submitted' ? `<button class="icon-btn" data-acc="${d.id}" style="color:var(--green)" title="${t('accept')}">${ic('check')}</button><button class="icon-btn" data-rej="${d.id}" style="color:var(--red)" title="${t('reject')}">${ic('x')}</button>` : ''}${HR.can.hr() || (d.employee_id === S.myEmp && d.status === 'submitted') ? `<button class="icon-btn" data-ddel="${d.id}" title="${t('delete')}">${ic('trash')}</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="6">${HR.empty(t('no_docs'), 'folder')}</td></tr>`}
      </tbody></table></div></div>`;
  };

  const uploadDoc = (empId, file, done) => {
    const m = HR.modal({
      title: t('upload_document'),
      key: `doc:${empId || ''}:${file.name}:${file.size}`,
      name: `${t('upload_document')} . ${file.name}`,
      size: 'narrow',
      body: `<form class="form" id="upf" style="grid-template-columns:1fr">
        ${!empId ? `<div class="field"><label>${t('employee')}</label><select class="select input" name="employee_id" required>${HR.empOptions(null, { blank: t('choose') })}</select></div>` : ''}
        <div class="field"><label>${t('file')}</label><div class="tag" style="padding:6px 10px;white-space:normal">${esc(file.name)} . ${(file.size / 1024).toFixed(0)} KB</div></div>
        <div class="field"><label>${t('title')}</label><input class="input" name="title" required value="${esc(file.name.replace(/\.[^.]+$/, ''))}"></div>
        <div class="field"><label>${t('category')}</label><select class="select input" name="category">${['id', 'passport', 'certificate', 'medical', 'contract', 'bank', 'excuse', 'other'].map((c) => `<option value="${c}">${t('dc_' + c)}</option>`).join('')}</select></div>
        <div class="field"><label>${t('expires_on')}</label><input class="input" type="date" name="expires_on"></div>
      </form>`,
      foot: `<button class="btn" data-n>${t('cancel')}</button><button class="btn primary" data-y>${ic('upload')}${t('upload')}</button>`
    });
    $('[data-n]', m.el).onclick = m.close;
    $('[data-y]', m.el).onclick = async (ev) => {
      const f = $('#upf', m.el);
      if (!f.reportValidity()) return;
      if (file.size > 10 * 1024 * 1024) return HR.toast(t('file_too_big'), 'err');
      const fd = new FormData(f);
      const eid = empId || fd.get('employee_id');
      const safe = file.name.replace(/[^A-Za-z0-9._-]+/g, '_').slice(-80);
      const path = `${eid}/${Date.now()}_${safe}`;
      ev.target.disabled = true;
      try {
        const { error } = await HR.sb().storage.from('hr-docs').upload(path, file, { upsert: false, contentType: file.type || undefined });
        if (error) throw error;
        await q(HR.sb().from('documents').insert({ employee_id: eid, title: fd.get('title'), category: fd.get('category'), expires_on: fd.get('expires_on') || null, file_path: path, file_size: file.size, status: HR.can.hr() ? 'accepted' : 'submitted' }));
        HR.invalidate('documents');
        await HR.need('documents');
        m.close();
        HR.toast(t('uploaded_ok'), 'ok');
        done && done();
      } catch (e) { ev.target.disabled = false; HR.fail(e); }
    };
  };

  HR.bindDocs = (root, refresh) => {
    $$('[data-drop]', root).forEach((z) => {
      const inp = $('[data-file]', z);
      const emp = z.dataset.drop || null;
      z.onclick = () => inp.click();
      inp.onchange = () => inp.files[0] && uploadDoc(emp, inp.files[0], refresh);
      z.ondragover = (e) => { e.preventDefault(); z.classList.add('over'); };
      z.ondragleave = () => z.classList.remove('over');
      z.ondrop = (e) => { e.preventDefault(); z.classList.remove('over'); e.dataTransfer.files[0] && uploadDoc(emp, e.dataTransfer.files[0], refresh); };
    });
    $$('[data-dl]', root).forEach((b) => (b.onclick = async () => {
      const { data, error } = await HR.sb().storage.from('hr-docs').createSignedUrl(b.dataset.dl, 120);
      if (error) return HR.fail(error);
      window.open(data.signedUrl, '_blank');
    }));
    const setSt = async (id, status) => {
      let note = null;
      if (status === 'rejected') { note = await HR.prompt(t('reject'), t('note_reason'), { required: true, key: `note:doc:${id}` }); if (!note) return; }
      try { await q(HR.sb().from('documents').update({ status, hr_note: note }).eq('id', id)); HR.keep.drop(`note:doc:${id}`); HR.invalidate('documents'); await HR.need('documents'); refresh(); } catch (e) { HR.fail(e); }
    };
    $$('[data-acc]', root).forEach((b) => (b.onclick = () => setSt(b.dataset.acc, 'accepted')));
    $$('[data-rej]', root).forEach((b) => (b.onclick = () => setSt(b.dataset.rej, 'rejected')));
    $$('[data-ddel]', root).forEach((b) => (b.onclick = async () => {
      if (!(await HR.confirm(t('confirm_delete'), t('delete')))) return;
      const d = S.data.documents.find((x) => x.id === b.dataset.ddel);
      try { await HR.sb().storage.from('hr-docs').remove([d.file_path]); await q(HR.sb().from('documents').delete().eq('id', d.id)); HR.invalidate('documents'); await HR.need('documents'); refresh(); } catch (e) { HR.fail(e); }
    }));
  };

  HR.views.documents = async (v) => {
    await HR.need('documents');
    let st = 'submitted';
    const draw = () => {
      const list = S.data.documents.filter((d) => st === 'all' || d.status === st || (st === 'expiring' && d.expires_on && HR.diffDays(HR.today(), d.expires_on) <= 60));
      $('#dbox').innerHTML = HR.docsList(list, { showEmp: true });
      HR.bindDocs($('#dbox'), draw);
    };
    v.innerHTML = `<div class="ptabs" id="dst">${['submitted', 'accepted', 'rejected', 'expiring', 'all'].map((s) => `<button data-s="${s}" class="${s === st ? 'on' : ''}">${t(s === 'all' ? 'all' : s === 'expiring' ? 'expiring_soon' : 'ds_' + s)}</button>`).join('')}</div>
      ${HR.can.hr() ? `<div class="flex mb"><button class="btn primary" id="dup">${ic('upload')}${t('upload_for_emp')}</button><input type="file" class="hidden" id="dupf"></div>` : ''}
      <div id="dbox"></div>`;
    $$('#dst button').forEach((b) => (b.onclick = () => { st = b.dataset.s; $$('#dst button').forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
    if ($('#dup')) { $('#dup').onclick = () => $('#dupf').click(); $('#dupf').onchange = (e) => e.target.files[0] && uploadDoc(null, e.target.files[0], draw); }
    draw();
  };

  // ======================================================== AUTOMATION
  HR.runDetect = async (cyc) => {
    cyc = cyc || HR.cycleOf(HR.today());
    await HR.need('leaves', 'violations');
    const recs = await HR.attendance(cyc.start, cyc.end);
    const by = {};
    recs.forEach((r) => (by[r.employee_id + '|' + r.work_date] = r));
    const lastDay = cyc.end < HR.today() ? cyc.end : HR.addDays(HR.today(), -1);
    const bridge = !!S.cfg.absence_bridges_weekend;
    const found = [];
    S.emps.filter((e) => e.status !== 'terminated').forEach((e) => {
      const lv = HR.leaveDaySet(e.id);
      const existing = S.data.violations.filter((x) => x.employee_id === e.id && x.status !== 'cancelled');
      const covered = (d) => existing.some((x) => x.date_from <= d && x.date_to >= d);
      let run = null;
      const flush = () => {
        if (!run) return;
        const n = run.days;
        const code = n === 1 ? 11 : n <= 6 ? 12 : 13;
        found.push({ e, code, from: run.from, to: run.to, absent: n, late: 0, kind: 'absent' });
        run = null;
      };
      HR.datesIn(cyc.start, lastDay).forEach((d) => {
        if (e.hire_date && d < e.hire_date) return;
        const info = HR.dayInfo(d, by[e.id + '|' + d], lv.has(d));
        if (!HR.isWorkday(d)) { if (!bridge) flush(); return; }
        if (info.k === 'absent' && !covered(d)) {
          if (run) { run.to = d; run.days++; } else run = { from: d, to: d, days: 1 };
          return;
        }
        flush();
        if (covered(d)) return;
        if (info.k === 'late') found.push({ e, code: info.late > 60 ? 7 : 1, from: d, to: d, absent: 0, late: info.late, kind: 'late', check: info.late >= 15 && info.late <= 60 });
        if (info.k === 'remote_late' || info.k === 'remote_noreport') found.push({ e, code: 900, from: d, to: d, absent: 0, late: info.late || 0, kind: info.k });
      });
      flush();
    });
    const m = HR.modal({
      title: `${t('auto_detect')} . ${HR.cycleLabel(cyc)}`,
      size: 'wide',
      body: found.length
        ? `<div class="alert info">${ic('info')}<div>${t('detect_note', { n: found.length })}</div></div>
          <div class="table-wrap"><table class="t" style="min-width:760px"><thead><tr><th><input type="checkbox" id="dall" checked></th><th>${t('employee')}</th><th>${t('date')}</th><th>${t('finding')}</th><th>${t('violation_type')}</th></tr></thead><tbody>
          ${found.map((x, i) => `<tr><td><input type="checkbox" data-i="${i}" checked></td><td>${esc(HR.ename(x.e))}</td><td class="nowrap">${HR.fmtDate(x.from)}${x.to !== x.from ? ' - ' + HR.fmtDate(x.to) : ''}</td><td>${x.kind === 'absent' ? HR.badge(t('n_days_absent', { n: x.absent }), 'red') : HR.badge(t('day_' + x.kind) + (x.late ? ` ${x.late}${t('min_short')}` : ''), 'amber')}${x.check ? `<div class="small" style="color:var(--amber)">${t('check_item')}</div>` : ''}</td><td><select class="select input" data-c="${i}" style="min-width:220px">${HR.vtOptions(x.code)}</select></td></tr>`).join('')}
          </tbody></table></div>`
        : HR.empty(t('detect_none'), 'check'),
      foot: `<button class="btn" data-n>${t('close')}</button>${found.length ? `<button class="btn primary" data-y>${ic('zap')}${t('create_drafts')}</button>` : ''}`
    });
    $('[data-n]', m.el).onclick = m.close;
    if (!found.length) return;
    $('#dall', m.el).onchange = (e) => $$('[data-i]', m.el).forEach((c) => (c.checked = e.target.checked));
    $('[data-y]', m.el).onclick = async () => {
      const pick = $$('[data-i]', m.el).filter((c) => c.checked).map((c) => +c.dataset.i);
      const rows = [];
      const sim = [...S.data.violations];
      pick.forEach((i) => {
        const x = found[i];
        const code = +$(`[data-c="${i}"]`, m.el).value;
        const v = { employee_id: x.e.id, code, date_from: x.from, date_to: x.to, late_minutes: x.late, absent_days: x.absent, discovered_on: HR.today() };
        S.data.violations = sim;
        const c = HR.calcViolation(v);
        const row = { ...v, occurrence: c.occ, penalty_kind: c.step.k, penalty_value: c.step.v == null ? null : c.step.v, fine_amount: c.fine, wage_deduction: c.wageDed, capped: c.capped, status: 'draft', notes: t('auto_note'), history: [HR.histEntry(null, 'draft', t('auto_note'))] };
        rows.push(row);
        sim.push({ ...row, id: 'tmp' + i });
      });
      try {
        if (rows.length) await q(HR.sb().from('violations').insert(rows));
        HR.invalidate('violations');
        await HR.need('violations');
        m.close();
        HR.toast(t('drafts_created', { n: rows.length }), 'ok');
        HR.go('violations');
      } catch (e) { HR.invalidate('violations'); await HR.need('violations'); HR.fail(e); }
    };
  };

  HR.views.automation = async (v) => {
    await HR.need('violations', 'letters', 'documents', 'leaves');
    const pendingLetters = S.data.violations.filter((x) => ['approved', 'applied'].includes(x.status) && !S.data.letters.some((l) => l.violation_id === x.id));
    const c90 = S.emps.filter((e) => e.status !== 'terminated' && e.contract_end && HR.contractLeft(e) <= 90);
    const dls = S.data.violations.filter((x) => { const d = HR.vioDeadline(x); return d && HR.diffDays(HR.today(), d.date) <= 10; });
    const docsExp = S.data.documents.filter((d) => d.expires_on && HR.diffDays(HR.today(), d.expires_on) <= 60);
    const rule = (icon, title, desc, stat, btn, id) => `<div class="rule"><div class="em">${ic(icon)}</div><div class="tx"><b>${title}</b><span>${desc}</span><div class="mt" style="margin-top:8px">${stat}</div></div>${btn ? `<button class="btn ${id === 'detect' ? 'primary' : ''}" data-run="${id}">${btn}</button>` : ''}</div>`;
    v.innerHTML = `
      <div class="exec-hero"><div><h2>${t('nav_automation')}</h2><p>${t('auto_sub')}</p></div></div>
      <div class="grid g2">
        ${rule('zap', t('r_detect'), t('r_detect_d'), HR.badge(t('cycle') + ': ' + HR.cycleLabel(HR.cycleOf(HR.today())), 'blue'), t('run_now'), 'detect')}
        ${rule('file', t('r_letters'), t('r_letters_d'), HR.badge(t('n_waiting', { n: pendingLetters.length }), pendingLetters.length ? 'amber' : 'green'), t('run_now'), 'letters')}
        ${rule('briefcase', t('r_contracts'), t('r_contracts_d'), HR.badge(t('n_found', { n: c90.length }), c90.length ? 'amber' : 'green'), t('view'), 'contracts')}
        ${rule('clock', t('r_deadlines'), t('r_deadlines_d'), HR.badge(t('n_found', { n: dls.length }), dls.length ? 'red' : 'green'), t('view'), 'deadlines')}
        ${rule('folder', t('r_docs'), t('r_docs_d'), HR.badge(t('n_found', { n: docsExp.length }), docsExp.length ? 'amber' : 'green'), t('view'), 'docs')}
        ${rule('shield', t('r_routing'), t('r_routing_d'), HR.badge(t('always_on'), 'green'), '', '')}
        ${rule('money', t('r_calc'), t('r_calc_d'), HR.badge(t('always_on'), 'green'), '', '')}
        ${rule('calendar', t('r_bridge'), t('r_bridge_d'), `<label class="check"><input type="checkbox" id="bridge" ${S.cfg.absence_bridges_weekend ? 'checked' : ''}> ${t('enabled')}</label>`, '', '')}
      </div>`;
    $('#bridge').onchange = async (e) => {
      try { await q(HR.sb().from('settings').upsert({ key: 'absence_bridges_weekend', value: e.target.checked })); S.cfg.absence_bridges_weekend = e.target.checked; HR.toast(t('saved'), 'ok'); } catch (err) { HR.fail(err); }
    };
    const listModal = (title, items) => {
      const m = HR.modal({ title, body: HR.attentionList(items, 100), foot: `<button class="btn" data-n>${t('close')}</button>` });
      $('[data-n]', m.el).onclick = m.close;
    };
    $$('[data-run]').forEach((b) => (b.onclick = async () => {
      const id = b.dataset.run;
      if (id === 'detect') return HR.runDetect();
      if (id === 'letters') {
        if (!pendingLetters.length) return HR.toast(t('nothing_to_do'), 'ok');
        if (!(await HR.confirm(t('confirm_letters', { n: pendingLetters.length }), t('run_now')))) return;
        try {
          const prev = S.lang;
          const rows = pendingLetters.map((x) => {
            const e = HR.emp(x.employee_id);
            const g = tpl('warning', 'ar', e, x);
            return { employee_id: x.employee_id, violation_id: x.id, kind: 'warning', lang: 'ar', subject: g.subject, body: g.body, status: 'draft', history: [HR.histEntry(null, 'draft', t('auto_note'))] };
          });
          S.lang = prev;
          await q(HR.sb().from('letters').insert(rows));
          HR.invalidate('letters');
          await HR.need('letters');
          HR.toast(t('letters_created', { n: rows.length }), 'ok');
          HR.go('letters');
        } catch (e) { HR.fail(e); }
        return;
      }
      const all = HR.attention();
      if (id === 'contracts') listModal(t('r_contracts'), all.filter((a) => a.icon === 'briefcase'));
      if (id === 'deadlines') listModal(t('r_deadlines'), all.filter((a) => a.icon === 'alert' || a.icon === 'file'));
      if (id === 'docs') listModal(t('r_docs'), all.filter((a) => a.icon === 'folder'));
    }));
  };

  // ======================================================== MANAGER PORTAL (approvals + team)
  HR.views.manager = async (v) => {
    await HR.need('leaves', 'violations', 'letters');
    const r = S.role;
    const items = [];
    S.data.leaves.filter(HR.canActLeave).forEach((x) => items.push({ type: 'leave', x, date: x.start_date }));
    (HR.modOn('violations') ? S.data.violations : []).filter((x) => (r === 'reviewer' && x.status === 'review') || (r === 'gm' && x.status === 'gm') || (r === 'admin' && ['review', 'gm'].includes(x.status))).forEach((x) => items.push({ type: 'vio', x, date: x.date_from }));
    (HR.modOn('letters') ? S.data.letters : []).filter((x) => (r === 'reviewer' && x.status === 'review') || (r === 'gm' && x.status === 'gm') || (r === 'admin' && ['review', 'gm'].includes(x.status))).forEach((x) => items.push({ type: 'letter', x, date: x.created_at.slice(0, 10) }));

    const team = r === 'gm' || HR.can.hr() ? S.emps.filter((e) => e.status !== 'terminated') : S.emps.filter((e) => S.myEmp && e.manager_id === S.myEmp);
    const todayRecs = team.length ? await HR.attendance(HR.today(), HR.today()) : [];
    const rec = {};
    todayRecs.forEach((x) => (rec[x.employee_id] = x));
    const upcoming = S.data.leaves.filter((x) => x.kind !== 'carry_over' && x.status === 'approved' && team.some((e) => e.id === x.employee_id) && x.end_date >= HR.today() && x.start_date <= HR.addDays(HR.today(), 30));

    v.innerHTML = `
      <div class="exec-hero"><div><h2>${t('mgr_title')}</h2><p>${t('mgr_sub')}</p></div><div class="flex"><div class="stat-pill"><div class="l">${t('awaiting_you')}</div><div class="v">${items.length}</div></div><div class="stat-pill"><div class="l">${t('team_size')}</div><div class="v">${team.length}</div></div></div></div>
      <div class="grid g21">
        <div class="card"><div class="card-h"><h3>${ic('inbox').replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-3px"')} ${t('approvals_inbox')}</h3></div>
          <div class="card-b">${
            items.length
              ? `<div class="list">${items.map((it, i) => {
                  const e = HR.emp(it.x.employee_id);
                  const title = it.type === 'leave' ? `${HR.kindLabel(it.x.kind)} . ${HR.fmtDate(it.x.start_date)} - ${HR.fmtDate(it.x.end_date)} (${it.x.days} ${t('days')})${it.x.kind === 'annual' ? ' . ' + t('after_short') + ': ' + (HR.balanceInfo(it.x.employee_id, it.x.start_date.slice(0, 4), it.x.id).available - it.x.days) : ''}` : it.type === 'vio' ? `${HR.vtName(it.x.code)} . ${HR.fmtDate(it.x.date_from)} . ${HR.stepText({ k: it.x.penalty_kind, v: it.x.penalty_value })}` : `${t('lk_' + it.x.kind)} . ${it.x.ref_no}`;
                  const icon = it.type === 'leave' ? 'calendar' : it.type === 'vio' ? 'alert' : 'file';
                  return `<div class="li"><div class="dot b-amber">${ic(icon)}</div><div class="tx"><b>${esc(HR.ename(e))}</b><span>${esc(title)}</span></div><div class="act flex" style="flex-wrap:nowrap">${it.type === 'leave' ? `<button class="btn sm ghost" data-view="${i}">${ic('eye')}</button><button class="btn sm" data-no="${i}">${t('reject')}</button><button class="btn sm green" data-ok="${i}">${t('approve')}</button>` : `<button class="btn sm primary" data-open="${i}">${t('review_open')}</button>`}</div></div>`;
                }).join('')}</div>`
              : HR.empty(t('inbox_empty'), 'check')
          }</div></div>
        <div class="grid" style="align-content:start">
          <div class="card"><div class="card-h"><h3>${t('team_today')}</h3><span class="note">${HR.fmtDate(HR.today())}</span></div>
            <div class="card-b">${
              team.length
                ? `<div class="list">${team.slice(0, 30).map((e) => {
                    const info = HR.dayInfo(HR.today(), rec[e.id], HR.leaveDaySet(e.id).has(HR.today()));
                    return `<div class="li"><div class="tx">${HR.who(e)}</div><div class="act">${HR.dayBadge(info)}</div></div>`;
                  }).join('')}</div>`
                : HR.empty(t('no_team'), 'users')
            }</div></div>
          <div class="card"><div class="card-h"><h3>${t('team_leave_30')}</h3></div>
            <div class="card-b">${upcoming.length ? `<div class="list">${upcoming.map((x) => `<div class="li"><div class="tx">${HR.who(HR.emp(x.employee_id), `${HR.kindLabel(x.kind)} . ${HR.fmtDate(x.start_date)} - ${HR.fmtDate(x.end_date)}`)}</div></div>`).join('')}</div>` : HR.empty(t('no_upcoming'), 'calendar')}</div></div>
        </div>
      </div>`;
    $$('[data-ok]').forEach((b) => (b.onclick = async () => (await HR.actLeave(items[+b.dataset.ok].x, true)) && HR.route()));
    $$('[data-no]').forEach((b) => (b.onclick = async () => (await HR.actLeave(items[+b.dataset.no].x, false)) && HR.route()));
    $$('[data-view]').forEach((b) => (b.onclick = () => HR.viewLeave(items[+b.dataset.view].x.id, () => HR.route())));
    $$('[data-open]').forEach((b) => (b.onclick = () => {
      const it = items[+b.dataset.open];
      it.type === 'vio' ? HR.editViolation(it.x.id) : HR.editLetter(it.x.id);
    }));
  };

  // ======================================================== MY PORTAL (employee self service)
  HR.views.portal = async (v) => {
    if (!S.myEmp) {
      v.innerHTML = `<div class="card"><div class="card-b">${HR.empty(t('not_linked'), 'user')}</div></div>`;
      return;
    }
    await HR.need('leaves', 'letters', 'documents', 'violations');
    const e = HR.emp(S.myEmp);
    if (!e) { v.innerHTML = HR.empty(t('not_linked'), 'user'); return; }
    const cyc = HR.cycleOf(HR.today());
    const recs = await HR.attendance(cyc.start, cyc.end, e.id);
    const lv = HR.leaveDaySet(e.id);
    let late = 0, lateMin = 0;
    recs.forEach((r) => { const i = HR.dayInfo(r.work_date, r, lv.has(r.work_date)); if (i.late) { late++; lateMin += i.late; } });
    const bal = HR.leaveBalance(e);
    const myReq = S.data.leaves.filter((x) => x.employee_id === e.id);
    const myLetters = S.data.letters.filter((x) => x.employee_id === e.id && ['issued', 'delivered', 'refused'].includes(x.status));
    const myDocs = S.data.documents.filter((x) => x.employee_id === e.id);
    const left = HR.contractLeft(e);
    let tab = 'attendance';
    v.innerHTML = `
      <div class="exec-hero">
        <div class="portal-head"><div class="avatar xl">${esc(HR.initials(e.full_name_en))}</div><div><h2>${t('hello', { name: esc(HR.ename(e).split(' ')[0]) })}</h2><p>${esc(e.job_title || '')}${e.department ? ' . ' + esc(e.department) : ''}</p></div></div>
        <div class="flex">
          <div class="stat-pill"><div class="l">${t('leave_balance')}</div><div class="v">${bal}</div></div>
          <div class="stat-pill"><div class="l">${t('late_this_cycle')}</div><div class="v">${late}<span class="small muted"> / ${lateMin}${t('min_short')}</span></div></div>
          <div class="stat-pill"><div class="l">${t('open_requests')}</div><div class="v">${myReq.filter((x) => x.status.startsWith('pending')).length}</div></div>
          ${e.contract_end ? `<div class="stat-pill"><div class="l">${t('contract_end')}</div><div class="v" style="font-size:15px">${HR.fmtDate(e.contract_end)}</div></div>` : ''}
        </div>
      </div>
      <div class="quick mb">
        <button data-q="leave">${ic('calendar')}${t('request_leave')}</button>
        <button data-q="trip">${ic('briefcase')}${t('new_trip')}</button>
        <button data-q="upload">${ic('upload')}${t('upload_document')}</button>
        <button data-q="bot">${ic('sparkle')}${t('ask_assistant')}</button>
      </div>
      ${left != null && left <= 60 && left >= 0 ? `<div class="alert info">${ic('info')}<div>${t('portal_contract', { n: left })}</div></div>` : ''}
      <div class="ptabs" id="ptabs">${['attendance', 'requests', 'letters', 'documents'].map((k) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${t('ptab_' + k)}</button>`).join('')}</div>
      <div id="pbody"></div>`;
    const body = $('#pbody');
    const show = (k) => {
      tab = k;
      $$('#ptabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === k));
      if (k === 'attendance') body.innerHTML = `<div class="small muted mb">${t('cycle')}: ${esc(HR.cycleLabel(cyc))}</div>` + HR.attendanceTable(e, cyc, recs, true);
      if (k === 'requests') {
        const mine = S.data.leaves.filter((x) => x.employee_id === e.id);
        body.innerHTML = `<div class="card"><div class="table-wrap"><table class="t"><thead><tr><th>${t('type')}</th><th>${t('dates')}</th><th class="num">${t('days')}</th><th>${t('approval_path')}</th></tr></thead><tbody>${mine.map((r) => `<tr class="click" data-r="${r.id}"><td>${HR.kindLabel(r.kind)}</td><td class="nowrap">${HR.fmtDate(r.start_date)} - ${HR.fmtDate(r.end_date)}</td><td class="num">${r.days}</td><td>${HR.leaveChain(r)}<div style="margin-top:4px">${HR.statusBadge('ls', r.status)}</div>${r.status === 'rejected' && r.rejection_reason ? `<div class="small" style="color:var(--red-d);margin-top:4px">${t('reason')}: ${esc(r.rejection_reason)}</div>` : ''}</td></tr>`).join('') || `<tr><td colspan="4">${HR.empty()}</td></tr>`}</tbody></table></div></div>`;
        $$('[data-r]', body).forEach((tr) => (tr.onclick = () => HR.viewLeave(tr.dataset.r, () => HR.route())));
      }
      if (k === 'letters') {
        body.innerHTML = `<div class="card"><div class="table-wrap"><table class="t"><thead><tr><th>${t('ref')}</th><th>${t('subject')}</th><th>${t('issued_on')}</th><th></th></tr></thead><tbody>${myLetters.map((l) => `<tr><td class="nowrap">${esc(l.ref_no)}</td><td>${esc(l.subject || t('lk_' + l.kind))}</td><td class="nowrap">${HR.fmtDate(l.issued_on)}</td><td class="right"><button class="btn sm" data-l="${l.id}">${ic('eye')}${t('view')}</button></td></tr>`).join('') || `<tr><td colspan="4">${HR.empty()}</td></tr>`}</tbody></table></div></div>`;
        $$('[data-l]', body).forEach((b) => (b.onclick = () => {
          const l = myLetters.find((x) => x.id === b.dataset.l);
          const m = HR.modal({ title: esc(l.subject || l.ref_no), size: 'wide', body: `<div class="letter-paper" dir="auto">${esc(l.body)}</div><div class="alert info mt">${ic('info')}<div>${t('art68_note')}</div></div>`, foot: `<button class="btn" data-n>${t('close')}</button>` });
          $('[data-n]', m.el).onclick = m.close;
        }));
      }
      if (k === 'documents') {
        body.innerHTML = HR.docsList(myDocs, { employeeId: e.id });
        HR.bindDocs(body, () => HR.route());
      }
    };
    $$('#ptabs button').forEach((b) => (b.onclick = () => show(b.dataset.t)));
    $$('[data-q]').forEach((b) => (b.onclick = () => {
      const k = b.dataset.q;
      if (k === 'leave') HR.newLeave('annual', () => HR.route());
      if (k === 'trip') HR.newLeave('business_trip', () => HR.route());
      if (k === 'upload') { show('documents'); setTimeout(() => { const z = $('[data-drop]'); z && z.click(); }, 50); }
      if (k === 'bot') HR.bot.open();
    }));
    show(tab);
  };

  // ======================================================== REGULATIONS
  HR.views.regs = async (v) => {
    const R = (window.HR_REGS || {})[S.lang] || (window.HR_REGS || {}).en;
    v.innerHTML = `<div class="grid g2">${R.map((g) => `<div class="card"><div class="card-h"><h3>${esc(g.title)}</h3></div><div class="card-b">${g.items.map((it) => `<div class="reg"><div class="no">${esc(it.no)}</div><div class="tx"><b>${esc(it.t)}</b><span>${esc(it.d)}</span></div></div>`).join('')}</div></div>`).join('')}
      <div class="card"><div class="card-h"><h3>${t('vio_schedule')}</h3></div><div class="card-b">${S.vtypes.filter((x) => x.active).map((x) => `<div class="reg"><div class="no">${x.code}</div><div class="tx"><b>${esc(HR.vtName(x.code))}</b><span>${(x.steps || []).map((s, i) => `${i + 1}) ${HR.stepText(s)}`).join(' . ')}${x.deduct_absence ? ' . ' + t('plus_absence') : ''}${x.deduct_late_minutes ? ' . ' + t('plus_late') : ''}</span>${x.verified ? '' : `<div style="margin-top:4px">${HR.badge(t('unverified'), 'amber')}</div>`}</div></div>`).join('')}</div></div>
    </div>`;
  };

  // ======================================================== SETTINGS
  const stepsToText = (steps) => (steps || []).map((s) => (s.k === 'pct' ? s.v + '%' : s.k === 'days' ? s.v + 'd' : s.k)).join(', ');
  const textToSteps = (txt) =>
    txt.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean).map((x) => {
      if (/^\d+(\.\d+)?%$/.test(x)) return { k: 'pct', v: parseFloat(x) };
      if (/^\d+(\.\d+)?d$/.test(x)) return { k: 'days', v: parseFloat(x) };
      if (['warning', 'deny_raise', 'terminate'].includes(x)) return { k: x };
      throw new Error(t('bad_steps') + ': ' + x);
    });

  HR.views.settings = async (v) => {
    await HR.need('profiles');
    let tab = (S.sameTab && S.setTab) || 'modules';
    v.innerHTML = `<p class="small muted" style="margin:0 0 14px">${t('set_hint')}</p><div class="ptabs" id="stabs">${['modules', 'leave_types', 'approvers', 'exec_access', 'email', 'users', 'backup', 'schedule', 'policy', 'holidays', 'faq', 'audit'].map((k) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${t('set_' + k)}</button>`).join('')}</div><div id="sbody"></div>`;
    const body = $('#sbody');
    const views = {
      modules: () => {
        const MODS = [['leave', 'calendar'], ['overtime', 'clock'], ['exec', 'chart'], ['dash', 'home'], ['manager', 'inbox'], ['attendance', 'clock'], ['letters', 'file'], ['documents', 'folder'], ['automation', 'zap'], ['portal', 'portal'], ['regs', 'book'], ['assistant', 'sparkle']];
        const cur = S.cfg.modules || {};
        body.innerHTML = `<div class="alert info">${ic('info')}<div>${t('modules_hint')}</div></div>
          <div class="grid g2">${MODS.map(([k, icn]) => `<div class="rule"><div class="em">${ic(icn)}</div><div class="tx"><b>${t(k === 'assistant' ? 'bot_name' : 'nav_' + k)}</b><span>${t('mod_' + k)}</span></div>${k === 'leave' ? HR.badge(t('always_on'), 'green') : `<label class="check"><input type="checkbox" data-mod="${k}" ${cur[k] !== false ? 'checked' : ''} ${HR.can.admin() ? '' : 'disabled'}> ${t('enabled')}</label>`}</div>`).join('')}</div>`;
        $$('[data-mod]', body).forEach((c) => (c.onchange = async () => {
          const next = { ...(S.cfg.modules || {}), [c.dataset.mod]: c.checked };
          try {
            await q(HR.sb().from('settings').upsert({ key: 'modules', value: next }));
            S.cfg.modules = next;
            HR.toast(t('saved'), 'ok');
            HR.renderShell();
            HR.mountBot();
            location.hash = '#/settings';
            await HR.route();
          } catch (e) { HR.fail(e); }
        }));
      },
      email: async () => {
        let box = [];
        try { box = await q(HR.sb().from('email_outbox').select('*').order('id', { ascending: false }).limit(50)); } catch (e) { /* ignore */ }
        const c = S.cfg;
        const guess = location.href.split('#')[0].replace(/[^/]*$/, '').replace(/\/$/, '');
        body.innerHTML = `<div class="grid g2" style="align-items:start">
          <div class="card"><div class="card-h"><h3>${t('email_settings')}</h3></div><div class="card-b">
            <div class="field mb"><label>${t('app_url')}</label><input class="input" id="appurl" dir="ltr" value="${esc(c.app_url || guess)}"><span class="hint">${t('app_url_hint')}</span></div>
            <label class="check mb"><input type="checkbox" id="emon" ${c.email_enabled !== false ? 'checked' : ''}> ${t('email_enabled')}</label>
            <div class="card-sub mb" style="border-top:1px solid var(--line,#ECEEF2);padding-top:14px"><b style="display:block;margin-bottom:8px">🔔 ${t('rem_title')}</b>
              <label class="check mb"><input type="checkbox" id="remon" ${c.reminder_enabled !== false ? 'checked' : ''}> ${t('rem_on')}</label>
              <div class="field mb"><label>${t('rem_days')}</label><input class="input" type="number" min="1" max="30" id="remdays" value="${esc(c.reminder_days || 1)}" style="max-width:140px"><span class="hint">${t('rem_hint')}</span></div>
            </div>
            <div class="flex"><button class="btn primary" id="emsave">${t('save')}</button><button class="btn" id="emsend">${ic('send')}${t('send_now')}</button></div>
            <div class="alert info mt">${ic('info')}<div>${t('email_flow_info')}</div></div>
          </div></div>
          <div class="card"><div class="card-h"><h3>${t('email_log')}</h3><span class="note">${box.filter((x) => x.status === 'queued').length} ${t('queued')}</span></div>
            <div class="table-wrap"><table class="t" style="min-width:0"><tbody>${box.map((x) => `<tr><td><b style="font-weight:600">${esc(x.subject)}</b><div class="small muted">${esc(x.to_email)} . ${HR.fmtDT(x.created_at)}</div>${x.error ? `<div class="small" style="color:var(--red)">${esc(x.error.slice(0, 120))}</div>` : ''}</td><td>${HR.badge(t('em_' + x.status), x.status === 'sent' ? 'green' : x.status === 'failed' ? 'red' : 'amber')}</td></tr>`).join('') || `<tr><td>${HR.empty(t('no_emails'), 'mail')}</td></tr>`}</tbody></table></div></div></div>`;
        HR.keep.panel(body, 'set:email', t('set_email'));
        $('#emsave', body).onclick = async () => {
          try { await q(HR.sb().from('settings').upsert([{ key: 'app_url', value: $('#appurl', body).value.trim() || null }, { key: 'email_enabled', value: $('#emon', body).checked }, { key: 'reminder_enabled', value: $('#remon', body).checked }, { key: 'reminder_days', value: Math.max(1, Math.min(30, Number($('#remdays', body).value) || 1)) }])); HR.keep.done('set:email'); await HR.loadCore(); HR.toast(t('saved'), 'ok'); } catch (e) { HR.fail(e); }
        };
        $('#emsend', body).onclick = async () => {
          try { const { data, error } = await HR.sb().functions.invoke('send-emails'); if (error) throw error; HR.toast(data && data.note ? data.note : t('emails_sent', { n: (data && data.sent) || 0 }), data && data.note ? 'err' : 'ok'); views.email(); } catch (e) { HR.fail(e); }
        };
      },
      exec_access: async () => {
        const key = S.cfg.exec_link_key || '';
        const link = location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, '') + 'exec.html?k=' + key;
        body.innerHTML = `<div class="card"><div class="card-h"><h3>${t('exec_link')}</h3>${HR.badge(t('xl_open'), 'green')}</div><div class="card-b">
            <p class="muted" style="margin-top:0">${t('xl_hint')}</p>
            <div class="flex" style="flex-wrap:wrap"><input class="input" id="xlink" value="${esc(link)}" readonly style="flex:1;min-width:240px" dir="ltr"><button class="btn primary" id="xcopy">${ic('link')}${t('copy')}</button><a class="btn" href="${esc(link)}" target="_blank" rel="noopener">${t('open_link')}</a></div>
            <div class="alert warn mt">${ic('alert')}<div>${t('xl_warn')}</div></div>
            <button class="btn" id="xregen" ${HR.can.hr() ? '' : 'disabled'}>${ic('refresh')}${t('xl_regen')}</button>
          </div></div>`;
        $('#xcopy', body).onclick = async () => { try { await navigator.clipboard.writeText(link); HR.toast(t('copied'), 'ok'); } catch (e) { $('#xlink', body).select(); } };
        $('#xregen', body).onclick = async () => {
          if (!(await HR.confirm(t('xl_regen_q'), t('xl_regen')))) return;
          try { const k = await q(HR.sb().rpc('regen_exec_link')); S.cfg.exec_link_key = k; HR.toast(t('saved'), 'ok'); views.exec_access(); } catch (e) { HR.fail(e); }
        };
      },
      approvers: () => {
        const KEYS = ['approvers_hr', 'approvers_review', 'approvers_gm', 'approvers_acc'];
        const list = (k) => (Array.isArray(S.cfg[k]) ? S.cfg[k] : []).map((x) => ({ name: x.name || '', email: x.email || '', backup: !!x.backup, active: x.active !== false }));
        const st = {}; KEYS.forEach((k) => (st[k] = list(k)));
        let gm = !!S.cfg.leave_gm_step;
        const was = JSON.stringify([st, gm]);
        const old = HR.keep.get('set:approvers');
        if (old) { KEYS.forEach((k) => (st[k] = old.v[0][k] || [])); gm = old.v[1]; }
        const keep = () => HR.keep.put('set:approvers', t('set_approvers'), JSON.stringify([st, gm]) === was ? null : [st, gm]);
        const rows = (k) => st[k].map((x, i) => `<div class="ap-row ${x.backup && !x.active ? 'off' : ''}">
            <input class="input" data-k="${k}" data-i="${i}" data-f="name" value="${esc(x.name)}" placeholder="${t('name')}">
            <input class="input" data-k="${k}" data-i="${i}" data-f="email" value="${esc(x.email)}" placeholder="${t('email')}" type="email" dir="ltr">
            <select class="select input" data-k="${k}" data-i="${i}" data-f="backup"><option value="0" ${x.backup ? '' : 'selected'}>${t('ap_primary')}</option><option value="1" ${x.backup ? 'selected' : ''}>${t('ap_backup')}</option></select>
            ${x.backup ? `<label class="check ap-on"><input type="checkbox" data-k="${k}" data-i="${i}" data-f="active" ${x.active ? 'checked' : ''}> ${x.active ? HR.badge(t('active'), 'green') : HR.badge(t('inactive'), 'grey')}</label>` : `<span class="ap-on">${HR.badge(t('ap_always'), 'blue')}</span>`}
            <button class="icon-btn" data-del="${k}:${i}" title="${t('delete')}">${ic('trash')}</button></div>`).join('') || `<p class="muted">${t('ap_none')}</p>`;
        const card = (k, title, hint, extra) => `<div class="card mt"><div class="card-h"><h3>${title}</h3>${extra || ''}</div><div class="card-b"><p class="muted" style="margin-top:0">${hint}</p>${rows(k)}<button class="btn sm" data-add="${k}">${ic('plus')}${t('ap_add')}</button></div></div>`;
        const draw = () => {
          body.innerHTML = `<div class="alert info">${ic('info')}<div>${t('ap_hint')}</div></div>
            ${card('approvers_hr', t('ap_hr'), t('ap_hr_hint'))}
            ${card('approvers_review', t('ap_review'), t('ap_review_hint'))}
            ${card('approvers_gm', t('ap_gm'), t('ap_gm_hint'), `<label class="check"><input type="checkbox" id="gmstep" ${gm ? 'checked' : ''}> ${t('ap_gm_on')}</label>`)}
            ${card('approvers_acc', t('ap_acc'), t('ap_acc_hint'))}
            <div class="flex mt"><button class="btn primary" id="apsave">${t('save')}</button></div>`;
          $$('[data-k]', body).forEach((inp) => {
            const upd = () => {
              const o = st[inp.dataset.k][+inp.dataset.i], f = inp.dataset.f;
              if (f === 'backup') { o.backup = inp.value === '1'; o.active = !o.backup; draw(); }
              else if (f === 'active') { o.active = inp.checked; draw(); }
              else o[f] = inp.value;
              keep();
            };
            inp.oninput = inp.dataset.f === 'name' || inp.dataset.f === 'email' ? upd : null;
            inp.onchange = upd;
          });
          $$('[data-add]', body).forEach((b) => (b.onclick = () => { st[b.dataset.add].push({ name: '', email: '', backup: false, active: true }); keep(); draw(); }));
          $('#gmstep', body).onchange = (e) => { gm = e.target.checked; keep(); };
          $$('[data-del]', body).forEach((b) => (b.onclick = () => { const [k, i] = b.dataset.del.split(':'); if ((st[k][+i].name || st[k][+i].email) && !HR.keep.sure(b)) return; st[k].splice(+i, 1); keep(); draw(); }));
          $('#apsave', body).onclick = async () => {
            const all = KEYS.flatMap((k) => st[k]);
            if (all.some((x) => x.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x.email.trim()))) return HR.toast(t('ap_bad_email'), 'err');
            const clean = (a) => a.map((x) => ({ name: x.name.trim(), email: x.email.trim().toLowerCase(), backup: !!x.backup, active: x.backup ? !!x.active : true })).filter((x) => x.email);
            if (!clean(st.approvers_review).some((x) => x.active)) return HR.toast(t('ap_need_one'), 'err');
            const gmOn = $('#gmstep', body).checked;
            if (gmOn && !clean(st.approvers_gm).some((x) => x.active)) return HR.toast(t('ap_need_gm'), 'err');
            try {
              await q(HR.sb().from('settings').upsert([...KEYS.map((k) => ({ key: k, value: clean(st[k]) })), { key: 'leave_gm_step', value: gmOn }]));
              HR.keep.drop('set:approvers');
              await HR.loadCore(); HR.toast(t('saved'), 'ok'); views.approvers();
            } catch (e) { HR.fail(e); }
          };
        };
        draw();
        if (old) HR.keep.bar(body, () => { HR.keep.drop('set:approvers'); views.approvers(); });
      },
      leave_types: () => {
        const used = new Set((S.data.leaves || []).map((r) => r.kind));
        body.innerHTML = `<div class="alert info">${ic('info')}<div>${t('lt_hint')}</div></div>
          <div class="flex mb"><button class="btn primary" id="ltadd">${ic('plus')}${t('lt_add')}</button></div>
          <div class="card"><div class="table-wrap"><table class="t"><thead><tr><th>English</th><th>العربية</th><th>日本語</th><th>${t('lt_deducts')}</th><th>${t('status')}</th><th></th></tr></thead><tbody>
          ${(S.ltypes || []).map((x) => `<tr><td><b style="font-weight:600">${esc(x.name_en)}</b></td><td dir="rtl" style="text-align:start">${esc(x.name_ar || '')}</td><td>${esc(x.name_ja || '')}</td><td>${x.deducts_balance ? HR.badge(t('yes'), 'blue') : '-'}</td><td>${x.active ? HR.badge(t('active'), 'green') : HR.badge(t('inactive'), 'grey')}</td>
            <td class="right" style="white-space:nowrap"><button class="icon-btn" data-ed="${esc(x.code)}" title="${t('edit')}">${ic('edit')}</button>${x.code === 'business_trip' ? '' : ` <button class="icon-btn" data-rm="${esc(x.code)}" title="${t('delete')}">${ic('trash')}</button>`}</td></tr>`).join('')}
          </tbody></table></div></div>`;
        const edit = (code) => {
          const x = (S.ltypes || []).find((y) => y.code === code) || { active: true, deducts_balance: false, sort: 60 };
          const m = HR.modal({
            title: code ? t('edit') : t('lt_add'),
            key: 'lt:' + (code || 'new'),
            name: code ? `${t('edit')} . ${x.name_en}` : t('lt_add'),
            body: `<form class="form" id="ltf">
              <div class="field full"><label>English *</label><input class="input" name="name_en" value="${esc(x.name_en || '')}" required></div>
              <div class="field full"><label>العربية</label><input class="input" name="name_ar" dir="rtl" value="${esc(x.name_ar || '')}"></div>
              <div class="field full"><label>日本語</label><input class="input" name="name_ja" value="${esc(x.name_ja || '')}"></div>
              <div class="field"><label>${t('order')}</label><input class="input" type="number" name="sort" value="${x.sort || 60}"></div>
              <label class="check full"><input type="checkbox" name="deducts" ${x.deducts_balance ? 'checked' : ''} ${code === 'business_trip' ? 'disabled' : ''}> ${t('lt_deducts_q')}</label>
              <label class="check full"><input type="checkbox" name="active" ${x.active ? 'checked' : ''}> ${t('lt_active_q')}</label>
            </form>`,
            foot: `<button class="btn" data-n>${t('cancel')}</button><button class="btn primary" data-y>${t('save')}</button>`
          });
          $('[data-n]', m.el).onclick = m.close;
          $('[data-y]', m.el).onclick = async () => {
            const f = $('#ltf', m.el);
            if (!f.reportValidity()) return;
            const nc = code || (f.name_en.value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'type') + '_' + Date.now().toString(36).slice(-4);
            try {
              await q(HR.sb().from('leave_types').upsert({ code: nc, name_en: f.name_en.value.trim(), name_ar: f.name_ar.value.trim() || null, name_ja: f.name_ja.value.trim() || null, sort: +f.sort.value || 60, deducts_balance: code === 'business_trip' ? false : f.deducts.checked, active: f.active.checked }));
              await HR.loadCore(); m.close(); HR.toast(t('saved'), 'ok'); views.leave_types();
            } catch (e) { HR.fail(e); }
          };
        };
        $('#ltadd', body).onclick = () => edit(null);
        $$('[data-ed]', body).forEach((b) => (b.onclick = () => edit(b.dataset.ed)));
        $$('[data-rm]', body).forEach((b) => (b.onclick = async () => {
          const code = b.dataset.rm;
          if (used.has(code)) {
            if (!(await HR.confirm(t('lt_used_q'), t('lt_deactivate')))) return;
            try { await q(HR.sb().from('leave_types').update({ active: false }).eq('code', code)); } catch (e) { return HR.fail(e); }
          } else {
            if (!(await HR.confirm(t('lt_delete_q'), t('delete')))) return;
            try { await q(HR.sb().from('leave_types').delete().eq('code', code)); } catch (e) { return HR.fail(e); }
          }
          await HR.loadCore(); HR.toast(t('saved'), 'ok'); views.leave_types();
        }));
      },
      backup: () => HR.backup.render(body),
      users: () => {
        body.innerHTML = `<div class="alert info">${ic('info')}<div>${t('users_hint')}<br>${t('backup_hint')}</div></div>
          ${HR.can.admin() ? `<div class="flex mb"><button class="btn primary" id="uadd">${ic('plus')}${t('au_add')}</button></div>` : ''}
          <div class="card"><div class="table-wrap"><table class="t"><thead><tr><th>${t('user')}</th><th>${t('role')}</th><th>${t('backup_of')}</th><th>${t('backup_on')}</th><th>${t('linked_employee')}</th><th></th></tr></thead><tbody>
          ${S.data.profiles.map((p) => `<tr><td><b style="font-weight:600">${esc(p.full_name || '')}</b><div class="small muted">${esc(p.email)}</div></td>
            <td><select class="select input" data-role="${p.id}" ${HR.can.admin() && p.id !== S.user.id ? '' : 'disabled'}>${['admin', 'hr', 'reviewer', 'gm', 'manager', 'employee'].map((r) => `<option value="${r}" ${p.role === r ? 'selected' : ''}>${t('role_' + r)}</option>`).join('')}</select></td>
            <td><select class="select input" data-bk="${p.id}" ${HR.can.admin() ? '' : 'disabled'}><option value="">${t('none')}</option>${S.data.profiles.filter((x) => x.id !== p.id && !x.is_backup).map((x) => `<option value="${x.id}" ${p.backup_of === x.id ? 'selected' : ''}>${esc(x.full_name || x.email)}</option>`).join('')}</select></td>
            <td>${p.is_backup ? `<span class="small muted">${t('controlled_by_main')}</span>` : S.data.profiles.some((x) => x.backup_of === p.id) ? `<label class="check"><input type="checkbox" data-aw="${p.id}" ${p.delegate_active ? 'checked' : ''} ${HR.can.admin() ? '' : 'disabled'}> ${p.delegate_active ? HR.badge(t('active'), 'green') : HR.badge(t('inactive'), 'grey')}</label>` : '-'}</td>
            <td><select class="select input" data-link="${p.id}">${HR.empOptions(p.employee_id, { blank: t('none'), all: true })}</select></td>
            <td class="right" style="white-space:nowrap"><button class="btn sm" data-save="${p.id}">${t('save')}</button>${HR.can.admin() && p.id !== S.user.id ? ` <button class="icon-btn" title="${t('au_reset')}" data-upw="${p.id}">${ic('lock')}</button> <button class="icon-btn" title="${t('au_delete')}" data-udel="${p.id}">${ic('trash')}</button>` : ''}</td></tr>`).join('')}
          </tbody></table></div></div>
          <div class="card mt"><div class="card-h"><h3>${t('roles_explained')}</h3></div><div class="card-b">${['admin', 'hr', 'reviewer', 'gm', 'manager', 'employee'].map((r) => `<div class="reg"><div class="no" style="min-width:110px">${t('role_' + r)}</div><div class="tx"><span>${t('roledesc_' + r)}</span></div></div>`).join('')}</div></div>`;
        HR.keep.panel(body, 'set:users', t('set_users'));
        const genPw = () => {
          const A = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
          const r = crypto.getRandomValues(new Uint32Array(10));
          return Array.from(r, (x) => A[x % A.length]).join('') + '@' + (r[0] % 90 + 10);
        };
        const pwField = (v) => `<div class="field full"><label>${t('au_temp_pw')}</label><div class="flex" style="gap:8px"><input class="input" name="password" value="${v}" dir="ltr" minlength="8" required style="flex:1"><button type="button" class="btn sm" data-gen>${ic('refresh')}</button><button type="button" class="btn sm" data-cp>${t('copy')}</button></div><span class="hint">${t('au_temp_hint')}</span></div>`;
        const wirePw = (m) => {
          const f = $('input[name=password]', m.el);
          $('[data-gen]', m.el).onclick = () => (f.value = genPw());
          $('[data-cp]', m.el).onclick = async () => { try { await navigator.clipboard.writeText(f.value); HR.toast(t('copied'), 'ok'); } catch (e) { f.select(); } };
        };
        const reload = async () => { HR.invalidate('profiles'); await HR.need('profiles'); views.users(); };
        if ($('#uadd', body)) $('#uadd', body).onclick = () => {
          const m = HR.modal({
            title: t('au_add'),
            key: 'user:new',
            body: `<form class="form" id="uaf">
              <div class="field"><label>${t('name')}</label><input class="input" name="full_name" required></div>
              <div class="field"><label>${t('email')}</label><input class="input" type="email" name="email" dir="ltr" required></div>
              <div class="field"><label>${t('role')}</label><select class="select input" name="role">${['employee', 'manager', 'hr', 'reviewer', 'gm', 'admin'].map((r) => `<option value="${r}">${t('role_' + r)}</option>`).join('')}</select></div>
              <div class="field"><label>${t('linked_employee')}</label><select class="select input" name="employee_id">${HR.empOptions(null, { blank: t('none'), all: true })}</select></div>
              <div class="field full"><label>${t('backup_of')}</label><select class="select input" name="backup_of"><option value="">${t('none')}</option>${S.data.profiles.filter((x) => !x.is_backup).map((x) => `<option value="${x.id}">${esc(x.full_name || x.email)}</option>`).join('')}</select></div>
              ${pwField(genPw())}
            </form>`,
            foot: `<button class="btn" data-n>${t('cancel')}</button><button class="btn primary" data-y>${t('au_create')}</button>`
          });
          wirePw(m);
          const f = $('#uaf', m.el);
          f.email.oninput = () => {
            const e = (S.emps || []).find((x) => (x.email || '').toLowerCase() === f.email.value.trim().toLowerCase());
            if (e) { f.employee_id.value = e.id; if (!f.full_name.value) f.full_name.value = e.full_name_en || e.full_name_ar || ''; }
          };
          $('[data-n]', m.el).onclick = m.close;
          $('[data-y]', m.el).onclick = async (ev) => {
            if (!f.reportValidity()) return;
            const btn = ev.currentTarget; btn.disabled = true;
            try {
              await HR.adminUsers({ action: 'create', full_name: f.full_name.value.trim(), email: f.email.value.trim(), role: f.role.value, employee_id: f.employee_id.value || null, backup_of: f.backup_of.value || null, password: f.password.value });
              m.close();
              HR.toast(t('au_created'), 'ok');
              await reload();
            } catch (e) { btn.disabled = false; HR.fail(e); }
          };
        };
        $$('[data-upw]', body).forEach((b) => (b.onclick = () => {
          const p = S.data.profiles.find((x) => x.id === b.dataset.upw);
          const m = HR.modal({
            title: `${t('au_reset')}: ${esc(p.full_name || p.email)}`,
            body: `<form class="form" id="upf">${pwField(genPw())}</form>`,
            foot: `<button class="btn" data-n>${t('cancel')}</button><button class="btn primary" data-y>${t('save')}</button>`
          });
          wirePw(m);
          $('[data-n]', m.el).onclick = m.close;
          $('[data-y]', m.el).onclick = async () => {
            const f = $('#upf', m.el);
            if (!f.reportValidity()) return;
            try { await HR.adminUsers({ action: 'set_password', user_id: p.id, password: f.password.value }); m.close(); HR.toast(t('au_pw_done'), 'ok'); } catch (e) { HR.fail(e); }
          };
        }));
        $$('[data-udel]', body).forEach((b) => (b.onclick = async () => {
          const p = S.data.profiles.find((x) => x.id === b.dataset.udel);
          if (!(await HR.confirm(t('au_delete_q', { name: p.full_name || p.email }), t('au_delete')))) return;
          try { await HR.adminUsers({ action: 'delete', user_id: p.id }); HR.toast(t('au_deleted'), 'ok'); await reload(); } catch (e) { HR.fail(e); }
        }));
        $$('[data-save]', body).forEach((b) => (b.onclick = async () => {
          const id = b.dataset.save;
          const row = { employee_id: $(`[data-link="${id}"]`, body).value || null };
          if (HR.can.admin()) {
            const bo = $(`[data-bk="${id}"]`, body).value || null;
            row.backup_of = bo;
            row.is_backup = !!bo;
            const aw = $(`[data-aw="${id}"]`, body);
            if (aw) row.delegate_active = aw.checked;
          }
          if (HR.can.admin() && id !== S.user.id) row.role = $(`[data-role="${id}"]`, body).value;
          try { await q(HR.sb().from('profiles').update(row).eq('id', id)); HR.keep.done('set:users', (x) => Object.values(x.dataset).includes(id)); HR.invalidate('profiles'); await HR.need('profiles'); HR.toast(t('saved'), 'ok'); } catch (e) { HR.fail(e); }
        }));
      },
      schedule: () => {
        body.innerHTML = `<div class="alert warn">${ic('alert')}<div>${t('schedule_hint')}</div></div>
          <div class="flex mb"><button class="btn primary" id="vtadd">${ic('plus')}${t('add_item')}</button></div>
          <div class="card"><div class="table-wrap"><table class="t" style="min-width:900px"><thead><tr><th>${t('item')}</th><th>${t('name')}</th><th>${t('penalty_steps')}</th><th>${t('flags')}</th><th></th></tr></thead><tbody>
          ${S.vtypes.map((x) => `<tr><td><b>${x.code}</b></td><td>${esc(x.name_en)}<div class="small muted" dir="rtl" style="text-align:start">${esc(x.name_ar)}</div></td><td><code>${esc(stepsToText(x.steps))}</code></td><td>${x.verified ? HR.badge(t('verified'), 'green') : HR.badge(t('unverified'), 'amber')} ${x.active ? '' : HR.badge(t('inactive'), 'grey')}</td><td class="right"><button class="btn sm" data-vt="${x.code}">${ic('edit')}</button></td></tr>`).join('')}
          </tbody></table></div></div>`;
        const edit = (code) => {
          const x = S.vtypes.find((y) => y.code === code) || { category: 'other', steps: [{ k: 'warning' }], active: true };
          const m = HR.modal({
            title: code ? `${t('item')} ${code}` : t('add_item'),
            key: 'vt:' + (code || 'new'),
            body: `<form class="form" id="vtf">
              <div class="field"><label>${t('item')}</label><input class="input" type="number" name="code" value="${x.code || ''}" ${code ? 'disabled' : 'required'}></div>
              <div class="field"><label>${t('category')}</label><select class="select input" name="category">${['lateness', 'absence', 'conduct', 'other'].map((c) => `<option value="${c}" ${x.category === c ? 'selected' : ''}>${t('cat_' + c)}</option>`).join('')}</select></div>
              <div class="field full"><label>English</label><input class="input" name="name_en" value="${esc(x.name_en || '')}" required></div>
              <div class="field full"><label>العربية</label><input class="input" name="name_ar" dir="rtl" value="${esc(x.name_ar || '')}" required></div>
              <div class="field full"><label>日本語</label><input class="input" name="name_ja" value="${esc(x.name_ja || '')}"></div>
              <div class="field full"><label>${t('penalty_steps')}</label><input class="input" name="steps" value="${esc(stepsToText(x.steps))}" dir="ltr"><span class="hint">${t('steps_hint')}</span></div>
              <label class="check"><input type="checkbox" name="deduct_absence" ${x.deduct_absence ? 'checked' : ''}> ${t('plus_absence')}</label>
              <label class="check"><input type="checkbox" name="deduct_late_minutes" ${x.deduct_late_minutes ? 'checked' : ''}> ${t('plus_late')}</label>
              <label class="check"><input type="checkbox" name="verified" ${x.verified ? 'checked' : ''}> ${t('verified_check')}</label>
              <label class="check"><input type="checkbox" name="active" ${x.active ? 'checked' : ''}> ${t('active')}</label>
            </form>`,
            foot: `<button class="btn" data-n>${t('cancel')}</button><button class="btn primary" data-y>${t('save')}</button>`
          });
          $('[data-n]', m.el).onclick = m.close;
          $('[data-y]', m.el).onclick = async () => {
            const f = $('#vtf', m.el);
            if (!f.reportValidity()) return;
            try {
              const row = { code: code || +f.code.value, category: f.category.value, name_en: f.name_en.value, name_ar: f.name_ar.value, name_ja: f.name_ja.value || null, steps: textToSteps(f.steps.value), deduct_absence: f.deduct_absence.checked, deduct_late_minutes: f.deduct_late_minutes.checked, verified: f.verified.checked, active: f.active.checked };
              await q(HR.sb().from('violation_types').upsert(row));
              await HR.loadCore();
              m.close();
              HR.toast(t('saved'), 'ok');
              views.schedule();
            } catch (e) { HR.fail(e); }
          };
        };
        $('#vtadd', body).onclick = () => edit(null);
        $$('[data-vt]', body).forEach((b) => (b.onclick = () => edit(+b.dataset.vt)));
      },
      policy: () => {
        const c = S.cfg;
        const days = [0, 1, 2, 3, 4, 5, 6];
        body.innerHTML = `<div class="card"><div class="card-b"><form class="form" id="pf">
          <div class="field"><label>${t('work_start')}</label><input class="input" type="time" name="work_start" value="${esc(c.work_start || '08:00')}"></div>
          <div class="field"><label>${t('work_end')}</label><input class="input" type="time" name="work_end" value="${esc(c.work_end || '16:15')}"></div>
          <div class="field full"><label>${t('weekend')}</label><div class="flex">${days.map((d) => `<label class="check tag" style="padding:4px 10px"><input type="checkbox" name="wk" value="${d}" ${(c.weekend || [5, 6]).includes(d) ? 'checked' : ''}> ${new Date(2026, 0, 4 + d).toLocaleDateString(HR.locale(), { weekday: 'long' })}</label>`).join('')}</div></div>
          <div class="field"><label>${t('deduction_start')}</label><input class="input" type="date" name="deduction_start" value="${esc(c.deduction_start || '')}"><span class="hint">${t('deduction_start_hint')}</span></div>
          <div class="field"><label>${t('cycle_day')}</label><input class="input" type="number" min="1" max="28" name="cycle_day" value="${esc(c.cycle_day || 15)}"><span class="hint">${t('cycle_day_hint')}</span></div>
          <div class="field"><label>${t('cap_days')}</label><input class="input" type="number" min="1" name="monthly_fine_cap_days" value="${esc(c.monthly_fine_cap_days || 5)}"><span class="hint">${t('cap_days_hint')}</span></div>
          <div class="field full"><label class="check"><input type="checkbox" name="mgr_step" ${c.leave_manager_step === true ? 'checked' : ''}> ${t('mgr_step_label')}</label><span class="hint">${t('mgr_step_hint')}</span></div>
          <div class="field"><label>${t('repeat_window')}</label><input class="input" type="number" min="1" name="repeat_window_days" value="${esc(c.repeat_window_days || 180)}"><span class="hint">${t('repeat_window_hint')}</span></div>
        </form></div><div class="modal-f"><button class="btn primary" id="psave">${t('save')}</button></div></div>`;
        HR.keep.panel(body, 'set:policy', t('set_policy'));
        $('#psave', body).onclick = async () => {
          const f = $('#pf', body);
          const rows = [
            { key: 'work_start', value: f.work_start.value },
            { key: 'work_end', value: f.work_end.value },
            { key: 'weekend', value: $$('[name=wk]', f).filter((x) => x.checked).map((x) => +x.value) },
            { key: 'deduction_start', value: f.deduction_start.value || null },
            { key: 'cycle_day', value: +f.cycle_day.value },
            { key: 'monthly_fine_cap_days', value: +f.monthly_fine_cap_days.value },
            { key: 'repeat_window_days', value: +f.repeat_window_days.value },
            { key: 'leave_manager_step', value: f.mgr_step.checked }
          ];
          try { await q(HR.sb().from('settings').upsert(rows)); HR.keep.done('set:policy'); await HR.loadCore(); HR.toast(t('saved'), 'ok'); } catch (e) { HR.fail(e); }
        };
      },
      holidays: () => {
        body.innerHTML = `<div class="alert info">${ic('info')}<div>${t('holidays_hint')}</div></div>
          <div class="card"><div class="card-b"><div class="flex"><input class="input" type="date" id="hd" style="width:auto"><input class="input" id="hn" placeholder="${t('name')}" style="flex:1;min-width:180px"><button class="btn primary" id="hadd">${ic('plus')}${t('add')}</button></div></div>
          <div class="table-wrap"><table class="t" style="min-width:0"><tbody>${S.holidays.map((h) => `<tr><td class="nowrap">${HR.fmtDate(h.day, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</td><td>${esc(h.name)}</td><td class="right"><button class="icon-btn" data-hdel="${h.day}">${ic('trash')}</button></td></tr>`).join('') || `<tr><td>${HR.empty()}</td></tr>`}</tbody></table></div></div>`;
        HR.keep.panel(body, 'set:holidays', t('set_holidays'));
        $('#hadd', body).onclick = async () => {
          const d = $('#hd', body).value, n = $('#hn', body).value.trim();
          if (!d || !n) return HR.toast(t('err_required'), 'err');
          try { await q(HR.sb().from('holidays').upsert({ day: d, name: n })); HR.keep.stop(); HR.keep.drop('set:holidays'); await HR.loadCore(); views.holidays(); } catch (e) { HR.fail(e); }
        };
        $$('[data-hdel]', body).forEach((b) => (b.onclick = async () => { try { await q(HR.sb().from('holidays').delete().eq('day', b.dataset.hdel)); await HR.loadCore(); views.holidays(); } catch (e) { HR.fail(e); } }));
      },
      faq: async () => {
        const list = await q(HR.sb().from('faqs').select('*').order('sort'));
        body.innerHTML = `<div class="alert info">${ic('sparkle')}<div>${t('faq_hint')}</div></div>
          <div class="flex mb"><button class="btn primary" id="fadd">${ic('plus')}${t('add_question')}</button></div>
          <div class="card"><div class="table-wrap"><table class="t"><thead><tr><th>#</th><th>${t('question')}</th><th>${t('status')}</th><th></th></tr></thead><tbody>
          ${list.map((x) => `<tr><td>${x.sort}</td><td><b style="font-weight:600">${esc(x['q_' + S.lang] || x.q_en)}</b><div class="small muted">${esc((x['a_' + S.lang] || x.a_en).slice(0, 120))}</div></td><td>${x.active ? HR.badge(t('active'), 'green') : HR.badge(t('inactive'), 'grey')}</td><td class="right nowrap"><button class="icon-btn" data-f="${x.id}">${ic('edit')}</button><button class="icon-btn" data-fdel="${x.id}">${ic('trash')}</button></td></tr>`).join('')}
          </tbody></table></div></div>`;
        const edit = (x) => {
          x = x || { sort: (list.length + 1) * 10, active: true };
          const m = HR.modal({
            title: t('add_question'),
            key: 'faq:' + (x.id || 'new'),
            name: x.q_en || t('add_question'),
            size: 'wide',
            body: `<form class="form" id="ff">
              <div class="field"><label>${t('order')}</label><input class="input" type="number" name="sort" value="${x.sort}"></div>
              <div class="field"><label>${t('keywords')}</label><input class="input" name="keywords" value="${esc(x.keywords || '')}"></div>
              <div class="field"><label>Question (EN)</label><input class="input" name="q_en" value="${esc(x.q_en || '')}" required></div>
              <div class="field"><label>السؤال</label><input class="input" name="q_ar" dir="rtl" value="${esc(x.q_ar || '')}" required></div>
              <div class="field"><label>Answer (EN)</label><textarea class="input" name="a_en" required>${esc(x.a_en || '')}</textarea></div>
              <div class="field"><label>الجواب</label><textarea class="input" name="a_ar" dir="rtl" required>${esc(x.a_ar || '')}</textarea></div>
              <div class="field"><label>質問 (JA)</label><input class="input" name="q_ja" value="${esc(x.q_ja || '')}"></div>
              <div class="field"><label>回答 (JA)</label><textarea class="input" name="a_ja">${esc(x.a_ja || '')}</textarea></div>
              <label class="check"><input type="checkbox" name="active" ${x.active ? 'checked' : ''}> ${t('active')}</label>
            </form>`,
            foot: `<button class="btn" data-n>${t('cancel')}</button><button class="btn primary" data-y>${t('save')}</button>`
          });
          $('[data-n]', m.el).onclick = m.close;
          $('[data-y]', m.el).onclick = async () => {
            const f = $('#ff', m.el);
            if (!f.reportValidity()) return;
            const row = { sort: +f.sort.value, keywords: f.keywords.value, q_en: f.q_en.value, a_en: f.a_en.value, q_ar: f.q_ar.value, a_ar: f.a_ar.value, q_ja: f.q_ja.value || null, a_ja: f.a_ja.value || null, active: f.active.checked };
            try {
              if (x.id) await q(HR.sb().from('faqs').update(row).eq('id', x.id));
              else await q(HR.sb().from('faqs').insert(row));
              await HR.loadCore();
              m.close();
              views.faq();
            } catch (e) { HR.fail(e); }
          };
        };
        $('#fadd', body).onclick = () => edit();
        $$('[data-f]', body).forEach((b) => (b.onclick = () => edit(list.find((x) => x.id === b.dataset.f))));
        $$('[data-fdel]', body).forEach((b) => (b.onclick = async () => { if (!(await HR.confirm(t('confirm_delete'), t('delete')))) return; try { await q(HR.sb().from('faqs').delete().eq('id', b.dataset.fdel)); await HR.loadCore(); views.faq(); } catch (e) { HR.fail(e); } }));
      },
      audit: async () => {
        const list = await q(HR.sb().from('audit_log').select('*').order('at', { ascending: false }).limit(200));
        body.innerHTML = `<div class="card"><div class="table-wrap"><table class="t"><thead><tr><th>${t('when')}</th><th>${t('user')}</th><th>${t('action')}</th><th>${t('record')}</th></tr></thead><tbody>
          ${list.map((a) => `<tr><td class="nowrap">${HR.fmtDT(a.at)}</td><td>${esc(a.actor_email || '-')}</td><td>${HR.badge(a.action, a.action === 'DELETE' ? 'red' : a.action === 'INSERT' ? 'green' : 'blue')}</td><td><code>${esc(a.table_name)}</code> <span class="small muted">${esc(a.record_id || '')}</span></td></tr>`).join('') || `<tr><td colspan="4">${HR.empty()}</td></tr>`}
          </tbody></table></div></div>`;
      }
    };
    $$('#stabs button').forEach((b) => (b.onclick = () => { tab = S.setTab = b.dataset.t; HR.keep.stop(); $$('#stabs button').forEach((x) => x.classList.toggle('on', x === b)); body.innerHTML = HR.spinner(); views[tab](); }));
    views[tab]();
  };
})();
