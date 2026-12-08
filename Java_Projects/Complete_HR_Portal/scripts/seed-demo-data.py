#!/usr/bin/env python3
"""Idempotent demo-data seeder for Complete_HR_Portal (talks to the API gateway as the bootstrap Super Admin).
Creates: organization structure, employees, the 10 role users (password Pass@123), holidays, customers, projects,
allocations, salary assignments. Re-running skips what already exists. Demo values only."""
import json, os, sys, time, urllib.request, urllib.error, datetime, random
BASE = os.environ.get('HR_API', 'http://localhost:29080') + '/api/v1'
PASSWORD = os.environ.get('HR_SEED_PASSWORD', 'Pass@123')
random.seed(7)

def call(method, path, body=None, token=None, allow=(409,)):
    req = urllib.request.Request(BASE + path, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={'Content-Type': 'application/json', **({'Authorization': 'Bearer ' + token} if token else {})})
    for attempt in range(6):
      try:
        with urllib.request.urlopen(req, timeout=60) as r:
            raw = r.read()
            return json.loads(raw) if raw else {}
      except urllib.error.HTTPError as e:
        raw = e.read().decode()
        if e.code == 429 and attempt < 5:
            time.sleep(1.5); continue
        if e.code in allow: return {'_conflict': True, '_body': raw}
        print('  !! %s %s -> %s %s' % (method, path, e.code, raw[:300])); return {'_error': e.code, '_body': raw}

def login(u, p=PASSWORD):
    r = call('POST', '/auth/login', {'username': u, 'password': p}, None, allow=(401, 409, 423))
    return r.get('accessToken')

adm = login(os.environ.get('HR_BOOTSTRAP_ADMIN_USERNAME', 'abhigadili'), os.environ.get('HR_BOOTSTRAP_ADMIN_PASSWORD', 'Pass@123'))
assert adm, 'cannot log in as bootstrap admin'
A = lambda m, p, b=None: call(m, p, b, adm)

def listall(path, size=200):
    r = A('GET', path + ('&' if '?' in path else '?') + 'size=%d' % size)
    return r.get('content', r) if isinstance(r, dict) else r

def by(items, key):
    return {i[key]: i for i in items if key in i}

# ---------------------------------------------------------------- organization
print('organization ...')
for d in listall('/organization/departments'):
    if d['code'] == 'TST': A('DELETE', '/organization/departments/' + d['id'])
orgs = listall('/organization/organizations')
if not orgs:
    A('POST', '/organization/organizations', {'name': 'Acme Technologies', 'legalName': 'Acme Technologies Private Limited', 'email': 'hr@acme.example', 'phone': '+91 40 5555 0100', 'foundedOn': '2012-04-01', 'address': 'Hitech City, Hyderabad, India'})
    orgs = listall('/organization/organizations')
org = orgs[0]
bus = by(listall('/organization/business-units'), 'code')
for code, name in [('TECH', 'Technology'), ('CORP', 'Corporate Functions'), ('BIZ', 'Business & Delivery')]:
    if code not in bus: A('POST', '/organization/business-units', {'organizationId': org['id'], 'code': code, 'name': name})
bus = by(listall('/organization/business-units'), 'code')
locs = by(listall('/organization/locations'), 'code')
for code, name, city, state in [('HYD', 'Hyderabad HQ', 'Hyderabad', 'Telangana'), ('BLR', 'Bengaluru Campus', 'Bengaluru', 'Karnataka'), ('PUN', 'Pune Office', 'Pune', 'Maharashtra')]:
    if code not in locs: A('POST', '/organization/locations', {'code': code, 'name': name, 'type': 'OFFICE', 'city': city, 'state': state, 'country': 'India', 'timezone': 'Asia/Kolkata', 'active': True})
locs = by(listall('/organization/locations'), 'code')
grades = by(listall('/organization/job-grades'), 'code')
for i, (code, name, lo, hi) in enumerate([('L1', 'Associate', 300000, 600000), ('L2', 'Engineer', 600000, 1200000), ('L3', 'Senior', 1200000, 2000000), ('L4', 'Lead', 2000000, 3000000), ('L5', 'Manager', 2800000, 4200000), ('L6', 'Director', 4000000, 8000000)], 1):
    if code not in grades: A('POST', '/organization/job-grades', {'code': code, 'name': name, 'level': i, 'minSalary': lo, 'maxSalary': hi, 'currency': 'INR'})
grades = by(listall('/organization/job-grades'), 'code')
desigs = by(listall('/organization/designations'), 'code')
DESIG = [('DIR', 'Director', 'L6'), ('EM', 'Engineering Manager', 'L5'), ('TL', 'Tech Lead', 'L4'), ('SSE', 'Senior Software Engineer', 'L3'), ('SE', 'Software Engineer', 'L2'), ('QA', 'QA Engineer', 'L2'), ('HRM', 'HR Manager', 'L5'), ('HRE', 'HR Executive', 'L2'), ('REC', 'Technical Recruiter', 'L3'), ('PAY', 'Payroll Specialist', 'L3'), ('FM', 'Finance Manager', 'L5'), ('FA', 'Finance Analyst', 'L2'), ('PM', 'Project Manager', 'L5'), ('ITA', 'IT Administrator', 'L3'), ('BA', 'Business Analyst', 'L3'), ('SAL', 'Sales Executive', 'L2')]
for code, title, g in DESIG:
    if code not in desigs: A('POST', '/organization/designations', {'code': code, 'title': title, 'jobGradeId': grades[g]['id'], 'active': True})
desigs = by(listall('/organization/designations'), 'code')
depts = by(listall('/organization/departments'), 'code')
for code, name, bu in [('EXEC', 'Executive Office', 'CORP'), ('ENG', 'Engineering', 'TECH'), ('QA', 'Quality Assurance', 'TECH'), ('HR', 'Human Resources', 'CORP'), ('FIN', 'Finance & Payroll', 'CORP'), ('IT', 'IT & Infrastructure', 'TECH'), ('PMO', 'Delivery & PMO', 'BIZ'), ('SAL', 'Sales & Business Development', 'BIZ')]:
    if code not in depts: A('POST', '/organization/departments', {'code': code, 'name': name, 'businessUnitId': bus[bu]['id'], 'active': True, 'costCenter': 'CC-' + code})
depts = by(listall('/organization/departments'), 'code')

# ---------------------------------------------------------------- employees & users
print('employees ...')
# key, first, last, email-local, gender, dob, joining, dept, desig, loc, manager-key, username, role
P = [
 ('abhi', 'Abhi', 'Gadili', 'abhi.gadili', 'MALE', '1985-03-14', '2018-04-01', 'EXEC', 'DIR', 'HYD', None, 'abhigadili', 'SUPER_ADMIN'),
 ('hrm', 'Priya', 'Sharma', 'priya.sharma', 'FEMALE', '1988-07-21', '2019-02-11', 'HR', 'HRM', 'HYD', 'abhi', 'hradmin', 'HR_ADMIN'),
 ('hre', 'Ravi', 'Kumar', 'ravi.kumar', 'MALE', '1993-11-02', '2021-06-14', 'HR', 'HRE', 'HYD', 'hrm', 'hrexecutive', 'HR_EXECUTIVE'),
 ('rec', 'Sneha', 'Rao', 'sneha.rao', 'FEMALE', '1992-01-30', '2021-09-01', 'HR', 'REC', 'BLR', 'hrm', 'recruiter', 'RECRUITER'),
 ('fm', 'Suresh', 'Reddy', 'suresh.reddy', 'MALE', '1984-09-09', '2018-08-20', 'FIN', 'FM', 'HYD', 'abhi', 'financeadmin', 'FINANCE_ADMIN'),
 ('pay', 'Meena', 'Iyer', 'meena.iyer', 'FEMALE', '1990-05-17', '2020-01-06', 'FIN', 'PAY', 'HYD', 'fm', 'payrolladmin', 'PAYROLL_ADMIN'),
 ('fa', 'Deepak', 'Joshi', 'deepak.joshi', 'MALE', '1996-12-25', '2023-03-13', 'FIN', 'FA', 'HYD', 'fm', None, None),
 ('em', 'Anita', 'Desai', 'anita.desai', 'FEMALE', '1987-02-12', '2018-10-08', 'ENG', 'EM', 'HYD', 'abhi', 'deptmanager', 'MANAGER'),
 ('tl', 'Manoj', 'Pillai', 'manoj.pillai', 'MALE', '1989-06-28', '2019-07-15', 'ENG', 'TL', 'HYD', 'em', None, None),
 ('e1', 'Rahul', 'Verma', 'rahul.verma', 'MALE', '1995-08-19', '2022-01-17', 'ENG', 'SE', 'HYD', 'em', 'employee', 'EMPLOYEE'),
 ('e2', 'Kavya', 'Menon', 'kavya.menon', 'FEMALE', '1997-04-03', '2022-07-04', 'ENG', 'SE', 'BLR', 'em', 'emp.kavya', 'EMPLOYEE'),
 ('e3', 'Arjun', 'Patel', 'arjun.patel', 'MALE', '1994-10-11', '2021-03-22', 'ENG', 'SSE', 'HYD', 'tl', 'emp.arjun', 'EMPLOYEE'),
 ('e4', 'Divya', 'Nair', 'divya.nair', 'FEMALE', '1998-09-23', '2024-02-05', 'ENG', 'SE', 'BLR', 'tl', None, None),
 ('e5', 'Imran', 'Shaikh', 'imran.shaikh', 'MALE', '1991-12-01', '2020-11-02', 'ENG', 'SSE', 'PUN', 'em', None, None),
 ('e6', 'Lakshmi', 'Narayan', 'lakshmi.narayan', 'FEMALE', '1999-02-14', '2024-07-01', 'ENG', 'SE', 'HYD', 'tl', None, None),
 ('q1', 'Nikhil', 'Bhat', 'nikhil.bhat', 'MALE', '1996-05-30', '2022-10-10', 'QA', 'QA', 'BLR', 'em', None, None),
 ('q2', 'Pooja', 'Chandra', 'pooja.chandra', 'FEMALE', '1998-11-08', '2023-08-21', 'QA', 'QA', 'HYD', 'em', None, None),
 ('it', 'Karthik', 'Nair', 'karthik.nair', 'MALE', '1990-03-05', '2019-05-13', 'IT', 'ITA', 'HYD', 'abhi', 'itadmin', 'IT_ADMIN'),
 ('pm', 'Vikram', 'Singh', 'vikram.singh', 'MALE', '1986-01-19', '2018-12-03', 'PMO', 'PM', 'HYD', 'abhi', 'projectmanager', 'PROJECT_MANAGER'),
 ('ba', 'Shruti', 'Kapoor', 'shruti.kapoor', 'FEMALE', '1994-07-07', '2021-11-15', 'PMO', 'BA', 'PUN', 'pm', None, None),
 ('s1', 'Rohan', 'Mehta', 'rohan.mehta', 'MALE', '1993-04-26', '2022-04-18', 'SAL', 'SAL', 'PUN', 'pm', None, None),
 ('s2', 'Ananya', 'Das', 'ananya.das', 'FEMALE', '1997-10-16', '2023-05-29', 'SAL', 'SAL', 'BLR', 'pm', None, None),
]
existing = by(listall('/employees'), 'workEmail')
emp = {}
for key, fn, ln, local, gender, dob, join, dept, desig, loc, mgr, uname, role in P:
    email = local + '@acme.example'
    if email in existing:
        emp[key] = existing[email]; continue
    body = {'firstName': fn, 'lastName': ln, 'workEmail': email, 'dateOfBirth': dob, 'gender': gender, 'maritalStatus': 'SINGLE', 'nationality': 'Indian',
            'joiningDate': join, 'employmentType': 'FULL_TIME', 'departmentId': depts[dept]['id'], 'designationId': desigs[desig]['id'], 'locationId': locs[loc]['id'],
            'jobGradeId': desigs[desig].get('jobGradeId') or grades['L2']['id'], 'noticePeriodDays': 60,
            'contact': {'phone': '+91 98%08d' % random.randint(0, 99999999), 'personalEmail': local.replace('.', '') + '@mail.example'}}
    if mgr: body['managerId'] = emp[mgr]['id']
    r = A('POST', '/employees', body)
    if '_error' in r or '_conflict' in r: print('  employee failed', key); continue
    emp[key] = r
print('  %d employees' % len(emp))

print('users ...')
import time; time.sleep(4)   # let employee.created consumers (auth auto-provisioning, if any) settle
users = by(listall('/auth/users'), 'username')
for key, fn, ln, local, gender, dob, join, dept, desig, loc, mgr, uname, role in P:
    if not uname or key not in emp or uname == 'abhigadili': continue
    eid = emp[key]['id']
    u = users.get(uname)
    if not u:
        got = call('GET', '/auth/users/by-employee/' + eid, None, adm, allow=(404, 409))       # auto-provisioned by the employee.created consumer
        if got.get('id') and '_error' not in got:
            r = A('PATCH', '/auth/users/%s/username' % got['id'], {'username': uname}); u = got
        else:
            A('POST', '/auth/register', {'username': uname, 'email': local + '@acme.example', 'password': PASSWORD, 'employeeId': eid, 'roles': [role], 'mustChangePassword': False})
            continue
    if u.get('employeeId') != eid: A('PUT', '/auth/users/%s/employee-mapping' % u['id'], {'employeeId': eid})
    if set(u.get('roles', [])) != {role}: A('PUT', '/auth/users/%s/roles' % u['id'], {'roles': [role]})
    if login(uname) is None: A('POST', '/auth/users/%s/reset-password' % u['id'], {'newPassword': PASSWORD, 'mustChangePassword': False})

# bootstrap admin must be linked to its employee record
admin_user = by(listall('/auth/users'), 'username').get('abhigadili')
if admin_user and admin_user.get('employeeId') != emp['abhi']['id']:
    A('PUT', '/auth/users/%s/employee-mapping' % admin_user['id'], {'employeeId': emp['abhi']['id']})
    adm = login('abhigadili', os.environ.get('HR_BOOTSTRAP_ADMIN_PASSWORD', PASSWORD)) or adm   # mapping revokes the old sessions

# department heads
for code, k in [('EXEC', 'abhi'), ('ENG', 'em'), ('QA', 'em'), ('HR', 'hrm'), ('FIN', 'fm'), ('IT', 'it'), ('PMO', 'pm'), ('SAL', 'pm')]:
    A('PUT', '/organization/departments/%s/head' % depts[code]['id'], {'headEmployeeId': emp[k]['id']})

# ---------------------------------------------------------------- holidays
print('holidays ...')
y = datetime.date.today().year
have = {h['holidayDate'] for h in (A('GET', '/holidays?year=%d' % y) or [])} if isinstance(A('GET', '/holidays?year=%d' % y), list) else set()
for d, n, t in [('%d-01-01' % y, "New Year's Day", 'MANDATORY'), ('%d-01-26' % y, 'Republic Day', 'MANDATORY'), ('%d-03-04' % y, 'Holi', 'OPTIONAL'), ('%d-04-14' % y, 'Ambedkar Jayanti', 'MANDATORY'),
                ('%d-05-01' % y, 'Labour Day', 'MANDATORY'), ('%d-08-15' % y, 'Independence Day', 'MANDATORY'), ('%d-10-02' % y, 'Gandhi Jayanti', 'MANDATORY'),
                ('%d-11-08' % y, 'Diwali', 'MANDATORY'), ('%d-12-25' % y, 'Christmas', 'MANDATORY'), ('%d-12-31' % y, 'Year-end Break', 'OPTIONAL'),
                ('%d-01-01' % (y + 1), "New Year's Day", 'MANDATORY'), ('%d-01-26' % (y + 1), 'Republic Day', 'MANDATORY')]:
    if d not in have: A('POST', '/holidays', {'name': n, 'holidayDate': d, 'type': t, 'description': n})

# ---------------------------------------------------------------- customers, projects, allocations
print('customers & projects ...')
custs = by(listall('/customers'), 'code')
for code, name, ind in [('GLB', 'Globex Corporation', 'Banking'), ('INI', 'Initech Systems', 'Software'), ('UMB', 'Umbrella Health', 'Healthcare'), ('STK', 'Stark Retail', 'Retail')]:
    if code not in custs: A('POST', '/customers', {'code': code, 'name': name, 'industry': ind, 'billingEmail': 'billing@%s.example' % code.lower(), 'paymentTermsDays': 30, 'creditLimit': 5000000, 'status': 'ACTIVE'})
custs = by(listall('/customers'), 'code')
projs = by(listall('/projects'), 'code')
today = datetime.date.today()
PR = [('GLB-CORE', 'Globex Core Banking Platform', 'GLB', 'pm', 18, 14, 'TIME_AND_MATERIAL', 5200000, ['em', 'tl', 'e1', 'e3', 'q1']),
      ('INI-PORTAL', 'Initech Customer Portal', 'INI', 'pm', 10, 6, 'FIXED_PRICE', 3100000, ['tl', 'e2', 'e4', 'q2']),
      ('UMB-HEALTH', 'Umbrella Health Records', 'UMB', 'pm', 8, 10, 'TIME_AND_MATERIAL', 4400000, ['e5', 'e6', 'ba']),
      ('STK-OMNI', 'Stark Omnichannel Retail', 'STK', 'em', 6, 5, 'FIXED_PRICE', 2600000, ['e1', 'e3', 'ba', 'e6'])]
for code, name, cust, pm, startm, endm, model, budget, members in PR:
    start = (today - datetime.timedelta(days=30 * startm)).isoformat(); end = (today + datetime.timedelta(days=30 * endm)).isoformat()
    r = projs.get(code) or A('POST', '/projects', {'code': code, 'name': name, 'description': name + ' - demo engagement', 'customerId': custs[cust]['id'], 'projectManagerId': emp[pm]['id'],
                                'startDate': start, 'endDate': end, 'budget': budget, 'currency': 'INR', 'billingModel': model, 'billingRate': 3500})
    if 'id' in r:
        have_alloc = {a['employeeId'] for a in (A('GET', '/projects/%s/allocations' % r['id']) or []) if isinstance(a, dict)}
        for m in members:
            if emp[m]['id'] in have_alloc: continue
            A('POST', '/projects/%s/allocations' % r['id'], {'employeeId': emp[m]['id'], 'role': 'Team member', 'allocationPercent': 40,
                                                           'startDate': start, 'billable': True})

# ---------------------------------------------------------------- salaries
print('salaries ...')
structs = listall('/payroll/structures')
if structs:
    sid = structs[0]['id']
    CTC = {'DIR': 6500000, 'EM': 3600000, 'TL': 2600000, 'SSE': 1800000, 'SE': 1000000, 'QA': 950000, 'HRM': 3000000, 'HRE': 700000, 'REC': 1300000, 'PAY': 1400000, 'FM': 3400000,
           'FA': 800000, 'PM': 3500000, 'ITA': 1500000, 'BA': 1500000, 'SAL': 800000}
    for key, fn, ln, local, gender, dob, join, dept, desig, loc, mgr, uname, role in P:
        if key not in emp: continue
        cur = call('GET', '/payroll/employees/%s/salary' % emp[key]['id'], None, adm, allow=(404, 409))
        if cur.get('annualCtc') or cur.get('id'): continue
        A('POST', '/payroll/employees/%s/salary' % emp[key]['id'], {'structureId': sid, 'annualCtc': CTC[desig], 'effectiveFrom': join, 'currency': 'INR'})
print('done. Users (password %s): %s' % (PASSWORD, ', '.join(p[11] for p in P if p[11])))
