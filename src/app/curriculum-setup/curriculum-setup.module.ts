import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { RouterModule } from '@angular/router';
import {WitcurveManagerSharedModule} from '../shared';
import {CURRICULUM_SETUP_ROUTES} from './curriculum-setup.route';
import {AssignFacultyComponent} from './assign-faculty/assign-faculty.component';
import {TimeTableComponent} from './time-table/time-table.component';
import {SubjectCourseComponent} from './subject-course/subject-course.component';
import {AddClassSectionComponent} from './add-class-section/add-class-section.component';
import {SectionTimetableComponent} from './section-timetable/section-timetable.component';
import {SetupTimeTableComponent} from './setup-time-table/setup-time-table.component';

@NgModule({
    imports: [WitcurveManagerSharedModule, RouterModule.forChild([...CURRICULUM_SETUP_ROUTES])],
    declarations: [
      AddClassSectionComponent,
      TimeTableComponent,
      AssignFacultyComponent,
      SectionTimetableComponent,
      SubjectCourseComponent,
      SetupTimeTableComponent
    ],
    providers: [],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class WitcurveCurriculumSetupModule {}
