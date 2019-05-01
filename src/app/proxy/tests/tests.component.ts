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
    name: 'happy',
    description: 'testing sad dasdhasd sadasjd dbsa dasd asdashdkj sakdkjas dgasjdasgdkas dkashdkashdkjhaskdhkas dhkashdkjas dhkjashdkj',
    syllabus: [{
      heading: '1.1',
      desc: 'sydgajs djsadasgdjas gd'
    }, {
      heading: '1.2',
      desc: 'gfdgfdg djsadasgdjas gd'
    }]
  }];
  courseList = [];
  selectedCourse;
  showMarks = false;
  staffId;
  studentsData = [];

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
      console.log(this.userContext);
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.staffId = this.userContext.currentUser.id;
      const startDate = moment(new Date(this.userContext.currentSessionStartDate)).format('YYYY-MM-DD');
      const endDate = moment(this.userContext.currentSessionEndDate).format('YYYY-MM-DD');
      this.staffService.getAllTestsForStaffOnGivenDateRange(this.staffId, startDate, endDate).subscribe((data) => {
        console.log(data);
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
    this.selectedCourse;
  }

  showStudents() {
    this.studentsData = [];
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
