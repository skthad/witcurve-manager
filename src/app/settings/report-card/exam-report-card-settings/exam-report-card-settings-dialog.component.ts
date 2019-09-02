import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {ToastrService} from 'ngx-toastr';
import {ExamService} from '../../../_service/exam.service';
import {SettingsService} from '../../../_service/settings.service';
import {GlobalService} from '../../../_service/global.service';

@Component({
  selector: 'app-exam-report-card-settings-dialog',
  templateUrl: './exam-report-card-settings-dialog.component.html',
  styleUrls: ['../report-card.scss']
})
export class ExamReportCardSettingsDialogComponent  implements OnInit {
  exam;
  isView;
  examId;
  maxManualEntries = 3;
  defaultReportBody = [
    {
      'fieldType': 'MAIN',
      'name': '',
      'shortForm': '',
      'marks': 100,
      'showGradesOnly': 'true',
      'showMarksOnly': 'true'
    }, {
      'fieldType': 'TOTAL',
      'marks': 100,
      'showGradesOnly': 'true',
      'showMarksOnly': 'true'
    }, {
      'fieldType': 'ATTENDANCE',
      'selected': 'true'
    }, {
      'fieldType': 'REMARKS',
      'selected': 'false'
    }];
  schoolInfoId;
  totalManualEntries = 0;
  lastOrderNum = 1;
  examDetails = {
    id: null,
    reportData: []
  };
  examReportDetails = [];

  constructor(
    public dialogRef: MatDialogRef<ExamReportCardSettingsDialogComponent>,
    private toastr: ToastrService,
    private examService: ExamService,
    private settingsService: SettingsService,
    private globalService: GlobalService,
    @Inject(MAT_DIALOG_DATA) public data: any) {

  }

  ngOnInit() {
    this.isView = this.data.isView;
    this.exam = this.data.exam;
    this.schoolInfoId = this.data.schoolInfoId;
    this.examId = this.exam.id;

    this.getExamReportCardDetails();
  }

  getExamReportCardDetails() {
    this.examService.getReportCardDesignByExam(this.examId).subscribe((res) => {
      this.examReportDetails = res;
      this.totalManualEntries = 0;
      this.lastOrderNum = 1;
      if (this.examReportDetails && this.examReportDetails.length > 0) {
        this.examReportDetails.forEach((data) => {
          if (data.fieldType === 'MANUAL_ENTRIES') {
            this.totalManualEntries++;
            if (data.order > this.lastOrderNum) {
              this.lastOrderNum = data.order;
            }
          }
        });
      } else {
        this.examReportDetails = this.globalService.copyObj(this.defaultReportBody);
      }
      this.examReportDetails[0].name = this.exam.name;
    });
  }

  updateShowGrades(data) {
    data.showGrades = !data.showGrades;
  }

  updateShowMarks(data) {
    data.showMarks = !data.showMarks;
  }

  addNewEntry() {
    this.lastOrderNum = this.lastOrderNum + 1;
    this.totalManualEntries++;
    this.examReportDetails.push({
      id: null,
      'name': '',
      'shortForm': '',
      'fieldType': 'MANUAL_ENTRY',
      'marks': null,
      'showGrades': 'false',
      'showMarks': 'false',
      'order': this.lastOrderNum,
    });
  }

  deleteManualEntry(index) {
    this.totalManualEntries--;
    this.examReportDetails.slice(index, 1);
  }

}
