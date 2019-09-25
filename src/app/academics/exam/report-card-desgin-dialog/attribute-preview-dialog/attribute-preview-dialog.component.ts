import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from '@angular/material';

@Component({
  selector: 'app-attribute-preview-dialog',
  templateUrl: './attribute-preview-dialog.component.html',
  styleUrls: ['./attribute-preview-dialog.component.scss']
})
export class AttributePreviewDialogComponent implements OnInit {

  title;
  columns;
  fields;

  constructor(public dialogRef: MatDialogRef<AttributePreviewDialogComponent>,
              @Inject(MAT_DIALOG_DATA) public data: any) { }

  ngOnInit() {
    this.title = this.data.title;

    const attributesGroupByField = this.groupBy(this.data.attributes, 'fieldOrder');
    this.columns = attributesGroupByField[Object.keys(attributesGroupByField)[0]].map(att => {
      return {
        order: att.columnOrder,
        name: att.column,
        highlighted: att.highlight,
      };
    });
    this.columns.sort((a, b) => a.order - b.order);

    const attributesGroupByColumns = this.groupBy(this.data.attributes, 'columnOrder');
    this.fields = attributesGroupByColumns[Object.keys(attributesGroupByColumns)[0]].map(att => {
      return {
        order: att.fieldOrder,
        name: att.field,
        highlighted: att.highlight,
      };
    });
    this.fields.sort((a, b) => a.order - b.order);
  }

  groupBy(array, property) {
    return array.reduce(function(rv, x) {
      (rv[x[property]] = rv[x[property]] || []).push(x);
      return rv;
    }, {});
  }

}
