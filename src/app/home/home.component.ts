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
  birthdayStudents;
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
        this.fetchStudentBirthdays();
      }
    }
  }

  fetchAttendance() {
    this.subscriptionList.push(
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
      })
    );
  }

  fetchLeaveLetters() {
    this.subscriptionList.push(
      this.studentService.getAllPendingStudentLeaveLettersforStandard(this.classTeacherStandardId).subscribe((ll: any[]) => {
        let leaveRequests = [];
        for (const studentId of  Object.keys(ll)) {
          leaveRequests = leaveRequests.concat(ll[studentId]);
        }
        this.leaveRequests = leaveRequests;
      })
    );
  }

  approveDeclinedRequest(leave, approved) {
    leave.status = approved ? 'APPROVED' : 'DECLINED';
    this.subscriptionList.push(
      this.studentService.approveDeclineLeaveRequest(leave).subscribe(data => {
        this.toastr.success('Request ' + approved ? 'Approved' : 'Declined', 'Success', { closeButton: true });
        this.fetchLeaveLetters();
      }, (err) => {
        this.toastr.error(err, 'Error', { closeButton: true });
        leave.status = 'PENDING';
      })
    );
  }

  fetchMeetingsAndInbox() {
    this.subscriptionList.push(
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
      })
    );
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
    this.markRead(m);
    this.subscriptionList.push(
      this.staffService.approveMeetingRequest(m.id).subscribe(data => {
        this.fetchMeetingsAndInbox();
      })
    );
  }

  declineRequest(m) {
    this.markRead(m);
    this.subscriptionList.push(
      this.staffService.declineMeetingRequest(m.id).subscribe(data => {
        this.fetchMeetingsAndInbox();
      })
    );
  }

  markRead(m) {
    for (const mess of m.messageDTOs) {
      if (!mess.read && mess.toUserId === this.userId) {
        this.staffService.readMessageThread(mess.id).subscribe(data => {
          mess.read = true;
        });
      }
    }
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
    this.subscriptionList.push(
      this.staffService.getUpcomingEventsForStaff(this.staffId).subscribe(r => {
        this.events = r.map(event => {
          return {
            date: moment(event.date).format('DD/MM/YYYY'),
            title: this.getEventTitle(event),
            color: this.getEventColor(event.type),
            type: event.type
          };
        });
      })
    );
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

  fetchStudentBirthdays() {
    this.subscriptionList.push(
      forkJoin(
        this.staffStandards.map(ss => this.studentService.getStudentByStandardId(ss.id))
      ).subscribe((r: any[]) => {
        const today = moment(new Date()).format('MM-DD');
        let birthdayStudents = [];
        let index = 0;
        for (const studentList of r) {
          const standard = this.staffStandards[index];
          const standardName = standard.grade + ' ' + standard.section;
          birthdayStudents = birthdayStudents
            .concat(
              studentList
                .filter(s => s.dateOfBirth.indexOf(today) === 5)
                .map(s => ({...s, standardName}))
            );
          index++;
        }
        this.birthdayStudents = birthdayStudents;
        console.log(this.birthdayStudents);
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
