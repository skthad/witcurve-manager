import { Route } from '@angular/router';
import {AddClassSectionComponent} from './add-class-section.component';

export const ADD_CLASS_SECTION_ROUTES: Route = {
    path: 'add_class_section',
    component: AddClassSectionComponent,
    data: {
        authorities: [],
        pageTitle: 'add_class_section.title'
    },
};
