import { Routes } from '@angular/router';
import {StaffDirectoryComponent} from './staff-directory/staff-directory.component';
import {StaffAttendanceComponent} from './staff-attendance/staff-attendance.component';
import {LeaveManagementComponent} from './leave-management/leave-management.component';
import {SubAllocationComponent} from './sub-allocation/sub-allocation.component';
import {StaffPayrollComponent} from './staff-payroll/staff-payroll.component';

const CHILD_ROUTES: Routes = [
    {
        path: '',
        redirectTo: 'add_class_section',
        pathMatch: 'full'
    }, {
      path: 'staff_directory',
      component: StaffDirectoryComponent,
      data: {
        authorities: [],
        pageTitle: 'staff_directory.title'
      }
    }, {
        path: 'staff_attendance',
        component: StaffAttendanceComponent,
        data: {
            authorities: [],
            pageTitle: 'staff_attendance.title'
        }
    }, {
        path: 'leave_management',
        component: LeaveManagementComponent,
        data: {
            authorities: [],
            pageTitle: 'leave_management.title'
        }
    }, {
        path: 'sub_allocation',
        component: SubAllocationComponent,
        data: {
          authorities: [],
          pageTitle: 'sub_allocation.title'
        }
    }, {
        path: 'staff_payroll',
        component: StaffPayrollComponent,
        data: {
          authorities: [],
          pageTitle: 'staff_payroll.title'
        }
      },
];

export const HR_MANAGEMENT: Routes = [
    {
        path: 'hr_management',
        data: {
            authorities: [],
            pageTitle: 'hr_management.title'
        },
        children: CHILD_ROUTES
    }
];
