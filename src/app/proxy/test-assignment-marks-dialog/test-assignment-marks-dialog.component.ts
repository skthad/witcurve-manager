import {Component, Inject, OnInit} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material';
import { ToastrService } from 'ngx-toastr';
import { ExamService } from '../../_service/exam.service';
import { StudentService } from '../../_service/student.service';

@Component({
  selector: 'test-assignment-marks-dialog',
  templateUrl: 'test-assignment-marks-dialog.component.html',
  styles: [
    `
      .max-marks-error {
        font-size: 10px;
        color: red;
      }
    `
  ]
})
export class TestAssignmentMarksDialogComponent implements OnInit {
  eventId;
  standardId;
  courseLabel;
  fullMarks;
  testName;
  eventType;
  noStudentsB = true;
  studentList = [];
  studentIdsWithMarks = [];
  isLoading = true;

  constructor(
    public dialogRef: MatDialogRef<TestAssignmentMarksDialogComponent>,
    private toastr: ToastrService,
    private examService: ExamService,
    private studentService: StudentService,
    @Inject(MAT_DIALOG_DATA) public data: any) {}

  ngOnInit() {
    this.eventId = this.data.eventId;
    this.standardId = this.data.standardId;
    this.courseLabel = this.data.courseLabel;
    this.fullMarks = this.data.fullMarks;
    this.testName = this.data.testName;
    this.eventType = this.data.eventType;
    this.studentService.getStudentByStandardIdAndCourseId(this.standardId, this.data.courseId).subscribe(res => {
      if (res) {
        this.noStudentsB = res.length === 0;
        this.studentList = res;
        for (const student of res) {
          this.studentIdsWithMarks[student.id] = {
            id: student.id,
            marks: null,
          };
        }
        this.examService.getStudentMarksByEventId(this.eventId).subscribe((data) => {
          for (const marksData of data) {
            if (this.studentIdsWithMarks[marksData.studentId]) {
              this.studentIdsWithMarks[marksData.studentId].marks = marksData.marks;
            }
          }
          this.isLoading = false;
        });
      }
      }, err => {
      console.log(err);
      this.toastr.error(err, 'Error', { closeButton: true });
      this.dialogRef.close();
    });
  }

  onCancelClick(): void {
    this.dialogRef.close();
  }

  saveMarks() {
    let body = [];
    let hasError = false;
    const studentIds = Object.keys(this.studentIdsWithMarks);
    for (const studentId of studentIds) {
      if (this.studentIdsWithMarks[studentId].marks || this.studentIdsWithMarks[studentId].marks === 0) {
        if (this.studentIdsWithMarks[studentId].marks <= this.fullMarks) {
          body.push({
            studentId: studentId,
            marks: this.studentIdsWithMarks[studentId].marks
          });
        } else {
          body = [];
          this.toastr.error(`Maximum marks for this ${this.eventType} is ${this.fullMarks}`, 'Error', { closeButton: true });
          hasError = true;
          return;
        }
      }
    }
    if (!hasError) {
      if (body.length > 0) {
        this.examService.createStudentMarksForTestOrAssignment(body, this.eventId).subscribe((data) => {
          this.toastr.success('Marks Added', 'Success', { closeButton: true });
        }, err => {
          this.toastr.error(err, 'Error', { closeButton: true });
        });
      }

      this.dialogRef.close();
    }
  }
}
