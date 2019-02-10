import {Component, OnInit, ViewChild, Inject} from '@angular/core';
import {ToastrService} from 'ngx-toastr';
import {StandardService} from '../../_service/standard.service';
import {GlobalService} from '../../_service/global.service';
import {ConfirmDeleteService} from '../../shared/confirm-delete/confirm-delete.service';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from '@angular/material/dialog';

@Component({
  selector: 'app-setup-timetable',
  templateUrl: './setup-time-table.component.html',
  styleUrls: ['./setup-time-table.component.scss']
})
export class SetupTimeTableComponent implements OnInit {

  header = [];
  grade;
  standardId;

  gsdAlreadyExist = true;

  neworCloneTimeTable;
  selectedCloneGrade;
  selectedCloneStandardId;


  /*same preview is required for these grades*/
  cloneToStandards = [];

  gsdData = [];
  cloneGsdData = [];

  showCloneToOthersPopup = false;

  constructor(private toastr: ToastrService,
              private standardService: StandardService,
              private globalService: GlobalService,
              public modalService: NgbModal,
              public dialog: MatDialog) {
  }

  ngOnInit() {}

  setInitialValues() {
    this.header = [];
    this.gsdData = [];
    this.cloneGsdData = [];
    this.gsdAlreadyExist = true;

    this.neworCloneTimeTable = null;
    this.selectedCloneGrade = null;
    this.selectedCloneStandardId = null;
  }

  changeClass($event) {
    this.grade = $event;
    this.setInitialValues();
    this.standardId = null;
  }

  sectionChanged($event) {
    this.standardId = $event;
    this.setInitialValues();
    if (this.standardId) {
      this.standardService.getActiveGSDsByStandardId(this.standardId).subscribe((data) => {
        if (data && data.length > 0) {
          this.gsdAlreadyExist = true;
          this.gsdData = data;
        } else {
          this.gsdAlreadyExist = false;
          this.gsdData = [];
        }
      }, (err) => {
        this.toastr.error('Error while Fetching Timetable', 'Error', { closeButton: true });
      });
    }
  }

  cloneClassChanged($event) {
    this.selectedCloneGrade = $event;
    this.selectedCloneStandardId = null;
  }

  cloneSectionChanged($event) {
    this.selectedCloneStandardId = $event;
    if (this.selectedCloneStandardId) {
      this.standardService.getActiveGSDsByStandardId(this.selectedCloneStandardId).subscribe((data) => {
        if (data && data.length > 0) {
          this.cloneGsdData = data;
        } else {
          this.cloneGsdData = [];
        }
      });
    }
  }

  deletePreview() {

  }

  savePreview(gsds) {
    for (const gsd of gsds) {
      gsd.standard = {
        id: this.standardId
      };
    }
    this.openDialog(gsds);
  }

  openDialog(gsds): void {
    this.showCloneToOthersPopup = true;
    this.cloneToStandards = [];
    const dialogRef = this.dialog.open(CloneToOthersDialogComponent, {
      width: '600px',
      data: gsds
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log(result);
      if (result && result.cloneToOthers) {
        this.cloneToStandards = result.cloneToStandards;
        this.saveGsds(gsds, true);
      } else {
        this.saveGsds(gsds, false);
      }
      this.showCloneToOthersPopup = false;
    });
  }

  saveGsds(gsds, cloneToOthers) {
    const newGsds = [];
    if (cloneToOthers) {
    //  todo add new gsd here based on this.cloneToStandards
    } else {
      newGsds = gsds;
    }
    this.standardService.createGSDs(gsds).subscribe((data) => {
      console.log(data);
      this.gsdAlreadyExist = true;
      this.gsdData = data;
      this.toastr.success('Created Setup Timetable', 'Success', { closeButton: true });
    }, error => {
      console.log(error);
      this.gsdAlreadyExist = false;
      this.toastr.error('Error while creating setup timetabe', 'Error', { closeButton: true });
    });
  }
}

@Component({
  selector: 'app-clone-to-others-dialog',
  templateUrl: './clone-to-others-dialog.component.html',
})
export class CloneToOthersDialogComponent {
  /*same preview is required for these grades*/
  cloneToGrades = [];
  cloneToStandards = [];

  constructor(
    public dialogRef: MatDialogRef<CloneToOthersDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data) {}

  onNoClick(): void {
    this.dialogRef.close();
  }

  cloneToGradesChanged($event) {
    this.cloneToGrades = $event;
  }

  cloneToSectionsChanged($event) {
    this.cloneToStandards = $event;
  }
}

