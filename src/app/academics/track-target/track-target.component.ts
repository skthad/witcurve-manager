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
  standardList = [];
  subscriptionList = [];
  currentDate;

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.setStandardIdList();
    }
    this.currentDate = new Date();
    this.currentDate.setHours(0, 0, 0, 0);
  }

  setStandardIdList() {
    this.standardList = [];
    if (this.authoritiesService.isTeachingStaff()) {
      const standards  = this.uc.staffStandards.filter((staffStandard) => staffStandard.grade === this.grade);
      for (const standard of standards) {
        if (this.uc.standardCourseMap[standard.id].some((course) => course.id === this.selectedCourse.id)) {
         this.standardList.push(standard);
        }
      }
      this.addStandardsToColumn();
    } else {
      this.subscriptionList.push(
        this.globalService.getStandardListForSchoolInfo().subscribe((response: any[]) => {
          this.standardList = response.filter((standard) => standard.grade === this.grade);
          this.addStandardsToColumn();
        })
      );
    }
  }

  addStandardsToColumn() {
    this.displayedColumns = ['index', 'title', 'targetPeriod', 'targetDate'];
    for (const standard of this.standardList) {
      this.displayedColumns.push(standard.section);
    }
  }

  changeClass($event) {
    this.grade = $event;
    this.selectedCourse = undefined;
    this.subscriptionList.push(
      this.syllabusService.getCoursesBySchoolInfoIdandGrade(this.grade).subscribe(courses => {
        this.courseList = courses;
        if (this.authoritiesService.isTeachingStaff()) {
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
  this.setStandardIdList();
  this.subscriptionList.push(
    this.syllabusService.getCourseContentByCourseId(this.selectedCourse.id).subscribe(courseContent => {
      this.courseContentRaw = courseContent;
      this.modifyCC();
      this.populateTable();
    })
  );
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
      this.getDailyUpdatesForStandards().subscribe((responseList) => {
        const tableData = [];
        let dailyUpdates = [];
        for (const response of responseList) {
          dailyUpdates = dailyUpdates.concat(response ? response.content : []);
        }

        for (const topic of this.modifiedCC) {
          for (const subtopic of topic.children) {
            let targetDate;
            if (subtopic.targetDate) {
              targetDate = moment(subtopic.targetDate, 'YYYY-MM-DD');
            }
            // no need to check course as the courseContentId will be for the course only
            const taggedUpdates = dailyUpdates.filter((dailyUpdate) => dailyUpdate.courseContentIds
              && dailyUpdate.courseContentIds.indexOf(subtopic.id) > -1);

            const row = {
              index: subtopic.index,
              title: subtopic.contentName,
              targetPeriod: subtopic.targetPeriods || 'Not Set',
              targetDate: targetDate ? this.formatDate(targetDate) : 'Not Set',
              isPastDate: targetDate ? (moment(targetDate).isBefore(this.currentDate)) : true
            };
            for (const standard of this.standardList) {
              row[standard.section] = taggedUpdates.filter((update) => update.standardId === standard.id).length;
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

  getDailyUpdatesForStandards(): Observable<any[]> {
    const responseList = [];
    for (const standard of this.standardList) {
        responseList.push(this.staffService.getDailyUpdatesForStandardAndCourse(standard.id, this.selectedCourse.id));
    }
    return forkJoin(responseList);
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }

}
