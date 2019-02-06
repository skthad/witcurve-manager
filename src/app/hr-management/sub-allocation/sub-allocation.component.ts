import { Component, OnInit } from '@angular/core';
import {StaffService} from '../../_service/staff.service';

import * as moment from 'moment';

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

  constructor(private staffService: StaffService) {
    console.log(this.day);
    staffService.getTodaysAttendance().subscribe(data => {
      for (const key in data) {
        if (data[key][0].attendanceType === 'ABSENT') {
          this.absentees.push(data[key][0]);
        }
      }
    });
  }

  ngOnInit() {
  }

  selectAbsentee(ev, ab) {
    this.selectedAbsentee = ab;
    this.staffService.getTeacherSlotCourseDetail(ab.staffId).subscribe(scd => {
      this.slotCourseDetails = [];
      // @ts-ignore
      for (const period of scd) {
        if (period.dayOfWeek === this.day) {
          this.slotCourseDetails.push({period: period, isEdit: true});
        }
      }
      for (const scd1 of this.slotCourseDetails) {
        this.staffService.getSubstituteTeacher(scd1.period.gsd.id, ab.staffId).subscribe((subs) => {
          scd1.substitutes = subs;
        });
      }
    });
  }

  staffSelected(ev, scd) {
    console.log(scd);
    const subObj = {
      'scd': {
        'id': scd.period.id
      },
      'teacher': {
        'id': parseInt(ev.value, 10)
      },
      'date': this.moment().format('DD/MM/YYYY')
    };

    this.staffService.setSubstituteTeacher(subObj).subscribe((teacher) => {
      console.log(teacher);
    });
  }

}
