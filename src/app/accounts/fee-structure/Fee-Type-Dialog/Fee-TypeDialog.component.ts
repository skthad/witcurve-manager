import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';

@Component({
  selector: 'app-fee-type-dialog',
  templateUrl: './Fee-TypeDialog.component.html',
})


export class FeeTypeDialogComponent implements OnInit {
 allFeeTypes;
 academicSessionAndGrade: any;
 existingFeeId = [];
 selectedFeeType;

 constructor(public dialogRef: MatDialogRef<FeeTypeDialogComponent>,
             @Inject(MAT_DIALOG_DATA) public data: any) {
 }

  ngOnInit() {
   this.allFeeTypes = this.data.allFeeTypes;
   this.academicSessionAndGrade = this.data.academicSessionAndGrade;
    this.getFeeExistingId();
    // console.log(this.academicSessionAndGrade);
  }

  getFeeExistingId() {
  for (let i = 0; i < this.academicSessionAndGrade.length; i++) {
    this.existingFeeId.push(this.academicSessionAndGrade[i].feeTypeId);
  }
 }

  feeTypeSelect(ev) {
   this.selectedFeeType = ev;
   console.log(ev);
  }

  onSubmit() {
    this.dialogRef.close(this.selectedFeeType);
  }
}


