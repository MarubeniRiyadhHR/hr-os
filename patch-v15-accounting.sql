-- patch-v15: business trip advance / settlement, accounting notice, public trip form, exec spend, HR overtime entries
-- Developed by Khadijah Kinanah

-- safe number from text
create or replace function public.trip_num(v text) returns numeric
language sql immutable as $$
  select case when v ~ '^\s*[0-9]+(\.[0-9]+)?\s*$' then btrim(v)::numeric else 0 end
$$;

-- advance total of a trip form (same rule as trip-money.js)
create or replace function public.trip_adv_total(t jsonb) returns numeric
language sql immutable as $$
  select case when jsonb_typeof(t -> 'adv') = 'object' then
    public.trip_num(t->'adv'->>'air') + public.trip_num(t->'adv'->>'otr') + public.trip_num(t->'adv'->>'hotel')
    + public.trip_num(t->'adv'->>'daily') + public.trip_num(t->'adv'->>'other')
  else 0 end
$$;

-- settlement total of a trip form: expenses + daily allowance (domestic 160 SAR, overseas 65 USD x 3.75)
create or replace function public.trip_set_total(t jsonb, scope text, days numeric) returns numeric
language sql immutable as $$
  select case when jsonb_typeof(t -> 'set') = 'object' then
    public.trip_num(t->'set'->>'air') + public.trip_num(t->'set'->>'tb') + public.trip_num(t->'set'->>'petrol')
    + public.trip_num(t->'set'->>'tel') + public.trip_num(t->'set'->>'post') + public.trip_num(t->'set'->>'hotel')
    + public.trip_num(t->'set'->>'other')
    + (case when coalesce(btrim(t->'set'->>'days'), '') <> '' then round(public.trip_num(t->'set'->>'days')) else coalesce(days, 0) end)
      * (case when scope = 'international' then 65 * 3.75 else 160 end)
  else 0 end
$$;

-- the accountant opens the full trip form with a private link
create or replace function public.trip_form_public(t text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare k public.approval_tokens; r public.leave_requests; e public.employees;
begin
  select * into k from public.approval_tokens where token = t and stage = 'accounting';
  if k.token is null or k.expires_at < now() then return jsonb_build_object('error', 'invalid'); end if;
  select * into r from public.leave_requests where id = k.request_id;
  if r.id is null then return jsonb_build_object('error', 'invalid'); end if;
  select * into e from public.employees where id = r.employee_id;
  return jsonb_build_object(
    'request', jsonb_build_object('id', r.id, 'kind', r.kind, 'status', r.status, 'created_at', r.created_at, 'start_date', r.start_date, 'end_date', r.end_date,
      'days', r.days, 'destination', r.destination, 'trip_scope', r.trip_scope, 'notes', r.notes, 'tracking_code', r.tracking_code,
      'history', r.history, 'rejection_reason', r.rejection_reason, 'form_data', r.form_data, 'employee_id', r.employee_id, 'attachment_path', r.attachment_path),
    'employee', jsonb_build_object('id', e.id, 'full_name_en', e.full_name_en, 'full_name_ar', e.full_name_ar, 'job_title', e.job_title, 'department', e.department, 'emp_no', e.emp_no),
    'viewer', k.name);
end $$;
revoke all on function public.trip_form_public(text) from public;
grant execute on function public.trip_form_public(text) to anon, authenticated;

-- business trip spend for the live executive summary (same key as exec_summary)
create or replace function public.exec_trip_money(pass text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare h text; td date := (now() at time zone 'Asia/Riyadh')::date;
begin
  if coalesce(pass, '') = '' or pass is distinct from (select value #>> '{}' from public.settings where key = 'exec_link_key') then
    select pass_hash into h from public.exec_access where id = 1;
    if h is null or crypt(coalesce(pass, ''), h) <> h then return jsonb_build_object('error', 'invalid'); end if;
  end if;
  return (with x as (
      select r.id, r.start_date, r.trip_scope,
        public.trip_adv_total(r.form_data -> 'trip') adv,
        public.trip_set_total(r.form_data -> 'trip', r.trip_scope, r.days) sett
      from public.leave_requests r where r.kind = 'business_trip' and r.status = 'approved')
    select jsonb_build_object(
      'month', (select jsonb_build_object('count', count(*), 'spend', coalesce(sum(case when sett > 0 then sett else adv end), 0), 'advance', coalesce(sum(adv), 0), 'settled', count(*) filter (where sett > 0))
                from x where date_trunc('month', start_date) = date_trunc('month', td)),
      'year', (select jsonb_build_object('count', count(*), 'spend', coalesce(sum(case when sett > 0 then sett else adv end), 0), 'advance', coalesce(sum(adv), 0), 'settled', count(*) filter (where sett > 0))
                from x where date_trunc('year', start_date) = date_trunc('year', td))));
end $$;
revoke all on function public.exec_trip_money(text) from public;
grant execute on function public.exec_trip_money(text) to anon, authenticated;

-- overtime entered by HR for office employees (approved by the GM by email)
alter table public.ot_entries add column if not exists source text not null default 'staff';
alter table public.ot_entries add column if not exists attachment_path text;

-- accountant list (business trips)
insert into public.settings (key, value) values ('approvers_acc', '[]'::jsonb) on conflict (key) do nothing;

create or replace function public.mail_leave(to_addr text, kind text, r public.leave_requests, e public.employees, p_link text default null, p_copy boolean default false) returns void
language plpgsql security definer set search_path = public as $$
declare
  app text := nullif((select value #>> '{}' from public.settings where key = 'app_url'), '');
  base text;
  trip boolean := r.kind = 'business_trip';
  kind_en text := coalesce((select name_en from public.leave_types where code = r.kind), initcap(replace(r.kind, '_', ' ')));
  kind_ar text := coalesce((select coalesce(name_ar, name_en) from public.leave_types where code = r.kind), r.kind);
  deducts boolean := coalesce((select deducts_balance from public.leave_types where code = r.kind), false);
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
  jp boolean := false;
  acc_name text;
  m_adv numeric := 0; m_set numeric := 0;
begin
  if to_addr is null or btrim(to_addr) = '' then return; end if;
  if coalesce((select (value #>> '{}')::boolean from public.settings where key = 'email_enabled'), true) = false then return; end if;
  base := case when app is null then null else regexp_replace(app, '/+$', '') end;
  -- the reviewers and the General Manager read English and Japanese
  jp := exists (select 1 from public.settings s, jsonb_array_elements(s.value) a
                where s.key in ('approvers_review', 'approvers_gm') and lower(btrim(a->>'email')) = lower(btrim(to_addr)));
  logo := case when base is null
    then '<span style="font-family:Arial Black,Arial,sans-serif;font-size:26px;font-weight:900;color:#C8102E;letter-spacing:-.5px">Marubeni</span>'
    else '<img src="' || base || '/marubeni-logo.png" alt="Marubeni" width="170" style="display:block;width:170px;height:auto;border:0">' end;

  -- who acts next, and the message
  if kind in ('result_approved', 'result_rejected') and not p_copy then
    link := null;
  elsif kind in ('result_approved', 'result_rejected') then
    link := case when base is null then null else base || '/index.html#/leave?req=' || r.id end;
    link_en := 'Open the request'; link_ar := 'فتح الطلب';
  else
    link := case when base is null then null else base || '/index.html#/leave?req=' || r.id end;
    link_en := case when kind in ('new', 'your_turn') then 'Review the request' else 'Open the request' end;
    link_ar := case when kind in ('new', 'your_turn') then 'مراجعة الطلب' else 'فتح الطلب' end;
  end if;

  if p_link is not null then
    link := p_link;
    link_en := 'Review and decide'; link_ar := 'مراجعة واتخاذ القرار';
  end if;
  if kind = 'accountant' then
    link_en := 'Open the trip form'; link_ar := 'فتح نموذج الانتداب';
  end if;
  if trip then
    acc_name := (select coalesce(nullif(btrim(a->>'name'), ''), 'the accountant') from public.settings s2, jsonb_array_elements(s2.value) a
                 where s2.key = 'approvers_acc' and coalesce(btrim(a->>'email'), '') <> '' limit 1);
    m_adv := public.trip_adv_total(r.form_data -> 'trip');
    m_set := public.trip_set_total(r.form_data -> 'trip', r.trip_scope, r.days);
  end if;

  if kind = 'accountant' then
    subj := '💵 Business trip approved, for accounting: ' || e.full_name_en;
    title_en := 'Approved business trip: advance / settlement'; title_ar := 'انتداب معتمد: السلفة / التسوية';
    sub_en := 'The General Manager approved the business trip of ' || e.full_name_en || '. Please process the advance or the settlement transfer. The full form is in the link below.';
    sub_ar := 'اعتمد المدير العام انتداب ' || name_ar || '. نرجو تنفيذ تحويل السلفة أو التسوية، والنموذج كامل في الرابط بالأسفل.';
    tone := '#0F8A5F'; tone_soft := '#E6F5EE'; badge_en := 'For accounting'; badge_ar := 'للمحاسبة'; icon := '💵';
  elsif kind = 'decide' then
    subj := '⏳ Your decision is needed: ' || kind_en || ', ' || e.full_name_en;
    title_en := 'Your decision is needed'; title_ar := 'الطلب بانتظار قرارك';
    sub_en := 'HR has approved this request. Please review it and approve or reject it with your comment.';
    sub_ar := 'اعتمدت الموارد البشرية هذا الطلب. نرجو مراجعته واعتماده أو رفضه مع ملاحظتك.';
    tone := '#B86E00'; tone_soft := '#FFF4E0'; badge_en := 'Action needed'; badge_ar := 'بانتظارك'; icon := '⏳';
  elsif kind = 'new' then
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
    if trip and acc_name is not null then
      sub_en := sub_en || ' Your trip is now with ' || acc_name || ' (accounting) for the advance / settlement. Please follow up with him.';
      sub_ar := sub_ar || ' انتدابك الحين عند المحاسب ' || case when acc_name = 'the accountant' then '' else acc_name end || ' لتحويل السلفة أو التسوية، نرجو المتابعة معه.';
    end if;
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

  if jp then
    kind_ar := coalesce((select coalesce(name_ja, name_en) from public.leave_types where code = r.kind), kind_en);
    if kind in ('decide', 'your_turn') then
      title_ar := 'ご判断をお願いします';
      sub_ar := '申請内容をご確認のうえ、承認または却下をお願いいたします。必要に応じてコメントをご記入ください。';
      badge_ar := '対応待ち';
    elsif r.status = 'approved' then
      title_ar := '申請は承認されました'; sub_ar := e.full_name_en || ' さんの申請はすべての承認が完了しました。'; badge_ar := '承認済み';
    elsif r.status = 'rejected' then
      title_ar := '申請は承認されませんでした'; sub_ar := e.full_name_en || ' さんの申請は承認されませんでした。'; badge_ar := '却下';
    else
      title_ar := '申請の進捗のお知らせ'; sub_ar := '申請が次の承認ステップに進みました。'; badge_ar := '進行中';
    end if;
    link_ar := case when p_link is not null then '内容を確認して判断する' else '申請を開く' end;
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
  if trip and (m_adv > 0 or m_set > 0) and (kind = 'accountant' or (p_copy and r.status = 'approved')) then
    extra := extra || '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0 0"><tr>'
      || '<td style="background:#E8F0FC;border-radius:14px;padding:16px 18px"><div style="font-size:12px;color:#1F5FBF;font-weight:700;letter-spacing:.3px">AMOUNTS (SAR) <span style="float:right;direction:rtl">المبالغ بالريال</span></div>'
      || case when m_adv > 0 then '<div style="font-size:15px;margin-top:8px">Advance / السلفة: <b>' || to_char(m_adv, 'FM999,999,990.00') || '</b></div>' else '' end
      || case when m_set > 0 then '<div style="font-size:15px;margin-top:4px">Settlement total / إجمالي التسوية: <b>' || to_char(m_set, 'FM999,999,990.00') || '</b></div>' else '' end
      || '</td></tr></table>';
  end if;
  if deducts and r.status = 'approved' and r.balance_after is not null then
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
    || '<tr><td style="padding:12px 16px;color:#6B7280;border-bottom:1px solid #ECEEF2">Type<br><span style="font-size:12px">النوع</span></td><td style="padding:12px 16px;border-bottom:1px solid #ECEEF2">' || case when r.kind = 'business_trip' then '✈️ ' else '🌴 ' end || kind_en || '<br><span style="direction:rtl">' || kind_ar || '</span></td></tr>'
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

  if jp then
    html := regexp_replace(html, '([0-9]+(\.[0-9]+)?) days / يوم', '\1 days / \1日間', 'g');
    html := replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(html, 'الموارد البشرية</div>', '人事</div>'), 'المراجعة</div>', 'レビュー</div>'), 'المدير المباشر</div>', '上司</div>'), 'المدير العام</div>', 'GM</div>'), 'الرصيد المتبقي', '有給休暇の残日数'), 'days / يوم', 'days / 日'), 'قبل الطلب', '申請前'), '>ملاحظة<', '>コメント<'), '>السبب<', '>却下理由<'), 'مسار الموافقة', '承認ルート'), '>الموظف<', '>申請者<'), '>النوع<', '>休暇の種類<'), '>التاريخ<', '>期間<'), '>الوجهة<', '>出張先<'), 'رسالة تلقائية من نظام الموارد البشرية، نرجو عدم الرد عليها.', '本メールは HR OS から自動送信されています。ご返信はご遠慮ください。'), 'تطوير: خديجة كنانة', '開発：ハディージャ・キナーナ'), 'direction:rtl;text-align:right', 'direction:ltr;text-align:left'), 'direction:rtl', 'direction:ltr');
    html := replace(html, 'Tahoma,Arial,sans-serif', '"Yu Gothic UI","Yu Gothic",Meiryo,"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif');
    html := replace(html, 'font-family:Segoe UI,Arial,Helvet', 'font-family:Segoe UI,"Yu Gothic UI","Yu Gothic",Meiryo,"Hiragino Sans","Noto Sans JP",Arial,Helvet');
    html := replace(html, '<html><head>', '<html lang="ja"><head><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700&display=swap" rel="stylesheet">');
  end if;
  if p_copy then subj := 'Copy / نسخة: ' || subj; end if;
  insert into public.email_outbox (to_email, subject, body_html) values (btrim(to_addr), subj, html);
end $$;

create or replace function public.email_leave() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  e public.employees;
  x record;
  a jsonb;
  tk text;
  base text := regexp_replace(coalesce((select value #>> '{}' from public.settings where key = 'app_url'), ''), '/+$', '');
  final boolean := new.status in ('approved', 'rejected');
begin
  if tg_op = 'UPDATE' and new.status is not distinct from old.status then return new; end if;
  select * into e from public.employees where id = new.employee_id;

  -- HR follows every step; the final result reaches HR as a copy of the employee's email
  if not (final and coalesce(btrim(e.email), '') <> '') then
    for x in select r.email from public.role_recipients(array['admin','hr']) r where r.email is not null loop
      perform public.mail_leave(x.email, case when tg_op = 'INSERT' then 'new' else 'update' end, new, e);
    end loop;
  end if;

  -- approvers without accounts get a personal decision link
  if new.status in ('pending_reviewer', 'pending_gm') then
    for a in select * from jsonb_array_elements(coalesce((select value from public.settings where key = case when new.status = 'pending_gm' then 'approvers_gm' else 'approvers_review' end), '[]'::jsonb)) loop
      continue when coalesce(btrim(a->>'email'), '') = '';
      insert into public.approval_tokens (request_id, stage, name, email) values (new.id, new.status, nullif(btrim(a->>'name'), ''), btrim(a->>'email')) returning token into tk;
      perform public.mail_leave(a->>'email', 'decide', new, e, case when base = '' then null else base || '/decide.html?t=' || tk end);
    end loop;
  elsif new.status = 'pending_manager' then
    for x in select p.email from public.profiles p where p.employee_id = e.manager_id and p.email is not null loop
      perform public.mail_leave(x.email, 'your_turn', new, e);
    end loop;
  end if;

  if final and coalesce(btrim(e.email), '') <> '' then
    perform public.mail_leave(e.email, case when new.status = 'approved' then 'result_approved' else 'result_rejected' end, new, e);
    for x in select r.email from public.role_recipients(array['admin','hr']) r where r.email is not null loop
      perform public.mail_leave(x.email, case when new.status = 'approved' then 'result_approved' else 'result_rejected' end, new, e, null, true);
    end loop;
  end if;

  -- approved business trips go to accounting with a link to the full form
  if tg_op = 'UPDATE' and new.status = 'approved' and old.status is distinct from 'approved' and new.kind = 'business_trip' then
    for a in select * from jsonb_array_elements(coalesce((select value from public.settings where key = 'approvers_acc'), '[]'::jsonb)) loop
      continue when coalesce(btrim(a->>'email'), '') = '' or coalesce(a->>'active', 'true') = 'false';
      insert into public.approval_tokens (request_id, stage, name, email, expires_at)
        values (new.id, 'accounting', nullif(btrim(a->>'name'), ''), btrim(a->>'email'), now() + interval '365 days') returning token into tk;
      perform public.mail_leave(a->>'email', 'accountant', new, e, case when base = '' then null else base || '/form.html?t=' || tk end);
    end loop;
  end if;

  -- the reviewers hear the General Manager's final decision
  if tg_op = 'UPDATE' and final and old.status = 'pending_gm' then
    for a in select * from jsonb_array_elements(coalesce((select value from public.settings where key = 'approvers_review'), '[]'::jsonb)) loop
      continue when coalesce(btrim(a->>'email'), '') = '';
      perform public.mail_leave(a->>'email', 'update', new, e);
    end loop;
  end if;
  return new;
end $$;
