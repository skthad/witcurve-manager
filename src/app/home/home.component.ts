import {Component, OnDestroy, OnInit} from '@angular/core';
import {AuthoritiesService} from '../_service/authorities.service';
import {AuthenticationService} from '../_service/auth.service';
import {Router} from '@angular/router';
import * as moment from 'moment';
import {HomeService} from './home.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit, OnDestroy {

  subscriptionList = [];

  uc;
  schoolInfoId;
  userId;
  staffId;
  staffStandards;
  isTeachingStaff;
  classStandard;

  events;
  homeContent;

  moment = moment;

  constructor(private authService: AuthenticationService,
              private authoritiesService: AuthoritiesService,
              private homeService: HomeService,
              private router: Router) {}

  ngOnInit(): void {
    this.uc = this.authService.getUserContext();
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.userId = this.uc.currentUser.id;
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.isTeachingStaff = this.authoritiesService.isTeachingStaff();
      this.fetchHomeContent();

      if (this.isTeachingStaff) {
        this.staffStandards = this.uc.staffStandards;
        this.staffId = this.uc.currentUser.staffDTO.id;

        let count = 0;
        for (const ss of this.staffStandards) {
          if (this.staffId === ss.classTeacherId) {
            this.classStandard = ss;
            this.staffStandards.splice(0, 0, this.staffStandards.splice(count, 1)[0]);
            break;
          }
          count++;
        }
      }
    }
  }

  fetchHomeContent() {
    this.homeService.getHomeContent(this.userId, this.schoolInfoId, false).subscribe(r => {
      this.homeContent = r;
      this.setUpcomingEvent();
    });
  }

  setUpcomingEvent() {
      this.events = this.homeContent.upcomingEvents.map(event => {
        return {
          date: moment(event.date).format('DD/MM/YYYY'),
          title: this.getEventTitle(event),
          color: this.getEventColor(event.type),
          type: event.type
        };
      });
  }

  getEventColor(type) {
    switch (type) {
      case 'HOLIDAY':
      case 'SCHOOL_EVENT':
        return 'red';
      case 'TEST':
      case 'ASSIGNMENT':
        return 'green';
      default:
        return 'blue';
    }
  }

  getEventTitle(event) {
    if (event.type === 'ASSIGNMENT' || event.type === 'TEST') {
      return event.standardName + ', ' + event.name;
    } else {
      return event.name;
    }
  }

  update() {
    this.fetchHomeContent();
  }

  ngOnDestroy(): void {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
