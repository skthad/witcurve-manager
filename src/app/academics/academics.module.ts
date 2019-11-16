import {CUSTOM_ELEMENTS_SCHEMA, NgModule} from '@angular/core';
import {RouterModule} from '@angular/router';
import {WitcurveManagerSharedModule} from '../shared';
import {ACADEMICS_ROUTE} from './academics.route';
import {AcademicsComponent} from './academics.component';
import {MatStepperModule} from '@angular/material/stepper';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {MatInputModule} from '@angular/material/input';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {MatListModule} from '@angular/material/list';
import {MatDividerModule} from '@angular/material/divider';
import {MatSlideToggleModule} from '@angular/material/slide-toggle';
import {MatButtonModule} from '@angular/material/button';
import {MatTableModule} from '@angular/material/table';
import {MatSelectModule} from '@angular/material/select';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatButtonToggleModule} from '@angular/material/button-toggle';
import {MatCardModule} from '@angular/material/card';
import {ExamComponent} from './exam/exam.component';
import {SyllabusComponent} from './syllabus/syllabus.component';
import {SyllabusService} from '../_service/syllabus.service';
import {MAT_DIALOG_DATA, MatDialogModule, MatDialogRef} from '@angular/material';
import {MatExpansionModule} from '@angular/material/expansion';
import {CourseAllocationDialogComponent, CreateExamsComponent} from './exam/create-exam/create-exams.component';
import {ListExamComponent} from './exam/list-exam/list-exam.component';
import {ExamSlotAdjustmentComponent} from './exam/exam-slot-adjustment/exam-slot-adjustment.component';
import {CourseSlotAllocationComponent} from './exam/course-slot-allocation/course-slot-allocation.component';
import {TimeTableComponent} from './time-table/time-table.component';
import {StaffService} from '../_service/staff.service';
import {SetTargetComponent} from './set-target/set-target.component';
import {TrackTargetComponent} from './track-target/track-target.component';
import { ExamSyllabusDialogComponent } from './exam/list-exam/exam-syllabus/exam-syllabus-dialog.component';
import { AdminStaffTimeTableComponent } from './admin-staff-time-table/admin-staff-time-table.component';
import {MaterialModule} from '../material.module';
import {PeriodicTestsComponent} from './periodic-tests/periodic-tests.component';
import {ListPeriodicTestsComponent} from './periodic-tests/list-periodic-tests/list-periodic-tests.component';
import {CreatePeriodicTestsComponent,
  TestCourseAllocationDialogComponent} from './periodic-tests/create-periodic-tests/create-periodic-tests.component';
import {PeriodicResultsDialogComponent} from './periodic-tests/periodic-results-dialog/periodic-results-dialog.component';
import {
  PeriodicTestSyllabusDialogComponent
} from './periodic-tests/list-periodic-tests/periodic-test-syllabus/periodic-test-syllabus-dialog.component';
import { ReportCardDesignDialogComponent } from './exam/report-card-desgin-dialog/report-card-design-dialog.component';
import { AttributePreviewDialogComponent } from './exam/report-card-desgin-dialog/attribute-preview-dialog/attribute-preview-dialog.component';
import { ReportCardComponent } from './report-card/report-card.component';
import { ReportCardSettingsComponent } from './report-card/report-card-settings/report-card-settings.component';
import { ExamListComponent } from './report-card/exam-list/exam-list.component';
import { ReportCardPreviewComponent } from './report-card/report-card-settings/report-card-preview/report-card-preview.component';
import {PdfViewerModule} from 'ng2-pdf-viewer';
import { ReportPreviewDownloadComponent } from './report-card/report-preview-download/report-preview-download.component';
import { StandardReportPreviewComponent } from './report-card/report-preview-download/standard-report-preview/standard-report-preview.component';
import {DragDropModule} from '@angular/cdk/drag-drop';

@NgModule({
  imports: [
    WitcurveManagerSharedModule,
    MatStepperModule,
    ReactiveFormsModule,
    FormsModule,
    MaterialModule,
    MatInputModule,
    MatDividerModule,
    MatListModule,
    MatCardModule,
    MatDatepickerModule,
    MatSlideToggleModule,
    MatExpansionModule,
    MatTableModule,
    MatButtonToggleModule,
    MatSelectModule,
    MatDialogModule,
    MatButtonModule,
    MatPaginatorModule,
    RouterModule.forChild([...ACADEMICS_ROUTE]),
    PdfViewerModule,
    DragDropModule
  ],
  providers: [SyllabusService, StaffService,
    {provide: MatDialogRef, useValue: {}},
    {provide: MAT_DIALOG_DATA, useValue: {}}],
  declarations: [
    AcademicsComponent,
    CreateExamsComponent,
    ExamComponent,
    SyllabusComponent,
    ListExamComponent,
    ExamSlotAdjustmentComponent,
    CourseSlotAllocationComponent,
    TimeTableComponent,
    SetTargetComponent,
    TrackTargetComponent,
    CourseAllocationDialogComponent,
    ExamSyllabusDialogComponent,
    AdminStaffTimeTableComponent,
    PeriodicTestsComponent,
    TestCourseAllocationDialogComponent,
    ListPeriodicTestsComponent,
    CreatePeriodicTestsComponent,
    PeriodicResultsDialogComponent,
    PeriodicTestSyllabusDialogComponent,
    ReportCardDesignDialogComponent,
    AttributePreviewDialogComponent,
    ReportCardComponent,
    ReportCardSettingsComponent,
    ExamListComponent,
    ReportCardPreviewComponent,
    ReportPreviewDownloadComponent,
    StandardReportPreviewComponent
  ],
  entryComponents: [CourseAllocationDialogComponent, ExamSyllabusDialogComponent, PeriodicResultsDialogComponent,
    PeriodicTestSyllabusDialogComponent, TestCourseAllocationDialogComponent, ReportCardDesignDialogComponent,
    AttributePreviewDialogComponent, ReportCardPreviewComponent],
  exports: [FormsModule, ReactiveFormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class WitcurveManagerAcademicsModule {
}
