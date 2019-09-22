import {Component, Inject, OnInit, Pipe, PipeTransform, ViewEncapsulation} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {ExamService} from '../../../_service/exam.service';
import {GlobalService} from '../../../_service/global.service';
import {ToastrService} from 'ngx-toastr';
import {StaffService} from '../../../_service/staff.service';
import {SettingsService} from '../../../_service/settings.service';
import {forkJoin} from 'rxjs';
import {DomSanitizer} from '@angular/platform-browser';

@Component({
  selector: 'app-settings-preview-report-card-dialog',
  templateUrl: './settings-preview-report-card-dialog.component.html',
  styleUrls: ['../report-card.scss', './settings-preview-report-card-dialog.scss'],
  encapsulation: ViewEncapsulation.None
})
export class SettingsPreviewReportCardDialogComponent implements OnInit {
  userContext;
  schoolId;
  examOrTest;
  examOrTestId;
  isExam = false;
  reportHtml = '';
  reportData = {
    'studentName': 'XXXXX XXXX XXXXXX',
    'standard': 'XX-X',
    'admissionId': 'XXXXXXX',
    'rollNo': 'XX',
    'examName': '',
    'schoolName': '',
    'showHeader': true,
    'attendance': '25/30',
    'remarks': 'XXXXXX XXXXX XXXXXXX XXXXX XXXXXXX',
  };
  examOrTestGrades = [];
  availableGradesForMarks = [];
  instituteLogo;

  constructor(
    public dialogRef: MatDialogRef<SettingsPreviewReportCardDialogComponent>,
    private toastr: ToastrService,
    private examService: ExamService,
    private staffService: StaffService,
    private settingsService: SettingsService,
    private globalService: GlobalService,
    private sanitizer: DomSanitizer,
    @Inject(MAT_DIALOG_DATA) public data: any) {}

  ngOnInit() {
    this.examOrTest = this.data.examOrTest;
    this.examOrTestGrades = this.examOrTest.grades;
    this.isExam = this.data.isExam;
    this.userContext = this.data.userContext;
    this.examOrTestId = this.isExam ? this.examOrTest.id : this.examOrTest.testBindingId;
    this.schoolId = this.userContext['currentAcademicSession'].schoolInfo.school.id;

    if (this.examOrTestGrades && this.examOrTestGrades.length > 0) {
      this.reportData.schoolName = this.userContext['currentAcademicSession'].schoolInfo.school.name;
      this.reportData[this.isExam ? 'examName' : 'testName'] = this.examOrTest.name;
    }

    this.getReportCardDetails();
  }

  getReportCardDetails() {
    const requests = [
      this.settingsService.getConfigSettingsForSchoolByTypes(this.schoolId, 'GRADING_SCALE'),
      this.settingsService.getConfigSettingsForSchoolByTypes(this.schoolId, 'GRADING_SCALE_COLOR')
    ];
    if (!this.isExam) {
      requests.push(this.staffService.getReportCardDesignByPeriodicTest(this.examOrTestId));
      requests.push(this.settingsService.getPeriodicTestEventsByBindingId(this.examOrTestId));
    } else {
      requests.push(this.examService.getReportCardDesignByGradeAndExam('', this.examOrTestId));
      requests.push(this.examService.getExamCourseDetailsByExamId(this.examOrTestId));
    }
    forkJoin(requests).subscribe((res) => {
      this.updateReportDetailsDefiningGrades(res[0]);
      this.updateReportDetailsColorsForGrades(res[1]);
      this.updateReportSubjects(res[3]);
      this.updateReportDetailsMarksAndGrades(res[2]);
      this.getReportCardHtmlTemplate();
    });
  }

  getReportCardHtmlTemplate() {
    const instituteLogoAttachment = this.userContext['currentAcademicSession'].schoolInfo.school.institute.instituteLogo;
    if (instituteLogoAttachment) {
      this.globalService.downloadAttachment(instituteLogoAttachment.id).subscribe((file) => {
        this.reportData['logoLink'] =
          this.sanitizer.bypassSecurityTrustResourceUrl(window.URL.createObjectURL(file))['changingThisBreaksApplicationSecurity'];
        this.settingsService.getReportCardHtmlTemplate(this.reportData).subscribe((res) => {
          this.reportHtml = res.replace('{{report}}', JSON.stringify(this.reportData));
        }, err => {
          console.log(err);
        });
      });
    }
  }

  updateReportSubjects(data) {
    this.reportData['subjectsArray'] = [];
    for (const d of data) {
      const masterSubject = d.course.masterSubject;
      if (!this.reportData['subjectsArray'].includes(masterSubject)) {
        this.reportData['subjectsArray'].push(masterSubject);
      }
    }
  }

  updateReportDetailsMarksAndGrades(data) {
    this.reportData['marksAndGrades'] = {};
    const subjectsArray = this.reportData['subjectsArray'];
    for (const d of data) {
      if (d.fieldType === 'MANUAL_ENTRY' || d.fieldType === 'MAIN' || d.fieldType === 'TOTAL') {
        this.reportData['marksAndGrades'][d.name] = {
          marks: {},
          grade: {},
          'showGrade': d.showGradesOnly,
          'showMarks': d.showMarksOnly
        };
        for (const sub of subjectsArray) {
          this.reportData['marksAndGrades'][d.name]['marks'][sub] = 'XX';
          // setting random grade;
          const g = this.availableGradesForMarks[Math.floor(Math.random() * this.availableGradesForMarks.length)];
          this.reportData['marksAndGrades'][d.name]['grade'][sub] = g;
        }
      } else if (d.fieldType === 'ATTENDANCE') {
        this.reportData['showAttendance'] = d.selected;
      } else if (d.fieldType === 'REMARKS') {
        this.reportData['showRemarks'] = d.selected;
      }
    }
  }

  updateReportDetailsColorsForGrades(data) {
    if (!this.reportData['colorForGrades']) {
      this.reportData['colorForGrades'] = {};
    }
    for (const d of data) {
      this.reportData['colorForGrades'][d.displayFieldName] = d.fieldValue;
    }
  }

  updateReportDetailsDefiningGrades(data) {
    this.availableGradesForMarks = [];
    if (!this.reportData['definingGrades']) {
      this.reportData['definingGrades'] = {};
    }
    let prevValue = 100;
    for (const d of data) {
      if (!this.availableGradesForMarks.includes(d.displayFieldName)) {
        this.availableGradesForMarks.push(d.displayFieldName);
      }
      this.reportData['definingGrades'][d.displayFieldName] = `${d.fieldValue} - ${prevValue}`;
      prevValue = d.fieldValue - 1;
    }
  }

  onCancelClick(): void {
    this.dialogRef.close();
  }

}

@Pipe({ name: 'styleInnerPipe'})
export class StyleInnerHtmlPipe implements PipeTransform  {
  constructor(private sanitized: DomSanitizer) {}
  transform(value) {
    return this.sanitized.bypassSecurityTrustHtml(value);
  }
}
