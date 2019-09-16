import { NgModule } from '@angular/core';
import {WitcurveManagerSharedModule} from '../shared';
import {RouterModule} from '@angular/router';
import {MaterialModule} from '../material.module';
import {AssignStandardToStudentDialogComponent, StudentDirectoryComponent} from './student-directory/student-directory.component';
import { AddStudentComponent } from './add-student/add-student.component';
import { StudentAttendanceComponent } from './student-attendance/student-attendance.component';
import {STUDENT_INFO} from './student-info.route';
import {StudentService} from '../_service/student.service';
import { StudentProfileComponent } from './student-profile/student-profile.component';
import { LeaveManagementComponent } from './leave-management/leave-management.component';
import {
  CSVColumnDialog,
  CSVUploadMessageDialog,
  ImportStudentsComponent,
  KeysPipe,
  SafeHtml
} from './import-students/import-students.component';
import {StudentCourseComponent} from './student-course/student-course.component';

@NgModule({
  declarations: [
    StudentDirectoryComponent,
    AssignStandardToStudentDialogComponent,
    AddStudentComponent,
    StudentAttendanceComponent,
    StudentProfileComponent,
    LeaveManagementComponent,
    KeysPipe,
    SafeHtml,
    CSVColumnDialog,
    CSVUploadMessageDialog,
    ImportStudentsComponent,
    StudentCourseComponent,
  ],
  entryComponents: [AssignStandardToStudentDialogComponent, CSVColumnDialog, CSVUploadMessageDialog],
  providers: [StudentService],
  imports: [
    WitcurveManagerSharedModule,
    MaterialModule,
    RouterModule.forChild([...STUDENT_INFO])
  ]
})
export class WitcurveStudentInfoModule { }
