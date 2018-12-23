import {Component, OnInit} from '@angular/core';
import { courses } from './subject-course-data';
import { Subscription } from 'rxjs/Subscription';

@Component({
    selector: 'app-add-subject-course',
    templateUrl: './subject-course.component.html',
    styleUrls: ['subject-course.scss']
})
export class SubjectCourseComponent implements OnInit {
    courses = courses;
    course = {
        masterCourse: '',
        courseCode: '',
        displayName: '',
        subCourse: '',
        sections: [],
        courseId: null
    };
    allSections = [{
      name: 'A',
      isSelected: false
    }, {
      name: 'B',
      isSelected: false
    }, {
      name: 'C',
      isSelected: false
    }];
    showCourseCodeError = false;

    constructor() {}

    ngOnInit() {
      this.assignAllSections();
    }

    assignAllSections() {
      this.course.sections = Object.assign([], this.allSections);
      console.log(this.course);
    }

    saveSectionDetails() {
        this.showCourseCodeError = false;
        if (!this.course.courseCode) {
            this.showCourseCodeError = true;
            return;
        }
        if (this.course.courseId) {
            //          update course course code should be here
        } else {
            //          add course course code should be here
            const prevCourseId = this.courses[this.courses.length - 1].courseId;
            this.course.courseId = prevCourseId + 1;
            this.courses.push(this.course);
            this.setInitialCourse();
            this.assignAllSections();
        }
    }

    setInitialCourse() {
      this.course = {
        masterCourse: '',
        courseCode: '',
        displayName: '',
        subCourse: '',
        sections: [],
        courseId: null
      };
    }

    cancelSectionDetails() {
        this.setInitialCourse();
        this.assignAllSections();
    }

    changeInput($event, inputTypeVal) {
        this.course[inputTypeVal] = $event;
    }

    editCourse(course) {
        this.course = Object.assign({}, course);
    }

    sectionChanged(section) {
        console.log(section);
    }
}
