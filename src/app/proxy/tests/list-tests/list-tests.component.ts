import { Component, OnInit } from '@angular/core';
import { AuthenticationService } from '../../../_service/auth.service';
import { Router } from '@angular/router';
import { StudentService } from '../../../_service/student.service';
import { StaffService } from '../../../_service/staff.service';
import { SyllabusService } from '../../../_service/syllabus.service';
import { forkJoin, Observable } from 'rxjs';
import * as moment from 'moment';

@Component({
  selector: 'app-list-tests',
  templateUrl: './list-tests.component.html',
  styleUrls: ['../tests.scss'],
})
export class ListTestsComponent  implements OnInit {
  userContext;
  schoolInfoId;
  grade;
  standardId;
  testsData = [];
  courseList = [];
  selectedCourse;
  testsType = 'ALL';
  showAddEditTest = false;
  showMarks = false;
  staffId;
  studentsData = [];
  startDate;
  endDate;
  selectedTest = {
    status: 'upcoming',
    statusLabel: 'Upcoming',
    date: '21 Jan, 2019',
    description: 'Test description',
    syllabus: [{
      heading: '1.1',
      desc: 'Syllabus 1'
    }, {
      heading: '1.2',
      desc: 'Syllabus 2'
    }]
  }
  hasCourseTeacher = false;

  constructor(private authenticationService: AuthenticationService,
              private router: Router,
              private studentService: StudentService,
              private staffService: StaffService,
              private syllabusService: SyllabusService) {
  }

  ngOnInit(): void {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.staffId = this.userContext.currentUser.id;
      this.startDate = moment(new Date(this.userContext.currentSessionStartDate)).format('YYYY-MM-DD');
      this.endDate = moment(this.userContext.currentSessionEndDate).format('YYYY-MM-DD');
    }
  }

  changeClass($event) {
    this.grade = $event;
    this.standardId = null;
    this.setInitialValues();
    this.courseList = [];
    this.syllabusService.getCoursesBySchoolInfoIdandGrade(this.grade).subscribe(courses => {
      this.courseList = courses;
    });
  }

  sectionChanged($event) {
    this.standardId = $event;
    this.setInitialValues();
  }

  setInitialValues() {
    this.selectedCourse = null;
  }

  courseChanged() {
    this.staffService.getTestsForStandardAndCourseInDateRange(this.standardId, this.selectedCourse.id, this.startDate, this.endDate).subscribe((data) => {
      console.log(data);
      this.testsData = data;
      this.hasCourseTeacher = true;
    },
      error => {
        this.testsData = [];
        this.hasCourseTeacher = false;
      })
  }

  testsTypeChanged() {

  }

  showSelectedTest(test) {
    this.staffService.getCourseContentsByEvent(test.id).subscribe((data) => {
      this.showMarks = false;
      this.showAddEditTest = true;
    })
  }

  cancelSaveMarks() {
    this.showAddEditTest = false;
    this.showMarks = false;
  }

  showStudents() {
    this.studentsData = [];
    this.showAddEditTest = false;
    this.showMarks = true;
    this.requestDataFromMultipleSources().subscribe(responseList => {
      this.studentsData = responseList[0];
    });
  }

  requestDataFromMultipleSources(): Observable<any[]> {
    const response1 = this.studentService.getStudentByStandardId(this.standardId);
    return forkJoin([response1]);
  }

  navigateToCreateTest() {
    this.router.navigate(['/proxy/tests/create'], {queryParams: {standardId: this.standardId, courseId: this.selectedCourse.id}});
  }
}
