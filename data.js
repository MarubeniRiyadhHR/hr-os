window.HR_TEMPLATES = {
  ar: {
    warning: {
      subject: 'إنذار كتابي',
      body: 'السيد / {name}\nالمسمى الوظيفي: {title}\nالرقم الوظيفي: {emp_no}\n\nالسلام عليكم ورحمة الله وبركاته،\n\nبالإشارة إلى سجلات الحضور والانصراف، تبين ارتكابكم المخالفة التالية: {violation}، بتاريخ {dates}.\n\nوحيث إن ذلك يعد مخالفة لأحكام لائحة تنظيم العمل المعتمدة لدى الشركة (البند رقم {code} من جدول المخالفات والجزاءات)، وبعد سماع أقوالكم، فقد تقرر توقيع الجزاء التالي: {penalty}، وهي المرة رقم ({occ}) لهذه المخالفة.\n\nونلفت عنايتكم إلى أن تكرار المخالفة خلال مئة وثمانين يوما من تاريخ المخالفة السابقة يترتب عليه تطبيق الجزاء الأشد وفقا للمادة (41) من اللائحة، ويحق لكم التظلم خلال ثلاثين يوما من تاريخ إبلاغكم بهذا القرار، بدون احتساب أيام العطل الرسمية، وفقا للمادة (68).\n\nوتقبلوا تحياتنا،\nإدارة الموارد البشرية'
    },
    investigation: {
      subject: 'إشعار بالتحقيق',
      body: 'السيد / {name}\nالرقم الوظيفي: {emp_no}\n\nالسلام عليكم ورحمة الله وبركاته،\n\nنحيطكم علما بأنه سيتم التحقيق معكم بشأن: {violation}، بتاريخ {dates}، وذلك لسماع أقوالكم وتحقيق دفاعكم قبل اتخاذ أي إجراء، استنادا إلى المادة (44) من لائحة تنظيم العمل والمادة (71) من نظام العمل.\n\nنأمل حضوركم في الموعد الذي يحدده قسم الموارد البشرية، مع إحضار ما يؤيد أقوالكم إن وجد.\n\nوتقبلوا تحياتنا،\nإدارة الموارد البشرية'
    },
    penalty: {
      subject: 'قرار جزاء',
      body: 'السيد / {name}\nالرقم الوظيفي: {emp_no}\n\nالسلام عليكم ورحمة الله وبركاته،\n\nبعد التحقيق معكم بشأن: {violation} بتاريخ {dates}، تقرر توقيع الجزاء التالي: {penalty}، بإجمالي خصم قدره ({amount}) ريال.\n\nويحق لكم التظلم خلال ثلاثين يوما من تاريخ الإبلاغ، بدون احتساب العطل الرسمية، وفقا للمادة (68) من لائحة تنظيم العمل.\n\nوتقبلوا تحياتنا،\nإدارة الموارد البشرية'
    },
    notice: {
      subject: 'إشعار بانتهاء العقد',
      body: 'السيد / {name}\nالرقم الوظيفي: {emp_no}\n\nالسلام عليكم ورحمة الله وبركاته،\n\nنشعركم بأن عقد العمل المبرم معكم ينتهي بتاريخ {contract_end}، ويعد هذا الخطاب إشعارا وفقا لأحكام نظام العمل.\n\nوتقبلوا تحياتنا،\nإدارة الموارد البشرية'
    },
    general: { subject: '', body: 'السيد / {name}\nالرقم الوظيفي: {emp_no}\n\nالسلام عليكم ورحمة الله وبركاته،\n\n\n\nوتقبلوا تحياتنا،\nإدارة الموارد البشرية' }
  },
  en: {
    warning: {
      subject: 'Written Warning',
      body: 'Mr. / Ms. {name}\nJob title: {title}\nEmployee no.: {emp_no}\n\nDear {name},\n\nOur attendance records show the following violation: {violation}, on {dates}.\n\nThis breaches the company Work Regulation (item {code} of the violations and penalties schedule). After hearing your statement, the following penalty has been decided: {penalty}. This is occurrence number {occ} of this violation.\n\nPlease note that repeating the violation within 180 days leads to the next, stricter penalty (Art. 41). You may appeal within 30 days of being notified of this decision, official holidays excluded (Art. 68).\n\nKind regards,\nHuman Resources'
    },
    investigation: {
      subject: 'Investigation Notice',
      body: 'Mr. / Ms. {name}\nEmployee no.: {emp_no}\n\nDear {name},\n\nAn investigation will be held regarding: {violation}, on {dates}. You will be heard and your defense recorded before any action is taken (Work Regulation Art. 44, Labor Law Art. 71).\n\nPlease attend at the time set by Human Resources and bring any supporting documents.\n\nKind regards,\nHuman Resources'
    },
    penalty: {
      subject: 'Penalty Decision',
      body: 'Mr. / Ms. {name}\nEmployee no.: {emp_no}\n\nDear {name},\n\nFollowing the investigation regarding {violation} on {dates}, the following penalty has been decided: {penalty}, with a total deduction of SAR {amount}.\n\nYou may appeal within 30 days of notification, official holidays excluded (Art. 68).\n\nKind regards,\nHuman Resources'
    },
    notice: {
      subject: 'Contract End Notice',
      body: 'Mr. / Ms. {name}\nEmployee no.: {emp_no}\n\nDear {name},\n\nThis letter notifies you that your employment contract ends on {contract_end}, in line with the Labor Law.\n\nKind regards,\nHuman Resources'
    },
    general: { subject: '', body: 'Mr. / Ms. {name}\nEmployee no.: {emp_no}\n\nDear {name},\n\n\n\nKind regards,\nHuman Resources' }
  },
  ja: {
    warning: {
      subject: '書面による警告',
      body: '{name} 様\n職位：{title}\n社員番号：{emp_no}\n\n勤怠記録により、以下の違反が確認されました：{violation}（{dates}）。\n\nこれは当社就業規則（違反・懲戒表 第{code}項）に違反するものです。ご本人の弁明を聴取したうえで、以下の処分を決定しました：{penalty}。本違反は{occ}回目です。\n\n180日以内に同じ違反を繰り返した場合、より重い処分が適用されます（第41条）。本決定の通知日から30日以内（公休日を除く）に異議を申し立てることができます（第68条）。\n\n人事部'
    },
    investigation: {
      subject: '調査通知',
      body: '{name} 様\n社員番号：{emp_no}\n\n以下の件について調査を行います：{violation}（{dates}）。処分の前にご本人の弁明を聴取します（就業規則第44条、労働法第71条）。\n\n人事部が指定する日時にご出席ください。\n\n人事部'
    },
    penalty: {
      subject: '懲戒処分決定通知',
      body: '{name} 様\n社員番号：{emp_no}\n\n{violation}（{dates}）に関する調査の結果、以下の処分を決定しました：{penalty}。控除額合計：{amount} SAR。\n\n通知日から30日以内（公休日を除く）に異議を申し立てることができます（第68条）。\n\n人事部'
    },
    notice: { subject: '契約終了通知', body: '{name} 様\n社員番号：{emp_no}\n\n貴殿の雇用契約は {contract_end} に終了いたします。労働法に基づき通知いたします。\n\n人事部' },
    general: { subject: '', body: '{name} 様\n社員番号：{emp_no}\n\n\n\n人事部' }
  }
};

window.HR_REGS = {
  en: [
    { title: 'Work Regulation (May 2026)', items: [
      { no: 'Art. 36', t: 'Proof of attendance', d: 'Attendance and leaving are proven by the fingerprint device.' },
      { no: 'Art. 41', t: 'Repetition', d: 'A violation counts as repeated if it happens again within 180 days of the previous one.' },
      { no: 'Art. 42', t: 'One act, one penalty', d: 'A single act cannot be penalized more than once.' },
      { no: 'Art. 43', t: 'Fine limit', d: 'Fines cannot exceed five days of wage in one month.' },
      { no: 'Art. 44', t: 'Investigation', d: 'The employee is heard and their defense recorded before a penalty.' },
      { no: 'Art. 46, 47', t: '30 day limits', d: 'Investigation within 30 days of discovery, penalty within 30 days of the investigation ending.' },
      { no: 'Art. 68', t: 'Appeal', d: 'The employee may appeal within 30 days, official holidays excluded.' }
    ] },
    { title: 'Saudi Labor Law', items: [
      { no: 'Art. 55', t: 'Contract term', d: 'Rules for fixed and indefinite term contracts and their renewal.' },
      { no: 'Art. 69', t: '30 day limit', d: 'Time limit for disciplinary action after the violation is known.' },
      { no: 'Art. 71', t: 'Hearing before penalty', d: 'No penalty before informing the employee in writing and hearing their defense.' },
      { no: 'Art. 75', t: 'Notice period', d: 'Termination notice of 60 days for monthly paid employees.' },
      { no: 'Art. 77', t: 'Compensation', d: 'Compensation when a contract is ended without a legitimate reason.' },
      { no: 'Art. 80', t: 'Dismissal without award', d: 'Allowed in listed cases, with a prior written warning where required.' },
      { no: 'Art. 109', t: 'Annual leave', d: '21 days a year, 30 days after five years of continuous service.' }
    ] }
  ],
  ar: [
    { title: 'لائحة تنظيم العمل (مايو 2026)', items: [
      { no: 'م 36', t: 'إثبات الحضور', d: 'يثبت الحضور والانصراف بجهاز البصمة.' },
      { no: 'م 41', t: 'التكرار', d: 'تعد المخالفة مكررة إذا تكررت خلال 180 يوما من المخالفة السابقة.' },
      { no: 'م 42', t: 'الفعل الواحد', d: 'لا يعاقب على الفعل الواحد بأكثر من عقوبة واحدة.' },
      { no: 'م 43', t: 'حد الغرامات', d: 'لا تتجاوز الغرامات أجر خمسة أيام في الشهر.' },
      { no: 'م 44', t: 'التحقيق', d: 'سماع أقوال الموظف وتحقيق دفاعه قبل توقيع الجزاء.' },
      { no: 'م 46 و47', t: 'مهلة 30 يوما', d: 'التحقيق خلال 30 يوما من اكتشاف المخالفة، والعقوبة خلال 30 يوما من انتهاء التحقيق.' },
      { no: 'م 68', t: 'التظلم', d: 'يحق للموظف التظلم خلال 30 يوما بدون احتساب العطل الرسمية.' }
    ] },
    { title: 'نظام العمل', items: [
      { no: 'م 55', t: 'مدة العقد', d: 'أحكام العقد محدد المدة وغير محدد المدة وتجديده.' },
      { no: 'م 69', t: 'مهلة 30 يوما', d: 'المهلة النظامية لاتخاذ الإجراء التأديبي بعد العلم بالمخالفة.' },
      { no: 'م 71', t: 'سماع الموظف', d: 'لا يوقع جزاء قبل إبلاغ الموظف كتابة وسماع دفاعه.' },
      { no: 'م 75', t: 'مدة الإشعار', d: 'الإشعار 60 يوما لمن يتقاضى أجره شهريا.' },
      { no: 'م 77', t: 'التعويض', d: 'التعويض عند إنهاء العقد لسبب غير مشروع.' },
      { no: 'م 80', t: 'الفصل بدون مكافأة', d: 'في الحالات المحددة، بشرط الإنذار الكتابي المسبق حيث يلزم.' },
      { no: 'م 109', t: 'الإجازة السنوية', d: '21 يوما في السنة، و30 يوما بعد خمس سنوات خدمة متصلة.' }
    ] }
  ],
  ja: [
    { title: '就業規則（2026年5月）', items: [
      { no: '第36条', t: '出勤の証明', d: '出退勤は指紋認証機で記録します。' },
      { no: '第41条', t: '繰り返し', d: '前回の違反から180日以内に再発した場合、繰り返しとみなします。' },
      { no: '第42条', t: '一行為一処分', d: '一つの行為に対して二重の処分はしません。' },
      { no: '第43条', t: '罰金の上限', d: '罰金は1か月あたり5日分の賃金を超えません。' },
      { no: '第44条', t: '調査', d: '処分の前に本人の弁明を聴取します。' },
      { no: '第46・47条', t: '30日の期限', d: '発覚から30日以内に調査、調査終了から30日以内に処分。' },
      { no: '第68条', t: '異議申立て', d: '公休日を除き30日以内に異議を申し立てられます。' }
    ] },
    { title: 'サウジアラビア労働法', items: [
      { no: '第55条', t: '契約期間', d: '有期・無期契約とその更新に関する規定。' },
      { no: '第69条', t: '30日の期限', d: '違反を知ってから懲戒処分を行うまでの期限。' },
      { no: '第71条', t: '処分前の聴取', d: '書面で通知し弁明を聴取するまで処分できません。' },
      { no: '第75条', t: '予告期間', d: '月給者の解雇予告は60日。' },
      { no: '第77条', t: '補償', d: '正当な理由のない契約終了時の補償。' },
      { no: '第80条', t: '退職金なしの解雇', d: '所定の場合に限り、必要に応じ事前の書面警告が条件。' },
      { no: '第109条', t: '年次休暇', d: '年21日、勤続5年以降は30日。' }
    ] }
  ]
};
