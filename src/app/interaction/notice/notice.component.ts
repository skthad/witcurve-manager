import { Component, OnDestroy, OnInit } from '@angular/core';
import {notices} from './notice-data';
import { StaffService } from '../../_service/staff.service';
import { Subscription } from 'rxjs';
import { AuthenticationService } from '../../_service/auth.service';

@Component({
  selector: 'app-notice',
  templateUrl: './notice.component.html',
  styleUrls: ['./notice.scss']
})
export class NoticeComponent implements OnInit, OnDestroy {
  userContext;
  noticeData = notices;
  selectedStartDate = new Date();
  selectedEndDate = new Date();
  minDate = new Date();
  maxDate = new Date();
  selectedClasses = [];
  selectedSections = [];
  tagsData: any[] = [
    {label: 'Tag1', id: '1'},
    {label: 'Tag2', id: '2'},
    {label: 'Tag3', id: '3'},
    {label: 'Tag4', id: '4'},
    {label: 'Tag5', id: '5'},
    {label: 'Tag6', id: '6'},
    {label: 'Tag7', id: '7'},
    {label: 'Tag8', id: '8'},
    {label: 'Tag9', id: '9'},
  ];
  tagsLabel='name';
  tagsValueBy='id';

  subscriptionList: Subscription[] = [];

  constructor(private authenticationService: AuthenticationService,
              private staffService: StaffService) {}

  ngOnInit() {
    this.subscriptionList.push(this.authenticationService.getUserContextObservable().subscribe((data) => {
      this.userContext = data;
      this.selectedStartDate = this.minDate = new Date(this.userContext.currentSessionStartDate);
      this.selectedEndDate = this.maxDate = new Date(this.userContext.currentSessionEndDate);
      console.log(this.userContext);
      this.staffService.getStaffNotices(this.userContext.currentUser.id, this.userContext.currentSessionStartDate, this.userContext.currentSessionEndDate)
        .subscribe((data) => {
          console.log(data);
      });
    }));

  }


  changeDate(dateType) {
    console.log(dateType);
  }

  tagsChanged($event) {
    console.log($event);
  }

  filterChanged(type, $event) {
    this[type] = $event;
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
