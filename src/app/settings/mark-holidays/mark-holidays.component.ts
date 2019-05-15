import { Component, OnInit } from '@angular/core';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {SettingsService} from '../../_service/settings.service';
import * as moment from 'moment';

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
  moment = moment;
  uc;
  constructor(private authService: AuthenticationService, private router: Router, private toastr: ToastrService,
              private settingsService: SettingsService) { }

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.holidayList = this.uc.holidayList;
    }
  }

  choosedDate(ev) {
    console.log(ev);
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

      this.settingsService.createHoliday([holidayObj]).subscribe(data => {
        this.toastr.success('Holiday Saved', 'Success', {closeButton: true});
        this.holidayList.push(holidayObj);
        this.authService.setUserContext().subscribe(user => {
          localStorage.setItem('user_context', JSON.stringify(user));
        });
      }, err => {
        this.toastr.error(err, 'Error', {closeButton: true});
      });
    }
  }

  deleteHoliday(h, index) {
    this.settingsService.deleteEvent(h.id).subscribe(data => {
      this.holidayList.splice(index, 1);
      this.authService.setUserContext().subscribe(user => {
        localStorage.setItem('user_context', JSON.stringify(user));
      });
      this.toastr.success('Holiday Deleted', 'Sussecc', {closeButton: true});
    });
  }

}
