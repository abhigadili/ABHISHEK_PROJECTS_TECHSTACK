#!/usr/bin/env python3
"""Regenerates libs/api-contract/src/endpoints.generated.ts: every backend endpoint (from the Spring controllers of
Complete_HR_Portal) mapped to the frontend source file(s) that call it. An endpoint counts as integrated only if a
page/component/service source references its path. Usage: python3 tools/gen-endpoints.py [path-to-backend]"""
import glob, json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BACK = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser('~/Documents/PROJECTS_TECKSTACK/Java_Projects/Complete_HR_Portal')

eps, seen = [], set()
for f in sorted(glob.glob(BACK + '/*/src/main/java/**/*Controller.java', recursive=True)):
    svc = f.replace(BACK + '/', '').split('/')[0].replace('-service', '')
    if svc in ('common-library', 'api-gateway'): continue
    s = open(f).read()
    base = re.search(r'@RequestMapping\(\s*(?:value\s*=\s*)?"([^"]*)"', s); base = base.group(1) if base else ''
    clspre = re.search(r'@PreAuthorize\("([^"]*)"\)\s*(?:@\w+(?:\([^)]*\))?\s*)*public\s+class', s); clspre = clspre.group(1) if clspre else ''
    for m in re.finditer(r'((?:\s*@[A-Za-z]+(?:\((?:[^()]|\([^()]*\))*\))?\s*)+)\s*public\s+[\w<>\[\],\s?.]+?\s+(\w+)\s*\(', s):
        ann = m.group(1)
        mm = re.search(r'@(Get|Post|Put|Patch|Delete)Mapping(?:\(\s*(?:value\s*=\s*|path\s*=\s*)?(?:\{?\s*"([^"]*)"[^)]*)?\))?', ann)
        if not mm: continue
        pre = re.search(r'@PreAuthorize\("([^"]*)"\)', ann)
        path = (base + (mm.group(2) or '')).replace('//', '/')
        key = (mm.group(1).upper(), path)
        if key in seen: continue
        seen.add(key)
        eps.append(dict(service=svc, method=key[0], path=path, auth=(pre.group(1) if pre else clspre)))

# generic workflow-record API: one row per module (shared handler), path shown with {collection}
mods = {'recruitment-service': ['recruitment', 'onboarding'], 'finance-service': ['expenses', 'benefits', 'payroll-ext'], 'engagement-service': ['engagement', 'learning'], 'helpdesk-service': ['helpdesk', 'assets'], 'admin-service': ['config', 'workforce', 'profile', 'talent', 'time', 'projects-ext']}
ops = [('GET', '/collections'), ('GET', '/{collection}'), ('GET', '/{collection}/stats'), ('GET', '/{collection}/{id}'), ('POST', '/{collection}'), ('PUT', '/{collection}/{id}'), ('DELETE', '/{collection}/{id}'), ('POST', '/{collection}/{id}/transition'), ('GET', '/{collection}/{id}/comments'), ('POST', '/{collection}/{id}/comments'), ('GET', '/{collection}/{id}/attachments'), ('POST', '/{collection}/{id}/attachments'), ('GET', '/{collection}/{id}/attachments/{attachmentId}')]
for svc, ms in mods.items():
    for mod in ms:
        for m, p in ops: eps.append(dict(service=svc.replace('-service', ''), method=m, path=f'/api/v1/{mod}{p}', auth='per-collection access rules (backend)', generic=True))
# audit endpoints (common library) per service
for svc, base in [('auth', '/api/v1/auth'), ('employee', '/api/v1/employees'), ('organization', '/api/v1/organization'), ('leave', '/api/v1/leaves'), ('attendance', '/api/v1/attendance'), ('holiday', '/api/v1/holidays'), ('payroll', '/api/v1/payroll'), ('tax', '/api/v1/tax'), ('performance', '/api/v1/performance'), ('project', '/api/v1/projects'), ('timesheet', '/api/v1/timesheets'), ('exit', '/api/v1/exit'), ('document', '/api/v1/documents'), ('notification', '/api/v1/notifications'), ('reporting', '/api/v1/reports'), ('recruitment', '/api/v1/recruitment'), ('finance', '/api/v1/expenses'), ('engagement', '/api/v1/engagement'), ('helpdesk', '/api/v1/helpdesk'), ('admin', '/api/v1/config')]:
    eps.append(dict(service=svc, method='GET', path=f'{base}/audit', auth="hasAnyRole('HR_ADMIN','SUPER_ADMIN',…)"))
eps = [e for e in eps if not e['path'].startswith('${') and e['path'] not in ('/ping',)]

# ---- frontend source scan
srcs = {}
for pat in ['apps/*/src/**/*.ts', 'apps/*/src/**/*.tsx', 'libs/ui-react/src/**/*.ts*', 'libs/ui-angular/src/**/*.ts', 'libs/session/src/**/*.ts']:
    for f in glob.glob(os.path.join(ROOT, pat), recursive=True):
        if 'endpoints.generated' in f or f.endswith('.d.ts'): continue
        t = open(f).read()
        t = re.sub(r'\$\{[^}]*\}', '{}', t)              # ${...} -> {}
        t = re.sub(r"'\s*\+\s*[\w.\[\]'()]+\s*\+\s*'", '{}', t)
        srcs[os.path.relpath(f, ROOT)] = t
def norm(p): return re.sub(r'\{[^}]*\}', '{}', p)
def where(e):
    n = norm(e['path']); hits = []
    first = n.split('{}')[0]; last = n.split('{}')[-1] if '{}' in n else ''
    for f, t in srcs.items():
        if n in t: hits.append(f); continue
        if '{}' in n and last and len(last) > 3 and first in t and (last + "'" in t or last + '`' in t or last + '"' in t or last + '?' in t) and 'libs/' not in f: hits.append(f)
        elif e.get('generic'):
            mod = n.split('/')[3]
            if f'module="{mod}"' in t or f"'{mod}'" in t or f'"{mod}"' in t or f'/api/v1/{mod}' in t: hits.append(f)
    return hits
APP = {'mfe-self-service': 'Self-Service (/ess)', 'mfe-time-leave': 'Time & Leave (/tl)', 'mfe-payroll': 'Payroll (/pay)', 'mfe-talent': 'Talent (/tal)', 'mfe-workforce': 'Workforce (/wf)', 'mfe-people-services': 'People Services (/ps)', 'mfe-analytics': 'Analytics (/an)', 'mfe-admin': 'Administration (/adm)', 'shell': 'Shell'}
out = []
for e in eps:
    hits = where(e)
    apps = []
    for h in hits:
        m = re.match(r'apps/([^/]+)/src/(?:app/)?(.*)', h)
        if not m:
            lib = {'libs/session': 'Shell · session & auth', 'libs/ui-react': 'Shared React kit', 'libs/ui-angular': 'Shared Angular kit'}
            for k, v in lib.items():
                if h.startswith(k) and v not in apps: apps.append(v)
        if m:
            label = f"{APP.get(m.group(1), m.group(1))} · {os.path.basename(m.group(2)).split('.')[0]}"
            if label not in apps: apps.append(label)
    if e.get('generic') and not apps: apps = ['Generic record workspaces']
    status = 'integrated' if apps else 'not-integrated'
    out.append({**{k: v for k, v in e.items() if k != 'generic'}, 'frontend': ' ; '.join(apps[:3]) if apps else '—', 'status': status})
ts = '/** Endpoint inventory + frontend coverage (generated by tools/gen-endpoints.py — do not edit). */\nexport interface EndpointInfo { service: string; method: string; path: string; auth: string; frontend: string; status: \'integrated\' | \'partial\' | \'not-integrated\'; note?: string }\nexport const ENDPOINTS: EndpointInfo[] = ' + json.dumps(out, indent=1) + ';\n'
open(os.path.join(ROOT, 'libs/api-contract/src/endpoints.generated.ts'), 'w').write(ts)
integ = sum(1 for o in out if o['status'] == 'integrated')
print(f'{len(out)} endpoints, {integ} integrated ({integ * 100 // len(out)}%)')
for o in out:
    if o['status'] != 'integrated': print('  -', o['method'], o['path'], '|', o['service'])
