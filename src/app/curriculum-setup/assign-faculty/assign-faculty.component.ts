import {Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {MatPaginator, MatSort, MatTableDataSource} from '@angular/material';
import {SubjectService} from '../../_service/subject.service';
import {AuthenticationService} from '../../_service/auth.service';
import {StaffService} from 'src/app/_service/staff.service';
import {forkJoin, Observable, Subscription} from 'rxjs';
import {StandardService} from 'src/app/_service/standard.service';
import {ToastrService} from 'ngx-toastr';
import { IntegrateFacultyCoursesComponent } from './integrate-faculty-courses/integrate-faculty-courses.component';

@Component({
    selector: 'app-time-table',
    templateUrl: './assign-faculty.component.html',
    styles: [
      `.assign-faculty-table {width: 100%}
      .all-courses-div {margin-top: 20px;}
      .inactive-teacher {opacity: 0.3}`
    ]
})
export class AssignFacultyComponent implements OnInit, OnDestroy {
  courses = [];
  grade;
  userContext;
  schoolInfoId;
  standardId;
  selectedTabIndex = 0;
  /*contains ids of all the courses objects*/
  allCourseIds = [];
  /*contains obj of courseId: [{teacherObj, courseobj}, {}]*/
  standardCourseTeachersObj = [];
  /*contains masterSubject as key and array of teachers as value*/
  teachersWithMasterSubject = {};
  allTeachersForStandard = [];

  displayedColumns: string[] = ['masterSubject', 'courseCode', 'description', 'assignFaculty'];
  dataSource: MatTableDataSource<any>;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  subscriptionList: Subscription[] = [];

  constructor(private authenticationService: AuthenticationService,
              private subjectService: SubjectService,
              private standardService: StandardService,
              private staffService: StaffService,
              private toastr: ToastrService) {}

  ngOnInit() {
    this.subscriptionList.push(this.authenticationService.getUserContextObservable().subscribe((data) => {
      this.userContext = data;
      this.schoolInfoId = this.userContext.currentAcademicSession.schoolInfo.id;
    }));
  }

  setInitialValues() {
    this.dataSource = null;
    this.standardCourseTeachersObj = [];
    this.allCourseIds = [];
    this.allTeachersForStandard = [];
    this.teachersWithMasterSubject = {};
  }

  changeClass($event) {
    this.grade = $event;
    this.setInitialValues();
    this.standardId = null;
  }

  sectionChanged($event) {
    this.standardId = $event;
    this.setInitialValues();
    if (this.standardId) {
      this.dataUpdated();
    }
  }

  dataUpdated() {
    this.requestDataFromMultipleSources().subscribe(responseList => {
      this.courses = responseList[1];
      this.updateCourseTeacher(responseList[0]);
      this.allTeachersForStandard = JSON.parse(JSON.stringify(responseList[2]));
      this.updateTeachers(responseList[2]);
    }, (err) => {
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  requestDataFromMultipleSources(): Observable<any[]> {
    const response1 = this.standardService.getCourseTeacherByStandardId(this.standardId);
    const response2 = this.subjectService.getCoursesBySchoolInfoAndGrade(this.schoolInfoId, this.grade);
    const response3 = this.staffService.getStaffListBySchoolInfoAndGrade(this.schoolInfoId, this.grade);
    return forkJoin([response1, response2, response3]);
  }

  updateCourseTeacher(courseTeachersObjData) {
    if (courseTeachersObjData) {
      for (const courseObj of courseTeachersObjData) {
        if (courseObj.course.id) {
          if (!this.allCourseIds.includes(courseObj.course.id)) {
            this.standardCourseTeachersObj.push({
              teachers: [],
              course: courseObj.course,
            });
            this.allCourseIds.push(courseObj.course.id);
          }
          const index = this.allCourseIds.indexOf(courseObj.course.id);
          const teacher = courseObj.teacher;
          teacher.courseTeacherId = courseObj.id;
          teacher.courseTeacherActive = courseObj.active;
          this.standardCourseTeachersObj[index].teachers.push(teacher);
        }
      }
      /***if courseTeacher not present for any course then we just add courses into standardCourseTeachersObj*/
      for (const course of this.courses) {
        if (!this.allCourseIds.includes(course.id)) {
          this.standardCourseTeachersObj.push({
            course: course,
          });
        }
      }
      this.dataSource = new MatTableDataSource(this.standardCourseTeachersObj);
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
    }
  }

  courseTeacherAddedorModified() {
    this.setInitialValues();
    this.dataUpdated();
  }

  updateTeachers(data) {
    for (const te of data) {
      if (!this.teachersWithMasterSubject[te.masterSubject]) {
        this.teachersWithMasterSubject[te.masterSubject] = [];
      }
      const staff = te.staff;
      this.teachersWithMasterSubject[te.masterSubject].push(staff);
    }
  }

  goToAssignFacultyTab(row) {
    this.selectedTabIndex = 1;
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
