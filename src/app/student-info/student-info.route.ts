import { Routes } from '@angular/router';
import {StudentDirectoryComponent} from './student-directory/student-directory.component';
import {StudentAttendanceComponent} from './student-attendance/student-attendance.component';
import {AddStudentComponent} from './add-student/add-student.component';
import {StudentProfileComponent} from './student-profile/student-profile.component';
import {LeaveManagementComponent} from './leave-management/leave-management.component';
import {StudentAddEditGuard, StudentInfoGuard} from '../_guards/student-info.guard';
import {ImportStudentsComponent} from './import-students/import-students.component';
import {StudentCourseComponent} from './student-course/student-course.component';

const CHILD_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'student_directory',
    pathMatch: 'full'
  }, {
    path: 'student_directory',
    component: StudentDirectoryComponent,
    data: {
      authorities: [],
      pageTitle: 'student_directory.title',
      breadcrumb: 'Student Directory'
    }
  }, {
    path: 'student_course',
    component: StudentCourseComponent,
    data: {
      authorities: [],
      pageTitle: 'student_course.title',
      breadcrumb: 'Student Course'
    }
  }, {
    path: 'student_directory/:id',
    component: StudentProfileComponent,
    data: {
      authorities: [],
      pageTitle: 'student_profile.title',
      breadcrumb: 'Student Profile'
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
    path: 'add_student',
    component: AddStudentComponent,
    canActivate: [StudentAddEditGuard],
    data: {
      autorities: [],
      pageTitle: 'Add Student',
      breadcrumb: 'Add Student'
    }
  }, {
    path: 'edit_student/:id',
    component: AddStudentComponent,
    canActivate: [StudentAddEditGuard],
    data: {
      autorities: [],
      pageTitle: 'Edit Student',
      breadcrumb: 'Edit Student'
    }
  }, {
    path: 'import',
    component: ImportStudentsComponent,
    canActivate: [StudentAddEditGuard],
    data: {
      autorities: [],
      pageTitle: 'Import',
      breadcrumb: 'Import'
    }
  }, {
    path: 'leave_management',
    component: LeaveManagementComponent,
    canActivate: [StudentInfoGuard],
    data: {
      autorities: [],
      pageTitle: 'Leave Management',
      breadcrumb: 'Leave Management'
    }
  }
];

export const STUDENT_INFO: Routes = [
  {
    path: 'student_info',
    canActivate: [StudentInfoGuard],
    data: {
      authorities: [],
      pageTitle: 'student_info.title',
      breadcrumb: 'Student Information'
    },
    children: CHILD_ROUTES
  }
];
