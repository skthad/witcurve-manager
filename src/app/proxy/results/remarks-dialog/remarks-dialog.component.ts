import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {ToastrService} from 'ngx-toastr';
import {ExamService} from '../../../_service/exam.service';
import {StudentService} from '../../../_service/student.service';
import {forkJoin} from 'rxjs';
import {GlobalService} from '../../../_service/global.service';

@Component({
  selector: 'remarks-dialog',
  templateUrl: 'remarks-dialog.component.html',
  styles: [`
    .exam-grades-div .header {
      padding: 10px;
    }
    .grade-course-div {
      padding: 5px;
      position: relative;
    }
    th {
      text-align: center;
    }
    td {
      text-align: center;
      padding: 0;
      vertical-align: middle;
    }
    .grade-course-empty-div {
      background-color: #efefef;
    }
  `]
})
export class RemarksDialogComponent implements OnInit {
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
  studentIdsWithRemarks = {};

  standardsList = [];

  constructor(
    public dialogRef: MatDialogRef<RemarksDialogComponent>,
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
    this.selectedStandardName = null;
    this.isLoading = false;
    this.isRemarksEdit = false;
    this.isStudentsAvailable = false;
    this.studentList = [];
    this.studentIdsWithRemarks = {};
  }

  sectionChanged($event) {
    this.setInitialValues();
    this.selectedStandard($event);
  }

  selectedStandard(sectionId) {
    this.selectedStandardId = sectionId;
    this.isLoading = true;
    this.isRemarksEdit = false;
    this.populateStudentListWithRemarks();
    this.standardsList.map((st) => {
      if (st.id === sectionId) {
        this.selectedStandardName = st.section;
        return;
      }
    });
  }

  populateStudentListWithRemarks() {
    this.isStudentsAvailable = false;
    this.studentList = [];
    this.studentIdsWithRemarks = {};
    const requests = [this.studentService.getStudentByStandardId(this.selectedStandardId)];
    if (this.remarkType === 'test') {
      requests.push(this.examService.getStudentRemarksForPeriodicTest(this.testOrExam.bindingId));
    } else if (this.remarkType === 'exam') {
      requests.push(this.examService.getStudentRemarksForExam(this.testOrExam.id));
    }

    forkJoin(requests).subscribe((res) => {
      if (res[0]) {
        this.isStudentsAvailable = res[0].length === 0;
        this.studentList = res[0];
        for (const student of this.studentList) {
          this.studentIdsWithRemarks[student.id] = {
            student: student,
          };
        }
      } else {
        this.isStudentsAvailable = false;
      }
      if (res[1]) {
        for (const d of res[1]) {
          if (this.studentIdsWithRemarks[d.studentId]) {
            this.studentIdsWithRemarks[d.studentId].remarks = d.remarks;
            this.studentIdsWithRemarks[d.studentId].remarksCopy = d.remarks;
            this.studentIdsWithRemarks[d.studentId].id = d.id;
          }
        }
      }
      this.isLoading = false;
    });
  }

  saveRemarks() {
    const requests = [];
    const students = Object.keys(this.studentIdsWithRemarks);
    const body = [];
    for (const studentId of students) {
      if (this.studentIdsWithRemarks[studentId].remarks !== this.studentIdsWithRemarks[studentId].remarksCopy) {
        body.push({
          studentId,
          remarks: this.studentIdsWithRemarks[studentId].remarks ? this.studentIdsWithRemarks[studentId].remarks: '',
          id: this.studentIdsWithRemarks[studentId].id
        });
      }
    }
    if (this.remarkType === 'test') {
      requests.push(this.examService.createOrUpdateStudentRemarksForPeriodicTest(this.testOrExam.bindingId, body));
    } else if (this.remarkType === 'exam') {
      requests.push(this.examService.createOrUpdateStudentRemarksForExam(this.testOrExam.id, body));
    }
    forkJoin(requests).subscribe((res) => {
      this.isRemarksEdit = false;
      this.toastr.success('Remarks updated', 'Success', { closeButton: true });
      this.populateStudentListWithRemarks();
    }, (err) => {
      this.toastr.error(err, 'Error', { closeButton: true });
      for (const studentId of Object.keys(this.studentIdsWithRemarks)) {
        this.studentIdsWithRemarks[studentId].remarks = this.studentIdsWithRemarks[studentId].remarksCopy;
      }
      this.isRemarksEdit = false;
    });
  }

  onCancelClick(): void {
    this.dialogRef.close();
  }
}
