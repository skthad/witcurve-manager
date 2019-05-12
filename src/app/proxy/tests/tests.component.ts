import {Component, OnInit} from '@angular/core';
import { forkJoin, Observable } from 'rxjs';
import { StaffService } from '../../_service/staff.service';
import { ToastrService } from 'ngx-toastr';
import { AuthenticationService } from '../../_service/auth.service';
import { Router } from '@angular/router';
import { SyllabusService } from '../../_service/syllabus.service';
import { StudentService } from '../../_service/student.service';
import * as moment from 'moment';

@Component({
  selector: 'app-tests',
  templateUrl: './tests.component.html',
  styleUrls: ['./tests.scss'],
})
export class TestsComponent implements OnInit {
  userContext;
  schoolInfoId;
  grade;
  standardId;
  testsData = [{
    status: 'upcoming',
    statusLabel: 'Upcoming',
    description: 'testing',
    syllabus: [{
      heading: '1.1',
      desc: 'sydgajs djsadasgdjas gd'
    }, {
      heading: '1.2',
      desc: 'gfdgfdg djsadasgdjas gd'
    }]
  }];
  courseTestDataObj = {};
  courseList = [];
  selectedCourse;
  testsType = 'ALL';
  showAddEditTest = false;
  showMarks = false;
  staffId;
  studentsData = [];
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

  constructor(private authenticationService: AuthenticationService,
              private router: Router,
              private studentService: StudentService,
              private staffService: StaffService,
              private syllabusService: SyllabusService) {}

  ngOnInit(): void {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.staffId = this.userContext.currentUser.id;
      const startDate = moment(new Date(this.userContext.currentSessionStartDate)).format('YYYY-MM-DD');
      const endDate = moment(this.userContext.currentSessionEndDate).format('YYYY-MM-DD');
      this.staffService.getAllTestsForStaffOnGivenDateRange(this.staffId, startDate, endDate).subscribe((data) => {
        data.forEach((testData) => {
          const courseId = testData.scd.courseTeacher.course.id;
          if (!this.courseTestDataObj[courseId]) {
            this.courseTestDataObj[courseId] = [];
          }
          this.courseTestDataObj[courseId].push(testData);
        })
      })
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
    // this.selectedCourse
    this.testsData = this.courseTestDataObj[this.selectedCourse.id];
    console.log(this.testsData);
  }

  testsTypeChanged() {

  }

  showSelectedTest() {
    this.showMarks = false;
    this.showAddEditTest = true;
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
}
