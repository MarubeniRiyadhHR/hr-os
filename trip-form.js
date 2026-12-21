(function () {
  'use strict';
  const HR = window.HR, esc = HR.esc, t = HR.t;
  // toolbar shown on screen above a printable form: Print + Download PDF (same page look)
  HR.formTools = (filename) => `<div class="ftools"><button onclick="window.print()">Print</button><button id="fpdf" onclick="dlpdf()">Download PDF</button></div>
    <style>.ftools{position:fixed;top:12px;right:12px;display:flex;gap:8px;z-index:9}.ftools button{font:600 13px Arial,sans-serif;padding:9px 16px;border-radius:10px;border:1px solid #C8102E;background:#C8102E;color:#fff;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.15)}.ftools button:first-child{background:#fff;color:#C8102E}@media print{.ftools{display:none}}</style>
    <script src="https://cdn.jsdelivr.net/npm/html2pdf.js@0.10.1/dist/html2pdf.bundle.min.js"><\/script>
    <script>function dlpdf(){var b=document.getElementById('fpdf');b.disabled=true;b.textContent='...';var p=document.querySelector('.pg');var bg=document.body.style.background;document.body.style.background='#fff';html2pdf().set({margin:[6,6,6,6],filename:${JSON.stringify(filename)},image:{type:'jpeg',quality:0.98},html2canvas:{scale:2,useCORS:true,backgroundColor:'#ffffff'},jsPDF:{unit:'mm',format:'a4',orientation:'portrait'},pagebreak:{mode:['css','legacy']}}).from(p).save().then(function(){b.disabled=false;b.textContent='Download PDF';document.body.style.background=bg;});}<\/script>`;
  // Marubeni RYD "Application for Travel [Preliminary Notice]" filled from an online business trip request
  HR.printTripForm = (r) => {
    const e = HR.emp(r.employee_id) || {};
    const fd = r.form_data || {};
    const tp = fd.trip || {};
    const pd = (s) => { if (!s) return null; const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
    const dmy = (s) => { const d = pd(s); return d ? `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}` : ''; };
    const mode = { car: 'By Car', flight: 'By Air', train: 'By Train', bus: 'By Bus' };
    const legs = (tp.legs || []).slice(0, 8);
    while (legs.length < 8) legs.push(null);
    const hotels = (tp.hotels || []).slice(0, 4);
    while (hotels.length < 4) hotels.push(null);
    const hist = r.history || [];
    const stamp = (st) => { const h = hist.find((x) => x.from === st && x.to !== 'rejected' && x.to !== 'cancelled'); return h ? `${esc(h.by || '')}<br><small>${new Date(h.at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</small>` : ''; };
    const base = location.href.split('#')[0].replace(/[^/]*$/, '');
    const dash = (v) => (v ? esc(v) : '-');
    const w = window.open('', '_blank');
    if (!w) return HR.toast(t('popup_blocked'), 'err');
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Application for Travel . ${esc(e.full_name_en || '')}</title>
      <meta name="author" content="Khadijah Kinanah">
      <style>
        @page{size:A4;margin:10mm}
        *{box-sizing:border-box}
        body{margin:0;font-family:Arial,"MS PGothic","Noto Sans JP",sans-serif;color:#000;font-size:11px}
        .pg{padding:8px 10px}
        .ver{text-align:end;font-size:10px}
        .top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin:6px 0 14px}
        .top img{height:28px}
        h1{font-size:17px;margin:4px 0 0;line-height:1.35}
        h1 small{display:block;font-size:13px;font-weight:400}
        .ap{border-collapse:collapse}
        .ap td{border:1px solid #000;width:82px;text-align:center;font-size:10px;padding:3px}
        .ap tr:last-child td{height:54px;vertical-align:middle;font-size:9.5px}
        table.f{width:100%;border-collapse:collapse;margin-bottom:10px}
        .f td,.f th{border:1px solid #000;padding:5px 6px;vertical-align:middle;line-height:1.3}
        .f th{background:#DDEBF7;font-weight:700;text-align:center;font-size:10.5px}
        .lb{background:#DDEBF7;font-weight:700;width:22%;white-space:pre-line}
        .c{text-align:center}
        .sig img{height:38px}
        .sig i{font-family:"Segoe Script","Brush Script MT",cursive;font-size:14px}
        .foot{text-align:center;font-size:9px;color:#888;margin-top:12px}
        @media screen{body{background:#eee}.pg{background:#fff;max-width:210mm;margin:16px auto;padding:18px}}
      </style></head><body><div class="pg">
      <div class="ver">[2025.05]</div>
      <div class="top">
        <div><img src="${base}marubeni-logo.png" alt="Marubeni"><h1>APPLICATION FOR TRAVEL [PRELIMINARY NOTICE]<small>（出張申請書）</small></h1></div>
        <table class="ap"><tr><td>GM</td><td>ADMI S.I</td><td>ADMI</td></tr><tr><td>${stamp('pending_gm')}</td><td>${stamp('pending_reviewer')}</td><td>${stamp('pending_hr')}</td></tr></table>
      </div>
      <table class="f">
        <tr><td class="lb">APPLICATION DATE\n（申請日）</td><td colspan="5">${dmy(r.created_at)}</td></tr>
        <tr><td class="lb">APPLICANT NAME / DEPT.\n（申請者 / 部署）</td><td colspan="2"><b>${esc(e.full_name_en || '')}</b></td><td>${esc(tp.dept || e.job_title || e.department || '')}</td><td class="lb" style="width:12%">SIGNATURE</td><td class="sig">${fd.signature ? `<img src="${fd.signature}" alt="">` : fd.signed_name ? `<i>${esc(fd.signed_name)}</i>` : ''}</td></tr>
        <tr><td class="lb">PURPOSE\n（出張目的）</td><td colspan="5">${esc(tp.purpose || '')}${r.destination ? `<br><span style="color:#555">Destination: ${esc(r.destination)}${r.trip_scope ? ` (${r.trip_scope === 'international' ? 'Outside KSA' : 'Inside KSA'})` : ''} . ${dmy(r.start_date)} to ${dmy(r.end_date)} (${r.days} days)</span>` : ''}</td></tr>
      </table>
      <table class="f">
        <tr><td class="lb" rowspan="10" style="width:14%">FLIGHT INFORMATION\n（フライト）</td><th rowspan="2">FLIGHT / CAR</th><th rowspan="2">FLIGHT NO.</th><th colspan="3">DEPARTURE</th><th colspan="3">ARRIVAL</th></tr>
        <tr><th>DATE</th><th>TIME</th><th>PLACE</th><th>DATE</th><th>TIME</th><th>PLACE</th></tr>
        ${legs.map((l) => `<tr>${l ? `<td class="c">${mode[l.mode] || esc(l.mode || '')}</td><td class="c">${dash(l.mode === 'flight' ? l.fno : '')}</td><td class="c">${dmy(l.dd) || '-'}</td><td class="c">${dash(l.dt)}</td><td class="c">${dash(l.dp)}</td><td class="c">${dmy(l.ad) || '-'}</td><td class="c">${dash(l.at)}</td><td class="c">${dash(l.ap)}</td>` : '<td class="c">-</td>'.repeat(8)}</tr>`).join('')}
      </table>
      <table class="f">
        <tr><td class="lb" rowspan="6" style="width:14%">HOTEL INFORMATION\n（宿泊）</td><th colspan="2">DATE</th><th rowspan="2">HOTEL NAME</th><th rowspan="2">CONTACT NUMBER (TEL)</th></tr>
        <tr><th>CHECK IN</th><th>CHECK OUT</th></tr>
        ${hotels.map((h) => `<tr>${h ? `<td class="c">${dmy(h.cin) || '-'}</td><td class="c">${dmy(h.cout) || '-'}</td><td>${dash(h.name)}</td><td class="c">${dash(h.tel)}</td>` : '<td class="c">-</td>'.repeat(4)}</tr>`).join('')}
      </table>
      <table class="f">
        <tr><td class="lb" rowspan="2" style="width:14%">ACCOUNT\n（費用負担）</td><td style="width:26%">OWN A/C（RYD）</td><td class="c" style="width:14%">RYD</td><td class="c" style="width:10%">${tp.account === 'transfer' ? '0%' : '100%'}</td><td></td></tr>
        <tr><td>TRANSFER (SEC. CODE)</td><td class="c">${tp.account === 'transfer' ? esc(tp.sec || '') : ''}</td><td class="c">${tp.account === 'transfer' ? '100%' : '0%'}</td><td></td></tr>
      </table>
      <table class="f">
        <tr><td class="lb" style="width:14%">REMARKS\n（補足説明）</td><td style="height:56px;vertical-align:top">EXP. RYD Branch${r.notes ? `<br>${esc(r.notes)}` : ''}${r.tracking_code ? `<br><span style="color:#777">Ref: ${esc(String(r.tracking_code).toUpperCase())}</span>` : ''}</td></tr>
      </table>
      <table class="f adm">
        <tr><td colspan="4" style="background:#F2F2F2"><b>FOR ADMINISTRATIVE USE ONLY</b> <span style="color:#666;font-size:10px">(filled by HR OS)</span></td></tr>
        <tr><td class="lb" style="width:22%">STATUS</td><td style="width:28%"><b>${{ approved: 'Approved', rejected: 'Rejected', cancelled: 'Cancelled' }[r.status] || 'In progress'}</b>${r.status === 'rejected' && r.rejection_reason ? `<br><span style="font-size:10px">${esc(r.rejection_reason)}</span>` : ''}</td><td class="lb" style="width:22%">TRIP DAYS</td><td>${r.days || ''} day(s) . ${dmy(r.start_date)} to ${dmy(r.end_date)}</td></tr>
        <tr><td class="lb">DESTINATION</td><td>${esc(r.destination || '')}${r.trip_scope ? ` (${r.trip_scope === 'international' ? 'Outside KSA' : 'Inside KSA'})` : ''}</td><td class="lb">VALIDATED BY (HR)</td><td>${(() => { const h = hist.find((x) => x.from === 'pending_hr' && x.to !== 'rejected'); return h ? `${esc(h.by || '')} . ${new Date(h.at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}` : ''; })()}</td></tr>
        <tr><td class="lb">APPROVAL PATH</td><td colspan="3" style="font-size:10.5px">${hist.filter((x) => x.from).map((x) => `${{ pending_hr: 'HR', pending_reviewer: 'Review', pending_manager: 'Manager', pending_gm: 'GM' }[x.from] || esc(x.from)}: ${x.to === 'rejected' ? 'Rejected' : 'Approved'} by ${esc(x.by || '')} on ${new Date(x.at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}${x.note ? ' (' + esc(x.note) + ')' : ''}`).join('<br>') || 'Waiting for HR'}</td></tr>
      </table>
      ${fd.signed_at ? `<div style="font-size:9.5px;color:#666">Submitted online and signed by ${esc(fd.signed_name || '')} on ${new Date(fd.signed_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</div>` : ''}
      <div class="foot">${esc(HR.credit())}</div>
      </div>${HR.formTools(`Application_for_Travel_${(e.full_name_en || 'Employee').replace(/[^A-Za-z0-9]+/g, '_')}_${String(r.start_date || '').slice(0, 10)}.pdf`)}</body></html>`);
    w.document.close();
  };

  // Marubeni RYD "Leave Carry-over Form" filled from an online carry-over request
  HR.printCarryForm = (r) => {
    const e = HR.emp(r.employee_id) || {};
    const fd = r.form_data || {};
    const pd = (s) => { if (!s) return null; const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
    const long = (s) => { const d = pd(s); return d ? d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : ''; };
    const join = (s) => { const d = pd(s); return d ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : ''; };
    const created = r.created_at ? String(r.created_at).slice(0, 10) : HR.today();
    const remaining = HR.balanceInfo ? HR.balanceInfo(r.employee_id, created, r.id).available : '';
    const ok = r.status === 'approved';
    const total = ok && HR.balanceInfo ? HR.balanceInfo(r.employee_id, r.start_date).available : '';
    const hist = r.history || [];
    const chain = hist.filter((x) => x.from).map((x) => `${{ pending_hr: 'HR', pending_reviewer: 'Review', pending_manager: 'Manager', pending_gm: 'GM' }[x.from] || esc(x.from)}: ${x.to === 'rejected' ? 'Rejected' : 'Approved'} by ${esc(x.by || '')} on ${new Date(x.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}${x.note ? ' (' + esc(x.note) + ')' : ''}`);
    const status = { approved: 'Status: Approved', rejected: 'Status: Rejected', cancelled: 'Status: Cancelled' }[r.status] || 'Status: In progress';
    const base = location.href.split('#')[0].replace(/[^/]*$/, '');
    const lab = (x, w) => `<td class="lb"${w ? ` style="width:${w}"` : ''}>${x}</td>`;
    const w = window.open('', '_blank');
    if (!w) return HR.toast(t('popup_blocked'), 'err');
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Leave Carry-over Form . ${esc(e.full_name_en || '')}</title>
      <meta name="author" content="Khadijah Kinanah">
      <style>
        @page{size:A4;margin:12mm}
        *{box-sizing:border-box}
        body{margin:0;font-family:Cambria,Georgia,"Times New Roman",serif;color:#000;font-size:12.5px}
        .pg{border:1px solid #000;min-height:270mm;padding:26px 34px 30px}
        .logo{text-align:center;margin:4px 0 8px}.logo img{height:34px}
        h1{text-align:center;font-size:20px;margin:6px 0 20px}
        .to{font-weight:700;margin:0 0 10px;font-size:13px;padding-inline-start:40px}
        .note{font-style:italic;font-size:11.5px;color:#333;margin:6px 40px 18px}
        .rule{border-top:1px solid #000;margin:10px 40px 24px}
        h2{color:#1F4E79;font-size:16px;margin:0 0 10px;padding-inline-start:40px}
        table{width:100%;border-collapse:collapse;margin-bottom:24px}
        td{border:1px solid #000;padding:7px 8px;vertical-align:middle;line-height:1.3}
        td.lb{background:#EEECE1;font-weight:700;width:24%}
        .b{font-weight:700}.red{color:#E00000;font-weight:700}
        .und{margin:0 40px 18px;font-size:12px}
        .sig{color:#1F4E79;font-weight:700;font-size:14px;padding-inline-start:40px;margin:6px 0 0}
        .sig span{display:inline-block;min-width:170px;border-bottom:1px solid #000;margin-inline-start:8px}
        .admin{width:92%;margin:30px auto 0}.admin td.lb{background:#fff;width:40%}
        .admin .hd{font-weight:700}.admin .hd small{display:block;font-weight:400;font-style:italic;font-size:10px}
        @media screen{body{background:#eee}.pg{background:#fff;max-width:210mm;margin:16px auto}}
      </style></head><body><div class="pg">
      <div class="logo"><img src="${base}marubeni-logo.png" alt="Marubeni"></div>
      <h1>Leave Carry-over Form</h1>
      <p class="to">To: Marubeni Corporation (Riyadh Branch)</p>
      <p class="to">General Manager</p>
      <p class="note">Note: This request is subject to approval from HR and management. Submission of this form doesn't mean automatic carry-over of remaining leave.</p>
      <div class="rule"></div>
      <h2>Application Information:</h2>
      <table>
        <tr>${lab('Employee Name')}<td class="b" style="width:30%">${esc(e.full_name_en || '')}</td>${lab('Position')}<td class="b">${esc(e.job_title || '')}</td></tr>
        <tr>${lab('Department')}<td>${esc(e.department || '')}</td>${lab('Requesting Date:')}<td>${long(created)}</td></tr>
        <tr>${lab('No. of Days for Carry-Over:')}<td colspan="3" class="b">${r.days != null ? esc(r.days) + ' day(s)' : ''}</td></tr>
        <tr>${lab('Reason:')}<td colspan="3" style="height:46px">${esc(r.notes || '')}</td></tr>
      </table>
      <h2>Existing Leave Balance Information:</h2>
      <table>
        <tr>${lab('Date of Join:')}<td colspan="3" class="red">${join(e.hire_date)}</td></tr>
        <tr>${lab('Remaining Leave Balance:')}<td colspan="3" class="b">${remaining !== '' ? esc(remaining) + ' day(s)' : ''}</td></tr>
      </table>
      <p class="und">I understand that the carried-over leave must be within the allowed period according to company internal regulations.</p>
      <p class="sig">Employee Signature:<span>${fd.signature ? `<img src="${fd.signature}" alt="" style="height:46px;vertical-align:bottom">` : fd.signed_name ? `<i style="font-family:'Segoe Script','Brush Script MT',cursive;font-weight:400;color:#000">${esc(fd.signed_name)}</i>` : '&nbsp;'}</span></p>
      ${fd.signed_at ? `<p style="padding-inline-start:40px;font-size:10.5px;color:#666;margin:2px 0 0">Signed online by ${esc(fd.signed_name || '')} on ${new Date(fd.signed_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</p>` : ''}
      <div class="rule" style="margin-top:26px"></div>
      <table class="admin">
        <tr><td colspan="2" class="hd">Additional Remarks:<small>Note: To be filled by administrative only.</small><div style="font-weight:400;margin-top:6px;font-size:11.5px">${[status, ...chain].join('<br>')}${r.status === 'rejected' && r.rejection_reason ? `<br>Reason: ${esc(r.rejection_reason)}` : ''}${r.start_date ? `<br>Carried days usable from ${join(r.start_date)} for 3 months.` : ''}</div></td></tr>
        <tr>${lab('No. of Carry-Over Leave:')}<td>${ok ? esc(r.days) + ' day(s)' : ''}</td></tr>
        <tr>${lab('Existing Leave Balance:')}<td>${remaining !== '' ? esc(remaining) + ' day(s)' : ''}</td></tr>
        <tr>${lab('Total Leave Balance:')}<td>${total !== '' ? esc(total) + ' day(s)' : ''}</td></tr>
      </table>
      </div>${HR.formTools(`Leave_Carry_Over_${(e.full_name_en || 'Employee').replace(/[^A-Za-z0-9]+/g, '_')}_${created}.pdf`)}</body></html>`);
    w.document.close();
  };
})();
