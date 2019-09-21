import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';

@Component({
  selector: 'app-mandatory-courses',
  templateUrl: './mandatory-courses-dialog.component.html',
  styleUrls: ['./mandatory-courses-dialog.component.scss']
})
export class MandatoryCoursesDialogComponent implements OnInit {

  courses;

  constructor(
    public dialogRef: MatDialogRef<MandatoryCoursesDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data) { }

  ngOnInit() {
    this.courses = this.data.courses.filter(course => course.mandatory);
  }

  close() {
    this.dialogRef.close();
  }

}
