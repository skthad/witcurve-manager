import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {ToastrService} from 'ngx-toastr';
import {ExamService} from '../../../_service/exam.service';
import {StudentService} from '../../../_service/student.service';
import {forkJoin} from 'rxjs';
import {GlobalService} from '../../../_service/global.service';

@Component({
  selector: 'attributes-dialog',
  templateUrl: 'attributes-dialog.component.html',
  styles: [`
    .exam-grades-div .header {
      padding: 10px;
    }
    .grade-course-div {
      padding: 5px;
      position: relative;
    }
    .grade-course-empty-div {
      background-color: #efefef;
    }
    .student-div {
      border: 1px solid darkgrey;
      padding: 10px;
    }
    .active-student-div {
      background-color: #60C0FE;
    }
    tr {
      height: 25px;
    }
    td {
      padding: 0 0 0 10px;
    }
    td.highlighted {
      font-weight: bold;
      size: 20px;
    }
  `]
})
export class AttributesDialogComponent implements OnInit {
  isTeachingStaff = false;
  classTeacherStandard;
  /***value would be either exam or test***/
  remarkType;

  testOrExam;

  selectedGrade;
  selectedStandardId;
  selectedStandardName;
  isLoading = false;
  isRemarksEdit = false;

  isStudentsAvailable = false;
  studentList = [];

  standardsList = [];
  selectedRcdId;
  selectedStudent;
  selectedStudentId;
  attributeIdWithMarks = {};
  /***{title: {filed: {column: id}}}***/
  attributeTitlesMap = {};
  attributeTitlesMap2 = {};

  attributeTitles = [];

  constructor(
    public dialogRef: MatDialogRef<AttributesDialogComponent>,
    private toastr: ToastrService,
    private examService: ExamService,
    private studentService: StudentService,
    private globalService: GlobalService,
    @Inject(MAT_DIALOG_DATA) public data: any) {}

  ngOnInit() {
    this.isTeachingStaff = this.data.isTeachingStaff;
    this.classTeacherStandard = this.data.classTeacherStandard;
    this.remarkType = this.data.remarkType;
    this.testOrExam = this.data.testOrExam;
    this.globalService.getStandardListForSchoolInfo().subscribe((standardsList) => {
      this.standardsList = standardsList;
    });
    if (this.isTeachingStaff) {
      this.selectedGrade = this.classTeacherStandard.grade;
      this.selectedStandard(this.classTeacherStandard.id);
    }
  }

  changeClass($event) {
    this.selectedGrade = $event;
    this.setInitialValues();
  }

  setInitialValues() {
    this.selectedStandardId = null;
    this.selectedRcdId = null;
    this.selectedStudentId = null;
    this.selectedStudent = null;
    this.attributeTitlesMap = {};
    this.selectedStandardName = null;
    this.isLoading = false;
    this.isRemarksEdit = false;
    this.isStudentsAvailable = false;
    this.studentList = [];
    this.attributeTitles = [];
  }

  sectionChanged($event) {
    this.setInitialValues();
    this.selectedStandard($event);
  }

  selectedStandard(sectionId) {
    this.selectedStandardId = sectionId;
    this.isLoading = true;
    this.isRemarksEdit = false;
    this.populateStudentList();
    this.standardsList.map((st) => {
      if (st.id === sectionId) {
        this.selectedStandardName = st.section;
        return;
      }
    });
  }

  onStudentSelect(student) {
    this.selectedStudent = student;
    this.selectedStudentId = student.id;
  }

  groupBy(array, property) {
    return array.reduce(function(rv, x) {
      (rv[x[property]] = rv[x[property]] || []).push(x);
      return rv;
    }, {});
  }

  populateStudentList() {
    this.isStudentsAvailable = false;
    this.studentList = [];
    this.attributeTitlesMap = {};
    const requests = [this.studentService.getStudentByStandardId(this.selectedStandardId)];
    if (this.remarkType === 'test') {
      requests.push(this.examService.getStudentRemarksForPeriodicTest(this.testOrExam.bindingId));
    } else if (this.remarkType === 'exam') {
      requests.push(this.examService.getReportCardDesignByExamAndFieldType(this.testOrExam.id, this.selectedGrade, 'ATTRIBUTES'));
    }

    forkJoin(requests).subscribe((res) => {
      if (res[0]) {
        this.isStudentsAvailable = res[0].length === 0;
        this.studentList = res[0];
        if (res[1] && res[1].length > 0 && res[1][0] && res[1][0].attributeDTOs && res[1][0].attributeDTOs.length > 0) {
          this.attributeTitles = res[1][0].attributeTitles;
          for (const attributeTitle of this.attributeTitles) {
            const attributes = res[1][0].attributeDTOs.filter(att => att.title === attributeTitle);

            const attributesGroupByField = this.groupBy(attributes, 'fieldOrder');
            const columns = attributesGroupByField[Object.keys(attributesGroupByField)[0]].map(att => {
              return {
                order: att.columnOrder,
                name: att.column,
                highlighted: att.highlight,
                attributeId: att.id,
              };
            });
            columns.sort((a, b) => a.order - b.order);

            const attributesGroupByColumns = this.groupBy(attributes, 'columnOrder');
            const columnOrders = Object.keys(attributesGroupByColumns);
            const fields = attributesGroupByColumns[columnOrders[0]].map(att => {
              return {
                order: att.fieldOrder,
                name: att.field,
                highlighted: att.highlight,
                attributeId: att.id,
              };
            });
            fields.map((field, index) => {
              field.columns = [];
              for (const column of columnOrders) {
                field.columns.push(attributesGroupByColumns[column][index]);
              }
            });
            fields.sort((a, b) => a.order - b.order);
            this.attributeTitlesMap2[attributeTitle] = {
              columns,
              fields
            };
          }
          res[1][0].attributeDTOs.map((attr) => {
            for (const student of this.studentList) {
              if (!this.attributeIdWithMarks[student.id]) {
                this.attributeIdWithMarks[student.id] = {};
              }
              this.attributeIdWithMarks[student.id][attr.id] = {
                value: '',
                valueCopy: ''
              };
            }
          });
          this.selectedRcdId = res[1][0].attributeDTOs[0].rcdId;
          this.updateAttributes();
        }
      } else {
        this.isStudentsAvailable = false;
      }
      this.isLoading = false;
    });
  }

  updateAttributes() {
    this.examService.getAttributeValuesByRcdId(this.selectedRcdId).subscribe((attributesData) => {
      for (const attributeData of attributesData) {
        if (this.attributeIdWithMarks[attributeData.studentId] &&
          this.attributeIdWithMarks[attributeData.studentId][attributeData.attributeId]) {
          this.attributeIdWithMarks[attributeData.studentId][attributeData.attributeId]['value'] = attributeData.value;
          this.attributeIdWithMarks[attributeData.studentId][attributeData.attributeId]['valueCopy'] = attributeData.value;
          this.attributeIdWithMarks[attributeData.studentId][attributeData.attributeId]['id'] = attributeData.id;
        }
      }
    });
  }

  saveAttributes() {
    const requests = [];
    const students = Object.keys(this.attributeIdWithMarks);
    const body = [];
    for (const studentId of students) {
      for (const attributeId  of Object.keys(this.attributeIdWithMarks[studentId])) {
        if (this.attributeIdWithMarks[studentId][attributeId].value !== this.attributeIdWithMarks[studentId][attributeId].valueCopy) {
          body.push({
            studentId,
            value: this.attributeIdWithMarks[studentId][attributeId].value ? this.attributeIdWithMarks[studentId][attributeId].value : '',
            attributeId,
            id: this.attributeIdWithMarks[studentId][attributeId].id,
          });
        }
      }
    }
    if (this.remarkType === 'test') {
      requests.push(this.examService.createOrUpdateStudentRemarksForPeriodicTest(this.testOrExam.bindingId, body));
    } else if (this.remarkType === 'exam') {
      requests.push(this.examService.createOrUpdateStudentAttributesForExam(body));
    }
    forkJoin(requests).subscribe((res) => {
      this.toastr.success('Successfully added/updated attributes', 'Success', { closeButton: true });
      this.updateAttributes();
    }, (err) => {
      this.toastr.error(err, 'Error', { closeButton: true });
      for (const studentId of students) {
        for (const attributeId  of Object.keys(this.attributeIdWithMarks[studentId])) {
          this.attributeIdWithMarks[studentId][attributeId].value = this.attributeIdWithMarks[studentId][attributeId].valueCopy;
        }
      }
    });
  }

  getObjectKeys(obj) {
    return obj ? Object.keys(obj) : [];
  }

  onCancelClick(): void {
    this.dialogRef.close();
  }
}
