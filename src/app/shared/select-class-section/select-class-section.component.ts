import {Component, EventEmitter, Inject, Input, OnInit, Output, ViewEncapsulation} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from '@angular/material';
import {GlobalService} from '../../_service/global.service';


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
  dialogRef;
  @Output() selectedClass = new EventEmitter();
  @Input() selectedStandardIds;
  @Input() isEditMode = true;

  constructor(public dialog: MatDialog,
              private globalService: GlobalService) {}

  ngOnInit() {
    this.updateGradeList();
  }

  updateGradeList() {
    this.globalService.getStandardListForSchoolInfo()
      .subscribe((data) => {
        this.csRaw = data;
        this.formatCSRaw();
      });
  }

  openDialog(): void {
    if (this.dialogRef || !this.isEditMode) { return; }
    this.csFormatted.map(cls => {
      cls.sections.map(section => {
        if (this.selectedStandardIds.includes(section.stdId)) {
          section.isSelected = true;
        }
      });
    });
    this.dialogRef = this.dialog.open(SelectCSDialogComponent, {
      width: '400px',
      disableClose: true,
      data: {
        csFormatted: this.csFormatted,
      },
    });

    this.dialogRef.afterClosed().subscribe(result => {
      this.dialogRef = undefined;
      this.selectedClass.emit(result);
      this.selectedCS = result;
    });
  }

  closeDialog() {
    if (this.dialogRef) {
      this.dialogRef.close();
    }
  }

  setAllUnselected() {
    for (const std of this.csFormatted) {
      for (const sec of std.sections) {
        sec.isSelected = false;
      }
    }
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
          sectionList.push({section: cs.section, stdId: cs.id, isSelected: false});
        }
      }
      csFormatted.push({grade: gr, sections: sectionList});
    }

    this.gradeList = gradeList;
    this.csFormatted = csFormatted;

    const alreadyExistingCsFormatted = [];
    const alreadyExistingCsFormattedObj = {};
    this.csFormatted.map(cls => {
      cls.sections.map(section => {
        if (this.selectedStandardIds.includes(section.stdId)) {
          section.isSelected = true;
          if (!alreadyExistingCsFormattedObj[cls.grade]) {
            alreadyExistingCsFormattedObj[cls.grade] = [];
          }
          alreadyExistingCsFormattedObj[cls.grade].push(Object.assign({}, section));
        }
      });
    });
    Object.keys(alreadyExistingCsFormattedObj).map(grade => {
      alreadyExistingCsFormatted.push({
        grade,
        sections: alreadyExistingCsFormattedObj[grade]
      });
    });
    if (alreadyExistingCsFormatted && alreadyExistingCsFormatted.length > 0) {
      setTimeout(() => {
        this.selectedClass.emit(alreadyExistingCsFormatted);
      }, 1000);
    }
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
export class SelectCSDialogComponent {
  selectedClass;

  constructor(
    public dialogRef: MatDialogRef<SelectCSDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any) {
    const {csFormatted} = data;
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
