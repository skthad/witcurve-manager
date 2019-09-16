import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';

@Component({
  selector: 'app-multi-select',
  templateUrl: './multi-select.component.html',
  styleUrls: ['./multi-select.component.scss']
})
export class MultiSelectComponent implements OnInit {

  available = [];
  selected = [];
  fieldName;

  constructor(private dialogRef: MatDialogRef<MultiSelectComponent>,
              @Inject(MAT_DIALOG_DATA) public data) { }

  ngOnInit() {
    this.selected = this.data.selected.slice();
    this.fieldName = this.data.fieldName;

    const selectedIds = this.selected.map(item => item.id);
    this.available = this.data.available.slice()
      .filter(item => selectedIds.indexOf(item.id) === -1);

    this.sort();
  }

  select(item) {
    this.available = this.available.filter(i => i.id !== item.id);
    this.selected.push(item);
    this.sort();
  }

  deselect(item) {
    this.selected = this.selected.filter(i => i.id !== item.id);
    this.available.push(item);
    this.sort();
  }

  sort() {
    this.available = this.available.sort((a, b) => this.stringSort(a, b));
    this.selected = this.selected.sort((a, b) => this.stringSort(a, b));
  }

  stringSort(a: string, b: string) {
    return a[this.fieldName].toLocaleLowerCase().localeCompare(b[this.fieldName].toLocaleLowerCase());
  }

  confirm() {
    this.dialogRef.close(this.selected);
  }

  cancel() {
    this.dialogRef.close();
  }

}
