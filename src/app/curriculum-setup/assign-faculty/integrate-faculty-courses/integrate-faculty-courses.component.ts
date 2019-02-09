import {Component, Input, OnInit, ViewChild} from '@angular/core';
import {MatPaginator, MatSort, MatTableDataSource} from '@angular/material';
import {StaffService} from '../../../_service/staff.service';

@Component({
  selector: 'app-integrate-faculty-table',
  templateUrl: './integrate-faculty-courses.component.html',
  styles: [
    `.integrate-faculty-div {margin-top: 20px;}
    .integrate-faculty-table {width: 100%}`
  ]
})
export class IntegrateFacultyCoursesComponent implements OnInit {
  @Input() courses = [];
  @Input() allTeachersForStandard = [];
  @Input() teachersWithMasterSubject = {};
  selectedCourse;
  courseObj;
  masterSubject;

  teachers = [];
  isNewTeacherRowPresent = false;

  constructor(private staffService: StaffService) {}
  ngOnInit() {
  }

  ngOnChanges(changes?: any) {
    if (changes.courses && changes.courses.currentValue) {
      // this.dataSource = new MatTableDataSource(this.courses);
    }
  }

  getTeacherNamesFromId(assignedTeacherId) {
    for (const teacher of this.allTeachersForStandard) {
      if (teacher.staff.id === assignedTeacherId) {
        return`${teacher.staff.firstName} ${(teacher.staff.middleName ? teacher.staff.middleName : '')} ${teacher.staff.lastName}`;
      }
    }
    return '';
  }

  deleteCourseTeacherObj(id) {

  }

  addNewTeacher() {
    this.teachers.push({
      isNew: true,
      courseId: this.courseObj.id,
      masterSubject: this.masterSubject
    });
  }

  saveNewFaculty(teacher) {
    console.log(teacher);
  }

  courseChanged() {
    console.log(this.selectedCourse);
    console.log(this.courses);
    this.courseObj = null;
    this.teachers = [];
    if (this.selectedCourse) {
      for (const course of this.courses) {
        if (this.selectedCourse === course.id) {
          this.courseObj = course;
          this.masterSubject = course.masterSubject;
          for (const teacherCourse of course.courseObj) {
            console.log(teacherCourse);
            const teacherIds = Object.keys(teacherCourse);
            console.log(teacherIds[0]);
            this.teachers.push({
              id: parseInt(teacherIds[0]),
              name: this.getTeacherNamesFromId(parseInt(teacherIds[0])),
              courseObjId: teacherCourse[teacherIds[0]]
            });
          }
          break;
        }
      }
    }
  }

  getAllTeachers() {
    if (this.teachersWithMasterSubject && this.masterSubject) {
      return this.teachersWithMasterSubject[this.masterSubject];
    }
    return [];
  }
}
