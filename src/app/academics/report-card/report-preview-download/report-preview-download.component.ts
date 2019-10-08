import {Component, OnDestroy, OnInit} from '@angular/core';
import {ExamService} from '../../../_service/exam.service';
import {AuthenticationService} from '../../../_service/auth.service';
import {ActivatedRoute, Router} from '@angular/router';
import {GlobalService} from '../../../_service/global.service';
import {ReportCardService} from '../../../_service/report-card.service';
import {AuthoritiesService} from '../../../_service/authorities.service';
import {ToastrService} from 'ngx-toastr';

@Component({
  selector: 'app-report-preview-download',
  templateUrl: './report-preview-download.component.html',
  styleUrls: ['./report-preview-download.component.scss']
})
export class ReportPreviewDownloadComponent implements OnInit, OnDestroy {


  exam;
  grade;
  standardList;
  previewStandardId;
  userContext;
  reportCard;
  showPreview;
  schoolInfoId;
  standardReportList;
  isTeachingStaff;
  staffClassTeacherGrades;
  availableGrades;
  subscriptionList = [];

  constructor(private router: Router,
              private route: ActivatedRoute,
              private authenticationService: AuthenticationService,
              private examService: ExamService,
              private globalService: GlobalService,
              private authoritiesService: AuthoritiesService,
              private reportCardService: ReportCardService,
              private toastr: ToastrService) { }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.isTeachingStaff = this.userContext.currentUser.type === 'TEACHING_STAFF';
      this.staffClassTeacherGrades = this.authoritiesService.gradesWhereClassTeacher();
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      const examId = this.route.snapshot.queryParamMap.get('examId');
      this.getExam(examId);
      this.getStandardReportList(examId);
    }
  }

  getExam(examId) {
    this.subscriptionList.push(
      this.examService.getExamById(examId).subscribe(res => {
        this.exam = res;

        if (this.isTeachingStaff) {
          this.availableGrades = this.staffClassTeacherGrades;
        } else {
          this.availableGrades = this.exam.reportCardGrades;
        }
      }, error => {
        this.toastr.error(error, 'Error', {closeButton: true});
      })
    );
  }

  onGradeChange() {
    this.getStandardList();
    this.getReportCard();
  }

  getReportCard() {
    this.subscriptionList.push(
      this.reportCardService.getReportCardByExamAndGrade(this.exam.id, this.grade).subscribe(res => {
        this.reportCard = res[0];
      }, error => {
        this.toastr.error(error, 'Error', {closeButton: true});
      })
    );
  }

  getStandardList() {
    if (!this.isTeachingStaff) {
      this.subscriptionList.push(
        this.globalService.getStandardListForSchoolInfo().subscribe(res => {
          this.standardList = res.filter(standard => standard.grade === this.grade);
        }, error => {
          this.toastr.error(error, 'Error', {closeButton: true});
        })
      );
    } else {
      this.standardList = this.authoritiesService.standardsWhereClassTeacherForGrade(this.grade);
    }
  }

  getStandardReportList(examId) {
    this.subscriptionList.push(
      this.reportCardService.getStandardReportByExamId(examId).subscribe(res => {
        this.standardReportList = res;
      })
    );
  }

  downloadWithHeader(standard) {
    if (this.isSuccess(standard)) {
      const attachmentId = this.getStandardReport(standard).withHeader.id;
      this.globalService.downloadFile(`${standard.grade}_${standard.section}_with_header.pdf`, attachmentId);
    }
  }

  downloadWithoutHeader(standard) {
    if (this.isSuccess(standard)) {
      const attachmentId = this.getStandardReport(standard).withOutHeader.id;
      this.globalService.downloadFile(`${standard.grade}_${standard.section}_without_header.pdf`, attachmentId);
    }
  }

  getStatus(standard) {
    const standardReport = this.getStandardReport(standard);
    if (standardReport) {
      return standardReport.status;
    }
  }

  getStandardReport(standard) {
    return this.standardReportList.find(res => res.standardId === standard.id);
  }

  doesNotExist(standard) {
    return !this.getStatus(standard);
  }

  isInProcess(standard) {
    return this.getStatus(standard) === 'IN_PROCESS';
  }

  isSuccess(standard) {
    return this.getStatus(standard) === 'SUCCESS';
  }

  isFailed(standard) {
    return this.getStatus(standard) === 'FAILED';
  }

  generate(standard) {
    this.subscriptionList.push(
      this.reportCardService.generateStandardReport(this.reportCard.id, standard.id).subscribe(res => {
        this.getStandardReportList(this.exam.id);
      }, error => {
        this.toastr.error(error, 'Error', {closeButton: true});
      })
    );
  }

  preview(standard) {
    this.showPreview = true;
    this.previewStandardId = standard.id;
  }

  cancelPreview() {
    this.showPreview = false;
    this.previewStandardId = null;
  }

  ngOnDestroy(): void {
    this.subscriptionList.forEach(s => s.unsubscribe());
    this.subscriptionList = [];
  }
}
