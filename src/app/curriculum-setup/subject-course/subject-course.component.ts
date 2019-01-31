import {Component, OnDestroy, OnInit} from '@angular/core';
import { courses } from './subject-course-data';
import { Subscription } from 'rxjs/Subscription';
import {ConfirmDeleteService} from '../../shared/confirm-delete/confirm-delete.service';
import {ToastrService} from 'ngx-toastr';
import {FormGroup, FormBuilder} from '@angular/forms';
import {Observable} from 'rxjs';
import {map, startWith, switchMap, debounceTime, tap, finalize} from 'rxjs/operators';
import {SubjectService} from 'src/app/_service/subject.service';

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
        description: '',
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

    filteredMasterSubjects = [];
    SubjectCourseForm: FormGroup;
    newMasterSubject = false;

    /*** confirmDeleteService is to show the popup for confirm delete***/
    constructor(private confirmDeleteService: ConfirmDeleteService,
                private subjectService: SubjectService,
                private toastr: ToastrService,
                private fb: FormBuilder) {}

    ngOnInit() {
      this.assignAllSections();
      this.subscriptionList.push(
        this.confirmDeleteService.confirmDelete.subscribe((course) => {
          this.removeCourse(course);
        }),
      );
      this.SubjectCourseForm = this.fb.group({
        masterSubjectInput: null
      })

      this.SubjectCourseForm
        .get('masterSubjectInput')
        .valueChanges
        .pipe(
          switchMap(value => {
              if (value.length > 3) {
                return this.subjectService.searchMasterSubject(value);
              }
              this.newMasterSubject = false;
              return [];
            }
          )
        )
        .subscribe(masterSubjects => {
          this.filteredMasterSubjects = masterSubjects;
          this.newMasterSubject = this.checkForNewMasterSubject(masterSubjects);
        });
    }

    onSelectionChanged($event) {
      this.newMasterSubject = false;
    }

    checkForNewMasterSubject(masterSubjects) {
      for (const subject of masterSubjects) {
        if (subject.name === this.SubjectCourseForm.get('masterSubjectInput').value) {
          return false;
        }
      }
      return true;
    }

    displayFn(user): string | undefined {
      return user ? user.name : undefined;
    }

    private _filter(name: string) {
      const filterValue = name.toLowerCase();
      this.subjectService.searchMasterSubject(name).subscribe((data) => {
        return data;
      });
    }

    assignAllSections() {
      this.course.sections = JSON.parse(JSON.stringify(this.allSections));
    }

    saveSectionDetails() {
        this.showCourseCodeError = false;

        this.course.masterCourse = this.SubjectCourseForm.get('masterSubjectInput').value.name;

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
        description: '',
        sections: [],
        courseId: null
      };
      this.SubjectCourseForm = this.fb.group({
        masterSubjectInput: null
      });
      this.newMasterSubject = false;
    }

    cancelSectionDetails() {
        this.setInitialCourse();
        this.assignAllSections();
    }

    changeInput($event, inputTypeVal) {
        this.course[inputTypeVal] = $event;
    }

    onMasterSubjectChange($event, inputTypeVal) {
      console.log($event);
    }

    editCourse(course) {
      this.SubjectCourseForm = this.fb.group({
        masterSubjectInput: course.masterCourse
      })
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
