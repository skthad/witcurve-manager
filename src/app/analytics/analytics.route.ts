import {Routes} from '@angular/router';
import {StaffAttendanceComponent} from './staff-attendance/staff-attendance.component';
import {StaffPerformanceComponent} from './staff-performance/staff-performance.component';
import {StudentAttendanceComponent} from './student-attendance/student-attendance.component';
import { AnalyticsGuard } from '../_guards/analytics.guard';
import {StudentsPerformanceDashboardComponent} from './student-performance/students-performance-dashboard/students-performance-dashboard.component';
import {ClassStudentsPerformanceComponent} from './student-performance/class-students-performance/class-students-performance.component';

const CHILD_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'student_performance',
    pathMatch: 'full'
  }, {
    path: 'staff_attendance',
    component: StaffAttendanceComponent,
    data: {
      authorities: [],
      pageTitle: 'staff_attendance.title',
      breadcrumb: 'Staff Attendance'
    }
  }, {
    path: 'student_attendance',
    component: StudentAttendanceComponent,
    data: {
      authorities: [],
      pageTitle: 'student_attendance.title',
      breadcrumb: 'Student Attendance'
    }
  }, {
    path: 'staff_performance',
    component: StaffPerformanceComponent,
    data: {
      authorities: [],
      pageTitle: 'staff_performance.title',
      breadcrumb: 'Staff Performance'
    }
  }, {
    path: 'student_performance',
    component: StudentsPerformanceDashboardComponent,
    data: {
      authorities: [],
      pageTitle: 'student_performance.title',
      breadcrumb: 'Student Performance'
    },
  }, {
    path: 'student_performance/:class',
    component: ClassStudentsPerformanceComponent,
    data: {
      authorities: [],
      pageTitle: 'student_performance.title',
      breadcrumb: 'Class Performance'
    },
  }
];

export const ANALYTICS: Routes = [
  {
    path: 'analytics',
    canActivate: [AnalyticsGuard],
    data: {
      authorities: [],
      pageTitle: 'analytics.title',
      breadcrumb: 'Analytics'
    },
    children: CHILD_ROUTES
  }
];
