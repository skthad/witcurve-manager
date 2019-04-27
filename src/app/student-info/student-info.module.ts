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
import {ImportStudentsComponent, KeysPipe} from './import-students/import-students.component';

@NgModule({
  declarations: [
    StudentDirectoryComponent,
    AssignStandardToStudentDialogComponent,
    AddStudentComponent,
    StudentAttendanceComponent,
    StudentProfileComponent,
    LeaveManagementComponent,
    KeysPipe,
    ImportStudentsComponent,
  ],
  entryComponents: [AssignStandardToStudentDialogComponent],
  providers: [StudentService],
  imports: [
    WitcurveManagerSharedModule,
    MaterialModule,
    RouterModule.forChild([...STUDENT_INFO])
  ]
})
export class WitcurveStudentInfoModule { }
