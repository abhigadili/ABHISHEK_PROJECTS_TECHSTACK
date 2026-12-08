#!/usr/bin/env python3
"""Sample business data for Complete_HR_Portal: acts as the seeded users (password Pass@123) so ownership,
approval chains and RBAC are real. Idempotent per collection (skips a collection that already has rows). DEMO values only."""
import json, os, sys, time, datetime, random, urllib.request, urllib.error
BASE = os.environ.get('HR_API', 'http://localhost:29080') + '/api/v1'
PW = os.environ.get('HR_SEED_PASSWORD', 'Pass@123')
random.seed(11)
TODAY = datetime.date.today()
def d(n): return (TODAY + datetime.timedelta(days=n)).isoformat()

def call(method, path, body=None, tok=None, quiet=False):
    for attempt in range(8):
        req = urllib.request.Request(BASE + path, method=method, data=json.dumps(body).encode() if body is not None else None, headers={'Content-Type': 'application/json', **({'Authorization': 'Bearer ' + tok} if tok else {})})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                raw = r.read(); return json.loads(raw) if raw else {}
        except urllib.error.HTTPError as e:
            raw = e.read().decode()
            if e.code == 429: time.sleep(1.2); continue
            if not quiet: print('  !! %s %s -> %s %s' % (method, path, e.code, raw[:160].replace('\n', ' ')))
            return {'_error': e.code, '_body': raw}
    return {'_error': 429}

TOK = {}
def login(u):
    if u not in TOK:
        r = call('POST', '/auth/login', {'username': u, 'password': PW}, quiet=True); TOK[u] = r.get('accessToken'); assert TOK[u], 'login failed for ' + u
    return TOK[u]
def api(u, m, p, b=None, quiet=False): return call(m, p, b, login(u), quiet)

def has(u, mod, coll):
    r = api(u, 'GET', f'/{mod}/{coll}?size=1', quiet=True)
    return (r.get('totalElements') or 0) > 0
def rec(u, mod, coll, title, status=None, **kw):
    body = {'title': title, 'data': kw.pop('data', {}), **kw}
    r = api(u, 'POST', f'/{mod}/{coll}', body)
    if status and r.get('id') and r.get('status') != status: api(u, 'POST', f'/{mod}/{coll}/{r["id"]}/transition', {'to': status}, quiet=True)
    return r
def move(u, mod, coll, rid, to, comment=None): return api(u, 'POST', f'/{mod}/{coll}/{rid}/transition', {'to': to, 'comment': comment}, quiet=True)
def section(name): print(name + ' ...')

emps = {}
for e in api('abhigadili', 'GET', '/employees/directory?size=200')['content']: emps[e['workEmail'].split('@')[0]] = e
E = lambda k: emps[k]['id']
EMP, KAV, ARJ = 'employee', 'emp.kavya', 'emp.arjun'

# -------------------------------------------------------------- document categories
section('document categories')
cats = {c['code'] for c in api('hradmin', 'GET', '/documents/categories')}
for code, name, selfup, ver in [('PHOTO', 'Profile photo', True, False), ('OFFER_LETTER', 'Offer letter', False, False), ('APPOINTMENT_LETTER', 'Appointment letter', False, False), ('ADDRESS_PROOF', 'Address proof', True, True), ('RELIEVING_LETTER', 'Relieving letter', False, False), ('INSURANCE_CARD', 'Insurance card', False, False)]:
    if code not in cats: api('hradmin', 'POST', '/documents/categories', {'code': code, 'name': name, 'selfUploadAllowed': selfup, 'requiresVerification': ver, 'sensitive': False, 'readRoles': 'HR_ADMIN,SUPER_ADMIN', 'active': True})

# -------------------------------------------------------------- engagement
if not has('hradmin', 'engagement', 'announcements'):
    section('engagement')
    for t, cat, body in [('Welcome to the new HR Portal', 'GENERAL', '<p>Leave, attendance, payroll, learning and support now live in one place. Explore the menu on the left.</p>'), ('Year-end holiday calendar published', 'POLICY', '<p>The company holiday calendar for next year is available under <b>Time &amp; Leave → Holidays</b>.</p>'), ('Q4 town hall — Friday 4 PM', 'EVENT', '<p>Join the leadership town hall in the Hyderabad auditorium or online.</p>'), ('Security awareness training is mandatory', 'URGENT', '<p>Complete the compliance course in <b>People Services → Learning</b> by month end.</p>')]:
        rec('hradmin', 'engagement', 'announcements', t, 'PUBLISHED', category=cat, data={'body': body})
    for t, cat in [('Acme wins Globex banking platform extension', 'COMPANY'), ('New Bengaluru campus opens in January', 'COMPANY'), ('Engineering guild: lessons from Kafka outbox pattern', 'PRODUCT')]:
        rec('hrexecutive', 'engagement', 'news', t, 'PUBLISHED', category=cat, data={'summary': t, 'body': f'<p>{t}.</p>'})
    for t, cat, days, venue in [('Q4 Town Hall', 'COMPANY', 3, 'Auditorium / Teams'), ('Engineering Offsite', 'TEAM', 12, 'Hyderabad HQ'), ('Diwali Celebration', 'CELEBRATION', 20, 'Cafeteria'), ('Tech Talk: Event-driven systems', 'TRAINING', 7, 'Room 4A')]:
        r = rec('hradmin', 'engagement', 'events', t, category=cat, data={'startsAt': f'{d(days)}T16:00', 'venue': venue, 'details': t})
    rec('hradmin', 'engagement', 'polls', 'Preferred day for the team lunch?', 'ACTIVE', data={'options': ['Wednesday', 'Thursday', 'Friday']})
    sv = rec('hradmin', 'engagement', 'surveys', 'Quarterly engagement pulse', 'ACTIVE', category='ENGAGEMENT', dueDate=d(14), data={'questions': 'How satisfied are you with your role?\nDo you feel recognised?\nWould you recommend us as an employer?', 'anonymous': True})
    for u in [EMP, KAV, ARJ, 'hradmin', 'deptmanager']: rec(u, 'engagement', 'survey-responses', 'Quarterly engagement pulse', data={'surveyId': sv.get('id'), 'score': random.choice([3, 4, 4, 5, 5]), 'answers': 'Good overall'})
    for u, to, msg in [(KAV, 'Arjun Patel', 'Thanks for the great code review support this sprint!'), (EMP, 'Anita Desai', 'Appreciate the clear direction on the Globex release.')]: rec(u, 'engagement', 'appreciations', f'Thank you, {to}', data={'message': msg, 'toName': to})
    rec('deptmanager', 'engagement', 'recognitions', 'Star performer — Globex release', category='STAR_PERFORMER', data={'recipientId': E('arjun.patel'), 'recipientName': 'Arjun Patel', 'points': 100, 'message': 'Delivered the payments module two weeks early.'})
    rec(ARJ, 'engagement', 'recognitions', 'Great teamwork — Kavya', category='TEAM_PLAYER', data={'recipientId': E('kavya.menon'), 'recipientName': 'Kavya Menon', 'points': 50, 'message': 'Always ready to help the team.'})
    for t, c, i in [('Flexible Friday', 'CULTURE', 'MEDIUM'), ('Standing desks for all', 'WORKPLACE', 'HIGH')]: rec(KAV, 'engagement', 'suggestions', t, category=c, data={'details': t + ' would improve wellbeing.', 'impact': i})
    rec(EMP, 'engagement', 'feedback', 'Cafeteria options', category='WORKPLACE', data={'message': 'More healthy options please.', 'sentiment': 'NEUTRAL'})
    for t, c in [('Welcome corner — introduce yourself!', 'SOCIAL'), ('Best learning resources for Kubernetes?', 'TECH')]: rec(ARJ, 'engagement', 'forum-topics', t, category=c, data={'body': f'<p>{t}</p>'})
    for t, p in [('Star performer', 100), ('Innovator', 75), ('Customer hero', 75)]: rec('hradmin', 'engagement', 'badges', t, data={'icon': 'military_tech', 'points': p, 'criteria': t})

# -------------------------------------------------------------- learning
if not has('hradmin', 'learning', 'courses'):
    section('learning')
    courses = {}
    for t, cat, mode, hrs, mand, skills in [('Information Security & Data Privacy', 'COMPLIANCE', 'VIDEO', 2, True, ['Security']), ('Prevention of Sexual Harassment (POSH)', 'COMPLIANCE', 'SELF_PACED', 1, True, []), ('Spring Boot Microservices', 'TECHNICAL', 'VIDEO', 16, False, ['Java', 'Spring']), ('Advanced React & TypeScript', 'TECHNICAL', 'VIDEO', 12, False, ['React', 'TypeScript']), ('Effective Communication', 'SOFT_SKILLS', 'WORKSHOP', 6, False, []), ('Leading Agile Teams', 'LEADERSHIP', 'EXTERNAL_PROGRAM', 20, False, ['Agile']), ('AWS Cloud Practitioner', 'TECHNICAL', 'EXTERNAL_PROGRAM', 24, False, ['AWS']), ('Kafka Fundamentals', 'TECHNICAL', 'INTERNAL_SESSION', 8, False, ['Kafka'])]:
        r = rec('hradmin', 'learning', 'courses', t, 'ACTIVE', category=cat, data={'mode': mode, 'durationHours': hrs, 'mandatory': mand, 'skills': skills, 'provider': 'Acme Academy', 'description': t, 'videoUrl': 'https://learn.acme.example/' + t.split()[0].lower()}); courses[t] = r.get('id')
    rec('hradmin', 'learning', 'learning-paths', 'New joiner foundation', 'ACTIVE', data={'audience': 'All new joiners', 'courseTitles': ['Information Security & Data Privacy', 'Prevention of Sexual Harassment (POSH)', 'Effective Communication'], 'durationHours': 9})
    rec('hradmin', 'learning', 'learning-paths', 'Backend engineer track', 'ACTIVE', data={'audience': 'Engineers', 'courseTitles': ['Spring Boot Microservices', 'Kafka Fundamentals', 'AWS Cloud Practitioner'], 'durationHours': 48})
    for t, days in [('Kafka Fundamentals — live session', 9), ('Effective Communication workshop', 16)]: rec('hradmin', 'learning', 'sessions', t, category='INTERNAL', data={'startsAt': f'{d(days)}T15:00', 'durationHours': 3, 'trainer': 'Manoj Pillai', 'venue': 'Training room 2', 'seats': 20})
    a = rec('hradmin', 'learning', 'assessments', 'Security awareness quiz', 'ACTIVE', data={'passScore': 70, 'durationMinutes': 15, 'questions': '*Never share passwords\nReuse one password everywhere'})
    for u, c, st in [(EMP, 'Spring Boot Microservices', 'COMPLETED'), (KAV, 'Advanced React & TypeScript', 'IN_PROGRESS'), (ARJ, 'Kafka Fundamentals', 'APPROVED'), (EMP, 'Information Security & Data Privacy', 'REQUESTED'), (KAV, 'Information Security & Data Privacy', 'COMPLETED')]:
        r = rec(u, 'learning', 'enrollments', c, data={'courseId': courses.get(c), 'progress': {'COMPLETED': 100, 'IN_PROGRESS': 45}.get(st, 0), 'justification': 'Career growth'})
        if st in ('APPROVED', 'IN_PROGRESS', 'COMPLETED'): move('deptmanager', 'learning', 'enrollments', r['id'], 'APPROVED')
        if st in ('IN_PROGRESS', 'COMPLETED'): move(u, 'learning', 'enrollments', r['id'], 'IN_PROGRESS')
        if st == 'COMPLETED': move(u, 'learning', 'enrollments', r['id'], 'COMPLETED')
    rec(EMP, 'learning', 'assessment-attempts', 'Security awareness quiz', data={'assessmentId': a.get('id'), 'score': 85, 'passed': True})
    for u, t, iss, due in [(EMP, 'AWS Certified Cloud Practitioner', 'Amazon Web Services', d(400)), (ARJ, 'Oracle Certified Java Professional', 'Oracle', d(60)), (KAV, 'Certified Scrum Master', 'Scrum Alliance', d(30))]: rec(u, 'learning', 'certifications', t, dueDate=due, data={'issuer': iss, 'credentialId': 'CR-' + str(random.randint(10000, 99999)), 'issuedOn': d(-300)})
    for u, sk in [(EMP, [('Java', 'LANGUAGE', 4), ('Spring Boot', 'FRAMEWORK', 4), ('MySQL', 'DATABASE', 3), ('Communication', 'SOFT_SKILL', 3)]), (KAV, [('React', 'FRAMEWORK', 4), ('TypeScript', 'LANGUAGE', 4), ('Testing', 'TESTING', 3)]), (ARJ, [('Java', 'LANGUAGE', 5), ('Kafka', 'TOOLS', 4), ('AWS', 'CLOUD', 3), ('Spring Boot', 'FRAMEWORK', 5)])]:
        for n, c, l in sk: rec(u, 'learning', 'skills', n, category=c, data={'level': l, 'years': random.randint(1, 8)})
    for n, sk in [('Software Engineer', ['Java:4', 'Spring Boot:4', 'Kafka:3']), ('Senior Software Engineer', ['Java:5', 'AWS:4', 'Kafka:4'])]: rec('hradmin', 'learning', 'skill-requirements', n, data={'skills': sk, 'minLevel': 3})

# -------------------------------------------------------------- recruitment & onboarding
if not has('recruiter', 'recruitment', 'requisitions'):
    section('recruitment')
    rq = {}
    for t, dept, pr, n in [('Senior Java Developer', 'Engineering', 'HIGH', 2), ('QA Automation Engineer', 'Quality Assurance', 'MEDIUM', 1), ('Payroll Specialist', 'Finance & Payroll', 'LOW', 1)]:
        r = api('deptmanager', 'POST', '/recruitment/requisitions', {'title': t, 'category': dept, 'priority': pr, 'amount': 150000, 'dueDate': d(45), 'data': {'openings': n, 'employmentType': 'FULL_TIME', 'location': 'Hyderabad HQ', 'skills': ['Java', 'Spring Boot', 'Kafka'] if 'Java' in t else ['Selenium', 'Testing'], 'justification': 'Growth of the Globex programme'}}); rq[t] = r
        if r.get('id'): move('deptmanager', 'recruitment', 'requisitions', r['id'], 'PENDING_APPROVAL'); move('hradmin', 'recruitment', 'requisitions', r['id'], 'APPROVED'); move('recruiter', 'recruitment', 'requisitions', r['id'], 'OPEN')
        rec('recruiter', 'recruitment', 'openings', t, 'OPEN', category=dept, dueDate=d(40), data={'location': 'Hyderabad HQ', 'employmentType': 'FULL_TIME', 'experienceMin': 3, 'experienceMax': 8, 'skills': ['Java', 'Spring Boot'], 'requisitionRef': r.get('refCode'), 'description': f'<p>We are hiring a {t}.</p>'})
    flow = ['SCREENING', 'TECHNICAL', 'HR_ROUND', 'SELECTED', 'OFFERED']
    cands = [('Aarav Sharma', 'Senior Java Developer', 5, 'HR_ROUND'), ('Ishita Rao', 'Senior Java Developer', 6, 'TECHNICAL'), ('Rohit Menon', 'Senior Java Developer', 4, 'SCREENING'), ('Neha Kulkarni', 'QA Automation Engineer', 3, 'APPLIED'), ('Vivek Anand', 'Senior Java Developer', 7, 'OFFERED'), ('Sanya Gupta', 'QA Automation Engineer', 4, 'SELECTED'), ('Tarun Bose', 'Payroll Specialist', 5, 'APPLIED'), ('Pallavi Joshi', 'Senior Java Developer', 8, 'REJECTED'), ('Manish Verma', 'QA Automation Engineer', 2, 'HIRED'), ('Divya Prakash', 'Senior Java Developer', 5, 'TECHNICAL')]
    for name, pos, yrs, st in cands:
        r = api('recruiter', 'POST', '/recruitment/candidates', {'title': name, 'category': pos, 'data': {'email': name.lower().replace(' ', '.') + '@mail.example', 'phone': '+91 9' + str(random.randint(100000000, 999999999)), 'experienceYears': yrs, 'expectedCtc': random.choice([1500000, 1800000, 2200000]), 'noticeDays': 30, 'source': random.choice(['LinkedIn', 'Referral', 'Job portal']), 'skills': ['Java', 'Spring Boot'], 'currentCompany': 'Initrode'}})
        cur = 'APPLIED'
        target = ['APPLIED', 'SCREENING', 'TECHNICAL', 'HR_ROUND', 'SELECTED', 'OFFERED', 'OFFER_ACCEPTED', 'HIRED']
        if st == 'REJECTED': move('recruiter', 'recruitment', 'candidates', r['id'], 'SCREENING'); move('recruiter', 'recruitment', 'candidates', r['id'], 'REJECTED', 'Skills mismatch'); continue
        for nxt in target[1:target.index(st) + 1 if st in target else 1]: move('recruiter', 'recruitment', 'candidates', r['id'], nxt)
        if st in ('HR_ROUND', 'TECHNICAL', 'SELECTED', 'OFFERED', 'HIRED'):
            iv = api('recruiter', 'POST', '/recruitment/interviews', {'title': f'{name} — technical round', 'assigneeEmployeeId': E('manoj.pillai'), 'data': {'round': 'TECHNICAL', 'scheduledAt': f'{d(2)}T11:00', 'candidateId': r['id'], 'mode': 'Teams'}})
            if st != 'TECHNICAL' and iv.get('id'): move('manoj.pillai' if False else 'recruiter', 'recruitment', 'interviews', iv['id'], 'COMPLETED')
        if st == 'OFFERED' or st == 'HIRED':
            of = api('recruiter', 'POST', '/recruitment/offers', {'title': f'Offer — {name}', 'amount': 1900000, 'dueDate': d(10), 'data': {'candidateId': r['id'], 'candidateName': name, 'position': pos, 'joiningDate': d(30), 'terms': 'Subject to background verification.'}})
            if of.get('id'): move('recruiter', 'recruitment', 'offers', of['id'], 'ISSUED')
    rec('recruiter', 'recruitment', 'communications', 'Interview invitation sent', 'SENT', data={'channel': 'EMAIL', 'body': '<p>Your technical interview is scheduled.</p>'})
if not has('recruiter', 'onboarding', 'cases'):
    section('onboarding')
    c = api('recruiter', 'POST', '/onboarding/cases', {'title': 'Manish Verma', 'category': 'Quality Assurance', 'dueDate': d(14), 'data': {'joiningDate': d(14), 'designation': 'QA Engineer', 'identityVerification': 'VERIFIED', 'educationVerification': 'PENDING', 'employmentVerification': 'PENDING', 'offerAcceptance': 'ACCEPTED', 'agreement': 'PENDING'}})
    if c.get('id'):
        move('recruiter', 'onboarding', 'cases', c['id'], 'IN_PROGRESS')
        for cat, t in [('DOCUMENT', 'Collect ID & address proof'), ('VERIFICATION', 'Previous employment verification'), ('ASSET', 'Allocate laptop'), ('ACCESS', 'Provision VPN & repo access'), ('EMAIL', 'Create corporate e-mail'), ('INDUCTION', 'Induction session')]:
            r = api('recruiter', 'POST', '/onboarding/tasks', {'title': f'{t} — Manish Verma', 'category': cat, 'dueDate': d(10), 'assigneeEmployeeId': E('karthik.nair') if cat in ('ASSET', 'ACCESS', 'EMAIL') else E('ravi.kumar'), 'data': {'caseId': c['id']}})
            if cat == 'DOCUMENT' and r.get('id'): move('recruiter', 'onboarding', 'tasks', r['id'], 'DONE')
    for k in ['divya.nair', 'lakshmi.narayan']: api('hradmin', 'POST', '/onboarding/probation', {'title': emps[k]['fullName'], 'ownerEmployeeId': E(k), 'ownerName': emps[k]['fullName'], 'dueDate': d(60), 'data': {'startDate': d(-120), 'months': 6}})

# -------------------------------------------------------------- expenses, benefits, payroll extras
if not has('financeadmin', 'expenses', 'claims') or (api('financeadmin', 'GET', '/expenses/claims?size=1')['totalElements'] < 3):
    section('expenses')
    for t, cat, amt, st in [('Client visit cab', 'TRANSPORTATION', 1850, 'REIMBURSED'), ('Team lunch with Globex', 'FOOD', 6400, 'FINANCE_APPROVED'), ('Hyderabad → Pune flight', 'TRAVEL', 8800, 'MANAGER_APPROVED'), ('Mobile bill — Nov', 'INTERNET_MOBILE', 999, 'SUBMITTED'), ('Hotel — customer workshop', 'ACCOMMODATION', 12400, 'SUBMITTED'), ('Fuel — site visit', 'FUEL', 2100, 'DRAFT'), ('Medical reimbursement', 'MEDICAL', 3200, 'REJECTED')]:
        u = random.choice([EMP, KAV, ARJ])
        r = api(u, 'POST', '/expenses/claims', {'title': t, 'category': cat, 'amount': amt, 'data': {'expenseDate': d(-random.randint(2, 25)), 'notes': t}})
        if not r.get('id'): continue
        seq = {'DRAFT': [], 'SUBMITTED': ['SUBMITTED'], 'MANAGER_APPROVED': ['SUBMITTED', 'MANAGER_APPROVED'], 'FINANCE_APPROVED': ['SUBMITTED', 'MANAGER_APPROVED', 'FINANCE_APPROVED'], 'REIMBURSED': ['SUBMITTED', 'MANAGER_APPROVED', 'FINANCE_APPROVED', 'REIMBURSED'], 'REJECTED': ['SUBMITTED', 'REJECTED']}[st]
        for s in seq: move(u if s == 'SUBMITTED' else 'deptmanager' if s in ('MANAGER_APPROVED', 'REJECTED') else 'financeadmin', 'expenses', 'claims', r['id'], s, 'Not eligible under policy' if s == 'REJECTED' else None)
    if not has('financeadmin', 'expenses', 'policies'):
        for t, c, lim in [('Travel policy', 'TRAVEL', 25000), ('Meals policy', 'FOOD', 1500), ('Mobile & internet', 'INTERNET_MOBILE', 1000)]: rec('financeadmin', 'expenses', 'policies', t, 'ACTIVE', category=c, amount=lim, data={'monthlyLimit': lim * 2, 'receiptRequired': True, 'rules': t})
if not has('hradmin', 'benefits', 'plans'):
    section('benefits')
    plans = {}
    for t, c, v, prov in [('Group health insurance (₹5L)', 'HEALTH', 1800, 'Star Health'), ('Wellness allowance', 'WELLNESS', 1500, 'Cult.fit'), ('Meal card', 'MEAL', 2200, 'Sodexo'), ('Commute benefit', 'TRANSPORT', 1600, 'Company shuttle'), ('Flexible benefits basket', 'FLEXIBLE', 3000, 'Multiple')]:
        r = rec('hradmin', 'benefits', 'plans', t, 'ACTIVE', category=c, amount=v, data={'provider': prov, 'eligibility': 'ALL', 'coverage': t}); plans[t] = r.get('id')
    for k in ['rahul.verma', 'kavya.menon', 'arjun.patel']:
        api('hradmin', 'POST', '/benefits/insurance-policies', {'title': f'Group health — {emps[k]["fullName"]}', 'ownerEmployeeId': E(k), 'ownerName': emps[k]['fullName'], 'amount': 500000, 'dueDate': d(random.choice([40, 120, 300])), 'data': {'policyNumber': 'GH-' + str(random.randint(100000, 999999)), 'insurer': 'Star Health', 'startDate': d(-200), 'dependents': ['Spouse'], 'cardNumber': 'CARD' + str(random.randint(1000, 9999))}})
    r = rec(EMP, 'benefits', 'enrollments', 'Wellness allowance', data={'planId': plans.get('Wellness allowance'), 'effectiveFrom': d(5)}); move('hradmin', 'benefits', 'enrollments', r['id'], 'ENROLLED')
if not has('payrolladmin', 'payroll-ext', 'bonuses'):
    section('payroll extras')
    for k, t, c, a in [('arjun.patel', 'Performance bonus FY25-26', 'PERFORMANCE_BONUS', 60000), ('kavya.menon', 'Spot award', 'SPOT_AWARD', 10000), ('rahul.verma', 'Annual bonus', 'ANNUAL_BONUS', 80000)]:
        r = api('payrolladmin', 'POST', '/payroll-ext/bonuses', {'title': t, 'category': c, 'amount': a, 'ownerEmployeeId': E(k), 'ownerName': emps[k]['fullName'], 'data': {'period': 'FY2025-26'}})
        if r.get('id'): move('payrolladmin', 'payroll-ext', 'bonuses', r['id'], 'APPROVED')
    api('payrolladmin', 'POST', '/payroll-ext/arrears', {'title': 'Salary revision arrears (Aug–Oct)', 'amount': 21000, 'ownerEmployeeId': E('rahul.verma'), 'ownerName': 'Rahul Verma', 'data': {'forPeriod': '2026-08 to 2026-10'}})
    rec(KAV, 'payroll-ext', 'advances', 'Medical emergency advance', amount=40000, data={'repaymentMonths': 6, 'reason': 'Family medical expense'})
    api('payrolladmin', 'POST', '/payroll-ext/letters', {'title': 'Salary revision letter FY26', 'category': 'SALARY_REVISION', 'amount': 1100000, 'ownerEmployeeId': E('rahul.verma'), 'ownerName': 'Rahul Verma', 'data': {'effectiveDate': d(-60), 'body': '<p>Your CTC has been revised.</p>'}})

# -------------------------------------------------------------- helpdesk, assets
if not has('hradmin', 'helpdesk', 'faqs'):
    section('helpdesk & assets')
    for q, cat in [('How do I apply for leave?', 'LEAVE'), ('Where can I download my payslip?', 'PAYROLL'), ('How do I regularize a missed punch?', 'ATTENDANCE'), ('How to reset my password?', 'IT'), ('How do I add a dependent to insurance?', 'BENEFITS'), ('What is the notice period?', 'HR')]: rec('hradmin', 'helpdesk', 'faqs', q, 'PUBLISHED', category=cat, data={'answer': f'<p>See the Knowledge Base — {q}</p>'})
    for t, cat in [('Leave policy explained', 'LEAVE'), ('Payslip & tax guide', 'PAYROLL'), ('VPN setup guide', 'IT'), ('Onboarding checklist for new joiners', 'ONBOARDING'), ('Claiming reimbursements', 'BENEFITS')]: rec('hradmin', 'helpdesk', 'kb-articles', t, 'PUBLISHED', category=cat, data={'tags': [cat.lower()], 'body': f'<h3>{t}</h3><p>Step-by-step instructions.</p>'})
    for t, cat, pr, st, u in [('Payslip not visible for November', 'PAYROLL', 'HIGH', 'ASSIGNED', EMP), ('VPN keeps disconnecting', 'IT_SUPPORT', 'URGENT', 'IN_PROGRESS', KAV), ('Update emergency contact', 'PROFILE_CORRECTION', 'LOW', 'RESOLVED', ARJ), ('Need second monitor', 'ASSET', 'MEDIUM', 'OPEN', EMP), ('Leave balance mismatch', 'LEAVE', 'MEDIUM', 'ESCALATED', KAV)]:
        r = api(u, 'POST', '/helpdesk/tickets', {'title': t, 'category': cat, 'priority': pr, 'data': {'description': f'<p>{t}</p>'}})
        if not r.get('id'): continue
        staff = 'itadmin' if cat in ('IT_SUPPORT', 'ASSET') else 'hradmin'
        if st != 'OPEN': api(staff, 'PUT', f'/helpdesk/tickets/{r["id"]}', {'title': t, 'assigneeEmployeeId': E('karthik.nair' if staff == 'itadmin' else 'ravi.kumar')}, quiet=True); move(staff, 'helpdesk', 'tickets', r['id'], 'ASSIGNED')
        if st in ('IN_PROGRESS', 'RESOLVED', 'ESCALATED'): move(staff, 'helpdesk', 'tickets', r['id'], 'IN_PROGRESS')
        if st == 'ESCALATED': move(staff, 'helpdesk', 'tickets', r['id'], 'ESCALATED', 'Needs HR head')
        if st == 'RESOLVED': move(staff, 'helpdesk', 'tickets', r['id'], 'RESOLVED', 'Updated as requested')
    ast = []
    for t, c, cost in [('Dell Latitude 7440 #DL-1001', 'LAPTOP', 120000), ('Dell Latitude 7440 #DL-1002', 'LAPTOP', 120000), ('MacBook Pro 14 #MB-2001', 'LAPTOP', 220000), ('LG 27" monitor #MN-3001', 'MONITOR', 22000), ('LG 27" monitor #MN-3002', 'MONITOR', 22000), ('iPhone 15 #PH-4001', 'MOBILE', 80000), ('Access card #AC-5001', 'ACCESS_CARD', 500)]:
        r = rec('itadmin', 'assets', 'inventory', t, category=c, amount=cost, data={'serialNumber': t.split('#')[-1], 'make': t.split(' #')[0], 'purchaseDate': d(-300)}, dueDate=d(random.choice([200, 400]))); ast.append(r)
    r = api(EMP, 'POST', '/assets/requests', {'title': 'Second monitor for development', 'category': 'MONITOR', 'dueDate': d(7), 'data': {'justification': 'Multi-screen debugging'}})
    if r.get('id'): move('deptmanager', 'assets', 'requests', r['id'], 'APPROVED')
    a = api('itadmin', 'POST', '/assets/allocations', {'title': 'MacBook Pro 14 → Arjun Patel', 'ownerEmployeeId': E('arjun.patel'), 'ownerName': 'Arjun Patel', 'data': {'assetId': ast[2].get('id'), 'allocatedOn': d(-90)}}); 
    if ast[2].get('id'): move('itadmin', 'assets', 'inventory', ast[2]['id'], 'ALLOCATED')

# -------------------------------------------------------------- config, workforce, talent, time, profile
if not has('hradmin', 'config', 'policies'):
    section('configuration')
    for t, c in [('Code of conduct', 'CODE_OF_CONDUCT'), ('Remote work policy', 'REMOTE_WORK'), ('Information security policy', 'SECURITY'), ('Leave policy', 'LEAVE')]: rec('hradmin', 'config', 'policies', t, 'PUBLISHED', category=c, data={'version': '2.0', 'effectiveFrom': d(-100), 'body': f'<h3>{t}</h3><p>All employees must comply. Demo policy text.</p>'})
    rec('hradmin', 'config', 'document-templates', 'Standard offer letter', category='OFFER_LETTER', data={'body': '<p>Dear {{employeeName}},</p><p>We are pleased to offer you the position of {{designation}} with an annual CTC of {{ctc}}. Your joining date is {{joiningDate}}.</p><p>Sincerely,<br/>Human Resources</p>'})
    rec('hradmin', 'config', 'document-templates', 'Relieving letter', category='RELIEVING_LETTER', data={'body': '<p>This is to certify that {{employeeName}} has been relieved from services on {{date}}.</p>'})
    for t, c, steps in [('Leave approval', 'LEAVE', ['Manager', 'HR (above 5 days)']), ('Expense approval', 'EXPENSE', ['Manager', 'Finance']), ('Recruitment approval', 'RECRUITMENT', ['Hiring manager', 'HR Admin'])]: rec('hradmin', 'config', 'workflows', t, 'ACTIVE', category=c, data={'steps': steps, 'rules': 'Auto-escalate after 48h'})
    rec('hradmin', 'config', 'approval-hierarchies', 'Leave & timesheet approvals', 'ACTIVE', category='LEAVE', data={'levels': ['Reporting manager', 'HR Admin'], 'escalationHours': 48})
    for k, v in [('company.name', 'Acme Technologies'), ('company.fiscal_year_start', 'April'), ('payroll.demo_mode', 'true'), ('attendance.grace_minutes', '15')]: rec('hradmin', 'config', 'system-settings', k, data={'value': v, 'description': k})
    for k, st in [('feature.helpdesk_sla', 'ENABLED'), ('feature.biometric_simulation', 'ENABLED'), ('feature.two_factor_demo', 'ENABLED'), ('feature.beta_dashboards', 'DISABLED')]: rec('hradmin', 'config', 'feature-toggles', k, st, data={'description': k, 'rolloutPercent': 100 if st == 'ENABLED' else 0})
if not has('hradmin', 'workforce', 'headcount-plans'):
    section('workforce & talent')
    for dept, cur, pl in [('Engineering', 8, 12), ('Quality Assurance', 2, 4), ('Human Resources', 3, 4), ('Finance & Payroll', 3, 4), ('Delivery & PMO', 2, 3), ('Sales & Business Development', 2, 4)]: api('hradmin', 'POST', '/workforce/headcount-plans', {'title': f'{dept} FY26-27 plan', 'category': dept, 'amount': pl * 1500000, 'data': {'currentHeadcount': cur, 'plannedHeadcount': pl, 'fiscalYear': 'FY26-27', 'assumptions': 'Based on the project pipeline'}})
    rec('hradmin', 'workforce', 'workforce-plans', 'FY26-27 workforce strategy', 'DRAFT', data={'horizon': 'FY26-27', 'initiatives': ['Hire 6 engineers', 'Upskill team on cloud', 'Open Bengaluru campus'], 'summary': 'Scale delivery capacity by 30%.'})
    rec('hradmin', 'workforce', 'transfers', 'Imran Shaikh → Delivery & PMO', 'REQUESTED', data={'employeeRef': E('imran.shaikh'), 'fromDepartment': 'Engineering', 'toDepartment': 'Delivery & PMO', 'effectiveDate': d(30), 'reason': 'Project coordination'})
    rec('hradmin', 'workforce', 'promotions', 'Arjun Patel → Tech Lead', 'RECOMMENDED', amount=2400000, data={'employeeRef': E('arjun.patel'), 'fromDesignation': 'Senior Software Engineer', 'toDesignation': 'Tech Lead', 'effectiveDate': d(45), 'justification': 'Led the payments module.'})
    for u, t in [('deptmanager', 'Delivery quality index'), ('deptmanager', 'Sprint predictability')]: rec(KAV if False else EMP, 'talent', 'kpis', t, data={'metric': t, 'target': 95, 'actual': random.choice([88, 92, 97]), 'unit': '%', 'period': 'Q4'})
    rec(EMP, 'talent', 'kras', 'Backend delivery', data={'weightage': 40, 'description': 'Deliver features on time', 'measures': 'Velocity, defects'})
    rec(EMP, 'talent', 'career-plans', 'Path to Tech Lead', 'DRAFT', data={'targetRole': 'Tech Lead', 'timeline': '18 months', 'skillsToBuild': ['System design', 'Mentoring'], 'actions': 'Lead one module; complete architecture course'})
    rec('deptmanager', 'talent', 'promotion-recommendations', 'Arjun Patel — Tech Lead', data={'toDesignation': 'Tech Lead', 'rating': 4.5, 'justification': 'Consistently exceeds expectations.'}, ownerEmployeeId=E('arjun.patel'), ownerName='Arjun Patel')
    rec('hradmin', 'talent', 'calibration', 'FY25-26 annual calibration', 'PLANNED', data={'reviewCycle': 'FY25-26 Annual', 'scheduledOn': d(20), 'participants': ['HR', 'Engineering', 'PMO'], 'outcome': ''})
    for u, t, kind in [(EMP, 'Client workshop on-site', 'on-duty'), (KAV, 'Weekend release support', 'overtime'), (ARJ, 'Worked on Saturday release', 'comp-off'), (EMP, 'Bank visit', 'short-leave')]:
        data = {'on-duty': {'fromDate': d(3), 'toDate': d(4), 'location': 'Globex office', 'reason': t}, 'overtime': {'workDate': d(-3), 'hours': 4, 'project': 'GLB-CORE'}, 'comp-off': {'workedOn': d(-6), 'days': 1, 'reason': t}, 'short-leave': {'onDate': d(2), 'fromTime': '16:00', 'toTime': '18:00', 'hours': 2}}[kind]
        r = api(u, 'POST', f'/time/{kind}', {'title': t, 'data': data})
        if r.get('id') and kind in ('overtime', 'comp-off'): move('deptmanager', 'time', kind, r['id'], 'APPROVED')
    for u, nm, rel, covered in [(EMP, 'Priya Verma', 'SPOUSE', True), (EMP, 'Aarav Verma', 'CHILD', True), (KAV, 'Meena Menon', 'MOTHER', False)]: rec(u, 'profile', 'dependents', nm, category=rel, data={'dateOfBirth': '1996-02-02' if rel == 'SPOUSE' else '2020-06-01' if rel == 'CHILD' else '1968-01-10', 'gender': 'FEMALE', 'covered': covered})
    rec(EMP, 'profile', 'tax-info', 'FY ' + str(TODAY.year), data={'panNumber': 'ABCPV1234F', 'regime': 'NEW', 'uan': '1012' + str(random.randint(10000000, 99999999))})
    rec(KAV, 'profile', 'change-requests', 'Update marital status', data={'field': 'Marital status', 'oldValue': 'SINGLE', 'newValue': 'MARRIED', 'reason': 'Marriage'}, category='PERSONAL')

print('records done')
