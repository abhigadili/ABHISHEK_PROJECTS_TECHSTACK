#!/usr/bin/env python3
"""
AWS Full Services Documentation PDF
=====================================
22 AWS services — each with:
  • What is it?  • What is it used for?  • How to configure/setup/use
  • CLI examples  • Console navigation guide  • Visual architecture diagrams
  • Key parameters & common pitfalls

Output: /home/agadili/Documents/All_FILES_After_06042026/ClaudeFiles_Global/
        rcx-aws-full-documentation.pdf

Run:
    python3 generate_aws_full_documentation_pdf.py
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
    NextPageTemplate, BaseDocTemplate, Frame, PageTemplate,
)
from reportlab.lib import colors
from reportlab.lib.units import cm
from reportlab.lib.enums import TA_CENTER, TA_LEFT

OUTPUT  = '/home/agadili/Documents/All_FILES_After_06042026/ClaudeFiles_Global/rcx-aws-full-documentation.pdf'
SERVICE = 'AWS Full Documentation'

# ── brand colours ──────────────────────────────────────────────────────────
C_AWS   = colors.HexColor("#FF9900")
C_DARK  = colors.HexColor("#232F3E")
C_SVC   = {
    'compute':   C_ORANGE,
    'network':   C_BLUE,
    'storage':   C_GREEN,
    'database':  C_BROWN,
    'security':  C_RED,
    'monitor':   C_TEAL,
    'messaging': C_PURPLE,
    'cicd':      C_NAVY,
    'mgmt':      colors.HexColor("#F57C00"),
}


# ── Custom doc class — AWS-branded cover ───────────────────────────────────
class AwsDocPdf(RcxPdfDoc):
    def build(self):
        sn = self.service_name
        def _cover_bg(canv, doc):
            canv.saveState()
            canv.setFillColor(C_DARK)
            canv.rect(0, 0, PW, PH, fill=1, stroke=0)
            canv.setFillColor(C_AWS)
            canv.rect(0, PH * 0.82, PW, PH * 0.18, fill=1, stroke=0)
            cx, cy = PW / 2, PH * 0.655
            canv.setFillColor(C_AWS)
            canv.circle(cx, cy, 36, fill=1, stroke=0)
            canv.setFillColor(colors.HexColor("#CC7A00"))
            canv.circle(cx, cy, 28, fill=1, stroke=0)
            canv.setFillColor(colors.white)
            canv.setFont('Helvetica-Bold', 10)
            canv.drawCentredString(cx, cy - 4, 'AWS')
        def _content_bg(canv, doc):
            canv.saveState()
            canv.setStrokeColor(colors.HexColor("#E0E0E0"))
            canv.setLineWidth(0.5)
            canv.line(L_MARGIN, 1.3*cm, PW - R_MARGIN, 1.3*cm)
            canv.setFont('Helvetica', 8)
            canv.setFillColor(colors.HexColor("#757575"))
            canv.drawString(L_MARGIN, 0.8*cm, sn + '  —  Complete Reference with Examples')
            canv.drawRightString(PW - R_MARGIN, 0.8*cm, f'Page {doc.page}')
            canv.restoreState()
        cover_frame   = Frame(L_MARGIN, B_MARGIN, CW, PH-T_MARGIN-B_MARGIN, id='cover')
        content_frame = Frame(L_MARGIN, B_MARGIN+0.8*cm, CW, PH-T_MARGIN-B_MARGIN-0.8*cm, id='content')
        bdoc = BaseDocTemplate(self.output_path, pagesize=(PW, PH),
            leftMargin=L_MARGIN, rightMargin=R_MARGIN, topMargin=T_MARGIN, bottomMargin=B_MARGIN,
            title=sn+' — Complete Reference', author='AWS Documentation')
        bdoc.addPageTemplates([
            PageTemplate(id='Cover', frames=[cover_frame],   onPage=_cover_bg),
            PageTemplate(id='Later', frames=[content_frame], onPage=_content_bg),
        ])
        full  = [NextPageTemplate('Cover')] + self.story
        final = []; switched = False
        for item in full:
            if not switched and isinstance(item, PageBreak):
                final.append(NextPageTemplate('Later')); switched = True
            final.append(item)
        bdoc.build(final)
        kb = os.path.getsize(self.output_path)//1024
        print(f"✅ PDF generated : {self.output_path}")
        print(f"   File size     : {kb} KB")


# ── helpers ────────────────────────────────────────────────────────────────
def svc_header(name, category, subtitle=''):
    """Coloured service header bar."""
    col = C_SVC.get(category, C_NAVY)
    title_para = Paragraph(f"<b>{name}</b>", ST['sec_title'])
    rows = [[title_para]]
    if subtitle:
        rows.append([Paragraph(subtitle, ST['sec_sub'])])
    inner = Table(rows, colWidths=[CW - 10])
    inner.setStyle(TableStyle([
        ('TOPPADDING',    (0,0),(-1,-1), 2),
        ('BOTTOMPADDING', (0,0),(-1,-1), 3),
        ('LEFTPADDING',   (0,0),(-1,-1), 10),
        ('RIGHTPADDING',  (0,0),(-1,-1), 0),
    ]))
    bar = Table([['']], colWidths=[6])
    bar.setStyle(TableStyle([
        ('BACKGROUND',    (0,0),(-1,-1), col),
        ('TOPPADDING',    (0,0),(-1,-1), 0),
        ('BOTTOMPADDING', (0,0),(-1,-1), 0),
        ('LEFTPADDING',   (0,0),(-1,-1), 0),
        ('RIGHTPADDING',  (0,0),(-1,-1), 0),
    ]))
    outer = Table([[bar, inner]], colWidths=[6, CW-6])
    outer.setStyle(TableStyle([
        ('VALIGN',        (0,0),(-1,-1), 'TOP'),
        ('TOPPADDING',    (0,0),(-1,-1), 0),
        ('BOTTOMPADDING', (0,0),(-1,-1), 0),
        ('LEFTPADDING',   (0,0),(-1,-1), 0),
        ('RIGHTPADDING',  (0,0),(-1,-1), 0),
    ]))
    return outer

def console_path(*parts):
    """AWS Console breadcrumb path."""
    text = '  ›  '.join(parts)
    t = Table([[Paragraph(f"<b>Console:</b>  {text}", ST['body_sm'])]],
              colWidths=[CW])
    t.setStyle(TableStyle([
        ('BACKGROUND',    (0,0),(-1,-1), colors.HexColor("#FFFDE7")),
        ('TOPPADDING',    (0,0),(-1,-1), 6),
        ('BOTTOMPADDING', (0,0),(-1,-1), 6),
        ('LEFTPADDING',   (0,0),(-1,-1), 10),
        ('BOX',           (0,0),(-1,-1), 0.5, colors.HexColor("#F9A825")),
    ]))
    return t

def tip_box(text, kind='tip'):
    colors_map = {'tip':'green','warn':'orange','note':'blue','danger':'orange'}
    return callout_box(text, prefix={'tip':'Tip:','warn':'Warning:',
                                     'note':'Note:','danger':'Important:'}[kind],
                       style=colors_map[kind])


# ══════════════════════════════════════════════════════════════════════════════
# COVER
# ══════════════════════════════════════════════════════════════════════════════
def pg_cover():
    return cover_page(
        title='AWS Services Full Documentation',
        subtitle='Complete Guide with Examples, Setup Steps & Console Navigation',
        badges=[
            'EC2','ECS','Auto Scaling','VPC','ALB','Route 53','API Gateway',
            'S3','EFS','DynamoDB','RDS','Redshift','IAM','KMS',
            'Cognito','Secrets Manager','CloudWatch','OpenSearch','SNS',
            'ECR','CloudFormation','SSM',
        ],
        description=(
            'A comprehensive reference covering all 22 AWS services . '
            'Each service includes: what it is, what it is used for, step-by-step setup, '
            'real CLI examples, console navigation guide, key configuration parameters, '
            'and visual architecture diagrams.'
        ),
        toc=[
            ('S1',  'EC2 — Virtual servers in the cloud'),
            ('S2',  'ECS — Elastic Container Service'),
            ('S3',  'Auto Scaling — Dynamic capacity management'),
            ('S4',  'VPC — Virtual Private Cloud'),
            ('S5',  'ALB — Application Load Balancer'),
            ('S6',  'Route 53 — DNS & traffic routing'),
            ('S7',  'API Gateway — Managed REST/HTTP APIs'),
            ('S8',  'S3 — Object storage'),
            ('S9',  'EFS — Elastic File System'),
            ('S10', 'DynamoDB — NoSQL database'),
            ('S11', 'RDS — Managed relational database'),
            ('S12', 'Redshift — Data warehouse'),
            ('S13', 'IAM — Identity & access management'),
            ('S14', 'KMS — Key management service'),
            ('S15', 'Cognito — User authentication'),
            ('S16', 'Secrets Manager — Secrets storage'),
            ('S17', 'CloudWatch — Monitoring & logging'),
            ('S18', 'OpenSearch/ES — Search & analytics'),
            ('S19', 'SNS — Notification service'),
            ('S20', 'ECR — Container registry'),
            ('S21', 'CloudFormation — Infrastructure as Code'),
            ('S22', 'SSM — Systems Manager'),
        ],
        date_str='April 2026  ·  AWS Knowledge Sharing Guide',
    ) + [pb()]


# ══════════════════════════════════════════════════════════════════════════════
# S1 — EC2
# ══════════════════════════════════════════════════════════════════════════════
def pg_ec2():
    s = []
    s += [svc_header('Amazon EC2 — Elastic Compute Cloud', 'compute',
                     'Resizable virtual servers in the AWS cloud'), sp(12)]
    s.append(two_col_cards(
        left={'title':'What is EC2?','color':C_SVC['compute'],'items':[
            'EC2 provides on-demand virtual servers (called "instances") in AWS data centers',
            'You choose OS (Linux/Windows), CPU, RAM, storage, and network capacity',
            'Runs anything: web servers, databases, CI/CD tools, batch jobs',
            'Billed per second (Linux) or per hour (Windows)',
            'Analogy: renting a physical server — but provisioned in 60 seconds',
        ]},
        right={'title':'Common EC2 Use Cases','color':C_NAVY,'items':[
            'MongoDB replica set nodes (m4.large) — primary database',
            'Apache Kafka brokers (c4.large) — message streaming',
            'Jenkins master (m4.large) — CI/CD pipelines',
            'Nexus artifact server (t2.small) — build cache',
            'Bastion/Admin hosts (t2.small) — operational access',
            'NAT gateways (t2.micro) — outbound internet routing',
        ]},
    ))
    s.append(sp(12))
    s.append(svc_header('Common EC2 Instance Types', 'compute'))
    s.append(sp(8))
    s.append(wide_table(
        headers=['Family','Example Type','vCPU','RAM','Best For'],
        rows=[
            ['T (Burstable)',  't2.micro / t2.small', '1','1–2 GB', 'Low-traffic: NAT, admin hosts, dev/test'],
            ['M (General)',    'm4.large',             '2','8 GB',   'Balanced: Jenkins master, MongoDB primary'],
            ['C (Compute)',    'c4.large',             '2','3.75 GB','CPU-intensive: Kafka brokers, ECS workers'],
            ['R (Memory)',     'r3.xlarge',            '4','30.5 GB','Memory-heavy: large MongoDB, analytics'],
        ],
        col_widths=[2.5*cm, 3.5*cm, 1.5*cm, 2.5*cm, CW-2.5*cm-3.5*cm-1.5*cm-2.5*cm],
    ))
    s.append(sp(12))
    s.append(svc_header('How to Launch an EC2 Instance', 'compute'))
    s.append(sp(8))
    s += step_list([
        {'num':1,'title':'Choose an Amazon Machine Image (AMI)',
         'body':'An AMI is a pre-built OS image. AWS provides Amazon Linux 2023, Ubuntu, Windows Server. '
                'AWS provides Amazon Linux 2023, Ubuntu, and Windows. Use Amazon Linux 2023 for best support. Create custom AMIs with Packer for pre-baked images.',
         'code':'aws ec2 describe-images --owners amazon --filters Name=name,Values="amzn2-ami-*"'},
        {'num':2,'title':'Choose instance type and configure',
         'body':'Select instance type based on workload. Configure: number of instances, IAM role, '
                'VPC/subnet placement, security groups, and storage (EBS volumes). '
                'Example: database server — m5.large in DB subnet with 100 GB gp3 EBS.',
         'code':'aws ec2 run-instances --image-id ami-0abcdef1234567890 --instance-type m4.large'},
        {'num':3,'title':'Add storage (EBS volumes)',
         'body':'Root volume: OS. Data volume: application data. '
                'Use a separate EBS volume for data so OS and data are independent — '
                'you can resize data volume without touching the OS.',
         'code':'--block-device-mappings "[{\\"DeviceName\\":\\"/dev/xvdb\\",\\"Ebs\\":{\\"VolumeSize\\":100}}]"'},
        {'num':4,'title':'Configure Security Groups',
         'body':'Security groups are stateful firewalls. Example: a DB security group allows TCP 5432 '
                'ONLY from the App Subnet and Admin Subnet. All other inbound is denied. '
                '',
         'code':'aws ec2 authorize-security-group-ingress --group-id sg-xxx --protocol tcp --port 27017 --cidr 10.200.0.0/24'},
        {'num':5,'title':'Tag the instance',
         'body':'Tags are key-value pairs for identification and cost allocation. '
                'Recommended tagging: Name=myapp-{env}-{role}, Environment=Development, Project=MyApp.',
         'code':'aws ec2 create-tags --resources i-xxx --tags Key=Name,Value=myapp-dev-db'},
    ])
    s.append(sp(10))
    s.append(console_path('AWS Console', 'EC2', 'Instances', 'Launch Instance'))
    s.append(sp(8))
    s.append(code_block([
        '# SSH to an EC2 instance',
        'aws ec2 describe-instances --filters "Name=tag:Name,Values=myapp-dev-db" --query "Reservations[].Instances[].PublicIpAddress"',
        '',
        '# Direct AWS CLI approach',
        'aws ec2 describe-instances \\',
        '  --filters "Name=tag:Name,Values=myapp-dev-db" \\',
        '  --query "Reservations[].Instances[].PublicIpAddress" \\',
        '  --profile myapp-dev',
        '',
        '# Check instance status',
        'aws ec2 describe-instance-status \\',
        '  --instance-ids i-0abc1234 --profile myapp-dev',
        '',
        '# Stop / Start an instance',
        'aws ec2 stop-instances  --instance-ids i-0abc1234',
        'aws ec2 start-instances --instance-ids i-0abc1234',
    ], title='EC2 CLI commands'))
    s.append(sp(8))
    s.append(tip_box('Always use IAM instance profiles instead of embedding AWS credentials on EC2 instances. '
                     'The instance profile gives the EC2 instance an IAM role — apps on that instance '
                     'automatically inherit its permissions without any hardcoded keys.'))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# S2 — ECS
# ══════════════════════════════════════════════════════════════════════════════
def pg_ecs():
    s = []
    s += [svc_header('Amazon ECS — Elastic Container Service', 'compute',
                     'Run, stop, and manage Docker containers on a cluster'), sp(12)]
    s.append(callout_box(
        'ECS is the container orchestrator that runs all your microservices in production. '
        'Think of it as a "super docker-compose" for AWS — it decides WHICH EC2 '
        'instance to run each container on, restarts crashed containers, integrates with ALB '
        'for traffic routing, and scales services up/down automatically.',
        prefix='\1', style='\2'))
    s.append(sp(10))
    s.append(diagram_card([
        arch_flow_row([
            {'label':'ECS Cluster','sublabel':'Group of EC2 instances','color':C_NAVY},
            {'label':'ECS Service','sublabel':'Keeps N tasks running','color':C_BLUE},
            {'label':'ECS Task','sublabel':'1 running container','color':C_TEAL},
        ]),
        sp(6),
        arch_flow_row([
            {'label':'Task Definition','sublabel':'Container blueprint','color':C_ORANGE},
            {'label':'ECR Image','sublabel':'Docker image source','color':C_PURPLE},
            {'label':'ALB Target Group','sublabel':'Receives traffic','color':C_GREEN},
        ]),
    ]))
    s.append(sp(12))
    s.append(svc_header('Core ECS Concepts', 'compute'))
    s.append(sp(8))
    s.append(wide_table(
        headers=['Concept','What It Is','Example'],
        rows=[
            ['Cluster',          'Logical group of EC2 instances that run containers',
             '"myapp" cluster — all microservices run here on c4.large EC2 workers'],
            ['Task Definition',  'Blueprint for a container: image, CPU, RAM, ports, env vars, log config',
             'AppTaskDefinition — port 3000, 1024 MB, Kafka URL, MongoDB URL'],
            ['Task',             'A single running instance of a Task Definition (= one container)',
             'myapp/App/abc123 — one running container instance'],
            ['Service',          'Ensures N tasks always run; integrates with ALB; handles rolling deploys',
             'AppService — always keeps 2 Processor tasks running behind ALB'],
            ['Container Agent',  'AWS software running on each EC2 that communicates with ECS control plane',
             'Pre-installed on Amazon ECS-optimized AMI (recommended for ECS)'],
        ],
        col_widths=[3.0*cm, 5.0*cm, CW-3.0*cm-5.0*cm],
    ))
    s.append(sp(12))
    s.append(svc_header('Creating a Task Definition', 'compute'))
    s.append(sp(8))
    s.append(code_block([
        '# task-definition.json — minimal example',
        '{',
        '  "family": "myapp-api",',
        '  "taskRoleArn": "arn:aws:iam::123456789012:role/ecsTaskRole",',
        '  "containerDefinitions": [{',
        '    "name": "crud",',
        '    "image": "123456789012.dkr.ecr.ap-southeast-1.amazonaws.com/myapp-api:2.1.0-100",',
        '    "memory": 1024,',
        '    "memoryReservation": 128,',
        '    "cpu": 64,',
        '    "portMappings": [{"containerPort": 3000, "protocol": "tcp"}],',
        '    "environment": [',
        '      {"name": "NODE_ENV",    "value": "production"},',
        '      {"name": "DB_URL",      "value": "mongodb://db1.dev.myapp.internal:27017/test"},',
        '      {"name": "KAFKA_URL",   "value": "kafka1.dev.myapp.internal:9092"}',
        '    ],',
        '    "logConfiguration": {',
        '      "logDriver": "awslogs",',
        '      "options": {"awslogs-group": "Dev-CRUD", "awslogs-region": "ap-southeast-1"}',
        '    }',
        '  }]',
        '}',
        '',
        '# Register the task definition',
        'aws ecs register-task-definition --cli-input-json file://task-definition.json',
    ], title='ECS Task Definition JSON + CLI'))
    s.append(sp(10))
    s.append(svc_header('Creating an ECS Service', 'compute'))
    s.append(sp(8))
    s.append(code_block([
        '# Create service (connects task to ALB target group)',
        'aws ecs create-service \\',
        '  --cluster myapp \\',
        '  --service-name CRUD \\',
        '  --task-definition myapp-api:5 \\',
        '  --desired-count 2 \\',
        '  --launch-type EC2 \\',
        '  --load-balancers "targetGroupArn=arn:aws:...,containerName=crud,containerPort=3000" \\',
        '  --profile myapp-dev',
        '',
        '# Update service to deploy new image version',
        'aws ecs update-service \\',
        '  --cluster myapp --service CRUD \\',
        '  --task-definition myapp-api:6 \\',
        '  --force-new-deployment',
        '',
        '# Check service status',
        'aws ecs describe-services --cluster myapp --services CRUD',
    ], title='ECS Service CLI commands'))
    s.append(sp(8))
    s.append(console_path('ECS','Clusters','myapp','Services','[service]','Tasks'))
    s.append(sp(6))
    s.append(tip_box(
        'When an ECS task keeps restarting (crash-looping), go to: '
        'ECS → Clusters → myapp → Services → [service] → Events tab to see the failure reason. '
        'Then click a stopped Task → Logs tab to read the container output.'))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# S3 — Auto Scaling
# ══════════════════════════════════════════════════════════════════════════════
def pg_autoscaling():
    s = []
    s += [svc_header('AWS Auto Scaling', 'compute',
                     'Automatically adjust compute capacity to maintain performance'), sp(12)]
    s.append(two_col_cards(
        left={'title':'What is Auto Scaling?','color':C_SVC['compute'],'items':[
            'Monitors your applications and adjusts capacity to maintain steady, predictable performance',
            'Scales OUT (add instances) when load increases, IN (remove) when load drops',
            'Works with EC2 Auto Scaling Groups (ASG) and ECS Service Auto Scaling',
            'Saves cost: you only pay for what you use',
            'Ensures high availability: replaces unhealthy instances automatically',
        ]},
        right={'title':'Auto Scaling in Practice','color':C_NAVY,'items':[
            'ECS Spot Fleet: c4.large workers, min=0, max=10, spot price $0.10/hr',
            'Jenkins ASG: min=1, max=1 (always-on, self-healing)',
            'Nexus ASG: min=1, max=1 (always-on)',
            'Cooldown: 300 seconds between scaling actions',
            'SNS email notification to devops team on scale events',
        ]},
    ))
    s.append(sp(12))
    s.append(svc_header('Key Auto Scaling Concepts', 'compute'))
    s.append(sp(8))
    s.append(wide_table(
        headers=['Concept','Description','Recommendation'],
        rows=[
            ['Min Size',       'Minimum number of instances always running',      '0 (ECS workers) / 1 (Jenkins, Nexus)'],
            ['Max Size',       'Maximum instances allowed',                       '10 (ECS workers) / 1 (Jenkins, Nexus)'],
            ['Desired Count',  'Target number of running instances right now',    'Set dynamically via aws autoscaling set-desired-capacity --auto-scaling-group-name myapp-ecs-asg --desired-capacity'],
            ['Cooldown',       'Seconds to wait before another scaling action',   '300 seconds'],
            ['Health Check',   'How ASG determines if an instance is healthy',    'EC2 health check type'],
            ['Launch Config',  'Template defining instance type, AMI, user data', 'c4.large, ECS-optimized AMI, spot'],
            ['Scaling Policy', 'Rule that triggers scale-in or scale-out',        'Manual (control scripts) or CloudWatch alarm'],
        ],
        col_widths=[3.0*cm, 5.5*cm, CW-3.0*cm-5.5*cm],
    ))
    s.append(sp(12))
    s.append(code_block([
        '# View current ASG configuration',
        'aws autoscaling describe-auto-scaling-groups \\',
        '  --auto-scaling-group-names myapp-ecs-asg \\',
        '  --profile myapp-dev',
        '',
        '# Manually set desired capacity',
        'aws autoscaling set-desired-capacity \\',
        '  --auto-scaling-group-name myapp-ecs-asg \\',
        '  --desired-capacity 5 \\',
        '  --profile myapp-dev',
        '',
        '# Using AWS CLI directly',
        'aws autoscaling set-desired-capacity --auto-scaling-group-name myapp-ecs-asg --desired-capacity +2     # increase by 2',
        'aws autoscaling set-desired-capacity --auto-scaling-group-name myapp-ecs-asg --desired-capacity 5      # set to exactly 5',
        'aws autoscaling update-auto-scaling-group --auto-scaling-group-name myapp-ecs-asg --max-size 10',
        'aws autoscaling update-auto-scaling-group --auto-scaling-group-name myapp-ecs-asg --min-size 2',
        '',
        '# ECS Service Auto Scaling (scale TASKS not EC2)',
        'aws application-autoscaling register-scalable-target \\',
        '  --service-namespace ecs \\',
        '  --resource-id service/myapp/api \\',
        '  --scalable-dimension ecs:service:DesiredCount \\',
        '  --min-capacity 1 --max-capacity 10',
    ], title='Auto Scaling CLI commands'))
    s.append(sp(8))
    s.append(tip_box(
        'Use Spot Instances for ECS workers to cut EC2 costs by 60-70%. '
        'Spot instances are unused EC2 capacity available at a discount. '
        'They can be reclaimed by AWS with 2 minutes notice — so only use them for '
        'stateless workloads (like ECS containers), never for databases or Jenkins.'))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# S4 — VPC
# ══════════════════════════════════════════════════════════════════════════════
def pg_vpc():
    s = []
    s += [svc_header('Amazon VPC — Virtual Private Cloud', 'network',
                     'Your own isolated network section within AWS'), sp(12)]
    s.append(callout_box(
        'A VPC is a logically isolated section of the AWS cloud where you launch resources. '
        'Think of it as your own private data centre network inside AWS. '
        'You control the IP address range, subnets, routing, and firewall rules. '
        'Each environment (dev, staging, prod) should have its own dedicated VPC.',
        prefix='\1', style='\2'))
    s.append(sp(10))
    s.append(svc_header('VPC Components', 'network'))
    s.append(sp(8))
    s.append(wide_table(
        headers=['Component','What It Does','Example Configuration'],
        rows=[
            ['CIDR Block',       'IP address range for the VPC',                   '10.200.0.0/16 (65,536 addresses)'],
            ['Subnet',           'Sub-range within the VPC, tied to one AZ',       '16 subnets across 8 tiers × 2 AZs'],
            ['Internet Gateway', 'Allows internet traffic into/out of the VPC',    'Attached to VPC; used by public subnets'],
            ['NAT Gateway',      'Lets private subnets access internet (outbound)', 'In NAT subnets; used by containers, DB'],
            ['Route Table',      'Directs traffic: "send 0.0.0.0/0 to IGW/NAT"',  'Public → IGW; Private → NAT'],
            ['Security Group',   'Stateful firewall at instance/ENI level',        'Per-tier SGs: ContainerSG, DBSG, KafkaSG'],
            ['DHCP Options',     'Custom DNS and domain name for the VPC',         'Custom domain for internal service discovery'],
            ['VPC Endpoint',     'Private connection to AWS services (no internet)','S3 gateway endpoint (no NAT needed for S3)'],
            ['HostedZone (R53)', 'Private DNS for internal names',                 'Internal: db1.dev → 10.200.10.x'],
        ],
        col_widths=[3.0*cm, 5.0*cm, CW-3.0*cm-5.0*cm],
    ))
    s.append(sp(12))
    s.append(svc_header('Example VPC Subnet Layout', 'network'))
    s.append(sp(8))
    s.append(diagram_card([
        arch_flow_row([
            {'label':'Public Subnets','sublabel':'Internet-accessible','color':C_GREEN},
            {'label':'ELB (100-101.0/27)','sublabel':'ALBs live here','color':C_BLUE},
            {'label':'Admin (250-251.0/24)','sublabel':'Bastion hosts','color':C_ORANGE},
        ]),
        sp(6),
        arch_flow_row([
            {'label':'Private Subnets','sublabel':'No direct internet','color':C_NAVY},
            {'label':'Container (0-1.0/24)','sublabel':'ECS tasks','color':C_TEAL},
            {'label':'Build (20-21.0/24)','sublabel':'Jenkins/Nexus','color':C_PURPLE},
        ]),
        sp(6),
        arch_flow_row([
            {'label':'Isolated Subnets','sublabel':'No internet at all','color':C_RED},
            {'label':'DB (10.0/28)','sublabel':'MongoDB','color':C_BROWN},
            {'label':'Kafka (11.0/28)','sublabel':'Kafka brokers','color':C_BROWN},
        ]),
    ]))
    s.append(sp(10))
    s.append(code_block([
        '# Create VPC',
        'aws ec2 create-vpc --cidr-block 10.200.0.0/16',
        '',
        '# Create a private subnet in AZ1',
        'aws ec2 create-subnet \\',
        '  --vpc-id vpc-0abc123 \\',
        '  --cidr-block 10.200.0.0/24 \\',
        '  --availability-zone ap-southeast-1a',
        '',
        '# Create Internet Gateway and attach',
        'aws ec2 create-internet-gateway',
        'aws ec2 attach-internet-gateway --vpc-id vpc-0abc123 --internet-gateway-id igw-0abc',
        '',
        '# Create route table and add route to IGW (for public subnets)',
        'aws ec2 create-route --route-table-id rtb-0abc \\',
        '  --destination-cidr-block 0.0.0.0/0 --gateway-id igw-0abc',
        '',
        '# Add your IP to the load balancer security group',
        'aws ec2 authorize-security-group-ingress --group-id sg-alb --protocol tcp --port 443 --cidr MY_IP/32',
    ], title='VPC setup CLI commands'))
    s.append(sp(8))
    s.append(console_path('VPC','Your VPCs'))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# S5 — ALB
# ══════════════════════════════════════════════════════════════════════════════
def pg_alb():
    s = []
    s += [svc_header('Application Load Balancer (ALB)', 'network',
                     'Distribute HTTP/HTTPS traffic across multiple targets'), sp(12)]
    s.append(two_col_cards(
        left={'title':'What is ALB?','color':C_SVC['network'],'items':[
            'ALB is a Layer 7 (HTTP/HTTPS) load balancer',
            'Routes requests to different targets based on URL path, hostname, or headers',
            'Integrates natively with ECS — auto-registers/deregisters containers',
            'Provides health checks — removes unhealthy instances from rotation',
            'Handles SSL/TLS termination (HTTPS → HTTP to containers)',
        ]},
        right={'title':'ALB in Practice','color':C_NAVY,'items':[
            'myapp-api-lb: internet-facing CRUD API (port 443)',
            'myapp-ui-lb: internet-facing React UI',
            'myapp-internal-lb: internal (container→container) routing',
            'myapp-processor-lb: external Processor API',
            'All ALBs use health check: /api/v1/status (200 OK = healthy)',
        ]},
    ))
    s.append(sp(12))
    s.append(svc_header('ALB Concepts', 'network'))
    s.append(sp(8))
    s.append(wide_table(
        headers=['Concept','Description','Example'],
        rows=[
            ['Listener',      'Checks for connection requests on a port+protocol',
             'Port 443 HTTPS on myapp-api-lb; port 3000 HTTP on myapp-internal-lb'],
            ['Target Group',  'Group of registered targets (ECS tasks) that receive traffic',
             'myapp-api-tg — contains all CRUD ECS task IPs on port 3000'],
            ['Listener Rule',  'Routing rule: IF host/path matches THEN forward to target group',
             'api.dev.example.com → myapp-api-tg'],
            ['Health Check',  'Periodic request to verify target is alive',
             'HTTP GET /api/v1/status on port 3000 — must return 200'],
            ['Stickiness',    'Route same client to same target (session affinity)',
             'Not used for stateless API architectures'],
        ],
        col_widths=[2.8*cm, 5.5*cm, CW-2.8*cm-5.5*cm],
    ))
    s.append(sp(10))
    s.append(code_block([
        '# Create target group',
        'aws elbv2 create-target-group \\',
        '  --name myapp-tg \\',
        '  --protocol HTTP --port 3000 \\',
        '  --vpc-id vpc-0abc123 \\',
        '  --health-check-path /api/v1/status \\',
        '  --health-check-interval-seconds 30 \\',
        '  --healthy-threshold-count 2',
        '',
        '# Create internet-facing ALB',
        'aws elbv2 create-load-balancer \\',
        '  --name myapp-alb \\',
        '  --subnets subnet-elb1 subnet-elb2 \\',
        '  --security-groups sg-alb \\',
        '  --scheme internet-facing',
        '',
        '# Create listener with HTTPS',
        'aws elbv2 create-listener \\',
        '  --load-balancer-arn arn:aws:... \\',
        '  --protocol HTTPS --port 443 \\',
        '  --certificates CertificateArn=arn:aws:acm:... \\',
        '  --default-actions Type=forward,TargetGroupArn=arn:aws:...',
        '',
        '# Check target health',
        'aws elbv2 describe-target-health \\',
        '  --target-group-arn arn:aws:... --profile myapp-dev',
    ], title='ALB setup and health check CLI'))
    s.append(sp(8))
    s.append(console_path('EC2','Load Balancers','[ALB name]','Target Groups'))
    s.append(sp(6))
    s.append(tip_box('If requests fail with 502/503, check: (1) Target Group health — are tasks marked healthy? '
                     '(2) Security groups — does ALB SG allow inbound on 443? Does Container SG allow inbound from ALB SG on 3000? '
                     '(3) Health check path — is /api/v1/status returning 200?'))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# S6 — Route 53
# ══════════════════════════════════════════════════════════════════════════════
def pg_route53():
    s = []
    s += [svc_header('Amazon Route 53 — DNS & Traffic Routing', 'network',
                     'Highly available and scalable DNS service'), sp(12)]
    s.append(callout_box(
        'Route 53 translates human-readable domain names (like api.dev.example.com) into '
        'IP addresses that computers can connect to. Route 53 serves two key roles: '
        '(1) Internal DNS — resolving service names within the VPC (db.dev.myapp.internal → private IP), '
        'and (2) External DNS — routing public traffic to ALBs.',
        prefix='\1', style='\2'))
    s.append(sp(10))
    s.append(wide_table(
        headers=['Record Type','Purpose','Example'],
        rows=[
            ['A',     'Maps domain name to IPv4 address',
             'db1.dev.myapp.internal → 10.200.10.5 (MongoDB private IP)'],
            ['CNAME', 'Alias from one domain to another',
             'api.dev.example.com → myapp-api-lb.ap-southeast-1.elb.amazonaws.com'],
            ['Alias', 'AWS-specific CNAME — works at zone apex, no extra DNS hop',
             'app.example.com → ALB (use Alias, not CNAME, at root)'],
            ['NS',    'Name server records — delegates zone authority',
             'Automatically created by Route 53 when you create a hosted zone'],
            ['SOA',   'Start of Authority — zone metadata',
             'Automatically managed by Route 53'],
        ],
        col_widths=[2.0*cm, 5.5*cm, CW-2.0*cm-5.5*cm],
    ))
    s.append(sp(10))
    s.append(two_col_cards(
        left={'title':'Private Hosted Zone (Internal DNS)','color':C_NAVY,'items':[
            'Resolves names ONLY within the VPC',
            'No internet exposure — completely internal',
            'Services use these names in config files',
            'Example: DB_URL=mongodb://db1.dev.myapp.internal:27017',
            'Example: KAFKA_URL=kafka1.dev.myapp.internal:9092',
            'DHCP options set: domain = myapp.internal',
        ]},
        right={'title':'Public Hosted Zone (External DNS)','color':C_BLUE,'items':[
            'Resolves names from the public internet',
            'Points to ALBs using Alias records',
            'Example: api.example.com → ALB',
            'Supports health-check based failover routing',
            'TTL: 60 seconds for fast failover',
            'Also used for SSL certificate DNS validation (ACM)',
        ]},
    ))
    s.append(sp(10))
    s.append(code_block([
        '# Create private hosted zone (VPC-internal)',
        'aws route53 create-hosted-zone \\',
        '  --name myapp.internal \\',
        '  --vpc VPCRegion=ap-southeast-1,VPCId=vpc-0abc123 \\',
        '  --caller-reference unique-ref-001',
        '',
        '# Create A record pointing to MongoDB private IP',
        'aws route53 change-resource-record-sets \\',
        '  --hosted-zone-id Z1234ABCD \\',
        '  --change-batch \'{"Changes":[{"Action":"CREATE","ResourceRecordSet":{',
        '    "Name":"db1.dev.myapp.internal","Type":"A","TTL":60,',
        '    "ResourceRecords":[{"Value":"10.200.10.5"}]}}]}\'',
        '',
        '# Create Alias record → ALB (no TTL for Alias)',
        'aws route53 change-resource-record-sets \\',
        '  --hosted-zone-id Z1234ABCD \\',
        '  --change-batch \'{"Changes":[{"Action":"CREATE","ResourceRecordSet":{',
        '    "Name":"api.dev.example.com","Type":"A",',
        '    "AliasTarget":{"HostedZoneId":"ALB_ZONE","DNSName":"alb.elb.amazonaws.com",',
        '                   "EvaluateTargetHealth":true}}}]}\'',
    ], title='Route 53 CLI — create zones and records'))
    s.append(sp(8))
    s.append(console_path('Route 53','Hosted Zones','[zone name]','Records'))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# S7 — API Gateway
# ══════════════════════════════════════════════════════════════════════════════
def pg_apigateway():
    s = []
    s += [svc_header('Amazon API Gateway', 'network',
                     'Create, publish and manage REST, HTTP, and WebSocket APIs'), sp(12)]
    s.append(two_col_cards(
        left={'title':'What is API Gateway?','color':C_SVC['network'],'items':[
            'Fully managed service to create and expose REST/HTTP APIs',
            'Acts as the "front door" for backend services',
            'Handles: authentication, rate limiting, request/response transformation',
            'Integrates with Lambda, ECS, EC2, or any HTTP endpoint',
            'Provides: usage plans, API keys, caching, SSL by default',
        ]},
        right={'title':'API Gateway in Practice','color':C_TEAL,'items':[
            'Region: us-east-2 (Ohio)',
            'Endpoint: your-api-id.execute-api.us-east-2.amazonaws.com/Prod',
            'Used by: web app (REST_URL) or analytics dashboard (ANALYTICS_URL)',
            'Stage: Prod (maps to the live endpoint)',
            'Auth: application-level (no API Gateway auth configured)',
            'Override with env var: REST_URL=https://your-api.example.com',
        ]},
    ))
    s.append(sp(10))
    s.append(svc_header('API Gateway Concepts', 'network'))
    s.append(sp(8))
    s.append(wide_table(
        headers=['Concept','Description'],
        rows=[
            ['REST API',      'Traditional API — each resource explicitly defined, supports more features'],
            ['HTTP API',      'Newer, lighter — lower latency, lower cost, ideal for Lambda/HTTP backends'],
            ['Stage',         'Deployment snapshot (e.g. Prod, Dev, v1) — each gets its own URL'],
            ['Resource',      'URL path segment (/members, /transactions)'],
            ['Method',        'HTTP verb (GET/POST/PUT/DELETE) on a resource'],
            ['Integration',   'What the method calls: Lambda, HTTP URL, AWS service, or mock'],
            ['Authorizer',    'Lambda or Cognito-based auth check before request is processed'],
            ['Usage Plan',    'Rate limit and quota tied to an API key'],
        ],
        col_widths=[2.5*cm, CW-2.5*cm],
    ))
    s.append(sp(10))
    s.append(code_block([
        '# Create REST API',
        'aws apigateway create-rest-api \\',
        '  --name "MyApp-API" --region us-east-2',
        '',
        '# Get root resource ID',
        'aws apigateway get-resources --rest-api-id your-api-id',
        '',
        '# Create resource /members',
        'aws apigateway create-resource \\',
        '  --rest-api-id your-api-id \\',
        '  --parent-id {root-id} \\',
        '  --path-part members',
        '',
        '# Create GET method',
        'aws apigateway put-method \\',
        '  --rest-api-id your-api-id \\',
        '  --resource-id {resource-id} \\',
        '  --http-method GET \\',
        '  --authorization-type NONE',
        '',
        '# Set HTTP integration (forward to ALB)',
        'aws apigateway put-integration \\',
        '  --rest-api-id your-api-id \\',
        '  --resource-id {resource-id} \\',
        '  --http-method GET \\',
        '  --type HTTP_PROXY \\',
        '  --integration-http-method GET \\',
        '  --uri "https://api.example.com/api/v1/members"',
        '',
        '# Deploy to stage',
        'aws apigateway create-deployment \\',
        '  --rest-api-id your-api-id \\',
        '  --stage-name Prod',
    ], title='API Gateway setup CLI'))
    s.append(sp(8))
    s.append(console_path('API Gateway','APIs','[api name]','Stages','Prod'))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# S8 — S3
# ══════════════════════════════════════════════════════════════════════════════
def pg_s3():
    s = []
    s += [svc_header('Amazon S3 — Simple Storage Service', 'storage',
                     'Industry-leading object storage with 99.999999999% durability'), sp(12)]
    s.append(callout_box(
        'S3 stores any type of file (objects) in containers called buckets. '
        'Unlike a file system, objects have no directory hierarchy — just a key (filename) and value (data). '
        'S3 is infinitely scalable, globally replicated within a region, and costs ~$0.023/GB/month. '
        'Common uses: file uploads, build artifacts, backups, static assets, data archiving.',
        prefix='\1', style='\2'))
    s.append(sp(10))
    s.append(wide_table(
        headers=['S3 Feature','Description','Example Usage'],
        rows=[
            ['Bucket',          'Container for objects; globally unique name, tied to a region',
             'myapp-data-{env}, myapp-archive-{env}, myapp-build-artifacts'],
            ['Object',          'A file stored in S3: key (path+filename) + value (data) + metadata',
             'fx-rates/2026-04-15.json, archived-csvs/members-20260415.csv'],
            ['Versioning',      'Keep multiple versions of the same object',
             'Enabled on FX rate bucket — allows rollback to previous rates'],
            ['Lifecycle Policy','Auto-delete or transition objects after N days',
             'Archive old CSV files to S3 Glacier after 90 days'],
            ['Server-side Encryption','Encrypt objects at rest using KMS or S3-managed keys',
             "AES-256 or SSE-KMS using your app's KMS key"],
            ['Bucket Policy',   'Resource-based JSON policy controlling access to bucket',
             'Allows ECS task role read; denies all public access'],
            ['Pre-signed URL',  'Temporary URL granting access to a specific object',
             'Used by myapp-storage-service for time-limited file downloads'],
            ['S3 Transfer Acceleration','Route uploads through CloudFront edge nodes',
             'Optional feature — evaluate based on your use case'],
        ],
        col_widths=[3.0*cm, 5.0*cm, CW-3.0*cm-5.0*cm],
    ))
    s.append(sp(10))
    s.append(code_block([
        '# Create bucket',
        'aws s3 mb s3://myapp-data-dev --region ap-southeast-1',
        '',
        '# Enable versioning',
        'aws s3api put-bucket-versioning \\',
        '  --bucket myapp-data-dev \\',
        '  --versioning-configuration Status=Enabled',
        '',
        '# Enable server-side encryption (AES-256)',
        'aws s3api put-bucket-encryption \\',
        '  --bucket myapp-data-dev \\',
        '  --server-side-encryption-configuration \\',
        '    \'{"Rules":[{"ApplyServerSideEncryptionByDefault":{"SSEAlgorithm":"AES256"}}]}\'',
        '',
        '# Upload file',
        'aws s3 cp rates.json s3://myapp-data-dev/fx-rates/2026-04-15.json',
        '',
        '# Download file',
        'aws s3 cp s3://myapp-data-dev/fx-rates/2026-04-15.json ./rates.json',
        '',
        '# List objects with prefix',
        'aws s3 ls s3://myapp-data-dev/fx-rates/ --recursive',
        '',
        '# Node.js SDK example (myapp-storage-service pattern)',
        "const s3 = new AWS.S3();",
        "const data = await s3.getObject({ Bucket, Key }).promise();",
        "await s3.upload({ Bucket, Key, Body }).promise();",
    ], title='S3 CLI and Node.js SDK examples'))
    s.append(sp(8))
    s.append(console_path('S3','Buckets','[bucket name]','Objects'))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# S9 — EFS
# ══════════════════════════════════════════════════════════════════════════════
def pg_efs():
    s = []
    s += [svc_header('Amazon EFS — Elastic File System', 'storage',
                     'Fully managed, scalable NFS file system for EC2'), sp(12)]
    s.append(two_col_cards(
        left={'title':'What is EFS?','color':C_SVC['storage'],'items':[
            'EFS is a managed NFS (Network File System) — like a network drive for EC2',
            'Multiple EC2 instances can mount and share the SAME file system simultaneously',
            'Auto-scales: grows/shrinks as you add/remove files, no pre-provisioning',
            'Highly available: data stored across multiple AZs automatically',
            'Price: ~$0.30/GB/month (vs EBS $0.10/GB but EBS is single-instance only)',
        ]},
        right={'title':'Storage Type Comparison','color':C_NAVY,'items':[
            'EBS: block storage, single EC2 instance, fixed size — like a hard drive',
            'EFS: shared file system, multiple instances, auto-scale — like NFS',
            'S3: object storage, any client, unlimited — like Google Drive',
            'EFS is ideal for CI/CD tools like Jenkins that need shared workspace',
            'Why EFS for CI/CD servers? Multiple Jenkins agents need shared workspace',
            'If the CI/CD server instance is replaced, EFS keeps all jobs/plugins/creds',
        ]},
    ))
    s.append(sp(10))
    s.append(code_block([
        '# Create EFS file system',
        'aws efs create-file-system \\',
        '  --performance-mode generalPurpose \\',
        '  --throughput-mode bursting \\',
        '  --encrypted',
        '',
        '# Create mount target in subnet (one per AZ)',
        'aws efs create-mount-target \\',
        '  --file-system-id fs-0abc1234 \\',
        '  --subnet-id subnet-build1 \\',
        '  --security-groups sg-efs',
        '',
        '# Mount EFS on EC2 (using NFS client)',
        'sudo apt-get install -y nfs-common',
        'sudo mkdir /var/jenkins_home',
        'sudo mount -t nfs4 \\',
        '  -o nfsvers=4.1,rsize=1048576,wsize=1048576,hard \\',
        '  fs-0abc1234.efs.ap-southeast-1.amazonaws.com:/ \\',
        '  /var/jenkins_home',
        '',
        '# Add to /etc/fstab for auto-mount on reboot',
        'echo "fs-0abc1234.efs.ap-southeast-1.amazonaws.com:/ /var/jenkins_home nfs4 nfsvers=4.1 0 0" >> /etc/fstab',
        '',
        '# Verify EFS is mounted',
        'df -h | grep jenkins_home',
    ], title='EFS creation and mounting'))
    s.append(sp(8))
    s.append(console_path('EFS','File Systems','[fs-id]','Network'))
    s.append(sp(6))
    s.append(tip_box('EFS performance can degrade if you store many small files (like node_modules). '
                     'Never put node_modules on EFS. Only use EFS for configuration files, '
                     'build artifacts, and application state that must survive instance replacement.'))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# S10 — DynamoDB
# ══════════════════════════════════════════════════════════════════════════════
def pg_dynamodb():
    s = []
    s += [svc_header('Amazon DynamoDB — Fully Managed NoSQL Database', 'database',
                     'Key-value and document database with single-digit millisecond performance'), sp(12)]
    s.append(callout_box(
        'DynamoDB is a serverless NoSQL database — you never manage servers, patches, or scaling. '
        'It scales to millions of requests/second automatically. '
        'DynamoDB is commonly used as a checkpoint store for Kafka consumer offsets in stream-processing services. '
        'Data model: tables with items (rows) containing attributes (fields). No joins — designed for single-table patterns.',
        prefix='\1', style='\2'))
    s.append(sp(10))
    s.append(wide_table(
        headers=['DynamoDB Concept','Description','Example Usage'],
        rows=[
            ['Table',            'Collection of items (like a database table)',
             'myapp-checkpoint-table, myapp-syncpoint-table'],
            ['Item',             'A single record (like a row); max 400 KB per item',
             'One item per Kafka partition: {partitionKey: "topic-0", offset: 12345}'],
            ['Primary Key',      'Partition key (+ optional sort key) — uniquely identifies an item',
             'Partition key: topic-partition string (e.g. "myapp-events-0")'],
            ['Read Capacity',    'RCU: 1 strongly consistent read of 4 KB per second',
             'Use ON_DEMAND billing mode for auto-scaling — no manual capacity planning'],
            ['Write Capacity',   'WCU: 1 write of 1 KB per second',
             'Auto-scaled — bursts handled automatically'],
            ['DynamoDB Streams', 'Ordered stream of item-level changes (like Kafka but for DB events)',
             'DynamoDB Streams can trigger Lambda functions on table changes'],
            ['Global Tables',    'Multi-region, multi-master replication',
             'Useful for global applications needing multi-region availability'],
        ],
        col_widths=[3.0*cm, 5.0*cm, CW-3.0*cm-5.0*cm],
    ))
    s.append(sp(10))
    s.append(code_block([
        '# Create checkpoint table',
        'aws dynamodb create-table \\',
        '  --table-name myapp-checkpoint-table \\',
        '  --attribute-definitions AttributeName=partitionKey,AttributeType=S \\',
        '  --key-schema AttributeName=partitionKey,KeyType=HASH \\',
        '  --billing-mode PAY_PER_REQUEST',
        '',
        '# Put item (write checkpoint)',
        'aws dynamodb put-item \\',
        '  --table-name myapp-checkpoint-table \\',
        '  --item \'{"partitionKey":{"S":"myapp-events-0"},"offset":{"N":"12345"},"timestamp":{"S":"2026-04-15T10:00:00Z"}}\'',
        '',
        '# Get item (read checkpoint)',
        'aws dynamodb get-item \\',
        '  --table-name myapp-checkpoint-table \\',
        '  --key \'{"partitionKey":{"S":"myapp-events-0"}}\'',
        '',
        '# Scan all items',
        'aws dynamodb scan --table-name myapp-checkpoint-table',
        '',
        '# Delete item (reset consumer offset)',
        'aws dynamodb delete-item \\',
        '  --table-name myapp-checkpoint-table \\',
        '  --key \'{"partitionKey":{"S":"myapp-events-0"}}\'',
        '',
        '# Java SDK (Spring Boot)',
        '# DynamoDbService.java:',
        '# amazonDynamoDB.getItem(GetItemRequest)',
        '# amazonDynamoDB.putItem(PutItemRequest)',
        '# amazonDynamoDB.updateItem(UpdateItemRequest)',
    ], title='DynamoDB CLI and SDK examples'))
    s.append(sp(8))
    s.append(console_path('DynamoDB','Tables','[table name]','Explore items'))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# S11 — RDS
# ══════════════════════════════════════════════════════════════════════════════
def pg_rds():
    s = []
    s += [svc_header('Amazon RDS — Relational Database Service', 'database',
                     'Managed relational database: MySQL, PostgreSQL, Aurora, Oracle, SQL Server'), sp(12)]
    s.append(two_col_cards(
        left={'title':'What is RDS?','color':C_SVC['database'],'items':[
            'Managed relational database — AWS handles: OS patches, DB upgrades, backups, failover',
            'Supports: MySQL, PostgreSQL, MariaDB, Oracle, SQL Server, and Aurora',
            'Multi-AZ: synchronous standby replica for automatic failover (<2 min)',
            'Read Replicas: async copies for read scaling',
            'Automated backups: daily snapshots + transaction logs (up to 35 days retention)',
        ]},
        right={'title':'Aurora vs Standard RDS','color':C_TEAL,'items':[
            'Aurora is AWS-proprietary, MySQL/PostgreSQL compatible',
            '5x faster than standard MySQL, 3x faster than standard PostgreSQL',
            'Storage auto-grows 10 GB at a time, up to 128 TB',
            'Aurora Serverless v2: scales CPU/RAM in fine-grained increments',
            'Aurora PostgreSQL is ideal for multi-tenant and high-availability workloads',
            'CloudFormation: AWS::RDS::DBInstance (Aurora cluster)',
        ]},
    ))
    s.append(sp(10))
    s.append(code_block([
        '# Create Aurora PostgreSQL cluster',
        'aws rds create-db-cluster \\',
        '  --db-cluster-identifier myapp-aurora-dev \\',
        '  --engine aurora-postgresql \\',
        '  --engine-version 14.6 \\',
        '  --master-username dbadmin \\',
        '  --master-user-password $(aws secretsmanager get-secret-value --secret-id myapp/db-password --query SecretString --output text) \\',
        '  --db-subnet-group-name myapp-db-subnet-group \\',
        '  --vpc-security-group-ids sg-database',
        '',
        '# Create cluster instance',
        'aws rds create-db-instance \\',
        '  --db-instance-identifier myapp-aurora-dev-1 \\',
        '  --db-cluster-identifier myapp-aurora-dev \\',
        '  --engine aurora-postgresql \\',
        '  --db-instance-class db.r6g.large',
        '',
        '# Create automated backup',
        'aws rds create-db-snapshot \\',
        '  --db-instance-identifier myapp-aurora-dev-1 \\',
        '  --db-snapshot-identifier myapp-manual-snapshot-20260415',
        '',
        '# Describe instances',
        'aws rds describe-db-instances \\',
        '  --db-instance-identifier myapp-aurora-dev-1',
    ], title='RDS Aurora setup CLI'))
    s.append(sp(8))
    s.append(console_path('RDS','Databases','[cluster name]'))
    s.append(sp(6))
    s.append(wide_table(
        headers=['RDS Configuration','Recommendation'],
        rows=[
            ['Engine',          'Aurora PostgreSQL 14.x'],
            ['Instance Class',  'db.r6g.large (memory optimised — good for analytics)'],
            ['Storage',         'Aurora auto-manages storage (no pre-provisioning needed)'],
            ['Multi-AZ',        'Enabled — automatic failover to standby in <2 minutes'],
            ['Backup Retention','7 days automated backups'],
            ['Encryption',      'At-rest encryption using KMS key'],
            ['Parameter Group', 'Custom parameter group for shared_buffers, max_connections'],
        ],
        col_widths=[3.5*cm, CW-3.5*cm],
    ))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# S12 — Redshift
# ══════════════════════════════════════════════════════════════════════════════
def pg_redshift():
    s = []
    s += [svc_header('Amazon Redshift — Data Warehouse', 'database',
                     'Fast, scalable data warehouse for analytics at petabyte scale'), sp(12)]
    s.append(callout_box(
        'Redshift is a columnar data warehouse designed for analytical queries (OLAP) — '
        'not for transactional workloads (OLTP). Redshift is used to store analytics data '
        'BI tools and dashboards query Redshift for reporting. '
        'Columnar storage means queries scanning millions of rows are 10-100x faster than row-based DBs.',
        prefix='\1', style='\2'))
    s.append(sp(10))
    s.append(wide_table(
        headers=['Redshift Concept','Description','When to Use'],
        rows=[
            ['Cluster',         'Group of nodes (1 leader + N compute nodes)',
             'Provisioned via CloudFormation in multi-tenant deployments'],
            ['Node Type',       'dc2.large: SSD, 160 GB; ra3.xlplus: managed storage',
             'dc2.large is suitable for standard analytics workloads'],
            ['Database',        'PostgreSQL-compatible SQL database within the cluster',
             'myapp_analytics, myapp_loyalty databases'],
            ['Schema',          'Logical namespace within a database',
             'Per-tenant schemas or shared schema with tenant_id column'],
            ['Spectrum',        'Query S3 data directly without loading into Redshift',
             'Can query S3 CSV/Parquet files as external tables'],
            ['COPY',            'Bulk-load data from S3, DynamoDB, or SSH',
             'ETL: COPY FROM s3://myapp-etl-staging/members.csv'],
            ['UNLOAD',          'Export query results to S3',
             'UNLOAD data to S3 for sharing with external BI tools'],
        ],
        col_widths=[2.8*cm, 5.0*cm, CW-2.8*cm-5.0*cm],
    ))
    s.append(sp(10))
    s.append(code_block([
        '# Create Redshift cluster',
        'aws redshift create-cluster \\',
        '  --cluster-identifier myapp-analytics \\',
        '  --node-type dc2.large \\',
        '  --number-of-nodes 2 \\',
        '  --master-username dbadmin \\',
        '  --master-user-password SecureP@ss123 \\',
        '  --cluster-subnet-group-name myapp-redshift-subnet \\',
        '  --vpc-security-group-ids sg-redshift',
        '',
        '# Connect via psql',
        'psql -h myapp-analytics.xxx.ap-southeast-1.redshift.amazonaws.com \\',
        '  -U dbadmin -d myapp_analytics -p 5439',
        '',
        '# Load data from S3 using COPY',
        "COPY members FROM 's3://myapp-etl-staging/members.csv'",
        "  IAM_ROLE 'arn:aws:iam::123456789012:role/RedshiftS3Role'",
        "  FORMAT AS CSV IGNOREHEADER 1;",
        '',
        '# ETL migration script (Python/boto3)',
        '# See your ETL script in your infrastructure/scripts/ folder',
        'import boto3',
        "client = boto3.client('redshift-data', region_name='ap-southeast-1')",
        "response = client.execute_statement(ClusterIdentifier='myapp-analytics',",
        "  Database='myapp_analytics', Sql='SELECT COUNT(*) FROM members')",
    ], title='Redshift setup and usage'))
    s.append(sp(8))
    s.append(console_path('Redshift','Clusters','[cluster]','Query editor'))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# S13 — IAM
# ══════════════════════════════════════════════════════════════════════════════
def pg_iam():
    s = []
    s += [svc_header('AWS IAM — Identity and Access Management', 'security',
                     'Control who can do what in AWS — users, roles, and policies'), sp(12)]
    s.append(callout_box(
        'IAM is the security backbone of AWS. It controls who (identity) can perform '
        'which actions (permissions) on which AWS resources. '
        'Best practice: ECS tasks use IAM roles (not user credentials), '
        'CI/CD servers use instance profiles, and SDK calls use DefaultAWSCredentialsProviderChain '
        '— code never contains hardcoded credentials.',
        prefix='\1', style='\2'))
    s.append(sp(10))
    s.append(wide_table(
        headers=['IAM Entity','What It Is','Example'],
        rows=[
            ['User',          'Long-term identity for a human (or service account)',
             'ci-bot user for CI/CD servers GitHub webhooks'],
            ['Group',         'Collection of users sharing the same permissions',
             'Developers, DevOps, ReadOnly groups'],
            ['Role',          'Assumed by AWS services or EC2 — no long-term credentials',
             'ecsTaskRole, JenkinsRole, ecsInstanceRole, InstanceRole'],
            ['Policy',        'JSON document defining allowed/denied actions on resources',
             'CloudWatchLogsManagedPolicy: logs:Create*, logs:PutLogEvents'],
            ['Instance Profile','Container for a role, attached to an EC2 instance',
             'ecsInstanceProfile — gives ECS EC2 workers their permissions'],
            ['Trust Policy',  'Which principal can ASSUME this role',
             'ecsTaskRole trusts: ecs-tasks.amazonaws.com'],
        ],
        col_widths=[2.8*cm, 5.0*cm, CW-2.8*cm-5.0*cm],
    ))
    s.append(sp(10))
    s.append(two_col_code(
        'Create IAM role (ECS task)', [
            '# trust-policy.json',
            '{',
            '  "Version": "2012-10-17",',
            '  "Statement": [{',
            '    "Effect": "Allow",',
            '    "Principal": {',
            '      "Service": "ecs-tasks.amazonaws.com"',
            '    },',
            '    "Action": "sts:AssumeRole"',
            '  }]',
            '}',
            '',
            'aws iam create-role \\',
            '  --role-name ecsTaskRole \\',
            '  --assume-role-policy-document \\',
            '    file://trust-policy.json',
        ],
        'Attach permissions policy', [
            '# permissions-policy.json',
            '{',
            '  "Version": "2012-10-17",',
            '  "Statement": [{',
            '    "Effect": "Allow",',
            '    "Action": ["s3:GetObject","s3:PutObject"],',
            '    "Resource": "arn:aws:s3:::myapp-data-*/*"',
            '  },{',
            '    "Effect": "Allow",',
            '    "Action": ["dynamodb:GetItem","dynamodb:PutItem"],',
            '    "Resource": "arn:aws:dynamodb:*:*:table/myapp-*"',
            '  }]',
            '}',
            '',
            'aws iam put-role-policy \\',
            '  --role-name ecsTaskRole \\',
            '  --policy-name MyAppTaskPolicy \\',
            '  --policy-document file://permissions-policy.json',
        ],
    ))
    s.append(sp(8))
    s.append(tip_box('Use the principle of least privilege: grant only the specific actions on '
                     'specific resources a role actually needs. Never use "*" (all actions on all resources) '
                     'in production — it is a security risk. The JenkinsRole uses ecs:*, ecr:*, logs:* '
                     'because Jenkins needs full control for CI/CD, but ECS task roles should be narrow.'))
    s.append(sp(6))
    s.append(console_path('IAM','Roles','[role name]','Permissions'))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# S14 — KMS
# ══════════════════════════════════════════════════════════════════════════════
def pg_kms():
    s = []
    s += [svc_header('AWS KMS — Key Management Service', 'security',
                     'Create and control cryptographic keys for data encryption'), sp(12)]
    s.append(two_col_cards(
        left={'title':'What is KMS?','color':C_SVC['security'],'items':[
            'KMS manages encryption keys used to protect your data',
            'Keys never leave KMS — you call the API to encrypt/decrypt',
            'Integrates with S3, EBS, RDS, DynamoDB, Secrets Manager automatically',
            'Supports: Customer Managed Keys (CMK), AWS Managed Keys, and AWS Owned Keys',
            'All API calls to KMS are logged in CloudTrail for auditing',
        ]},
        right={'title':'KMS in Practice','color':C_NAVY,'items':[
            'AppSecretsKey (CMK): Master key for your application secrets',
            'Key rotation: enabled — AWS rotates key material annually',
            'Principals: root IAM has kms:* / instance roles have kms:Decrypt only',
            'Used to encrypt: Secrets Manager secrets, EBS volumes, S3 objects',
            'Apps typically use KMS via Secrets Manager — direct KMS calls are rare',
        ]},
    ))
    s.append(sp(10))
    s.append(code_block([
        '# Create a Customer Managed Key (CMK)',
        'aws kms create-key \\',
        '  --description "MyApp Secrets Master Key" \\',
        '  --key-usage ENCRYPT_DECRYPT \\',
        '  --origin AWS_KMS \\',
        '  --enable-key-rotation',
        '',
        '# Create a friendly alias',
        'aws kms create-alias \\',
        '  --alias-name alias/myapp-secrets-key \\',
        '  --target-key-id {key-id}',
        '',
        '# Encrypt a value using KMS directly',
        'aws kms encrypt \\',
        '  --key-id alias/myapp-secrets-key \\',
        '  --plaintext "MySecretPassword" \\',
        '  --query CiphertextBlob --output text',
        '',
        '# Decrypt a ciphertext',
        'aws kms decrypt \\',
        '  --ciphertext-blob fileb://encrypted.bin \\',
        '  --query Plaintext --output text | base64 --decode',
        '',
        '# Grant decrypt to an ECS task role',
        'aws kms create-grant \\',
        '  --key-id alias/myapp-secrets-key \\',
        '  --grantee-principal arn:aws:iam::123456789012:role/ecsTaskRole \\',
        '  --operations Decrypt',
        '',
        '# Most common pattern: use via Secrets Manager (next section)',
        '# Secrets Manager auto-encrypts with KMS — you never call KMS directly',
    ], title='KMS CLI — create key, encrypt, decrypt'))
    s.append(sp(8))
    s.append(console_path('KMS','Customer managed keys','[key alias]'))
    s.append(sp(6))
    s.append(tip_box('Never store KMS key IDs or ARNs in source code. '
                     'Use the alias (alias/myapp-secrets-key) instead. '
                     'Aliases can be re-pointed to a new key during rotation '
                     'without changing any code or configuration.','warn'))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# S15 — Cognito
# ══════════════════════════════════════════════════════════════════════════════
def pg_cognito():
    s = []
    s += [svc_header('Amazon Cognito — User Authentication & Authorization', 'security',
                     'Add sign-up, sign-in, and access control to web and mobile apps'), sp(12)]
    s.append(callout_box(
        'Cognito manages the full authentication flow for user-facing applications. '
        'It handles: user registration, login, password reset, MFA, and JWT token issuance. '
        'Your app never stores passwords — Cognito does. '
        'Cognito is used for member portals, admin consoles, and any app needing sign-up/sign-in.',
        prefix='\1', style='\2'))
    s.append(sp(10))
    s.append(wide_table(
        headers=['Cognito Feature','Description','Example Configuration'],
        rows=[
            ['User Pool',       'Directory of users with auth features: sign-up, MFA, password policies',
             'User Pool ID: us-east-1_ExAmPlEXXX (us-west-2 region)'],
            ['App Client',      'Application credentials to access the User Pool',
             'Client ID: your-app-client-id (myapp web client)'],
            ['JWT Tokens',      'Cognito issues 3 tokens: ID token, Access token, Refresh token',
             'ID token contains user attributes; used to auth subsequent API calls'],
            ['Identity Pool',   'Grants AWS credentials to authenticated users (Cognito or federated)',
             'Typical: only User Pool needed for web/mobile apps'],
            ['Triggers',        'Lambda functions that run at auth lifecycle events',
             'Optional: pre-auth, post-auth, pre-token-generation hooks'],
            ['Hosted UI',       'Ready-made login page hosted by Cognito',
             'Optional — you can build your own login UI calling Cognito SDK'],
        ],
        col_widths=[2.8*cm, 5.0*cm, CW-2.8*cm-5.0*cm],
    ))
    s.append(sp(10))
    s.append(code_block([
        '# Create User Pool',
        'aws cognito-idp create-user-pool \\',
        '  --pool-name MyApp-Members \\',
        '  --policies PasswordPolicy="{MinimumLength=8,RequireUppercase=true}" \\',
        '  --auto-verified-attributes email \\',
        '  --region us-west-2',
        '',
        '# Create App Client',
        'aws cognito-idp create-user-pool-client \\',
        '  --user-pool-id us-east-1_ExAmPlEXXX \\',
        '  --client-name myapp-webclient \\',
        '  --no-generate-secret \\',
        '  --explicit-auth-flows ALLOW_USER_PASSWORD_AUTH ALLOW_REFRESH_TOKEN_AUTH',
        '',
        '# Sign in (get tokens)',
        'aws cognito-idp initiate-auth \\',
        '  --auth-flow USER_PASSWORD_AUTH \\',
        '  --auth-parameters USERNAME=user@example.com,PASSWORD=MyPass123! \\',
        '  --client-id your-app-client-id',
        '',
        '# Node.js SDK pattern — Cognito authentication',
        "const CognitoUserPool = require('amazon-cognito-identity-js').CognitoUserPool;",
        "const poolData = {",
        "  UserPoolId: 'us-east-1_ExAmPlEXXX',",
        "  ClientId:   'your-app-client-id'",
        "};",
        "const userPool = new CognitoUserPool(poolData);",
        "const user = new CognitoUser({ Username: email, Pool: userPool });",
        "user.authenticateUser(authDetails, { onSuccess: (session) => {",
        "  const idToken = session.getIdToken().getJwtToken();",
        "} });",
    ], title='Cognito User Pool setup and sign-in'))
    s.append(sp(8))
    s.append(console_path('Cognito','User Pools','us-east-1_ExAmPlEXXX','Users'))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# S16 — Secrets Manager
# ══════════════════════════════════════════════════════════════════════════════
def pg_secrets_manager():
    s = []
    s += [svc_header('AWS Secrets Manager — Secrets Storage & Rotation', 'security',
                     'Securely store, retrieve and rotate database credentials and API keys'), sp(12)]
    s.append(two_col_cards(
        left={'title':'Secrets Manager vs SSM Parameter Store','color':C_SVC['security'],'items':[
            'Secrets Manager: purpose-built for secrets; built-in rotation; costs $0.40/secret/month',
            'SSM Parameter Store: general config + secrets; SecureString type; free tier available',
            'Use Secrets Manager when: you need auto-rotation, or storing DB credentials',
            'Use SSM when: storing config values, feature flags, or non-rotating secrets',
            'Best for: DB passwords, API keys, and secrets that need rotation',
        ]},
        right={'title':'How Secrets Manager Works','color':C_NAVY,'items':[
            '1. Store secret (plaintext or JSON) — encrypted by KMS automatically',
            '2. Grant IAM role permission: secretsmanager:GetSecretValue',
            '3. App calls API at startup: retrieve plaintext from vault',
            '4. Enable rotation: Lambda function auto-rotates on schedule',
            'Benefits: no secrets in code, automatic rotation, full audit trail in CloudTrail',
        ]},
    ))
    s.append(sp(10))
    s.append(code_block([
        '# Create a secret',
        'aws secretsmanager create-secret \\',
        '  --name myapp/dev/db-password \\',
        '  --description "MongoDB admin password for dev" \\',
        '  --kms-key-id alias/myapp-secrets-key \\',
        '  --secret-string "MySecureMongoPass123!"',
        '',
        '# Create a JSON secret (common for DB credentials)',
        'aws secretsmanager create-secret \\',
        '  --name myapp/dev/db-credentials \\',
        '  --secret-string \'{"username":"dbadmin","password":"MyPass123","host":"db.example.com"}\'',
        '',
        '# Retrieve secret value',
        'aws secretsmanager get-secret-value \\',
        '  --secret-id myapp/dev/db-password \\',
        '  --query SecretString --output text',
        '',
        '# Node.js pattern — retrieve at app startup',
        "const client = new AWS.SecretsManager({ region: 'ap-southeast-1' });",
        "const data = await client.getSecretValue({ SecretId: 'myapp/dev/db-credentials' }).promise();",
        "const { username, password, host } = JSON.parse(data.SecretString);",
        "const dbUrl = `mongodb://${username}:${password}@${host}:27017/test`;",
        '',
        '# Enable automatic rotation (every 30 days)',
        'aws secretsmanager rotate-secret \\',
        '  --secret-id myapp/dev/db-password \\',
        '  --rotation-lambda-arn arn:aws:lambda:... \\',
        '  --rotation-rules AutomaticallyAfterDays=30',
    ], title='Secrets Manager — create, retrieve, rotate'))
    s.append(sp(8))
    s.append(console_path('Secrets Manager','Secrets','[secret name]'))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# S17 — CloudWatch
# ══════════════════════════════════════════════════════════════════════════════
def pg_cloudwatch():
    s = []
    s += [svc_header('Amazon CloudWatch — Monitoring, Logging & Alerting', 'monitor',
                     'Observe and respond to operational metrics and log data'), sp(12)]
    s.append(callout_box(
        'CloudWatch is the central monitoring service for ALL AWS resources. '
        'It is most commonly used for container logs — every ECS task writes to a CloudWatch Log Group. '
        'You can also create metrics dashboards, alarms that trigger Auto Scaling, '
        'and anomaly detection for unusual traffic patterns.',
        prefix='\1', style='\2'))
    s.append(sp(10))
    s.append(wide_table(
        headers=['CloudWatch Feature','What It Does','Example Usage'],
        rows=[
            ['Logs',         'Collect, store, search log events from any source',
             'All ECS services log here: 11 log groups, 7-day retention each'],
            ['Log Groups',   'Container for log streams from one source/service',
             'Dev-CRUD, Dev-Processor, Dev-Analytics, Dev-UI, Jenkins-logs'],
            ['Log Streams',  'Sequence of events from a single source (one ECS task = one stream)',
             'Each ECS task instance creates its own stream under its log group'],
            ['Metrics',      'Numeric time-series data (CPUUtilization, MemoryUsage, etc.)',
             'EC2 metrics, ECS service metrics, custom app metrics'],
            ['Alarms',       'Trigger action when metric crosses threshold',
             'Scale ECS cluster when CPUUtilization > 70% for 5 minutes'],
            ['Dashboards',   'Visual metric graphs in the AWS Console',
             'Pair with Grafana or OpenSearch Dashboards for rich visualizations'],
            ['Insights',     'Query language for log analysis (like SQL for logs)',
             'Find all ERROR logs in last hour: fields @message | filter @message like /ERROR/'],
            ['Events/EventBridge','Trigger Lambda or other services on schedule or event',
             'Can trigger Lambda or services on schedule or CloudWatch events'],
        ],
        col_widths=[2.8*cm, 5.0*cm, CW-2.8*cm-5.0*cm],
    ))
    s.append(sp(10))
    s.append(two_col_code(
        'CloudWatch Logs — CLI', [
            '# Tail logs in real time',
            'aws logs tail /Dev-CRUD --follow',
            '',
            '# Get last 50 lines',
            'aws logs tail /Dev-Processor \\',
            '  --since 1h',
            '',
            '# Filter for errors',
            'aws logs filter-log-events \\',
            '  --log-group-name /Dev-CRUD \\',
            '  --filter-pattern "ERROR"',
            '',
            '# Create log group with retention',
            'aws logs create-log-group \\',
            '  --log-group-name /MyApp/API',
            'aws logs put-retention-policy \\',
            '  --log-group-name /MyApp/API \\',
            '  --retention-in-days 7',
        ],
        'CloudWatch Insights query', [
            '# Query: count errors by service in 1 hour',
            'fields @timestamp, @message',
            '| filter @message like /ERROR/',
            '| stats count() as errorCount',
            '    by bin(5m)',
            '| sort @timestamp desc',
            '',
            '# Find slowest requests',
            'fields @timestamp, duration',
            '| filter duration > 1000',
            '| sort duration desc',
            '| limit 20',
            '',
            '# Run via CLI',
            'aws logs start-query \\',
            '  --log-group-name /Dev-CRUD \\',
            '  --start-time $(date -d "1 hour ago" +%s) \\',
            '  --end-time $(date +%s) \\',
            '  --query-string "fields @message | filter @message like /ERROR/"',
        ],
    ))
    s.append(sp(8))
    s.append(console_path('CloudWatch','Log groups','[group]','Log streams'))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# S18 — OpenSearch / Elasticsearch
# ══════════════════════════════════════════════════════════════════════════════
def pg_opensearch():
    s = []
    s += [svc_header('Amazon OpenSearch Service (Elasticsearch)', 'monitor',
                     'Search, analyze, and visualize data in real time'), sp(12)]
    s.append(two_col_cards(
        left={'title':'What is OpenSearch?','color':C_SVC['monitor'],'items':[
            'Managed Elasticsearch / OpenSearch — AWS handles cluster management',
            'Full-text search engine + analytics store (think: searchable log database)',
            'Ingests JSON documents; each document is indexed and searchable in near real-time',
            'Kibana/OpenSearch Dashboards: visualisation layer for querying data',
            'AWS OpenSearch Service = hosted Elasticsearch + Kibana/Dashboards',
        ]},
        right={'title':'OpenSearch in Practice','color':C_TEAL,'items':[
            'Audit trail and event log storage',
            'Domain: vpc-myapp-search-dev.us-west-2.es.amazonaws.com',
            'Service name for IAM signing: "es"  Region: us-west-2',
            'All requests signed with AWS Signature V4 (AWS4Signer)',
            'Libraries: elasticsearch-rest-high-level-client v6.8.0',
            'Pattern: AWSRequestSigningApacheInterceptor for auth',
        ]},
    ))
    s.append(sp(10))
    s.append(code_block([
        '# Create OpenSearch domain',
        'aws opensearch create-domain \\',
        '  --domain-name myapp-search \\',
        '  --engine-version OpenSearch_2.11 \\',
        '  --cluster-config InstanceType=t3.small.search,InstanceCount=1 \\',
        '  --ebs-options EBSEnabled=true,VolumeType=gp3,VolumeSize=20 \\',
        '  --vpc-options SubnetIds=subnet-container1,SecurityGroupIds=sg-es \\',
        '  --encrypt-at-rest Enabled=true,KmsKeyId=alias/myapp-secrets-key \\',
        '  --node-to-node-encryption-options Enabled=true',
        '',
        '# Index a document',
        "curl -XPUT 'https://vpc-myapp-search-dev.us-west-2.es.amazonaws.com/myapp-logs-2026.04/_doc/1' \\",
        "  -H 'Content-Type: application/json' \\",
        "  -d '{\"transactionId\":\"txn-001\",\"amount\":1500,\"status\":\"processed\"}'",
        '',
        '# Java Spring Boot pattern — AWS4Signer for OpenSearch requests',
        'AWS4Signer signer = new AWS4Signer();',
        'signer.setServiceName("es");',
        'signer.setRegionName("us-west-2");',
        'AWSCredentialsProvider creds = new DefaultAWSCredentialsProviderChain();',
        'HttpRequestInterceptor interceptor =',
        '    new AWSRequestSigningApacheInterceptor("es", signer, creds);',
        'RestClientBuilder builder = RestClient.builder(new HttpHost(endpoint, 443, "https"));',
        'builder.setHttpClientConfigCallback(c -> c.addInterceptorLast(interceptor));',
        'RestHighLevelClient client = new RestHighLevelClient(builder);',
    ], title='OpenSearch domain creation and AWS-signed requests'))
    s.append(sp(8))
    s.append(console_path('Amazon OpenSearch Service','Domains','[domain name]','Indices'))
    s.append(sp(6))
    s.append(wide_table(
        headers=['OpenSearch Config','Value / Recommendation'],
        rows=[
            ['Instance Type',     't3.small.search (dev) / r6g.large.search (prod)'],
            ['Number of Nodes',   '1 (dev) / 3+ (prod — for HA across AZs)'],
            ['EBS Storage',       'gp3, 20-100 GB depending on audit volume'],
            ['Encryption',        'At-rest (KMS) + node-to-node TLS — always enable in production'],
            ['VPC Access',        'VPC-only (no public endpoint) — accessed via subnet'],
            ['Index Rotation',    'Time-based indices: compqueue-YYYY.MM for easy lifecycle management'],
        ],
        col_widths=[3.5*cm, CW-3.5*cm],
    ))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# S19 — SNS
# ══════════════════════════════════════════════════════════════════════════════
def pg_sns():
    s = []
    s += [svc_header('Amazon SNS — Simple Notification Service', 'messaging',
                     'Fully managed pub/sub messaging, SMS, email, and push notifications'), sp(12)]
    s.append(callout_box(
        'SNS is a publish-subscribe messaging service. A producer publishes a message to a Topic; '
        'all subscribers to that topic receive the message. '
        'SNS is ideal for operational alerts: Auto Scaling events (EC2 instance '
        'launched/terminated) are published to the myapp-alerts topic, which emails '
        'devops@example.com.',
        prefix='\1', style='\2'))
    s.append(sp(10))
    s.append(wide_table(
        headers=['SNS Concept','Description','Example Configuration'],
        rows=[
            ['Topic',        'A named channel publishers send messages to',
             'myapp-alerts — receives all ASG lifecycle events'],
            ['Subscription', 'An endpoint that receives messages from a topic',
             "Protocol: email, Endpoint: devops@example.com (your team's email)"],
            ['Publisher',    'Any AWS service or app that sends a message to a topic',
             'EC2 Auto Scaling Group — on instance launch/terminate'],
            ['Message',      'JSON payload up to 256 KB sent to all subscribers',
             'Contains: EC2 instance ID, event type, ASG name, timestamp'],
            ['Fan-out',      'One message sent to many subscribers (email + Lambda + SQS at once)',
             'Email subscription is the simplest setup — extend for Slack/PagerDuty integration'],
        ],
        col_widths=[2.5*cm, 5.0*cm, CW-2.5*cm-5.0*cm],
    ))
    s.append(sp(10))
    s.append(code_block([
        '# Create SNS topic',
        'aws sns create-topic --name myapp-alerts',
        '',
        '# Subscribe email to topic',
        'aws sns subscribe \\',
        '  --topic-arn arn:aws:sns:ap-southeast-1:123456789012:myapp-alerts \\',
        '  --protocol email \\',
        '  --notification-endpoint devops@example.com',
        '# NOTE: You must confirm the subscription via the email that arrives',
        '',
        '# Publish a test message',
        'aws sns publish \\',
        '  --topic-arn arn:aws:sns:ap-southeast-1:123456789012:myapp-alerts \\',
        '  --message "MyApp DevOps Alert: Test notification" \\',
        '  --subject "MyApp Alert"',
        '',
        '# Auto Scaling Group notification setup',
        'aws autoscaling put-notification-configuration \\',
        '  --auto-scaling-group-name myapp-ecs-asg \\',
        '  --topic-arn arn:aws:sns:ap-southeast-1:123456789012:myapp-alerts \\',
        '  --notification-types \\',
        '    autoscaling:EC2_INSTANCE_LAUNCH \\',
        '    autoscaling:EC2_INSTANCE_TERMINATE',
        '',
        '# List subscriptions',
        'aws sns list-subscriptions-by-topic \\',
        '  --topic-arn arn:aws:sns:ap-southeast-1:123456789012:myapp-alerts',
    ], title='SNS topic creation, subscription, and publishing'))
    s.append(sp(8))
    s.append(console_path('SNS','Topics','myapp-alerts','Subscriptions'))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# S20 — ECR
# ══════════════════════════════════════════════════════════════════════════════
def pg_ecr():
    s = []
    s += [svc_header('Amazon ECR — Elastic Container Registry', 'cicd',
                     'Fully managed Docker container image registry'), sp(12)]
    s.append(callout_box(
        'ECR is AWS\'s private Docker registry. Every microservice team builds Docker images and '
        'pushes it to ECR. ECS pulls images from ECR when launching containers. '
        'ECR integrates with IAM — no separate login required when running on EC2/ECS '
        'with the right instance role.',
        prefix='\1', style='\2'))
    s.append(sp(10))
    s.append(wide_table(
        headers=['ECR Feature','Description','Example Usage'],
        rows=[
            ['Repository',       'Stores all versions (tags) of one Docker image',
             'myapp-api, myapp-ui, myapp-api-dev, myapp-nodejs-build, myapp-java-base, etc.'],
            ['Image Tag',        'Version label for an image (e.g. latest, 1.15.0-247)',
             'Format: <type>-<service>-<version>-<build>  e.g. myapp-api-1.15.0-247'],
            ['Image Digest',     'SHA256 hash uniquely identifying an image (immutable)',
             'Used in ECS task definitions for immutable deployments'],
            ['Lifecycle Policy', 'Auto-delete old images to save storage costs',
             'Keep last 10 tagged images, delete untagged after 1 day'],
            ['Scan on Push',     'Automatically scan for OS/package vulnerabilities on push',
             'Recommended for production repos'],
            ['Cross-Region Replication','Replicate images to other regions',
             'ap-southeast-1 primary; us-west-2 for specific services'],
        ],
        col_widths=[3.0*cm, 5.0*cm, CW-3.0*cm-5.0*cm],
    ))
    s.append(sp(10))
    s.append(two_col_code(
        'Login and push image', [
            '# Authenticate Docker to ECR',
            'aws ecr get-login-password \\',
            '  --region ap-southeast-1 \\',
            '  | docker login --username AWS \\',
            '    --password-stdin \\',
            '    123456789012.dkr.ecr.ap-southeast-1.amazonaws.com',
            '',
            '# Log in Docker CLI to ECR',
            '# (command above handles the login)',
            '',
            '# Build and tag image',
            'docker build -t myapp-api:2.1.0-100 .',
            'docker tag myapp-api:2.1.0-100 \\',
            '  123456789012.dkr.ecr.ap-southeast-1.amazonaws.com/myapp-api:2.1.0-100',
            '',
            '# Push to ECR',
            'docker push 123456789012.dkr.ecr.ap-southeast-1.amazonaws.com/myapp-api:2.1.0-100',
        ],
        'Create repo and lifecycle policy', [
            '# Create repository',
            'aws ecr create-repository \\',
            '  --repository-name myapp-api \\',
            '  --image-scanning-configuration scanOnPush=true \\',
            '  --region ap-southeast-1',
            '',
            '# Set lifecycle policy (keep last 10)',
            'aws ecr put-lifecycle-policy \\',
            '  --repository-name myapp-api \\',
            '  --lifecycle-policy-text \'{"rules":[{',
            '    "rulePriority":1,',
            '    "description":"Keep last 10 tagged",',
            '    "selection":{"tagStatus":"tagged",',
            '      "tagPrefixList":["prod"],"countType":"imageCountMoreThan",',
            '      "countNumber":10},',
            '    "action":{"type":"expire"}}]}\'',
            '',
            '# List images',
            'aws ecr list-images \\',
            '  --repository-name myapp-api',
        ],
    ))
    s.append(sp(8))
    s.append(console_path('ECR','Repositories','[repo name]','Images'))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# S21 — CloudFormation
# ══════════════════════════════════════════════════════════════════════════════
def pg_cloudformation():
    s = []
    s += [svc_header('AWS CloudFormation — Infrastructure as Code', 'cicd',
                     'Model and provision AWS infrastructure using YAML or JSON templates'), sp(12)]
    s.append(callout_box(
        'CloudFormation lets you describe your entire AWS infrastructure in a YAML/JSON file '
        'and provision it with a single command. The template becomes the "single source of truth" '
        'for your infrastructure. CloudFormation is ideal for all infrastructure layers: '
        'VPC → IAM → KMS → Database → Kafka → Jenkins → Nexus → ECS → ALB.',
        prefix='\1', style='\2'))
    s.append(sp(10))
    s.append(wide_table(
        headers=['CF Concept','Description','Example'],
        rows=[
            ['Template',    'YAML/JSON file describing resources (AWS::EC2::Instance, etc.)',
             'myapp-ecs.yaml defines all 13 ECS services, task definitions, log groups'],
            ['Stack',       'Running instance of a template — provisioned resources',
             'myapp-dev-ecs, myapp-dev-vpc, myapp-dev-database stacks'],
            ['Parameter',   'Input value substituted into template at deploy time',
             'Environment=Development, DBInstanceType=m4.large'],
            ['Output',      'Values exported from a stack (VPC ID, ALB ARN, etc.)',
             'VpcId, Container1SubnetId — used by downstream stacks'],
            ['Resource',    'One AWS resource defined in the template',
             'AWS::ECS::Cluster, AWS::Logs::LogGroup, AWS::SNS::Topic'],
            ['Fn::Ref',     'References another resource or parameter in same template',
             '!Ref VpcId — uses the VPC created in this same template'],
            ['Fn::Sub',     'String substitution with variable replacement',
             '!Sub "${Name}-${Environment}-CRUD" → Dev-CRUD'],
            ['DependsOn',   'Ensures one resource creates before another',
             'ECS Service DependsOn EFS mount targets being ready'],
        ],
        col_widths=[2.5*cm, 5.0*cm, CW-2.5*cm-5.0*cm],
    ))
    s.append(sp(10))
    s.append(two_col_code(
        'Deploy a CloudFormation stack', [
            '# Validate template before deploy',
            'aws cloudformation validate-template \\',
            '  --template-body file://myapp-ecs.yaml',
            '',
            '# Create stack (first time)',
            'aws cloudformation create-stack \\',
            '  --stack-name myapp-dev-ecs \\',
            '  --template-body file://myapp-ecs.yaml \\',
            '  --parameters \\',
            '    ParameterKey=Environment,ParameterValue=Development \\',
            '    ParameterKey=AppName,ParameterValue=myapp \\',
            '  --capabilities CAPABILITY_IAM \\',
            '  --profile myapp-dev',
            '',
            '# Update existing stack',
            'aws cloudformation update-stack \\',
            '  --stack-name myapp-dev-ecs \\',
            '  --template-body file://myapp-ecs.yaml \\',
            '  --parameters ParameterKey=Environment,ParameterValue=Development',
        ],
        'Monitor and manage stacks', [
            '# Wait for stack to complete',
            'aws cloudformation wait stack-create-complete \\',
            '  --stack-name myapp-dev-ecs',
            '',
            '# Describe stack status',
            'aws cloudformation describe-stacks \\',
            '  --stack-name myapp-dev-ecs \\',
            '  --query "Stacks[0].StackStatus"',
            '',
            '# List stack events (debug failures)',
            'aws cloudformation describe-stack-events \\',
            '  --stack-name myapp-dev-ecs \\',
            '  --query "StackEvents[?ResourceStatus==\'CREATE_FAILED\']"',
            '',
            '# Get stack outputs (VPC ID, etc.)',
            'aws cloudformation describe-stacks \\',
            '  --stack-name myapp-dev-vpc \\',
            '  --query "Stacks[0].Outputs"',
            '',
            '# Delete stack',
            'aws cloudformation delete-stack \\',
            '  --stack-name myapp-dev-ecs',
        ],
    ))
    s.append(sp(8))
    s.append(console_path('CloudFormation','Stacks','[stack name]','Events'))
    s.append(sp(6))
    s.append(tip_box('NEVER manually modify resources created by CloudFormation in the console. '
                     'CloudFormation will "drift" — the template no longer matches reality. '
                     'Always make changes by updating the template and running update-stack. '
                     'Use aws cloudformation detect-stack-drift to check for drift.','warn'))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# S22 — SSM Parameter Store
# ══════════════════════════════════════════════════════════════════════════════
def pg_ssm():
    s = []
    s += [svc_header('AWS SSM — Systems Manager Parameter Store', 'mgmt',
                     'Centralised configuration and secret storage for applications and automation'), sp(12)]
    s.append(two_col_cards(
        left={'title':'What is SSM Parameter Store?','color':C_SVC['mgmt'],'items':[
            'Hierarchical key-value store for config data and secrets',
            'Three types: String (plain text), StringList (comma-separated), SecureString (KMS-encrypted)',
            'Free tier: 10,000 standard parameters; Advanced: $0.05/parameter/month',
            'Integrates with EC2, ECS, Lambda, CodeDeploy, CloudFormation',
            'Parameters organized in a path hierarchy: /app/env/key',
        ]},
        right={'title':'SSM Parameter Store in Practice','color':C_NAVY,'items':[
            'CI/CD pipelines use SSM to store build configurations',
            'pipeline scripts use boto3 to read/write SSM parameters',
            'Environment management tools read SSM for service URLs',
            'Stores: Kibana endpoint, service URLs, environment state flags',
            'IAM permission required: ssm:GetParameter, ssm:PutParameter',
            'Hierarchy: /myapp/{environment}/{service}/{key}',
        ]},
    ))
    s.append(sp(10))
    s.append(code_block([
        '# Create a standard parameter (plain text config)',
        'aws ssm put-parameter \\',
        '  --name "/myapp/dev/api/service-url" \\',
        '  --value "http://crud.dev.myapp.internal:3000" \\',
        '  --type String',
        '',
        '# Create a SecureString parameter (encrypted with KMS)',
        'aws ssm put-parameter \\',
        '  --name "/myapp/dev/api/api-key" \\',
        '  --value "super-secret-api-key-123" \\',
        '  --type SecureString \\',
        '  --key-id alias/myapp-secrets-key',
        '',
        '# Get parameter value',
        'aws ssm get-parameter \\',
        '  --name "/myapp/dev/api/service-url" \\',
        '  --query "Parameter.Value" --output text',
        '',
        '# Get SecureString (auto-decrypts)',
        'aws ssm get-parameter \\',
        '  --name "/myapp/dev/api/api-key" \\',
        '  --with-decryption \\',
        '  --query "Parameter.Value" --output text',
        '',
        '# Get multiple parameters by path',
        'aws ssm get-parameters-by-path \\',
        '  --path "/myapp/dev/api" \\',
        '  --with-decryption --recursive',
        '',
        '# Python boto3 pattern (Jenkins DCF)',
        'import boto3',
        "ssm = boto3.client('ssm', region_name='ap-southeast-1')",
        "response = ssm.get_parameter(Name='/myapp/dev/api/service-url', WithDecryption=True)",
        "value = response['Parameter']['Value']",
    ], title='SSM Parameter Store — create, read, update'))
    s.append(sp(10))
    s.append(wide_table(
        headers=['SSM vs Secrets Manager','SSM Parameter Store','AWS Secrets Manager'],
        rows=[
            ['Cost',        'Free (standard) / $0.05/advanced param/month', '$0.40/secret/month + $0.05/10k API calls'],
            ['Auto-Rotation','No built-in rotation',                         'Built-in Lambda-based rotation'],
            ['Best For',    'Config values, feature flags, non-rotating secrets', 'DB credentials, API keys that need rotation'],
            ['Max Size',    '4 KB (standard) / 8 KB (advanced)',             '65,536 bytes (64 KB)'],
            ['Versioning',  'Versions tracked automatically',                'Versions tracked automatically'],
            ['Cross-Region','No native replication',                         'Multi-Region secrets supported'],
        ],
        col_widths=[2.8*cm, 5.0*cm, CW-2.8*cm-5.0*cm],
    ))
    s.append(sp(8))
    s.append(console_path('Systems Manager','Parameter Store','[search by path prefix]'))
    s.append(pb())
    return s


# ══════════════════════════════════════════════════════════════════════════════
# FINAL PAGE — Quick Reference Cheat Sheet
# ══════════════════════════════════════════════════════════════════════════════
def pg_cheatsheet():
    s = []
    s += [section_header('AWS Services Quick Reference', 'All 22 services at a glance'), sp(12)]
    s.append(wide_table(
        headers=['Service','Category','One-liner','Go-to Console Path'],
        rows=[
            ['EC2',            'Compute',   'Virtual servers — run anything',                      'EC2 → Instances'],
            ['ECS',            'Compute',   'Run Docker containers in production',                 'ECS → Clusters → myapp'],
            ['Auto Scaling',   'Compute',   'Add/remove EC2 or ECS capacity automatically',       'EC2 → Auto Scaling Groups'],
            ['VPC',            'Network',   'Your private network in AWS (subnets + firewall)',    'VPC → Your VPCs'],
            ['ALB',            'Network',   'Route HTTP/S traffic to ECS services',               'EC2 → Load Balancers'],
            ['Route 53',       'Network',   'DNS — service names → IP addresses',                 'Route 53 → Hosted Zones'],
            ['API Gateway',    'Network',   'Managed public REST API endpoint',                   'API Gateway → APIs'],
            ['S3',             'Storage',   'Store any file, infinitely scalable',                 'S3 → Buckets'],
            ['EFS',            'Storage',   'Shared NFS — multiple EC2 mount same FS',            'EFS → File Systems'],
            ['DynamoDB',       'Database',  'Serverless NoSQL — ms latency at any scale',         'DynamoDB → Tables'],
            ['RDS / Aurora',   'Database',  'Managed PostgreSQL/MySQL with auto-failover',        'RDS → Databases'],
            ['Redshift',       'Database',  'Columnar data warehouse for analytics',              'Redshift → Clusters'],
            ['IAM',            'Security',  'Control who can do what — roles + policies',         'IAM → Roles'],
            ['KMS',            'Security',  'Encryption key management',                           'KMS → Customer managed keys'],
            ['Cognito',        'Security',  'User sign-up/sign-in + JWT tokens',                  'Cognito → User Pools'],
            ['Secrets Mgr',    'Security',  'Store & auto-rotate database passwords/API keys',    'Secrets Manager → Secrets'],
            ['CloudWatch',     'Monitor',   'Logs + metrics + alarms for all AWS resources',      'CloudWatch → Log groups'],
            ['OpenSearch/ES',  'Monitor',   'Full-text search + analytics on JSON documents',     'OpenSearch Service → Domains'],
            ['SNS',            'Messaging', 'Pub/sub — fan-out notifications to email/Lambda/SQS','SNS → Topics'],
            ['ECR',            'CI/CD',     'Private Docker image registry',                      'ECR → Repositories'],
            ['CloudFormation', 'CI/CD',     'Infrastructure as Code — YAML → AWS resources',      'CloudFormation → Stacks'],
            ['SSM',            'Mgmt',      'Parameter Store — config key-value for apps',        'Systems Manager → Parameter Store'],
        ],
        col_widths=[2.8*cm, 2.2*cm, 6.5*cm, CW-2.8*cm-2.2*cm-6.5*cm],
    ))
    s.append(sp(14))
    s.append(section_header('Most-Used AWS CLI Commands', ''))
    s.append(sp(8))
    s.append(code_block([
        '# ECS: scale service / check task status',
        'aws ecs update-service --cluster myapp --service CRUD --desired-count 2',
        'aws ecs list-tasks --cluster myapp --service-name CRUD',
        '',
        '# CloudWatch: tail logs',
        'aws logs tail /Dev-CRUD --follow --profile myapp-dev',
        '',
        '# ECR: login + push image',
        'aws ecr get-login-password --region ap-southeast-1 | docker login --username AWS --password-stdin 123456789012.dkr.ecr.ap-southeast-1.amazonaws.com',
        '',
        '# S3: upload and download',
        'aws s3 cp file.json s3://myapp-data-dev/rates/file.json',
        'aws s3 cp s3://myapp-data-dev/rates/file.json ./file.json',
        '',
        '# SSM: read config value',
        'aws ssm get-parameter --name /myapp/dev/api/service-url --query Parameter.Value --output text',
        '',
        '# Secrets Manager: read secret',
        'aws secretsmanager get-secret-value --secret-id myapp/dev/db-credentials --query SecretString --output text',
        '',
        '# CloudFormation: deploy stack',
        'aws cloudformation create-stack --stack-name myapp-dev-ecs --template-body file://myapp-ecs.yaml --capabilities CAPABILITY_IAM',
        '',
        '# DynamoDB: scan checkpoint table',
        'aws dynamodb scan --table-name myapp-checkpoint-table',
    ], title='Essential AWS CLI commands — one-stop reference'))
    return s


# ══════════════════════════════════════════════════════════════════════════════
# BUILD
# ══════════════════════════════════════════════════════════════════════════════
def main():
    os.makedirs(os.path.dirname(OUTPUT), exist_ok=True)
    doc = AwsDocPdf(OUTPUT, SERVICE)
    doc.add(pg_cover())
    doc.add(pg_ec2())
    doc.add(pg_ecs())
    doc.add(pg_autoscaling())
    doc.add(pg_vpc())
    doc.add(pg_alb())
    doc.add(pg_route53())
    doc.add(pg_apigateway())
    doc.add(pg_s3())
    doc.add(pg_efs())
    doc.add(pg_dynamodb())
    doc.add(pg_rds())
    doc.add(pg_redshift())
    doc.add(pg_iam())
    doc.add(pg_kms())
    doc.add(pg_cognito())
    doc.add(pg_secrets_manager())
    doc.add(pg_cloudwatch())
    doc.add(pg_opensearch())
    doc.add(pg_sns())
    doc.add(pg_ecr())
    doc.add(pg_cloudformation())
    doc.add(pg_ssm())
    doc.add(pg_cheatsheet())
    doc.build()

if __name__ == '__main__':
    main()
