#!/usr/bin/env python3
"""
RCX AWS Services Guide — Full PDF Generator
============================================
Covers every AWS service used across ALL projects in /home/agadili/rcx/:
  rcx-devops, rle-api, rle-ui, middleware (all), rcx-fx-metadata,
  rcx-member-self-service-portal(-ng), rcx-env-mgmt-console,
  rcx-sei-*, rcx-activity-history-*, rcx-event-publisher, rcx-metrics-common,
  rcx-packages, rcx-graphql-common, rcx-api-security-common, bolt.diy

Includes: service overview, architecture, console guide, developer role mapping,
          project-to-service matrix, config snippets, and best-for-role recommendations.

Output : /home/agadili/Documents/All_FILES_After_06042026/ClaudeFiles_Global/rcx-aws-services-full-guide.pdf
Theme  : /home/agadili/rcx/middleware/claude-prompts/pdf_theme/rcx_pdf_theme.py
Style  : Matches BP_Sample.pdf — dark navy cover, blue-bar sections, coloured cards/callouts

Run:
    cd /home/agadili
    python3 generate_rcx_aws_guide_pdf.py
"""

import sys, os, datetime
sys.path.insert(0, '/home/agadili/rcx/middleware/claude-prompts/pdf_theme')
from rcx_pdf_theme import (
    RcxPdfDoc, sp, pb,
    cover_page, section_header, callout_box,
    tech_card_grid, two_col_cards, step_list,
    file_table, api_table, code_block, two_col_code,
    arch_flow_row, diagram_card, badge_pills_row,
    check_list, wide_table,
    C_NAVY, C_BLUE, C_TEAL, C_TEAL_DARK, C_PINK,
    C_ORANGE, C_ORANGE_MED, C_PURPLE, C_BROWN, C_GREEN, C_RED,
    C_MUTED, C_GREY_LIGHT, C_WHITE, C_BLACK,
    ST, CW, PW, PH, L_MARGIN, R_MARGIN, T_MARGIN, B_MARGIN,
)
from reportlab.platypus import (
    Paragraph, Spacer, Table, TableStyle, PageBreak,
    NextPageTemplate, BaseDocTemplate, Frame, PageTemplate, KeepTogether,
)
from reportlab.lib import colors
from reportlab.lib.units import cm
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT

OUTPUT  = '/home/agadili/Documents/All_FILES_After_06042026/ClaudeFiles_Global/rcx-aws-services-full-guide.pdf'
SERVICE = 'RCX AWS Services Guide'

# ── Colour shortcuts ────────────────────────────────────────────────────────
C_AWS_ORANGE  = colors.HexColor("#FF9900")   # AWS brand orange
C_AWS_DARK    = colors.HexColor("#232F3E")   # AWS dark header
C_COMPUTE     = colors.HexColor("#E65100")   # EC2 / ECS
C_NETWORK     = colors.HexColor("#1565C0")   # VPC / ALB / Route53
C_STORAGE     = colors.HexColor("#2E7D32")   # S3 / EFS
C_DB          = colors.HexColor("#4E342E")   # DynamoDB / RDS / Redshift
C_SECURITY    = colors.HexColor("#B71C1C")   # IAM / KMS / Cognito / Secrets
C_MESSAGING   = colors.HexColor("#6A1B9A")   # SNS / SQS / Kafka
C_MONITORING  = colors.HexColor("#00838F")   # CloudWatch / OpenSearch
C_CICD        = colors.HexColor("#1B2A4A")   # ECR / CloudFormation / Jenkins
C_MGMT        = colors.HexColor("#F57C00")   # SSM / Config / Parameter Store


# ── Custom doc builder with AWS-branded cover ──────────────────────────────
class AwsGuidePdfDoc(RcxPdfDoc):
    def build(self):
        sn = self.service_name

        def _cover_bg(canv, doc):
            canv.saveState()
            # Full dark AWS-dark background
            canv.setFillColor(C_AWS_DARK)
            canv.rect(0, 0, PW, PH, fill=1, stroke=0)
            # AWS orange top band
            canv.setFillColor(C_AWS_ORANGE)
            canv.rect(0, PH * 0.82, PW, PH * 0.18, fill=1, stroke=0)
            # AWS logo-style circle
            cx, cy = PW / 2, PH * 0.655
            canv.setFillColor(C_AWS_ORANGE)
            canv.circle(cx, cy, 34, fill=1, stroke=0)
            canv.setFillColor(colors.HexColor("#CC7700"))
            canv.circle(cx, cy, 26, fill=1, stroke=0)
            canv.setFillColor(C_WHITE)
            canv.setFont('Helvetica-Bold', 11)
            canv.drawCentredString(cx, cy - 5, 'AWS')
            canv.restoreState()

        def _content_bg(canv, doc):
            canv.saveState()
            canv.setStrokeColor(colors.HexColor("#E0E0E0"))
            canv.setLineWidth(0.5)
            canv.line(L_MARGIN, 1.3 * cm, PW - R_MARGIN, 1.3 * cm)
            canv.setFont('Helvetica', 8)
            canv.setFillColor(colors.HexColor("#757575"))
            canv.drawString(L_MARGIN, 0.8 * cm, sn + '  —  Complete Services Reference')
            canv.drawRightString(PW - R_MARGIN, 0.8 * cm, f'Page {doc.page}')
            canv.restoreState()

        cover_frame   = Frame(L_MARGIN, B_MARGIN, CW, PH - T_MARGIN - B_MARGIN, id='cover')
        content_frame = Frame(L_MARGIN, B_MARGIN + 0.8*cm, CW,
                              PH - T_MARGIN - B_MARGIN - 0.8*cm, id='content')
        cover_tpl   = PageTemplate(id='Cover', frames=[cover_frame],   onPage=_cover_bg)
        content_tpl = PageTemplate(id='Later', frames=[content_frame], onPage=_content_bg)

        bdoc = BaseDocTemplate(
            self.output_path, pagesize=(PW, PH),
            leftMargin=L_MARGIN, rightMargin=R_MARGIN,
            topMargin=T_MARGIN,  bottomMargin=B_MARGIN,
            title=sn + ' — Complete Services Reference',
            author='RCX Engineering',
        )
        bdoc.addPageTemplates([cover_tpl, content_tpl])
        full_story = [NextPageTemplate('Cover')] + self.story
        switched = False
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
        title='RCX AWS Services Guide',
        subtitle='Complete Reference — All Services, All Projects, All Developer Roles',
        badges=[
            'EC2', 'ECS', 'VPC', 'ALB', 'S3', 'EFS', 'DynamoDB',
            'RDS Aurora', 'Redshift', 'IAM', 'KMS', 'Cognito',
            'CloudWatch', 'OpenSearch', 'ECR', 'CloudFormation',
            'API Gateway', 'SSM', 'Secrets Manager', 'SNS',
        ],
        description=(
            'A complete visual guide to every AWS service used across all 23 RCX projects — '
            'covering architecture diagrams, console navigation, configuration snippets, '
            'which project uses which service, and a role-based guide for Backend, Frontend, '
            'DevOps, Data, and QA engineers.'
        ),
        toc=[
            ('S1',  'AWS Services Master Map — all services at a glance'),
            ('S2',  'Compute — EC2, ECS, Auto Scaling'),
            ('S3',  'Networking — VPC, ALB, Route53, API Gateway'),
            ('S4',  'Storage — S3, EFS'),
            ('S5',  'Databases — DynamoDB, RDS Aurora, Redshift, MongoDB on EC2'),
            ('S6',  'Security — IAM, KMS, Cognito, Secrets Manager'),
            ('S7',  'Monitoring — CloudWatch, OpenSearch/Elasticsearch'),
            ('S8',  'Messaging — SNS, Kafka on EC2'),
            ('S9',  'CI/CD & Registry — ECR, CloudFormation, Jenkins, SSM'),
            ('S10', 'Project × Service Matrix — which project uses what'),
            ('S11', 'Developer Role Guide — best services per role'),
            ('S12', 'VPC Subnet Architecture — CIDR layout'),
            ('S13', 'Console Navigation — where to find each service'),
        ],
        date_str='April 2026  ·  For internal knowledge sharing  ·  RCX Engineering',
    ) + [pb()]


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 2 — AWS Services Master Map
# ══════════════════════════════════════════════════════════════════════════════
def pg_master_map():
    story = []
    story += [section_header('AWS Services Master Map', 'Every AWS service used across all RCX projects'), sp(14)]

    story.append(callout_box(
        'The RCX platform uses 20+ distinct AWS services across 23 repositories. '
        'They fall into 8 categories: Compute, Networking, Storage, Database, Security, '
        'Monitoring, Messaging, and CI/CD. Some services (like EC2 and IAM) are used '
        'by virtually every project; others (like Cognito or Redshift) are used by '
        'specific project types.',
        prefix='Overview:',
        style='navy',
    ))
    story.append(sp(12))

    story.append(diagram_card([
        arch_flow_row([
            {'label': 'COMPUTE',    'sublabel': 'EC2 · ECS · AutoScaling',      'color': C_COMPUTE},
            {'label': 'NETWORKING', 'sublabel': 'VPC · ALB · Route53 · APIGW',  'color': C_NETWORK},
            {'label': 'STORAGE',    'sublabel': 'S3 · EFS',                     'color': C_STORAGE},
        ]),
        sp(8),
        arch_flow_row([
            {'label': 'DATABASE',   'sublabel': 'DynamoDB · RDS · Redshift',    'color': C_DB},
            {'label': 'SECURITY',   'sublabel': 'IAM · KMS · Cognito · Secrets','color': C_SECURITY},
            {'label': 'MONITORING', 'sublabel': 'CloudWatch · OpenSearch',      'color': C_MONITORING},
        ]),
        sp(8),
        arch_flow_row([
            {'label': 'MESSAGING',  'sublabel': 'SNS · Kafka (on EC2)',         'color': C_MESSAGING},
            {'label': 'CI/CD',      'sublabel': 'ECR · CloudFormation · SSM',   'color': C_CICD},
            {'label': 'MGMT',       'sublabel': 'SSM Param Store · New Relic',  'color': C_MGMT},
        ]),
    ]))
    story.append(sp(12))

    story.append(wide_table(
        headers=['AWS Service', 'Category', 'Used By (RCX Projects)', 'Primary Role in RCX'],
        rows=[
            ['EC2',                    'Compute',    'rcx-devops (MongoDB, Kafka, Jenkins, Nexus, Admin, NAT)',
             'Self-hosted infrastructure: databases, message brokers, CI/CD servers'],
            ['ECS (Fargate/EC2)',       'Compute',    'rcx-devops, all deployed microservices',
             'Container orchestration for all API services, UI, middleware in production'],
            ['Auto Scaling',           'Compute',    'rcx-devops (ECS cluster, Jenkins, Nexus)',
             'Scale container capacity up/down based on load; spot fleet management'],
            ['VPC',                    'Networking', 'rcx-devops (all environments)',
             'Network isolation: 16 subnets across Container, DB, Kafka, Admin, VPN, NAT tiers'],
            ['ALB (Application LB)',   'Networking', 'rcx-devops, all API services',
             'Route HTTP/HTTPS traffic to correct ECS service target groups'],
            ['Route 53',               'Networking', 'rcx-devops (private + public zones)',
             'DNS: service-to-service discovery (internal) and external domain routing'],
            ['API Gateway',            'Networking', 'rle-ui, rcx-sei-membercare-portal',
             'Public REST endpoint (us-east-2) for UI → backend communication'],
            ['S3',                     'Storage',    'rle-api, rcx-fx-metadata, rcx-7gt-proxy, rcx-devops Jenkins DCF',
             'CSV file archiving, FX rate files, build artifacts, config backups'],
            ['EFS',                    'Storage',    'rcx-devops (Jenkins, Nexus)',
             'Persistent file storage for Jenkins home and Nexus artifact directories'],
            ['DynamoDB',               'Database',   'middleware (buffer consumers, SEI proxy config)',
             'Checkpoint/sync-point tracking for Kafka consumer offset management'],
            ['RDS Aurora (PostgreSQL)', 'Database',  'rcx-devops multi-tenant CloudFormation',
             'Relational data for analytics and reporting in multi-tenant deployments'],
            ['Redshift',               'Database',   'rcx-devops (ETL scripts, analytics)',
             'Data warehouse for loyalty analytics, ETL from operational MongoDB'],
            ['IAM',                    'Security',   'All projects (via ECR pull, ECS task roles, SDK credential chain)',
             'Role-based access for all services; task roles for ECS containers'],
            ['KMS',                    'Security',   'rcx-devops (secrets encryption)',
             'Master key for encrypting RCX secrets stored in AWS infrastructure'],
            ['Cognito',                'Security',   'rcx-member-self-service-portal(-ng), rcx-env-mgmt-console',
             'JWT authentication for member-facing portals and environment console'],
            ['Secrets Manager',        'Security',   'rcx-devops multi-tenant CloudFormation',
             'Stores database passwords, API keys, and service credentials'],
            ['CloudWatch Logs',        'Monitoring', 'rcx-devops (all ECS services, Jenkins)',
             'Centralized log aggregation: 7-day retention per ECS service log group'],
            ['OpenSearch/Elasticsearch','Monitoring','middleware (rcx-sei-compq-processor, rcx-compqueue-processor)',
             'CompQueue audit trail storage: AWS4-signed requests to managed ES domain'],
            ['SNS',                    'Messaging',  'rcx-devops (ASG notifications)',
             'DevOps alert emails on auto-scaling events (launch/terminate notifications)'],
            ['ECR',                    'CI/CD',      'ALL projects (every Dockerfile references ECR registry)',
             'Private Docker image registry: 254847454774.dkr.ecr.*.amazonaws.com'],
            ['CloudFormation',         'CI/CD',      'rcx-devops (9 templates per cluster)',
             'Infrastructure as Code for entire RCX AWS stack: VPC → ECS → RDS'],
            ['SSM Parameter Store',    'Mgmt',       'rcx-devops Jenkins DCF, rcx-env-mgmt-console',
             'Runtime config storage: service URLs, Kibana endpoints, environment state'],
        ],
        col_widths=[3.5*cm, 2.5*cm, 5.5*cm, CW - 3.5*cm - 2.5*cm - 5.5*cm],
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 3 — Compute: EC2, ECS, Auto Scaling
# ══════════════════════════════════════════════════════════════════════════════
def pg_compute():
    story = []
    story += [section_header('Compute Services', 'Amazon EC2 · Amazon ECS · AWS Auto Scaling'), sp(14)]

    # ── EC2
    story.append(section_header('Amazon EC2 — Elastic Compute Cloud', ''))
    story.append(sp(8))
    story.append(callout_box(
        'EC2 is the backbone of the self-hosted parts of RCX infrastructure. '
        'MongoDB, Apache Kafka, Zookeeper, Jenkins, and Nexus all run on dedicated '
        'EC2 instances. These are NOT managed services — the RCX DevOps team is responsible '
        'for OS patching, backups, and failover.',
        prefix='In RCX:',
        style='blue',
    ))
    story.append(sp(10))
    story.append(wide_table(
        headers=['EC2 Role in RCX', 'Default Instance Type', 'Storage', 'What Runs On It'],
        rows=[
            ['MongoDB Database',  'm4.large',  '100 GB gp2 EBS + oplog 10 GB',  'MongoDB 3.4 replica set (rs0), port 27017'],
            ['Kafka Broker',      'c4.large',  '10 GB root + data EBS',          'Kafka 0.11.0.0 + Zookeeper, ports 9092/9093/2181'],
            ['Jenkins CI/CD',     'm4.large',  'EFS (elastic) + EBS root',       'Jenkins master, pipelines, build agents'],
            ['Nexus Artifacts',   't2.small',  'EFS (elastic)',                  'Nexus artifact repo (Maven + npm cache)'],
            ['Admin/Bastion',     't2.small',  'EBS root',                       'Admin tooling, management access, VPN termination'],
            ['NAT Gateway',       't2.micro',  'EBS root',                       'Outbound internet access for private subnets'],
            ['ECS Workers',       'c4.large',  'EBS root',                       'ECS container host — runs all microservice containers'],
        ],
        col_widths=[3.5*cm, 3.5*cm, 4.5*cm, CW - 3.5*cm - 3.5*cm - 4.5*cm],
    ))
    story.append(sp(12))

    # ── ECS
    story.append(section_header('Amazon ECS — Elastic Container Service', ''))
    story.append(sp(8))
    story.append(callout_box(
        'ECS runs all containerized RCX microservices in production. Each service is defined '
        'as an ECS Task Definition and managed as an ECS Service within the "rcx" cluster. '
        'Containers get 1024 MB memory with 128 MB reservation, run on c4.large EC2 workers '
        'via a spot fleet (saving ~70% cost), and log to CloudWatch with 7-day retention.',
        prefix='ECS in RCX:',
        style='teal' if False else 'blue',
    ))
    story.append(sp(10))
    story.append(wide_table(
        headers=['ECS Service Name', 'Container Port', 'CPU', 'Memory', 'Source Repo'],
        rows=[
            ['Responsys (API)',       '5300', '64', '1024 MB', 'rle-api  (procfile: responsys)'],
            ['Processor (API)',       '3000', '64', '1024 MB', 'rle-api  (procfile: processor)'],
            ['Analytics (BI)',        '9000', '64', '1024 MB', 'rle-api  (procfile: analytics)'],
            ['Activity Handler',      '3000', '64', '1024 MB', 'rle-api  (procfile: activity-handler)'],
            ['CRUD API',              '3000', '64', '1024 MB', 'rle-api  (procfile: crud-api)'],
            ['L2 Handler',            '3000', '64', '1024 MB', 'rle-api  (procfile: l2handler)'],
            ['L2 Transform',          '3000', '64', '1024 MB', 'rle-api  (procfile: l2xform)'],
            ['Member Event Publisher','3000', '64', '1024 MB', 'rle-api  (procfile: mep)'],
            ['Event Source',          '3000', '64', '1024 MB', 'rle-api  (procfile: event-source)'],
            ['UI',                    '3000', '64', '1024 MB', 'rle-ui   (Nginx served React app)'],
            ['Java Middlewares',      '8080', '128','2048 MB', 'middleware repos (Spring Boot)'],
        ],
        col_widths=[4.5*cm, 2.2*cm, 1.5*cm, 2.5*cm, CW - 4.5*cm - 2.2*cm - 1.5*cm - 2.5*cm],
    ))
    story.append(sp(12))

    # ── Auto Scaling
    story.append(section_header('AWS Auto Scaling', ''))
    story.append(sp(8))
    story.append(two_col_cards(
        left={
            'title': 'ECS Spot Fleet (Container Workers)',
            'color': C_COMPUTE,
            'items': [
                'Instance type: c4.large',
                'Spot price: $0.10/hour max bid',
                'Min: 0, Max: 10 instances',
                'Cooldown: 300 seconds',
                'Health check: EC2 type',
                'SNS alert on scale up/down events',
            ],
        },
        right={
            'title': 'Jenkins + Nexus ASGs',
            'color': C_CICD,
            'items': [
                'Jenkins: primary ASG MinSize=1 MaxSize=1',
                'Jenkins: secondary ASG MinSize=0 MaxSize=1',
                'Nexus: same pattern (always-on primary)',
                'EFS ensures data persists across instance replacements',
                'Cross-AZ: Build1Subnet + Build2Subnet',
            ],
        },
    ))
    story.append(sp(10))
    story.append(code_block([
        '# Scale ECS container capacity (control script)',
        'ENVIRONMENT=Development ./set-desired-instances +2',
        '',
        '# Scale a specific ECS service',
        'ENVIRONMENT=Test ./set-service-count UI 3',
        '',
        '# AWS CLI equivalent',
        'aws ecs update-service \\',
        '  --cluster rcx \\',
        '  --service UI \\',
        '  --desired-count 3 \\',
        '  --profile lm.aws.test',
        '',
        '# Stop ALL tasks (maintenance mode)',
        './stop-tasks',
    ], title='Control script commands — infrastructure/devops/control/'))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 4 — Networking: VPC, ALB, Route53, API Gateway
# ══════════════════════════════════════════════════════════════════════════════
def pg_networking():
    story = []
    story += [section_header('Networking Services', 'Amazon VPC · ALB · Route 53 · API Gateway'), sp(14)]

    story.append(section_header('Amazon VPC — Virtual Private Cloud', ''))
    story.append(sp(8))
    story.append(callout_box(
        'Every RCX AWS environment lives in a dedicated VPC (10.200.0.0/16). '
        'The VPC uses 16 subnets across 8 tiers and 2 Availability Zones. '
        'Private subnets have no internet access — they route through NAT gateways. '
        'Public subnets host only ELBs and VPN endpoints.',
        prefix='VPC design:',
        style='blue',
    ))
    story.append(sp(10))

    story.append(diagram_card([
        arch_flow_row([
            {'label': 'INTERNET',        'sublabel': '0.0.0.0/0',               'color': C_MUTED},
            {'label': 'Internet Gateway','sublabel': 'igw-*',                   'color': C_NETWORK},
            {'label': 'VPN Subnet',      'sublabel': '10.200.252-253.0/24',     'color': C_NETWORK},
        ]),
        sp(6),
        arch_flow_row([
            {'label': 'ELB Subnet',      'sublabel': '10.200.100-101.0/27',     'color': C_NETWORK},
            {'label': 'NAT Gateway',     'sublabel': '10.200.254-255.0/24',     'color': C_COMPUTE},
            {'label': 'Admin Subnet',    'sublabel': '10.200.250-251.0/24',     'color': C_MGMT},
        ]),
        sp(6),
        arch_flow_row([
            {'label': 'Container Subnet','sublabel': '10.200.0-1.0/24 (ECS)',   'color': C_TEAL},
            {'label': 'Build Subnet',    'sublabel': '10.200.20-21.0/24 (CI)', 'color': C_CICD},
            {'label': 'DB Subnet',       'sublabel': '10.200.10.0/28 (Mongo)',  'color': C_DB},
        ]),
        sp(6),
        arch_flow_row([
            {'label': 'Kafka Subnet',    'sublabel': '10.200.11.0/28',          'color': C_MESSAGING},
            {'label': 'Private Route53', 'sublabel': 'Internal DNS resolution', 'color': C_NETWORK},
            {'label': 'VPC Endpoint',    'sublabel': 'S3 gateway endpoint',     'color': C_STORAGE},
        ]),
    ]))
    story.append(sp(12))

    story.append(section_header('Application Load Balancer (ALB)', ''))
    story.append(sp(8))
    story.append(wide_table(
        headers=['Load Balancer', 'Scheme', 'Subnets', 'Services Behind It'],
        rows=[
            ['apiInternalLB',  'Internal',        'Container1 + Container2', 'Processor, Responsys, UI (internal access)'],
            ['apiCrudLB',      'Internet-facing', 'ELB1 + ELB2',             'CRUD API (external clients, HTTPS port 443)'],
            ['uiLB',           'Internet-facing', 'ELB1 + ELB2',             'RCX UI (public web access)'],
            ['apiProcessorLB', 'Internet-facing', 'ELB1 + ELB2',             'Processor API (external webhook receivers)'],
        ],
        col_widths=[3.5*cm, 3.0*cm, 4.0*cm, CW - 3.5*cm - 3.0*cm - 4.0*cm],
    ))
    story.append(sp(10))

    story.append(two_col_cards(
        left={
            'title': 'Route 53 — DNS',
            'color': C_NETWORK,
            'items': [
                'Private hosted zone: internal service discovery',
                'e.g. db1.dev.rcx-internal.com → 10.200.10.x',
                'e.g. kafka1.dev → Kafka broker IP',
                'Public hosted zone: external-facing domains',
                'DHCP options set for custom DNS search domain',
                'Alias records pointing to ALB DNS names',
            ],
        },
        right={
            'title': 'API Gateway — REST endpoint',
            'color': C_TEAL,
            'items': [
                'Region: us-east-2',
                'Used by: rle-ui, rcx-sei-membercare-portal',
                'Endpoint: a30684yvz6.execute-api.us-east-2.amazonaws.com/Prod',
                'Routes REST_URL and ANALYTICS_URL requests',
                'Acts as public entry point before ALB routing',
                'No API Gateway auth — handled at application layer',
            ],
        },
    ))
    story.append(sp(10))
    story.append(code_block([
        '# rle-ui/config/index.js — API Gateway endpoint configuration',
        "REST_URL: process.env.REST_URL ||",
        "  'https://a30684yvz6.execute-api.us-east-2.amazonaws.com/Prod'",
        '',
        "ANALYTICS_URL: process.env.ANALYTICS_URL ||",
        "  'https://a30684yvz6.execute-api.us-east-2.amazonaws.com/Prod'",
        '',
        '# Override for environment-specific deployments via ENV variable',
        'REST_URL=https://api.dev.rcx.loyaltymethods.com npm start',
    ], title='API Gateway URL configuration'))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 5 — Storage: S3, EFS
# ══════════════════════════════════════════════════════════════════════════════
def pg_storage():
    story = []
    story += [section_header('Storage Services', 'Amazon S3 · Amazon EFS'), sp(14)]

    story.append(section_header('Amazon S3 — Simple Storage Service', ''))
    story.append(sp(8))
    story.append(callout_box(
        'S3 is used across three distinct project types in RCX: '
        '(1) CSV file archiving in rle-api after ingestion, '
        '(2) Full FX rate file management in rcx-fx-metadata, and '
        '(3) Configuration backup and artifact storage in the Jenkins DCF tool. '
        'Access is via IAM role (DefaultAWSCredentialsProviderChain) — no hardcoded keys in code.',
        prefix='S3 usage pattern:',
        style='blue',
    ))
    story.append(sp(10))
    story.append(wide_table(
        headers=['Project', 'S3 Operations Used', 'Purpose', 'Evidence File'],
        rows=[
            ['rle-api',
             'moveS3File (move/copy objects)',
             'Archive processed CSV files after ingestion into RCX member data',
             'lib/csv-ingestion/modules/archive-s3-files.js'],
            ['rcx-fx-metadata',
             'getBucketLocation, getObject, listObjectsV2, upload, deleteObject, put_object_acl',
             'Full FX rate file lifecycle: validate bucket region, fetch rates, upload updated rates, set public read ACL',
             'lib/utils/s3.js  +  lib/model-funcs/s3-connection.js'],
            ['rcx-7gt-proxy',
             'Spring Integration AWS S3 (spring-integration-aws:3.0.7)',
             '7GT proxy integration — S3-backed message routing for 7-Eleven integration',
             'pom.xml (aws-java-sdk-s3 v1.12.757)'],
            ['rcx-devops Jenkins DCF',
             'boto3 S3 client (dcf/aws/s3.py)',
             'Dynamic Configuration Framework — store/retrieve pipeline configs in S3 buckets',
             'infrastructure/jenkins/dcf/dcf/aws/s3.py'],
            ['rcx-devops SEI CompQ',
             'boto3 S3 → Elasticsearch transfer',
             'Transfer CompQueue audit data from S3 to Elasticsearch for reporting',
             'infrastructure/sei/sei-compq-s3-to-es/transfer.py'],
        ],
        col_widths=[3.0*cm, 4.0*cm, 5.5*cm, CW - 3.0*cm - 4.0*cm - 5.5*cm],
    ))
    story.append(sp(10))

    story.append(code_block([
        '# rcx-fx-metadata/lib/utils/s3.js — Full S3 client pattern',
        "const AWS = require('aws-sdk');",
        "const s3 = new AWS.S3();",
        '',
        '// Validate bucket region before operations',
        "const { LocationConstraint } = await s3.getBucketLocation({ Bucket }).promise();",
        '',
        '// Download FX rate file',
        "const data = await s3.getObject({ Bucket, Key: filePath }).promise();",
        '',
        '// Upload with SHA256 tag for integrity',
        "await s3.upload({ Bucket, Key, Body: content,",
        "  Tagging: `SHA256=${hash}` }).promise();",
        '',
        '// List files with prefix filter',
        "const { Contents } = await s3.listObjectsV2({ Bucket, Prefix }).promise();",
        '',
        '// Delete file after processing',
        "await s3.deleteObject({ Bucket, Key }).promise();",
    ], title='S3 client pattern — rcx-fx-metadata/lib/utils/s3.js'))
    story.append(sp(12))

    story.append(section_header('Amazon EFS — Elastic File System', ''))
    story.append(sp(8))
    story.append(two_col_cards(
        left={
            'title': 'JenkinsHomeEFS',
            'color': C_CICD,
            'items': [
                'Mount targets: Build1Subnet + Build2Subnet',
                'Security group: JenkinsHomeSecurityGroup',
                'Mounted at: /var/jenkins_home',
                'Purpose: persist jobs, plugins, credentials, workspace across EC2 instance replacements',
                'Cross-AZ: both AZs mount the same EFS for HA',
            ],
        },
        right={
            'title': 'NexusEFS',
            'color': C_CICD,
            'items': [
                'Mount targets: Build1Subnet + Build2Subnet',
                'Security group: NexusEfsSecurityGroup',
                'Mounted at: /nexus-data',
                'Purpose: persist Maven/npm artifacts across restarts — prevents re-downloading dependencies',
                'Critical for CI speed — cold starts without EFS take 30+ min',
            ],
        },
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 6 — Databases: DynamoDB, RDS Aurora, Redshift, MongoDB on EC2
# ══════════════════════════════════════════════════════════════════════════════
def pg_databases():
    story = []
    story += [section_header('Database Services', 'DynamoDB · RDS Aurora · Redshift · MongoDB on EC2'), sp(14)]

    story.append(section_header('Amazon DynamoDB — Checkpoint Store', ''))
    story.append(sp(8))
    story.append(callout_box(
        'DynamoDB is used exclusively by the middleware buffer consumer services as a '
        'checkpoint/sync-point store. When Kafka consumers process events, they record '
        'their last processed offset into DynamoDB — this ensures exactly-once processing '
        'and recovery after restarts. It is NOT used as a primary application database.',
        prefix='How DynamoDB is used:',
        style='blue',
    ))
    story.append(sp(8))
    story.append(wide_table(
        headers=['Project', 'DynamoDB SDK', 'Table Usage', 'Configuration Property'],
        rows=[
            ['rcx-buffer-consumer-common',
             'aws-java-sdk-dynamodb v1.12.782',
             'checkPointCollection: offset tracking table; syncPointCollection: sync coordination table',
             'application.yml: dbType=dynamodb, databaseEndPoint=${DYNAMODB_ENDPOINT}'],
            ['rcx-kafka-buffer-consumer',
             'aws-java-sdk-dynamodb v1.12.744',
             'Same checkpoint pattern — Kafka topic partition offset persistence',
             'Inherits from rcx-buffer-consumer-common DynamoDbService'],
            ['rcx-mgm-buffer-consumer',
             'aws-java-sdk-dynamodb v1.12.747',
             'MGM (MGM Resorts) buffer consumer checkpointing',
             'awsRegion=${AWS_DEFAULT_REGION}'],
        ],
        col_widths=[4.0*cm, 4.0*cm, 5.0*cm, CW - 4.0*cm - 4.0*cm - 5.0*cm],
    ))
    story.append(sp(10))
    story.append(code_block([
        '# rcx-sei-proxy-config: bufferq-consumer application.yml',
        'stream:',
        '  checkpoint:',
        '    dbType: dynamodb',
        '    databaseEndPoint: ${DYNAMODB_ENDPOINT}',
        '    awsRegion: ${AWS_DEFAULT_REGION}',
        '    checkPointCollection: sei-checkpoint-table',
        '    syncPointCollection: sei-syncpoint-table',
        '',
        '# DynamoDbService.java operations used:',
        '# DynamoDb.getItem()    — read last checkpoint',
        '# DynamoDb.putItem()    — write new checkpoint after processing',
        '# DynamoDb.query()      — range queries for recovery',
        '# DynamoDb.updateItem() — atomic checkpoint updates',
    ], title='DynamoDB checkpoint configuration'))
    story.append(sp(12))

    story.append(section_header('Amazon RDS Aurora (PostgreSQL) — Multi-Tenant Deployments', ''))
    story.append(sp(8))
    story.append(callout_box(
        'RDS Aurora is provisioned via CloudFormation in multi-tenant deployments '
        '(infrastructure/multi-tenant/creation/cloudformation/). It is NOT used in '
        'the standard single-tenant rcx-devops stack. Aurora PostgreSQL is used for '
        'relational data requirements in specific enterprise client deployments.',
        prefix='When used:',
        style='orange',
    ))
    story.append(sp(10))

    story.append(section_header('Amazon Redshift — Data Warehouse & Analytics', ''))
    story.append(sp(8))
    story.append(wide_table(
        headers=['Redshift Component', 'Details', 'RCX Usage'],
        rows=[
            ['Cluster Provisioning',  'CloudFormation: AWS::Redshift::Cluster',
             'Multi-tenant deployments — analytics cluster per large client'],
            ['Authorization',         'Endpoint: redshift-data-rcx-dev3-auth.lmvi.net',
             'Custom auth service for Redshift schema/user access control (docs/redshift-auth.md)'],
            ['ETL Migration',         'infrastructure/scripts/ETL_Migration_aurora/migrate_redshift_to_aurora.py',
             'Python boto3 script to migrate data from Redshift to Aurora PostgreSQL'],
            ['Audit Scripts',         'infrastructure/scripts/Redshift_Resource_Identifiers/redshift_uppercase-audit.py',
             'boto3 script to audit Redshift resource naming and uppercase identifiers'],
        ],
        col_widths=[3.5*cm, 5.5*cm, CW - 3.5*cm - 5.5*cm],
    ))
    story.append(sp(10))

    story.append(section_header('MongoDB on EC2 — Primary Application Database', ''))
    story.append(sp(8))
    story.append(callout_box(
        'MongoDB is NOT a managed AWS service in RCX — it runs on EC2 instances. '
        'This is a conscious architecture choice for cost control and MongoDB-specific '
        'feature requirements (sharding, oplog configuration). The database tier uses '
        'dedicated DB subnets (10.200.10.0/28) separate from container subnets.',
        prefix='Architecture note:',
        style='navy',
    ))
    story.append(sp(8))
    story.append(wide_table(
        headers=['MongoDB Config', 'Value', 'Purpose'],
        rows=[
            ['Replica Set Name', 'rs0',       'Identifies the replica set for all connection strings'],
            ['Primary Port',     '27017',      'Standard MongoDB port, open only within DB subnet security group'],
            ['Oplog Size',       '10240 MB',   'Large oplog for replica lag tolerance during maintenance windows'],
            ['EBS Volume',       '100 GB gp2', 'Data volume — separate from OS root volume for independent scaling'],
            ['Instance Type',    'm4.large',   'Default; scales to m4.4xlarge for high-volume clients'],
            ['Sharding',         '2 shards',   'Member collection hashed by _id across shard1 + shard2'],
            ['SSL Mode',         'requireSSL', 'All connections encrypted; certs in docker/build/api/ssl/'],
        ],
        col_widths=[3.5*cm, 3.5*cm, CW - 3.5*cm - 3.5*cm],
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 7 — Security: IAM, KMS, Cognito, Secrets Manager
# ══════════════════════════════════════════════════════════════════════════════
def pg_security():
    story = []
    story += [section_header('Security Services', 'AWS IAM · AWS KMS · Amazon Cognito · Secrets Manager'), sp(14)]

    story.append(section_header('AWS IAM — Identity and Access Management', ''))
    story.append(sp(8))
    story.append(callout_box(
        'IAM is the foundation of all AWS access in RCX. Every ECS task has a task role, '
        'every EC2 instance has an instance profile, and every SDK call uses the '
        'DefaultAWSCredentialsProviderChain — meaning code never needs hardcoded credentials.',
        prefix='Core principle:',
        style='navy',
    ))
    story.append(sp(10))
    story.append(wide_table(
        headers=['IAM Role', 'Principal', 'Permissions', 'Used By'],
        rows=[
            ['ecsTaskRole',       'ecs-tasks.amazonaws.com', 'Application-level AWS calls (S3, DynamoDB, etc.)',
             'All ECS task definitions — container runtime permissions'],
            ['ecsServiceRole',    'ecs.amazonaws.com',       'AmazonEC2ContainerServiceRole (managed)',
             'ECS service management — register targets, deregister, etc.'],
            ['ecsInstanceRole',   'ec2.amazonaws.com',       'EC2ContainerService + CloudWatch logs',
             'EC2 worker nodes running ECS containers'],
            ['ecsAutoscaleRole',  'application-autoscaling', 'ECSAutoscaleRole (managed)',
             'Auto Scaling — ECS service scaling policies'],
            ['JenkinsRole',       'ec2.amazonaws.com',       'logs:*, ecs:*, ecr:* (all actions)',
             'Jenkins EC2 — build pipelines, push images, deploy services'],
            ['InstanceRole',      'ec2.amazonaws.com',       'CloudWatch logs write',
             'Admin, Nexus, Kafka, MongoDB instances — basic logging'],
        ],
        col_widths=[3.5*cm, 4.0*cm, 4.5*cm, CW - 3.5*cm - 4.0*cm - 4.5*cm],
    ))
    story.append(sp(12))

    story.append(section_header('AWS KMS — Key Management Service', ''))
    story.append(sp(8))
    story.append(two_col_cards(
        left={
            'title': 'SecretsKey Configuration',
            'color': C_SECURITY,
            'items': [
                'Key alias: rcx-secrets-key',
                'Description: Master Key for encrypting RCX secrets',
                'Key rotation: ENABLED (annual auto-rotation)',
                'Root IAM: full kms:* permissions',
                'Instance roles: kms:Decrypt only',
                'Used to encrypt: DB passwords, JWT secrets, API keys',
            ],
        },
        right={
            'title': 'What KMS Protects',
            'color': C_RED,
            'items': [
                'JWT_SECRET: hashed signing key (ECS env var)',
                'JWT_PL_SECRET: partner-level JWT key',
                'MongoDB credentials (connection string passwords)',
                'Kafka SSL keystore passwords',
                'SMTP credentials for email notifications',
                'Nexus repository credentials',
            ],
        },
    ))
    story.append(sp(12))

    story.append(section_header('Amazon Cognito — User Authentication', ''))
    story.append(sp(8))
    story.append(callout_box(
        'Cognito is used exclusively for authenticating users of member-facing portals '
        'and the environment management console. It is NOT used for API-to-API auth '
        '(that uses JWT with custom secrets). Cognito issues JWTs that the portal '
        'Node.js backends validate using the Cognito JWKS endpoint.',
        prefix='Cognito scope:',
        style='blue',
    ))
    story.append(sp(8))
    story.append(wide_table(
        headers=['Project', 'Cognito Config', 'User Pool ID', 'Purpose'],
        rows=[
            ['rcx-member-self-service-portal',
             'aws-sdk v2.768 + amazon-cognito-identity-js v4.4',
             'us-west-2_1EytSWXQu',
             'Member login for self-service portal (view points, redeem rewards)'],
            ['rcx-member-self-service-portal-ng',
             'aws-sdk v2.1562 + amazon-cognito-identity-js v6.3.7',
             'us-west-2_1EytSWXQu',
             'Angular rewrite of member portal — same Cognito pool'],
            ['rcx-env-mgmt-console',
             'aws-sdk v2.768 + amazon-cognito-identity-js v4.4',
             'us-west-2_1EytSWXQu',
             'DevOps team login for environment management dashboard'],
        ],
        col_widths=[4.0*cm, 4.5*cm, 3.5*cm, CW - 4.0*cm - 4.5*cm - 3.5*cm],
    ))
    story.append(sp(10))
    story.append(code_block([
        '# rcx-member-self-service-portal/config/index.js',
        "COGNITO_USER_POOL_ID: process.env.COGNITO_USER_POOL_ID || 'us-west-2_1EytSWXQu'",
        "COGNITO_CLIENT_ID:    process.env.COGNITO_CLIENT_ID || '3klne9ko7nlkesj3f9aaecub30'",
        "AWS_DEFAULT_REGION:   process.env.AWS_DEFAULT_REGION || 'us-west-2'",
        '',
        '# modules/cognito.js — JWT validation flow',
        "const CognitoUserPool = require('amazon-cognito-identity-js').CognitoUserPool;",
        "const poolData = { UserPoolId: config.COGNITO_USER_POOL_ID,",
        "                   ClientId: config.COGNITO_CLIENT_ID };",
        "const userPool = new CognitoUserPool(poolData);",
    ], title='Cognito configuration — rcx-member-self-service-portal'))
    story.append(sp(10))

    story.append(section_header('AWS Secrets Manager', ''))
    story.append(sp(8))
    story.append(callout_box(
        'Secrets Manager is used in multi-tenant CloudFormation stacks '
        '(infrastructure/multi-tenant/creation/cloudformation/) to store database '
        'passwords, service API keys, and inter-service credentials. Each secret is '
        'encrypted with the KMS SecretsKey and accessed at container startup via '
        'the AWS SDK credential chain — never baked into the Docker image.',
        prefix='Secrets Manager usage:',
        style='orange',
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 8 — Monitoring: CloudWatch, OpenSearch
# ══════════════════════════════════════════════════════════════════════════════
def pg_monitoring():
    story = []
    story += [section_header('Monitoring & Observability', 'Amazon CloudWatch · Amazon OpenSearch/Elasticsearch'), sp(14)]

    story.append(section_header('Amazon CloudWatch — Logs & Metrics', ''))
    story.append(sp(8))
    story.append(callout_box(
        'CloudWatch Logs is the centralized log store for ALL ECS containers and EC2 '
        'instances. Each ECS task definition specifies a log group with 7-day retention. '
        'Jenkins also ships its logs to CloudWatch. The CloudWatch log driver is configured '
        'in every ECS task definition automatically via the rcx-ecs.yaml CloudFormation template.',
        prefix='CloudWatch in RCX:',
        style='blue',
    ))
    story.append(sp(10))
    story.append(wide_table(
        headers=['CloudWatch Log Group', 'Retention', 'Source', 'What Gets Logged'],
        rows=[
            ['{Name}-{Env}-Responsys',          '7 days', 'ECS Task',  'Responsys integration events, partner API calls'],
            ['{Name}-{Env}-Processor',           '7 days', 'ECS Task',  'Transaction processing: points accrual, redemption'],
            ['{Name}-{Env}-Analytics',           '7 days', 'ECS Task',  'Analytics query results, BI request logs'],
            ['{Name}-{Env}-Activity-Handler',    '7 days', 'ECS Task',  'Activity event processing: earn, burn, adjust'],
            ['{Name}-{Env}-CRUD',                '7 days', 'ECS Task',  'Member CRUD operations, API request/response'],
            ['{Name}-{Env}-Level-Two-Handler',   '7 days', 'ECS Task',  'L2 event handling: complex loyalty rule processing'],
            ['{Name}-{Env}-Level-Two-Transform', '7 days', 'ECS Task',  'L2 data transformation pipeline logs'],
            ['{Name}-{Env}-Member-Event-Pub',    '7 days', 'ECS Task',  'Kafka message publishing: member events to topics'],
            ['{Name}-{Env}-Event-Source',        '7 days', 'ECS Task',  'Event source consumption from Kafka topics'],
            ['{Name}-{Env}-UI',                  '7 days', 'ECS Task',  'Nginx access/error logs for React frontend'],
            ['Jenkins-logs',                     '7 days', 'EC2 Jenkins', 'Build job output, pipeline execution logs'],
        ],
        col_widths=[5.0*cm, 2.0*cm, 2.5*cm, CW - 5.0*cm - 2.0*cm - 2.5*cm],
    ))
    story.append(sp(10))
    story.append(code_block([
        '# ECS Task Definition — CloudWatch log configuration (rcx-ecs.yaml)',
        'LogConfiguration:',
        '  LogDriver: awslogs',
        '  Options:',
        '    awslogs-group:  !Ref ProcessorLogGroup',
        '    awslogs-region: !Ref AWS::Region',
        '',
        '# IAM permission required (ecsInstanceRole):',
        'logs:CreateLogGroup',
        'logs:CreateLogStream',
        'logs:PutLogEvents',
        '',
        '# View logs via AWS CLI',
        'aws logs tail /Name-Dev-CRUD --follow --profile lm.aws.dev',
    ], title='CloudWatch Logs configuration and access'))
    story.append(sp(12))

    story.append(section_header('Amazon OpenSearch / Elasticsearch — CompQueue Audit', ''))
    story.append(sp(8))
    story.append(callout_box(
        'The RCX CompQueue (Compression Queue) processor writes audit records to an '
        'AWS-managed Elasticsearch/OpenSearch domain. Every loyalty transaction flows '
        'through the CompQueue before being forwarded to RCX — so OpenSearch contains '
        'a complete auditable history of all transactions. Requests are signed with '
        'AWS Signature V4 using the AWSRequestSigningApacheInterceptor pattern.',
        prefix='OpenSearch audit trail:',
        style='navy',
    ))
    story.append(sp(8))
    story.append(wide_table(
        headers=['Project', 'OpenSearch SDK', 'Domain Endpoint', 'Data Stored'],
        rows=[
            ['rcx-sei-compq-processor',
             'elasticsearch-rest-high-level-client v6.8.0 + AWS4Signer',
             'vpc-rcx-sei-dev-lquz6l3pnv5szgmubznba7eswa.us-west-2.es.amazonaws.com',
             'SEI CompQueue audit records: every POS transaction with full request/response'],
            ['rcx-compqueue-processor',
             'elasticsearch-rest-high-level-client v6.8.0 + spring-integration-aws v3.0.7',
             'Environment-specific ES domain (ES_ENDPOINT env var)',
             'Generic CompQueue records: loyalty processing audit trail'],
        ],
        col_widths=[4.0*cm, 4.5*cm, 5.0*cm, CW - 4.0*cm - 4.5*cm - 5.0*cm],
    ))
    story.append(sp(10))
    story.append(code_block([
        '# ElasticsearchConfig.java — AWS-signed ES client',
        'AWS4Signer signer = new AWS4Signer();',
        'signer.setServiceName("es");',
        'signer.setRegionName(region);  // us-west-2',
        '',
        'AWSCredentialsProvider credProvider =',
        '    new DefaultAWSCredentialsProviderChain();',
        '',
        'HttpRequestInterceptor interceptor =',
        '    new AWSRequestSigningApacheInterceptor("es", signer, credProvider);',
        '',
        '# application.yml configuration',
        'elasticsearch:',
        '  endpoint: ${ES_ENDPOINT}',
        '  serviceName: es',
        '  region: ${ES_REGION:us-west-2}',
    ], title='AWS Signature V4 signed OpenSearch client'))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 9 — Messaging + CI/CD/Registry
# ══════════════════════════════════════════════════════════════════════════════
def pg_messaging_cicd():
    story = []
    story += [section_header('Messaging & CI/CD Services', 'SNS · Kafka on EC2 · ECR · CloudFormation · SSM'), sp(14)]

    story.append(section_header('Amazon SNS — Simple Notification Service', ''))
    story.append(sp(8))
    story.append(two_col_cards(
        left={
            'title': 'SNS in rcx-devops',
            'color': C_MESSAGING,
            'items': [
                'Topic: rcxSNS',
                'Subscription: rcx-devops@loyaltymethods.com',
                'Protocol: email',
                'Triggers: ECS AutoScaling Group events',
                'Events: EC2_INSTANCE_LAUNCH, EC2_INSTANCE_TERMINATE',
                'Purpose: alert DevOps team on scaling events',
            ],
        },
        right={
            'title': 'Kafka on EC2 (Primary Messaging Bus)',
            'color': C_BROWN,
            'items': [
                'Version: Kafka 0.11.0.0 (self-managed on EC2)',
                'Partitions: 10 per topic (default)',
                'Replication: configurable per topic',
                'Retention: 168 hours (7 days)',
                'Log segment: 1 GB max',
                'SSL port: 9093 (plaintext: 9092)',
                'Zookeeper: localhost:2181',
            ],
        },
    ))
    story.append(sp(12))

    story.append(section_header('Amazon ECR — Elastic Container Registry', ''))
    story.append(sp(8))
    story.append(callout_box(
        'ECR is the Docker image registry for ALL RCX projects. '
        'Every Dockerfile in every project pulls a base image from the RCX ECR account '
        '(254847454774.dkr.ecr.*.amazonaws.com). Jenkins pushes built images to ECR '
        'after every successful build. ECS pulls images from ECR when deploying services.',
        prefix='ECR is universal:',
        style='blue',
    ))
    story.append(sp(8))
    story.append(wide_table(
        headers=['ECR Image', 'Used By Projects', 'Region', 'Description'],
        rows=[
            ['rcx-nodejs-build:<version>',    'rle-api, rle-ui, all Node.js SBI builds',
             'us-west-2',   'Node.js build image with npm, git, build tools'],
            ['rcx-nodejs-base:<version>',     'rle-ui, rcx-member-self-service-portal',
             'ap-southeast-1', 'Node.js runtime base for production containers'],
            ['rcx-java-build:<version>',      'All Java middleware services',
             'us-west-2',   'Java 21 + Maven build image'],
            ['rcx-java-base:<version>',       'All Java middleware services',
             'us-west-2',   'JRE-only production runtime base (no build tools)'],
            ['prod-crud-<ver>-<build>',       'ECS crud service',
             'us-west-2',   'Production CRUD API image'],
            ['prod-ui-<ver>-<build>',         'ECS UI service',
             'us-west-2',   'Production React UI image (Nginx served)'],
            ['dev-crud-<ver>-<build>',        'Local dev docker-compose',
             'us-west-2',   'Development CRUD image with dev tools'],
        ],
        col_widths=[4.5*cm, 4.5*cm, 3.0*cm, CW - 4.5*cm - 4.5*cm - 3.0*cm],
    ))
    story.append(sp(10))
    story.append(code_block([
        '# Login to ECR (expires every 8 hours)',
        'aws --profile docker-registry ecr get-login --no-include-email | bash',
        '',
        '# Or use alias in rcx-devbox:',
        'reglogin',
        '',
        '# Dockerfile pattern — all RCX projects:',
        'ARG ECR_HOST=254847454774.dkr.ecr.us-west-2.amazonaws.com',
        'ARG NODE_VERSION=20.11.1',
        'FROM ${ECR_HOST}/rcx-nodejs-build:${NODE_VERSION}',
        '',
        '# ECR image naming convention:',
        '# <type>-<service>-<version>-<jenkins-build-number>',
        '# e.g.  prod-crud-1.15.0-247',
    ], title='ECR login and Dockerfile pattern'))
    story.append(sp(12))

    story.append(section_header('AWS CloudFormation & SSM Parameter Store', ''))
    story.append(sp(8))
    story.append(two_col_cards(
        left={
            'title': 'CloudFormation Templates',
            'color': C_CICD,
            'items': [
                '9 templates per cluster (devops stack)',
                'rcx-vpc.json → rcx-iam.json → rcx-kms.json → rcx-database.json',
                '→ rcx-kafka.json → rcx-jenkins.json → rcx-nexus.yaml',
                '→ rcx-ecs.yaml → rcx-ecs-alb.yaml',
                'Multi-tenant stack adds: RDS, Redshift, Cognito, DynamoDB, Lambda',
                'Ansible for Zookeeper version upgrades',
            ],
        },
        right={
            'title': 'SSM Parameter Store',
            'color': C_MGMT,
            'items': [
                'Used by: rcx-env-mgmt-console, Jenkins DCF',
                'Jenkins DCF: infrastructure/jenkins/dcf/dcf/aws/parameter_store.py',
                'Stores: service URLs, Kibana endpoints, env state flags',
                'rcx-env-mgmt-console/controllers/aws.js reads SSM',
                'IAM: InstanceRole has ssm:GetParameter permission',
                'No secrets in SSM — those go to Secrets Manager',
            ],
        },
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 10 — Project × Service Matrix
# ══════════════════════════════════════════════════════════════════════════════
def pg_matrix():
    story = []
    story += [section_header('Project × Service Matrix', 'Which RCX project uses which AWS service'), sp(14)]

    story.append(callout_box(
        'Use this matrix to quickly find which AWS services a given project depends on, '
        'or to understand the blast radius of an AWS service change. '
        '"✓" = direct SDK/CloudFormation usage. "via" = indirect through infra.',
        prefix='How to read:',
        style='blue',
    ))
    story.append(sp(10))

    # Split into two tables to fit page width
    story.append(Paragraph('<b>Part A — Compute, Storage &amp; Auth services</b>', ST['body']))
    story.append(sp(6))
    story.append(wide_table(
        headers=['Project / Repo', 'EC2/ECS', 'S3', 'DynamoDB', 'Cognito', 'ECR'],
        rows=[
            ['rcx-devops',               'CloudFormation', '✓ DCF/CompQ', '✓ WU scripts', '✓ CFN',         '✓ build scripts'],
            ['rle-api',                  'via ECS',        '✓ csv-ingest','—',             '—',             '✓ Dockerfile'],
            ['rle-ui',                   'via ECS',        '—',           '—',             '—',             '✓ Dockerfile'],
            ['middleware (bp/wu/ta/sei)', 'via ECS',        '✓ 7gt-proxy', '✓ buf-consumer','—',             '✓ Dockerfile'],
            ['rcx-fx-metadata',          'via ECS',        '✓ full client','—',            '—',             '✓ Dockerfile'],
            ['rcx-member-self-svc-portal','via ECS',        '—',           '—',             '✓ JWT auth',    '✓ Dockerfile'],
            ['rcx-mssp-ng',              'via ECS',        '—',           '—',             '✓ JWT v6.3',    '✓ Dockerfile'],
            ['rcx-env-mgmt-console',     'via ECS+EC2',    '—',           '—',             '✓ login',       '✓ Dockerfile'],
            ['rcx-sei-compq-processor',  'via ECS',        '—',           '—',             '—',             '✓ Dockerfile'],
            ['rcx-activity-history-*',   'via ECS',        '—',           '—',             '—',             '✓ Dockerfile'],
            ['rcx-event-publisher',      'via ECS',        '—',           '—',             '—',             '✓ Dockerfile'],
            ['rcx-api-security-common',  'library',        '—',           '—',             '—',             'via consumers'],
        ],
        col_widths=[4.5*cm, 2.2*cm, 2.5*cm, 2.8*cm, 2.5*cm, CW - 4.5*cm - 2.2*cm - 2.5*cm - 2.8*cm - 2.5*cm],
    ))
    story.append(sp(10))
    story.append(Paragraph('<b>Part B — Monitoring, Security &amp; Developer tooling</b>', ST['body']))
    story.append(sp(6))
    story.append(wide_table(
        headers=['Project / Repo', 'CloudWatch', 'OpenSearch', 'IAM', 'SSM/Secrets', 'Redshift/RDS'],
        rows=[
            ['rcx-devops',               '✓ log groups', '✓ SEI transfer', '✓ all roles',   '✓ DCF param store', '✓ CloudFormation'],
            ['rle-api',                  'via ECS task', '—',              '✓ task role',   '—',                 '—'],
            ['rle-ui',                   'via ECS task', '—',              'via ECR pull',  '—',                 '—'],
            ['middleware (bp/wu/ta/sei)', 'via ECS task', '✓ compq proc',  '✓ AWS4Signer',  '—',                 '—'],
            ['rcx-fx-metadata',          'via ECS task', '—',              '✓ SDK creds',   '—',                 '—'],
            ['rcx-member-self-svc-portal','via ECS task', '—',              '✓ cred chain',  '—',                 '—'],
            ['rcx-mssp-ng',              'via ECS task', '—',              '✓ cred chain',  '—',                 '—'],
            ['rcx-env-mgmt-console',     'via ECS task', '—',              '✓ EC2 describe','✓ SSM getParam',    '—'],
            ['rcx-sei-compq-processor',  'via ECS task', '✓ AWS4Signer',  '✓ DefaultChain','—',                 '—'],
            ['rcx-activity-history-*',   'via ECS task', '—',              'via task role', '—',                 '—'],
            ['rcx-event-publisher',      'via ECS task', '—',              'via task role', '—',                 '—'],
            ['rcx-api-security-common',  '—',            '—',              '—',             '—',                 '—'],
        ],
        col_widths=[4.5*cm, 2.8*cm, 2.5*cm, 2.5*cm, 3.0*cm, CW - 4.5*cm - 2.8*cm - 2.5*cm - 2.5*cm - 3.0*cm],
    ))
    story.append(sp(12))

    story.append(section_header('Services by Usage Frequency', ''))
    story.append(sp(8))
    story.append(two_col_cards(
        left={
            'title': 'Used by ALL projects',
            'color': C_NAVY,
            'items': [
                'ECR — every Dockerfile pulls from ECR',
                'IAM — every container has a task role',
                'CloudWatch — every ECS task logs here',
                'EC2/ECS — every service runs as a container',
            ],
        },
        right={
            'title': 'Used by specific project types',
            'color': C_TEAL,
            'items': [
                'Cognito: member portals + env console',
                'DynamoDB: middleware buffer consumers only',
                'OpenSearch: CompQueue processors only',
                'S3: CSV ingestion, FX metadata, DevOps tooling',
                'Redshift: analytics/ETL pipelines only',
                'RDS Aurora: multi-tenant enterprise deployments',
            ],
        },
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 11 — Developer Role Guide
# ══════════════════════════════════════════════════════════════════════════════
def pg_role_guide():
    story = []
    story += [section_header('Developer Role Guide', 'Which AWS services matter most for your role'), sp(14)]

    story.append(callout_box(
        'Not every developer needs to know every AWS service deeply. '
        'This guide maps each developer role to the AWS services they interact with daily, '
        'the services they should understand at an architecture level, '
        'and the services they can safely treat as a black box.',
        prefix='How to use this guide:',
        style='navy',
    ))
    story.append(sp(14))

    story.extend(tech_card_grid([
        {
            'title': 'Backend Developer (Node.js / rle-api)',
            'color': C_TEAL,
            'what': 'Writes business logic for loyalty APIs (CRUD, Processor, Analytics, Activity Handler)',
            'like': 'Must know: S3 (csv ingestion), CloudWatch Logs (debugging), ECR (image builds). Should understand: ECS task roles (IAM), API Gateway (endpoint routing)',
            'where': 'Daily: aws logs tail, ECR login. Weekly: S3 bucket ops, CloudWatch metrics',
        },
        {
            'title': 'Java / Spring Boot Developer (Middleware)',
            'color': C_BLUE,
            'what': 'Builds middleware services (BP, WU, TA, SEI) with Spring Integration + Kafka',
            'like': 'Must know: DynamoDB (checkpointing), OpenSearch (compqueue audit), IAM credential chain, ECR. Should understand: SSM Parameter Store (config injection), CloudWatch Logs',
            'where': 'Daily: DynamoDB table ops, OpenSearch indexing, ECR builds. Regularly: SSM params, CloudWatch',
        },
        {
            'title': 'Frontend Developer (React / rle-ui)',
            'color': C_GREEN,
            'what': 'Builds RCX React UI and member-facing portals (MSSP, MSSP-NG)',
            'like': 'Must know: Cognito (auth for MSSP), API Gateway (REST_URL endpoint), ECR (Dockerfile). Should understand: CloudFront (if CDN used), ALB (routing). Black box: EC2, ECS, VPC',
            'where': 'Daily: Cognito JWT testing, API Gateway URL config. Occasionally: ECR builds',
        },
        {
            'title': 'DevOps / Infrastructure Engineer',
            'color': C_NAVY,
            'what': 'Owns all AWS infrastructure: provisioning, deployment, monitoring, incident response',
            'like': 'Must know EVERYTHING. Primary focus: CloudFormation (infra-as-code), ECS + EC2 (compute), VPC (networking), IAM (access), KMS (encryption), ALB (routing), CloudWatch (monitoring), ECR (registry)',
            'where': 'Daily: CloudFormation deploys, ECS service scaling, CloudWatch log tailing, ECR pushes, SSM updates. On-call: ALB health checks, auto-scaling events, SNS alerts',
        },
        {
            'title': 'Data / Analytics Engineer',
            'color': C_BROWN,
            'what': 'Works on ETL pipelines, Redshift analytics, MongoDB → Redshift migration, FX rates',
            'like': 'Must know: Redshift (analytics warehouse), S3 (data staging for ETL), DynamoDB (Kafka offsets for streaming ETL). Should understand: RDS Aurora (new analytics target), Lambda (ETL triggers), CloudWatch (pipeline monitoring)',
            'where': 'Daily: Redshift query/auth, S3 data staging. Weekly: DynamoDB checkpoint management, ETL migration scripts',
        },
        {
            'title': 'QA / Test Engineer',
            'color': C_PURPLE,
            'what': 'Validates services in AWS test environments (qa1, qa2, perf)',
            'like': 'Must know: CloudWatch Logs (finding errors), ECS console (service status, task counts), ECR (which image version is deployed). Should understand: ALB target group health checks, auto-scaling (why tasks restart), SSM (environment config values)',
            'where': 'Daily: CloudWatch Logs tailing for errors, ECS console for service health. Per release: ECR image version verification, ALB health check status',
        },
    ]))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 12 — Top AWS Services by Developer Role (detailed)
# ══════════════════════════════════════════════════════════════════════════════
def pg_role_detail():
    story = []
    story += [section_header('AWS Services — Role Priority Rankings', 'Know these first based on your daily work'), sp(14)]

    story.append(Paragraph('<b>Part A — Backend, Java/Middleware, Frontend developers</b>', ST['body']))
    story.append(sp(6))
    story.append(wide_table(
        headers=['AWS Service', 'Backend (Node.js)', 'Java / Middleware', 'Frontend Developer'],
        rows=[
            ['EC2',             'Read-only',  'Read-only',  'Black box'],
            ['ECS',             'Know well',  'Know well',  'Basics'],
            ['Auto Scaling',    'Basics',     'Basics',     'Black box'],
            ['VPC / Subnets',   'Basics',     'Basics',     'Black box'],
            ['ALB',             'Basics',     'Basics',     'Basics'],
            ['Route 53',        'Basics',     'Basics',     'Basics'],
            ['API Gateway',     'Know well',  'Basics',     'CRITICAL'],
            ['S3',              'CRITICAL',   'Know well',  'Basics'],
            ['EFS',             'Black box',  'Black box',  'Black box'],
            ['DynamoDB',        'Black box',  'CRITICAL',   'Black box'],
            ['RDS Aurora',      'Black box',  'Basics',     'Black box'],
            ['Redshift',        'Black box',  'Black box',  'Black box'],
            ['IAM',             'Basics',     'Know well',  'Basics'],
            ['KMS',             'Black box',  'Black box',  'Black box'],
            ['Cognito',         'Black box',  'Black box',  'CRITICAL'],
            ['Secrets Manager', 'Black box',  'Basics',     'Black box'],
            ['CloudWatch Logs', 'CRITICAL',   'CRITICAL',   'Know well'],
            ['OpenSearch/ES',   'Black box',  'CRITICAL',   'Black box'],
            ['SNS',             'Black box',  'Black box',  'Black box'],
            ['ECR',             'Know well',  'Know well',  'Know well'],
            ['CloudFormation',  'Black box',  'Black box',  'Black box'],
            ['SSM Param Store', 'Basics',     'Know well',  'Black box'],
        ],
        col_widths=[3.8*cm, 4.5*cm, 4.5*cm, CW - 3.8*cm - 4.5*cm - 4.5*cm],
    ))
    story.append(sp(10))
    story.append(Paragraph('<b>Part B — DevOps, Data/Analytics, QA engineers</b>', ST['body']))
    story.append(sp(6))
    story.append(wide_table(
        headers=['AWS Service', 'DevOps Engineer', 'Data / Analytics', 'QA / Test Engineer'],
        rows=[
            ['EC2',             'CRITICAL',   'Read-only',  'Read-only'],
            ['ECS',             'CRITICAL',   'Basics',     'Know well'],
            ['Auto Scaling',    'CRITICAL',   'Black box',  'Basics'],
            ['VPC / Subnets',   'CRITICAL',   'Black box',  'Black box'],
            ['ALB',             'CRITICAL',   'Black box',  'Know well'],
            ['Route 53',        'CRITICAL',   'Black box',  'Black box'],
            ['API Gateway',     'Know well',  'Black box',  'Know well'],
            ['S3',              'Know well',  'CRITICAL',   'Basics'],
            ['EFS',             'CRITICAL',   'Black box',  'Black box'],
            ['DynamoDB',        'Know well',  'Know well',  'Basics'],
            ['RDS Aurora',      'Know well',  'Know well',  'Basics'],
            ['Redshift',        'Know well',  'CRITICAL',   'Basics'],
            ['IAM',             'CRITICAL',   'Basics',     'Basics'],
            ['KMS',             'CRITICAL',   'Black box',  'Black box'],
            ['Cognito',         'Know well',  'Black box',  'Know well'],
            ['Secrets Manager', 'CRITICAL',   'Black box',  'Black box'],
            ['CloudWatch Logs', 'CRITICAL',   'Know well',  'CRITICAL'],
            ['OpenSearch/ES',   'Know well',  'Know well',  'Basics'],
            ['SNS',             'Know well',  'Black box',  'Black box'],
            ['ECR',             'CRITICAL',   'Basics',     'Know well'],
            ['CloudFormation',  'CRITICAL',   'Basics',     'Black box'],
            ['SSM Param Store', 'CRITICAL',   'Basics',     'Basics'],
        ],
        col_widths=[3.8*cm, 4.5*cm, 4.5*cm, CW - 3.8*cm - 4.5*cm - 4.5*cm],
    ))
    story.append(sp(12))

    story.append(section_header('Legend', ''))
    story.append(sp(8))
    story.append(two_col_cards(
        left={
            'title': 'Priority Levels',
            'color': C_NAVY,
            'items': [
                'CRITICAL — Use daily, understand deeply, can debug issues independently',
                'Know well — Use regularly, understand architecture, can configure',
                'Basics — Understand what it does, can read logs/status',
                'Black box — Know it exists, no need to interact with it directly',
            ],
        },
        right={
            'title': 'Recommended Learning Path',
            'color': C_TEAL,
            'items': [
                '1. Start with CRITICAL services for your role',
                '2. Learn the AWS Console navigation for each',
                '3. Practice with CLI commands (aws <service> help)',
                '4. Read the CloudFormation template that provisions it',
                '5. Understand the IAM permissions your role needs',
            ],
        },
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 13 — VPC Subnet Architecture
# ══════════════════════════════════════════════════════════════════════════════
def pg_vpc_arch():
    story = []
    story += [section_header('VPC Subnet Architecture', 'CIDR allocation, subnet tiers, and traffic flow'), sp(14)]

    story.append(callout_box(
        'The RCX VPC uses a tiered subnet architecture with 16 subnets across 2 Availability Zones. '
        'Each tier is isolated by security groups — not NACLs — allowing fine-grained '
        'service-to-service access control. The design ensures no direct internet access '
        'to databases, Kafka, or containers.',
        prefix='Design principle:',
        style='navy',
    ))
    story.append(sp(10))

    story.append(wide_table(
        headers=['Subnet Name', 'CIDR (AZ1)', 'CIDR (AZ2)', 'Type', 'What Runs Here'],
        rows=[
            ['Container',   '10.200.0.0/24',    '10.200.1.0/24',   'Private',  'ECS containers (all microservices)'],
            ['Build',       '10.200.20.0/24',   '10.200.21.0/24',  'Private',  'Jenkins, Nexus (CI/CD servers)'],
            ['ELB',         '10.200.100.0/27',  '10.200.101.0/27', 'Public',   'Application Load Balancers (public-facing)'],
            ['Database',    '10.200.10.0/28',   '10.200.10.16/28', 'Private',  'MongoDB replica set nodes'],
            ['Kafka',       '10.200.11.0/28',   '10.200.11.16/28', 'Private',  'Kafka brokers + Zookeeper'],
            ['Admin',       '10.200.250.0/24',  '10.200.251.0/24', 'Public',   'Admin/bastion hosts, management tools'],
            ['VPN',         '10.200.252.0/24',  '10.200.253.0/24', 'Public',   'OpenVPN server (developer access)'],
            ['NAT',         '10.200.255.0/24',  '10.200.254.0/24', 'Public',   'NAT Gateway (outbound internet for private subnets)'],
        ],
        col_widths=[2.5*cm, 3.5*cm, 3.5*cm, 1.8*cm, CW - 2.5*cm - 3.5*cm - 3.5*cm - 1.8*cm],
    ))
    story.append(sp(12))

    story.append(section_header('Traffic Flow Diagram', ''))
    story.append(sp(8))
    story.append(diagram_card([
        arch_flow_row([
            {'label': 'Internet / WU / POS', 'sublabel': 'External traffic',     'color': C_MUTED},
            {'label': 'Internet Gateway',     'sublabel': 'igw attachment',       'color': C_NETWORK},
            {'label': 'VPN / Admin Subnet',   'sublabel': 'Developer access',     'color': C_MGMT},
        ]),
        sp(6),
        arch_flow_row([
            {'label': 'ELB Subnet (Public)',  'sublabel': 'ALB - port 443',       'color': C_NETWORK},
            {'label': 'NAT Subnet',           'sublabel': 'Outbound only',        'color': C_COMPUTE},
            {'label': 'Route 53',             'sublabel': 'DNS resolution',       'color': C_NETWORK},
        ]),
        sp(6),
        arch_flow_row([
            {'label': 'Container Subnet',     'sublabel': 'ECS tasks (private)',  'color': C_TEAL},
            {'label': 'Build Subnet',         'sublabel': 'Jenkins/Nexus',        'color': C_CICD},
            {'label': 'DB + Kafka Subnets',   'sublabel': 'No internet access',   'color': C_DB},
        ]),
    ]))
    story.append(sp(12))

    story.append(section_header('Security Group Access Rules (Key)', ''))
    story.append(sp(8))
    story.append(wide_table(
        headers=['From', 'To', 'Port', 'Protocol', 'Purpose'],
        rows=[
            ['ELB Subnet',      'Container Subnet', '3000',       'TCP', 'ALB → ECS containers (HTTP)'],
            ['Container Subnet','DB Subnet',         '27017',      'TCP', 'ECS services → MongoDB'],
            ['Container Subnet','Kafka Subnet',      '9092/9093',  'TCP', 'ECS services → Kafka (plain/SSL)'],
            ['Build Subnet',    'Container Subnet',  '8080',       'TCP', 'Jenkins → ECS management API'],
            ['Admin Subnet',    'DB Subnet',         '27017',      'TCP', 'Admin access to MongoDB (via bastion)'],
            ['Admin Subnet',    'Kafka Subnet',      '9092/2181',  'TCP', 'Admin Kafka management tools'],
            ['VPN Subnet',      'All Private',       'All',        'TCP', 'Developer VPN access to all private subnets'],
        ],
        col_widths=[3.0*cm, 3.5*cm, 2.5*cm, 2.0*cm, CW - 3.0*cm - 3.5*cm - 2.5*cm - 2.0*cm],
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 14 — Console Navigation Guide
# ══════════════════════════════════════════════════════════════════════════════
def pg_console_nav():
    story = []
    story += [section_header('AWS Console Navigation', 'Where to find each service — step-by-step guide'), sp(14)]

    story.append(callout_box(
        'Use the AWS Console (console.aws.amazon.com) with the correct profile/region. '
        'For RCX development: Region = ap-southeast-1 (Singapore) for most services. '
        'API Gateway is in us-east-2. Cognito User Pool is in us-west-2. '
        'Always check the region dropdown (top-right) before looking for resources.',
        prefix='Region note:',
        style='orange',
    ))
    story.append(sp(12))

    story += step_list([
        {
            'num': 1,
            'title': 'View running ECS services and container health',
            'body': (
                'AWS Console → ECS → Clusters → "rcx" → Services tab. '
                'Click any service to see: Running/Desired/Pending counts, '
                'Events (why containers stopped/started), Tasks (individual container status). '
                'If containers are crash-looping, click on a Task → Logs tab → CloudWatch Logs.'
            ),
            'code': 'Console path: ECS → Clusters → rcx → Services → [service name] → Logs',
        },
        {
            'num': 2,
            'title': 'Tail CloudWatch logs for debugging',
            'body': (
                'AWS Console → CloudWatch → Log groups → search for your service name. '
                'e.g. search "Processor" to find the Processor log group. '
                'Click → Log streams → latest stream. Or use CLI: aws logs tail <group> --follow'
            ),
            'code': 'Console: CloudWatch → Log groups → {Env}-Processor → latest stream',
        },
        {
            'num': 3,
            'title': 'Check ALB target group health (why traffic is failing)',
            'body': (
                'AWS Console → EC2 → Load Balancers → find the ALB. '
                'Click → Target Groups tab → click target group → Targets tab. '
                'Green = healthy, Red = unhealthy (check health check path in the service). '
                'Health check path for all RCX APIs: /api/v1/status'
            ),
            'code': 'Console: EC2 → Target Groups → [group] → Targets → health status',
        },
        {
            'num': 4,
            'title': 'Find ECR image versions deployed',
            'body': (
                'AWS Console → ECR → Repositories → search for "rcx". '
                'Click the repository → Images tab → sorted by pushed date. '
                'Compare image digest with what ECS task definition references to confirm version.'
            ),
            'code': 'Console: ECR → Repositories → prod-crud → Images → latest tags',
        },
        {
            'num': 5,
            'title': 'Read/write SSM Parameter Store values',
            'body': (
                'AWS Console → Systems Manager → Parameter Store. '
                'Search by name or path prefix. Click parameter → Overview tab for current value. '
                'Edit button to update. Used by rcx-env-mgmt-console to store service URLs.'
            ),
            'code': 'Console: Systems Manager → Parameter Store → /rcx/{env}/{key}',
        },
        {
            'num': 6,
            'title': 'Check DynamoDB checkpoint tables (middleware debugging)',
            'body': (
                'AWS Console → DynamoDB → Tables → find sei-checkpoint-table or similar. '
                'Click → Explore items → scan table to see current Kafka consumer offsets. '
                'If a buffer consumer is stuck, delete the checkpoint row to reset to latest offset.'
            ),
            'code': 'Console: DynamoDB → Tables → {checkpoint-table} → Explore items',
        },
        {
            'num': 7,
            'title': 'View Cognito user pool and users (member portal auth)',
            'body': (
                'AWS Console → Cognito → User Pools → select "us-west-2_1EytSWXQu". '
                'Users and groups tab: search by email or phone. App clients tab: see client IDs. '
                'To reset a user password or disable an account, find user → Actions menu.'
            ),
            'code': 'Console: Cognito → User Pools → us-west-2_1EytSWXQu → Users',
        },
        {
            'num': 8,
            'title': 'Browse S3 buckets (FX files, CSV archives, build artifacts)',
            'body': (
                'AWS Console → S3 → Buckets. RCX buckets follow naming: rcx-{purpose}-{env}. '
                'Click bucket → Objects tab to browse files. '
                'FX rate files: rcx-fx-metadata-{env}/. CSV archives: rcx-csv-archive-{env}/.'
            ),
            'code': 'Console: S3 → Buckets → rcx-{purpose}-{env} → Objects',
        },
    ])
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 15 — AWS CLI Quick Reference
# ══════════════════════════════════════════════════════════════════════════════
def pg_cli_ref():
    story = []
    story += [section_header('AWS CLI Quick Reference', 'Most-used commands by service for RCX developers'), sp(14)]

    story.append(two_col_code(
        'ECS — Container management', [
            '# List services in rcx cluster',
            'aws ecs list-services \\',
            '  --cluster rcx --profile lm.aws.dev',
            '',
            '# Scale a service',
            'aws ecs update-service \\',
            '  --cluster rcx --service UI \\',
            '  --desired-count 2 \\',
            '  --profile lm.aws.dev',
            '',
            '# Describe running tasks',
            'aws ecs list-tasks \\',
            '  --cluster rcx --service-name CRUD \\',
            '  --profile lm.aws.dev',
        ],
        'CloudWatch — Log access', [
            '# Tail logs in real time',
            'aws logs tail \\',
            '  /Dev-CRUD --follow \\',
            '  --profile lm.aws.dev',
            '',
            '# Search logs by pattern',
            'aws logs filter-log-events \\',
            '  --log-group-name /Dev-Processor \\',
            '  --filter-pattern "ERROR" \\',
            '  --profile lm.aws.dev',
            '',
            '# List log groups',
            'aws logs describe-log-groups \\',
            '  --profile lm.aws.dev',
        ],
    ))
    story.append(sp(10))
    story.append(two_col_code(
        'S3 — File operations', [
            '# List buckets',
            'aws s3 ls --profile lm.aws.dev',
            '',
            '# List files in bucket',
            'aws s3 ls s3://rcx-fx-rates-dev/ \\',
            '  --profile lm.aws.dev',
            '',
            '# Download file',
            'aws s3 cp s3://rcx-fx-rates-dev/rates.json \\',
            '  ./rates.json --profile lm.aws.dev',
            '',
            '# Upload file',
            'aws s3 cp ./rates.json \\',
            '  s3://rcx-fx-rates-dev/rates.json \\',
            '  --profile lm.aws.dev',
        ],
        'ECR — Image registry', [
            '# Login to ECR',
            'aws ecr get-login-password \\',
            '  --region us-west-2 \\',
            '  --profile docker-registry \\',
            '  | docker login --username AWS \\',
            '    --password-stdin \\',
            '    254847454774.dkr.ecr.us-west-2.amazonaws.com',
            '',
            '# List images',
            'aws ecr list-images \\',
            '  --repository-name prod-crud \\',
            '  --profile docker-registry',
            '',
            '# Describe image (get digest)',
            'aws ecr describe-images \\',
            '  --repository-name prod-crud',
        ],
    ))
    story.append(sp(10))
    story.append(two_col_code(
        'SSM — Parameter Store', [
            '# Get a parameter value',
            'aws ssm get-parameter \\',
            '  --name /rcx/dev/crud-url \\',
            '  --with-decryption \\',
            '  --profile lm.aws.dev',
            '',
            '# Put/update parameter',
            'aws ssm put-parameter \\',
            '  --name /rcx/dev/crud-url \\',
            '  --value "https://..." \\',
            '  --type SecureString \\',
            '  --overwrite',
        ],
        'DynamoDB — Checkpoint tables', [
            '# Scan checkpoint table',
            'aws dynamodb scan \\',
            '  --table-name sei-checkpoint-table \\',
            '  --profile lm.aws.dev',
            '',
            '# Delete item (reset consumer)',
            'aws dynamodb delete-item \\',
            '  --table-name sei-checkpoint-table \\',
            '  --key \'{"partitionKey":{"S":"topic-0"}}\'',
            '',
            '# Query by partition key',
            'aws dynamodb query \\',
            '  --table-name sei-syncpoint-table \\',
            '  --key-condition-expression "pk = :v"',
        ],
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# PAGE 16 — AWS Configuration Files Reference
# ══════════════════════════════════════════════════════════════════════════════
def pg_config_ref():
    story = []
    story += [section_header('Configuration Files Reference', 'Where each project configures its AWS connections'), sp(14)]

    story.append(file_table([
        {'file': 'rle-api/package.json',
         'layer': 'Node.js SDK', 'layer_color': C_TEAL,
         'role': 'aws-sdk v2.1379.0 — enables S3 (csv-ingestion/archive-s3-files.js). If you upgrade aws-sdk, re-test S3 archiving'},
        {'file': 'rle-api/lib/csv-ingestion/modules/archive-s3-files.js',
         'layer': 'S3 Client', 'layer_color': C_STORAGE,
         'role': 'moveS3File() — archives CSV files post-ingestion. Reads AWS credentials from ECS task role via credential chain'},
        {'file': 'rle-ui/config/index.js',
         'layer': 'API Gateway', 'layer_color': C_NETWORK,
         'role': 'REST_URL and ANALYTICS_URL default to us-east-2 API Gateway. Override via environment variable at container startup'},
        {'file': 'rcx-fx-metadata/lib/utils/s3.js',
         'layer': 'S3 Client', 'layer_color': C_STORAGE,
         'role': 'Full S3 CRUD client. AWS.S3() constructor uses DefaultAWSCredentialsProviderChain — never hardcode keys here'},
        {'file': 'rcx-fx-metadata/lib/model-funcs/s3-connection.js',
         'layer': 'S3 Config', 'layer_color': C_STORAGE,
         'role': 'S3Connection model: region (AWSRegion enum), bucket, encryption settings. Source of truth for FX rate bucket config'},
        {'file': 'rcx-member-self-service-portal/config/index.js',
         'layer': 'Cognito Config', 'layer_color': C_SECURITY,
         'role': 'COGNITO_USER_POOL_ID, COGNITO_CLIENT_ID, AWS_DEFAULT_REGION defaults. Override these per environment via ENV vars'},
        {'file': 'rcx-member-self-service-portal/modules/cognito.js',
         'layer': 'Cognito Client', 'layer_color': C_SECURITY,
         'role': 'CognitoUserPool instantiation and JWT token validation. Used by Express middleware to protect all portal routes'},
        {'file': 'rcx-env-mgmt-console/controllers/aws.js',
         'layer': 'EC2 + SSM', 'layer_color': C_MGMT,
         'role': 'EC2 describe/create instances, SSM getParameter for service URLs. AWS account: 254847454774'},
        {'file': 'middleware/*/src/main/java/**/DynamoDbConfiguration.java',
         'layer': 'DynamoDB Bean', 'layer_color': C_DB,
         'role': 'Spring @Configuration that creates AmazonDynamoDB client bean. Endpoint + region from application.yml properties'},
        {'file': 'middleware/rcx-buffer-consumer-common/.../application.yml',
         'layer': 'DynamoDB Config', 'layer_color': C_DB,
         'role': 'dbType, databaseEndPoint, awsRegion, checkPointCollection, syncPointCollection. Template for all buffer consumer configs'},
        {'file': 'middleware/rcx-sei-compq-processor/.../ElasticsearchConfig.java',
         'layer': 'OpenSearch', 'layer_color': C_MONITORING,
         'role': 'AWS4Signer + DefaultAWSCredentialsProviderChain for signed HTTPS requests to managed ES domain. Service name: "es"'},
        {'file': 'rcx-devops/infrastructure/devops/creation/cloudformation/rcx-ecs.yaml',
         'layer': 'CloudFormation', 'layer_color': C_CICD,
         'role': 'All ECS task definitions, service configs, CloudWatch log groups. Changing here affects ALL deployed services'},
        {'file': 'rcx-devops/infrastructure/jenkins/dcf/dcf/aws/s3.py',
         'layer': 'boto3 S3', 'layer_color': C_STORAGE,
         'role': 'Dynamic Config Framework S3 operations. boto3.Session(profile_name=profile, region_name=region)'},
        {'file': 'rcx-devops/infrastructure/iam/iam.py',
         'layer': 'boto3 IAM', 'layer_color': C_SECURITY,
         'role': 'Python CLI for IAM policy management — create, assign, audit IAM policies across environments'},
    ]))
    story.append(sp(12))

    story.append(callout_box(
        'The most important rule across ALL RCX AWS configurations: '
        'NEVER hardcode AWS credentials (Access Key ID or Secret Access Key) in source code. '
        'Always use the DefaultAWSCredentialsProviderChain (Java) or the default credential chain (Node.js aws-sdk). '
        'In production, credentials come from the ECS task role. In local dev, they come from ~/.aws/credentials.',
        prefix='Golden rule:',
        style='orange',
    ))
    story.append(pb())
    return story


# ══════════════════════════════════════════════════════════════════════════════
# ASSEMBLE & BUILD
# ══════════════════════════════════════════════════════════════════════════════
def main():
    os.makedirs(os.path.dirname(OUTPUT), exist_ok=True)
    doc = AwsGuidePdfDoc(OUTPUT, SERVICE)

    doc.add(pg_cover())
    doc.add(pg_master_map())
    doc.add(pg_compute())
    doc.add(pg_networking())
    doc.add(pg_storage())
    doc.add(pg_databases())
    doc.add(pg_security())
    doc.add(pg_monitoring())
    doc.add(pg_messaging_cicd())
    doc.add(pg_matrix())
    doc.add(pg_role_guide())
    doc.add(pg_role_detail())
    doc.add(pg_vpc_arch())
    doc.add(pg_console_nav())
    doc.add(pg_cli_ref())
    doc.add(pg_config_ref())

    doc.build()


if __name__ == '__main__':
    main()
