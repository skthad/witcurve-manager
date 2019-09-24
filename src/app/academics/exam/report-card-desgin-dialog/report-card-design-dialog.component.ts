import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from '@angular/material';
import {GlobalService} from '../../../_service/global.service';
import {ToastrService} from 'ngx-toastr';
import {ExamService} from '../../../_service/exam.service';
import {SettingsService} from '../../../_service/settings.service';
import {SyllabusService} from '../../../_service/syllabus.service';
import {forkJoin} from 'rxjs';
import {ConfirmationDialogComponent} from '../../../shared/confirmation-dialog/confirmation-dialog.component';

@Component({
  selector: 'app-report-card-desgin-dialog',
  templateUrl: './report-card-design-dialog.component.html',
  styleUrls: ['./report-card-design-dialog.component.scss']
})
export class ReportCardDesignDialogComponent implements OnInit {

  exam;
  examId;
  grade;
  examGrades;
  nonScholasticCourses;

  maxManualEntries = 3;
  defaultReportBody = [
    {
      'fieldType': 'MAIN',
      'name': '',
      'shortForm': '',
      'marks': 100,
      'selected': true,
    }, {
      'fieldType': 'REMARKS',
      'selected': false
    }, {
      'fieldType': 'TOTAL',
      'marks': 100,
    }, {
      'fieldType': 'NON_SCHOLASTIC',
      'selected': false,
      'courseDTOs': [],
      'marks': 100
    }];
  schoolInfoId;
  totalManualEntries = 0;
  lastOrderNum = 1;
  examReportDetails = [];
  showRemarks = false;
  deleteManualEntriesIds = [];
  totalFieldObj;

  constructor(
    public dialogRef: MatDialogRef<ReportCardDesignDialogComponent>,
    private toastr: ToastrService,
    private examService: ExamService,
    private settingsService: SettingsService,
    private globalService: GlobalService,
    private syllabusService: SyllabusService,
    private dialog: MatDialog,
    @Inject(MAT_DIALOG_DATA) public data: any) {
  }

  ngOnInit() {
    this.exam = this.data.exam;
    this.examId = this.exam.id;
    this.examGrades = this.exam.grades;

    this.changeGrade(this.data.grade);
  }

  setUpNonScholasticCourses() {
      if (this.nonScholasticField) {
        const selectedIds = this.nonScholasticField.courseDTOs.map(course => course.id);
        this.nonScholasticCourses.forEach( course => {
          if (selectedIds.indexOf(course.id) > -1) {
            course.selected = true;
          }
        });
      }
  }

  changeGrade(grade) {
    this.grade = grade;
    if (this.grade) {
      this.getExamReportCardDetails();
    }
  }

  getExamReportCardDetails() {

    forkJoin(
      this.syllabusService.getCoursesBySchoolInfoIdandGradeAndCourseType(this.grade, 'NON_SCHOLASTIC'),
      this.examService.getReportCardDesignByGradeAndExam(this.examId, this.grade)
    ).subscribe(([r1, r2]) => {
      this.nonScholasticCourses = r1;

      // setup exam
      this.examReportDetails = r2;
      this.totalManualEntries = 0;
      this.lastOrderNum = 1;
      if (this.examReportDetails && this.examReportDetails.length > 0) {
        let hasRemarksField = false;
        let totalMarks = 0;
        this.examReportDetails.forEach((data) => {
          if (data.fieldType === 'MANUAL_ENTRY') {
            this.totalManualEntries++;
            if (data.order > this.lastOrderNum) {
              this.lastOrderNum = data.order;
            }
            totalMarks += data.marks;
          } else if (data.fieldType === 'REMARKS') {
            this.showRemarks = data.selected;
            hasRemarksField = true;
          } else if (data.fieldType === 'MAIN') {
            totalMarks += data.marks;
          } else if (data.fieldType === 'TOTAL') {
            this.totalFieldObj = data;
          }
        });
        if (!hasRemarksField) {
          this.examReportDetails.push(this.defaultReportBody[1]);
        }
        if (!this.totalFieldObj) {
          this.totalFieldObj = this.defaultReportBody[2];
          this.totalFieldObj.marks = totalMarks;
          this.examReportDetails.push(this.totalFieldObj);
        }
      } else {
        this.examReportDetails = this.defaultReportBody;
        this.showRemarks = false;
        this.totalFieldObj = this.globalService.copyObj(this.defaultReportBody[2]);
      }

      if (!this.nonScholasticField) {
        this.examReportDetails.push(this.defaultReportBody[3]);
      }

      this.examReportDetails[0].name = this.exam.name;
      this.setUpNonScholasticCourses();
    });
  }


  updateRemarks() {
    this.showRemarks = !this.showRemarks;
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
    });
  }

  deleteManualEntry(data) {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: 'Do you confirm deleting manual entry ' + data.name,
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.totalManualEntries--;
        this.examReportDetails = this.examReportDetails.filter(d => d.order !== data.order);
        this.onMarksChange();
        if (data.id) {
          this.deleteManualEntriesIds.push(data.id);
        }
      }
    });
  }

  checkValidity() {
    let isValid = true;
    this.examReportDetails.forEach((data) => {
      if (data.fieldType === 'MANUAL_ENTRY' || data.fieldType === 'MAIN') {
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
    return isValid;
  }

  onSaveExamDetails() {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: 'Do you confirm updating the result structure, ' +
        'manual entries which have been deleted can not be restored once result structure has been updated',
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (this.checkValidity()) {
          const data = [];
          this.examReportDetails.forEach((detail) => {
            if (detail.fieldType === 'MANUAL_ENTRY' || detail.fieldType === 'MAIN') {
              data.push(detail);
            } else if (detail.fieldType === 'NON_SCHOLASTIC') {
              detail.courseDTOs = this.nonScholasticCourses.filter(course => course.selected);
              if (!detail.selected) {
                if (detail.id) {
                  this.deleteManualEntriesIds.push(detail.id);
                }
              } else {
                data.push(detail);
              }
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

          this.examService.deleteManualEntryReportCardDesignsByIds(this.deleteManualEntriesIds).subscribe(() => {
            this.examService.createOrUpdateReportCardExam(data, this.examId, this.grade).subscribe(() => {
              this.toastr.success('Added/updated report card', 'Success', {closeButton: true});
            }, err => {
              this.toastr.error(err, 'Error', { closeButton: true });
            });
          }, err => {
            this.toastr.error(err, 'Error', { closeButton: true });
          });
        }
      }
    });
  }

  get mailFields() {
    return this.examReportDetails.filter(field => field.fieldType === 'MAIN');
  }

  get manualFields() {
    return this.examReportDetails.filter(field => field.fieldType === 'MANUAL_ENTRY');
  }

  get nonScholasticField() {
    return this.examReportDetails.find(field => field.fieldType === 'NON_SCHOLASTIC');
  }

  onCancelClick(): void {
    this.dialogRef.close();
  }
}
