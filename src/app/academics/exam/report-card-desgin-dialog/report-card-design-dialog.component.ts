import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from '@angular/material';
import {GlobalService} from '../../../_service/global.service';
import {ToastrService} from 'ngx-toastr';
import {ExamService} from '../../../_service/exam.service';
import {SettingsService} from '../../../_service/settings.service';
import {SyllabusService} from '../../../_service/syllabus.service';
import {forkJoin} from 'rxjs';
import {ConfirmationDialogComponent} from '../../../shared/confirmation-dialog/confirmation-dialog.component';
import {AttributePreviewDialogComponent} from './attribute-preview-dialog/attribute-preview-dialog.component';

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

  newAttributeFields;
  defaultReportBody = [
    {
      'fieldType': 'MAIN',
      'name': 'Exam',
      'shortForm': 'Exam',
      'marks': 100,
      'selected': true,
      'order': 1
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
    }, {
      'selected': false,
      'fieldType': 'ATTRIBUTES',
      'attributeDTOs': [],
      'attributeTitles': [],
      'attributeTitleColumnMap': {},
      'attributeTitleOrderMap': {}
    }];
  schoolInfoId;
  totalManualEntries = 0;
  lastOrderNum = 1;
  examReportDetails = [];
  showRemarks = false;
  deleteManualEntriesIds = [];
  totalFieldObj;

  isScholasticOrderInValid = false;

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
    this.newAttributeFields = {};

    this.exam = this.data.exam;
    this.examId = this.exam.id;
    this.examGrades = this.exam.grades;

    this.changeGrade(this.data.grade);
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
      this.setupExam(r2);
    });
  }

  setupExam(examData) {
    this.examReportDetails = examData;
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
        } else if (data.fieldType === 'MAIN' && data.selected) {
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

    // add this field if they don't exist
    if (!this.nonScholasticField) {
      this.examReportDetails.push(this.defaultReportBody[3]);
    }
    if (!this.attributeField) {
      this.examReportDetails.push(this.defaultReportBody[4]);
    }
    this.attributeField['attributeTitleOrderMap'] = {};

    if (!this.attributeField.attributeTitles) {
      this.attributeField.attributeTitles = [];
      this.attributeField.attributeTitleColumnMap = {};
      this.attributeField.attributeTitleOrderMap = {};
    }

    this.attributeField.attributeDTOs
      .forEach(att => this.attributeField['attributeTitleOrderMap'][att.title] = parseInt(att.titleOrder, 10));

    this.setUpNonScholasticCourses();
  }

  /*Scholastic Section*/
  onMarksChange() {
    this.totalFieldObj.marks = 0;
    this.examReportDetails.forEach((data) => {
      if (data.fieldType === 'MANUAL_ENTRY' || (data.fieldType === 'MAIN' && data.selected)) {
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

  /*Non-Scholastic Section*/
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

  /*Remarks Section*/
  updateRemarks() {
    this.showRemarks = !this.showRemarks;
  }

  /*Validity and Saving*/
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
        if (!data.shortForm) {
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

    const scholasticOrders = this.manualFields.concat(this.mainFields.filter((d) => d.selected)).map(entry => entry.order);
    if (!this.hasUniqueElementsAndSequentialNumbers(scholasticOrders)) {
      isValid = false;
      this.isScholasticOrderInValid = true;
      this.toastr.error('Order of active fields in scholastic section should be unique and sequential starting from 1', 'Error');
    } else {
      this.isScholasticOrderInValid = false;
    }

    return isValid;
  }

  onSaveExamDetails() {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: 'Do you confirm updating the result structure, ' +
        'unselected or deleted entries will remove the values already entered for this exam. Are you sure you want to continue?',
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (this.checkValidity()) {
          const data = [];
          this.examReportDetails.forEach((detail) => {
            if (detail.fieldType === 'MAIN') {
              data.push(detail);
            } else if (detail.fieldType === 'ATTRIBUTES') {
              data.push(detail);
            } else if (detail.fieldType === 'MANUAL_ENTRY') {
              if (!detail.selected) {
                if (detail.id) {
                  this.deleteManualEntriesIds.push(detail.id);
                }
              } else {
                data.push(detail);
              }
            } else if (detail.fieldType === 'NON_SCHOLASTIC') {
              console.log(detail);

              // detail.courseDTOs = this.nonScholasticCourses.filter(course => course.selected !== undefined);
              this.nonScholasticCourses.map(course => {
                course.courseDTOs = [];
                console.log(course);
                console.log('-------------------');
                if (course.selected !== undefined) {
                  data.push({
                    'fieldType': 'NON_SCHOLASTIC',
                    ...course
                  });
                }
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
          console.log(data);
          this.examService.deleteManualEntryReportCardDesignsByIds(this.deleteManualEntriesIds).subscribe(() => {
            this.examService.createOrUpdateReportCardExam(data, this.examId, this.grade).subscribe((res) => {
              this.setupExam(res);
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

  /*getters*/
  get mainFields() {
    return this.examReportDetails.filter(field => field.fieldType === 'MAIN');
  }

  get manualFields() {
    return this.examReportDetails.filter(field => field.fieldType === 'MANUAL_ENTRY');
  }

  get nonScholasticField() {
    return this.examReportDetails.find(field => field.fieldType === 'NON_SCHOLASTIC');
  }

  get attributeField() {
    return this.examReportDetails.find(field => field.fieldType === 'ATTRIBUTES');
  }

  getAttributeFieldsForTitle(titleName) {
    const attributesForTitle = this.groupBy(this.attributeField.attributeDTOs
      .filter(attribute => attribute.title === titleName), 'columnOrder');
    return attributesForTitle[Object.keys(attributesForTitle)[0]];
  }

  addColumn(titleName, newColumnName) {
    if (!newColumnName || newColumnName === '') {
      this.toastr.error('Column name cannot be empty', 'Error');
      return;
    }

    const newColumnOrder = this.getMax(Object.keys(this.attributeField.attributeTitleColumnMap[titleName] || {})) + 1;
    this.attributeField.attributeTitleColumnMap[titleName][newColumnOrder] = newColumnName;

    const attributeDTOs = this.getAttributeFieldsForTitle(titleName);
    if (attributeDTOs) {
      attributeDTOs.forEach(att => {
        const newAtt = {
          field: att.field,
          title: att.title,
          column: newColumnName,
          titleOrder: this.attributeField.attributeTitleOrderMap[titleName],
          columnOrder: newColumnOrder,
          fieldOrder: att.fieldOrder
        };
        // @ts-ignore
        this.attributeField.attributeDTOs.push(newAtt);
      });
    }

    this.newAttributeFields = {};
  }

  deleteColumn(titleName, columnOrder) {
    delete this.attributeField.attributeTitleColumnMap[titleName][columnOrder];

    this.attributeField.attributeDTOs = this.attributeField.attributeDTOs
    // tslint:disable-next-line:triple-equals
      .filter(att => !((att.title === titleName) && (att.columnOrder == columnOrder)));
  }

  addField(titleName, fieldName) {
    const fieldOrder = this.getMax(this.attributeField.attributeDTOs.map(att => att.fieldOrder)) + 1;
    Object.keys(this.attributeField.attributeTitleColumnMap[titleName]).forEach(columnOrder => {
      const attributeDTO = {
        field: fieldName ? fieldName : '',
        title: titleName,
        column: this.attributeField.attributeTitleColumnMap[titleName][columnOrder],
        titleOrder: this.attributeField.attributeTitleOrderMap[titleName],
        columnOrder: parseInt(columnOrder, 10),
        fieldOrder
      };

      // @ts-ignore
      this.attributeField.attributeDTOs.push(attributeDTO);
    });

    this.newAttributeFields = {};
  }

  deleteField(titleOrder, fieldOrder) {
    this.attributeField.attributeDTOs = this.attributeField.attributeDTOs
    // tslint:disable-next-line:triple-equals
      .filter(att => !((att.titleOrder === titleOrder) && (att.fieldOrder == fieldOrder)));
  }

  addTitle(titleName) {
    if (!titleName || titleName === '') {
      this.toastr.error('Title cannot be empty', 'Error');
      return;
    } else if (this.attributeField.attributeTitles.indexOf(titleName) > -1) {
      this.toastr.error('Title with same name already exists', 'Error');
      return;
    }

    this.attributeField.attributeTitles.push(titleName);
    const newTitleIndex = this.getMax(this.attributeField.attributeDTOs.map(att => att.titleOrder)) + 1;
    this.attributeField.attributeTitleOrderMap[titleName] = newTitleIndex;
    this.attributeField.attributeTitleColumnMap[titleName] = {};

    this.newAttributeFields = {};
  }

  deleteTitle(titleName) {
    this.attributeField.attributeDTOs = this.attributeField.attributeDTOs
      .filter(att => att.title !== titleName);
    this.attributeField.attributeTitles = this.attributeField.attributeTitles.filter(title => title !== titleName);
    delete this.attributeField.attributeTitleOrderMap[titleName];
    delete this.attributeField.attributeTitleColumnMap[titleName];
  }

  hasColumn(titleName) {
    return Object.keys(this.attributeField.attributeTitleColumnMap[titleName]).length > 0;
  }

  getMax(array) {
    if (array.length === 0) {
      return 0;
    }

    return Math.max.apply(Math, array);
  }

  hasUniqueElementsAndSequentialNumbers(array) {
    if (array && array.length > 0) {
      array.sort();

      if (array[0] !== 1) {
        return false;
      }

      for (let i = 0; i < array.length - 1; i++) {
        if (array[i] !== (array[i + 1] - 1)) {
          return false;
        }
      }
    }
    return true;
  }

  groupBy(array, property) {
    return array.reduce(function(rv, x) {
      (rv[x[property]] = rv[x[property]] || []).push(x);
      return rv;
    }, {});
  }

  previewAttribute(titleName) {
    const attributes = this.attributeField.attributeDTOs.filter(att => att.title === titleName);

    const dialogRef = this.dialog.open(AttributePreviewDialogComponent, {
      width: '1000px',
      data: {
        title: titleName,
        attributes
      },
    });
  }

  dropTitle(event) {
    console.log(event);
  }

  onCancelClick(): void {
    this.dialogRef.close();
  }
}
