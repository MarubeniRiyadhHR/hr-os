create or replace function public.notify_leave() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  e public.employees;
  payload jsonb;
  k text;
begin
  if tg_op = 'UPDATE' and new.status is not distinct from old.status then return new; end if;
  select * into e from public.employees where id = new.employee_id;
  payload := jsonb_build_object('request', new.id, 'name_en', e.full_name_en, 'name_ar', e.full_name_ar, 'kind', new.kind,
    'start', new.start_date, 'end', new.end_date, 'status', new.status, 'reason', new.rejection_reason, 'stage', new.rejected_stage);
  k := case when tg_op = 'INSERT' then 'leave_new' else 'leave_' || new.status end;

  -- HR always follows every request
  insert into public.notifications (recipient, kind, data, link)
  select x.id, k, payload, '#/leave' from public.role_recipients(array['admin','hr']) x;

  -- whoever acts next
  if new.status = 'pending_reviewer' then
    insert into public.notifications (recipient, kind, data, link)
    select x.id, 'leave_your_turn', payload, '#/manager' from public.role_recipients(array['reviewer']) x;
  elsif new.status = 'pending_manager' then
    insert into public.notifications (recipient, kind, data, link)
    select p.id, 'leave_your_turn', payload, '#/manager' from public.profiles p where p.employee_id = e.manager_id;
  elsif new.status = 'pending_gm' then
    insert into public.notifications (recipient, kind, data, link)
    select x.id, 'leave_your_turn', payload, '#/manager' from public.role_recipients(array['gm']) x;
  end if;

  -- the reviewer hears the final decision of the steps after hers
  if tg_op = 'UPDATE' and new.status in ('approved','rejected') and old.status in ('pending_manager','pending_gm') then
    insert into public.notifications (recipient, kind, data, link)
    select x.id, k, payload || jsonb_build_object('note', new.history -> -1 ->> 'note', 'by', new.history -> -1 ->> 'by'), '#/leave' from public.role_recipients(array['reviewer']) x;
  end if;

  -- the employee hears the final result
  if new.status in ('approved','rejected') then
    insert into public.notifications (recipient, kind, data, link)
    select p.id, 'leave_result', payload, '#/portal' from public.profiles p where p.employee_id = new.employee_id and p.role not in ('admin','hr');
  end if;
  return new;
end $$;

drop trigger if exists trg_notify_leave on public.leave_requests;
create trigger trg_notify_leave after insert or update on public.leave_requests
  for each row execute function public.notify_leave();

create or replace function public.h(x text) returns text
language sql immutable as $$
  select replace(replace(replace(replace(coalesce(x, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;'), '"', '&quot;')
$$;

create or replace function public.mail_leave(to_addr text, kind text, r public.leave_requests, e public.employees) returns void
language plpgsql security definer set search_path = public as $$
declare
  app text := nullif((select value #>> '{}' from public.settings where key = 'app_url'), '');
  base text;
  trip boolean := r.kind = 'business_trip';
  kind_en text := case r.kind when 'annual' then 'Annual leave' when 'sick' then 'Sick leave' when 'emergency' then 'Emergency leave' when 'unpaid' then 'Unpaid leave' when 'business_trip' then 'Business trip' else 'Leave' end;
  kind_ar text := case r.kind when 'annual' then 'إجازة سنوية' when 'sick' then 'إجازة مرضية' when 'emergency' then 'إجازة اضطرارية' when 'unpaid' then 'إجازة بدون راتب' when 'business_trip' then 'انتداب' else 'إجازة' end;
  stage_en text := case coalesce(r.rejected_stage, '') when 'pending_hr' then 'HR' when 'pending_reviewer' then 'Review' when 'pending_manager' then 'Direct manager' when 'pending_gm' then 'General Manager' else '' end;
  stage_ar text := case coalesce(r.rejected_stage, '') when 'pending_hr' then 'الموارد البشرية' when 'pending_reviewer' then 'المراجعة' when 'pending_manager' then 'المدير المباشر' when 'pending_gm' then 'المدير العام' else '' end;
  name_ar text := coalesce(nullif(e.full_name_ar, ''), e.full_name_en);
  subj text; title_en text; title_ar text; sub_en text; sub_ar text;
  tone text; tone_soft text; badge_en text; badge_ar text; icon text;
  link text; link_en text; link_ar text;
  steps text[]; labels_en text[]; labels_ar text[];
  cur int := 0; rej int := 0; i int;
  dot text; dcol text; lcol text; track text := ''; line text;
  extra text := ''; logo text; html text;
begin
  if to_addr is null or btrim(to_addr) = '' then return; end if;
  if coalesce((select (value #>> '{}')::boolean from public.settings where key = 'email_enabled'), true) = false then return; end if;
  base := case when app is null then null else regexp_replace(app, '/+$', '') end;
  logo := case when base is null
    then '<span style="font-family:Arial Black,Arial,sans-serif;font-size:26px;font-weight:900;color:#C8102E;letter-spacing:-.5px">Marubeni</span>'
    else '<img src="' || base || '/marubeni-logo.png" alt="Marubeni" width="170" style="display:block;width:170px;height:auto;border:0">' end;

  -- who acts next, and the message
  if kind in ('result_approved', 'result_rejected') then
    link := case when base is null then null else base || '/request.html?track=' || r.tracking_code end;
    link_en := 'Track your request'; link_ar := 'تابع طلبك';
  else
    link := case when base is null then null else base || '/index.html#/leave?req=' || r.id end;
    link_en := case when kind in ('new', 'your_turn') then 'Review the request' else 'Open the request' end;
    link_ar := case when kind in ('new', 'your_turn') then 'مراجعة الطلب' else 'فتح الطلب' end;
  end if;

  if kind = 'new' then
    subj := '📝 New ' || lower(kind_en) || ' request: ' || e.full_name_en;
    title_en := 'New ' || lower(kind_en) || ' request'; title_ar := 'طلب ' || kind_ar || ' جديد';
    sub_en := e.full_name_en || ' submitted a request. It is waiting for HR review.';
    sub_ar := name_ar || ' قدّم طلب، وهو بانتظار مراجعة الموارد البشرية.';
    tone := '#1F5FBF'; tone_soft := '#E8F0FC'; badge_en := 'New'; badge_ar := 'جديد'; icon := '📝';
  elsif kind = 'your_turn' then
    subj := '⏳ Your approval is needed: ' || kind_en || ', ' || e.full_name_en;
    title_en := 'Your approval is needed'; title_ar := 'الطلب بانتظار قرارك';
    sub_en := 'This request passed the previous step. Please approve or reject it.';
    sub_ar := 'الطلب اجتاز المرحلة السابقة، نرجو اعتماده أو رفضه.';
    tone := '#B86E00'; tone_soft := '#FFF4E0'; badge_en := 'Action needed'; badge_ar := 'بانتظارك'; icon := '⏳';
  elsif kind = 'result_approved' then
    subj := '✅ Approved: your ' || lower(kind_en) || ' request';
    title_en := 'Your request is approved'; title_ar := 'تم اعتماد طلبك';
    sub_en := 'Dear ' || e.full_name_en || ', all approvals are complete.';
    sub_ar := 'عزيزي ' || name_ar || '، اكتملت جميع الموافقات على طلبك.';
    tone := '#0F8A5F'; tone_soft := '#E6F5EE'; badge_en := 'Approved'; badge_ar := 'معتمد'; icon := '✅';
  elsif kind = 'result_rejected' then
    subj := '❌ Not approved: your ' || lower(kind_en) || ' request';
    title_en := 'Your request was not approved'; title_ar := 'لم يتم اعتماد طلبك';
    sub_en := 'Dear ' || e.full_name_en || ', your request was not approved at the ' || stage_en || ' step.';
    sub_ar := 'عزيزي ' || name_ar || '، لم يعتمد طلبك في مرحلة ' || stage_ar || '.';
    tone := '#C8102E'; tone_soft := '#FCEBED'; badge_en := 'Not approved'; badge_ar := 'مرفوض'; icon := '❌';
  else
    subj := case r.status when 'approved' then '✅ ' when 'rejected' then '❌ ' else '🔄 ' end
      || kind_en || ', ' || e.full_name_en || ': ' || case r.status
      when 'pending_reviewer' then 'approved by HR, now with the reviewer'
      when 'pending_manager' then 'now with the direct manager'
      when 'pending_gm' then 'now with the General Manager'
      when 'approved' then 'fully approved'
      when 'rejected' then 'not approved at ' || stage_en
      when 'cancelled' then 'cancelled'
      else replace(r.status, '_', ' ') end;
    title_en := case r.status when 'approved' then 'Final decision: approved' when 'rejected' then 'Final decision: not approved' else 'Request update' end;
    title_ar := case r.status when 'approved' then 'القرار النهائي: معتمد' when 'rejected' then 'القرار النهائي: مرفوض' else 'تحديث على الطلب' end;
    sub_en := 'The request of ' || e.full_name_en || ' moved to a new step.';
    sub_ar := 'طلب ' || name_ar || ' انتقل لمرحلة جديدة.';
    if r.status = 'approved' then
      tone := '#0F8A5F'; tone_soft := '#E6F5EE'; badge_en := 'Approved'; badge_ar := 'معتمد'; icon := '✅';
      sub_en := 'All approvals are complete for the request of ' || e.full_name_en || '.';
      sub_ar := 'اكتملت جميع الموافقات على طلب ' || name_ar || '.';
    elsif r.status = 'rejected' then
      tone := '#C8102E'; tone_soft := '#FCEBED'; badge_en := 'Not approved'; badge_ar := 'مرفوض'; icon := '❌';
      sub_en := 'The request of ' || e.full_name_en || ' was not approved at the ' || stage_en || ' step.';
      sub_ar := 'طلب ' || name_ar || ' لم يعتمد في مرحلة ' || stage_ar || '.';
    elsif r.status = 'cancelled' then
      tone := '#6B7280'; tone_soft := '#EEF0F3'; badge_en := 'Cancelled'; badge_ar := 'ملغى'; icon := '⛔';
    else
      tone := '#7A4FD1'; tone_soft := '#F3EEFF'; badge_en := 'In progress'; badge_ar := 'قيد الإجراء'; icon := '🔄';
    end if;
  end if;

  -- approval path tracker
  steps := array['pending_hr', 'pending_reviewer'];
  labels_en := array['HR', 'Review'];
  labels_ar := array['الموارد البشرية', 'المراجعة'];
  if coalesce((select (value #>> '{}')::boolean from public.settings where key = 'leave_manager_step'), false) and e.manager_id is not null then
    steps := steps || 'pending_manager'::text; labels_en := labels_en || 'Manager'::text; labels_ar := labels_ar || 'المدير المباشر'::text;
  end if;
  steps := steps || 'pending_gm'::text; labels_en := labels_en || 'GM'::text; labels_ar := labels_ar || 'المدير العام'::text;
  cur := coalesce(array_position(steps, r.status), 0);
  if r.status = 'approved' then cur := array_length(steps, 1) + 1; end if;
  if r.status = 'rejected' then rej := coalesce(array_position(steps, r.rejected_stage), 0); end if;

  for i in 1 .. array_length(steps, 1) loop
    if r.status = 'rejected' and i = rej then dot := '&#10005;'; dcol := '#C8102E'; lcol := '#C8102E';
    elsif r.status = 'rejected' and i > rej then dot := i::text; dcol := '#D7DAE0'; lcol := '#9AA0AA';
    elsif r.status = 'rejected' and i < rej then dot := '&#10003;'; dcol := '#0F8A5F'; lcol := '#0F8A5F';
    elsif i < cur then dot := '&#10003;'; dcol := '#0F8A5F'; lcol := '#0F8A5F';
    elsif i = cur then dot := i::text; dcol := '#E6A100'; lcol := '#B86E00';
    else dot := i::text; dcol := '#D7DAE0'; lcol := '#9AA0AA'; end if;
    line := case when i < array_length(steps, 1) then
      '<td style="padding:0 4px"><div style="height:3px;background:' || case when i < cur and r.status <> 'rejected' or (r.status = 'rejected' and i < rej) then '#0F8A5F' else '#E3E5EA' end || ';border-radius:3px;min-width:24px"></div></td>' else '' end;
    track := track || '<td align="center" style="vertical-align:top;width:70px">'
      || '<div style="width:34px;height:34px;line-height:34px;border-radius:50%;background:' || dcol || ';color:#fff;font-weight:700;font-size:15px;margin:0 auto">' || dot || '</div>'
      || '<div style="font-size:12px;font-weight:700;color:' || lcol || ';margin-top:6px">' || labels_en[i] || '</div>'
      || '<div style="font-size:11px;color:' || lcol || ';direction:rtl">' || labels_ar[i] || '</div></td>' || line;
  end loop;

  -- extras: balance, trip details, reason
  if r.kind = 'annual' and r.status = 'approved' and r.balance_after is not null then
    extra := extra || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0 0"><tr>'
      || '<td style="background:#E6F5EE;border-radius:14px;padding:16px 18px"><div style="font-size:12px;color:#0F8A5F;font-weight:700;letter-spacing:.3px">REMAINING BALANCE <span style="float:right;direction:rtl">الرصيد المتبقي</span></div>'
      || '<div style="font-size:34px;font-weight:800;color:#0B6B4A;margin-top:4px">' || r.balance_after || ' <span style="font-size:15px;font-weight:600">days / يوم</span></div>'
      || case when r.balance_before is not null then '<div style="font-size:12px;color:#3A6B58">Before this request / قبل الطلب: ' || r.balance_before || '</div>' else '' end
      || '</td></tr></table>';
  end if;
  if r.status <> 'rejected' and coalesce(r.history -> -1 ->> 'note', '') <> '' then
    extra := extra || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0 0"><tr>'
      || '<td style="background:#F3EEFF;border-left:4px solid #7A4FD1;border-radius:10px;padding:14px 16px">'
      || '<div style="font-size:12px;font-weight:700;color:#5B3AA8">💬 COMMENT FROM ' || upper(public.h(coalesce(r.history -> -1 ->> 'by', ''))) || ' <span style="float:right;direction:rtl">ملاحظة</span></div>'
      || '<div style="font-size:15px;color:#2E1F57;margin-top:6px;line-height:1.6">' || public.h(r.history -> -1 ->> 'note') || '</div></td></tr></table>';
  end if;
  if r.status = 'rejected' and r.rejection_reason is not null then
    extra := extra || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0 0"><tr>'
      || '<td style="background:#FCEBED;border-left:4px solid #C8102E;border-radius:10px;padding:14px 16px">'
      || '<div style="font-size:12px;font-weight:700;color:#9E0B23">REASON' || coalesce(' . ' || upper(public.h(nullif(r.history -> -1 ->> 'by', ''))), '') || ' <span style="float:right;direction:rtl">السبب</span></div>'
      || '<div style="font-size:15px;color:#5A0715;margin-top:6px;line-height:1.6">' || public.h(r.rejection_reason) || '</div></td></tr></table>';
  end if;

  html := '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#F1F2F6">'
    || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F1F2F6"><tr><td align="center" style="padding:28px 12px">'
    || '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:18px;overflow:hidden;font-family:Segoe UI,Arial,Helvetica,sans-serif;color:#15171C;box-shadow:0 6px 24px rgba(16,24,40,.08)">'
    -- brand bar
    || '<tr><td style="height:6px;background:#C8102E;background-image:linear-gradient(90deg,#C8102E,#E0405F,#7A4FD1)"></td></tr>'
    || '<tr><td style="padding:22px 28px 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>'
    || '<td>' || logo || '</td>'
    || '<td align="right" style="font-size:12px;color:#6B7280;line-height:1.5"><b style="color:#C8102E;font-size:13px">HR OS</b><br>Riyadh Branch</td>'
    || '</tr></table></td></tr>'
    -- hero
    || '<tr><td style="padding:6px 28px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>'
    || '<td style="background:' || tone_soft || ';border-radius:16px;padding:22px 22px 20px">'
    || '<span style="display:inline-block;background:' || tone || ';color:#fff;font-size:12px;font-weight:700;padding:5px 12px;border-radius:999px">' || icon || '&nbsp; ' || badge_en || ' . ' || badge_ar || '</span>'
    || '<div style="font-size:24px;font-weight:800;margin:14px 0 4px;color:#15171C">' || title_en || '</div>'
    || '<div style="font-size:20px;font-weight:800;direction:rtl;text-align:right;color:#15171C;font-family:Tahoma,Arial,sans-serif">' || title_ar || '</div>'
    || '<div style="font-size:14px;color:#3A3F4A;margin-top:10px;line-height:1.6">' || public.h(sub_en) || '</div>'
    || '<div style="font-size:14px;color:#3A3F4A;direction:rtl;text-align:right;line-height:1.7;font-family:Tahoma,Arial,sans-serif">' || public.h(sub_ar) || '</div>'
    || '</td></tr></table></td></tr>'
    -- tracker
    || '<tr><td style="padding:22px 28px 6px"><div style="font-size:11px;font-weight:700;color:#9AA0AA;letter-spacing:.6px;margin-bottom:12px">APPROVAL PATH <span style="float:right;direction:rtl">مسار الموافقة</span></div>'
    || '<table role="presentation" cellpadding="0" cellspacing="0" align="center"><tr>' || track || '</tr></table></td></tr>'
    -- details
    || '<tr><td style="padding:18px 28px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #ECEEF2;border-radius:14px;font-size:14px">'
    || '<tr><td style="padding:12px 16px;color:#6B7280;border-bottom:1px solid #ECEEF2;width:38%">Employee<br><span style="font-size:12px">الموظف</span></td><td style="padding:12px 16px;border-bottom:1px solid #ECEEF2"><b>' || public.h(e.full_name_en) || '</b>' || case when e.full_name_ar is not null then '<br><span style="direction:rtl">' || public.h(e.full_name_ar) || '</span>' else '' end || '</td></tr>'
    || '<tr><td style="padding:12px 16px;color:#6B7280;border-bottom:1px solid #ECEEF2">Type<br><span style="font-size:12px">النوع</span></td><td style="padding:12px 16px;border-bottom:1px solid #ECEEF2">' || case when trip then '✈️ ' else '🌴 ' end || kind_en || '<br><span style="direction:rtl">' || kind_ar || '</span></td></tr>'
    || '<tr><td style="padding:12px 16px;color:#6B7280;' || case when r.destination is not null then 'border-bottom:1px solid #ECEEF2' else '' end || '">Dates<br><span style="font-size:12px">التاريخ</span></td><td style="padding:12px 16px;' || case when r.destination is not null then 'border-bottom:1px solid #ECEEF2' else '' end || '"><b>' || to_char(r.start_date, 'DD Mon YYYY') || '</b> &rarr; <b>' || to_char(r.end_date, 'DD Mon YYYY') || '</b><br><span style="color:#6B7280">' || r.days || ' days / يوم</span></td></tr>'
    || case when r.destination is not null then '<tr><td style="padding:12px 16px;color:#6B7280">Destination<br><span style="font-size:12px">الوجهة</span></td><td style="padding:12px 16px">📍 ' || public.h(r.destination) || '</td></tr>' else '' end
    || '</table>' || extra || '</td></tr>'
    -- button
    || case when link is null then '' else
       '<tr><td align="center" style="padding:26px 28px 6px"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#C8102E" style="border-radius:12px;background:#C8102E;background-image:linear-gradient(135deg,#C8102E,#E0405F)">'
       || '<a href="' || link || '" style="display:inline-block;padding:14px 30px;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:12px">' || link_en || ' &nbsp;|&nbsp; ' || link_ar || ' &rarr;</a>'
       || '</td></tr></table></td></tr>' end
    -- footer
    || '<tr><td style="padding:26px 28px 24px"><div style="height:1px;background:#ECEEF2;margin-bottom:16px"></div>'
    || '<div style="font-size:12px;color:#9AA0AA;line-height:1.7;text-align:center">Marubeni Corporation . Riyadh Branch<br>'
    || 'This is an automated message from HR OS. Please do not reply.<br><span style="direction:rtl">رسالة تلقائية من نظام الموارد البشرية، نرجو عدم الرد عليها.</span><br>'
    || '<span style="color:#B8BCC4">Developed by Khadijah Kinanah . تطوير: خديجة كنانة</span></div></td></tr>'
    || '</table></td></tr></table></body></html>';

  insert into public.email_outbox (to_email, subject, body_html) values (btrim(to_addr), subj, html);
end $$;

create or replace function public.email_leave() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  e public.employees;
  x record;
begin
  if tg_op = 'UPDATE' and new.status is not distinct from old.status then return new; end if;
  select * into e from public.employees where id = new.employee_id;

  -- HR (Khadijah) gets every movement
  for x in select r.email from public.role_recipients(array['admin','hr']) r where r.email is not null loop
    perform public.mail_leave(x.email, case when tg_op = 'INSERT' then 'new' else 'update' end, new, e);
  end loop;

  if new.status = 'pending_reviewer' then
    for x in select r.email from public.role_recipients(array['reviewer']) r where r.email is not null loop
      perform public.mail_leave(x.email, 'your_turn', new, e);
    end loop;
  elsif new.status = 'pending_manager' then
    for x in select p.email from public.profiles p where p.employee_id = e.manager_id and p.email is not null loop
      perform public.mail_leave(x.email, 'your_turn', new, e);
    end loop;
  elsif new.status = 'pending_gm' then
    for x in select r.email from public.role_recipients(array['gm']) r where r.email is not null loop
      perform public.mail_leave(x.email, 'your_turn', new, e);
    end loop;
  elsif new.status = 'approved' then
    perform public.mail_leave(e.email, 'result_approved', new, e);
  elsif new.status = 'rejected' then
    perform public.mail_leave(e.email, 'result_rejected', new, e);
  end if;

  -- the reviewer (Kita) hears the final decision of the steps after hers
  if tg_op = 'UPDATE' and new.status in ('approved', 'rejected') and old.status in ('pending_manager', 'pending_gm') then
    for x in select r.email from public.role_recipients(array['reviewer']) r where r.email is not null loop
      perform public.mail_leave(x.email, 'update', new, e);
    end loop;
  end if;
  return new;
end $$;

drop trigger if exists trg_email_leave on public.leave_requests;
create trigger trg_email_leave after insert or update on public.leave_requests
  for each row execute function public.email_leave();


revoke execute on function public.h(text) from public, anon;
grant execute on function public.h(text) to authenticated;
revoke execute on function public.mail_leave(text, text, public.leave_requests, public.employees) from public, anon, authenticated;
