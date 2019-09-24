import {Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {MatPaginator, MatSort, MatTableDataSource} from '@angular/material';
import {SubjectService} from '../../_service/subject.service';
import {AuthenticationService} from '../../_service/auth.service';
import {StaffService} from 'src/app/_service/staff.service';
import {forkJoin, Observable, Subscription} from 'rxjs';
import {StandardService} from 'src/app/_service/standard.service';
import {ToastrService} from 'ngx-toastr';
import { GlobalService } from '../../_service/global.service';
import { ConfirmPopupService } from 'src/app/shared/confirm-popup/confirm-popup.service';
import { AuthoritiesService } from '../../_service/authorities.service';
import { Router } from '@angular/router';

@Component({
    selector: 'app-time-table',
    templateUrl: './assign-faculty.component.html',
    styles: [
      `.assign-faculty-table {width: 100%}
      .all-courses-div {margin-top: 20px;}
      .inactive-teacher {opacity: 0.3}
      .table-wrapper table td {text-align: left; padding-left: 10px}`
    ]
})
export class AssignFacultyComponent implements OnInit, OnDestroy {
  courses = [];
  grade;
  userContext;
  schoolInfoId;
  standardId;
  standard = {};
  allClassTeachers = [];
  selectedClassTeacher;
  courseTeacherObj = {};

  /*contains ids of all courses which has courseTeacherObj*/
  allCourseIdsWhichHasCourseTeacherObj = [];
  /*contains ids of all teachers which has courseTeacherObj with array of courseIds*/
  allTeacherIdsWhichHasCourseTeacherObj = {};

  standardCourseTeachersObj = [];
  /*contains masterSubject as key and array of teachers as value*/
  teachersWithMasterSubject = {};

  displayedColumns: string[] = ['masterSubject', 'displayName', 'courseCode', 'description', 'faculty', 'actions'];
  spanningColumns = ['masterSubject', 'courseCode', 'description'];
  dataSource: MatTableDataSource<any>;
  spans = [];
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  subscriptionList: Subscription[] = [];

  showAddStaffMsg = false;
  classTeacherUpdateCalled = false;
  userAccessHasWrite;

  constructor(private authenticationService: AuthenticationService,
              private subjectService: SubjectService,
              private standardService: StandardService,
              private staffService: StaffService,
              private toastr: ToastrService,
              private globalService: GlobalService,
              private confirmPopupService: ConfirmPopupService,
              private authoritiesService: AuthoritiesService,
              private router: Router) {}

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
        this.schoolInfoId = localStorage.getItem('schoolInfoId');
        this.userAccessHasWrite = this.authoritiesService.hasCurriculumSetupFullAccess();
      this.subscriptionList.push(this.confirmPopupService.confirmDelete.subscribe((data) => {
        this.changeActiveStatusOrcreateNewCourseTeacher(data);
      }));
    }
  }

  setInitialValues() {
    this.dataSource = null;
    this.standardCourseTeachersObj = [];
    this.allCourseIdsWhichHasCourseTeacherObj = [];
    this.allTeacherIdsWhichHasCourseTeacherObj = {};
    this.teachersWithMasterSubject = {};
    this.spans = [];
    this.standard = {};
    this.allClassTeachers = [];
    this.courseTeacherObj = {};
  }

  changeClass($event) {
    this.grade = $event;
    this.setInitialValues();
    this.standardId = null;
  }

  sectionChanged($event) {
    this.standardId = $event;
    this.setInitialValues();
    if (this.paginator) {
      this.paginator.pageIndex = 0;
    }
    if (this.standardId) {
      this.dataUpdated();
    }
  }

  changeClassTeacher($event) {
    if (!this.classTeacherUpdateCalled) {
      this.classTeacherUpdateCalled = true;
      this.standardService.updateStandard(this.standard).subscribe((data) => {
        this.classTeacherUpdateCalled = false;
        this.classTeacherDataUpdated();
        this.toastr.success('Class Teacher Changed', 'Success', { closeButton: true });
      }, err => {
        this.classTeacherUpdateCalled = false;
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    }

  }

  dataUpdated() {
    this.setInitialValues();
    this.requestDataFromMultipleSources().subscribe(responseList => {
      this.courses = responseList[0];
      if (responseList[1] && responseList[1].length === 0) {
        this.showAddStaffMsg = true;
      } else {
        this.showAddStaffMsg = false;
      }
      this.updateTeachers(responseList[1]);
      this.courseTeacherObj = responseList[2];
      this.updateCourseTeacher(this.courseTeacherObj);
      this.standard = responseList[3];
      this.updateAllClassTeachers(this.courseTeacherObj, responseList[4])
    }, (err) => {
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  requestDataFromMultipleSources(): Observable<any[]> {
    const response1 = this.subjectService.getCoursesBySchoolInfoAndGrade(this.schoolInfoId, this.grade);
    const response2 = this.staffService.getStaffListBySchoolInfoAndGrade(this.schoolInfoId, this.grade);
    const response3 = this.standardService.getCourseTeacherByStandardId(this.standardId);
    const response4 = this.standardService.getStandardById(this.standardId);
    const response5 = this.staffService.getClassTeachersBySchoolInfoId(this.schoolInfoId);
    return forkJoin([response1, response2, response3, response4, response5]);
  }

  requestDataForClassTeacherFromMultipleSources(): Observable<any[]> {
    const response1 = this.standardService.getStandardById(this.standardId);
    const response2 = this.staffService.getClassTeachersBySchoolInfoId(this.schoolInfoId);
    return forkJoin([response1, response2]);
  }

  classTeacherDataUpdated() {
    this.standard = {};
    this.allClassTeachers = [];
    this.requestDataForClassTeacherFromMultipleSources().subscribe(responseList => {
      this.standard = responseList[0];
      this.updateAllClassTeachers(this.courseTeacherObj, responseList[1])
    }, (err) => {
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  updateAllClassTeachers(courseTeacherObj, classTeachersData) {
    this.allClassTeachers = [
      {
        name: 'Unassigned Teachers',
        teachers: []
      }, {
        name: 'Already Assigned',
        disabled: true,
        teachers: []
      }];
    const addedTeachers = [];
    for (const obj of courseTeacherObj) {
      const teacher = obj.teacher;
      if (!addedTeachers.includes(teacher.id)) {
        addedTeachers.push(teacher.id);
        let alreadyClassTeacher = false;
        const teacherName = `${teacher.firstName} ${teacher.middleName ? teacher.middleName : '' }
              ${teacher.lastName}`;
        const teacherObj = {
          id: teacher.id,
          name: teacherName,
        };
        for (const classTeacher of classTeachersData) {
          if (teacher.id === classTeacher.id) {
            this.allClassTeachers[1].teachers.push(teacherObj);
            alreadyClassTeacher = true;
            break;
          }
        }
        if (!alreadyClassTeacher) {
          this.allClassTeachers[0].teachers.push(teacherObj);
        }
      }
    }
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

  checkIfTeacherIsElligibleinCourseTeacherObject(teacherId, masterSubject) {
    if (this.teachersWithMasterSubject[masterSubject]) {
      for (const teacher of this.teachersWithMasterSubject[masterSubject]) {
        if (teacher.id === teacherId) {
          return true;
        }
      }
    }
    return false;
  }

  updateCourseTeacher(courseTeachersObjData) {
    this.standardCourseTeachersObj = [];
    if (courseTeachersObjData) {
      for (const courseObj of courseTeachersObjData) {
        if (!this.allCourseIdsWhichHasCourseTeacherObj.includes(courseObj.course.id)) {
          this.allCourseIdsWhichHasCourseTeacherObj.push(courseObj.course.id);
        }
        if (!this.allTeacherIdsWhichHasCourseTeacherObj[courseObj.teacher.id]) {
          this.allTeacherIdsWhichHasCourseTeacherObj[courseObj.teacher.id] = [courseObj.course.id];
        } else if (!this.allTeacherIdsWhichHasCourseTeacherObj[courseObj.teacher.id].includes(courseObj.course.id)) {
          this.allTeacherIdsWhichHasCourseTeacherObj[courseObj.teacher.id].push(courseObj.course.id);
        }
        if (courseObj.course.active) {
          /***if a courseTeacherObj is created and then the teacher masterSubject changed, then we shouldn't show this courseTeacherObj in our view*/
          if (this.checkIfTeacherIsElligibleinCourseTeacherObject(courseObj.teacher.id, courseObj.course.masterSubject)) {
            this.standardCourseTeachersObj.push(this.globalService.copyObj(courseObj));
          }
        }
      }
      /***if courseTeacher not present for any course then we just add courses into standardCourseTeachersObj***/
      for (const course of this.courses) {
        if (course.active) {
          if (this.teachersWithMasterSubject[course.masterSubject]) {
            for (const teacher of this.teachersWithMasterSubject[course.masterSubject]) {
              if (!this.allTeacherIdsWhichHasCourseTeacherObj[teacher.id] ||
                !this.allTeacherIdsWhichHasCourseTeacherObj[teacher.id].includes(course.id)) {
                this.standardCourseTeachersObj.push({
                  isNew: true,
                  teacher: teacher,
                  course: course,
                });
              }
            }
          } else {
            this.standardCourseTeachersObj.push({
              isNew: true,
              teacher: null,
              course: course,
            });
          }
        }
      }
      this.sortStandardCourseTeachersObj();
      this.dataSource = new MatTableDataSource(this.standardCourseTeachersObj);
      this.dataSource.paginator = this.paginator;
      this.cacheSpanAll();
      this.dataSource.sort = this.sort;
    }
  }

  sortStandardCourseTeachersObj() {
    this.standardCourseTeachersObj.sort((a, b) => {
      const ms1 = a.course.masterSubject;
      const ms2 = b.course.masterSubject;
      if (ms1 === ms2) {
        const cc1 = a.course.courseCode;
        const cc2 = b.course.courseCode;
        if (cc1 === cc2) {
          const d1 = a.course.description;
          const d2 = b.course.description;
          return d1 < d2 ? -1 : d1 > d2 ? 1 : 0;
        }
        return cc1 < cc2 ? -1 : cc1 > cc2 ? 1 : 0;
      }
      return ms1 < ms2 ? -1 : ms1 > ms2 ? 1 : 0;
    });
  }

  cacheSpanAll() {
    this.spans = [];
    this.cacheSpan('masterSubject', d => d.course.masterSubject);
    this.cacheSpan('displayName', d => d.course.displayName);
    this.cacheSpan('courseCode', d => d.course.masterSubject + d.course.courseCode);
    this.cacheSpan('description', d => d.course.masterSubject + d.course.courseCode + d.course.description);
  }

  /**
   * Evaluated and store an evaluation of the rowspan for each row.
   * The key determines the column it affects, and the accessor determines the
   * value that should be checked for spanning.
   */
  cacheSpan(key, accessor) {
    for (let i = 0; i < this.standardCourseTeachersObj.length;) {
      let currentValue = accessor(this.standardCourseTeachersObj[i]);
      let count = 1;

      // Iterate through the remaining rows to see how many match
      // the current value as retrieved through the accessor.
      for (let j = i + 1; j < this.standardCourseTeachersObj.length; j++) {
        if (j % this.dataSource.paginator.pageSize === 0 || currentValue != accessor(this.standardCourseTeachersObj[j])) {
          break;
        }

        count++;
      }

      if (!this.spans[i]) {
        this.spans[i] = {};
      }

      // Store the number of similar values that were found (the span)
      // and skip i to the next unique row.
      this.spans[i][key] = count;
      this.spans[i]["value"] = currentValue;
      i += count;
    }
  }

  getRowSpan(col, index) {
    const i = index + this.dataSource.paginator.pageIndex * this.dataSource.paginator.pageSize;
    return this.spans[i] && this.spans[i][col];
  }

  pageChanged($event) {
    this.cacheSpanAll();
  }

  confirmChangeActiveStatusOrcreateNewCourseTeacher(e, row) {
    e.preventDefault();
    let message = '';
    let popUpHeader = '';
    const teacherName = `${row.teacher.firstName} ${row.teacher.middleName ? row.teacher.middleName : '' }
              ${row.teacher.lastName}`;
    if (row.isNew) {
      message = `Do you want to assign ${teacherName} to ${row.course.courseCode}`;
      popUpHeader = 'Assign';
    } else if (row.active) {
      message = `Do you want to unassign ${teacherName} to ${row.course.courseCode}`;
      popUpHeader = 'Unassign';
    } else {
      message = `Do you want to assign ${teacherName} to ${row.course.courseCode}`;
      popUpHeader = 'Assign';
    }
    /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
    this.confirmPopupService.showPopup.emit({data: row, completeMessage: message, popUpHeader: popUpHeader});
  }

  changeActiveStatusOrcreateNewCourseTeacher(data) {
    if (data.isNew) {
      this.saveNewCourseTeacher(data);
    } else {
      this.confirmActivateOrDeactiveCourseTeacher(data);
    }
  }

  saveNewCourseTeacher(row) {
    const newCourseObj = {
      teacher: {
        id: row.teacher.id,
      }, course: {
        id: row.course.id
      }, standard: {
        id: this.standardId
      }
    };
    this.standardService.addCourseTeacher(newCourseObj).subscribe((data) => {
      this.toastr.success('Assigned Faculty and Course', 'Success', { closeButton: true });
      this.dataUpdated();
    }, (err) => {
      console.log(err);
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  confirmActivateOrDeactiveCourseTeacher(row) {
    const teacherName = `${row.teacher.firstName} ${(row.teacher.middleName ? row.teacher.middleName : '' )}
      ${row.teacher.lastName}`;
    this.standardService.activeOrDeactiveCourseTeacher(row.id, !row.active).subscribe(() => {
      let message = `Assigned ${teacherName} for course ${row.course.courseCode}`;
      if (row.active) {
        message = `Unassigned ${teacherName} for course ${row.course.courseCode}`;
      }
      this.dataUpdated();
      this.toastr.success(message, 'Success', { closeButton: true });
    }, error => {
      console.log(error);
      let message = `Error while Assigning ${teacherName} for course ${row.course.courseCode}`;
      if (row.active) {
        message = `Error while Unassigning ${teacherName} for course ${row.course.courseCode}`;
      }
      this.toastr.error(error, 'Error', { closeButton: true });
    });
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
