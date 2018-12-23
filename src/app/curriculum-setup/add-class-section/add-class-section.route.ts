import { Route, Routes } from '@angular/router';
import {SectionTimetableComponent} from './section-timetable/section-timetable.component';
import {AddClassSectionComponent} from './add-class-section.component';

const CHILD_ROUTES: Routes = [
    {
        path: 'section_timetable',
        component: SectionTimetableComponent,
        data: {
            authorities: [],
            pageTitle: 'section_timetable.title'
        }
    }
];

export const ADD_CLASS_SECTION_ROUTES: Route = {
    path: 'add_class_section',
    component: AddClassSectionComponent,
    data: {
        authorities: [],
        pageTitle: 'add_class_section.title'
    },
    children: CHILD_ROUTES
};
