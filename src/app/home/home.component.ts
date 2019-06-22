import {Component, OnDestroy, OnInit} from '@angular/core';
import {AuthoritiesService} from '../_service/authorities.service';
import {StudentService} from '../_service/student.service';
import {AuthenticationService} from '../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import * as moment from 'moment';
import {forkJoin} from 'rxjs';
import {StaffService} from '../_service/staff.service';
import {GlobalService} from '../_service/global.service';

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
  classTeacherStandardId;

  attendanceList;
  leaveRequests;
  birthdays = [1];
  inbox;
  events;

  attendanceChart = {
    data: [],
    columnNames: ['Field', 'Value'],
    options:  {colors : ['#fa9055', '#ff5351', '#3664e3'], backgroundColor: '#fafafa', legend: 'none',
      chartArea: {width: '90%', height: '90%'}, enableInteractivity: false, pieSliceText: 'none',
      reverseCategories: true}
  };

  moment = moment;

  constructor(private authService: AuthenticationService,
              private authoritiesService: AuthoritiesService,
              private studentService: StudentService,
              private staffService: StaffService,
              private toastr: ToastrService,
              private globalService: GlobalService,
              private router: Router) {}

  ngOnInit(): void {
    this.uc = this.authService.getUserContext();
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.isTeachingStaff = this.authoritiesService.isTeachingStaff();
      if (this.isTeachingStaff) {
        this.staffStandards = this.uc.staffStandards;
        this.userId = this.uc.currentUser.id;
        this.staffId = this.uc.currentUser.staffDTO.id;

        let count = 0;
        for (const ss of this.staffStandards) {
          if (this.staffId === ss.classTeacherId) {
            this.classTeacherStandardId = ss.id;
            this.staffStandards.splice(0, 0, this.staffStandards.splice(count, 1)[0]);
            break;
          }
          count++;
        }
        if (this.classTeacherStandardId) {
          this.fetchLeaveLetters();
        }
        this.fetchAttendance();
        this.fetchMeetingsAndInbox();
        this.fetchUpcomingEvents();
      }
    }
  }

  fetchAttendance() {
    forkJoin(
      this.staffStandards.map(ss => this.studentService.getTodaysAttendanceByClassId(ss.id))
    ).subscribe((response: any[]) => {
      let index = 0;
      const attendanceList = [];
      for (const standardAttendance of response) {
        const attendance = [];
        for (const studentId of Object.keys(standardAttendance)) {
          attendance.push(standardAttendance[studentId][0]);
        }

        const standard = this.staffStandards[index];
        const item = {
          standard: standard.grade + ' ' + standard.section,
          total : attendance.length,
          present : attendance.filter((a) => a.attendanceType === 'PRESENT').length,
          absent : attendance.filter((a) => a.attendanceType === 'ABSENT').length,
          halfDay : attendance.filter((a) => a.attendanceType === 'HALF_DAY').length
        };

        attendanceList.push(item);
        index++;
      }

      this.attendanceList = attendanceList;
      this.attendanceChart['data'] = [
        ['Present', this.attendanceList[0].present],
        ['Absent', this.attendanceList[0].absent],
        ['Half Day', this.attendanceList[0].halfDay],
      ];
    });
  }

  fetchLeaveLetters() {
    this.studentService.getAllPendingStudentLeaveLettersforStandard(this.classTeacherStandardId).subscribe((ll: any[]) => {
      let leaveRequests = [];
      for (const studentId of  Object.keys(ll)) {
        leaveRequests = leaveRequests.concat(ll[studentId]);
      }
      this.leaveRequests = leaveRequests;
    });
  }

  approveDeclinedRequest(leave, approved) {
    leave.status = approved ? 'APPROVED' : 'DECLINED';
    this.studentService.approveDeclineLeaveRequest(leave).subscribe(data => {
      this.toastr.success('Request ' + approved ? 'Approved' : 'Declined', 'Success', { closeButton: true });
      this.fetchLeaveLetters();
    }, (err) => {
      this.toastr.error(err, 'Error', { closeButton: true });
      leave.status = 'PENDING';
    });
  }

  fetchMeetingsAndInbox() {
    forkJoin(
      this.staffService.getActivityLogUserId(this.userId, 'inbox', 'MEETING_REQUEST', 0),
      this.staffService.getActivityLogUserId(this.userId, 'inbox', 'PERSONAL', 0),
      this.staffService.getActivityLogUserId(this.userId, 'inbox', 'PERSONAL&boardAdminMessage=true', 0),
      this.staffService.getCount(this.userId)
    ).subscribe(([r1, r2, r3, r4]) => {
      this.inbox = {
        meetings: this.getPending(r1),
        personal: this.getUnread(r2),
        admin: this.getUnread(r3),
        count: r4
      };
    });
  }

  getUnread(r) {
    const list = [];
    for (const thread of r.content) {
      for (const message of thread.messageDTOs) {
        if (message.toUserId === this.userId && !message.read) {
          list.push(message);
        }
      }
    }
    return list;
  }

  approveRequest(m) {
    this.staffService.approveMeetingRequest(m.id).subscribe(data => {
      m.status = 'APPROVED';
    });
  }

  declineRequest(m) {
    this.staffService.declineMeetingRequest(m.id).subscribe(data => {
      m.status = 'DECLINED';
    });
  }

  getPending(r) {
    const list = [];
    for (const request of r.content) {
      if (request.status === 'PENDING' && request.toUserId === this.userId) {
        list.push(request);
      }
    }
    return list;
  }

  fetchUpcomingEvents() {
    this.staffService.getUpcomingEventsForStaff(this.staffId).subscribe(r => {
      this.events = r;
    });
  }

  ngOnDestroy(): void {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
