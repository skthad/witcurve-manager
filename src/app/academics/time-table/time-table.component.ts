import {Component, Input, OnInit} from '@angular/core';
import {ToastrService} from 'ngx-toastr';
import {GlobalService} from '../../_service/global.service';
import {AuthoritiesService} from '../../_service/authorities.service';
import {AuthenticationService} from '../../_service/auth.service';
import {Router} from '@angular/router';
import {StaffService} from '../../_service/staff.service';

@Component({
  selector: 'app-time-table',
  templateUrl: './time-table.component.html',
  styleUrls: ['./time-table.component.scss']
})
export class TimeTableComponent implements OnInit {
  uc;
  schoolInfoId;
  @Input() staffId;
  slotCourseDetails = [];
  daysOfWeek = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  constructor(private toastr: ToastrService,
              private globalService: GlobalService,
              private staffService: StaffService,
              private authoritiesService: AuthoritiesService,
              private authenticationService: AuthenticationService,
              private router: Router) { }

  ngOnInit() {
    this.uc = this.authenticationService.getUserContext();
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      if (!this.staffId) {
        this.staffId = this.uc.currentUser.staffDTO.id;
      }
      this.staffService.getTeacherSlotCourseDetail(this.staffId).subscribe(scd => {
        for (const day of this.daysOfWeek) {
          const dayObj = {
            day: day,
            period: [],
          };
          for (const unit of scd) {
            if (unit.dayOfWeek === day) {
              const start = this.globalService.convertTimeValuetoTime(unit.gsd.start);
              unit.st = this.globalService.addAMorPMtoTime(start);
              const endTime = this.globalService.addDurationToTime(unit.gsd.start, unit.gsd.duration);
              unit.nd = this.globalService.addAMorPMtoTime(endTime);

              dayObj.period.push(unit);
            }
          }

          this.slotCourseDetails.push(dayObj);
        }

        console.log(this.slotCourseDetails);
      });
    }
  }

}
