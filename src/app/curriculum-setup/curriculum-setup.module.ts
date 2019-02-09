import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { RouterModule } from '@angular/router';
import {WitcurveManagerSharedModule} from '../shared';
import {CURRICULUM_SETUP_ROUTES} from './curriculum-setup.route';
import {AssignFacultyComponent} from './assign-faculty/assign-faculty.component';
import {SubjectCourseComponent} from './subject-course/subject-course.component';
import {AddClassSectionComponent} from './add-class-section/add-class-section.component';
import {SectionTimetableComponent} from './section-timetable/section-timetable.component';
import {SetupTimeTableComponent} from './setup-time-table/setup-time-table.component';
import {MaterialModule} from '../material.module';
import {NgxMaterialTimepickerModule} from 'ngx-material-timepicker';
import {StandardService} from '../_service/standard.service';
import {MatInputModule, MatAutocompleteModule, MatButtonModule, MatFormFieldModule, MatProgressSpinnerModule} from '@angular/material';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {IntegrateFacultyCoursesComponent} from './assign-faculty/integrate-faculty-courses/integrate-faculty-courses.component';
import {SetupTimeTablePreviewComponent} from './setup-time-table/setup-time-table-preview/setup-time-table-preview.component';
import {SetupTimeTableFormComponent} from './setup-time-table/setup-time-table-form/setup-time-table-form.component';

@NgModule({
    imports: [
      WitcurveManagerSharedModule,
      RouterModule.forChild([...CURRICULUM_SETUP_ROUTES]),
      NgxMaterialTimepickerModule.forRoot(),
      FormsModule,
      ReactiveFormsModule,
      MaterialModule,
      MatInputModule,
      MatAutocompleteModule,
      MatFormFieldModule,
      MatButtonModule,
      MatProgressSpinnerModule,
    ],
    declarations: [
      AddClassSectionComponent,
      AssignFacultyComponent,
      SectionTimetableComponent,
      SubjectCourseComponent,
      SetupTimeTableComponent,
      IntegrateFacultyCoursesComponent,
      SetupTimeTablePreviewComponent,
      SetupTimeTableFormComponent,
    ],
    providers: [StandardService],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class WitcurveCurriculumSetupModule {}
