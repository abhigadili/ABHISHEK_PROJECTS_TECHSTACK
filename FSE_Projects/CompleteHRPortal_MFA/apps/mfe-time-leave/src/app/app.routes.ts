import { Routes } from '@angular/router';
import { Hub, HubComponent } from '@hrp/ui-angular';
import { LeaveComponent } from './leave.component';
import { AttendanceComponent } from './attendance.component';
import { TimesheetsComponent } from './timesheets.component';
import { HolidaysComponent } from './holidays.component';

const requests: Hub = {
  id: 'timeRequests',
  module: 'time',
  title: 'Time Requests',
  subtitle: 'On-duty, overtime, compensatory-off and short-leave requests with manager approval.',
  tabs: [
    { collection: 'on-duty', label: 'On-duty' },
    { collection: 'overtime', label: 'Overtime' },
    { collection: 'comp-off', label: 'Compensatory off' },
    { collection: 'short-leave', label: 'Short leave' },
  ],
};

export const routes: Routes = [
  { path: 'leave', component: LeaveComponent },
  { path: 'attendance', component: AttendanceComponent },
  { path: 'timesheets', component: TimesheetsComponent },
  { path: 'requests', component: HubComponent, data: { hub: requests } },
  { path: 'holidays', component: HolidaysComponent },
  { path: '', pathMatch: 'full', redirectTo: 'leave' },
  { path: '**', redirectTo: 'leave' },
];
