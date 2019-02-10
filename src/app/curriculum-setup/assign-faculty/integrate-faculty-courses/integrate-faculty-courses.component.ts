import {Component, EventEmitter, Input, OnInit, ViewChild, Output} from '@angular/core';
import {MatPaginator, MatSort, MatTableDataSource} from '@angular/material';
import {StaffService} from '../../../_service/staff.service';
import {StandardService} from '../../../_service/standard.service';
import {SubjectService} from '../../../_service/subject.service';
import {ToastrService} from 'ngx-toastr';
import {ConfirmDeleteService} from '../../../shared/confirm-delete/confirm-delete.service';

@Component({
  selector: 'app-integrate-faculty-table',
  templateUrl: './integrate-faculty-courses.component.html',
  styles: [
    `.integrate-faculty-div {margin-top: 20px;}
    .integrate-faculty-table {width: 100%}`
  ]
})
export class IntegrateFacultyCoursesComponent {
  @Input() standardId;
  @Input() courses = [];
  @Input() teachersWithMasterSubject = {};
  @Input() standardCourseTeachersObj = [];
  selectedCourse;
  masterSubject;
  teachers = [];
  courseObj;
  isNewTeacherRowPresent = false;
  @Output() courseTeacherAddedorDeletedEmitter = new EventEmitter();

  constructor(private standardService: StandardService,
              private toastr: ToastrService,
              private confirmDeleteService: ConfirmDeleteService) {}

  ngOnInit() {
    this.confirmDeleteService.confirmDelete.subscribe((teacher) => {
      this.removeCourseTeacher(teacher);
    });
  }
  deleteCourseTeacherObj(teacher) {
    /*** send the object that you want to get in return after confirming delete in confirmDeleteService here as data***/
    const teacherName = `${teacher.firstName} ${(teacher.middleName ? teacher.middleName : '' )}
      ${teacher.lastName}`;
    this.confirmDeleteService.delete.emit({data: teacher, deleteMessage: `${teacherName} for course ${this.courseObj.courseCode}`});
  }

  removeCourseTeacher(teacher) {
    const teacherName = `${teacher.firstName} ${(teacher.middleName ? teacher.middleName : '' )}
      ${teacher.lastName}`;
    this.standardService.deleteCourseTeacher(teacher.courseTeacherId).subscribe(() => {
      this.courseTeacherAddedorDeletedEmitter.emit();
      this.toastr.success(`${teacherName} removed for course ${this.courseObj.courseCode}`, 'Success', { closeButton: true });
    }, error => {
      console.log(error);
      this.toastr.error(`Error while Removing Teacher ${teacherName} for course ${this.courseObj.courseCode}`, 'Error', { closeButton: true });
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
      this.toastr.success('Added New Course', 'Success', { closeButton: true });
      this.courseTeacherAddedorDeletedEmitter.emit();
    }, (err) => {
      console.log(err);
      this.teachers.splice(-1,1);
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  courseChanged() {
    this.teachers = [];
    if (this.selectedCourse) {
      for (const courseTeacher of this.standardCourseTeachersObj) {
        if (this.selectedCourse === courseTeacher.course.id && courseTeacher.teachers) {
          this.teachers = courseTeacher.teachers;
          this.courseObj = courseTeacher.course;
          break;
        }
      }
      for (const course of this.courses) {
        if (this.selectedCourse === course.id) {
          this.masterSubject = course.masterSubject;
          break;
        }
      }
    }
  }

  getAllTeachersBasedOnMasterSubject() {
    if (this.teachersWithMasterSubject && this.masterSubject) {
      return this.teachersWithMasterSubject[this.masterSubject];
    }
    return null;
  }
}
