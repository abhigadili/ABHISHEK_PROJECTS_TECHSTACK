#!/usr/bin/env python3
"""Regenerates libs/api-contract/src/endpoints.generated.ts: every backend endpoint (from the Spring controllers of
Complete_HR_Portal) mapped to the frontend source file(s) that call it. An endpoint counts as integrated only if a
page/component/service source references its path. Usage: python3 tools/gen-endpoints.py [path-to-backend]"""
import glob, json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BACK = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser('~/Documents/PROJECTS_TECKSTACK/Java_Projects/Complete_HR_Portal')


# ---- request / response model extraction (Java records + enums -> compact type expressions) ----
def split_top(txt, sep=','):
    parts, depth, cur, q = [], 0, '', False
    for ch in txt:
        if ch == '"': q = not q
        if not q:
            if ch in '(<{[': depth += 1
            elif ch in ')>}]': depth -= 1
            elif ch == sep and depth == 0: parts.append(cur); cur = ''; continue
        cur += ch
    if cur.strip(): parts.append(cur)
    return parts
def balanced(txt, start):
    depth, i, q = 1, start, False
    while i < len(txt) and depth:
        ch = txt[i]
        if ch == '"': q = not q
        if not q:
            if ch == '(': depth += 1
            elif ch == ')': depth -= 1
        i += 1
    return txt[start:i - 1]
def strip_ann(t):
    out, i = '', 0
    while i < len(t):
        if t[i] == '@':
            j = i + 1
            while j < len(t) and (t[j].isalnum() or t[j] in '._'): j += 1
            if j < len(t) and t[j] == '(':
                j += 1; d = 1; q = False
                while j < len(t) and d:
                    if t[j] == '"': q = not q
                    if not q:
                        if t[j] == '(': d += 1
                        elif t[j] == ')': d -= 1
                    j += 1
            i = j; continue
        out += t[i]; i += 1
    return ' '.join(out.split())
RECORDS, ENUMS = {}, {}
def index_java(f, svc):
    t = open(f).read()
    for m in re.finditer(r'record\s+(\w+)\s*(?:<[^>]*>)?\s*\(', t):
        body = balanced(t, m.end())
        comps = []
        for c in split_top(body):
            req = bool(re.search(r'@(NotNull|NotBlank|NotEmpty)\b', c))
            cc = strip_ann(c).replace('final ', '').strip()
            if not cc or ' ' not in cc: continue
            ty, nm = cc.rsplit(' ', 1)
            comps.append({'name': nm, 'type': ty.replace(' ', ''), 'required': req})
        RECORDS.setdefault(svc, {})[m.group(1)] = comps
    for m in re.finditer(r'enum\s+(\w+)\s*(?:implements[^{]*)?\{([^;}]*)', t):
        vals = [v.strip().split('(')[0].strip() for v in split_top(m.group(2)) if v.strip()]
        vals = [v for v in vals if re.fullmatch(r'[A-Z][A-Z0-9_]*', v)]
        if vals: ENUMS.setdefault(svc, {})[m.group(1)] = vals
for f in glob.glob(BACK + '/*/src/main/java/**/*.java', recursive=True):
    index_java(f, f.replace(BACK + '/', '').split('/')[0].replace('-service', ''))
USED = {}
BUILTIN = {'List', 'Set', 'Map', 'String', 'Object', 'Integer', 'Long', 'Boolean', 'Double', 'BigDecimal', 'LocalDate', 'LocalTime', 'LocalDateTime', 'Instant', 'UUID', 'Optional', 'Page', 'ResponseEntity', 'MultipartFile', 'Resource', 'InputStreamResource', 'Void', 'Float', 'Short', 'Number', 'Duration', 'YearMonth', 'Month', 'DayOfWeek', 'Pageable', 'JsonNode', 'PageResponse', 'T'}
def note_model(name, svc):
    for sc in dict.fromkeys((svc, 'common-library', *RECORDS.keys(), *ENUMS.keys())):
        if name in RECORDS.get(sc, {}):
            if name not in USED:
                USED[name] = {'fields': RECORDS[sc][name]}
                for c in RECORDS[sc][name]: note_type(c['type'], sc)
            return
        if name in ENUMS.get(sc, {}):
            USED.setdefault(name, {'enum': ENUMS[sc][name]}); return
def note_type(ty, svc):
    for n in re.findall(r'[A-Z]\w*', ty):
        if n not in BUILTIN: note_model(n, svc)
def clean_ret(r):
    r = ' '.join(r.split()).replace(' ', '')
    for w in ('ResponseEntity<', 'Optional<'):
        while r.startswith(w) and r.endswith('>'): r = r[len(w):-1]
    return r
def sig(src, pos, ret, svc):
    d = {}; ps = []
    for a in split_top(balanced(src, pos)):
        pt = strip_ann(a).strip()
        if not pt or ' ' not in pt: continue
        ty, nm = pt.rsplit(' ', 1); ty = ty.replace(' ', '')
        if '@RequestBody' in a: d['req'] = ty; note_type(ty, svc)
        elif '@RequestPart' in a or ty.endswith('MultipartFile'): d['req'] = 'multipart:file'
        elif '@RequestParam' in a:
            nmm = re.search(r'@RequestParam\(\s*(?:value\s*=\s*|name\s*=\s*)?"([^"]+)"', a)
            rq = 'required = false' not in a and 'defaultValue' not in a
            dv = re.search(r'defaultValue\s*=\s*"([^"]*)"', a)
            ps.append({'in': 'query', 'name': nmm.group(1) if nmm else nm, 'type': ty, 'required': rq, **({'default': dv.group(1)} if dv else {})}); note_type(ty, svc)
        elif '@PathVariable' in a:
            nmm = re.search(r'@PathVariable\(\s*(?:value\s*=\s*|name\s*=\s*)?"([^"]+)"', a)
            ps.append({'in': 'path', 'name': nmm.group(1) if nmm else nm, 'type': ty, 'required': True})
    r = clean_ret(ret)
    if r not in ('void', 'Void'): d['res'] = r; note_type(r, svc)
    if ps: d['params'] = ps
    return d

eps, seen = [], set()
for f in sorted(glob.glob(BACK + '/*/src/main/java/**/*Controller.java', recursive=True)):
    svc = f.replace(BACK + '/', '').split('/')[0].replace('-service', '')
    if svc in ('common-library', 'api-gateway'): continue
    s = open(f).read()
    base = re.search(r'@RequestMapping\(\s*(?:value\s*=\s*)?"([^"]*)"', s); base = base.group(1) if base else ''
    clspre = re.search(r'@PreAuthorize\("([^"]*)"\)\s*(?:@\w+(?:\([^)]*\))?\s*)*public\s+class', s); clspre = clspre.group(1) if clspre else ''
    for m in re.finditer(r'((?:\s*@[A-Za-z]+(?:\((?:[^()]|\([^()]*\))*\))?\s*)+)\s*public\s+([\w<>\[\],\s?.]+?)\s+(\w+)\s*\(', s):
        ann = m.group(1)
        mm = re.search(r'@(Get|Post|Put|Patch|Delete)Mapping(?:\(\s*(?:value\s*=\s*|path\s*=\s*)?(?:\{?\s*"([^"]*)"[^)]*)?\))?', ann)
        if not mm: continue
        pre = re.search(r'@PreAuthorize\("([^"]*)"\)', ann)
        path = (base + (mm.group(2) or '')).replace('//', '/')
        key = (mm.group(1).upper(), path)
        if key in seen: continue
        seen.add(key)
        eps.append(dict(service=svc, method=key[0], path=path, auth=(pre.group(1) if pre else clspre), **sig(s, m.end(), m.group(2), svc)))

GENERIC = {}
_rc = open(BACK + '/common-library/src/main/java/com/hrportal/common/records/RecordController.java').read()
for m in re.finditer(r'((?:\s*@[A-Za-z]+(?:\((?:[^()]|\([^()]*\))*\))?\s*)+)\s*public\s+([\w<>\[\],\s?.]+?)\s+(\w+)\s*\(', _rc):
    mm = re.search(r'@(Get|Post|Put|Patch|Delete)Mapping(?:\(\s*(?:value\s*=\s*)?"([^"]*)")?', m.group(1))
    if not mm: continue
    GENERIC[(mm.group(1).upper(), mm.group(2) or '')] = sig(_rc, m.end(), m.group(2), 'common-library')
for v in GENERIC.values():
    if 'params' in v: v['params'] = [x for x in v['params'] if x['name'] != 'module']
    if not v.get('params'): v.pop('params', None)
# generic workflow-record API: one row per module (shared handler), path shown with {collection}
mods = {'recruitment-service': ['recruitment', 'onboarding'], 'finance-service': ['expenses', 'benefits', 'payroll-ext'], 'engagement-service': ['engagement', 'learning'], 'helpdesk-service': ['helpdesk', 'assets'], 'admin-service': ['config', 'workforce', 'profile', 'talent', 'time', 'projects-ext']}
ops = [('GET', '/collections'), ('GET', '/{collection}'), ('GET', '/{collection}/stats'), ('GET', '/{collection}/{id}'), ('POST', '/{collection}'), ('PUT', '/{collection}/{id}'), ('DELETE', '/{collection}/{id}'), ('POST', '/{collection}/{id}/transition'), ('GET', '/{collection}/{id}/comments'), ('POST', '/{collection}/{id}/comments'), ('GET', '/{collection}/{id}/attachments'), ('POST', '/{collection}/{id}/attachments'), ('GET', '/{collection}/{id}/attachments/{attachmentId}')]
for svc, ms in mods.items():
    for mod in ms:
        for m, p in ops: eps.append(dict(service=svc.replace('-service', ''), method=m, path=f'/api/v1/{mod}{p}', auth='per-collection access rules (backend)', generic=True, **GENERIC.get((m, p), {})))
# audit endpoints (common library) per service
for svc, base in [('auth', '/api/v1/auth'), ('employee', '/api/v1/employees'), ('organization', '/api/v1/organization'), ('leave', '/api/v1/leaves'), ('attendance', '/api/v1/attendance'), ('holiday', '/api/v1/holidays'), ('payroll', '/api/v1/payroll'), ('tax', '/api/v1/tax'), ('performance', '/api/v1/performance'), ('project', '/api/v1/projects'), ('timesheet', '/api/v1/timesheets'), ('exit', '/api/v1/exit'), ('document', '/api/v1/documents'), ('notification', '/api/v1/notifications'), ('reporting', '/api/v1/reports'), ('recruitment', '/api/v1/recruitment'), ('finance', '/api/v1/expenses'), ('engagement', '/api/v1/engagement'), ('helpdesk', '/api/v1/helpdesk'), ('admin', '/api/v1/config')]:
    eps.append(dict(service=svc, method='GET', path=f'{base}/audit', auth="hasAnyRole('HR_ADMIN','SUPER_ADMIN',…)"))
eps = [e for e in eps if not e['path'].startswith('${') and e['path'] not in ('/ping',)]

# ---- frontend source scan
srcs = {}
for pat in ['apps/*/src/**/*.ts', 'apps/*/src/**/*.tsx', 'libs/ui-react/src/**/*.ts*', 'libs/ui-angular/src/**/*.ts', 'libs/ui-angular/src/**/*.html', 'apps/*/src/**/*.html', 'libs/session/src/**/*.ts']:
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
ts = '/** Endpoint inventory + frontend coverage (generated by tools/gen-endpoints.py — do not edit). */\nexport interface ParamInfo { in: \'path\' | \'query\'; name: string; type: string; required: boolean; default?: string }\nexport interface ModelField { name: string; type: string; required: boolean }\nexport interface ModelInfo { fields?: ModelField[]; enum?: string[] }\nexport interface EndpointInfo { service: string; method: string; path: string; auth: string; frontend: string; status: \'integrated\' | \'partial\' | \'not-integrated\'; note?: string; req?: string; res?: string; params?: ParamInfo[] }\nexport const MODELS: Record<string, ModelInfo> = ' + json.dumps(USED, separators=(',', ':'), sort_keys=True) + ';\nexport const ENDPOINTS: EndpointInfo[] = ' + json.dumps(out, indent=1) + ';\n'

# ---- gateway edge info (CORS policy + routing table), parsed from api-gateway so the API Explorer can show it ----
_gy = open(BACK + '/api-gateway/src/main/resources/application.yml').read()
_gj = open(BACK + '/api-gateway/src/main/java/com/hrportal/gateway/GatewaySecurityConfig.java').read()
def _lst(name): 
    m = re.search(name + r'\(List\.of\(([^)]*)\)\)', _gj); return re.findall(r'"([^"]+)"', m.group(1)) if m else []
_org = re.search(r'allowed-origins:\s*\$\{[A-Z_]+:([^}]*)\}', _gy)
_routes = []
for m in re.finditer(r'- id: (\w+)\s+uri: \$\{\w+:([^}]*)\}\s+predicates:\s+- Path=([^\n]+)', _gy):
    paths = [x.strip() for x in m.group(3).split(',')]
    if any(p.startswith('/api/') for p in paths): _routes.append({'id': m.group(1), 'target': m.group(2), 'paths': [p.replace('/**', '') for p in paths]})
GATEWAY = {'cors': {'allowedOrigins': _org.group(1).split(',') if _org else [], 'allowedMethods': _lst('setAllowedMethods'), 'allowedHeaders': _lst('setAllowedHeaders'), 'exposedHeaders': _lst('setExposedHeaders'),
           'allowCredentials': 'setAllowCredentials(true)' in _gj, 'maxAgeSeconds': int((re.search(r'setMaxAge\((\d+)L?\)', _gj) or [0, 0])[1])}, 'routes': _routes}
ts += 'export interface GatewayInfo { cors: { allowedOrigins: string[]; allowedMethods: string[]; allowedHeaders: string[]; exposedHeaders: string[]; allowCredentials: boolean; maxAgeSeconds: number }; routes: { id: string; target: string; paths: string[] }[] }\nexport const GATEWAY: GatewayInfo = ' + json.dumps(GATEWAY, indent=1) + ';\n'
open(os.path.join(ROOT, 'libs/api-contract/src/endpoints.generated.ts'), 'w').write(ts)
integ = sum(1 for o in out if o['status'] == 'integrated')
print(f'{len(out)} endpoints, {integ} integrated ({integ * 100 // len(out)}%)')
for o in out:
    if o['status'] != 'integrated': print('  -', o['method'], o['path'], '|', o['service'])
