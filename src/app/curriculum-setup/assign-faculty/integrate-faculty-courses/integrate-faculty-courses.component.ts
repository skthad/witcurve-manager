import {Component, EventEmitter, Input, OnInit, ViewChild, Output, OnChanges, OnDestroy} from '@angular/core';
import {MatPaginator, MatSort, MatTableDataSource} from '@angular/material';
import {StaffService} from '../../../_service/staff.service';
import {StandardService} from '../../../_service/standard.service';
import {SubjectService} from '../../../_service/subject.service';
import {ToastrService} from 'ngx-toastr';
import {ConfirmDeleteService} from '../../../shared/confirm-delete/confirm-delete.service';
import {Subscription} from 'rxjs';

@Component({
  selector: 'app-integrate-faculty-table',
  templateUrl: './integrate-faculty-courses.component.html',
  styles: [
    `.integrate-faculty-div {margin-top: 20px;}
    .integrate-faculty-table {width: 100%}`
  ]
})
export class IntegrateFacultyCoursesComponent implements OnInit, OnChanges, OnDestroy {
  @Input() standardId;
  @Input() grade;
  @Input() courses = [];
  @Input() teachersWithMasterSubject = {};
  @Input() standardCourseTeachersObj;
  selectedCourse;
  masterSubject;
  teachers = [];
  courseObj;
  isNewTeacherRowPresent = false;
  @Output() courseTeacherAddedorDeletedEmitter = new EventEmitter();
  subscriptionList: Subscription[] = [];

  constructor(private standardService: StandardService,
              private toastr: ToastrService,
              private confirmDeleteService: ConfirmDeleteService) {}

  ngOnInit() {
    this.subscriptionList.push(this.confirmDeleteService.confirmDelete.subscribe((teacher) => {
      this.confirmActivateOrDeactiveCourseTeacher(teacher);
    }));
  }

  ngOnChanges(changes): void {
    if (changes.standardCourseTeachersObj && changes.standardCourseTeachersObj.currentValue) {
      this.selectedCourse = null;
      // this.courseChanged();
    }
  }

  activateOrDeactiveCourseTeacher(teacher) {
    /*** send the object that you want to get in return after confirming delete in confirmDeleteService here as data***/
    const teacherName = `${teacher.firstName} ${(teacher.middleName ? teacher.middleName : '' )}
      ${teacher.lastName}`;
    let customMessage = `Do you want to activate ${teacherName} for course ${this.courseObj.courseCode}`;
    if (teacher.courseTeacherActive) {
      customMessage = `Do you want to de-activate ${teacherName} for course ${this.courseObj.courseCode}`;
    }
    this.confirmDeleteService.delete.emit({data: teacher,
      completeDeleteMessage: customMessage});
  }

  confirmActivateOrDeactiveCourseTeacher(teacher) {
    const teacherName = `${teacher.firstName} ${(teacher.middleName ? teacher.middleName : '' )}
      ${teacher.lastName}`;
    this.standardService.activeOrDeactiveCourseTeacher(teacher.courseTeacherId, !teacher.courseTeacherActive).subscribe(() => {
      this.courseTeacherAddedorDeletedEmitter.emit();
      let message = `Activated ${teacherName} for course ${this.courseObj.courseCode}`;
      if (teacher.courseTeacherActive) {
        message = `Deactivate ${teacherName} for course ${this.courseObj.courseCode}`;
      }
      this.toastr.success(message, 'Success', { closeButton: true });
    }, error => {
      console.log(error);
      let message = `Error while Activating ${teacherName} for course ${this.courseObj.courseCode}`;
      if (teacher.courseTeacherActive) {
        message = `Error while Deactivating ${teacherName} for course ${this.courseObj.courseCode}`;
      }
      this.toastr.error(message, 'Error', { closeButton: true });
    });
  }

  addNewCourseTeacher() {
    this.teachers.push({
      isNew: true,
      courseId: this.selectedCourse,
      masterSubject: this.masterSubject
    });
  }

  saveNewCourseTeacher(teacher) {
    const newCourseObj = {
      teacher: {
        id: teacher.id,
      }, course: {
        id: this.selectedCourse
      }, standard: {
        id: this.standardId
      }
    };
    this.standardService.addCourseTeacher(newCourseObj).subscribe((data) => {
      console.log(data);
      this.toastr.success('Assigned Faculty and Course', 'Success', { closeButton: true });
      this.courseTeacherAddedorDeletedEmitter.emit();
    }, (err) => {
      console.log(err);
      this.teachers.splice(-1,1);
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  removeNewCourseTeacher(teacher) {
    this.teachers.splice(-1, 1);
  }

  courseChanged() {
    this.teachers = [];
    if (this.standardCourseTeachersObj && this.selectedCourse) {
      for (const courseTeacher of this.standardCourseTeachersObj) {
        if (this.selectedCourse === courseTeacher.course.id && courseTeacher.teachers) {
          this.teachers = courseTeacher.teachers;
          break;
        }
      }
      for (const course of this.courses) {
        if (this.selectedCourse === course.id) {
          this.masterSubject = course.masterSubject;
          this.courseObj = course;
          break;
        }
      }
    }
    console.log(this.teachersWithMasterSubject[this.masterSubject]);
  }

  getAllTeachersBasedOnMasterSubject() {
    if (this.teachersWithMasterSubject && this.masterSubject) {
      return this.teachersWithMasterSubject[this.masterSubject];
    }
    return null;
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
