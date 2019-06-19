import {Component, OnDestroy, OnInit} from '@angular/core';
import {AuthoritiesService} from '../_service/authorities.service';
import {StudentService} from '../_service/student.service';
import {AuthenticationService} from '../_service/auth.service';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import * as moment from 'moment';
import {forkJoin} from 'rxjs';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit, OnDestroy {

  subscriptionList = [];

  uc;
  schoolInfoId;
  staffId;
  staffStandards;
  isTeachingStaff;
  classTeacherStandardId;

  attendanceMap;
  leaveRequests = [];
  meetings = [1, 1];
  inbox = [1, 1, 1, 1];
  birthdays = [1];

  attendanceChart = {
    title: 'X A',
    data: [
      ['Present', 70],
      ['Absent', 20],
      ['Late', 10],
    ],
    columnNames: ['Field', 'Value'],
    options:  {colors : ['#fa9055', '#ff5351', '#3664e3'], backgroundColor: '#fafafa', legend: 'none',
      chartArea: {width: '90%', height: '90%'}, enableInteractivity: false, pieSliceText: 'none',
      reverseCategories: true}
  };

  moment = moment;

  constructor(private authService: AuthenticationService,
              private authoritiesService: AuthoritiesService,
              private studentService: StudentService,
              private toastr: ToastrService,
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
        // for leave letters
        if (this.classTeacherStandardId) {
          this.fetchLeaveLetters();
        }

        // for attendance
        this.fetchAttendance();
      }
    }
  }

  fetchAttendance() {
    this.attendanceMap = new Map();
    forkJoin(
      this.staffStandards.map(ss => this.studentService.getTodaysAttendanceByClassId(ss.id))
    ).subscribe((response: any[]) => {
      let index = 0;
      for (const standardAttendance of response) {
        const attendance = [];
        for (const studentId of Object.keys(standardAttendance)) {
          attendance.push(standardAttendance[studentId][0]);
        }

        const counts = {
          isAttendanceAvailable : attendance.length !== 0,
          present : attendance.filter((a) => a.attendanceType === 'PRESENT').length,
          absent : attendance.filter((a) => a.attendanceType === 'ABSENT').length,
          late : attendance.filter((a) => a.attendanceType === 'LATE').length
        };

        const standard = this.staffStandards[index];
        this.attendanceMap.set(standard.grade + ' ' + standard.section, counts);
        index++;
      }
      console.log(this.attendanceMap);
    });
  }

  fetchLeaveLetters() {
    this.leaveRequests = [];
    this.studentService.getAllPendingStudentLeaveLettersforStandard(this.classTeacherStandardId).subscribe((ll: any[]) => {
      for (const studentId of  Object.keys(ll)) {
        this.leaveRequests = this.leaveRequests.concat(ll[studentId]);
      }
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

  ngOnDestroy(): void {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
