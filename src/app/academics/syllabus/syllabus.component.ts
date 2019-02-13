import { Component, OnInit } from '@angular/core';
import {ToastrService} from 'ngx-toastr';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {SyllabusService} from '../../_service/syllabus.service';

@Component({
  selector: 'app-syllabus',
  templateUrl: './syllabus.component.html',
  styleUrls: ['./syllabus.component.scss']
})
export class SyllabusComponent implements OnInit {
  grade;
  uc;
  schoolInfoId;
  standardId;
  roles = [];
  isAdmin;
  staffStandards = [];
  courseList = [];
  selectedCourse;
  courseContent = [];

  constructor(private syllabusService: SyllabusService,
              private toastr: ToastrService,
              private authService: AuthenticationService,
              private router: Router) {}

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = this.uc.currentUser.staffDTO.schoolInfo.id;
      this.roles = this.uc.currentUser.authorities;
      this.isAdmin = this.roles.indexOf('ROLE_ADMIN') !== -1;
      this.staffStandards = this.uc.staffStandards;
    }
  }

  changeClass($event) {
    this.grade = $event;
    this.syllabusService.getCoursesBySchoolInfoIdandGrade(this.grade).subscribe(courses => {
      this.courseList = courses;
    });
  }

  selectcourse($event, course) {
    this.selectedCourse = course;
    this.syllabusService.getCourseContentByCourseId(course.id).subscribe(courseContent => {
      this.courseContent = courseContent;
    });
  }

}
