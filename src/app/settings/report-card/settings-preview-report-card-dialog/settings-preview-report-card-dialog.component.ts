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
    'studentName': 'Student Name',
    'standard': 'VI-A',
    'admissionId': 'xxxxxx',
    'rollNo': '00',
    'examName': 'xxxxxxxx',
    'schoolName': 'LEAD INDIA BHARAT RATNAS SCHOOL', //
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
    this.isExam = this.data.isExam;
    this.userContext = this.data.userContext;
    this.examOrTestId = this.isExam ? this.examOrTest.id : this.examOrTest.testBindingId;
    this.schoolId = this.userContext['currentAcademicSession'].schoolInfo.school.id;
    this.getReportCardDetails();
  }

  getReportCardDetails() {
    const requests = [this.examService.getReportCardDesignByExam(this.examOrTestId)];
    if (!this.isExam) {
      requests[0] = this.staffService.getReportCardDesignByPeriodicTest(this.examOrTestId);
    }
    requests.push(
      this.settingsService.getConfigSettingsForSchoolByTypes(this.schoolId, 'GRADING_SCALE'),
      this.settingsService.getConfigSettingsForSchoolByTypes(this.schoolId, 'GRADING_SCALE_COLOR')
    );
    forkJoin(requests).subscribe((res) => {
      console.log(res);
      this.updateReportDetails('definingGrades', res[1]);
      this.updateReportDetails('colorForGrades', res[2]);
    });
  }

  updateReportDetails(constName, data) {
    if (!this.reportData[constName]) {
      this.reportData[constName] = {};
    }
    for (const d of data) {
      this.reportData[constName][d.displayFieldName] = d.fieldValue;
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
