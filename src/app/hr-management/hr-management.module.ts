import {NgModule} from '@angular/core';
import {StaffDirectoryComponent} from './staff-directory/staff-directory.component';
import {StaffAttendanceComponent} from './staff-attendance/staff-attendance.component';
import {LeaveManagementComponent} from './leave-management/leave-management.component';
import {SubAllocationComponent} from './sub-allocation/sub-allocation.component';
import {StaffPayrollComponent, StaffPayrollDialogComponent, StaffPayslipDialogComponent} from './staff-payroll/staff-payroll.component';
import {WitcurveManagerSharedModule} from '../shared';
import {RouterModule} from '@angular/router';
import {HR_MANAGEMENT} from './hr-management.route';
import {MaterialModule} from '../material.module';
import {StaffService} from '../_service/staff.service';
import {ProfileComponent} from './profile/profile.component';
import {AddStaffComponent} from './add-staff/add-staff.component';
import {CSVColumnDialog, CSVUploadMessageDialog, ImportStaffComponent, KeysPipe, SafeHtml} from './import-staff/import-staff.component';

@NgModule({
  declarations: [
    StaffDirectoryComponent,
    StaffAttendanceComponent,
    LeaveManagementComponent,
    SubAllocationComponent,
    StaffPayrollComponent,
    ProfileComponent,
    KeysPipe,
    SafeHtml,
    CSVColumnDialog,
    CSVUploadMessageDialog,
    StaffPayrollDialogComponent,
    StaffPayslipDialogComponent,
    AddStaffComponent,
    ImportStaffComponent,
  ],
  entryComponents: [CSVColumnDialog, CSVUploadMessageDialog, StaffPayrollDialogComponent, StaffPayslipDialogComponent],
  providers: [StaffService],
  imports: [
    WitcurveManagerSharedModule,
    MaterialModule,
    RouterModule.forChild([...HR_MANAGEMENT]),
  ]
})
export class WitcurveHrManagementModule {
}
