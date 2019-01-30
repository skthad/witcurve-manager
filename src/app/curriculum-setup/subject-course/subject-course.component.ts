import {Component, OnDestroy, OnInit} from '@angular/core';
import { courses } from './subject-course-data';
import { Subscription } from 'rxjs/Subscription';
import {ConfirmDeleteService} from '../../shared/confirm-delete/confirm-delete.service';
import {ToastrService} from 'ngx-toastr';
import {FormGroup, FormBuilder, FormControl} from '@angular/forms';
import {Observable} from 'rxjs';
import {map, startWith, switchMap, debounceTime, tap, finalize} from 'rxjs/operators';
import {SubjectService} from 'src/app/_service/subject.service';
import {AuthenticationService} from '../../_service/auth.service';

@Component({
    selector: 'app-add-subject-course',
    templateUrl: './subject-course.component.html',
    styleUrls: ['subject-course.scss']
})
export class SubjectCourseComponent implements OnInit, OnDestroy {
    courses;
    grade = 'III';
    userContext;
    schoolInfoId;
    course = {
        masterSubject: '',
        courseCode: '',
        description: '',
        courseId: null,
        grade: this.grade
    };
    showCourseCodeError = false;
    subscriptionList: Subscription[] = [];

    filteredMasterSubjects = [];
    SubjectCourseForm: FormGroup = new FormGroup({
      masterSubjectInput: new FormControl('')
    });
    newMasterSubject = false;

    /*** confirmDeleteService is to show the popup for confirm delete***/
    constructor(private confirmDeleteService: ConfirmDeleteService,
                private subjectService: SubjectService,
                private authenticationService: AuthenticationService,
                private toastr: ToastrService,
                private fb: FormBuilder) {}

    ngOnInit() {
      this.userContext = this.authenticationService.getUserContext();
      this.schoolInfoId = this.userContext.currentAcademicSession.schoolInfo.id;
      this.getCourses();
      this.autoPopulateMasterCode('sdasd');
      this.subscriptionList.push(
        this.confirmDeleteService.confirmDelete.subscribe((course) => {
          this.removeCourse(course);
        }),
      );
    }

    getCourses() {
      this.subjectService.getCoursesBySchoolInfoAndGrade(this.schoolInfoId, this.grade).subscribe((data) => {
        console.log(data);
        this.courses = data;
      }, (error) => {
        console.log(error);
      });
    }

    autoPopulateMasterCode(masterSubject) {
      // this.SubjectCourseForm = this.fb.group({
      //   masterSubjectInput: masterSubject
      // })
      this.SubjectCourseForm.setValue({masterSubjectInput: masterSubject});

      this.SubjectCourseForm
        .get('masterSubjectInput')
        .valueChanges
        .pipe(
          switchMap(value => {
              console.log(value);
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

    saveSectionDetails() {
        this.showCourseCodeError = false;

        this.course.masterSubject = this.SubjectCourseForm.get('masterSubjectInput').value.name;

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
            this.subjectService.createCourse(this.course).subscribe((data) => {
              const prevCourseId = this.courses[this.courses.length - 1].courseId;
              this.course.courseId = prevCourseId + 1;
              this.courses.push(this.course);
              this.toastr.success('Course Added', 'Success', { closeButton: true });
            }, (error) => {
              console.log(error);
            });
        }
      this.setInitialCourse();
    }

    setInitialCourse() {
      this.course = {
        masterSubject: '',
        courseCode: '',
        description: '',
        courseId: null,
        grade: this.grade,
      };
      this.SubjectCourseForm = this.fb.group({
        masterSubjectInput: null
      });
      this.newMasterSubject = false;
    }

    cancelSectionDetails() {
        this.setInitialCourse();
    }

    changeInput($event, inputTypeVal) {
        this.course[inputTypeVal] = $event;
    }

    editCourse(course) {
      this.course = Object.assign({}, course);
      this.SubjectCourseForm.setValue({masterSubjectInput: course.masterSubject});
    }

    deleteCourse(course) {
      /*** send the object that you want to get in return after confirming delete in confirmDeleteService here as data***/
      this.confirmDeleteService.delete.emit({data: course, deleteMessage: 'course'});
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
