import {Component, OnInit, ViewChild} from '@angular/core';
import {MatDialog, MatPaginator, MatSort, MatTableDataSource} from '@angular/material';
import {StudentService} from '../../_service/student.service';
import {Router} from '@angular/router';

import * as moment from 'moment';
import {AuthenticationService} from '../../_service/auth.service';
import {forkJoin} from 'rxjs';
import {SubjectService} from '../../_service/subject.service';
import {ToastrService} from 'ngx-toastr';
import {MandatoryCoursesDialogComponent} from './mandatory-courses-dialog/mandatory-courses-dialog.component';

@Component({
  selector: 'app-student-course',
  templateUrl: './student-course.component.html',
  styleUrls: ['./student-course.component.scss'],
})
export class StudentCourseComponent implements OnInit {

  uc;
  grade;
  standardId;
  schoolInfoId;

  studentStandardList;
  studentCourseList;
  courseList;
  tableData = [];

  displayGroups = [];
  displayedColumns = [];
  dataSource: MatTableDataSource<any>;
  scholasticCourses;
  nonScholasticCourses;

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  moment = moment;

  constructor(private studentService: StudentService,
              private subjectService: SubjectService,
              private router: Router,
              private authService: AuthenticationService,
              private toastr: ToastrService,
              private dialog: MatDialog) {
  }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      const userType = this.uc.currentUser.type;
      if (userType === 'TEACHING_STAFF') {
        this.router.navigate(['/student_info/student_directory']);
      }
    }
  }


  changeClass($event) {
    this.grade = $event;
    this.standardId = null;
  }

  sectionChanged($event) {
    this.standardId = $event;
    if (this.standardId) {
      this.tableData = [];

      forkJoin(
        this.studentService.getStudentStandardByStandard(this.standardId),
        this.studentService.getStudentCoursesByStandardId(this.standardId),
        this.subjectService.getCoursesBySchoolInfoAndGrade(this.schoolInfoId, this.grade),
        ).subscribe(([res1, res2, res3]) => {
        this.studentStandardList = res1;
        this.studentCourseList = res2;
        this.courseList = res3;
        this.updateTable();
      });
    }
  }

  updateTable() {
    this.setScholasticElectiveCourses();
    this.setNonScholasticCourses();
    this.setDisplayGroups();
    this.setDisplayColumns();
    this.populateDataSource();
  }

  setScholasticElectiveCourses() {
    this.scholasticCourses = this.courseList
      .filter(course => (course.active && course.courseType === 'SCHOLASTIC' && course.elective))
      .map(course => ({id: course.id + '', name: course.displayName, code: course.courseCode, selectAll: false}));
  }

  setNonScholasticCourses() {
    this.nonScholasticCourses = this.courseList
      .filter(course => (course.active && course.courseType === 'NON_SCHOLASTIC'))
      .map(course => ({id: course.id + '', name: course.displayName, code: course.courseCode, selectAll: false}));
  }

  setDisplayGroups() {
    this.displayGroups = ['student-info-group'];
    if (this.isScholasticCoursesAvailable) {
      this.displayGroups.push('scholastic-group');
    }
    if (this.isNonScholasticCoursesAvailable) {
      this.displayGroups.push('non-scholastic-group');
    }
  }

  setDisplayColumns() {
    this.displayedColumns = ['roll', 'name'];
    if (this.isScholasticCoursesAvailable) {
      this.scholasticCourses.forEach(course => this.displayedColumns.push(course.id));
    }
    if (this.isNonScholasticCoursesAvailable) {
      this.nonScholasticCourses.forEach(course => this.displayedColumns.push(course.id));
    }
  }

  updateSelectAll() {
    this.scholasticCourses.forEach(course => {
      course.selectAll = true;
      this.tableData.forEach(row => {
        if (!row[course.id]) {
          course.selectAll = false;
        }
      });
    });
    this.nonScholasticCourses.forEach(course => {
      course.selectAll = true;
      this.tableData.forEach(row => {
        if (!row[course.id]) {
          course.selectAll = false;
        }
      });
    });
  }

  populateDataSource() {
    this.tableData = [];

    for (const ss of this.studentStandardList) {
      const studentData = {
        id: ss.student.id,
        name: ss.student.firstName + ' ' + ss.student.lastName,
        roll: ss.rollNo,
        studentStandardId: ss.id,
      };

      if (this.isScholasticCoursesAvailable) {
        this.scholasticCourses.forEach(course => studentData[course.id] = this.getStudentStandardCourseStatus(ss.id, course.id));
      }
      if (this.isNonScholasticCoursesAvailable) {
        this.nonScholasticCourses.forEach(course => studentData[course.id] = this.getStudentStandardCourseStatus(ss.id, course.id));
      }

      this.tableData.push(studentData);
    }
    this.updateSelectAll();
    this.dataSource = new MatTableDataSource(this.tableData);
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  get isScholasticCoursesAvailable() {
    return this.scholasticCourses && this.scholasticCourses.length > 0;
  }

  get isNonScholasticCoursesAvailable() {
    return this.nonScholasticCourses && this.nonScholasticCourses.length > 0;
  }

  getStudentCourse (ssId: number, courseId: number) {
    return this.studentCourseList.find(sc => sc.studentStandardId === ssId && sc.courseId === courseId);
  }

  getStudentStandardCourseStatus(ssId: number, courseId: string) {
    const studentCourse  = this.getStudentCourse(ssId, parseInt(courseId, 10));
    return studentCourse ? studentCourse.active : false;
  }

  getStudentCourseId(ssId: number, courseId: number) {
    const studentCourse = this.getStudentCourse(ssId, courseId);
    return studentCourse ? studentCourse.id : -1;
  }

  selectAll(course) {
    this.tableData.forEach(row => row[course.id] = course.selectAll);
  }

  update() {
    let courseIds = [];
    if (this.isScholasticCoursesAvailable) {
      courseIds = courseIds.concat(this.scholasticCourses.map(course => parseInt(course.id, 10)));
    }
    if (this.isNonScholasticCoursesAvailable) {
      courseIds = courseIds.concat(this.nonScholasticCourses.map(course => parseInt(course.id, 10)));
    }

    let studentCourseToUpdate = [];
    let studentCourseIdsToDeactivate = [];
    courseIds.forEach(courseId => {
      const activeStudentCourse = this.tableData
        .filter(row => row[courseId])
        .map(row => ({studentStandardId: row.studentStandardId, courseId: courseId}));
      studentCourseToUpdate = studentCourseToUpdate.concat(activeStudentCourse);

      const inactiveStudentCourseIds = this.tableData
        .filter(row => !row[courseId])
        .map(row => this.getStudentCourseId(row.studentStandardId, courseId));
      studentCourseIdsToDeactivate = studentCourseIdsToDeactivate.concat(inactiveStudentCourseIds);
    });

    forkJoin(
      this.studentService.updateStudentCourse(studentCourseToUpdate),
      this.studentService.deactivateStudentCourseByIds(studentCourseIdsToDeactivate.filter(id => id !== -1))
    ).subscribe((res) => {
      this.toastr.success('Successfully updated', 'Success', {closeButton: true});
    }, error => {
      this.toastr.error(error, 'Error', {closeButton: true});
    });
  }

  showMandatoryCourses() {
    this.dialog.open(MandatoryCoursesDialogComponent, {
      width: '400px',
      data: {
        courses: this.courseList
      }
    });
  }

}
