import { Routes } from '@angular/router';
import { Hub, HubComponent } from '@hrp/ui-angular';
import { PeopleComponent } from './people.component';
import { RolesComponent } from './roles.component';
import { AuditComponent } from './audit.component';
import { DataToolsComponent } from './data-tools.component';
import { ApiExplorerComponent } from './api-explorer.component';
import { DocumentsAdminComponent } from './documents-admin.component';
import { NotificationsAdminComponent } from './notifications-admin.component';

const config: Hub = {
  id: 'config',
  module: 'config',
  title: 'HR Configuration',
  subtitle: 'Policies, templates, workflows, approval hierarchies, feature toggles and system settings.',
  tabs: [
    { collection: 'policies', label: 'Company policies' },
    { collection: 'workflows', label: 'Workflows' },
    { collection: 'approval-hierarchies', label: 'Approval hierarchy' },
    { collection: 'email-templates', label: 'Email templates' },
    { collection: 'notification-templates', label: 'Notification templates' },
    { collection: 'document-templates', label: 'Document templates' },
    { collection: 'system-settings', label: 'System settings' },
    { collection: 'feature-toggles', label: 'Feature toggles' },
  ],
};

export const routes: Routes = [
  { path: 'people', component: PeopleComponent },
  { path: 'roles', component: RolesComponent },
  { path: 'config', component: HubComponent, data: { hub: config } },
  { path: 'audit', component: AuditComponent },
  { path: 'data', component: DataToolsComponent },
  { path: 'api', component: ApiExplorerComponent },
  { path: 'documents', component: DocumentsAdminComponent },
  { path: 'notifications', component: NotificationsAdminComponent },
  { path: '', pathMatch: 'full', redirectTo: 'people' },
  { path: '**', redirectTo: 'people' },
];
