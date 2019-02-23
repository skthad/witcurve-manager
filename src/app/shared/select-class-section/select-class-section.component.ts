import {Component, EventEmitter, Inject, OnInit, Output, ViewEncapsulation} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from '@angular/material';
import {GlobalService} from '../../_service/global.service';

export const csList = [
  {
    'createdBy': 'staff',
    'createdDate': '2018-12-03T17:12:48.095Z',
    'lastModifiedBy': 'staff',
    'id': 1,
    'grade': 'I',
    'section': 'A',
    'classTeacherId': 1,
    'term': {
      'createdDate': '2019-01-11T06:07:35.252Z',
      'lastModifiedDate': '2019-01-11T06:07:35.252Z',
      'id': 1
    },
    'schoolInfo': {
      'createdDate': '2019-01-11T06:07:35.252Z',
      'lastModifiedDate': '2019-01-11T06:07:35.252Z',
      'id': 1,
      'school': {
        'createdDate': '2019-01-11T06:07:35.252Z',
        'lastModifiedDate': '2019-01-11T06:07:35.252Z',
        'id': 1
      }
    }
  }
];

@Component({
  selector: 'select-class-section',
  templateUrl: './select-class-section.component.html',
  styleUrls: [
    'select-class-section.component.scss'
  ]
})
export class SelectClassSectionComponent implements OnInit {
  csRaw;
  gradeList;
  csFormatted;
  selectedCS;
  @Output() selectedClass = new EventEmitter();

  constructor(public dialog: MatDialog,
              private globalService: GlobalService) {}

  ngOnInit() {
    this.updateGradeList();
  }

  updateGradeList() {
    this.globalService.getStandardListForSchool()
      .subscribe((data) => {
        this.csRaw = data;
        this.formatCSRaw();
      });
  }

  openDialog(): void {
    const dialogRef = this.dialog.open(SelectCSDialog, {
      width: '400px',
      data: {csFormatted: this.csFormatted}
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('The dialog was closed');
      this.selectedClass.emit(result);
      this.selectedCS = result;
    });
  }

  formatCSRaw() {
    const gradeList = [];
    const csFormatted = [];
    for (const cs of this.csRaw) {
      if (gradeList.indexOf(cs.grade) === -1) {
        gradeList.push(cs.grade);
      }
    }

    for (const gr of gradeList) {
      const sectionList = [];
      for (const cs of this.csRaw) {
        if (cs.grade === gr) {
          sectionList.push({section: cs.section, isSelected: false});
        }
      }
      csFormatted.push({grade: gr, sections: sectionList});
    }

    this.gradeList = gradeList;
    this.csFormatted = csFormatted;
  }
}

@Component({
  selector: 'select-cs-dialog',
  templateUrl: './select-cs-dialog.html',
  styleUrls: [
    'select-class-section.component.scss'
  ],
  encapsulation: ViewEncapsulation.None
})
export class SelectCSDialog {
  selectedClass;

  constructor(
    public dialogRef: MatDialogRef<SelectCSDialog>,
    @Inject(MAT_DIALOG_DATA) public data: any) {
    const {csFormatted} = data;
    console.log(csFormatted);
  }

  onNoClick(): void {
    this.dialogRef.close(this.selectedClass);
  }

  classSelectionDone() {
    this.dialogRef.close(this.data.csFormatted);
  }

  selectClass(cs) {
    this.selectedClass = cs;
  }

  isAllSelected() {
    for (const sec of this.selectedClass.sections) {
      if (!sec.isSelected) {
        return false;
      }
    }

    return true;
  }

  selectSection(sect) {
    const isAllSelected = this.isAllSelected();
    if (sect === 'ALL') {
      if (!isAllSelected) {
        for (const sec of this.selectedClass.sections) {
          sec.isSelected = true;
        }
      } else {
        for (const sec of this.selectedClass.sections) {
          sec.isSelected = false;
        }
      }
    } else {
      for (const std of this.data.csFormatted) {
        if (std.grade === this.selectedClass.grade) {
          for (const sec of std.sections) {
            if (sec.section === sect.section) {
              sec.isSelected = !sec.isSelected;
            }
          }
        }
      }
    }
  }

}
