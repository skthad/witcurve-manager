import { Routes } from '@angular/router';
import {TimeTableComponent} from './time-table/time-table.component';
import {AssignFacultyComponent} from './assign-faculty/assign-faculty.component';
import {ADD_SUBJECT_COURSE_ROUTES} from './subject-course/subject-course.route';
import {ADD_CLASS_SECTION_ROUTES} from './add-class-section/add-class-section.route';
import {ADD_SECTION_TIMETABLE_ROUTES} from './section-timetable/section-timetable.route';
import {SetupTimeTableComponent} from './setup-time-table/setup-time-table.component';

const CHILD_ROUTES: Routes = [
    {
        path: '',
        redirectTo: 'add_class_section',
        pathMatch: 'full'
    }, {
      path: 'setup_time_table',
      component: SetupTimeTableComponent,
      data: {
        authorities: [],
        pageTitle: 'setup_time_table.title'
      }
    }, {
        path: 'time_table',
        component: TimeTableComponent,
        data: {
            authorities: [],
            pageTitle: 'time_table.title'
        }
    }, {
        path: 'assign_faculty',
        component: AssignFacultyComponent,
        data: {
            authorities: [],
            pageTitle: 'assign_faculty.title'
        }
    },
    ADD_CLASS_SECTION_ROUTES,
    ADD_SUBJECT_COURSE_ROUTES,
    ADD_SECTION_TIMETABLE_ROUTES
];

export const CURRICULUM_SETUP_ROUTES: Routes = [
    {
        path: 'curriculum_setup',
        data: {
            authorities: [],
            pageTitle: 'curriculum_setup.title'
        },
        children: CHILD_ROUTES
    }
];
