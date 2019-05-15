import { Component, OnInit } from '@angular/core';
import {StaffService} from '../../_service/staff.service';

import * as moment from 'moment';
import {ToastrService} from 'ngx-toastr';

@Component({
  selector: 'app-sub-allocation',
  templateUrl: './sub-allocation.component.html',
  styleUrls: ['./sub-allocation.component.scss']
})
export class SubAllocationComponent implements OnInit {
  absentees = [];
  selectedAbsentee;
  moment = moment;
  day = moment().format('dddd').toUpperCase();
  slotCourseDetails = [];
  isTodayHoliday: Boolean = false;

  constructor(private staffService: StaffService, private toastr: ToastrService) {
    staffService.getTodaysAttendance().subscribe(data => {
      for (const key in data) {
        if (data[key][0].attendanceType === 'ABSENT') {
          this.absentees.push(data[key][0]);
        }
      }
    });
  }

  ngOnInit() {
    this.isTodayHoliday = this.staffService.isTodayHoliday();
  }

  selectAbsentee(ev, ab) {
    this.selectedAbsentee = ab;
    this.staffService.getTeacherSlotCourseDetail(ab.staffId).subscribe(scd => {
      this.slotCourseDetails = [];
      // @ts-ignore
      for (const period of scd) {
        if (period.dayOfWeek === this.day) {
          this.slotCourseDetails.push({period: period, edit: false, subsel: 0});
        }
      }
      for (const scd1 of this.slotCourseDetails) {
        this.staffService.getSubstituteTeacher(scd1.period.gsd.id, ab.staffId).subscribe(sub => {
          // @ts-ignore
          if (sub.length > 0) {
            scd1.selectedSub = sub[0];
          }
        });
      }
    });
  }

  getSubOptions(scd) {
    console.log(scd, this.selectedAbsentee);
    this.staffService.getSubstituteSuggestions(scd.period.gsd.id, this.selectedAbsentee.staffId).subscribe(subs => {
      scd.substitutes = subs;
      scd.edit = true;
    });
  }

  staffSelected(scd) {
    console.log(scd);
    if (scd.subsel) {
      const subObj = {
        'scd': {
          'id': scd.period.id
        },
        'teacher': {
          'id': parseInt(scd.subsel, 10)
        },
        'date': this.moment().format('YYYY-MM-DD')
      };
      if (scd.selectedSub && scd.selectedSub.id) {
        subObj['id'] = scd.selectedSub.id;
      }

      this.staffService.setSubstituteTeacher(subObj).subscribe((teacher) => {
        scd.edit = false;
        scd.selectedSub = teacher;
        this.toastr.success('Substitute Allocated', 'Success', { closeButton: true });
        return;
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
        return;
      });
    } else {
      scd.edit = false;
    }
  }

}
