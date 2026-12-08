import { Routes } from '@angular/router';
import { Hub, HubComponent } from '@hrp/ui-angular';
import { LearningInsightsComponent } from './learning-insights.component';

const R = (path: string, hub: Hub) => ({
  path,
  component: HubComponent,
  data: { hub: { ...hub, custom: { insights: LearningInsightsComponent } } },
});
const hubs: Hub[] = [
  {
    id: 'expenses',
    module: 'expenses',
    title: 'Expenses & Reimbursements',
    subtitle: 'Submit claims, follow manager and finance approval, track reimbursement.',
    tabs: [
      { collection: 'claims', label: 'Expense claims' },
      { collection: 'policies', label: 'Expense policies' },
    ],
  },
  {
    id: 'benefits',
    module: 'benefits',
    title: 'Benefits & Insurance',
    subtitle: 'Health insurance, wellness, meal and transport benefits, enrolment and eligibility.',
    tabs: [
      { collection: 'plans', label: 'Benefit plans' },
      { collection: 'enrollments', label: 'My enrolments' },
      { collection: 'insurance-policies', label: 'Insurance policies' },
    ],
  },
  {
    id: 'learning',
    module: 'learning',
    title: 'Learning & Development',
    subtitle: 'Training catalog, learning paths, assessments, certifications and skill matrix.',
    tabs: [
      { collection: 'courses', label: 'Training catalog' },
      { collection: 'enrollments', label: 'My learning' },
      { collection: 'learning-paths', label: 'Learning paths' },
      { collection: 'sessions', label: 'Training calendar' },
      { collection: 'assessments', label: 'Assessments' },
      { collection: 'assessment-attempts', label: 'Attempts' },
      { collection: 'certifications', label: 'Certifications' },
      { collection: 'skills', label: 'Skill matrix' },
      { collection: 'skill-requirements', label: 'Role requirements' },
      { collection: 'training-feedback', label: 'Feedback' },
      { collection: 'insights', label: 'Learning analytics', custom: 'insights' },
    ],
  },
  {
    id: 'engagement',
    module: 'engagement',
    title: 'Engagement & Communication',
    subtitle: 'Announcements, recognition, surveys, polls, events and discussion forums.',
    tabs: [
      { collection: 'announcements', label: 'Announcements' },
      { collection: 'news', label: 'Internal news' },
      { collection: 'recognitions', label: 'Recognition & rewards' },
      { collection: 'appreciations', label: 'Appreciation wall' },
      { collection: 'events', label: 'Events' },
      { collection: 'event-rsvps', label: 'RSVPs' },
      { collection: 'surveys', label: 'Surveys' },
      { collection: 'survey-responses', label: 'Survey responses' },
      { collection: 'polls', label: 'Polls' },
      { collection: 'poll-votes', label: 'Votes' },
      { collection: 'feedback', label: 'Feedback' },
      { collection: 'suggestions', label: 'Suggestion box' },
      { collection: 'forum-topics', label: 'Forums' },
      { collection: 'badges', label: 'Badges' },
    ],
  },
  {
    id: 'helpdesk',
    module: 'helpdesk',
    title: 'Helpdesk & HR Support',
    subtitle: 'Raise tickets for HR, payroll, leave, attendance, IT and assets; browse FAQ and knowledge base.',
    tabs: [
      { collection: 'tickets', label: 'Tickets' },
      { collection: 'faqs', label: 'FAQ' },
      { collection: 'kb-articles', label: 'Knowledge base' },
      { collection: 'ticket-feedback', label: 'Resolution feedback' },
    ],
  },
  {
    id: 'assets',
    module: 'assets',
    title: 'Assets',
    subtitle: 'Request laptops and access, track allocations and inventory.',
    tabs: [
      { collection: 'requests', label: 'Asset requests' },
      { collection: 'allocations', label: 'Allocations' },
      { collection: 'inventory', label: 'Inventory' },
    ],
  },
];
export const routes: Routes = [
  ...hubs.map((h) => R(h.id, h)),
  { path: '', pathMatch: 'full', redirectTo: 'expenses' },
  { path: '**', redirectTo: 'expenses' },
];
