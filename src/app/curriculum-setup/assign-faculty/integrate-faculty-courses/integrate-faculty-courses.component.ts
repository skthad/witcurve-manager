import {Component, Input, OnInit, ViewChild} from '@angular/core';
import {MatPaginator, MatSort, MatTableDataSource} from '@angular/material';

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
  selectedCourse;
  courseObj;

  teachers = [];
  isNewTeacherRowPresent = false;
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

  courseChanged() {
    console.log(this.selectedCourse);
    console.log(this.courses);
    this.courseObj = null;
    this.teachers = [];
    if (this.selectedCourse) {
      for (const course of this.courses) {
        if (this.selectedCourse === course.id) {
          this.courseObj = course;
          for (const teacherId of course.assigned) {
            this.teachers.push({
              id: teacherId,
              name: this.getTeacherNamesFromId(teacherId),
            });
          }
          break;
        }
      }
    }
  }
}
