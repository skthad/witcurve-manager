import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {StructureComponent} from '../fee-structure.component';

@Component({
  selector: 'app-fee-type-dialog',
  templateUrl: './Fee-TypeDialog.component.html',
})


export class FeeTypeDialogComponent implements OnInit {
 allFeeTypes;
 feeNames = [];
 selectedFeeType;

 constructor(public dialogRef: MatDialogRef<StructureComponent>,
             @Inject(MAT_DIALOG_DATA) public data: any) {
 }

  ngOnInit() {
   this.allFeeTypes = this.data.allFeeTypes;
    this.getFeeTypeNames();
  }

 getFeeTypeNames() {
    for (let i = 0 ; i < this.allFeeTypes.length ; i++) {
      this.feeNames[i] = {
        fee_type : this.allFeeTypes[i].name,
        fee_type_id : this.allFeeTypes[i].id,
      };
    }
  }

  feeTypeSelect(ev) {
    this.selectedFeeType = ev;
  }

  onSubmit() {
    this.dialogRef.close(this.selectedFeeType);
  }
}


