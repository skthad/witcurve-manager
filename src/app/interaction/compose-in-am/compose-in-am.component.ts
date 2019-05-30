import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';

@Component({
  selector: 'app-compose-in-am',
  templateUrl: './compose-in-am.component.html',
  styleUrls: ['./compose-in-am.component.scss']
})
export class ComposeInAmComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<ComposeInAmComponent>,
    @Inject(MAT_DIALOG_DATA) public message: string) { }
  onNoClick(): void {
    this.dialogRef.close();
  }

  ngOnInit(): void {
  }

}
