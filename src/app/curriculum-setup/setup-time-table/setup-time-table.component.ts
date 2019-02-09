import {Component, OnInit} from '@angular/core';
import {ToastrService} from 'ngx-toastr';
import {StandardService} from '../../_service/standard.service';
import {GlobalService} from '../../_service/global.service';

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
  selectedCloneClass;
  selectedCloneStandardId;

  gsdData = [];
  cloneGsdData = [];

  constructor(private toastr: ToastrService,
              private standardService: StandardService,
              private globalService: GlobalService) {
  }

  ngOnInit() {}

  setInitialValues() {
    this.header = [];
    this.gsdData = [];
    this.cloneGsdData = [];
    this.gsdAlreadyExist = true;

    this.neworCloneTimeTable = null;
    this.selectedCloneClass = null;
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
      })
    }
  }

  cloneClassChanged($event) {
    this.selectedCloneClass = $event;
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
      })
    }
  }

  savePreview(gsds) {
    for (const gsd of gsds) {
      gsd.standard = {
        id: this.standardId
      };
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

  deletePreview() {

  }

}
