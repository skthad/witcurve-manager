import {CUSTOM_ELEMENTS_SCHEMA, NgModule} from '@angular/core';
import {RouterModule} from '@angular/router';
import {WitcurveManagerSharedModule} from '../shared';
import {CURRICULUM_SETUP_ROUTES} from './curriculum-setup.route';
import {AssignFacultyComponent} from './assign-faculty/assign-faculty.component';
import {SubjectCourseComponent} from './subject-course/subject-course.component';
import {AddClassSectionComponent} from './add-class-section/add-class-section.component';
import {SectionTimetableComponent} from './section-timetable/section-timetable.component';
import {CloneToOthersDialogComponent, SetupTimeTableComponent} from './setup-time-table/setup-time-table.component';
import {MaterialModule} from '../material.module';
import {StandardService} from '../_service/standard.service';
import {MatAutocompleteModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatProgressSpinnerModule,} from '@angular/material';
import {MAT_DIALOG_DATA, MatDialogModule, MatDialogRef,} from '@angular/material/dialog';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {SetupTimeTablePreviewComponent} from './setup-time-table/setup-time-table-preview/setup-time-table-preview.component';
import {SetupTimeTableFormComponent} from './setup-time-table/setup-time-table-form/setup-time-table-form.component';
import { AddSubjectCourseComponent } from './subject-course/add-subject-course/add-subject-course.component';

@NgModule({
  imports: [
    WitcurveManagerSharedModule,
    RouterModule.forChild([...CURRICULUM_SETUP_ROUTES]),
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    MatInputModule,
    MatAutocompleteModule,
    MatFormFieldModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatDialogModule,
  ],
  declarations: [
    AddClassSectionComponent,
    AssignFacultyComponent,
    SectionTimetableComponent,
    SubjectCourseComponent,
    SetupTimeTableComponent,
    SetupTimeTablePreviewComponent,
    SetupTimeTableFormComponent,
    CloneToOthersDialogComponent,
    AddSubjectCourseComponent,
    AddSubjectCourseComponent,
  ],
  providers: [StandardService,
    {provide: MatDialogRef, useValue: {}},
    {provide: MAT_DIALOG_DATA, useValue: {}}],
  entryComponents: [CloneToOthersDialogComponent, AddSubjectCourseComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class WitcurveCurriculumSetupModule {
}
