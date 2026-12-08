#!/usr/bin/env python3
"""Transactional demo data for the existing services (attendance, leave, timesheets, payroll, performance, tax, documents)."""
import json, os, sys, time, datetime, random, urllib.request, urllib.error
BASE = os.environ.get('HR_API', 'http://localhost:29080') + '/api/v1'
PW = os.environ.get('HR_SEED_PASSWORD', 'Pass@123')
random.seed(5)
TODAY = datetime.date.today()
d = lambda n: (TODAY + datetime.timedelta(days=n)).isoformat()
TOK = {}
def call(m, p, b=None, tok=None, quiet=False):
    for _ in range(8):
        req = urllib.request.Request(BASE + p, method=m, data=json.dumps(b).encode() if b is not None else None, headers={'Content-Type': 'application/json', **({'Authorization': 'Bearer ' + tok} if tok else {})})
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                raw = r.read(); return json.loads(raw) if raw else {}
        except urllib.error.HTTPError as e:
            raw = e.read().decode()
            if e.code == 429: time.sleep(1.2); continue
            if not quiet: print('  !! %s %s -> %s %s' % (m, p, e.code, raw[:150].replace('\n', ' ')))
            return {'_error': e.code}
    return {'_error': 429}
def login(u):
    if u not in TOK: TOK[u] = call('POST', '/auth/login', {'username': u, 'password': PW}, quiet=True)['accessToken']
    return TOK[u]
def api(u, m, p, b=None, quiet=False): return call(m, p, b, login(u), quiet)
def section(n): print(n + ' ...')
emps = {e['workEmail'].split('@')[0]: e for e in api('abhigadili', 'GET', '/employees/directory?size=200')['content']}
E = lambda k: emps[k]['id']
EMP, KAV, ARJ = 'employee', 'emp.kavya', 'emp.arjun'
weekdays = lambda n: [TODAY - datetime.timedelta(days=i) for i in range(1, n + 1) if (TODAY - datetime.timedelta(days=i)).weekday() < 5]

section('shift (09:00-18:00)')
for s in api('hradmin', 'GET', '/attendance/shifts'):
    if s.get('defaultShift') and str(s['startTime']).startswith('15'):
        api('hradmin', 'PUT', f'/attendance/shifts/{s["id"]}', {'code': s['code'], 'name': s['name'], 'startTime': '09:00:00', 'endTime': '18:00:00', 'graceMinutes': 15, 'standardMinutes': 480, 'fullDayMinutes': 420, 'halfDayMinutes': 240, 'overtimeThresholdMinutes': 30, 'weeklyOffs': 'SAT,SUN', 'defaultShift': True, 'active': True})

def has_att(emp):
    r = api('hradmin', 'GET', f'/attendance/employees/{E(emp)}?from={d(-40)}&to={d(-1)}', quiet=True)
    return isinstance(r, list) and len(r) > 3
section('attendance history (biometric import)')
punches = []
for k in emps:
    if k in ('abhi.gadili',) or has_att(k): continue
    for day in weekdays(45):
        if random.random() < 0.06: continue                       # absent
        late = random.random() < 0.18
        t_in = datetime.datetime.combine(day, datetime.time(9, random.randint(30, 59) if late else random.randint(0, 12)))
        t_out = datetime.datetime.combine(day, datetime.time(18, random.randint(0, 50)) if random.random() > 0.15 else datetime.time(19, random.randint(0, 59)))
        for t in (t_in, t_out): punches.append({'employeeId': E(k), 'timestamp': t.isoformat() + 'Z'})
for i in range(0, len(punches), 300):
    r = api('hradmin', 'POST', '/attendance/punches/import', {'punches': punches[i:i + 300]}); print('   imported', min(i + 300, len(punches)), '/', len(punches), str(r)[:80])
api(KAV, 'POST', '/attendance/corrections', {'workDate': weekdays(5)[1].isoformat(), 'checkIn': weekdays(5)[1].isoformat() + 'T09:05:00Z', 'checkOut': weekdays(5)[1].isoformat() + 'T18:10:00Z', 'reason': 'Forgot to punch out (device error)'}, quiet=True)
for u in (EMP, KAV):
    r = api(u, 'POST', '/attendance/wfh', {'fromDate': d(4), 'toDate': d(5), 'reason': 'Internet installation at home'}, quiet=True)
    if r.get('id'): api('deptmanager', 'POST', f'/attendance/wfh/{r["id"]}/approve', {'comment': 'Approved'}, quiet=True)

section('leave applications')
def leave(u, code, f, t, reason, decide=None, half=False):
    bal = {b['leaveTypeCode']: b['leaveTypeId'] for b in api(u, 'GET', '/leaves/balances/me')}
    r = api(u, 'POST', '/leaves/applications', {'leaveTypeId': bal[code], 'fromDate': f, 'toDate': t, 'reason': reason, 'halfDayStart': half, 'halfDayEnd': False}, quiet=True)
    if r.get('id') and decide: api('deptmanager', 'POST', f'/leaves/applications/{r["id"]}/{decide}', {'comment': 'Enjoy' if decide == 'approve' else 'Project deadline'}, quiet=True)
    return r
if not api(EMP, 'GET', '/leaves/applications/me?size=1').get('totalElements'):
    for u, code, f, t, rs, dec in [(EMP, 'CL', d(8), d(9), 'Family function', 'approve'), (EMP, 'EL', d(25), d(29), 'Vacation', None), (EMP, 'SL', d(-12), d(-11), 'Fever', 'approve'), (KAV, 'CL', d(6), d(6), 'Personal work', 'approve'), (KAV, 'EL', d(40), d(44), 'Trip', None), (ARJ, 'CL', d(11), d(12), 'Wedding', 'reject'), (ARJ, 'SL', d(-20), d(-19), 'Migraine', 'approve')]:
        leave(u, code, f, t, rs, dec)

section('timesheets')
def week_start(n): x = TODAY - datetime.timedelta(days=TODAY.weekday()) - datetime.timedelta(weeks=n); return x
for u, mgr in [(EMP, 'projectmanager'), (KAV, 'projectmanager'), (ARJ, 'projectmanager'), ('deptmanager', 'projectmanager')]:
    me = api(u, 'GET', '/employees/me')['id']; projs = [p for p in api(u, 'GET', f'/projects/employees/{me}') if p.get('allocationStatus') != 'ENDED']
    if not projs: continue
    for w in (3, 2, 1):
        ws = week_start(w)
        if api(u, 'GET', f'/timesheets/me/week/{ws.isoformat()}', quiet=True).get('id'): continue
        entries = []
        for i in range(5):
            day = ws + datetime.timedelta(days=i); share = 8 / len(projs)
            for p in projs: entries.append({'projectId': p['projectId'], 'workDate': day.isoformat(), 'hours': round(share + random.choice([0, 0.5, 0.5, 1]) * (0 if len(projs) > 1 else 1), 2), 'billable': bool(p.get('billable', True)), 'description': 'Development & reviews'})
        api(u, 'PUT', '/timesheets/me/entries', {'weekStart': ws.isoformat(), 'entries': entries}, quiet=True)
        r = api(u, 'POST', f'/timesheets/me/week/{ws.isoformat()}/submit', quiet=True)
        if r.get('id') and w >= 2:
            who = 'deptmanager' if u != 'deptmanager' else 'abhigadili'
            api(who, 'POST', f'/timesheets/{r["id"]}/approve', {'comment': 'Looks good'}, quiet=True)

section('payroll runs')
runs = api('payrolladmin', 'GET', '/payroll/runs?size=5').get('content', [])
if not runs:
    for back in (2, 1):
        m = (TODAY.replace(day=1) - datetime.timedelta(days=30 * back - 1 if back == 2 else 1)).strftime('%Y-%m')
        r = api('payrolladmin', 'POST', '/payroll/runs', {'month': m, 'note': 'Demo run (sample statutory rules)'})
        if not r.get('id'): continue
        api('payrolladmin', 'POST', f'/payroll/runs/{r["id"]}/process', {}, quiet=True); api('financeadmin', 'POST', f'/payroll/runs/{r["id"]}/approve', {}, quiet=True)
        api('payrolladmin', 'POST', f'/payroll/runs/{r["id"]}/finalize', {}, quiet=True); api('payrolladmin', 'POST', f'/payroll/runs/{r["id"]}/payslips/generate', quiet=True); print('   run', m)
    api('payrolladmin', 'POST', '/payroll/loans', {'employeeId': E('rahul.verma'), 'description': 'Laptop loan', 'principal': 60000, 'emi': 5000, 'startMonth': TODAY.strftime('%Y-%m')}, quiet=True)

section('performance')
cycles = api('hradmin', 'GET', '/performance/cycles')
if not cycles:
    forms = api('hradmin', 'GET', '/performance/forms')
    c = api('hradmin', 'POST', '/performance/cycles', {'name': 'FY 2026 Annual Review', 'type': 'ANNUAL', 'periodStart': d(-300), 'periodEnd': d(30), 'selfEvalDeadline': d(10), 'managerEvalDeadline': d(20), 'formId': forms[0]['id'] if forms else None})
    if c.get('id'):
        api('hradmin', 'POST', f'/performance/cycles/{c["id"]}/activate')
        qs = {q['id']: q for q in (api('hradmin', 'GET', f'/performance/forms/{forms[0]["id"]}')['questions'] if forms else [])}
        for u in (EMP, KAV, ARJ):
            revs = api(u, 'GET', '/performance/reviews/me')
            if not revs: continue
            rv = revs[0]; ans = [{'questionId': qid, 'rating': random.choice([3, 4, 4, 5]) if q['type'] == 'RATING' else None, 'answerText': 'Delivered consistently and mentored peers.' if q['type'] == 'TEXT' else None} for qid, q in qs.items()]
            api(u, 'PUT', f'/performance/reviews/{rv["id"]}/self', {'selfRating': random.choice([4, 4, 5]), 'achievements': 'Shipped key features on time.', 'strengths': 'Ownership, collaboration.', 'improvementAreas': 'Delegation.', 'answers': ans}); api(u, 'POST', f'/performance/reviews/{rv["id"]}/self/submit')
        for rv in api('deptmanager', 'GET', '/performance/reviews/pending')[:2] if isinstance(api('deptmanager', 'GET', '/performance/reviews/pending'), list) else []:
            if rv.get('status') != 'SELF_SUBMITTED': continue
            ans = [{'questionId': qid, 'rating': random.choice([3, 4, 5]) if q['type'] == 'RATING' else None, 'answerText': 'Strong contributor.' if q['type'] == 'TEXT' else None} for qid, q in qs.items()]
            api('deptmanager', 'PUT', f'/performance/reviews/{rv["id"]}/manager', {'managerRating': random.choice([4, 5]), 'managerFeedback': 'Great year — ready for more scope.', 'strengths': 'Technical depth', 'improvementAreas': 'Strategic thinking', 'answers': ans}); api('deptmanager', 'POST', f'/performance/reviews/{rv["id"]}/manager/submit')
            if random.random() < 0.6: api('hradmin', 'POST', f'/performance/reviews/{rv["id"]}/approve', {'finalRating': random.choice([3.5, 4, 4.5]), 'comment': 'Calibrated'})
        api(KAV, 'POST', '/performance/feedback', {'toEmployeeId': E('arjun.patel'), 'type': 'PEER', 'comment': 'Excellent mentor and reviewer.', 'rating': 5}, quiet=True)

if not api(EMP, 'GET', '/performance/goals/me'):
    cyc = (api('hradmin', 'GET', '/performance/cycles') or [{}])[0]
    if cyc.get('id'):
            for u, t in [(EMP, 'Deliver payments module v2'), (KAV, 'Improve UI test coverage to 80%'), (ARJ, 'Mentor two junior engineers')]:
                api(u, 'POST', '/performance/goals', {'cycleId': cyc['id'], 'title': t, 'description': t, 'type': 'OKR', 'targetDate': d(60), 'weight': 5, 'keyResults': [{'description': 'Milestone 1', 'targetValue': 100, 'currentValue': random.choice([20, 40, 60]), 'unit': '%'}, {'description': 'Quality gate passed', 'targetValue': 1, 'currentValue': 0, 'unit': 'x'}]})

section('tax declarations')
fy = f"{TODAY.year if TODAY.month >= 4 else TODAY.year - 1}-{str(((TODAY.year if TODAY.month >= 4 else TODAY.year - 1) + 1) % 100).zfill(2)}"
for u, inv in [(EMP, [('80C', 'ELSS mutual funds', 90000), ('80D', 'Health insurance premium', 25000)]), (KAV, [('80C', 'PPF', 60000)])]:
    if api(u, 'GET', '/tax/declarations/me') in ([], None): 
        r = api(u, 'PUT', '/tax/declarations', {'financialYear': fy, 'regime': 'OLD', 'investments': [{'section': s, 'description': dsc, 'declaredAmount': a} for s, dsc, a in inv]}, quiet=True)
        if r.get('id'): api(u, 'POST', f'/tax/declarations/{r["id"]}/submit', quiet=True)

section('documents')
try:
    import io, uuid
    boundary = uuid.uuid4().hex
    body = (f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="address-proof.txt"\r\nContent-Type: text/plain\r\n\r\nSample address proof (demo)\r\n--{boundary}--\r\n').encode()
    if not api(EMP, 'GET', '/documents/me'):
        req = urllib.request.Request(BASE + '/documents?categoryCode=ADDRESS_PROOF&title=Address%20proof', data=body, method='POST', headers={'Authorization': 'Bearer ' + login(EMP), 'Content-Type': f'multipart/form-data; boundary={boundary}'})
        urllib.request.urlopen(req, timeout=60).read()
except Exception as e: print('  doc upload skipped', e)
print('transactions done')
