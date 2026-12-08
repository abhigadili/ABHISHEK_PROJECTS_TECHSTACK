/**
 * Declarative UI catalogue of the generic workflow-record collections served by the extended backend
 * (`/api/v1/{module}/{collection}`). Shared by the React and Angular micro-frontends so both render the same
 * forms/columns/filters. Access rules and status workflows live in the backend and are discovered at runtime
 * (`GET /api/v1/{module}/collections` + `nextStatuses` on every record).
 */
export type FieldType =
  | 'text'
  | 'textarea'
  | 'richtext'
  | 'number'
  | 'money'
  | 'date'
  | 'datetime'
  | 'select'
  | 'bool'
  | 'email'
  | 'tags'
  | 'multiselect'
  | 'employee'
  | 'rating';
export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  /** typed column of the record instead of the JSON `data` bag */
  core?: 'title' | 'category' | 'priority' | 'amount' | 'dueDate';
  options?: string[];
  /** value/label pairs (e.g. ids of departments) - takes precedence over `options` */
  choices?: { value: string; label: string }[];
  required?: boolean;
  full?: boolean;
  hint?: string;
}
export interface CollectionUi {
  module: string;
  name: string;
  label: string;
  singular: string;
  icon: string;
  titleLabel: string;
  fields: FieldDef[];
  /** field keys shown as table columns (title/status/owner are always shown) */
  columns: string[];
  kanban?: boolean;
  amountLabel?: string;
  /** hide the owner column / "mine" semantics */
  noOwner?: boolean;
  description?: string;
}

const t = (key: string, label: string, o: Partial<FieldDef> = {}): FieldDef => ({ key, label, type: 'text', ...o });
const ta = (key: string, label: string, o: Partial<FieldDef> = {}): FieldDef => ({
  key,
  label,
  type: 'textarea',
  full: true,
  ...o,
});
const rt = (key: string, label: string, o: Partial<FieldDef> = {}): FieldDef => ({
  key,
  label,
  type: 'richtext',
  full: true,
  ...o,
});
const n = (key: string, label: string, o: Partial<FieldDef> = {}): FieldDef => ({ key, label, type: 'number', ...o });
const d = (key: string, label: string, o: Partial<FieldDef> = {}): FieldDef => ({ key, label, type: 'date', ...o });
const s = (key: string, label: string, options: string[], o: Partial<FieldDef> = {}): FieldDef => ({
  key,
  label,
  type: 'select',
  options,
  ...o,
});
const b = (key: string, label: string): FieldDef => ({ key, label, type: 'bool' });
const tags = (key: string, label: string): FieldDef => ({ key, label, type: 'tags', full: true });
const emp = (key: string, label: string): FieldDef => ({ key, label, type: 'employee' });
const cat = (options: string[], label = 'Category', o: Partial<FieldDef> = {}): FieldDef => ({
  key: 'category',
  label,
  type: 'select',
  core: 'category',
  options,
  ...o,
});
const pri = (label = 'Priority'): FieldDef => ({
  key: 'priority',
  label,
  type: 'select',
  core: 'priority',
  options: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
});
const amt = (label = 'Amount'): FieldDef => ({ key: 'amount', label, type: 'money', core: 'amount' });
const due = (label = 'Due date', o: Partial<FieldDef> = {}): FieldDef => ({
  key: 'dueDate',
  label,
  type: 'date',
  core: 'dueDate',
  ...o,
});

const C = (
  module: string,
  name: string,
  label: string,
  singular: string,
  icon: string,
  titleLabel: string,
  fields: FieldDef[],
  columns: string[],
  o: Partial<CollectionUi> = {}
): CollectionUi => ({ module, name, label, singular, icon, titleLabel, fields, columns, ...o });

const DEPTS = [
  'Engineering',
  'Quality Assurance',
  'Human Resources',
  'Finance & Payroll',
  'IT & Infrastructure',
  'Delivery & PMO',
  'Sales & Business Development',
  'Executive Office',
];

export const CATALOG: CollectionUi[] = [
  // ---------------------------------------------------------------- recruitment (E)
  C(
    'recruitment',
    'requisitions',
    'Job requisitions',
    'Requisition',
    'assignment',
    'Position title',
    [
      cat(DEPTS, 'Department', { required: true }),
      pri('Urgency'),
      n('openings', 'Number of openings', { required: true }),
      s('employmentType', 'Employment type', ['FULL_TIME', 'CONTRACT', 'INTERN']),
      t('location', 'Location'),
      n('budgetMin', 'Budget min (INR / yr)'),
      n('budgetMax', 'Budget max (INR / yr)'),
      amt('Estimated hiring cost'),
      due('Target close date'),
      tags('skills', 'Required skills'),
      ta('justification', 'Business justification'),
    ],
    ['category', 'priority', 'openings', 'dueDate'],
    { description: 'Raise, approve and track hiring requests per department.' }
  ),
  C(
    'recruitment',
    'openings',
    'Job openings',
    'Opening',
    'work',
    'Job title',
    [
      cat(DEPTS, 'Department', { required: true }),
      t('location', 'Location'),
      s('employmentType', 'Employment type', ['FULL_TIME', 'CONTRACT', 'INTERN']),
      n('experienceMin', 'Min experience (yrs)'),
      n('experienceMax', 'Max experience (yrs)'),
      tags('skills', 'Skills'),
      t('requisitionRef', 'Requisition ref'),
      due('Apply by'),
      rt('description', 'Job description'),
    ],
    ['category', 'location', 'employmentType', 'dueDate']
  ),
  C(
    'recruitment',
    'candidates',
    'Candidates',
    'Candidate',
    'person_search',
    'Candidate name',
    [
      cat([], 'Applied for', { required: false }),
      t('email', 'Email', { required: true }),
      t('phone', 'Phone'),
      t('currentCompany', 'Current company'),
      n('experienceYears', 'Experience (yrs)'),
      n('expectedCtc', 'Expected CTC (INR / yr)'),
      n('noticeDays', 'Notice period (days)'),
      s('source', 'Source', ['LinkedIn', 'Referral', 'Job portal', 'Agency', 'Campus', 'Website']),
      tags('skills', 'Skills'),
      ta('resumeText', 'Resume text', { hint: 'Paste text — skills/email/phone can be extracted automatically.' }),
    ],
    ['category', 'email', 'experienceYears', 'expectedCtc'],
    { kanban: true }
  ),
  C(
    'recruitment',
    'interviews',
    'Interviews',
    'Interview',
    'event',
    'Interview (candidate – round)',
    [
      s('round', 'Round', ['SCREENING', 'TECHNICAL', 'TECHNICAL_ASSESSMENT', 'HR', 'MANAGERIAL']),
      { key: 'scheduledAt', label: 'Scheduled at', type: 'datetime', required: true },
      t('mode', 'Mode / link'),
      emp('panelEmployeeId', 'Panel member (assignee)'),
      t('candidateId', 'Candidate id'),
      n('score', 'Score (0-10)'),
      s('recommendation', 'Recommendation', ['STRONG_HIRE', 'HIRE', 'NO_HIRE', 'HOLD']),
      ta('feedback', 'Feedback'),
    ],
    ['round', 'scheduledAt', 'score', 'recommendation']
  ),
  C(
    'recruitment',
    'offers',
    'Offers',
    'Offer',
    'mail',
    'Offer (candidate – position)',
    [
      t('candidateId', 'Candidate id'),
      t('candidateName', 'Candidate name', { required: true }),
      t('position', 'Position', { required: true }),
      amt('Annual CTC (INR)'),
      d('joiningDate', 'Proposed joining date'),
      due('Offer valid until'),
      ta('terms', 'Terms & conditions'),
    ],
    ['candidateName', 'position', 'amount', 'dueDate']
  ),
  C(
    'recruitment',
    'communications',
    'Candidate communication',
    'Message',
    'forum',
    'Subject',
    [
      t('candidateId', 'Candidate id'),
      s('channel', 'Channel', ['EMAIL', 'PHONE', 'SMS']),
      rt('body', 'Message', { required: true }),
    ],
    ['channel']
  ),
  // ---------------------------------------------------------------- onboarding (F)
  C(
    'onboarding',
    'cases',
    'Onboarding cases',
    'Case',
    'how_to_reg',
    'New joiner',
    [
      cat(DEPTS, 'Department'),
      d('joiningDate', 'Joining date', { required: true }),
      t('designation', 'Designation'),
      emp('managerId', 'Reporting manager'),
      t('employeeCode', 'Employee ID'),
      s('identityVerification', 'Identity verification', ['PENDING', 'VERIFIED', 'FAILED']),
      s('educationVerification', 'Education verification', ['PENDING', 'VERIFIED', 'FAILED']),
      s('employmentVerification', 'Previous-employment verification', ['PENDING', 'VERIFIED', 'FAILED']),
      s('offerAcceptance', 'Offer acceptance', ['PENDING', 'ACCEPTED']),
      s('agreement', 'Employment agreement', ['PENDING', 'SIGNED']),
      d('induction', 'Induction date'),
    ],
    ['category', 'dueDate', 'identityVerification', 'educationVerification']
  ),
  C(
    'onboarding',
    'tasks',
    'Onboarding checklist',
    'Task',
    'checklist',
    'Task',
    [
      s(
        'category',
        'Type',
        ['DOCUMENT', 'VERIFICATION', 'ASSET', 'ACCESS', 'EMAIL', 'INDUCTION', 'TRAINING', 'AGREEMENT'],
        { core: 'category', required: true }
      ),
      t('caseId', 'Onboarding case id'),
      due('Due'),
      emp('assigneeEmployeeId', 'Assignee'),
      ta('notes', 'Notes'),
    ],
    ['category', 'dueDate']
  ),
  C(
    'onboarding',
    'probation',
    'Probation tracking',
    'Probation',
    'hourglass_top',
    'Employee (probation)',
    [d('startDate', 'Probation start'), due('Probation end'), n('months', 'Months'), ta('review', 'Review notes')],
    ['dueDate', 'months']
  ),
  // ---------------------------------------------------------------- expenses (L)
  C(
    'expenses',
    'claims',
    'Expense claims',
    'Claim',
    'receipt_long',
    'Claim title',
    [
      cat(
        ['TRAVEL', 'FOOD', 'ACCOMMODATION', 'TRANSPORTATION', 'INTERNET_MOBILE', 'MEDICAL', 'FUEL', 'OTHER'],
        'Expense type',
        { required: true }
      ),
      amt('Amount (INR)'),
      d('expenseDate', 'Expense date', { required: true }),
      t('project', 'Project / customer'),
      ta('notes', 'Description'),
    ],
    ['category', 'amount', 'expenseDate'],
    { amountLabel: 'Amount' }
  ),
  C(
    'expenses',
    'policies',
    'Expense policies',
    'Policy',
    'policy',
    'Policy name',
    [
      cat(
        ['TRAVEL', 'FOOD', 'ACCOMMODATION', 'TRANSPORTATION', 'INTERNET_MOBILE', 'MEDICAL', 'FUEL', 'OTHER'],
        'Applies to'
      ),
      amt('Per-claim limit (INR)'),
      n('monthlyLimit', 'Monthly limit (INR)'),
      b('receiptRequired', 'Receipt required'),
      ta('rules', 'Rules'),
    ],
    ['category', 'amount', 'receiptRequired'],
    { noOwner: true }
  ),
  // ---------------------------------------------------------------- benefits (M)
  C(
    'benefits',
    'plans',
    'Benefit plans',
    'Plan',
    'volunteer_activism',
    'Plan name',
    [
      cat(['HEALTH', 'WELLNESS', 'MEAL', 'TRANSPORT', 'FLEXIBLE'], 'Benefit type', { required: true }),
      t('provider', 'Provider'),
      amt('Monthly value (INR)'),
      s('eligibility', 'Eligibility', ['ALL', 'CONFIRMED_ONLY', 'MANAGERS_AND_ABOVE']),
      ta('coverage', 'Coverage & details'),
    ],
    ['category', 'provider', 'amount', 'eligibility'],
    { noOwner: true }
  ),
  C(
    'benefits',
    'insurance-policies',
    'Insurance policies',
    'Policy',
    'health_and_safety',
    'Policy holder / plan',
    [
      t('policyNumber', 'Policy number', { required: true }),
      t('insurer', 'Insurer'),
      amt('Sum insured (INR)'),
      d('startDate', 'Start date'),
      due('Renewal date'),
      tags('dependents', 'Covered dependents'),
      t('cardNumber', 'Insurance card no.'),
    ],
    ['policyNumber', 'insurer', 'amount', 'dueDate']
  ),
  C(
    'benefits',
    'enrollments',
    'Benefit enrolments',
    'Enrolment',
    'how_to_vote',
    'Plan (enrolment)',
    [
      t('planId', 'Plan id'),
      tags('dependents', 'Dependents covered'),
      d('effectiveFrom', 'Effective from'),
      ta('notes', 'Notes'),
    ],
    ['effectiveFrom']
  ),
  // ---------------------------------------------------------------- payroll extras (D)
  C(
    'payroll-ext',
    'advances',
    'Salary advances',
    'Advance',
    'payments',
    'Purpose',
    [
      amt('Advance amount (INR)'),
      n('repaymentMonths', 'Repay over (months)', { required: true }),
      ta('reason', 'Reason'),
    ],
    ['amount', 'repaymentMonths']
  ),
  C(
    'payroll-ext',
    'bonuses',
    'Bonus & incentives',
    'Bonus',
    'redeem',
    'Bonus / incentive name',
    [
      s('category', 'Type', ['ANNUAL_BONUS', 'PERFORMANCE_BONUS', 'JOINING_BONUS', 'INCENTIVE', 'SPOT_AWARD'], {
        core: 'category',
      }),
      amt('Amount (INR)'),
      t('period', 'Period (e.g. FY2025-26)'),
      t('employeeRef', 'Employee id'),
      ta('notes', 'Notes'),
    ],
    ['category', 'amount', 'period']
  ),
  C(
    'payroll-ext',
    'arrears',
    'Arrears',
    'Arrear',
    'history',
    'Arrear description',
    [
      amt('Amount (INR)'),
      t('employeeRef', 'Employee id'),
      t('forPeriod', 'For period', { hint: 'e.g. 2026-08 to 2026-10' }),
      ta('notes', 'Notes'),
    ],
    ['amount', 'forPeriod']
  ),
  C(
    'payroll-ext',
    'form16',
    'Form 16 records',
    'Form 16',
    'description',
    'Financial year',
    [
      t('financialYear', 'Financial year', { required: true }),
      amt('Total tax deducted (INR)'),
      t('certificateNo', 'Certificate no.'),
      t('employeeRef', 'Employee id'),
    ],
    ['financialYear', 'amount', 'certificateNo']
  ),
  C(
    'payroll-ext',
    'letters',
    'Revision & bonus letters',
    'Letter',
    'mail',
    'Letter subject',
    [
      s('category', 'Letter type', ['SALARY_REVISION', 'BONUS_STATEMENT', 'PROMOTION'], {
        core: 'category',
        required: true,
      }),
      t('employeeRef', 'Employee id'),
      amt('New annual CTC (INR)'),
      d('effectiveDate', 'Effective date'),
      rt('body', 'Letter body'),
    ],
    ['category', 'amount', 'effectiveDate']
  ),
  C(
    'payroll-ext',
    'repayment-schedules',
    'Loan repayment schedules',
    'Instalment',
    'event_repeat',
    'Loan / instalment',
    [amt('Instalment (INR)'), due('Due date'), t('loanId', 'Loan id'), t('employeeRef', 'Employee id')],
    ['amount', 'dueDate']
  ),
  // ---------------------------------------------------------------- engagement (N)
  C(
    'engagement',
    'announcements',
    'Announcements',
    'Announcement',
    'campaign',
    'Headline',
    [
      cat(['GENERAL', 'POLICY', 'EVENT', 'ACHIEVEMENT', 'URGENT'], 'Type'),
      rt('body', 'Message', { required: true }),
      d('publishOn', 'Publish on'),
    ],
    ['category'],
    { kanban: false }
  ),
  C(
    'engagement',
    'news',
    'Internal news',
    'Article',
    'newspaper',
    'Headline',
    [cat(['COMPANY', 'PRODUCT', 'PEOPLE', 'INDUSTRY']), t('summary', 'Summary', { full: true }), rt('body', 'Article')],
    ['category']
  ),
  C(
    'engagement',
    'events',
    'Company & team events',
    'Event',
    'celebration',
    'Event name',
    [
      cat(['COMPANY', 'TEAM', 'TRAINING', 'CELEBRATION', 'SPORTS'], 'Type'),
      { key: 'startsAt', label: 'Starts at', type: 'datetime', required: true },
      t('venue', 'Venue / link'),
      ta('details', 'Details'),
    ],
    ['category', 'startsAt', 'venue']
  ),
  C(
    'engagement',
    'event-rsvps',
    'Event RSVPs',
    'RSVP',
    'how_to_reg',
    'Event',
    [t('eventId', 'Event id'), n('guests', 'Guests')],
    ['guests']
  ),
  C(
    'engagement',
    'recognitions',
    'Recognition & rewards',
    'Recognition',
    'emoji_events',
    'Recognition headline',
    [
      emp('recipientId', 'Recipient'),
      t('recipientName', 'Recipient name', { required: true }),
      s('category', 'Badge', ['STAR_PERFORMER', 'TEAM_PLAYER', 'INNOVATOR', 'CUSTOMER_HERO', 'MENTOR', 'SPOT_AWARD'], {
        core: 'category',
      }),
      n('points', 'Reward points'),
      ta('message', 'Why they deserve it', { required: true }),
    ],
    ['recipientName', 'category', 'points']
  ),
  C(
    'engagement',
    'badges',
    'Badges',
    'Badge',
    'military_tech',
    'Badge name',
    [t('icon', 'Icon name'), n('points', 'Points'), ta('criteria', 'Criteria')],
    ['points'],
    { noOwner: true }
  ),
  C(
    'engagement',
    'appreciations',
    'Appreciation posts',
    'Post',
    'favorite',
    'Headline',
    [ta('message', 'Message', { required: true }), t('toName', 'To')],
    ['toName']
  ),
  C(
    'engagement',
    'surveys',
    'Surveys',
    'Survey',
    'poll',
    'Survey title',
    [
      cat(['ENGAGEMENT', 'SATISFACTION', 'PULSE', 'EXIT', 'TRAINING'], 'Type'),
      due('Closes on'),
      ta('questions', 'Questions (one per line)', { required: true }),
      b('anonymous', 'Anonymous responses'),
    ],
    ['category', 'dueDate']
  ),
  C(
    'engagement',
    'survey-responses',
    'Survey responses',
    'Response',
    'rate_review',
    'Survey',
    [t('surveyId', 'Survey id'), n('score', 'Overall score (1-5)'), ta('answers', 'Answers')],
    ['score']
  ),
  C(
    'engagement',
    'polls',
    'Polls & voting',
    'Poll',
    'ballot',
    'Question',
    [tags('options', 'Options'), due('Closes on'), b('multiple', 'Allow multiple choices')],
    ['dueDate']
  ),
  C(
    'engagement',
    'poll-votes',
    'Poll votes',
    'Vote',
    'how_to_vote',
    'Poll',
    [t('pollId', 'Poll id'), t('choice', 'Choice')],
    ['choice']
  ),
  C(
    'engagement',
    'feedback',
    'Employee feedback',
    'Feedback',
    'feedback',
    'Subject',
    [
      cat(['WORKPLACE', 'MANAGER', 'POLICY', 'BENEFITS', 'TOOLS', 'OTHER'], 'About'),
      s('sentiment', 'Sentiment', ['POSITIVE', 'NEUTRAL', 'NEGATIVE']),
      ta('message', 'Your feedback', { required: true }),
    ],
    ['category', 'sentiment']
  ),
  C(
    'engagement',
    'suggestions',
    'Suggestion box',
    'Suggestion',
    'lightbulb',
    'Suggestion',
    [
      cat(['PROCESS', 'WORKPLACE', 'CULTURE', 'TECHNOLOGY', 'BENEFITS'], 'Area'),
      ta('details', 'Details', { required: true }),
      s('impact', 'Expected impact', ['LOW', 'MEDIUM', 'HIGH']),
    ],
    ['category', 'impact']
  ),
  C(
    'engagement',
    'forum-topics',
    'Discussion forums',
    'Topic',
    'forum',
    'Topic',
    [cat(['GENERAL', 'TECH', 'CAREER', 'WELLNESS', 'SOCIAL'], 'Forum'), rt('body', 'Opening post', { required: true })],
    ['category']
  ),
  // ---------------------------------------------------------------- learning (H)
  C(
    'learning',
    'courses',
    'Training catalog',
    'Course',
    'school',
    'Course title',
    [
      s('category', 'Type', ['TECHNICAL', 'SOFT_SKILLS', 'COMPLIANCE', 'LEADERSHIP', 'DOMAIN'], {
        core: 'category',
        required: true,
      }),
      s('mode', 'Delivery', ['VIDEO', 'INTERNAL_SESSION', 'EXTERNAL_PROGRAM', 'SELF_PACED', 'WORKSHOP']),
      n('durationHours', 'Duration (hours)'),
      b('mandatory', 'Mandatory'),
      t('provider', 'Provider'),
      t('videoUrl', 'Video / material link'),
      amt('Cost (INR)'),
      tags('skills', 'Skills covered'),
      ta('description', 'Description'),
    ],
    ['category', 'mode', 'durationHours', 'mandatory'],
    { noOwner: true }
  ),
  C(
    'learning',
    'learning-paths',
    'Learning paths',
    'Path',
    'route',
    'Path name',
    [
      t('audience', 'Target role / audience'),
      tags('courseTitles', 'Courses (in order)'),
      n('durationHours', 'Total hours'),
      ta('description', 'Description'),
    ],
    ['audience', 'durationHours'],
    { noOwner: true }
  ),
  C(
    'learning',
    'sessions',
    'Training calendar',
    'Session',
    'event_available',
    'Session title',
    [
      s('category', 'Type', ['INTERNAL', 'EXTERNAL', 'WEBINAR'], { core: 'category' }),
      { key: 'startsAt', label: 'Starts at', type: 'datetime', required: true },
      n('durationHours', 'Hours'),
      t('trainer', 'Trainer'),
      t('venue', 'Venue / link'),
      n('seats', 'Seats'),
    ],
    ['category', 'startsAt', 'trainer', 'seats'],
    { noOwner: true }
  ),
  C(
    'learning',
    'enrollments',
    'Course enrolments',
    'Enrolment',
    'assignment_ind',
    'Course (enrolment)',
    [
      t('courseId', 'Course id'),
      n('progress', 'Progress %'),
      d('completedOn', 'Completed on'),
      ta('justification', 'Why do you need this?'),
    ],
    ['progress', 'completedOn']
  ),
  C(
    'learning',
    'assessments',
    'Assessments & quizzes',
    'Assessment',
    'quiz',
    'Assessment title',
    [
      t('courseId', 'Course id'),
      n('passScore', 'Pass score %'),
      n('durationMinutes', 'Duration (min)'),
      ta('questions', 'Questions (one per line; correct answer prefixed with *)'),
    ],
    ['passScore', 'durationMinutes'],
    { noOwner: true }
  ),
  C(
    'learning',
    'assessment-attempts',
    'Assessment attempts',
    'Attempt',
    'fact_check',
    'Assessment',
    [t('assessmentId', 'Assessment id'), n('score', 'Score %'), b('passed', 'Passed')],
    ['score', 'passed']
  ),
  C(
    'learning',
    'certifications',
    'Certifications',
    'Certification',
    'workspace_premium',
    'Certification name',
    [
      t('issuer', 'Issuing body', { required: true }),
      t('credentialId', 'Credential id'),
      d('issuedOn', 'Issued on'),
      due('Expires on'),
    ],
    ['issuer', 'issuedOn', 'dueDate']
  ),
  C(
    'learning',
    'skills',
    'Employee skill matrix',
    'Skill',
    'psychology',
    'Skill',
    [
      cat(['LANGUAGE', 'FRAMEWORK', 'CLOUD', 'DATABASE', 'TESTING', 'DOMAIN', 'SOFT_SKILL', 'TOOLS'], 'Skill area'),
      n('level', 'Proficiency (1-5)', { required: true }),
      n('years', 'Years of experience'),
    ],
    ['category', 'level', 'years']
  ),
  C(
    'learning',
    'skill-requirements',
    'Role skill requirements',
    'Requirement',
    'rule',
    'Role / designation',
    [tags('skills', 'Required skills (name:level)'), n('minLevel', 'Minimum level')],
    ['minLevel'],
    { noOwner: true }
  ),
  C(
    'learning',
    'training-feedback',
    'Training feedback',
    'Feedback',
    'rate_review',
    'Course',
    [t('courseId', 'Course id'), n('rating', 'Rating (1-5)'), ta('comments', 'Comments')],
    ['rating']
  ),
  // ---------------------------------------------------------------- helpdesk (O)
  C(
    'helpdesk',
    'tickets',
    'Helpdesk tickets',
    'Ticket',
    'support_agent',
    'Subject',
    [
      s(
        'category',
        'Category',
        ['HR', 'PAYROLL', 'LEAVE', 'ATTENDANCE', 'PROFILE_CORRECTION', 'IT_SUPPORT', 'ASSET', 'OTHER'],
        { core: 'category', required: true }
      ),
      pri(),
      rt('description', 'Describe the issue', { required: true }),
    ],
    ['category', 'priority', 'dueDate'],
    { kanban: true, description: 'Raise HR, payroll, IT and asset requests and follow them to resolution.' }
  ),
  C(
    'helpdesk',
    'ticket-feedback',
    'Resolution feedback',
    'Feedback',
    'thumb_up',
    'Ticket',
    [t('ticketId', 'Ticket id'), n('rating', 'Rating (1-5)'), ta('comments', 'Comments')],
    ['rating']
  ),
  C(
    'helpdesk',
    'faqs',
    'FAQ',
    'FAQ',
    'help',
    'Question',
    [
      cat(['HR', 'PAYROLL', 'LEAVE', 'ATTENDANCE', 'IT', 'BENEFITS'], 'Topic'),
      rt('answer', 'Answer', { required: true }),
    ],
    ['category'],
    { noOwner: true }
  ),
  C(
    'helpdesk',
    'kb-articles',
    'Knowledge base',
    'Article',
    'menu_book',
    'Article title',
    [
      cat(['HR', 'PAYROLL', 'LEAVE', 'ATTENDANCE', 'IT', 'BENEFITS', 'ONBOARDING'], 'Topic'),
      tags('tags', 'Tags'),
      rt('body', 'Content', { required: true }),
    ],
    ['category'],
    { noOwner: true }
  ),
  // ---------------------------------------------------------------- assets
  C(
    'assets',
    'inventory',
    'Asset inventory',
    'Asset',
    'devices',
    'Asset name',
    [
      s(
        'category',
        'Type',
        ['LAPTOP', 'MONITOR', 'MOBILE', 'ACCESSORY', 'ACCESS_CARD', 'SOFTWARE_LICENSE', 'FURNITURE'],
        { core: 'category', required: true }
      ),
      t('serialNumber', 'Serial / tag no.'),
      t('make', 'Make & model'),
      d('purchaseDate', 'Purchase date'),
      amt('Cost (INR)'),
      due('Warranty until'),
    ],
    ['category', 'serialNumber', 'make', 'amount'],
    { noOwner: true }
  ),
  C(
    'assets',
    'requests',
    'Asset requests',
    'Request',
    'add_shopping_cart',
    'What do you need?',
    [
      s('category', 'Type', ['LAPTOP', 'MONITOR', 'MOBILE', 'ACCESSORY', 'ACCESS_CARD', 'SOFTWARE_LICENSE'], {
        core: 'category',
        required: true,
      }),
      ta('justification', 'Justification'),
      due('Needed by'),
    ],
    ['category', 'dueDate']
  ),
  C(
    'assets',
    'allocations',
    'Asset allocations',
    'Allocation',
    'inventory_2',
    'Asset (allocation)',
    [
      t('assetId', 'Asset id'),
      d('allocatedOn', 'Allocated on'),
      due('Expected return'),
      ta('notes', 'Condition notes'),
    ],
    ['allocatedOn', 'dueDate']
  ),
  // ---------------------------------------------------------------- config (Q)
  C(
    'config',
    'workflows',
    'Workflow configuration',
    'Workflow',
    'account_tree',
    'Workflow name',
    [
      cat(['LEAVE', 'EXPENSE', 'TIMESHEET', 'RECRUITMENT', 'EXIT', 'ASSET', 'GENERAL'], 'Applies to'),
      tags('steps', 'Steps (in order)'),
      ta('rules', 'Rules'),
    ],
    ['category'],
    { noOwner: true }
  ),
  C(
    'config',
    'approval-hierarchies',
    'Approval hierarchies',
    'Hierarchy',
    'device_hub',
    'Hierarchy name',
    [
      cat(['LEAVE', 'EXPENSE', 'TIMESHEET', 'PAYROLL', 'RECRUITMENT'], 'Applies to'),
      tags('levels', 'Approver levels (role or manager level)'),
      n('escalationHours', 'Escalate after (hours)'),
    ],
    ['category', 'escalationHours'],
    { noOwner: true }
  ),
  C(
    'config',
    'email-templates',
    'Email templates',
    'Template',
    'email',
    'Template name',
    [
      t('code', 'Code', { required: true }),
      t('subject', 'Subject', { required: true, full: true }),
      rt('body', 'Body', { hint: 'Use {{name}}, {{date}} placeholders.' }),
    ],
    ['code', 'subject'],
    { noOwner: true }
  ),
  C(
    'config',
    'notification-templates',
    'Notification templates',
    'Template',
    'notifications',
    'Template name',
    [
      t('code', 'Code', { required: true }),
      s('channel', 'Channel', ['IN_APP', 'EMAIL', 'BOTH']),
      ta('message', 'Message'),
    ],
    ['code', 'channel'],
    { noOwner: true }
  ),
  C(
    'config',
    'document-templates',
    'Document templates',
    'Template',
    'article',
    'Template name',
    [
      s(
        'category',
        'Document',
        ['OFFER_LETTER', 'APPOINTMENT_LETTER', 'EXPERIENCE_LETTER', 'RELIEVING_LETTER', 'SALARY_REVISION', 'OTHER'],
        { core: 'category' }
      ),
      rt('body', 'Template body', { hint: 'Use {{employeeName}}, {{designation}}, {{date}} placeholders.' }),
    ],
    ['category'],
    { noOwner: true }
  ),
  C(
    'config',
    'policies',
    'Company policies',
    'Policy',
    'gavel',
    'Policy title',
    [
      cat(['HR', 'IT', 'SECURITY', 'TRAVEL', 'CODE_OF_CONDUCT', 'LEAVE', 'REMOTE_WORK'], 'Area'),
      t('version', 'Version'),
      d('effectiveFrom', 'Effective from'),
      rt('body', 'Policy text', { required: true }),
    ],
    ['category', 'version', 'effectiveFrom'],
    { noOwner: true }
  ),
  C(
    'config',
    'system-settings',
    'System settings',
    'Setting',
    'settings',
    'Setting key',
    [t('value', 'Value', { required: true }), t('description', 'Description', { full: true })],
    ['value'],
    { noOwner: true }
  ),
  C(
    'config',
    'feature-toggles',
    'Feature toggles',
    'Toggle',
    'toggle_on',
    'Feature key',
    [t('description', 'Description', { full: true }), n('rolloutPercent', 'Rollout %')],
    ['rolloutPercent'],
    { noOwner: true }
  ),
  C(
    'config',
    'data-jobs',
    'Data import / export',
    'Job',
    'import_export',
    'Job name',
    [
      s('category', 'Direction', ['IMPORT', 'EXPORT'], { core: 'category' }),
      t('entity', 'Entity'),
      n('rows', 'Rows'),
      ta('notes', 'Notes'),
    ],
    ['category', 'entity', 'rows']
  ),
  C(
    'config',
    'report-definitions',
    'Saved reports',
    'Report',
    'analytics',
    'Report name',
    [
      s(
        'category',
        'Dataset',
        [
          'EMPLOYEES',
          'LEAVE',
          'ATTENDANCE',
          'PAYROLL',
          'TIMESHEETS',
          'PROJECTS',
          'RECRUITMENT',
          'EXPENSES',
          'HELPDESK',
          'LEARNING',
        ],
        { core: 'category' }
      ),
      tags('columns', 'Columns'),
      t('filters', 'Filters (JSON)', { full: true }),
    ],
    ['category']
  ),
  C(
    'config',
    'scheduled-reports',
    'Scheduled reports',
    'Schedule',
    'schedule_send',
    'Schedule name',
    [
      t('reportId', 'Report id'),
      s('frequency', 'Frequency', ['DAILY', 'WEEKLY', 'MONTHLY']),
      tags('recipients', 'Recipients (emails)'),
      s('format', 'Format', ['XLSX', 'PDF', 'CSV']),
    ],
    ['frequency', 'format']
  ),
  // ---------------------------------------------------------------- workforce (I)
  C(
    'workforce',
    'transfers',
    'Employee transfers',
    'Transfer',
    'swap_horiz',
    'Employee (transfer)',
    [
      t('employeeRef', 'Employee id'),
      t('fromDepartment', 'From department'),
      t('toDepartment', 'To department', { required: true }),
      t('toLocation', 'To location'),
      d('effectiveDate', 'Effective date'),
      ta('reason', 'Reason'),
    ],
    ['toDepartment', 'effectiveDate']
  ),
  C(
    'workforce',
    'movements',
    'Internal movements',
    'Movement',
    'moving',
    'Employee (movement)',
    [
      t('employeeRef', 'Employee id'),
      t('fromTeam', 'From team'),
      t('toTeam', 'To team', { required: true }),
      d('effectiveDate', 'Effective date'),
      ta('reason', 'Reason'),
    ],
    ['toTeam', 'effectiveDate']
  ),
  C(
    'workforce',
    'promotions',
    'Promotions',
    'Promotion',
    'trending_up',
    'Employee (promotion)',
    [
      t('employeeRef', 'Employee id'),
      t('fromDesignation', 'From designation'),
      t('toDesignation', 'To designation', { required: true }),
      amt('New annual CTC (INR)'),
      d('effectiveDate', 'Effective date'),
      ta('justification', 'Justification'),
    ],
    ['toDesignation', 'amount', 'effectiveDate']
  ),
  C(
    'workforce',
    'role-changes',
    'Role changes',
    'Role change',
    'manage_accounts',
    'Employee (role change)',
    [
      t('employeeRef', 'Employee id'),
      t('fromRole', 'Current role'),
      t('toRole', 'New role', { required: true }),
      d('effectiveDate', 'Effective date'),
      ta('reason', 'Reason'),
    ],
    ['toRole', 'effectiveDate']
  ),
  C(
    'workforce',
    'headcount-plans',
    'Headcount plans',
    'Plan',
    'groups',
    'Plan name',
    [
      cat(DEPTS, 'Department', { required: true }),
      n('currentHeadcount', 'Current headcount'),
      n('plannedHeadcount', 'Planned headcount', { required: true }),
      t('fiscalYear', 'Fiscal year'),
      amt('Budget (INR)'),
      ta('assumptions', 'Assumptions'),
    ],
    ['category', 'currentHeadcount', 'plannedHeadcount', 'fiscalYear']
  ),
  C(
    'workforce',
    'workforce-plans',
    'Workforce plans',
    'Plan',
    'insights',
    'Plan name',
    [t('horizon', 'Horizon (e.g. FY26-27)'), tags('initiatives', 'Initiatives'), ta('summary', 'Summary')],
    ['horizon']
  ),
  // ---------------------------------------------------------------- profile (A)
  C(
    'profile',
    'dependents',
    'Family & dependents',
    'Dependent',
    'family_restroom',
    'Name',
    [
      s('category', 'Relationship', ['SPOUSE', 'CHILD', 'FATHER', 'MOTHER', 'SIBLING', 'OTHER'], {
        core: 'category',
        required: true,
      }),
      d('dateOfBirth', 'Date of birth'),
      s('gender', 'Gender', ['MALE', 'FEMALE', 'OTHER']),
      b('covered', 'Covered under insurance'),
    ],
    ['category', 'dateOfBirth', 'covered']
  ),
  C(
    'profile',
    'tax-info',
    'Tax information',
    'Tax info',
    'receipt',
    'Financial year',
    [
      t('panNumber', 'PAN', { required: true }),
      s('regime', 'Tax regime', ['OLD', 'NEW']),
      t('uan', 'UAN (PF)'),
      t('esiNumber', 'ESI number'),
    ],
    ['regime']
  ),
  C(
    'profile',
    'change-requests',
    'Profile change requests',
    'Request',
    'edit_note',
    'What do you want to change?',
    [
      s('category', 'Section', ['PERSONAL', 'CONTACT', 'EMERGENCY_CONTACT', 'EDUCATION', 'BANK', 'ADDRESS', 'OTHER'], {
        core: 'category',
        required: true,
      }),
      t('field', 'Field'),
      t('oldValue', 'Current value'),
      t('newValue', 'New value', { required: true }),
      ta('reason', 'Reason'),
    ],
    ['category', 'field', 'newValue']
  ),
  // ---------------------------------------------------------------- talent (G)
  C(
    'talent',
    'peer-reviews',
    'Peer reviews',
    'Review',
    'groups_2',
    'Peer (review of)',
    [
      emp('assigneeEmployeeId', 'Reviewer'),
      t('reviewCycle', 'Review cycle'),
      n('rating', 'Rating (1-5)'),
      ta('strengths', 'Strengths'),
      ta('improvements', 'Areas of improvement'),
    ],
    ['reviewCycle', 'rating']
  ),
  C(
    'talent',
    'feedback-360',
    '360° feedback',
    'Feedback',
    'hub',
    'Employee (360° feedback)',
    [
      s('category', 'Rater type', ['MANAGER', 'PEER', 'DIRECT_REPORT', 'SELF', 'CUSTOMER'], { core: 'category' }),
      t('reviewCycle', 'Review cycle'),
      n('rating', 'Overall rating (1-5)'),
      ta('comments', 'Comments'),
    ],
    ['category', 'reviewCycle', 'rating']
  ),
  C(
    'talent',
    'kpis',
    'KPI tracking',
    'KPI',
    'speed',
    'KPI',
    [
      t('metric', 'Metric'),
      n('target', 'Target', { required: true }),
      n('actual', 'Actual'),
      t('unit', 'Unit'),
      t('period', 'Period'),
    ],
    ['target', 'actual', 'period']
  ),
  C(
    'talent',
    'kras',
    'Key Result Areas',
    'KRA',
    'flag',
    'Key result area',
    [
      n('weightage', 'Weightage %', { required: true }),
      ta('description', 'Description'),
      ta('measures', 'Success measures'),
    ],
    ['weightage']
  ),
  C(
    'talent',
    'career-plans',
    'Career development plans',
    'Plan',
    'alt_route',
    'Plan title',
    [
      t('targetRole', 'Target role'),
      t('timeline', 'Timeline'),
      tags('skillsToBuild', 'Skills to build'),
      ta('actions', 'Action plan'),
    ],
    ['targetRole', 'timeline']
  ),
  C(
    'talent',
    'promotion-recommendations',
    'Promotion recommendations',
    'Recommendation',
    'military_tech',
    'Employee (recommended for)',
    [
      t('toDesignation', 'Proposed designation', { required: true }),
      n('rating', 'Latest rating'),
      ta('justification', 'Justification', { required: true }),
    ],
    ['toDesignation', 'rating']
  ),
  C(
    'talent',
    'salary-recommendations',
    'Salary revision recommendations',
    'Recommendation',
    'currency_rupee',
    'Employee (revision for)',
    [
      n('percent', 'Increase %', { required: true }),
      amt('Proposed annual CTC (INR)'),
      ta('justification', 'Justification'),
    ],
    ['percent', 'amount']
  ),
  C(
    'talent',
    'calibration',
    'Calibration sessions',
    'Session',
    'balance',
    'Session name',
    [
      t('reviewCycle', 'Review cycle'),
      d('scheduledOn', 'Scheduled on'),
      tags('participants', 'Participants'),
      ta('outcome', 'Outcome / rating distribution'),
    ],
    ['reviewCycle', 'scheduledOn']
  ),
  // ---------------------------------------------------------------- time
  C(
    'time',
    'on-duty',
    'On-duty requests',
    'Request',
    'badge',
    'Purpose',
    [
      d('fromDate', 'From', { required: true }),
      d('toDate', 'To', { required: true }),
      t('location', 'Location / client'),
      ta('reason', 'Details'),
    ],
    ['fromDate', 'toDate', 'location']
  ),
  C(
    'time',
    'overtime',
    'Overtime requests',
    'Request',
    'more_time',
    'Reason',
    [d('workDate', 'Work date', { required: true }), n('hours', 'Hours', { required: true }), t('project', 'Project')],
    ['workDate', 'hours', 'project']
  ),
  C(
    'time',
    'comp-off',
    'Compensatory off',
    'Claim',
    'event_repeat',
    'Worked on (weekend / holiday)',
    [d('workedOn', 'Worked on', { required: true }), n('days', 'Days earned'), ta('reason', 'Reason')],
    ['workedOn', 'days']
  ),
  C(
    'time',
    'short-leave',
    'Short leave',
    'Request',
    'timer',
    'Reason',
    [d('onDate', 'Date', { required: true }), t('fromTime', 'From time'), t('toTime', 'To time'), n('hours', 'Hours')],
    ['onDate', 'fromTime', 'toTime']
  ),
  // ---------------------------------------------------------------- projects-ext
  C(
    'projects-ext',
    'milestones',
    'Project milestones',
    'Milestone',
    'flag_circle',
    'Milestone',
    [
      t('projectId', 'Project id'),
      t('projectName', 'Project'),
      due('Due date', { required: true }),
      n('progress', 'Progress %'),
      amt('Billing value (INR)'),
    ],
    ['projectName', 'dueDate', 'progress'],
    { noOwner: true }
  ),
  C(
    'projects-ext',
    'billing',
    'Project billing',
    'Billing record',
    'request_quote',
    'Invoice / description',
    [t('projectName', 'Project'), t('invoiceNo', 'Invoice no.'), amt('Amount (INR)'), due('Due date')],
    ['projectName', 'invoiceNo', 'amount', 'dueDate'],
    { noOwner: true }
  ),
];

/** Typed columns of a record that are not declared as form fields (e.g. SLA-derived due date) still render in tables. */
export const CORE_FIELDS: Record<string, FieldDef> = {
  dueDate: { key: 'dueDate', label: 'Due', type: 'date', core: 'dueDate' },
  priority: {
    key: 'priority',
    label: 'Priority',
    type: 'select',
    core: 'priority',
    options: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
  },
  category: { key: 'category', label: 'Category', type: 'select', core: 'category' },
  amount: { key: 'amount', label: 'Amount', type: 'money', core: 'amount' },
};
export const columnField = (ui: CollectionUi, key: string): FieldDef =>
  ui.fields.find((x) => x.key === key) ?? CORE_FIELDS[key] ?? { key, label: key, type: 'text' };

export const catalogOf = (module: string, name: string): CollectionUi | undefined =>
  CATALOG.find((c) => c.module === module && c.name === name);
export const catalogByModule = (module: string): CollectionUi[] => CATALOG.filter((c) => c.module === module);

export const STATUS_TONE: Record<string, 'neutral' | 'info' | 'success' | 'warning' | 'danger'> = {
  DRAFT: 'neutral',
  OPEN: 'info',
  NEW: 'info',
  REQUESTED: 'info',
  SUBMITTED: 'info',
  PENDING: 'warning',
  PENDING_APPROVAL: 'warning',
  INITIATED: 'info',
  RECOMMENDED: 'info',
  PLANNED: 'neutral',
  SCHEDULED: 'info',
  QUEUED: 'neutral',
  IN_PROGRESS: 'info',
  ASSIGNED: 'info',
  SCREENING: 'info',
  TECHNICAL: 'info',
  HR_ROUND: 'info',
  ACTIVE: 'success',
  ENABLED: 'success',
  PUBLISHED: 'success',
  AVAILABLE: 'success',
  ISSUED: 'info',
  INVOICED: 'info',
  APPROVED: 'success',
  MANAGER_APPROVED: 'info',
  FINANCE_APPROVED: 'success',
  SELECTED: 'success',
  OFFERED: 'info',
  OFFER_ACCEPTED: 'success',
  HIRED: 'success',
  ENROLLED: 'success',
  COMPLETED: 'success',
  DONE: 'success',
  RESOLVED: 'success',
  CLOSED: 'neutral',
  REIMBURSED: 'success',
  PAID: 'success',
  PROCESSED: 'success',
  DISBURSED: 'success',
  RECOVERED: 'success',
  ACCEPTED: 'success',
  IMPLEMENTED: 'success',
  CONFIRMED: 'success',
  GOING: 'success',
  ACHIEVED: 'success',
  EFFECTIVE: 'success',
  CAST: 'success',
  REVIEWED: 'success',
  ALLOCATED: 'info',
  RETURNED: 'neutral',
  COMPLETED_: 'success',
  ON_HOLD: 'warning',
  ESCALATED: 'danger',
  REOPENED: 'warning',
  DELAYED: 'danger',
  BLOCKED: 'danger',
  UNDER_REVIEW: 'warning',
  RENEWAL_DUE: 'warning',
  EXPIRED: 'danger',
  MAYBE: 'warning',
  EXTENDED: 'warning',
  UNDER_REPAIR: 'warning',
  DUE: 'warning',
  PAUSED: 'warning',
  REJECTED: 'danger',
  CANCELLED: 'neutral',
  WITHDRAWN: 'neutral',
  OFFER_REJECTED: 'danger',
  FAILED: 'danger',
  NO_SHOW: 'danger',
  MISSED: 'danger',
  DECLINED: 'danger',
  REVOKED: 'danger',
  TERMINATED: 'danger',
  RETIRED: 'neutral',
  INACTIVE: 'neutral',
  DISABLED: 'neutral',
  ARCHIVED: 'neutral',
  HIDDEN: 'neutral',
  WAIVED: 'neutral',
  RUNNING: 'info',
  SENT: 'success',
  APPLIED: 'info',
};
