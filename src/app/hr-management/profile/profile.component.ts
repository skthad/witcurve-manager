import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import {StaffService} from '../../_service/staff.service';
import {ActivatedRoute, Router} from '@angular/router';
import * as moment from 'moment';
import {forkJoin} from 'rxjs';
import * as jspdf from 'jspdf';
import html2canvas from 'html2canvas';
import {ToastrService} from 'ngx-toastr';
import {MatDialog} from '@angular/material';
import {ConfirmationDialogComponent} from '../../shared/confirmation-dialog/confirmation-dialog.component';
import { faFilePdf } from '@fortawesome/free-solid-svg-icons';
import { AuthoritiesService } from '../../_service/authorities.service';

@Component({
  selector: 'staff-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit{
  @ViewChild('tabGroup') tabGroup;

  staffDBId;
  userId;
  Arr = Array;
  daysInMonth = 31;
  miy = 12;
  moment = moment;
  staffInfo;
  responsibilities;
  fullAttendance;
  faFilePdf = faFilePdf;

  inbox = {
    MEETING_REQUEST: {},
    PERSONAL: {}
  };
  outbox = {
    MEETING_REQUEST: {},
    PERSONAL: {},
    SUBJECT_NOTE: {},
  };
  inboxType = 'MEETING_REQUEST';
  outboxType = 'MEETING_REQUEST';

  leaveRequests;
  hasPayrollAccess = false;

  constructor(private staffService: StaffService, private route: ActivatedRoute, private router: Router,
              private toastr: ToastrService, public dialog: MatDialog,
              private authoritiesService: AuthoritiesService) {
    this.route.params.subscribe(params => {
      this.staffDBId = params.id;
      this.setStaffDetails();
    });
  }

  ngOnInit() {
    this.hasPayrollAccess = this.authoritiesService.hasPayrollAccess();
  }

  tabChanged(ev) {
    if (ev.index === 2) {
      this.setUpActivityLogs();
    }
  }

  setUpActivityLogs() {
    forkJoin(
      this.staffService.getActivityLogUserId(this.userId, 'inbox', 'MEETING_REQUEST'),
      this.staffService.getActivityLogUserId(this.userId, 'inbox', 'PERSONAL'),
      this.staffService.getActivityLogUserId(this.userId, 'out', 'MEETING_REQUEST'),
      this.staffService.getActivityLogUserId(this.userId, 'out', 'PERSONAL'),
      this.staffService.getActivityLogUserId(this.userId, 'out', 'SUBJECT_NOTE'),
    ).subscribe(([r1, r2, r3, r4, r5]) => {
      this.inbox.MEETING_REQUEST = r1;
      this.inbox.PERSONAL = r2;
      this.outbox.MEETING_REQUEST = r3;
      this.outbox.PERSONAL = r4;
      this.outbox.SUBJECT_NOTE = r5;
    });
  }

  getAttendance(d, i) {
    const partDate = moment(d).format('YYYY-MM-');
    const dd = (partDate + (i > 9 ? i : '0' + i));

    for (const dp of this.fullAttendance[this.staffDBId]) {
      if (dp.date === dd) {
        return dp.attendanceType.charAt(0);
      }
    }

    return '';
  }

  openDeleteDialog(staffInfo) {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: 'Do you confirm deletion of staff ' + staffInfo.firstName + ' ' + staffInfo.lastName,
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.staffService.deleteStaffById(staffInfo.id).subscribe(data => {
          this.toastr.success('Staff Deleted', 'Success', {closeButton: true});
          this.router.navigate([`/hr_management`]);
        }, err => {
          this.toastr.error(err, 'Error', {closeButton: true});
        });
      }
    });
  }

  setStaffDetails() {
    this.staffService.getStaffDetailById(this.staffDBId).subscribe(info => {
      this.staffInfo = info;
      this.userId = info.userId;
    });

    this.staffService.getStaffAttendanceForfullYearById(this.staffDBId).subscribe(attendanceData => {
      this.fullAttendance = attendanceData;
    });

    this.staffService.getLeaveLettersByStaffId(this.staffDBId).subscribe(leaveReqs => {
      this.leaveRequests = leaveReqs[('' + this.staffDBId)];
    });

    this.staffService.getResponsibilitiesByStaffId(this.staffDBId).subscribe(res => {
      this.responsibilities = res;
    });
  }

  printPayrolAsPDF() {
    const data = document.getElementById('print-pdf');
    html2canvas(data).then(canvas => {
      // Few necessary setting options
      const imgWidth = 208;
      const pageHeight = 295;
      const imgHeight = canvas.height * imgWidth / canvas.width;
      const heightLeft = imgHeight;

      const contentDataURL = canvas.toDataURL('image/png');
      const pdf = new jspdf('p', 'mm', 'a4'); // A4 size page of PDF
      const position = 0;
      pdf.addImage(contentDataURL, 'PNG', 0, position, imgWidth, imgHeight);
      pdf.save('Payslip.pdf'); // Generated PDF
    });
  }
}
