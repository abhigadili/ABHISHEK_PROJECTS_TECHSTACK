import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import type { CrudConfig } from '@hrp/api-contract';
import { Api, CrudPageComponent, Host, IconComponent, PageHeaderComponent, openForm } from '@hrp/ui-angular';

@Component({
  selector: 'adm-notifications',
  standalone: true,
  imports: [MatTabsModule, MatButtonModule, PageHeaderComponent, CrudPageComponent, IconComponent],
  templateUrl: './notifications-admin.component.html',
})
export class NotificationsAdminComponent {
  private api = inject(Api);
  private host = inject(Host);
  private dialog = inject(MatDialog);
  tab = signal(0);
  mail = signal<any>(null);
  constructor() {
    this.loadMail();
  }
  async loadMail() {
    this.mail.set(await this.api.safe('/api/v1/notifications/settings/email'));
  }
  templates: CrudConfig = {
    title: 'Templates',
    singular: 'Template',
    hideHeader: true,
    list: { path: '/api/v1/notifications/templates' },
    columns: [
      { key: 'code', header: 'Code' },
      { key: 'subjectTemplate', header: 'Subject' },
      { key: 'description', header: 'Description' },
      { key: 'active', header: 'Active', type: 'bool' },
    ],
    fields: [
      { key: 'code', label: 'Code (UPPER_SNAKE)', type: 'text', required: true },
      { key: 'subjectTemplate', label: 'Subject', type: 'text', required: true, full: true },
      { key: 'bodyTemplate', label: 'Body (use {{placeholders}})', type: 'textarea', required: true },
      { key: 'description', label: 'Description', type: 'text', full: true },
      { key: 'active', label: 'Active', type: 'bool' },
    ],
    toPayload: (v) => ({ ...v, active: v['active'] !== false }),
    create: { path: '/api/v1/notifications/templates' },
    update: { path: (r) => `/api/v1/notifications/templates/${r['id']}` },
  };
  events: CrudConfig = {
    title: 'Events',
    singular: 'Event',
    hideHeader: true,
    canWrite: false,
    list: { path: '/api/v1/notifications/events/history', paged: true },
    columns: [
      { key: 'occurredAt', header: 'When', type: 'date' },
      { key: 'topic', header: 'Topic' },
      { key: 'eventType', header: 'Type' },
      { key: 'sourceService', header: 'Source' },
      { key: 'employeeId', header: 'Employee', value: (r) => String(r['employeeId'] ?? '').slice(0, 8) },
    ],
    fields: [],
  };
  topics: CrudConfig = {
    title: 'Topics',
    singular: 'Topic',
    hideHeader: true,
    canWrite: false,
    list: { path: '/api/v1/notifications/kafka/topics' },
    columns: [
      { key: 'topic', header: 'Topic' },
      { key: 'partitions', header: 'Partitions' },
      { key: 'messages', header: 'Messages' },
      { key: 'deadLetter', header: 'Dead-letter', type: 'bool' },
    ],
    fields: [],
    idKey: 'topic',
  };
  async editMail() {
    const m = this.mail() ?? {};
    await openForm(this.dialog, {
      title: 'E-mail settings',
      fields: [
        { key: 'mode', label: 'Mode', type: 'select', options: ['LOG', 'SMTP'], required: true },
        { key: 'enabled', label: 'Enabled', type: 'bool' },
        { key: 'host', label: 'SMTP host', type: 'text' },
        { key: 'port', label: 'Port', type: 'number' },
        { key: 'username', label: 'Username', type: 'text' },
        { key: 'fromAddress', label: 'From address', type: 'email' },
        { key: 'startTls', label: 'STARTTLS', type: 'bool' },
      ],
      defaults: m,
      onSubmit: async (v) => {
        await this.api.put('/api/v1/notifications/settings/email', {
          mode: v['mode'],
          enabled: !!v['enabled'],
          host: v['host'] || null,
          port: v['port'] === '' ? null : Number(v['port']),
          username: v['username'] || null,
          fromAddress: v['fromAddress'] || null,
          startTls: !!v['startTls'],
        });
        this.host.toast('success', this.host.t('toast.saved'));
        await this.loadMail();
      },
    });
  }
  async send() {
    await openForm(this.dialog, {
      title: 'Send notification',
      fields: [
        { key: 'employeeId', label: 'Employee', type: 'employee', required: true, full: true },
        { key: 'subject', label: 'Subject', type: 'text', required: true, full: true },
        { key: 'message', label: 'Message', type: 'textarea', required: true },
        { key: 'channels', label: 'Channels', type: 'tags', hint: 'IN_APP, EMAIL' },
      ],
      defaults: { channels: ['IN_APP'] },
      onSubmit: async (v) => {
        await this.api.post('/api/v1/notifications/send', {
          employeeId: v['employeeId'],
          subject: v['subject'],
          message: v['message'],
          channels: v['channels']?.length ? v['channels'] : ['IN_APP'],
        });
        this.host.toast('success', 'Notification sent');
      },
    });
  }
}
