import {Component, OnInit, ViewChild, Inject, OnDestroy, Input} from '@angular/core';
import {ToastrService} from 'ngx-toastr';
import {StandardService} from '../../_service/standard.service';
import {GlobalService} from '../../_service/global.service';
import {ConfirmPopupService} from '../../shared/confirm-popup/confirm-popup.service';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from '@angular/material/dialog';
import {forkJoin, Observable, Subscription} from 'rxjs';
import {AuthenticationService} from '../../_service/auth.service';
import { AuthoritiesService } from '../../_service/authorities.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-setup-timetable',
  templateUrl: './setup-time-table.component.html',
  styleUrls: ['./setup-time-table.component.scss']
})
export class SetupTimeTableComponent implements OnInit, OnDestroy {
  schoolInfoId;
  header = [];
  grade;
  standardId;
  userContext;

  gsdAlreadyExist = true;

  neworCloneTimeTable;
  selectedCloneGrade;
  selectedCloneStandardId;


  /*same preview is required for these grades*/
  cloneToStandards = [];

  gsdData = [];
  cloneGsdData = [];

  showCloneToOthersPopup = false;

  slotAssignedStandards = [];
  slotAssignedGrades = [];

  slotUnAssignedStandards = [];
  slotUnAssignedGrades = [];
  userAccessHasWrite;

  subscriptionList: Subscription[] = [];
  constructor(private toastr: ToastrService,
              private standardService: StandardService,
              private globalService: GlobalService,
              public modalService: NgbModal,
              public dialog: MatDialog,
              private authenticationService: AuthenticationService,
              private authoritiesService: AuthoritiesService,
              private router: Router) {
    this.userContext = this.authenticationService.getUserContext();
  }

  ngOnInit() {
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.userAccessHasWrite = this.authoritiesService.hasCurriculumSetupFullAccess();
      this.updateSlotAssignedGradesAndStandards();
    }
  }

  updateSlotAssignedGradesAndStandards() {
    this.slotAssignedGrades = [];
    this.slotAssignedStandards = [];
    this.standardService.getAllStandardsWithAssignedSlots(this.schoolInfoId).subscribe((slotAssignedStandards) => {
      for (const sc of slotAssignedStandards) {
        if (!this.slotAssignedGrades.includes(sc.grade)) {
          this.slotAssignedGrades.push(sc.grade);
        }
      }
      this.slotAssignedStandards = slotAssignedStandards;
    });
  }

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

  requestDataFromMultipleSources(): Observable<any[]> {
    const response1 = this.standardService.getActiveGSDsByStandardId(this.standardId);
    const response2 = this.standardService.getAllStandardsWithUnassignedSlots(this.schoolInfoId);
    return forkJoin([response1, response2]);
  }

  sectionChanged($event) {
    this.standardId = $event;
    this.setInitialValues();
    if (this.standardId) {
      this.slotUnAssignedGrades = [];
      this.slotUnAssignedStandards = [];
      this.requestDataFromMultipleSources().subscribe(responseList => {
        if (responseList[0] && responseList[0].length > 0) {
          this.gsdAlreadyExist = true;
          this.gsdData = responseList[0];
        } else {
          this.gsdAlreadyExist = false;
          this.gsdData = [];
        }
        for (const sc of responseList[1]) {
          if (sc.id !== this.standardId) {
            if (!this.slotUnAssignedGrades.includes(sc.grade)) {
              this.slotUnAssignedGrades.push(sc.grade);
            }
            this.slotUnAssignedStandards.push(sc);
          }
        }
        console.log(this.slotUnAssignedStandards);
      }, (err) => {
        this.toastr.error(err, 'Error', { closeButton: true });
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

  deactivatePreview() {
    this.standardService.deactiveGSDsByStandardId(this.standardId).subscribe((data) => {
      this.toastr.success('Timetable deactivated', 'Success', { closeButton: true });
      this.setInitialValues();
      this.updateSlotAssignedGradesAndStandards();
      this.gsdAlreadyExist = false;
    }, (err) => {
      this.toastr.error( err, 'Error', { closeButton: true });
    })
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
      data: {
        slotUnAssignedStandards: this.slotUnAssignedStandards,
        slotUnAssignedGrades: this.slotUnAssignedGrades
      }
    });

    dialogRef.afterClosed().subscribe(result => {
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
    let newGsds = [];
    if (cloneToOthers) {
      for (const sc of this.cloneToStandards) {
        for (const gsd of gsds) {
          const newGsd = this.globalService.copyObj(gsd);
          newGsd.standard = {
            id: sc
          }
          newGsds.push(newGsd);
        }
      }
    }
    const finalGsds = newGsds.concat(gsds);
    this.standardService.createGSDs(finalGsds).subscribe((data) => {
      this.gsdAlreadyExist = true;
      this.gsdData = [];
      for (const gsd of data) {
        if (gsd.standard.id === this.standardId) {
          this.gsdData.push(gsd);
        }
      }

      this.toastr.success('Created Setup Timetable', 'Success', { closeButton: true });
    }, error => {
      console.log(error);
      this.gsdAlreadyExist = false;
      this.toastr.error(error, 'Error', { closeButton: true });
    });
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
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

