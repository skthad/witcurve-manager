import {Component, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {AuthenticationService} from '../../../_service/auth.service';
import {ExamService} from '../../../_service/exam.service';
import {ReportCardService} from '../../../_service/report-card.service';
import {ToastrService} from 'ngx-toastr';
import {forkJoin} from 'rxjs';
import {ReportCardDesignDialogComponent} from '../../exam/report-card-desgin-dialog/report-card-design-dialog.component';
import {MatDialog} from '@angular/material';
import {ReportCardPreviewComponent} from './report-card-preview/report-card-preview.component';

@Component({
  selector: 'app-report-card-settings',
  templateUrl: './report-card-settings.component.html',
  styleUrls: ['./report-card-settings.component.scss']
})
export class ReportCardSettingsComponent implements OnInit {

  subscriptionList = [];
  userContext;

  exam;
  grade;
  examList;
  examRcdListMap;
  schoolInfoId;

  reportCard;
  scholasticCourseForExam;
  nonScholasticCourseForExam;

  object;

  constructor(private router: Router,
              private route: ActivatedRoute,
              private authenticationService: AuthenticationService,
              private examService: ExamService,
              private reportCardService: ReportCardService,
              private toastr: ToastrService,
              private dialog: MatDialog) {
  }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      const examId = this.route.snapshot.queryParamMap.get('examId');
      this.getExam(examId);
    }
  }

  getExam(examId) {
    this.subscriptionList.push(
      this.examService.getExamById(examId).subscribe(res => {
        this.exam = res;
      })
    );
  }

  getExamList() {
    this.subscriptionList.push(
      this.examService.getAllExamsBySchoolInfoAndGrade(this.schoolInfoId, this.grade, this.userContext.currentSessionStartDate,
        this.exam.endDate, ['PUBLISHED']).subscribe(res => {
        this.examList = res['content'].sort((e1, e2) => e1.startDate.localeCompare(e2.startDate));
        this.getReportCardDesignFromExamList();
      })
    );
  }

  getCoursesForExam() {
    this.subscriptionList.push(
      forkJoin(
        this.reportCardService.getScholasticCourseForReportCard(this.exam.id, this.grade),
        this.reportCardService.getNonScholasticCourseForReportCard(this.exam.id, this.grade))
        .subscribe(([r1, r2]) => {
          this.scholasticCourseForExam = r1;
          this.nonScholasticCourseForExam = r2;
        })
    );
  }

  onGradeChange() {
    this.reportCardService.getReportCardByExamAndGrade(this.exam.id, this.grade).subscribe(res => {
      this.getCoursesForExam();
      this.getExamList();

      // @ts-ignore
      this.reportCard = res[0]; // assuming one for now
    });
  }

  getReportCardDesignFromExamList() {
    this.examRcdListMap = {};
    const requests = this.examList.map(exam => this.examService.getReportCardDesignByGradeAndExam(exam.id, this.grade));
    forkJoin(requests).subscribe((res: any[]) => {
      for (let i = 0; i < this.examList.length; i++) {
        this.examRcdListMap[this.examList[i].id] = res[i];
      }
      this.setupObject();
    });
  }

  get isValid() {
    let isValid = true;

    if (!this.object.title) {
      isValid = false;
      this.object.inValidTitle = true;
    } else {
      this.object.inValidTitle = false;
    }

    if (this.object.scholastic.selected) {

      const selectedCourses = this.object.scholastic.courses.filter(course => course.selected);
      if (!selectedCourses || selectedCourses.length === 0) {
        isValid = false;
        this.object.scholastic.courseNotSelected = true;
      } else {
        this.object.scholastic.courseNotSelected = false;
      }

      this.object.scholastic.exams.forEach(exam => {

        exam.entries.forEach(entry => {
          if (entry.selected) {

            // validate marks
            if (!entry.marks || entry.marks < 0) {
              entry.isMarksInValid = true;
              isValid = false;
            } else {
              entry.isMarksInValid = false;
            }

            if (!entry.showGrades && !entry.showMarks) {
              entry.isShowGradeMarksInvalid = true;
              isValid = false;
            } else {
              entry.isShowGradeMarksInvalid = false;
            }
          }

          const selectedEntries = this.allManualAndMainEntries.filter(e => e.selected);
          if (selectedEntries && selectedEntries.length === 0) {
            this.object.scholastic.noEntrySelected = true;
            isValid = false;
          } else {
            this.object.scholastic.noEntrySelected = false;
          }

        });
      });
    }

    if (this.object.nonScholastic.selected) {

      const selectedCourses = this.object.nonScholastic.courses.filter(course => course.selected);
      if (!selectedCourses || selectedCourses.length === 0) {
        isValid = false;
        this.object.nonScholastic.courseNotSelected = true;
      } else {
        this.object.nonScholastic.courseNotSelected = false;
      }

      const selectedEntries = this.object.nonScholastic.exams.filter(e => e.selected);
      if (!selectedEntries || selectedEntries.length === 0) {
        isValid = false;
        this.object.nonScholastic.noEntrySelected = true;
      } else {
        this.object.nonScholastic.noEntrySelected = false;
      }
    }

    return isValid;
  }

  createUpdateReportCard() {
    if (this.isValid) {
      this.reportCardService.createOrUpdateReportCard(this.reportCardToSave).subscribe(res => {
        // @ts-ignore
        this.reportCard = res;
        this.toastr.success('Report Card updated!', 'Success', {closeButton: true});
        this.setupObject();
      }, error => {
        this.toastr.error(error, 'Error', {closeButton: true});
      });
    } else {
      this.toastr.error('Invalid selection, please check and clear warning', 'Error', {closeButton: true});
    }
  }

  get reportCardToSave() {
    return {
      id: this.object.id,
      title: this.object.title,
      grade: this.grade,
      examId: this.exam.id,
      scholasticCourses: this.object.scholastic.courses.filter(course => course.selected).map(course => {
        return {
          id: course.id
        };
      }),
      scholasticDetails: this.allManualAndMainEntries.filter(entry => entry.selected).map(entry => {
        return {
          showGrades: entry.showGrades,
          showMarks: entry.showMarks,
          marksNormalisation: entry.marks,
          header: entry.header,
          reportCardDesignId: entry.id,
          scholasticOrder: entry.scholasticOrder,
        };
      }),
      nonScholasticCourses: this.object.nonScholastic.courses.filter(course => course.selected).map(course => {
        return {
          id: course.id
        };
      }),
      nonScholasticRcds: this.object.nonScholastic.exams.filter(entry => entry.selected).map(entry => {
        return {
          id: entry.rcdId,
        };
      }),
      nonScholasticHeaderMap: this.nonScholasticHeaderMap,
      showAttributes: this.object.showAttributes,
      showRemarks: this.object.showRemarks,
      showOverallMarks: this.object.showOverallMarks,
      showOverallGrade: this.object.showOverallGrade,
      showAttendance: this.object.showAttendance
    };
  }

  get allManualAndMainEntries() {
    let entries = [];
    let i = 1;
    this.object.scholastic.exams.forEach(exam => {
      exam.entries.forEach(entry => {
        entry.header = exam.title;
        entry.scholasticOrder = i++;
      });
      entries = entries.concat(exam.entries);
    });
    return entries;
  }

  get nonScholasticHeaderMap() {
    const entries = this.object.nonScholastic.exams.filter(entry => entry.selected);
    const result = {};
    entries.forEach(entry => result[entry.rcdId] = entry.title);
    return result;
  }

  getMainAndManualEntriesFromRcd(examId) {
    return this.examRcdListMap[examId].filter(rcd => ['MAIN', 'MANUAL_ENTRY', 'TOTAL'].indexOf(rcd.fieldType) > -1)
      .map(rcd => {
      return {...rcd, selected: false, order: rcd.fieldType === 'TOTAL' ? 1000 : rcd.order };
    }).sort((rcd1, rcd2) => rcd1.order - rcd2.order);
  }

  getRcdIdForNonScholastic(examId) {
    const entry = this.examRcdListMap[examId].find(rcd => rcd.fieldType === 'NON_SCHOLASTIC' && rcd.selected);
    return entry ? entry.id : undefined;
  }

  setupObject() {
    // @ts-ignore
    this.setupObjectCommon();
    if (this.reportCard) {

      this.object.title = this.reportCard.title;
      // report card already exists
      const selectedScholasticCoursesIds = this.reportCard.scholasticCourses.map(course => course.id);
      const selectedNonScholasticCoursesIds = this.reportCard.nonScholasticCourses.map(course => course.id);

      this.object.id = this.reportCard.id;

      this.object.scholastic.courses.forEach(course => {
        if (selectedScholasticCoursesIds.indexOf(course.id) > -1) {
          course['selected'] = true;
        }
      });

      if (this.object.nonScholastic.courses) {
        this.object.nonScholastic.courses.forEach(course => {
          if (selectedNonScholasticCoursesIds.indexOf(course.id) > -1) {
            course['selected'] = true;
          }
        });
      } else {
        this.object.nonScholastic.selected = false;
      }

      if (this.reportCard.scholasticDetails && this.reportCard.scholasticDetails.length > 0) {
        this.reportCard.scholasticDetails.forEach(detail => {
          this.object.scholastic.exams.forEach(exam => {
            const entry = exam.entries.find(e => detail.reportCardDesignId === e.id);
            if (entry) {
              entry['selected'] = true;
              entry['showGrades'] = detail.showGrades;
              entry['showMarks'] = detail.showMarks;
              entry['marks'] = detail.marksNormalisation;
              exam['title'] = detail.header;
              // entry['scholasticOrder'] = detail.scholasticOrder;
            }
          });
        });
      } else {
        this.object.scholastic.selected = false;
      }

      if (this.reportCard.nonScholasticRcds && this.reportCard.nonScholasticRcds.length > 0) {
        this.reportCard.nonScholasticRcds.forEach(detail => {
          const entry = this.object.nonScholastic.exams.find(e => detail.id === e.rcdId);
          entry['selected'] = true;
          entry['title'] = this.reportCard.nonScholasticHeaderMap[entry.rcdId];
        });
      } else {
        this.object.nonScholastic.selected = false;
      }

      this.object.showRemarks = this.reportCard.showRemarks;
      this.object.showAttributes = this.reportCard.showAttributes;
      this.object.showOverallMarks = this.reportCard.showOverallMarks;
      this.object.showOverallGrade = this.reportCard.showOverallGrade;
      this.object.showAttendance = this.reportCard.showAttendance;
    }

    this.updateMarks();
  }

  setupObjectCommon() {
    this.object = {};

    this.object = {
      id: undefined,
      title: undefined,
      scholastic: this.scholasticSection,
      nonScholastic: this.nonScholasticSection,
      showRemarks: false,
      showAttributes: false,
      showOverallMarks: false,
      showOverallGrade: false,
      showAttendance: false
    };
  }

  get scholasticSection() {
    const scholastic = {
      selected: true,
      courses: this.scholasticCourseForExam.slice(),
      exams: this.examList.map(exam => {
        return {
          name: exam.name,
          title: null,
          entries: this.getMainAndManualEntriesFromRcd(exam.id),
        };
      }),
      total: 0,
    };

    scholastic.exams = scholastic.exams.filter(exam => exam.entries && exam.entries.length > 0);
    return scholastic;
  }

  get nonScholasticSection() {
    const nonScholastic = {
      selected: true,
      courses: this.nonScholasticCourseForExam.slice(),
      exams: this.examList.filter(exam => this.getRcdIdForNonScholastic(exam.id)).map(exam => {
        return {
          name: exam.name,
          rcdId: this.getRcdIdForNonScholastic(exam.id),
          title: null,
          selected: false
        };
      }),
    };
    return nonScholastic;
  }

  get nonScholasticCoursesPresent() {
    return this.object.nonScholastic.courses && this.object.nonScholastic.courses.length > 0;
  }

  updateMarks() {
    let total = 0;
    this.object.scholastic.exams.forEach(exam => {
      exam.entries.forEach(entry => {
        if (entry.selected) {
          total += entry.marks;
        }
      });
    });
    this.object.scholastic.total = total;
  }

  preview() {
    const dialogRef = this.dialog.open(ReportCardPreviewComponent, {
      width: '1200px',
      data: {
        object: this.object,
        grade: this.grade
      }
    });
  }
}
