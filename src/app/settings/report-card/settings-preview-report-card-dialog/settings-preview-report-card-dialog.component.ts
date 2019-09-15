import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {ExamService} from '../../../_service/exam.service';
import {GlobalService} from '../../../_service/global.service';
import {ToastrService} from 'ngx-toastr';
import {StaffService} from '../../../_service/staff.service';
import {SettingsService} from '../../../_service/settings.service';
import {forkJoin} from 'rxjs';

@Component({
  selector: 'app-settings-preview-report-card-dialog',
  templateUrl: './settings-preview-report-card-dialog.component.html',
  styleUrls: ['../report-card.scss']
})
export class SettingsPreviewReportCardDialogComponent implements OnInit {
  userContext;
  schoolId;
  examOrTest;
  examOrTestId;
  isExam = false;
  reportData = {
    'studentName': 'XXXXX XXXX XXXXXX',
    'standard': 'XX-X',
    'admissionId': 'XXXXXXX',
    'rollNo': '00',
    'examName': '',
    'schoolName': '',
    'showHeader': true,
    'logoLink': 'http://rise.witcurve-app.com/assets/images/login-logo/1001-login-logo.png', //
    'showAttendance': true, //
    'attendance': '25/30',
    'showRemarks': true, //
    'remarks': 'Class Teacher Remarks',
    'subjectsArray': ['Telugu', 'Hindi', 'Maths', 'Science', 'Social Studies'], //
    'marksAndGrades': {
      'Notebook Marks': {
        'marks': {
          'Telugu': 0,
          'Social Studies': 40,
          'Science': 50,
          'Hindi': 10,
          'Maths': 10
        },
        'grade': {
          'Telugu': 'E',
          'Social Studies': 'A',
          'Maths': 'B',
          'Science': 'D',
          'Hindi': 'C'
        },
        'showGrade': true,
        'showMarks': false
      },
      'Subject Enrichment': {
        'marks': {
          'Telugu': 0,
          'Social Studies': 30,
          'Science': 30,
          'Hindi': 10,
          'Maths': 10
        },
        'grade': {
          'Telugu': 'E',
          'Social Studies': 'A',
          'Science': 'D',
          'Hindi': 'B',
          'Maths': 'C'
        },
        'showGrade': true,
        'showMarks': true
      },
      'Periodic Test': {
        'marks': {
          'Telugu': 0,
          'Social Studies': 30,
          'Science': 30,
          'Hindi': 0,
          'Maths': 10
        },
        'grade': {
          'Telugu': 'F',
          'Social Studies': 'A',
          'Science': 'B',
          'Hindi': 'D',
          'Maths': 'C'
        },
        'showGrade': true,
        'showMarks': true
      },
      'Total': {
        'marks': {
          'Telugu': 0,
          'Social Studies': 30,
          'Science': 30,
          'Hindi': 10,
          'Maths': 10
        },
        'grade': {
          'Telugu': 'F',
          'Social Studies': 'A',
          'Science': 'A',
          'Hindi': 'C',
          'Maths': 'E'
        },
        'showGrade': true,
        'showMarks': true
      }
    }
  };
  examOrTestGrades = [];
  availableGradesForMarks = [];

  constructor(
    public dialogRef: MatDialogRef<SettingsPreviewReportCardDialogComponent>,
    private toastr: ToastrService,
    private examService: ExamService,
    private staffService: StaffService,
    private settingsService: SettingsService,
    private globalService: GlobalService,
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
      this.examService.getReportCardDesignByExam(this.examOrTestId),
      this.examService.getExamCourseDetailsByExamId(this.examOrTestId),
    ];
    if (!this.isExam) {
      requests[0] = this.staffService.getReportCardDesignByPeriodicTest(this.examOrTestId);
      requests[1] = this.settingsService.getPeriodicTestEventsByBindingId(this.examOrTestId);
    }
    requests.push(
      this.settingsService.getConfigSettingsForSchoolByTypes(this.schoolId, 'GRADING_SCALE'),
      this.settingsService.getConfigSettingsForSchoolByTypes(this.schoolId, 'GRADING_SCALE_COLOR')
    );
    forkJoin(requests).subscribe((res) => {
      console.log(res);
      this.updateReportDetailsDefiningGrades(res[2]);
      this.updateReportDetailsColorsForGrades(res[3]);
      this.updateReportSubjects(res[1]);
    });
  }

  updateReportDetailsMarksAndGrades(data) {
    // @ts-ignore
    this.reportData['marksAndGrades'] = {};
    for (const d of data) {
      if (d.fieldValue === 'MANUAL_ENTRY' || d.fieldValue === 'MAIN' || d.fieldValue === 'TOTAL') {

      }
    }
  }

  updateReportSubjects(data) {
    console.log(data);
    this.reportData.subjectsArray = [];
    for (const d of data) {
      const masterSubject = d.course.masterSubject;
      if (!this.reportData.subjectsArray.includes(masterSubject)) {
        this.reportData.subjectsArray.push(masterSubject);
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
    for (const d of data) {
      if (!this.availableGradesForMarks.includes(d.displayFieldName)) {
        this.availableGradesForMarks.push(d.displayFieldName);
      }
      this.reportData['definingGrades'][d.displayFieldName] = d.fieldValue;
    }
  }

  showPreview() {
    if (this.examOrTest) {

    }
  }

  onCancelClick(): void {
    this.dialogRef.close();
  }

}
