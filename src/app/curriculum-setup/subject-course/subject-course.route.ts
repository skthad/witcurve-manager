import { Route } from '@angular/router';
import {SubjectCourseComponent} from './subject-course.component';

export const ADD_SUBJECT_COURSE_ROUTES: Route = {
    path: 'add_subject_course',
    component: SubjectCourseComponent,
    data: {
        authorities: [],
        pageTitle: 'subject_course.title'
    }
};
