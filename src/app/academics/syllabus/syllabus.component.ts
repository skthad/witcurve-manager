import { Component, OnInit } from '@angular/core';
import {StudentService} from '../../_service/student.service';
import {ToastrService} from 'ngx-toastr';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';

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
  constructor(private studentService: StudentService,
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
    this.standardId = null;
  }

  gradeChanged(val) {
    this.standardId = null;
    this.standardId = val;
    if (this.standardId) {
      // this.fetchLL();
    }
  }

  sectionChanged($event) {
    this.standardId = null;
    this.standardId = $event;
    if (this.standardId) {
      // this.fetchLL();
    }
  }

}
