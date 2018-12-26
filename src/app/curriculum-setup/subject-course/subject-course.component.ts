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
    }

    saveSectionDetails() {
        this.showCourseCodeError = false;
        if (!this.course.courseCode) {
            this.showCourseCodeError = true;
            return;
        }
        if (this.course.courseId) {
            //          update course course code should be here
          this.setCourseById(this.course);
        } else {
            //          add course course code should be here
            const prevCourseId = this.courses[this.courses.length - 1].courseId;
            this.course.courseId = prevCourseId + 1;
            this.courses.push(this.course);
        }
      this.setInitialCourse();
      this.assignAllSections();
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

    changeSection(sections) {
        this.course.sections = Object.assign([], sections);
    }

    setCourseById(course) {
      let index = 0;
      let updatedCourse = null;
      for (let i = 0; i < this.courses.length; i++) {
        if (this.courses[i].courseId === course.courseId) {
          index = i;
          updatedCourse = Object.assign({}, course);
        }
      }
      if (updatedCourse) {
        this.courses[index] = null;
        this.courses[index] = updatedCourse;
      }
    }
}
