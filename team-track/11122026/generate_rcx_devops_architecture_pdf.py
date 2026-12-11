#!/usr/bin/env python3
"""
RCX DevOps — Full Architecture PDF Generator
=============================================
Generates a comprehensive architecture guide for the rcx/rcx-devops repository.
Covers every file, directory, purpose, cross-references, and the full RCX ecosystem.

Output : /home/agadili/rcx-devops-full-architecture.pdf
Theme  : /home/agadili/rcx/middleware/claude-prompts/pdf_theme/rcx_pdf_theme.py
Sample : BP_Sample.pdf style (dark navy cover, blue-bar sections, callouts, tables)

Run:
    cd /home/agadili
    python3 generate_rcx_devops_architecture_pdf.py
"""

import sys, os
sys.path.insert(0, '/home/agadili/rcx/middleware/claude-prompts/pdf_theme')
from rcx_pdf_theme import (
    RcxPdfDoc, sp, pb,
    cover_page, section_header, callout_box,
    tech_card_grid, two_col_cards, step_list,
    file_table, api_table, code_block, two_col_code,
    arch_flow_row, diagram_card, badge_pills_row,
    check_list, wide_table,
    C_NAVY, C_BLUE, C_TEAL, C_TEAL_DARK, C_PINK,
    C_ORANGE, C_PURPLE, C_BROWN, C_GREEN, C_RED,
    C_MUTED, C_GREY_LIGHT, C_WHITE, C_BLACK,
    ST, CW, PW, PH, L_MARGIN, R_MARGIN, T_MARGIN, B_MARGIN,
)
from reportlab.platypus import (
    Paragraph, Spacer, Table, TableStyle, PageBreak,
    NextPageTemplate, BaseDocTemplate, Frame, PageTemplate,
)
from reportlab.lib import colors
from reportlab.lib.units import cm

OUTPUT  = '/home/agadili/rcx-devops-full-architecture.pdf'
SERVICE = 'RCX DevOps'


# ─── Custom RcxPdfDoc so cover shows "OPS" in the circle ──────────────────────
class DevOpsPdfDoc(RcxPdfDoc):
    def build(self):
        sn = self.service_name

        def _cover_bg(canv, doc):
            canv.saveState()
            canv.setFillColor(colors.HexColor("#0D1B35"))
            canv.rect(0, 0, PW, PH, fill=1, stroke=0)
            canv.setFillColor(colors.HexColor("#1B2A4A"))
            canv.rect(0, PH * 0.82, PW, PH * 0.18, fill=1, stroke=0)
            cx, cy = PW / 2, PH * 0.655
            canv.setFillColor(colors.HexColor("#1565C0"))
            canv.circle(cx, cy, 34, fill=1, stroke=0)
            canv.setFillColor(colors.HexColor("#0D47A1"))
            canv.circle(cx, cy, 26, fill=1, stroke=0)
            canv.setFillColor(colors.white)
            canv.setFont('Helvetica-Bold', 11)
            canv.drawCentredString(cx, cy - 5, 'OPS')
            canv.restoreState()

        def _content_bg(canv, doc):
            canv.saveState()
            canv.setStrokeColor(colors.HexColor("#E0E0E0"))
            canv.setLineWidth(0.5)
            canv.line(L_MARGIN, 1.3 * cm, PW - R_MARGIN, 1.3 * cm)
            canv.setFont('Helvetica', 8)
            canv.setFillColor(colors.HexColor("#757575"))
            canv.drawString(L_MARGIN, 0.8 * cm, sn + '  —  Architecture & Reference Guide')
            canv.drawRightString(PW - R_MARGIN, 0.8 * cm, f'Page {doc.page}')
            canv.restoreState()

        cover_frame   = Frame(L_MARGIN, B_MARGIN, CW, PH - T_MARGIN - B_MARGIN, id='cover')
        content_frame = Frame(L_MARGIN, B_MARGIN + 0.8*cm, CW,
                              PH - T_MARGIN - B_MARGIN - 0.8*cm, id='content')
        cover_tpl   = PageTemplate(id='Cover', frames=[cover_frame],   onPage=_cover_bg)
        content_tpl = PageTemplate(id='Later', frames=[content_frame], onPage=_content_bg)

        bdoc = BaseDocTemplate(
            self.output_path,
            pagesize=(PW, PH),
            leftMargin=L_MARGIN, rightMargin=R_MARGIN,
            topMargin=T_MARGIN,  bottomMargin=B_MARGIN,
            title=sn + ' — Architecture & Reference Guide',
            author='RCX Engineering',
        )
        bdoc.addPageTemplates([cover_tpl, content_tpl])

        full_story = [NextPageTemplate('Cover')] + self.story
        switched   = False
        final_story = []
        for item in full_story:
            if not switched and isinstance(item, PageBreak):
                final_story.append(NextPageTemplate('Later'))
                switched = True
            final_story.append(item)

        bdoc.build(final_story)
        size_kb = os.path.getsize(self.output_path) // 1024
        print(f"✅ PDF generated : {self.output_path}")
        print(f"   File size     : {size_kb} KB")


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 1 — Cover
# ══════════════════════════════════════════════════════════════════════════════
def pg_cover():
    return cover_page(
        title='RCX DevOps',
        subtitle='Full Architecture, File Reference & Ecosystem Guide',
        badges=[
            'Docker', 'Docker Compose', 'AWS ECS', 'CloudFormation',
            'Jenkins CI/CD', 'MongoDB', 'Kafka', 'Ansible',
        ],
        description=(
            'A complete reference guide for the rcx-devops repository — covering every file '
            'and directory, its purpose, what happens when each setting is changed, '
            'all AWS infrastructure, CI/CD pipeline design, release management, '
            'and cross-references to the broader RCX platform ecosystem.'
        ),
        toc=[
            ('S1',  'Repository Overview — vision, goals, structure'),
            ('S2',  'Root Files — README, .gitignore, .claude/'),
            ('S3',  'data/ — MongoDB backup & restore utilities'),
            ('S4',  'docker/ — Local development Docker Compose stack'),
            ('S5',  'docker/build/ — All 73 service containers explained'),
            ('S6',  'docs/ — All 26 documentation files'),
            ('S7',  'infrastructure/ — AWS provisioning & operations'),
            ('S8',  'CI/CD Pipeline Design — Jenkins, SBI, branches'),
            ('S9',  'Release Management — versioning, branching, artifacts'),
            ('S10', 'SSL & Security — Kafka SSL, MongoDB SSL'),
            ('S11', 'Cross-References — how other RCX projects use rcx-devops'),
            ('S12', 'Full RCX Ecosystem Map'),
        ],
        date_str='April 2026  ·  For internal knowledge sharing',
    ) + [pb()]


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 2 — Repository Overview
# ══════════════════════════════════════════════════════════════════════════════
def pg_overview():
    story = []
    story += [section_header('Repository Overview', 'What rcx-devops is and why it exists'), sp(14)]

    story.append(callout_box(
        'rcx-devops is the central DevOps hub for the entire RCX Loyalty platform. '
        'It owns everything needed to build, run, test, and deploy the RCX microservice '
        'stack — from a developer\'s local laptop all the way to AWS production clusters. '
        'Think of it as the "control room" that connects all other RCX repositories.',
        prefix='What is rcx-devops?',
        style='navy',
    ))
    story.append(sp(14))

    story.append(diagram_card([
        arch_flow_row([
            {'label': 'Developer Laptop',   'sublabel': 'VirtualBox / Vagrant', 'color': C_NAVY},
            {'label': 'rcx-devops',         'sublabel': 'Docker Compose + Scripts', 'color': C_BLUE},
            {'label': 'Jenkins CI/CD',      'sublabel': 'Multi-branch Pipelines', 'color': C_TEAL},
        ]),
        sp(8),
        arch_flow_row([
            {'label': 'AWS CloudFormation', 'sublabel': 'Stack provisioning', 'color': C_PURPLE},
            {'label': 'AWS ECS',            'sublabel': 'Container orchestration', 'color': C_ORANGE},
            {'label': 'Production Cluster', 'sublabel': 'Multi-tenant / Dedicated', 'color': C_GREEN},
        ]),
    ]))
    story.append(sp(14))

    story.append(two_col_cards(
        left={
            'title': 'Functional Goals',
            'color': C_BLUE,
            'items': [
                'Automated provisioning of developer workstations',
                'Automated CI/CD infrastructure per service (Jenkins, GitHub)',
                'Automated provisioning of AWS microservice environments',
                'Common end-to-end Docker image hierarchy',
                'Zero-downtime deployments and rolling upgrades',
                'Centralized SSL certificate management',
            ],
        },
        right={
            'title': 'Repository Stats',
            'color': C_TEAL,
            'items': [
                'Git branch: develop (primary active branch)',
                '9 top-level directories',
                '73 Docker service build contexts',
                '26 Markdown documentation files',
                '100+ infrastructure CloudFormation templates',
                '20+ operational control scripts',
            ],
        },
    ))
    story.append(sp(14))

    story.append(section_header('Top-Level Directory Structure', 'Every directory at a glance'))
    story.append(sp(10))
    story.append(wide_table(
        headers=['Directory', 'Purpose', 'Key Contents'],
        rows=[
            ['.claude/',       'Claude Code configuration',
             'settings.local.json — git operation permissions'],
            ['data/',          'MongoDB data backup/restore',
             'save, load, re-enum scripts + README'],
            ['db/',            'MongoDB data storage (local dev)',
             'WiredTiger binary files — NOT committed to git'],
            ['docker/',        'Local dev Docker Compose stack',
             '6 compose files + 73 build/ service subdirs + bin/'],
            ['docs/',          'DevOps documentation',
             '26 markdown guides: setup, pipeline, SSL, sharding'],
            ['infrastructure/', 'AWS provisioning & operations',
             'devops/, multi-tenant/, shardtest/, scripts/, tools/'],
            ['.gitignore',     'Version control exclusions',
             'db/ data, node_modules, secrets, temp files'],
            ['README.md',      'Master documentation index',
             'Links to all guides, AWS provisioning, auth docs'],
        ],
        col_widths=[3.5*cm, 5.0*cm, CW - 3.5*cm - 5.0*cm],
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 3 — Root Files
# ══════════════════════════════════════════════════════════════════════════════
def pg_root_files():
    story = []
    story += [section_header('Root-Level Files', 'What each root file does and what happens when you change it'), sp(14)]

    story += step_list([
        {
            'num': 1,
            'title': 'README.md — Master Documentation Index',
            'body': (
                'The entry point for the entire repository. Lists all guides under four '
                'categories: Vision, Builds/Release Management, Local Development Guides, '
                'and AWS Provisioning. All links point to the develop branch on GitHub. '
                'If you add a new guide, add a link here so others can discover it. '
                'Changing this file has no runtime impact — it is documentation only.'
            ),
            'code': 'rcx-devops/README.md',
        },
        {
            'num': 2,
            'title': '.gitignore — Version Control Exclusions',
            'body': (
                'Prevents sensitive or generated files from being committed: the db/ '
                'directory (MongoDB data), node_modules, .env files, and build artifacts. '
                'If a file is accidentally committed despite being in .gitignore, you must '
                'use git rm --cached to remove it from tracking. Never remove the db/ entry '
                '— committing MongoDB WiredTiger binary files would bloat the repo by gigabytes.'
            ),
            'code': 'rcx-devops/.gitignore',
        },
        {
            'num': 3,
            'title': '.claude/settings.local.json — Claude Code Permissions',
            'body': (
                'Configures which shell commands Claude Code (AI assistant) is allowed to '
                'run automatically without user confirmation in this project. Currently '
                'grants permissions for git operations (git add, commit, push, status, diff, '
                'log, checkout, pull, branch). If you remove a permission here, Claude Code '
                'will prompt you before running that command. If you add a new command type '
                'Claude should run automatically, add it here.'
            ),
            'code': 'rcx-devops/.claude/settings.local.json',
        },
    ])

    story.append(sp(10))
    story.append(callout_box(
        'The README.md intentionally links to GitHub URLs (not local paths) so that the '
        'links work for anyone reading the file on GitHub.com. Never change these to '
        'relative paths — they would break for readers on GitHub.',
        prefix='Important:',
        style='orange',
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 4 — data/ directory
# ══════════════════════════════════════════════════════════════════════════════
def pg_data_dir():
    story = []
    story += [section_header('data/ Directory', 'MongoDB backup and restore utilities for test data management'), sp(14)]

    story.append(callout_box(
        'The data/ directory contains shell scripts to save and restore MongoDB data sets '
        'for local development and testing. All actual data is stored OUTSIDE the '
        'rcx-devops repo under ~/demo on the developer\'s machine, so it is never '
        'accidentally committed to git.',
        prefix='Design principle:',
        style='blue',
    ))
    story.append(sp(12))

    story.append(file_table([
        {'file': 'data/README.md',       'layer': 'Documentation', 'layer_color': C_BLUE,
         'role': 'Step-by-step instructions for save/load scripts, tar/gzip transfer format'},
        {'file': 'data/save',            'layer': 'Script',        'layer_color': C_GREEN,
         'role': 'Backup MongoDB to ~/demo folder. Usage: ./save <name> or ./save <name> -c=<collection> -d=<db>'},
        {'file': 'data/load',            'layer': 'Script',        'layer_color': C_GREEN,
         'role': 'Restore MongoDB from ~/demo folder. Supports --drop flag to drop collections before restore'},
        {'file': 'data/re-enum',         'layer': 'Script',        'layer_color': C_TEAL,
         'role': 'Re-enumeration utility for refreshing enumeration collections after a data restore'},
        {'file': 'data/mongo',           'layer': 'Reference',     'layer_color': C_NAVY,
         'role': 'MongoDB data directory reference (symlinked or config file pointing to live DB)'},
        {'file': 'data/environment.env', 'layer': 'Config',        'layer_color': C_ORANGE,
         'role': 'Environment variables used by save/load scripts: DB host, port, credentials'},
    ]))
    story.append(sp(14))

    story.append(section_header('Data Workflow', 'How to save, share, and restore data sets'))
    story.append(sp(10))

    story.append(two_col_code(
        'Save entire database', [
            '# Navigate to data/ directory',
            'cd ~/rcx-devops/data',
            '',
            '# Save entire DB to ~/demo/saved-1/',
            './save saved-1',
            '',
            '# Save individual collection',
            './save enums -c=enums -d=test',
        ],
        'Load and transfer data', [
            '# Load with --drop (clears existing)',
            './load saved-1 --drop',
            '',
            '# Package for sharing (tar.gz)',
            'tar -cvzf data.tar.gz demo/saved-1/',
            '',
            '# Unpack on another machine',
            'tar -xvzf data.tar.gz',
        ],
    ))
    story.append(sp(12))

    story.append(callout_box(
        'The ~/demo directory must exist before running any save/load scripts. '
        'Create it once with: mkdir ~/demo. Data sets transferred as tar.gz files '
        'can be attached to Jira tickets or shared via Slack for reproducible test scenarios.',
        prefix='Setup requirement:',
        style='green',
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 5 — docker/ directory overview
# ══════════════════════════════════════════════════════════════════════════════
def pg_docker_dir():
    story = []
    story += [section_header('docker/ Directory', 'Local development Docker Compose stack for the entire RCX platform'), sp(14)]

    story.append(callout_box(
        'The docker/ directory is the heart of local development. It contains Docker Compose '
        'files that orchestrate the full RCX service stack on a developer\'s machine. '
        'The "comp" alias (short for docker-compose) is the primary tool developers use '
        'every day. The build/ subdirectory contains the Dockerfile and startup scripts '
        'for every single service in the platform (73 total).',
        prefix='What lives here:',
        style='navy',
    ))
    story.append(sp(12))

    story.append(file_table([
        {'file': 'docker/docker-compose.yml',       'layer': 'Primary Compose',  'layer_color': C_BLUE,
         'role': '574 lines. Single-node dev stack: CRUD API, UI, Kafka, MongoDB, Zookeeper, RabbitMQ. Main file used daily'},
        {'file': 'docker/docker-compose-multi.yml', 'layer': 'Multi-node',       'layer_color': C_TEAL,
         'role': '1492 lines. Multi-node configuration for load testing and performance validation with replica sets'},
        {'file': 'docker/backend.yml',              'layer': 'Compose Overlay',  'layer_color': C_NAVY,
         'role': 'Backend service definitions. Overlaid with docker-compose.yml for backend-only testing'},
        {'file': 'docker/backend-multi.yml',        'layer': 'Compose Overlay',  'layer_color': C_NAVY,
         'role': 'Multi-node backend definitions. Combines with docker-compose-multi.yml'},
        {'file': 'docker/dev.yml',                  'layer': 'Dev Overlay',      'layer_color': C_GREEN,
         'role': 'Development overrides: mounts live source code into running containers for hot-reload via nodemon'},
        {'file': 'docker/java-dev.yml',             'layer': 'Dev Overlay',      'layer_color': C_GREEN,
         'role': 'Java service development overrides — live edit for Spring Boot services'},
        {'file': 'docker/java-adapters.yml',        'layer': 'Compose Overlay',  'layer_color': C_TEAL,
         'role': 'Java SEI adapter services configuration (NEC, Digital, POS Conexxus)'},
        {'file': 'docker/local.yml',                'layer': 'Local VBox',       'layer_color': C_ORANGE,
         'role': 'VirtualBox-specific configuration with local networking and Samba share settings'},
        {'file': 'docker/elk.yml',                  'layer': 'Logging Stack',    'layer_color': C_PURPLE,
         'role': 'ELK stack: Elasticsearch, Logstash, Kibana — for centralized log aggregation in dev'},
        {'file': 'docker/apache-airflow.yml',       'layer': 'Data Pipeline',    'layer_color': C_BROWN,
         'role': 'Apache Airflow orchestration for ETL/data pipeline development and testing'},
        {'file': 'docker/db-backup.yml',            'layer': 'Utility',          'layer_color': C_MUTED,
         'role': 'Database backup service configuration for scheduled MongoDB backups'},
        {'file': 'docker/mep-single.yml',           'layer': 'Compose Overlay',  'layer_color': C_TEAL,
         'role': 'Single-node Member Event Publisher configuration overlay'},
        {'file': 'docker/pdi-standalone.yml',       'layer': 'Data Pipeline',    'layer_color': C_BROWN,
         'role': 'Pentaho Data Integration standalone service for ETL processing'},
        {'file': 'docker/.env',                     'layer': 'Secrets',          'layer_color': C_RED,
         'role': 'CRITICAL: NEXUS_USERNAME, NEXUS_PASSWORD, GIT_USERNAME, GIT_PASSWORD. NEVER commit this file'},
    ]))
    story.append(sp(14))

    story.append(section_header('Docker Compose Overlay Pattern', 'How compose files are combined'))
    story.append(sp(10))

    story.append(code_block([
        '# Single-node development (default)',
        'docker-compose -f docker-compose.yml up -d',
        '',
        '# Development with live-edit (nodemon hot-reload)',
        'docker-compose -f docker-compose.yml -f dev.yml up -d crud',
        '',
        '# Multi-node performance testing',
        'docker-compose -f docker-compose-multi.yml up -d',
        '',
        '# Backend only with single MongoDB',
        'docker-compose -f docker-compose.yml -f backend.yml up -d',
        '',
        '# Add ELK logging stack',
        'docker-compose -f docker-compose.yml -f elk.yml up -d',
    ], title='Common docker-compose usage patterns'))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 6 — docker/build/ services
# ══════════════════════════════════════════════════════════════════════════════
def pg_docker_build():
    story = []
    story += [section_header('docker/build/ — Service Container Definitions', 'All 73 service build contexts explained'), sp(14)]

    story.append(callout_box(
        'Every service in the RCX platform has its own subdirectory under docker/build/. '
        'Each contains a Dockerfile, an entry.sh (container startup script), and a '
        'wait.sh (health-check dependency waiter). These are the "blueprints" for '
        'every container that can run locally or in AWS ECS.',
        prefix='Structure pattern:',
        style='blue',
    ))
    story.append(sp(10))

    story.append(diagram_card([
        arch_flow_row([
            {'label': 'Dockerfile',   'sublabel': 'Image definition',     'color': C_NAVY},
            {'label': 'entry.sh',     'sublabel': 'Container startup',     'color': C_BLUE},
            {'label': 'wait.sh',      'sublabel': 'Dependency health',     'color': C_TEAL},
            {'label': 'config/',      'sublabel': 'Service-specific files', 'color': C_GREEN},
        ]),
    ]))
    story.append(sp(10))

    story.append(section_header('Core RCX API Services', ''))
    story.append(sp(8))
    story.append(wide_table(
        headers=['Service Directory', 'Docker-Compose Name', 'Source Repo', 'Description'],
        rows=[
            ['build/api/',          'api, crud, bi, handler, l2handler', 'rle-api',
             'RCX core API services: Processor, CRUD, Analytics, Activity Handlers'],
            ['build/ui/',           'ui',      'rle-ui',
             'React frontend application — served via Nginx'],
            ['build/mongo-shard/',  'mongo, mongors1n1, mongors2n1',  'N/A (MongoDB)',
             'MongoDB sharded cluster with 2 shards + router initialization scripts'],
            ['build/kafka-docker/', 'kafka',   'N/A (Kafka)',
             'Apache Kafka message broker with SSL support and topic initialization'],
            ['build/zk/',           'zk',      'N/A (Zookeeper)',
             'Apache Zookeeper — Kafka cluster coordination service'],
        ],
        col_widths=[4.0*cm, 4.5*cm, 3.5*cm, CW - 4.0*cm - 4.5*cm - 3.5*cm],
    ))
    story.append(sp(10))

    story.append(section_header('Java Microservices (40+ services)', ''))
    story.append(sp(8))
    story.append(wide_table(
        headers=['Service Directory', 'Purpose', 'Key Technology'],
        rows=[
            ['build/java-rcx-api-gateway/',          'API Gateway — routes external requests to internal services',    'Spring Boot + Zuul'],
            ['build/java-bp-middleware/',             'BP (Broker Platform) Middleware — POS integration layer',        'Spring Boot + Kafka'],
            ['build/java-middleware/',                'General RCX middleware layer',                                   'Spring Boot'],
            ['build/java-mep/',                       'Member Event Publisher — publishes member events to Kafka',      'Spring Integration'],
            ['build/java-ahr/',                       'Activity History Reader — serves activity history API',          'Spring Boot'],
            ['build/java-pos-conexxus-loyalty-adapter/', 'POS Conexxus loyalty protocol adapter',                     'Spring Boot'],
            ['build/java-nec/',                       'NEC POS system adapter',                                        'Spring Boot'],
            ['build/java-digital/',                   'Digital channel SEI adapter',                                   'Spring Boot'],
            ['build/java-wu-middleware/',              'Western Union MyWU middleware — WU loyalty integration',        'Spring Boot + Kafka'],
            ['build/java-sei-proxy/',                 'SEI (System Event Interface) proxy service',                    'Spring Boot'],
            ['build/java-sei-buffer-consumer/',       'SEI buffer consumer — processes buffered SEI events',           'Spring Kafka'],
            ['build/java-rcx-activity-handler/',      'Activity Handler — processes loyalty activity events',          'Spring Integration'],
        ],
        col_widths=[5.5*cm, 8.0*cm, CW - 5.5*cm - 8.0*cm],
    ))
    story.append(sp(10))

    story.append(section_header('Infrastructure & Utility Services', ''))
    story.append(sp(8))
    story.append(wide_table(
        headers=['Service Directory', 'Purpose'],
        rows=[
            ['build/aws-control/',      'AWS CLI wrapper container — runs AWS commands without installing CLI on host'],
            ['build/elasticsearch/',    'Elasticsearch node for ELK logging stack (dev/test environment)'],
            ['build/filebeat/',         'Filebeat log shipper — forwards container logs to Elasticsearch'],
            ['build/verdaccio/',        'Private NPM registry proxy — caches packages and allows private npm packages'],
            ['build/nifi/',             'Apache NiFi data flow tool — visual ETL pipeline development'],
            ['build/pdi/',              'Pentaho Data Integration — ETL service for data transformations'],
            ['build/db-backup/',        'Scheduled MongoDB backup container'],
            ['build/fx-metadata/',      'FX (foreign exchange) metadata service'],
            ['build/reverse-proxy/',    'Nginx reverse proxy — routes incoming requests to correct services'],
            ['build/bp-reverse-proxy/', 'BP (Broker Platform) specific reverse proxy for POS client routing'],
            ['build/kafka-proxy/',      'Kafka protocol proxy — bridges external Kafka clients to internal broker'],
            ['build/openvpn/',          'OpenVPN server container for developer VPN access'],
        ],
        col_widths=[4.5*cm, CW - 4.5*cm],
    ))
    story.append(sp(10))

    story.append(section_header('SSL Certificates Location', 'Critical security assets'))
    story.append(sp(8))
    story.append(callout_box(
        'docker/build/api/ssl/ is the canonical location for all SSL/TLS certificates '
        'used in local development. It contains Kafka client certificates (.crt) for every '
        'service, MongoDB client certificates (PEM + JKS keystore format), and CA '
        'certificates for both Kafka and MongoDB. The standard password for all dev '
        'certificates is: rcxdev',
        prefix='SSL certs location:',
        style='orange',
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 7 — docker/build/ entry.sh and wait.sh pattern
# ══════════════════════════════════════════════════════════════════════════════
def pg_docker_scripts():
    story = []
    story += [section_header('Container Startup Scripts Pattern', 'How entry.sh and wait.sh work in every service'), sp(14)]

    story.append(two_col_code(
        'entry.sh — Container startup', [
            '#!/bin/bash',
            '# 1. Source environment variables',
            'source /etc/environment',
            '',
            '# 2. Check for node_modules (auto npm install)',
            'if [ ! -d node_modules ]; then',
            '  npm install',
            'fi',
            '',
            '# 3. Wait for dependencies',
            './wait.sh',
            '',
            '# 4. Start the service',
            'node index.js',
        ],
        'wait.sh — Health check waiter', [
            '#!/bin/bash',
            '# Wait for MongoDB to accept connections',
            'until mongo rcx-mongo:27017 \\',
            '      --eval "db.adminCommand(\'ping\')"',
            '      > /dev/null 2>&1; do',
            '  echo "Waiting for MongoDB..."',
            '  sleep 2',
            'done',
            '',
            '# Wait for Kafka',
            'until kafka-topics.sh \\',
            '  --list --zookeeper zk:2181 \\',
            '  > /dev/null 2>&1; do',
            '  echo "Waiting for Kafka..."',
            '  sleep 2',
            'done',
        ],
    ))
    story.append(sp(12))

    story.append(callout_box(
        'The wait.sh pattern ensures services start in the correct order even with '
        'docker-compose\'s depends_on only providing container-start ordering (not readiness). '
        'If a service fails to start, check if wait.sh is timing out waiting for a '
        'dependency — increase the timeout or check the dependency service logs.',
        prefix='Why wait.sh matters:',
        style='blue',
    ))
    story.append(sp(12))

    story.append(section_header('Live-Edit Development with dev.yml', ''))
    story.append(sp(10))
    story += step_list([
        {
            'num': 1,
            'title': 'Clone the service source code into rcx-code/',
            'body': 'Place the checked-out repo under /home/rcxdev/rcx-code/rle-api so it can be mounted into the container.',
            'code': 'git clone https://github.com/loyaltymethods/rle-api /home/rcxdev/rcx-code/rle-api',
        },
        {
            'num': 2,
            'title': 'Update the Procfile to use nodemon instead of node',
            'body': 'nodemon watches for file changes and restarts the process automatically — this is what enables hot-reload.',
            'code': 'echo "web: nodemon ./index.js" > /home/rcxdev/rcx-code/rle-api/bin/procfiles/crud-api.procfile',
        },
        {
            'num': 3,
            'title': 'Edit dev.yml to mount your local source into the container',
            'body': 'The volume mount replaces the code baked into the image with your live working copy. Changes on your laptop instantly appear in the container.',
            'code': 'docker/dev.yml  →  services: crud: volumes: - /home/rcxdev/rcx-code/rle-api:/home/rcx/rle-api',
        },
        {
            'num': 4,
            'title': 'Start the service with the dev overlay',
            'body': 'Use compdev alias which combines docker-compose.yml + dev.yml. The first start auto-runs npm install since node_modules is not in the volume.',
            'code': 'compdev up -d crud   (alias for: docker-compose -f docker-compose.yml -f dev.yml up -d crud)',
        },
    ])
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 8 — docs/ directory
# ══════════════════════════════════════════════════════════════════════════════
def pg_docs_dir():
    story = []
    story += [section_header('docs/ Directory', 'All 26 documentation files — purpose and content'), sp(14)]

    story.append(file_table([
        {'file': 'docs/devops-overview.md',     'layer': 'Setup Guide',     'layer_color': C_BLUE,
         'role': 'Local Docker workflow: goals, VirtualBox setup, building/running/entering containers, nodemon live-edit'},
        {'file': 'docs/devops-vision.md',       'layer': 'Strategy',        'layer_color': C_NAVY,
         'role': 'Strategic roadmap: dev provisioning, CI/CD provisioning, production deployment sub-goals'},
        {'file': 'docs/pipeline-design.md',     'layer': 'CI/CD Design',    'layer_color': C_TEAL,
         'role': 'Service Build Interface (SBI), Jenkins Multi-branch Pipelines, deployment jobs, PRIF/EDF metadata'},
        {'file': 'docs/release-management.md',  'layer': 'Release Process', 'layer_color': C_GREEN,
         'role': 'Git branching model (develop/qa/master), semantic versioning, image hierarchy, naming conventions'},
        {'file': 'docs/dev-setup.md',           'layer': 'Setup Guide',     'layer_color': C_BLUE,
         'role': 'Step-by-step Windows setup: VirtualBox 6.1.22, Vagrant 2.2.16, rcx-vagrant, AWS ECR login'},
        {'file': 'docs/sharding.md',            'layer': 'Database',        'layer_color': C_BROWN,
         'role': 'MongoDB sharding setup: comp/compsh aliases, bringing up sharded UI/backend, RoboMongo connections'},
        {'file': 'docs/kafka-ssl.md',           'layer': 'Security',        'layer_color': C_RED,
         'role': 'Configure Kafka client (KafkaTool) with SSL: host entries, cluster add, broker security settings'},
        {'file': 'docs/mongo-ssl.md',           'layer': 'Security',        'layer_color': C_RED,
         'role': 'MongoDB SSL/TLS configuration for local dev — certificates, connection strings, client setup'},
        {'file': 'docs/localDev-testing.md',    'layer': 'Testing',         'layer_color': C_PURPLE,
         'role': 'Local development testing strategies — how to run unit tests, integration tests, test data setup'},
        {'file': 'docs/jenkins-auth.md',        'layer': 'Auth',            'layer_color': C_ORANGE,
         'role': 'Jenkins credentials setup: AWS ECR credentials, GitHub tokens, Nexus credentials in Jenkins'},
        {'file': 'docs/redshift-auth.md',       'layer': 'Auth',            'layer_color': C_ORANGE,
         'role': 'Amazon Redshift authorization: IAM roles, user creation, schema permissions for analytics'},
        {'file': 'docs/rcx-devbox.md',          'layer': 'VM Image',        'layer_color': C_MUTED,
         'role': 'Development VirtualBox image release notes: Ubuntu 16.10, Samba shares, pre-installed tools'},
        {'file': 'docs/Build Life Cycle.xml',   'layer': 'Diagram',         'layer_color': C_TEAL,
         'role': 'draw.io XML diagram showing the build lifecycle: Products -> Services -> Repos -> Jenkins Jobs'},
        {'file': 'docs/Deployment Process',     'layer': 'Diagram',         'layer_color': C_TEAL,
         'role': 'Deployment workflow diagram showing the path from code commit to production deployment'},
        {'file': 'docs/images/',                'layer': 'Assets',          'layer_color': C_MUTED,
         'role': 'Screenshots and diagrams referenced by the markdown documentation files'},
    ]))
    story.append(sp(12))

    story.append(callout_box(
        'The docs/ directory contains guides, not enforced configurations. No service '
        'reads from docs/ at runtime. Changes here only affect human readers. '
        'However, the diagrams (Build Life Cycle.xml, Deployment Process) are living '
        'documents that should be updated whenever the pipeline or deployment process changes.',
        prefix='Runtime impact:',
        style='green',
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 9 — infrastructure/ overview
# ══════════════════════════════════════════════════════════════════════════════
def pg_infra_overview():
    story = []
    story += [section_header('infrastructure/ Directory', 'AWS provisioning, control scripts, and operational tooling'), sp(14)]

    story.append(callout_box(
        'The infrastructure/ directory contains everything needed to provision and operate '
        'the RCX platform in AWS. It is organized by environment type (devops, multi-tenant, '
        'shardtest) and by function (creation vs. control). Each environment has two '
        'sub-systems: creation/ for initial provisioning via CloudFormation, and control/ '
        'for ongoing operational management.',
        prefix='Organization principle:',
        style='navy',
    ))
    story.append(sp(12))

    story.append(diagram_card([
        arch_flow_row([
            {'label': 'devops/',        'sublabel': 'Dev AWS cluster',      'color': C_BLUE},
            {'label': 'multi-tenant/',  'sublabel': 'Shared dev/test/demo', 'color': C_TEAL},
            {'label': 'shardtest/',     'sublabel': 'Dedicated large clients', 'color': C_PURPLE},
            {'label': 'loadtest/',      'sublabel': 'Performance testing',  'color': C_ORANGE},
        ]),
        sp(8),
        arch_flow_row([
            {'label': 'creation/',      'sublabel': 'CloudFormation stacks', 'color': C_NAVY},
            {'label': 'control/',       'sublabel': 'Runtime management',   'color': C_GREEN},
            {'label': 'scripts/',       'sublabel': 'Operational automation', 'color': C_TEAL},
            {'label': 'tools/',         'sublabel': 'Backup, monitoring',   'color': C_BROWN},
        ]),
    ]))
    story.append(sp(12))

    story.append(wide_table(
        headers=['Subdirectory', 'Purpose', 'Key Files'],
        rows=[
            ['infrastructure/devops/',       'Development AWS environment',
             'creation/cloudformation/ (9 templates), control/ (10 scripts)'],
            ['infrastructure/multi-tenant/', 'Shared backend for dev/test/demo/small clients',
             'creation/, control/, rcf/ (Remote Config Framework)'],
            ['infrastructure/shardtest/',    'Dedicated cluster for high-volume large clients',
             'creation/, control/ — separate isolation from multi-tenant'],
            ['infrastructure/docker/',       'Production Docker services',
             'bp_reverse_proxy/, kafka-proxy/, openvpn/, txn-queuer/'],
            ['infrastructure/scripts/',      'Operational automation (20+ tools)',
             'config-ui/, opensearch_tls/, test-suite/, wiki-page/'],
            ['infrastructure/docs/',         'Stack configuration guides (100+ docs)',
             'stack_set/, Subnet-Architecture.md, CIDR-reservations.md'],
            ['infrastructure/jenkins/',      'Jenkins CI/CD configuration',
             'packer/ (AMI build), fleet/, dcf/ (Dynamic Config Framework)'],
            ['infrastructure/upgrades/',     'Version upgrade playbooks',
             'ansible-zookeeper/ — Ansible playbooks for Zookeeper 3.8.4 upgrades'],
            ['infrastructure/loadtest/',     'Performance testing infrastructure',
             'creation/, control/ for loadtest cluster'],
            ['infrastructure/tools/',        'Utility tools',
             'bundle-backup-s3/, cloudwatch-logs/, awslogs/'],
            ['infrastructure/iam/',          'AWS IAM policy management',
             'Python CLI for policy creation and assignment'],
            ['infrastructure/grafana/',      'Monitoring dashboards',
             'Grafana dashboard JSON definitions for RCX metrics'],
            ['infrastructure/kibana/',       'Log analytics dashboards',
             'Kibana dashboard/visualization configs for log analysis'],
            ['infrastructure/rcx-entry/',    'RCX Entry client deployment',
             'Client-specific deployment configs for RCX Entry'],
            ['infrastructure/sei/',          'SEI deployment configs',
             'System Event Interface service deployment'],
            ['infrastructure/wu/',           'Western Union deployment',
             'WU-specific infrastructure and deployment configs'],
            ['infrastructure/production/',   'Production-specific configs',
             'Production environment overrides and secrets (DO NOT modify without approval)'],
        ],
        col_widths=[5.0*cm, 5.0*cm, CW - 5.0*cm - 5.0*cm],
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 10 — infrastructure/devops/creation/ CloudFormation
# ══════════════════════════════════════════════════════════════════════════════
def pg_cloudformation():
    story = []
    story += [section_header('CloudFormation Templates', 'infrastructure/devops/creation/ — AWS stack provisioning'), sp(14)]

    story.append(callout_box(
        'CloudFormation templates define the entire AWS infrastructure as code. '
        'Each template provisions a specific layer of the stack. They must be applied '
        'in dependency order — VPC first, then IAM, then KMS, then the application stacks. '
        'NEVER manually modify resources created by these templates — always update the '
        'template and re-apply via CloudFormation to keep state consistent.',
        prefix='Critical rule:',
        style='orange',
    ))
    story.append(sp(12))

    story.append(file_table([
        {'file': 'creation/cloudformation/rcx-vpc.json',         'layer': 'Network',      'layer_color': C_BLUE,
         'role': 'Virtual Private Cloud: VPC CIDR, subnets, internet gateway, NAT gateway, route tables'},
        {'file': 'creation/cloudformation/rcx-iam.json',         'layer': 'Security',     'layer_color': C_RED,
         'role': 'IAM roles and policies: ECS task roles, EC2 instance profiles, Jenkins agent roles'},
        {'file': 'creation/cloudformation/rcx-kms.json',         'layer': 'Security',     'layer_color': C_RED,
         'role': 'AWS KMS encryption keys for EBS volumes, S3 buckets, and MongoDB data at rest'},
        {'file': 'creation/cloudformation/rcx-ecs.yaml',         'layer': 'Compute',      'layer_color': C_TEAL,
         'role': 'ECS cluster, launch configurations, auto-scaling groups, spot fleet for container compute'},
        {'file': 'creation/cloudformation/rcx-ecs-alb.yaml',     'layer': 'Network',      'layer_color': C_BLUE,
         'role': 'Application Load Balancer for ECS: listener rules, target groups, health checks, SSL cert'},
        {'file': 'creation/cloudformation/rcx-jenkins.json',     'layer': 'CI/CD',        'layer_color': C_PURPLE,
         'role': 'Jenkins master EC2 instance, security groups, EBS volumes, Elastic IP'},
        {'file': 'creation/cloudformation/rcx-nexus.yaml',       'layer': 'Artifacts',    'layer_color': C_PURPLE,
         'role': 'Nexus artifact repository server: EC2, security groups, S3 for backup'},
        {'file': 'creation/cloudformation/rcx-kafka.json',       'layer': 'Messaging',    'layer_color': C_BROWN,
         'role': 'Kafka cluster EC2 instances, EBS volumes, security groups, Zookeeper ensemble'},
        {'file': 'creation/cloudformation/rcx-database.json',    'layer': 'Database',     'layer_color': C_GREEN,
         'role': 'MongoDB replica set EC2 instances, EBS volumes (gp3/io1), security groups, backup IAM'},
        {'file': 'creation/cloudformation/rcx-infrastructure.yaml', 'layer': 'Master',    'layer_color': C_NAVY,
         'role': 'Master stack that references all other stacks — orchestrates full environment creation'},
        {'file': 'creation/cloudformation/rcx-base.yaml',        'layer': 'Foundation',   'layer_color': C_NAVY,
         'role': 'Base resources shared across all stacks: S3 buckets, SNS topics, Route53 hosted zone'},
        {'file': 'creation/cloudformation/rcx-environment.yaml', 'layer': 'Environment',  'layer_color': C_TEAL,
         'role': 'Environment-specific parameters: instance types, counts, CIDR ranges, domain names'},
        {'file': 'creation/kafka/',                               'layer': 'Kafka Init',   'layer_color': C_BROWN,
         'role': 'Post-creation Kafka initialization: topic creation scripts, partition/replication config'},
        {'file': 'creation/repo/',                               'layer': 'Docker Build',  'layer_color': C_TEAL,
         'role': 'Docker image creation utilities: push to ECR, tag images, create repositories'},
    ]))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 11 — infrastructure/devops/control/ scripts
# ══════════════════════════════════════════════════════════════════════════════
def pg_control_scripts():
    story = []
    story += [section_header('Infrastructure Control Scripts', 'infrastructure/devops/control/ — Runtime stack management'), sp(14)]

    story.append(callout_box(
        'The control/ scripts are operational tools that wrap the AWS CLI to manage '
        'a running RCX environment. They use ENVIRONMENT and PROFILE environment '
        'variables to target the correct AWS account and stack. '
        'All scripts source lib/functions.sh for shared AWS helper functions.',
        prefix='How to use:',
        style='blue',
    ))
    story.append(sp(10))

    story.append(code_block([
        '# Target a specific environment and AWS profile',
        'ENVIRONMENT=Test PROFILE=lm.aws.test ./goto jenkins',
        '',
        '# Scale UI service to 3 instances in Development',
        'ENVIRONMENT=Development ./set-service-count UI 3',
        '',
        '# Increase desired spot instances by 2',
        './set-desired-instances +2',
        '',
        '# Add your current IP to load balancer security groups',
        './add-me-to-lb',
    ], title='Control script usage examples'))
    story.append(sp(12))

    story.append(wide_table(
        headers=['Script', 'Purpose', 'Usage Pattern'],
        rows=[
            ['goto',                  'SSH to named instance (jenkins, nexus, db, kafka, admin, ecs)',
             'ENVIRONMENT=X PROFILE=Y ./goto <instance-type>'],
            ['set-desired-instances', 'Adjust ECS spot fleet desired capacity by delta or absolute value',
             './set-desired-instances +2  or  ./set-desired-instances 5'],
            ['set-max-instances',     'Set autoscaling group maximum instances',
             './set-max-instances 10'],
            ['set-min-instances',     'Set autoscaling group minimum instances',
             './set-min-instances 2'],
            ['set-service-count',     'Scale specific ECS service to N desired tasks',
             './set-service-count <ServiceName> <count>'],
            ['start-tasks',           'Start all ECS service tasks (bring up stopped services)',
             './start-tasks'],
            ['stop-tasks',            'Stop all ECS service tasks (bring down for maintenance)',
             './stop-tasks'],
            ['add-me-to-lb',          'Add developer\'s current public IP to load balancer security group',
             './add-me-to-lb  (reads IP from ipinfo.io)'],
            ['sftpgoto',              'SFTP file transfer to a named instance',
             './sftpgoto <instance> <local-file> <remote-path>'],
            ['lib/functions.sh',      'Shared AWS CLI wrapper functions imported by all other scripts',
             'source lib/functions.sh  (used internally)'],
        ],
        col_widths=[4.0*cm, 7.0*cm, CW - 4.0*cm - 7.0*cm],
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 12 — infrastructure/docker/ production services
# ══════════════════════════════════════════════════════════════════════════════
def pg_infra_docker():
    story = []
    story += [section_header('infrastructure/docker/ — Production Services', 'Production-specific Docker containers beyond the core stack'), sp(14)]

    story.append(file_table([
        {'file': 'infrastructure/docker/bp_reverse_proxy/', 'layer': 'Routing',    'layer_color': C_BLUE,
         'role': 'BP (Broker Platform) reverse proxy — routes POS terminal requests to correct BP middleware instance based on client ID'},
        {'file': 'infrastructure/docker/kafka-proxy/',      'layer': 'Messaging',  'layer_color': C_BROWN,
         'role': 'Kafka protocol proxy — allows external clients to connect to internal Kafka cluster via single public endpoint'},
        {'file': 'infrastructure/docker/openvpn/',          'layer': 'Network',    'layer_color': C_NAVY,
         'role': 'OpenVPN server — provides secure VPN access for developers connecting to AWS environments'},
        {'file': 'infrastructure/docker/ovpnsp/',           'layer': 'Network',    'layer_color': C_NAVY,
         'role': 'OpenVPN service pack — additional VPN configuration variant for specific network topologies'},
        {'file': 'infrastructure/docker/reverse-proxy/',    'layer': 'Routing',    'layer_color': C_BLUE,
         'role': 'General Nginx reverse proxy — routes external traffic to ECS services via ALB path rules'},
        {'file': 'infrastructure/docker/rle-api/',          'layer': 'Core API',   'layer_color': C_TEAL,
         'role': 'Production RCX API service container — production-optimized build without dev tooling'},
        {'file': 'infrastructure/docker/rle-ui/',           'layer': 'Frontend',   'layer_color': C_TEAL,
         'role': 'Production UI container — React build served via Nginx, with production environment config'},
        {'file': 'infrastructure/docker/txn-queuer/',       'layer': 'Transaction','layer_color': C_GREEN,
         'role': 'Transaction queuer service (Go-based) — buffers and queues high-volume transactions for batch processing'},
    ]))
    story.append(sp(12))

    story.append(callout_box(
        'Services in infrastructure/docker/ differ from docker/build/ in one key way: '
        'they are optimized for production AWS ECS deployment, not local development. '
        'They have no dev tools, no nodemon, no volume mounts. They pull from ECR rather '
        'than building locally. The txn-queuer is notably written in Go, unlike the '
        'Node.js and Java services that dominate the rest of the stack.',
        prefix='Production vs dev containers:',
        style='navy',
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 13 — CI/CD Pipeline Design
# ══════════════════════════════════════════════════════════════════════════════
def pg_cicd():
    story = []
    story += [section_header('CI/CD Pipeline Design', 'Service Build Interface, Jenkins, and the deployment metadata system'), sp(14)]

    story.append(diagram_card([
        arch_flow_row([
            {'label': 'GitHub Repo',     'sublabel': 'develop/qa/master', 'color': C_NAVY},
            {'label': 'Jenkins MBP',     'sublabel': 'Multi-branch Pipeline', 'color': C_BLUE},
            {'label': 'Docker Builder',  'sublabel': 'build.sh + test.sh', 'color': C_TEAL},
        ]),
        sp(8),
        arch_flow_row([
            {'label': 'Artifact',        'sublabel': 'JAR / npm / image', 'color': C_PURPLE},
            {'label': 'AWS ECR',         'sublabel': 'Container registry', 'color': C_ORANGE},
            {'label': 'ECS Deploy',      'sublabel': 'Rolling update', 'color': C_GREEN},
        ]),
    ]))
    story.append(sp(12))

    story.append(section_header('Service Build Interface (SBI)', 'The contract every service must implement'))
    story.append(sp(8))
    story.append(callout_box(
        'The SBI is a set of standard scripts in a SBI/ folder at the root of every '
        'GitHub repository. By enforcing a uniform interface, the Jenkins pipeline can '
        'treat all services identically — it just calls build.sh, test.sh, and dockerize.sh '
        'without knowing anything specific about the service.',
        prefix='Design principle:',
        style='blue',
    ))
    story.append(sp(10))
    story.append(wide_table(
        headers=['SBI File', 'Location', 'Purpose'],
        rows=[
            ['build.sh',            'SBI/build.sh',              'Build the service artifact (npm install + build, or mvn package)'],
            ['test.sh',             'SBI/test.sh',               'Execute unit tests for the service'],
            ['dockerize.sh',        'SBI/dockerize.sh',          'Build and tag Docker image, push to AWS ECR'],
            ['test-bed.yml',        'SBI/test-bed.yml',          'Docker Compose file defining the test environment with all service dependencies'],
            ['service-manifest.txt','SBI/service-manifest.txt',  'Lists all Service Names in this repo (e.g. crud-api:NODE, rcx-bi-etl:PDI)'],
        ],
        col_widths=[3.5*cm, 4.5*cm, CW - 3.5*cm - 4.5*cm],
    ))
    story.append(sp(12))

    story.append(section_header('Deployment Metadata (rcx-deploy repo)', ''))
    story.append(sp(10))

    story.append(two_col_cards(
        left={
            'title': 'PRIF — Platform Release Inventory File',
            'color': C_NAVY,
            'items': [
                'YAML file per release: release-1.0.0.yaml',
                'Lists all certified service versions in that release',
                'e.g. crud-api:1.5.1, activity-handler:1.5.0',
                'Stored in rcx-deploy GitHub repo',
                'Immutable once a release is certified for production',
            ],
        },
        right={
            'title': 'EDF — Environment Deployment File',
            'color': C_TEAL,
            'items': [
                'YAML file per environment: sandbox.rcx-dev3.yaml',
                'Specifies which release to run in that environment',
                'Supports :latest for auto-deploy on develop',
                'Supports version overrides to pin specific services',
                'branch: develop|qa|master determines image source',
            ],
        },
    ))
    story.append(sp(12))

    story.append(code_block([
        '# EDF example: auto-deploy environment',
        'branch: develop',
        'deploytype: restart',
        'release: latest',
        'services:',
        '  - all-event-publisher',
        '  - crud-api',
        '  - activity-handler:1.0.0   # pinned version override',
        '',
        '# PRIF example: certified release',
        'services:',
        '  - all-event-publisher:1.0.1',
        '  - crud-api:1.0.0',
        '  - activity-handler:1.0.0',
    ], title='PRIF and EDF YAML structure'))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 14 — Release Management
# ══════════════════════════════════════════════════════════════════════════════
def pg_release_mgmt():
    story = []
    story += [section_header('Release Management', 'Git branching model, versioning, and Docker image hierarchy'), sp(14)]

    story.append(diagram_card([
        arch_flow_row([
            {'label': 'feature-* / bug-*', 'sublabel': 'Feature branches',  'color': C_MUTED},
            {'label': 'develop',            'sublabel': 'All development',   'color': C_BLUE},
            {'label': 'qa',                 'sublabel': 'Testing & validation', 'color': C_TEAL},
            {'label': 'master',             'sublabel': 'Production releases', 'color': C_GREEN},
        ]),
    ]))
    story.append(sp(12))

    story.append(wide_table(
        headers=['Branch', 'Purpose', 'Artifact Repo', 'Environment'],
        rows=[
            ['develop',        'All active development — all PRs merge here',      'Nexus snapshot', 'dev'],
            ['qa',             'Slower cadence, larger changes for testing',        'Nexus snapshot', 'qa1, perf'],
            ['master',         'Production releases only — receives from qa',       'Nexus release',  'prod'],
            ['hotfix-*',       'Urgent production fixes branching from master',     'Nexus snapshot', 'qa2 (prod-like)'],
            ['bug-* / feature-*', 'Non-trivial changes, merged back to develop',   '(not built)',    '(local only)'],
        ],
        col_widths=[3.0*cm, 6.0*cm, 3.5*cm, CW - 3.0*cm - 6.0*cm - 3.5*cm],
    ))
    story.append(sp(12))

    story.append(section_header('Docker Image Hierarchy', 'How images are built and related'))
    story.append(sp(8))
    story.append(diagram_card([
        arch_flow_row([
            {'label': 'Base Image',    'sublabel': 'OS + core tools',    'color': C_NAVY},
            {'label': 'Builder Image', 'sublabel': 'Node/Java build tools', 'color': C_BLUE},
        ]),
        sp(8),
        arch_flow_row([
            {'label': 'Dev Image',     'sublabel': 'docker/build/ (local)', 'color': C_TEAL},
            {'label': 'Prod Image',    'sublabel': 'infrastructure/docker/ (AWS)', 'color': C_GREEN},
            {'label': 'External Image','sublabel': 'MongoDB/Kafka/Zk (3rd party)', 'color': C_MUTED},
        ]),
    ]))
    story.append(sp(12))

    story.append(section_header('Build Number Determination', ''))
    story.append(sp(8))
    story.append(two_col_cards(
        left={
            'title': 'Repos with package files',
            'color': C_NAVY,
            'items': [
                'NodeJS: version from package.json',
                'Java: version from pom.xml',
                'Python: version from pyproject.toml',
                'Build number = Jenkins build number',
                'Use package-lock.json / poetry.lock for repeatability',
            ],
        },
        right={
            'title': 'Repos without package files',
            'color': C_TEAL,
            'items': [
                'Version = most recent git tag',
                'Build number = commits after that tag',
                'Command: git describe',
                'Example: 0.0.5-4082-gc1cf86b',
                'Version: 0.0.5, Build: 4082',
            ],
        },
    ))
    story.append(sp(12))

    story.append(callout_box(
        'Image naming convention: <type>-<service>-<version>-<build>. '
        'Example: prod-crud-1.15.0-5 or dev-crud-1.15.0-5. '
        'The "prod" prefix means production/QA optimized. '
        'The "dev" prefix means development version with extra tooling.',
        prefix='Docker naming convention:',
        style='navy',
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 15 — SSL & Security
# ══════════════════════════════════════════════════════════════════════════════
def pg_ssl_security():
    story = []
    story += [section_header('SSL & Security Configuration', 'Kafka SSL, MongoDB SSL, and certificate management'), sp(14)]

    story.append(section_header('Kafka SSL Setup', 'docs/kafka-ssl.md'))
    story.append(sp(10))
    story += step_list([
        {
            'num': 1,
            'title': 'Edit /etc/hosts to add Kafka broker entries',
            'body': (
                'Add entries mapping the Kafka broker hostnames to your local IP or VM IP. '
                'Example: 10.10.100.101  kafka  (pointing to your rcx-devbox). '
                'Without this, SSL certificate hostname verification will fail.'
            ),
            'code': '/etc/hosts  (on Windows: C:\\Windows\\System32\\drivers\\etc\\hosts)',
        },
        {
            'num': 2,
            'title': 'Add Kafka Cluster in KafkaTool with SSL settings',
            'body': (
                'In KafkaTool (Offset Explorer), create a new cluster connection. '
                'Under "Broker Security", select SSL instead of Plaintext. '
                'For General settings, use the broker hostname and port 9093 (SSL port).'
            ),
            'code': 'Broker port: 9093 (SSL)  vs  9092 (plaintext)',
        },
        {
            'num': 3,
            'title': 'Configure SSL certificate paths in KafkaTool',
            'body': (
                'Point to certificates in ~/rcx-devops/docker/build/api/ssl/. '
                'Truststore: kafka.client.truststore.jks. '
                'Keystore: kafka.client.keystore.jks. '
                'Password for all dev certificates: rcxdev'
            ),
            'code': '~/rcx-devops/docker/build/api/ssl/',
        },
    ])
    story.append(sp(12))

    story.append(section_header('MongoDB SSL Setup', 'docs/mongo-ssl.md'))
    story.append(sp(8))
    story.append(wide_table(
        headers=['Certificate File', 'Format', 'Purpose'],
        rows=[
            ['mongodb.pem',         'PEM',    'MongoDB client certificate + private key (combined)'],
            ['mongodb.crt',         'CRT',    'MongoDB client certificate (standalone)'],
            ['mongodb-ca.crt',      'CRT',    'MongoDB CA certificate — validates server certificate'],
            ['mongodb.jks',         'JKS',    'Java KeyStore format for Java services (ahr, middleware, etc.)'],
            ['kafka.client.truststore.jks', 'JKS', 'Kafka truststore — CA certificate for Kafka SSL'],
            ['kafka.client.keystore.jks',   'JKS', 'Kafka keystore — client cert + key for Kafka SSL'],
            ['<service>.crt',       'CRT',    'Per-service Kafka client certificates (one per service name)'],
        ],
        col_widths=[5.5*cm, 2.0*cm, CW - 5.5*cm - 2.0*cm],
    ))
    story.append(sp(10))

    story.append(callout_box(
        'All development SSL certificates use the password "rcxdev". This is intentional '
        'for simplicity in local development. Production certificates use different, '
        'secure passwords stored in AWS Secrets Manager and Jenkins credentials. '
        'Never copy development certificate passwords into production configuration files.',
        prefix='Security note:',
        style='orange',
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 16 — infrastructure/docs/ — key docs explained
# ══════════════════════════════════════════════════════════════════════════════
def pg_infra_docs():
    story = []
    story += [section_header('infrastructure/docs/ Key Documents', 'Stack configuration guides and network architecture documentation'), sp(14)]

    story.append(wide_table(
        headers=['Document', 'Category', 'What It Covers'],
        rows=[
            ['CIDR-reservations.md',     'Network',      'IP address allocation across all VPCs, subnets — prevents CIDR overlap between environments'],
            ['Subnet-Architecture.md',   'Network',      'VPC subnet design: public/private/isolated tiers, availability zones, NAT gateway placement'],
            ['AWS-SSO-VPN.md',           'Auth',         'AWS SSO integration with OpenVPN: SAML federation, user sync, MFA enforcement'],
            ['Azure-AD-SSO-VPN.md',      'Auth',         'Azure AD SSO for VPN: SAML app registration, group mapping, conditional access'],
            ['RCX-Service-HOWTO.md',     'Integration',  'How to integrate a new client/service with the RCX platform: onboarding checklist'],
            ['stack_set/ (50+ files)',   'Provisioning', 'Detailed CloudFormation parameter docs: MongoDB sharding, S3 setup, SSH keys, X.509 certs'],
        ],
        col_widths=[4.5*cm, 2.5*cm, CW - 4.5*cm - 2.5*cm],
    ))
    story.append(sp(12))

    story.append(section_header('infrastructure/upgrades/ — Ansible Playbooks', ''))
    story.append(sp(8))
    story.append(callout_box(
        'The upgrades/ directory contains Ansible playbooks for upgrading core platform '
        'components. The ansible-zookeeper/ playbook upgrades Zookeeper from 3.x to 3.8.4 '
        'across production and performance clusters with rolling restarts to maintain '
        'Kafka cluster availability. Configuration files for both prod and perf environments '
        'are included.',
        prefix='ansible-zookeeper/:',
        style='navy',
    ))
    story.append(sp(12))

    story.append(section_header('infrastructure/scripts/ Key Utilities', ''))
    story.append(sp(8))
    story.append(wide_table(
        headers=['Script Directory', 'Purpose'],
        rows=[
            ['scripts/config-ui/',             'Configuration UI deployment scripts — deploys the RCX configuration management web interface'],
            ['scripts/deployment_notes/',       'Deployment procedure notes — checklists and runbooks for each release cycle'],
            ['scripts/Demo_scaleup_scaledown/', 'Load testing automation — scripts to scale up for demos and scale down after'],
            ['scripts/opensearch_tls/',         'OpenSearch TLS rollout — migrates Elasticsearch clusters to OpenSearch with TLS enabled'],
            ['scripts/test-suite/',             'Automated test suite runner — end-to-end tests against a running environment'],
            ['scripts/wiki-page/',              'Runbook generator — auto-generates Confluence wiki pages from deployment metadata'],
        ],
        col_widths=[5.0*cm, CW - 5.0*cm],
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 17 — Cross-References: How Other RCX Projects Use rcx-devops
# ══════════════════════════════════════════════════════════════════════════════
def pg_cross_refs():
    story = []
    story += [section_header('Cross-References', 'How other RCX projects reference and depend on rcx-devops'), sp(14)]

    story.append(callout_box(
        'rcx-devops does not directly import from other RCX projects at the code level. '
        'Instead, the dependency is operational: other projects MUST conform to the SBI '
        '(Service Build Interface) so that rcx-devops Jenkins pipelines can build them. '
        'All projects also depend on the Docker images built by rcx-devops for local dev.',
        prefix='Dependency direction:',
        style='navy',
    ))
    story.append(sp(12))

    story.append(section_header('Projects That Reference rcx-devops', ''))
    story.append(sp(8))
    story.append(wide_table(
        headers=['Project / Repo', 'What It References in rcx-devops', 'How'],
        rows=[
            ['rle-api',                    'docker/build/api/, docker-compose.yml',
             'Built by rcx-devops build scripts; runs via comp up -d crud/api/bi/handler'],
            ['rle-ui',                     'docker/build/ui/, docker-compose.yml',
             'Built by rcx-devops build scripts; runs via comp up -d ui'],
            ['rcx-sei-proxy',              'docker/build/java-sei-proxy/',
             'Dockerized via rcx-devops; runs as proxy service in local stack'],
            ['rcx-sei-nec-adapter',        'docker/build/java-nec/',
             'NEC POS adapter containerized and run via rcx-devops compose'],
            ['rcx-sei-digital-adapter',    'docker/build/java-digital/',
             'Digital channel SEI adapter containerized via rcx-devops'],
            ['rcx-sei-buffer-consumer',    'docker/build/java-sei-buffer-consumer/',
             'SEI buffer consumer containerized via rcx-devops'],
            ['java-bp-middleware',         'docker/build/java-bp-middleware/',
             'BP middleware containerized; references SSL certs in build/api/ssl/'],
            ['java-wu-middleware',         'docker/build/java-wu-middleware/',
             'WU middleware containerized; uses Kafka SSL certs from build/api/ssl/'],
            ['ALL services',              'SBI/ (build.sh, test.sh, dockerize.sh)',
             'Jenkins pipeline in rcx-devops calls SBI commands on every service repo'],
            ['rcx-deploy',                'infrastructure/control/ scripts reference EDF/PRIF',
             'Deployment metadata repo; deployment scripts in rcx-devops read from it'],
            ['rcx-vagrant',               'VagrantFile references rcx-devops clone',
             'Vagrant box setup automatically clones rcx-devops into the VM'],
        ],
        col_widths=[4.0*cm, 6.0*cm, CW - 4.0*cm - 6.0*cm],
    ))
    story.append(sp(12))

    story.append(section_header('Shared Libraries Referenced in Build Context', ''))
    story.append(sp(8))
    story.append(wide_table(
        headers=['Shared Library', 'Used By (docker/build/ services)', 'Purpose'],
        rows=[
            ['rcx-packages',              'All Node.js services via npm',
             'Shared npm packages: common utilities, validators, formatters'],
            ['rcx-graphql-common',        'CRUD API, Analytics API',
             'Shared GraphQL schema types and resolvers for consistent API'],
            ['rcx-api-security-common',   'All API services',
             'Shared security middleware: JWT validation, API key checking'],
            ['rcx-metrics-common',        'All Java services',
             'Shared Prometheus metrics instrumentation for Spring Boot services'],
        ],
        col_widths=[4.0*cm, 5.5*cm, CW - 4.0*cm - 5.5*cm],
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 18 — Full RCX Ecosystem Map
# ══════════════════════════════════════════════════════════════════════════════
def pg_ecosystem():
    story = []
    story += [section_header('Full RCX Ecosystem Map', 'Every project in the rcx/ monorepo and how they relate'), sp(14)]

    story.append(diagram_card([
        arch_flow_row([
            {'label': 'rcx-devops',    'sublabel': 'This repo — DevOps hub',   'color': C_BLUE},
            {'label': 'rcx-deploy',    'sublabel': 'PRIF/EDF metadata',        'color': C_PURPLE},
            {'label': 'rcx-vagrant',   'sublabel': 'Dev VM setup',             'color': C_NAVY},
        ]),
        sp(8),
        arch_flow_row([
            {'label': 'rle-api',       'sublabel': 'Core Node.js APIs',        'color': C_TEAL},
            {'label': 'rle-ui',        'sublabel': 'React frontend',           'color': C_TEAL},
            {'label': 'middleware/',   'sublabel': 'Java middlewares',         'color': C_ORANGE},
        ]),
        sp(8),
        arch_flow_row([
            {'label': 'rcx-packages',  'sublabel': 'Shared npm packages',      'color': C_GREEN},
            {'label': 'rcx-sei-*',     'sublabel': 'SEI adapter services',     'color': C_BROWN},
            {'label': 'rcx-deploy',    'sublabel': 'Deploy metadata',          'color': C_MUTED},
        ]),
    ]))
    story.append(sp(12))

    story.append(wide_table(
        headers=['Project/Repo', 'Type', 'Location in rcx/', 'Purpose'],
        rows=[
            ['rcx-devops',              'DevOps',       'rcx/rcx-devops/',
             'Central DevOps hub — Docker, AWS infra, CI/CD, this repo'],
            ['rle-api',                 'Backend',      'rcx/rle-api/ (or cloned separately)',
             'Node.js REST APIs: CRUD, Analytics, Processor, Activity Handlers, MEP'],
            ['rle-ui',                  'Frontend',     'rcx/rle-ui/',
             'React/Redux frontend application for RCX Loyalty platform'],
            ['middleware/bp-middleware','Java Service',  'rcx/middleware/java-bp-middleware/',
             'Broker Platform middleware — POS terminal to RCX loyalty integration'],
            ['middleware/wu-middleware','Java Service',  'rcx/middleware/java-wu-middleware/',
             'Western Union MyWU middleware — WU loyalty to RCX integration'],
            ['rcx-sei-proxy',           'Proxy',        'rcx/rcx-sei-proxy/',
             'SEI proxy — routes System Event Interface traffic'],
            ['rcx-sei-nec-adapter',     'Adapter',      'rcx/rcx-sei-nec-adapter/',
             'NEC POS system SEI adapter'],
            ['rcx-sei-digital-adapter', 'Adapter',      'rcx/rcx-sei-digital-adapter/',
             'Digital channel SEI adapter'],
            ['rcx-sei-buffer-consumer', 'Consumer',     'rcx/rcx-sei-buffer-consumer/',
             'SEI buffer consumer — processes queued SEI events'],
            ['rcx-packages',            'Library',      'rcx/rcx-packages/',
             'Shared npm packages used across all Node.js services'],
            ['rcx-graphql-common',      'Library',      'rcx/rcx-graphql-common/',
             'Shared GraphQL schema types and resolvers'],
            ['rcx-api-security-common', 'Library',      'rcx/rcx-api-security-common/',
             'Shared security middleware: JWT, API key validation'],
            ['rcx-metrics-common',      'Library',      'rcx/rcx-metrics-common/',
             'Prometheus metrics instrumentation for Java services'],
            ['rcx-deploy',              'Metadata',     'rcx/rcx-deploy/ (GitHub)',
             'Deployment metadata: PRIF release files, EDF environment files'],
            ['rcx-vagrant',             'DevOps',       'rcx/rcx-vagrant/',
             'Vagrant box definition for developer VM provisioning'],
        ],
        col_widths=[3.5*cm, 2.5*cm, 4.0*cm, CW - 3.5*cm - 2.5*cm - 4.0*cm],
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 19 — AWS Environment Types (multi-tenant vs dedicated)
# ══════════════════════════════════════════════════════════════════════════════
def pg_aws_envs():
    story = []
    story += [section_header('AWS Environment Types', 'Multi-tenant vs dedicated cluster — when to use each'), sp(14)]

    story.append(two_col_cards(
        left={
            'title': 'Multi-Tenant Cluster',
            'color': C_TEAL,
            'items': [
                'Shared backend infrastructure for multiple tenants',
                'Used for: dev, test, demo, small clients',
                'Location: infrastructure/multi-tenant/',
                'Tenants isolated at application layer, NOT at infrastructure layer',
                'Remote Configuration Framework (RCF) manages per-tenant settings',
                'Lower cost — shared EC2, Kafka, MongoDB across clients',
                'DNS pattern: <tenant>.<backend>.loyaltymethods.com',
            ],
        },
        right={
            'title': 'Dedicated Cluster (Shardtest)',
            'color': C_PURPLE,
            'items': [
                'Isolated infrastructure per client',
                'Used for: large clients, high-volume, enterprise',
                'Location: infrastructure/shardtest/',
                'Full MongoDB sharding: 2+ shards for scale',
                'Dedicated Kafka brokers, dedicated ECS cluster',
                'Higher cost — dedicated compute per client',
                'Used for thousands of locations, high TPS requirements',
            ],
        },
    ))
    story.append(sp(12))

    story.append(section_header('Remote Configuration Framework (RCF)', 'infrastructure/multi-tenant/rcf/'))
    story.append(sp(8))
    story.append(callout_box(
        'The RCF is a Python CLI tool that manages per-tenant configuration in the '
        'multi-tenant cluster. It reads tenant-specific configuration from YAML files '
        'and applies them to the shared infrastructure, allowing each tenant to have '
        'different loyalty rules, rewards configurations, and UI settings without '
        'requiring separate infrastructure deployments.',
        prefix='What RCF does:',
        style='blue',
    ))
    story.append(sp(12))

    story.append(section_header('AWS Region Strategy', ''))
    story.append(sp(8))
    story.append(wide_table(
        headers=['Environment', 'Region', 'Purpose'],
        rows=[
            ['Development',   'ap-southeast-1 (Singapore)', 'All development and staging environments'],
            ['QA',            'ap-southeast-1 (Singapore)', 'QA testing environment (qa1, qa2)'],
            ['Performance',   'ap-southeast-1 (Singapore)', 'Performance/load testing environment'],
            ['Production',    'Client-specific region',     'Production deployments in client\'s preferred region'],
            ['Demo',          'ap-southeast-1 (Singapore)', 'Demo environments for sales/client presentations'],
        ],
        col_widths=[3.0*cm, 5.5*cm, CW - 3.0*cm - 5.5*cm],
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 20 — MongoDB Sharding in DevOps
# ══════════════════════════════════════════════════════════════════════════════
def pg_mongo_sharding():
    story = []
    story += [section_header('MongoDB Sharding', 'docs/sharding.md — local sharded development setup'), sp(14)]

    story.append(callout_box(
        'The production DB is sharded. To ensure code works correctly with sharding, '
        'developers can run a local sharded MongoDB cluster using Docker Compose. '
        'The default dev setup uses a 2-shard configuration that mirrors production layout.',
        prefix='Why sharding matters:',
        style='navy',
    ))
    story.append(sp(10))

    story.append(wide_table(
        headers=['Alias', 'Command Expands To', 'Purpose'],
        rows=[
            ['comp',       'docker-compose -f single.yml -f docker-compose.yml',           'Single (unsharded) MongoDB'],
            ['compdev',    'docker-compose -f single.yml -f docker-compose.yml -f dev.yml', 'Single MongoDB + live-edit'],
            ['compsh',     'docker-compose -f sharded.yml -f docker-compose.yml',           'Sharded MongoDB (2 shards)'],
            ['compshdev',  'docker-compose -f sharded.yml -f docker-compose.yml -f dev.yml','Sharded MongoDB + live-edit'],
            ['compm',      'docker-compose with mongo multi (replica set)',                  'Multi-node MongoDB replica set'],
            ['comps',      'docker-compose with mongo sharded + SSL',                       'Sharded MongoDB with SSL'],
            ['clearvols',  'docker volume rm $(docker volume ls -qf dangling=true)',         'Clear dangling Docker volumes (free disk space)'],
        ],
        col_widths=[2.5*cm, 7.5*cm, CW - 2.5*cm - 7.5*cm],
    ))
    story.append(sp(12))

    story.append(section_header('MongoDB Connection Points (Local Dev)', ''))
    story.append(sp(8))
    story.append(wide_table(
        headers=['Connection', 'Host:Port', 'What It Is'],
        rows=[
            ['Main Router (mongos)',  'rcx-mongo:27017 or dev:27017',  'Primary connection point — routes queries to correct shard'],
            ['Shard 1 (Primary)',     'mongors1n1:27017',               'First shard primary node — direct shard access'],
            ['Shard 2 (Primary)',     'mongors2n1:27017',               'Second shard primary node — direct shard access'],
        ],
        col_widths=[4.5*cm, 4.0*cm, CW - 4.5*cm - 4.0*cm],
    ))
    story.append(sp(10))

    story.append(code_block([
        '# Sharding is automatically configured by mongo-shard/entry.sh:',
        'db.members.createIndex({"_id": "hashed"})',
        'sh.enableSharding("test")',
        'sh.shardCollection("test.members", {"_id": "hashed"})',
        '',
        '# Member data is split across shard1 and shard2 by hashed _id',
        '# Queries via mongos:27017 are automatically routed to the right shard',
    ], title='Automatic sharding configuration in docker/build/mongo-shard/'))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 21 — Developer Setup Workflow
# ══════════════════════════════════════════════════════════════════════════════
def pg_dev_setup():
    story = []
    story += [section_header('Developer Setup Workflow', 'docs/dev-setup.md — From zero to running RCX locally'), sp(14)]

    story += step_list([
        {
            'num': 1,
            'title': 'Enable Virtualization in BIOS',
            'body': 'Enable VTx and VTd in system BIOS. Disable Hyper-V on Windows. Contact IT support if needed.',
            'code': 'BIOS: Virtualization Technology (VTx) + VTd = ENABLED | Hyper-V = DISABLED',
        },
        {
            'num': 2,
            'title': 'Install VirtualBox 6.1.22 and Vagrant 2.2.16',
            'body': 'Download and install both tools. For Windows 11, use the Atlassian Vagrant setup guide.',
            'code': 'VirtualBox 6.1.22 + Vagrant 2.2.16 (or use Atlassian guide for Windows 11)',
        },
        {
            'num': 3,
            'title': 'Connect to DevOps VPN (Viscosity client)',
            'body': 'Install Viscosity VPN client. Email rcx-devops-support@loyaltymethods.com for VPN credentials.',
            'code': 'Email: rcx-devops-support@loyaltymethods.com  for VPN access',
        },
        {
            'num': 4,
            'title': 'Create Vagrant environment and bring up rcx-devbox VM',
            'body': 'Login to Vagrant Cloud with rcxdev credentials, follow rcx-vagrant repo instructions, then vagrant up.',
            'code': 'vagrant login  &&  (follow rcx-vagrant repo)  &&  vagrant up  &&  vagrant ssh',
        },
        {
            'num': 5,
            'title': 'Configure credentials in docker/.env',
            'body': 'Set your Nexus and GitHub credentials. This file is NEVER committed to git. Without it, builds will fail.',
            'code': 'docker/.env  →  NEXUS_USERNAME, NEXUS_PASSWORD, GIT_USERNAME, GIT_PASSWORD',
        },
        {
            'num': 6,
            'title': 'Login to AWS ECR (expires every 8 hours)',
            'body': 'Run the ECR login command to pull pre-built images. Set the reglogin alias to re-run easily.',
            'code': 'aws --profile docker-registry ecr get-login --no-include-email | bash',
        },
        {
            'num': 7,
            'title': 'Build required services and load seed data',
            'body': 'Build the services you need. Start MongoDB and Kafka first, then load seed data, then start all services.',
            'code': 'comp build crud ui  →  comp up -d rcx-mongo kafka  →  load seed data  →  comp up -d',
        },
        {
            'num': 8,
            'title': 'Access the RCX UI in browser',
            'body': 'Once all services are up, navigate to http://rcxdev in your browser. The rcx-devbox hostname resolves to the VM IP.',
            'code': 'Browser: http://rcxdev  (resolves to 10.10.100.101 via /etc/hosts)',
        },
    ])
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 22 — Tech Stack Summary
# ══════════════════════════════════════════════════════════════════════════════
def pg_tech_stack():
    story = []
    story += [section_header('Technology Stack', 'Every major technology used in rcx-devops and why'), sp(14)]

    story.extend(tech_card_grid([
        {'title': 'Docker',         'color': C_BLUE,
         'what': 'Containerization platform — packages each service with its runtime',
         'like': 'A shipping container — standardizes "how things run" across environments',
         'where': 'docker/build/ — every service directory has a Dockerfile'},
        {'title': 'Docker Compose', 'color': C_TEAL,
         'what': 'Multi-container orchestrator for local development',
         'like': 'A conductor — starts all containers in the right order with right connections',
         'where': 'docker/docker-compose.yml and overlay files (dev.yml, backend.yml, elk.yml)'},
        {'title': 'AWS ECS',        'color': C_ORANGE,
         'what': 'Elastic Container Service — runs containers in production on AWS',
         'like': 'AWS\'s Kubernetes lite — manages container placement and scaling',
         'where': 'infrastructure/devops/creation/cloudformation/rcx-ecs.yaml'},
        {'title': 'CloudFormation', 'color': C_PURPLE,
         'what': 'Infrastructure as Code — defines AWS resources in YAML/JSON templates',
         'like': 'A blueprint — defines exactly what infrastructure exists, fully repeatable',
         'where': 'infrastructure/devops/creation/cloudformation/ (9 template files)'},
        {'title': 'Jenkins',        'color': C_NAVY,
         'what': 'CI/CD automation server — Multi-branch pipelines for every GitHub repo',
         'like': 'An automated assembly line — builds, tests, and deploys on every commit',
         'where': 'infrastructure/jenkins/ — AMI build, fleet management, pipeline config'},
        {'title': 'Apache Kafka',   'color': C_BROWN,
         'what': 'Distributed message streaming — event backbone for all async communication',
         'like': 'A message highway — every service event flows through Kafka topics',
         'where': 'docker/build/kafka-docker/ — broker setup + SSL + topic initialization'},
        {'title': 'MongoDB',        'color': C_GREEN,
         'what': 'Document database — primary data store for member and transaction data',
         'like': 'A flexible filing cabinet — stores JSON-like documents, scales with sharding',
         'where': 'docker/build/mongo-shard/ — sharded cluster setup (2 shards + router)'},
        {'title': 'Ansible',        'color': C_TEAL_DARK,
         'what': 'Agentless configuration management — used for Zookeeper upgrades',
         'like': 'A remote control — runs configuration commands across multiple servers at once',
         'where': 'infrastructure/upgrades/ansible-zookeeper/ — ZK 3.8.4 upgrade playbooks'},
        {'title': 'VirtualBox + Vagrant', 'color': C_MUTED,
         'what': 'Developer VM: Ubuntu Linux VM with Docker, aliases, and Samba file sharing',
         'like': 'A portable development server — same environment for every developer',
         'where': 'docs/dev-setup.md — setup guide; rcx-vagrant repo — Vagrant configuration'},
    ]))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 23 — Quick Reference
# ══════════════════════════════════════════════════════════════════════════════
def pg_quick_ref():
    story = []
    story += [section_header('Quick Reference', 'Most-used commands and file locations'), sp(14)]

    story.append(section_header('Daily Development Commands', ''))
    story.append(sp(8))
    story.append(code_block([
        '# Build services (from ~/rcx-devops/docker/)',
        'comp build <service>           # Build single service',
        'comp build                     # Build all services (slow)',
        '',
        '# Start/stop services',
        'comp up -d                     # Start all services (background)',
        'comp up -d crud ui             # Start specific services',
        'comp down                      # Stop all services',
        'comp ps                        # Show running services and ports',
        '',
        '# Logs',
        'log <service>                  # Tail logs for one service (50 lines)',
        'log crud ui mongo              # Tail logs for multiple services',
        'log                            # All service logs',
        '',
        '# Shell into container',
        'go <service>                   # Open bash in running container',
        'docker exec -it rcx_crud_1 bash  # Alternative (explicit)',
        '',
        '# MongoDB backup/restore (from ~/rcx-devops/data/)',
        './save snapshot-name           # Save current DB state',
        './load snapshot-name --drop    # Restore DB (drops first)',
        '',
        '# ECR login (every 8 hours)',
        'reglogin  # alias for: aws --profile docker-registry ecr get-login --no-include-email | bash',
    ], title='Daily development commands'))
    story.append(sp(12))

    story.append(section_header('Key File Locations', ''))
    story.append(sp(8))
    story.append(check_list([
        ('Primary compose file:', '~/rcx-devops/docker/docker-compose.yml'),
        ('Dev credentials (never commit):', '~/rcx-devops/docker/.env'),
        ('SSL certificates:', '~/rcx-devops/docker/build/api/ssl/'),
        ('Data backup/restore scripts:', '~/rcx-devops/data/'),
        ('AWS control scripts:', '~/rcx-devops/infrastructure/devops/control/'),
        ('CloudFormation templates:', '~/rcx-devops/infrastructure/devops/creation/cloudformation/'),
        ('Documentation index:', '~/rcx-devops/README.md'),
        ('Dev setup guide:', '~/rcx-devops/docs/dev-setup.md'),
        ('Sharding guide:', '~/rcx-devops/docs/sharding.md'),
        ('MongoDB seed data:', '~/demo/ (outside rcx-devops repo)'),
    ]))
    story.append(sp(12))

    story.append(callout_box(
        'The rcx-devops repository is on the develop branch. Always pull the latest before '
        'building: git -C ~/rcx-devops pull origin develop. '
        'When new tools or configurations are added to rcx-devops, check the CHANGELOG or '
        'ask in the devops Slack channel for migration steps.',
        prefix='Stay current:',
        style='green',
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# ASSEMBLE & BUILD
# ══════════════════════════════════════════════════════════════════════════════
def main():
    doc = DevOpsPdfDoc(OUTPUT, SERVICE)

    doc.add(pg_cover())
    doc.add(pg_overview())
    doc.add(pg_root_files())
    doc.add(pg_data_dir())
    doc.add(pg_docker_dir())
    doc.add(pg_docker_build())
    doc.add(pg_docker_scripts())
    doc.add(pg_docs_dir())
    doc.add(pg_infra_overview())
    doc.add(pg_cloudformation())
    doc.add(pg_control_scripts())
    doc.add(pg_infra_docker())
    doc.add(pg_cicd())
    doc.add(pg_release_mgmt())
    doc.add(pg_ssl_security())
    doc.add(pg_infra_docs())
    doc.add(pg_cross_refs())
    doc.add(pg_ecosystem())
    doc.add(pg_aws_envs())
    doc.add(pg_mongo_sharding())
    doc.add(pg_dev_setup())
    doc.add(pg_tech_stack())
    doc.add(pg_quick_ref())

    doc.build()


if __name__ == '__main__':
    main()
