import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';

@Component({
  // selector: 'app-fee-type-conformation-dialog',
  templateUrl: './conformationDialog.component.html',
})

export class ConformationDialogComponent implements OnInit {
switchFee;
  constructor(public dialogRef: MatDialogRef<ConformationDialogComponent>) {
  }

  ngOnInit() {
  }
  continue() {
    this.switchFee = null;
    this.switchFee = 'continue';
    this.dialogRef.close(this.switchFee);
  }
  cancel() {
    this.switchFee = null;
    this.switchFee = 'cancel';
    this.dialogRef.close(this.switchFee);
  }
}
