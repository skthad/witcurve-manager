import { Component, OnInit } from '@angular/core';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {SettingsService} from '../../_service/settings.service';
import * as moment from 'moment';
import {MatDialog} from '@angular/material';
import {ConfirmationDialogComponent} from '../../shared/confirmation-dialog/confirmation-dialog.component';

@Component({
  selector: 'app-mark-holidays',
  templateUrl: './mark-holidays.component.html',
  styleUrls: ['./mark-holidays.component.scss']
})
export class MarkHolidaysComponent implements OnInit {
  holidayList;
  schoolInfoId;
  holidayName;
  holidayDesc;
  eventDate;
  evName;
  evDesc;
  grade = null;
  eventType = 'HOLIDAY';
  moment = moment;
  uc;
  constructor(private authService: AuthenticationService, private router: Router, private toastr: ToastrService,
              private settingsService: SettingsService, public dialog: MatDialog) { }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.settingsService.getHolidaysAndSchoolEvents().subscribe(data => {
        this.holidayList = data;
      });
    }
  }

  createEvent() {
    if (!this.evName) {
      this.toastr.error('Name Of Holiday Is Required', 'Error', {closeButton: true});
    } else if (!this.evDesc) {
      this.toastr.error('Please Provide Holiday Description', 'Error', {closeButton: true});
    } else {
      const holidayObj = {
        'name': this.evName,
        'grade': this.grade,
        'description': this.evDesc,
        'type': 'SCHOOL_EVENT',
        'date': this.moment(this.eventDate).format('YYYY-MM-DD'),
        'eventStartTime': null,
        'eventEndTime': null,
        'studentId': null,
        'standardId': null,
        'staffId': null,
        'schoolInfoId': localStorage.getItem('schoolInfoId')
      };

      this.settingsService.createEvent([holidayObj]).subscribe(data => {
        this.eventDate = null;
        this.evDesc = null;
        this.evName = null;
        this.grade = null;
        this.settingsService.getHolidaysAndSchoolEvents().subscribe(data => {
          this.holidayList = data;
        });
        this.toastr.success('Event Saved', 'Success', {closeButton: true});
        this.holidayList.push(holidayObj);
      }, err => {
        this.toastr.error(err, 'Error', {closeButton: true});
      });
    }
  }

  changeClass($event) {
    this.grade = $event;
  }

  choosedDate(ev) {
    if (!ev.chosenLabel) {
      this.toastr.error('Select Date Range', 'Error', {closeButton: true});
    } else if (!this.holidayName) {
      this.toastr.error('Name Of Holiday Is Required', 'Error', {closeButton: true});
    } else if (!this.holidayDesc) {
      this.toastr.error('Please Provide Holiday Description', 'Error', {closeButton: true});
    } else {
      const holidayObj = {
        'name': this.holidayName,
        'description': this.holidayDesc,
        'type': 'HOLIDAY',
        'date': ev.chosenLabel.split(' - ')[0],
        'endDate': ev.chosenLabel.split(' - ')[1],
        'eventStartTime': null,
        'eventEndTime': null,
        'studentId': null,
        'standardId': null,
        'staffId': null,
        'grade': null,
        'schoolInfoId': localStorage.getItem('schoolInfoId')
      };

      this.settingsService.createEvent([holidayObj]).subscribe(data => {
        this.holidayDesc = null;
        this.holidayName = null;
        this.settingsService.getHolidaysAndSchoolEvents().subscribe(data => {
          this.holidayList = data;
        });
        this.toastr.success('Holiday Saved', 'Success', {closeButton: true});
        this.holidayList.push(holidayObj);
      }, err => {
        this.toastr.error(err, 'Error', {closeButton: true});
      });
    }
  }

  deleteHoliday(h, index) {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: 'Do you confirm deletion of this Event',
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.settingsService.deleteEvent(h.id).subscribe(data => {
          this.holidayList.splice(index, 1);
          this.toastr.success('Deletion Successful', 'Sussecc', {closeButton: true});
        });
      }
    });
  }

}
