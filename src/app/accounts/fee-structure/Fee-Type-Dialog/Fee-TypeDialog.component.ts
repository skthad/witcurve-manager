import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';

@Component({
  selector: 'app-fee-type-dialog',
  templateUrl: './Fee-TypeDialog.component.html',
})


export class FeeTypeDialogComponent implements OnInit {
 allFeeTypes;
 completeObject: any;
 existingFeeId = [];
 selectedFeeType;

 constructor(public dialogRef: MatDialogRef<FeeTypeDialogComponent>,
             @Inject(MAT_DIALOG_DATA) public data: any) {
 }

  ngOnInit() {
   this.allFeeTypes = this.data.allFeeTypes;
   this.completeObject = this.data.completeObject;
    this.getFeeExistingId();
    // console.log(this.completeObject);
  }

  getFeeExistingId() {
  for (let i = 0; i < this.completeObject.length; i++) {
    this.existingFeeId.push(this.completeObject[i].feeTypeId);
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


