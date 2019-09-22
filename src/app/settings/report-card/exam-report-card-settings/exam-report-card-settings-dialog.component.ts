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
      'showGradesOnly': false,
      'showMarksOnly': false,
      isShowGradesMarksValid: false,
    }, {
      'fieldType': 'ATTENDANCE',
      'selected': false
    }, {
      'fieldType': 'REMARKS',
      'selected': false
    }, {
      'fieldType': 'TOTAL',
      'marks': 100,
      'showGradesOnly': false,
      'showMarksOnly': false,
      isShowGradesMarksValid: false,
    }];
  schoolInfoId;
  totalManualEntries = 0;
  lastOrderNum = 1;
  examReportDetails = [];
  showAttendance = false;
  showRemarks = false;
  deleteManualEntriesIds = [];
  totalFieldObj;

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
    this.examService.getReportCardDesignByGradeAndExam('', this.examId).subscribe((res) => {
      this.examReportDetails = res;
      this.totalManualEntries = 0;
      this.lastOrderNum = 1;
      if (this.examReportDetails && this.examReportDetails.length > 0) {
        let hasAttendanceField = false;
        let hasRemarksField = false;
        let totalMarks = 0;
        this.examReportDetails.forEach((data) => {
          if (data.fieldType === 'MANUAL_ENTRY') {
            this.totalManualEntries++;
            if (data.order > this.lastOrderNum) {
              this.lastOrderNum = data.order;
            }
            totalMarks += data.marks;
            data.isShowGradesMarksValid = true;
          } else if (data.fieldType === 'ATTENDANCE') {
            this.showAttendance = data.selected;
            hasAttendanceField = true;
          } else if (data.fieldType === 'REMARKS') {
            this.showRemarks = data.selected;
            hasRemarksField = true;
          } else if (data.fieldType === 'MAIN') {
            data.isShowGradesMarksValid = true;
            totalMarks += data.marks;
          } else if (data.fieldType === 'TOTAL') {
            data.isShowGradesMarksValid = true;
            this.totalFieldObj = data;
          }
        });
        if (!hasAttendanceField) {
          this.examReportDetails.push(this.defaultReportBody[1]);
        }
        if (!hasRemarksField) {
          this.examReportDetails.push(this.defaultReportBody[2]);
        }
        if (!this.totalFieldObj) {
          this.totalFieldObj = this.defaultReportBody[3];
          this.totalFieldObj.marks = totalMarks;
          this.examReportDetails.push(this.totalFieldObj);
        }
      } else {
        this.examReportDetails = this.defaultReportBody;
        this.showAttendance = false;
        this.showRemarks = false;
        this.totalFieldObj = this.globalService.copyObj(this.defaultReportBody[3]);
      }
      this.examReportDetails[0].name = this.exam.name;
    });
  }

  updateShowGrades(data) {
    data.showGradesOnly = !data.showGradesOnly;
    data.isShowGradesMarksValid = (data.showGradesOnly || data.showMarksOnly);
  }

  updateShowMarks(data) {
    data.showMarksOnly = !data.showMarksOnly;
    data.isShowGradesMarksValid = (data.showGradesOnly || data.showMarksOnly);
  }

  updateRemarks() {
    this.showRemarks = !this.showRemarks;
  }

  updateAttendance() {
    this.showAttendance = !this.showAttendance;
  }

  onMarksChange() {
    this.totalFieldObj.marks = 0;
    this.examReportDetails.forEach((data) => {
      if (data.fieldType === 'MANUAL_ENTRY' || data.fieldType === 'MAIN') {
        if (data.marks > 0) {
          this.totalFieldObj.marks += data.marks;
        }
      }
    });
  }

  addNewEntry() {
    this.lastOrderNum = this.lastOrderNum + 1;
    this.totalManualEntries++;
    this.examReportDetails.push({
      'name': '',
      'shortForm': '',
      'fieldType': 'MANUAL_ENTRY',
      'marks': null,
      'showGradesOnly': false,
      'showMarksOnly': false,
      'order': this.lastOrderNum,
      isShowGradesMarksValid: true,
    });
  }

  deleteManualEntry(index, data) {
    this.totalManualEntries--;
    this.examReportDetails.splice(index, 1);
    this.onMarksChange();
    if (data.id) {
      this.deleteManualEntriesIds.push(data.id);
    }
  }

  checkValidity() {
    let isValid = true;
    this.examReportDetails.forEach((data) => {
      if (data.fieldType === 'MANUAL_ENTRY' || data.fieldType === 'MAIN') {
        if (!data.isShowGradesMarksValid) {
          isValid = false;
        }
        if (!data.name) {
          data.isNameInValid = true;
          isValid = false;
        } else {
          data.isNameInValid = false;
        }
        if (!data.shortForm && data.fieldType !== 'MAIN') {
          data.isShortFormInValid = true;
          isValid = false;
        } else {
          if (data.shortForm.length > 5) {
            data.isShortFormLengthInValid = true;
            isValid = false;
          } else {
            data.isShortFormLengthInValid = false;
            data.isShortFormInValid = false;
          }
        }
        if (!data.marks || data.marks < 0) {
          data.isMarksInValid = true;
          isValid = false;
        } else {
          data.isMarksInValid = false;
        }
      }
    });
    if (!this.totalFieldObj.isShowGradesMarksValid) {
      isValid = false;
    }
    return isValid;
  }

  onSaveExamDetails() {
    if (this.checkValidity()) {
      const data = [];
      this.examReportDetails.forEach((detail) => {
        if (detail.fieldType === 'MANUAL_ENTRY' || detail.fieldType === 'MAIN' || detail.fieldType === 'TOTAL') {
          data.push(detail);
        } else if (detail.fieldType === 'ATTENDANCE') {
          data.push({
            id: detail.id,
            'fieldType': 'ATTENDANCE',
            'selected': this.showAttendance
          });
        } else if (detail.fieldType === 'REMARKS') {
          data.push({
            id: detail.id,
            'fieldType': 'REMARKS',
            'selected': this.showRemarks
          });
        } else if (detail.fieldType === 'TOTAL') {
          data.push({
            ...this.totalFieldObj
          });
        }
      });
      this.examService.createOrUpdateReportCardExam(data, '', this.examId).subscribe(() => {
        if (this.deleteManualEntriesIds.length > 0) {
          this.examService.deleteManualEntryReportCardDesignsByIds(this.deleteManualEntriesIds).subscribe(() => {
            this.toastr.success('Added/updated report card', 'Success', {closeButton: true});
            this.onCancelClick();
          }, err => {
            this.toastr.error(err, 'Error', { closeButton: true });
          });
        } else {
          this.toastr.success('Added/Updated report card', 'Success', {closeButton: true});
          this.onCancelClick();
        }
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    }
  }

  onCancelClick(): void {
    this.dialogRef.close();
  }
}
