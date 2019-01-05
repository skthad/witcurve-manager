import {Component, OnDestroy, OnInit} from '@angular/core';
import { courses } from './subject-course-data';
import { Subscription } from 'rxjs/Subscription';
import {ConfirmDeleteService} from '../../shared/confirm-delete/confirm-delete.service';
import {ToastrService} from 'ngx-toastr';

@Component({
    selector: 'app-add-subject-course',
    templateUrl: './subject-course.component.html',
    styleUrls: ['subject-course.scss']
})
export class SubjectCourseComponent implements OnInit, OnDestroy {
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
    subscriptionList: Subscription[] = [];

    /*** confirmDeleteService is to show the popup for confirm delete***/
    constructor(private confirmDeleteService: ConfirmDeleteService,
                private toastr: ToastrService) {}

    ngOnInit() {
      this.assignAllSections();
      this.subscriptionList.push(
        this.confirmDeleteService.confirmDelete.subscribe((course) => {
          this.removeCourse(course);
        }),
      );
    }

    assignAllSections() {
      this.course.sections = JSON.parse(JSON.stringify(this.allSections));
    }

    saveSectionDetails() {
        this.showCourseCodeError = false;
        if (!this.course.courseCode) {
            this.showCourseCodeError = true;
            return;
        }
        if (this.course.courseId) {
            //          update course course code should be here
          this.updateCourseById(this.course);
          this.toastr.success('Course Updated', 'Success', { closeButton: true });
        } else {
            //          add course course code should be here
            const prevCourseId = this.courses[this.courses.length - 1].courseId;
            this.course.courseId = prevCourseId + 1;
            this.courses.push(this.course);
            this.toastr.success('Course Added', 'Success', { closeButton: true });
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

    deleteCourse(course) {
      /*** send the object that you want to get in return after confirming delete in confirmDeleteService here as data***/
      this.confirmDeleteService.delete.emit({data: course, deleteMessage: 'course'});
    }

    changeSection(sections) {
      if (sections) {
        this.course.sections = JSON.parse(JSON.stringify(sections));
      }
    }

    getIndexBasedOnCourseId(courseId) {
      let index = null;
      for (let i = 0; i < this.courses.length; i++) {
        if (this.courses[i].courseId === courseId) {
          index = i;
          break;
        }
      }

      return index;
    }

    updateCourseById(course) {
      const index = this.getIndexBasedOnCourseId(course.courseId);
      if (index != null) {
        this.courses[index] = null;
        this.courses[index] = Object.assign({}, course);
      }
    }

    removeCourse(course) {
      if (course) {
        const index = this.getIndexBasedOnCourseId(course.courseId);
        if (index != null) {
          this.courses.splice(index, 1);
          this.toastr.success('Course Deleted', 'Success', { closeButton: true });
        } else {
          this.toastr.error('Course Not Available', 'Success', { closeButton: true });
        }
      }
    }

    ngOnDestroy() {
      this.subscriptionList.forEach((s) => s.unsubscribe());
      this.subscriptionList = [];
    }
}
