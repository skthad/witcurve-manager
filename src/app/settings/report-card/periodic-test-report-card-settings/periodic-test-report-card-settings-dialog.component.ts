import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {ToastrService} from 'ngx-toastr';
import {SettingsService} from '../../../_service/settings.service';
import {GlobalService} from '../../../_service/global.service';
import {StaffService} from '../../../_service/staff.service';

@Component({
  selector: 'app-periodic-test-report-card-settings-dialog',
  templateUrl: './periodic-test-report-card-settings-dialog.component.html',
  styleUrls: ['../report-card.scss']
})
export class PeriodicTestReportCardSettingsDialogComponent   implements OnInit {
  test;
  isView;
  testBindingId;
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
  testReportDetails = [];
  showAttendance = false;
  showRemarks = false;
  deleteManualEntriesIds = [];
  totalFieldObj;

  constructor(
    public dialogRef: MatDialogRef<PeriodicTestReportCardSettingsDialogComponent>,
    private toastr: ToastrService,
    private staffService: StaffService,
    private settingsService: SettingsService,
    private globalService: GlobalService,
    @Inject(MAT_DIALOG_DATA) public data: any) {
  }

  ngOnInit() {
    this.isView = this.data.isView;
    this.test = this.data.test;
    this.schoolInfoId = this.data.schoolInfoId;
    this.testBindingId = this.test.bindingId;

    this.getTestReportCardDetails();
  }

  getTestReportCardDetails() {
    this.staffService.getReportCardDesignByPeriodicTest(this.testBindingId).subscribe((res) => {
      // @ts-ignore
      this.testReportDetails = res;
      this.totalManualEntries = 0;
      this.lastOrderNum = 1;
      if (this.testReportDetails && this.testReportDetails.length > 0) {
        let hasAttendanceField = false;
        let hasRemarksField = false;
        let totalMarks = 0;
        this.testReportDetails.forEach((data) => {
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
          this.testReportDetails.push(this.defaultReportBody[1]);
        }
        if (!hasRemarksField) {
          this.testReportDetails.push(this.defaultReportBody[2]);
        }
        if (!this.totalFieldObj) {
          this.totalFieldObj = this.defaultReportBody[3];
          this.totalFieldObj.marks = totalMarks;
          this.testReportDetails.push(this.totalFieldObj);
        }
      } else {
        this.testReportDetails = this.defaultReportBody;
        this.showAttendance = false;
        this.showRemarks = false;
        this.totalFieldObj = this.globalService.copyObj(this.defaultReportBody[3]);
      }
      this.testReportDetails[0].name = this.test.name;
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
    this.testReportDetails.forEach((data) => {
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
    this.testReportDetails.push({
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
    this.testReportDetails.splice(index, 1);
    this.onMarksChange();
    if (data.id) {
      this.deleteManualEntriesIds.push(data.id);
    }
  }

  checkValidity() {
    let isValid = true;
    this.testReportDetails.forEach((data) => {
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

  onSaveTestDetails() {
    if (this.checkValidity()) {
      const data = [];
      this.testReportDetails.forEach((detail) => {
        if (detail.fieldType === 'MANUAL_ENTRY' || detail.fieldType === 'MAIN') {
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
      this.staffService.createOrUpdateReportCardTest(data, this.testBindingId).subscribe(() => {
        if (this.deleteManualEntriesIds.length > 0) {
          this.staffService.deleteManualEntryReportCardDesignsByIds(this.deleteManualEntriesIds).subscribe(() => {
            this.toastr.success('Added/Updated report card', 'Success', {closeButton: true});
            this.onCancelClick();
          }, err => {
            this.toastr.error(err, 'Error', { closeButton: true });
          });
        } else {
          this.toastr.success('Added/updated report card', 'Success', {closeButton: true});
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
