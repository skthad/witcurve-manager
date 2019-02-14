import { Component, OnInit } from '@angular/core';
import {ToastrService} from 'ngx-toastr';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {SyllabusService} from '../../_service/syllabus.service';
import {animate, style, transition, trigger} from '@angular/animations';

@Component({
  selector: 'app-syllabus',
  animations: [
    trigger(
      'enterAnimation', [
        transition(':enter', [
          style({transform: 'translateX(100%)', opacity: 0}),
          animate('500ms', style({transform: 'translateX(0)', opacity: 1}))
        ]),
        transition(':leave', [
          style({transform: 'translateX(0)', opacity: 1}),
          animate('500ms', style({transform: 'translateX(100%)', opacity: 0}))
        ])
      ]
    )
  ],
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
  courseContentRaw = [];
  modifiedCC = [];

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
      this.courseContentRaw = courseContent;
      this.modifyCC();
    });
  }

  modifyCC() {
    this.modifiedCC = [];
    if (this.courseContentRaw.length > 0) {
      let co = this.courseContentRaw[0].index;
      const contentDs = [];
      let ind = 0;
      contentDs.push({parent: this.courseContentRaw[0], children: [], showChildren: false});
      for (const cc of this.courseContentRaw) {
        if (cc.index.charAt(0) === co && cc.parentContentId) {
          contentDs[ind].children.push(cc);
        } else if (cc.index.charAt(0) !== co) {
          ind++;
          contentDs.push({parent: cc, children: []});
          co = cc.index;
        }
      }

      this.modifiedCC = contentDs;
    }
  }

  toggleChildren(cont) {
    cont.showChildren = !cont.showChildren;
  }

}
