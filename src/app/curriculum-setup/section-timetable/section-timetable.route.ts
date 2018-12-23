import {Route} from '@angular/router';
import {SectionTimetableComponent} from './section-timetable.component';

export const ADD_SECTION_TIMETABLE_ROUTES: Route = {
  path: 'section_timetable',
  component: SectionTimetableComponent,
  data: {
    authorities: [],
    pageTitle: 'section_timetable.title'
  }
};
