import {Component, OnInit, ViewChild} from '@angular/core';
import {MatPaginator, MatSort, MatTableDataSource} from '@angular/material';
import {SubjectService} from '../../_service/subject.service';
import {AuthenticationService} from '../../_service/auth.service';
import {StaffService} from 'src/app/_service/staff.service';
import {forkJoin, Observable} from 'rxjs';
import {StandardService} from 'src/app/_service/standard.service';

@Component({
    selector: 'app-time-table',
    templateUrl: './assign-faculty.component.html',
    styles: [
      `.assign-faculty-table {width: 100%}
      .all-courses-div {margin-top: 20px;}`
    ]
})
export class AssignFacultyComponent implements OnInit {
    courses = [];
    grade;
    userContext;
    schoolInfoId;
    standardId;
    /*contains obj of courseId: [{teacherObj}]*/
    standardCourseTeachersObj = [];
    /*contains masterSubject as key and array of teachers as value*/
    teachersWithMasterSubject = {};
    allTeachersForStandard = [];

    displayedColumns: string[] = ['masterSubject', 'courseCode', 'description', 'assignFaculty'];
    dataSource: MatTableDataSource<any>;
    @ViewChild(MatPaginator) paginator: MatPaginator;
    @ViewChild(MatSort) sort: MatSort;

    constructor(private authenticationService: AuthenticationService,
                private subjectService: SubjectService,
                private standardService: StandardService,
                private staffService: StaffService) {}

    ngOnInit() {
      this.userContext = this.authenticationService.getUserContext();
      this.schoolInfoId = this.userContext.currentAcademicSession.schoolInfo.id;
    }

    setInitialValues() {
      this.dataSource = null;
      this.standardCourseTeachersObj = [];
      this.teachersWithMasterSubject = {};
      this.allTeachersForStandard = [];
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
        this.requestDataFromMultipleSources().subscribe(responseList => {
          this.updateCourseTeacher(responseList[0]);
          this.updateCourses(responseList[1]);
          this.allTeachersForStandard = JSON.parse(JSON.stringify(responseList[2]));
          this.updateTeachers(responseList[2]);
          // console.log(this.standardCourseTeachersObj);
          // console.log(this.teachersWithMasterSubject);
        });
      }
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
          if (!this.standardCourseTeachersObj[courseObj.course.id]) {
            this.standardCourseTeachersObj[courseObj.course.id] = [];
          }
          this.standardCourseTeachersObj[courseObj.course.id].push({
              teacher: courseObj.teacher,
              courseTeacherId: courseObj.id
            }
          );
        }
      }
    }

    updateCourses(data) {
      this.subjectService.getCoursesBySchoolInfoAndGrade(this.schoolInfoId, this.grade).subscribe((data) => {
        // console.log(data);
        this.courses = data;
        for (const course of this.courses) {
          if (!course.assigned) {
            course.assigned = [];
            course.edit = true;
            /*contains objects of teacherId: courseTeacherId*/
            course.courseObj = [];
          }
          if (this.standardCourseTeachersObj[course.id] && this.standardCourseTeachersObj[course.id].length > 0) {
            for (const standardCourseTeacher of this.standardCourseTeachersObj[course.id]) {
              course.assigned.push(standardCourseTeacher.teacher.id);
              const courseObj = {};
              courseObj[standardCourseTeacher.teacher.id] = standardCourseTeacher.courseTeacherId;
              course.courseObj.push(courseObj);
            }
            course.assigned = this.standardCourseTeachersObj[course.id].map((obj) => obj.teacher.id);
            course.edit = false;
          }
        }
        console.log(this.courses);
        this.dataSource = new MatTableDataSource(this.courses);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
      }, (error) => {
        console.log(error);
      });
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

    getTeacherNamesFromIds(assignedTeachers) {
      const teacherNames = [];
      for (const assignedTeacherId of assignedTeachers) {
        for (const teacher of this.allTeachersForStandard) {
          if (teacher.staff.id === assignedTeacherId) {
            teacherNames.push(
              teacher.staff.firstName + ' '  +
              (teacher.staff.middleName ? teacher.staff.middleName : '') +  ' ' +
              teacher.staff.lastName);
            break;
          }
        }
      }
      return teacherNames;
    }

    saveCourseTeacher(row) {
      row.edit = false;
      console.log(row);
      const courseTeachers = [];
      for (const teachers of row.assigned) {

      }
    }

    /*This will return ADD, DELETE course teacher objects*/
    getCourseAddOrDeleteObjects(selectedTeachers, courseId) {
      const addCourses = [];
      const deleteCourses = [];
      if (this.standardCourseTeachersObj[courseId]) {
        for (const courseTeacherObj of this.standardCourseTeachersObj[courseId]) {
          if (selectedTeachers.includes(courseTeacherObj.teacher.id)) {

          }
        }
      }
      }

}
