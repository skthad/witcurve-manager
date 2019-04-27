import {Component, OnInit} from '@angular/core';
import { forkJoin, Observable } from 'rxjs';
import { StaffService } from '../../_service/staff.service';
import { ToastrService } from 'ngx-toastr';
import { AuthenticationService } from '../../_service/auth.service';
import { Router } from '@angular/router';
import { SyllabusService } from '../../_service/syllabus.service';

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

  constructor(private authenticationService: AuthenticationService,
              private router: Router,
              private syllabusService: SyllabusService) {}

  ngOnInit(): void {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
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
}
