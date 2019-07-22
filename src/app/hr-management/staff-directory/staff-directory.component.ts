import {Component, OnInit, ViewChild} from '@angular/core';
import {MatDialog, MatPaginator, MatSort, MatTableDataSource} from '@angular/material';
import {StaffService} from '../../_service/staff.service';
import {Router} from '@angular/router';
import {ExcelService} from '../../_service/excel.service';
import {SelectionModel} from '@angular/cdk/collections';
import {ToastrService} from 'ngx-toastr';
import {animate, style, transition, trigger} from '@angular/animations';
import {MessageService} from '../../_service/message.service';
import {ConfirmationDialogComponent} from '../../shared/confirmation-dialog/confirmation-dialog.component';

@Component({
  selector: 'app-staff-directory',
  templateUrl: './staff-directory.component.html',
  styleUrls: ['./staff-directory.component.scss'],
  animations: [
    trigger('slideInOut', [
      transition(':enter', [
        style({transform: 'translateX(100%)'}),
        animate('250ms ease-in', style({transform: 'translateX(0%)'}))
      ]),
      transition(':leave', [
        animate('250ms ease-in', style({transform: 'translateX(100%)'}))
      ])
    ])
  ]
})
export class StaffDirectoryComponent implements OnInit {
  staffList = [];
  deactivatedStaffList = [];
  staffListForTable = [];
  showSlidePane = false;
  sendMessage = false;
  sendMail = false;
  messageBody = '';
  email = {
    subject: '',
    body: ''
  };
  displayedColumns: string[] = ['select', 'employeeId', 'name', 'mob', 'subjects'];
  displayedColumnsD: string[] = ['employeeId', 'name', 'mob', 'action'];
  dataSource: MatTableDataSource<any>;
  dataSourceD: MatTableDataSource<any>;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  selection = new SelectionModel<any>(true, []);

  constructor(private staffService: StaffService, private router: Router,
              private excelService: ExcelService,
              private toastr: ToastrService, private messService: MessageService,
              public dialog: MatDialog) {}

  ngOnInit() {
    this.getStaffList();
  }

  getStaffList() {
    this.staffService.getStaffListBySchoolInfoId()
      .subscribe((data) => {
        this.staffListForTable = [];
        this.staffList = [];
        for (const staff of data) {
          this.staffListForTable.push({
            id: staff.id,
            name: staff.firstName + ' ' + staff.lastName,
            employeeId: staff.employeeId,
            subjects: staff.subjects,
            primaryPhone: staff.primaryPhone
          });
        }
        this.staffList = data;
        this.dataSource = new MatTableDataSource(this.staffListForTable);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.dataSource.filterPredicate = (data, filter) => {
          const sub = data.subjects ? data.subjects.join('') : '';
          const dataStr = data.employeeId.toLowerCase() + data.name.toLowerCase() + data.primaryPhone + sub.toLowerCase();
          return dataStr.indexOf(filter) !== -1;
        };
      });
  }

  tabChanged(ev) {
    if (ev.index === 1) {
      this.getDeactivatedStaffList();
    } else {
      this.getStaffList();
    }
  }

  reActivateStaff(row) {
    console.log(row);
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: 'Do you confirm reactivating staff named ' + row.name,
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.staffService.reActivateStaffById(row.id).subscribe(data => {
          this.toastr.success('Student Reactivated', 'Success', {closeButton: true});
          this.getDeactivatedStaffList();
        }, err => {
          this.toastr.error(err, 'Error', {closeButton: true});
        });
      }
    });
  }

  getDeactivatedStaffList() {
    this.deactivatedStaffList = [];
    this.staffService.getDeactivatedStaffBySchoolInfoId().subscribe(dsl => {
      this.deactivatedStaffList = [];
      for (const staff of dsl) {
        this.deactivatedStaffList.push({
          id: staff.id,
          name: staff.firstName + ' ' + staff.lastName,
          employeeId: staff.employeeId,
          subjects: staff.subjects,
          primaryPhone: staff.primaryPhone
        });
      }

      this.dataSourceD = new MatTableDataSource(this.deactivatedStaffList);
    });
  }

  /** Whether the number of selected elements matches the total number of rows. */
  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  masterToggle() {
    this.isAllSelected() ?
      this.selection.clear() :
      this.dataSource.data.forEach(row => this.selection.select(row));
  }

  applyFilter(filterValue: string) {
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  applyFilterD(filterValue: string) {
    this.dataSourceD.filter = filterValue.trim().toLowerCase();

    if (this.dataSourceD.paginator) {
      this.dataSourceD.paginator.firstPage();
    }
  }

  bulkAction($event) {
    if (!this.selection['_selected']) {
      this.toastr.error('Select Staff to Proceed', 'Error', { closeButton: true });
      return;
    }
    if ($event === 'EXCEl') {
      this.exportAsExcel();
    } else if ($event === 'MESSAGE') {
      this.sendMail = false;
      this.sendMessage = true;
      this.showSlidePane = true;
    } else if ($event === 'MAIL') {
      this.sendMessage = false;
      this.sendMail = true;
      this.showSlidePane = true;
    }
  }

  postBulkMessage() {
    if (this.messageBody.trim() === '') {
      this.toastr.error('Message Body is Empty', 'Error', { closeButton: true });
      return;
    } else {
      const messObj = {body: this.messageBody};
      const staffList = [];
      for (const selS of this.selection['_selected']) {
        staffList.push(selS.id);
      }
      messObj['staffList'] = staffList.join(',');

      this.messService.postBulkMessage(messObj).subscribe(() => {
        this.toastr.success('Message Sent', 'Success', { closeButton: true });
        this.messageBody = '';
        this.showSlidePane = false;
        this.sendMessage = false;
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    }
  }

  postBulkMail() {
    if (this.email.subject.trim() === '') {
      this.toastr.error('Email Subject is Empty', 'Error', { closeButton: true });
      return;
    } else if (this.email.body.trim() === '') {
      this.toastr.error('Email Body is Empty', 'Error', { closeButton: true });
      return;
    } else {
      const mailObj = {subject: this.email.subject, body: this.email.body};
      const staffList = [];
      for (const selS of this.selection['_selected']) {
        staffList.push(selS.id);
      }
      mailObj['staffList'] = staffList.join(',');

      this.messService.postBulkEmail(mailObj).subscribe(() => {
        this.toastr.success('Email Sent', 'Success', { closeButton: true });
        this.showSlidePane = false;
        this.sendMail = false;
        this.email.subject = '';
        this.email.body = '';
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    }
  }

  isSelected(staff) {
    for (const s of this.selection['_selected']) {
      if (staff.id === s.id) {
        return true;
      }
    }

    return false;
  }

  exportAsExcel() {
    const exportJson = [];
    for (const staff of this.staffList) {
      if (this.isSelected(staff)) {
        exportJson.push({
          'Employee Id': staff.employeeId,
          'Joining Date': staff.joiningDate,
          'First Name': staff.firstName,
          'Middle Name': staff.middleName,
          'Last Name': staff.lastName,
          'Staff Type': staff.type,
          'Highest Qualification': staff.highestEducationalQualification,
          'DOB': staff.dateOfBirth,
          'Gender': staff.gender,
          'User Name': staff.userName,
          'Primary Phone': staff.primaryPhone,
          'Secondary Phone': staff.secondaryPhone,
          'Email': staff.email,
          'Blood Group': staff.bloodGroup,
          'Leave Accrued': staff.leaveAccrual,
          'House/Flat No.': staff.address1,
          'Location': staff.address2,
          'City': staff.city,
          'District': staff.district,
          'State': staff.state,
          'Country': staff.country,
          'Pincode': staff.pincode,
          'Aadhar Number': staff.aadhaarNo,
          'Pan Number': staff.panNo,
          'Bank Name': staff.bankName,
          'Account Name': staff.accountName,
          'Account Number': staff.accountNumber,
          'IFSC Code': staff.ifscCode,
        });
      }
    }

    this.excelService.exportAsExcelFile(exportJson, 'Employee');
  }

  setBG(bg) {
    if (bg) {
      const temp = bg.split('_');
      return (temp[0] + (temp[1] === 'POSITIVE' ? '+' : '-'));
    } else {
      return '';
    }
  }

  redirectToProfile(row) {
    this.router.navigate([`/hr_management/staff_directory/${row.id}`]);
  }
}
