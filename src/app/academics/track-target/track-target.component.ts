import {Component, OnDestroy, OnInit} from '@angular/core';
import {SyllabusService} from '../../_service/syllabus.service';
import {AuthenticationService} from '../../_service/auth.service';
import {SubjectService} from '../../_service/subject.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';

import * as moment from 'moment';
import {GlobalService} from '../../_service/global.service';
import {forkJoin, Observable} from 'rxjs';
import {StaffService} from '../../_service/staff.service';
import {AuthoritiesService} from '../../_service/authorities.service';

@Component({
  selector: 'app-track-target',
  templateUrl: './track-target.component.html',
  styleUrls: ['./track-target.component.scss']
})
export class TrackTargetComponent implements OnInit, OnDestroy {

  constructor(private syllabusService: SyllabusService,
              private authService: AuthenticationService,
              private authoritiesService: AuthoritiesService,
              private subjectService: SubjectService,
              private router: Router,
              private globalService: GlobalService,
              private staffService: StaffService,
              private toastr: ToastrService) { }

  displayedColumns: string[] = ['index', 'title', 'targetPeriod', 'targetDate'];
  dataSource = [];

  uc;
  grade;
  courseList = [];
  selectedCourse;
  courseContentRaw = [];
  modifiedCC = [];
  standardList;
  staffStandardsForCourse;
  subscriptionList = [];
  currentDate;
  staffId;

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    if (!this.uc) {
      this.router.navigate(['/']);
    } else if (this.uc.currentUser.type === 'TEACHING_STAFF') {
      this.staffId = this.uc.currentUser.staffDTO.id;
    }
    this.currentDate = new Date();
    this.currentDate.setHours(0, 0, 0, 0);
  }

  setStandardList(availableStandards) {
    this.standardList = [];
    this.displayedColumns = ['index', 'title', 'targetPeriod', 'targetDate'];
    if (this.staffId) {
      for (const standard of this.staffStandardsForCourse) {
        this.displayedColumns.push(standard.section);
        this.standardList.push(standard.section);
      }
    } else {
      for (const standard of availableStandards) {
        this.displayedColumns.push(standard);
        this.standardList.push(standard);
      }
    }
  }

  changeClass($event) {
    this.grade = $event;
    this.selectedCourse = undefined;
    this.subscriptionList.push(
      this.syllabusService.getCoursesBySchoolInfoIdandGrade(this.grade).subscribe(courses => {
        this.courseList = courses;
        if (this.staffId) {
          const staffCourse = this.uc.standardCourseMap;
          this.courseList = this.courseList.filter((course) => {
            // tslint:disable-next-line:forin
            for (const key in staffCourse) {
              for (const cr of staffCourse[key]) {
                if (cr.id === course.id) {
                  return true;
                }
              }
            }
          });
        }
      })
    );
  }

  onCourseChange($event, course) {
    this.selectedCourse = course;

    if (this.staffId) {
      this.staffStandardsForCourse = [];
      const standards  = this.uc.staffStandards.filter((staffStandard) => staffStandard.grade === this.grade);
      for (const standard of standards) {
        if (this.uc.standardCourseMap[standard.id].some((c) => c.id === this.selectedCourse.id)) {
          this.staffStandardsForCourse.push(standard);
        }
      }
    }

    this.populateTable();
  }


  modifyCC() {
    this.modifiedCC = [];
    if (this.courseContentRaw.length > 0) {
      let co = this.courseContentRaw[0].index;
      const contentDs = [];
      let ind = 0;
      contentDs.push({parent: this.courseContentRaw[0], children: [], showChildren: false});
      for (const cc of this.courseContentRaw) {
        if (cc.index.split('.')[0] === co && cc.parentContentId) {
          contentDs[ind].children.push(cc);
        } else if (cc.index.split('.')[0] !== co) {
          ind++;
          contentDs.push({parent: cc, children: []});
          co = cc.index;
        }
      }

      let index2 = 0;
      for (const topic of contentDs) {
        const children = topic.children;
        contentDs[index2].chidren = children.sort((a, b) =>  a.contentOrder - b.contentOrder);
        index2++;
      }

      this.modifiedCC = contentDs.sort((a, b) =>  parseFloat(a.parent.index) - parseFloat(b.parent.index));
    }
  }

  populateTable() {
    this.ngOnDestroy();
    this.dataSource = [];
    this.subscriptionList.push(
      this.staffService.getCourseTrackByCourse(this.selectedCourse.id, this.staffId).subscribe((r) => {
        const tableData = [];
        this.courseContentRaw = r.content;
        this.setStandardList(Object.keys(r.sectionTopicCountMap));
        this.modifyCC();

        for (const topic of this.modifiedCC) {
          for (const subtopic of topic.children) {
            let targetDate;
            if (subtopic.targetDate) {
              targetDate = moment(subtopic.targetDate, 'YYYY-MM-DD');
            }
            const row = {
              index: subtopic.index,
              title: subtopic.contentName,
              targetPeriod: subtopic.targetPeriods || 'Not Set',
              targetDate: targetDate ? this.formatDate(targetDate) : 'Not Set',
              isPastDate: targetDate ? (moment(targetDate).isBefore(this.currentDate)) : true
            };

            for (const standard of this.standardList) {
              row[standard] = r.sectionTopicCountMap[standard][subtopic.index];
            }
            tableData.push(row);
          }
        }

        this.dataSource = tableData;
      })
    );
  }

  formatDate(date) {
    return moment(date).format('DD/MM/YYYY');
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }

}
