import {Component, Inject, OnInit, ViewChild} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef, MatPaginator, MatSort, MatTableDataSource} from '@angular/material';
import {StudentService} from '../../_service/student.service';
import {Router} from '@angular/router';

import * as moment from 'moment';
import {AuthenticationService} from '../../_service/auth.service';
import {ToastrService} from 'ngx-toastr';
import {ExcelService} from '../../_service/excel.service';
import {SelectionModel} from '@angular/cdk/collections';
import {animate, style, transition, trigger} from '@angular/animations';
import {MessageService} from '../../_service/message.service';
import {AuthoritiesService} from '../../_service/authorities.service';
import {GlobalService} from '../../_service/global.service';
import {ConfirmationDialogComponent} from '../../shared/confirmation-dialog/confirmation-dialog.component';

@Component({
  selector: 'app-student-directory',
  templateUrl: './student-directory.component.html',
  styleUrls: ['./student-directory.component.scss'],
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
export class StudentDirectoryComponent implements OnInit {
  studentListRaw;
  studentList = [];
  filter = '';
  filterU = '';
  filterD = '';
  unassignedStudentsList = [];
  deactivatedStudentsList = [];
  messageBody = '';
  email = {
    subject: '',
    body: ''
  };
  uc;
  roles = [];
  displayedColumns: string[] = ['select', 'admissionId', 'name', 'roll', 'grade', 'dateOfBirth', 'mob', 'action'];
  displayedColumnsTeacher: string[] = ['select', 'admissionId', 'name', 'roll', 'grade', 'dateOfBirth', 'mob'];
  displayedCol: string[] = ['admissionId', 'name', 'dateOfBirth', 'mob', 'action'];
  displayedColD: string[] = ['admissionId', 'name', 'dateOfBirth', 'mob', 'action'];
  dataSource: MatTableDataSource<any>;
  datasrc: MatTableDataSource<any>;
  dataSrcD: MatTableDataSource<any>;
  selection = new SelectionModel<any>(true, []);
  showSlidePane = false;
  sendMessage = false;
  sendMail = false;
  grade;
  isTeachingStaff = false;
  standardId;
  schoolInfoId;
  isStudentManager;
  canViewAllStudents;

  @ViewChild(MatPaginator) paginatorU: MatPaginator;
  @ViewChild(MatSort) sortU: MatSort;

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  moment = moment;

  constructor(private studentService: StudentService, private router: Router, private authService: AuthenticationService,
              public dialog: MatDialog, private excelService: ExcelService, private toastr: ToastrService,
              private messService: MessageService, private authoritesService: AuthoritiesService) {}

  ngOnInit() {
    this.uc = this.authService.getUserContext();
    if (!this.uc) {
      this.router.navigate(['/']);
    } else {
      const userType = this.uc.currentUser.type;
      this.isTeachingStaff = userType === 'TEACHING_STAFF' ? true : false;
      this.isStudentManager = this.authoritesService.isStudentManager();
      this.canViewAllStudents = this.authoritesService.canViewAllStudents();
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.roles = this.uc.currentUser.authorities;
      this.getStudentStandardList();
    }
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

  bulkAction($event) {
    if (!this.selection['_selected']) {
      this.toastr.error('Select Student to Proceed', 'Error', { closeButton: true });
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
      const studentList = [];
      for (const selS of this.selection['_selected']) {
        studentList.push(selS.id);
      }
      messObj['studentList'] = studentList.join(',');

      this.messService.postBulkMessage(messObj).subscribe(data => {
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
      const studentList = [];
      for (const selS of this.selection['_selected']) {
        studentList.push(selS.id);
      }
      mailObj['studentList'] = studentList.join(',');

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

  getStudentStandardList() {
    if (!this.isTeachingStaff) {
      this.studentService.getStudentStandardListBySchoolInfoId()
        .subscribe((studList) => {
          this.studentList = [];
          this.studentListRaw = studList;
          for (const stud of this.studentListRaw) {
            this.studentList.push({
              id: stud.student.id,
              name: stud.student.firstName + ' ' + stud.student.lastName,
              admissionId: stud.student.admissionId,
              dateOfBirth: this.moment(stud.student.dateOfBirth).format('DD/MM/YYYY'),
              sortDate: this.moment(stud.student.dateOfBirth).format('YYYY/MM/DD'),
              phone: stud.student.registeredMobileNumber,
              grade: stud.standard.grade + '-' + stud.standard.section,
              roll: stud.rollNo,
            });
          }
          this.dataSource = new MatTableDataSource(this.studentList);
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
          this.dataSource.filterPredicate = (data, filter) => {
            const dataStr = data.admissionId.toLowerCase() + data.name.toLowerCase()
              + data.dateOfBirth + data.grade.toLowerCase() + data.phone + data.roll.toLowerCase();
            return dataStr.indexOf(filter) !== -1;
          };
        });
    } else {
      this.studentService.getStudentStandardListByStaffId(this.uc.currentUser.staffDTO.id)
        .subscribe((studList) => {
          this.studentList = [];
          this.studentListRaw = studList;
          for (const stud of this.studentListRaw) {
            this.studentList.push({
              id: stud.student.id,
              name: stud.student.firstName + ' ' + stud.student.lastName,
              admissionId: stud.student.admissionId,
              dateOfBirth: this.moment(stud.student.dateOfBirth).format('DD/MM/YYYY'),
              sortDate: this.moment(stud.student.dateOfBirth).format('YYYY/MM/DD'),
              phone: stud.student.registeredMobileNumber,
              grade: stud.standard.grade + '-' + stud.standard.section,
              roll: stud.rollNo,
            });
          }
          this.dataSource = new MatTableDataSource(this.studentList);
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
          this.dataSource.filterPredicate = (data, filter) => {
            const dataStr = data.admissionId.toLowerCase() + data.name.toLowerCase()
              + data.dateOfBirth + data.grade.toLowerCase() + data.phone + data.roll.toLowerCase();
            return dataStr.indexOf(filter) !== -1;
          };
        });
    }
  }

  getDeactivatedStudents() {
    this.deactivatedStudentsList = [];
    this.studentService.getDeactivatedStudentsBySchooInfolId().subscribe(dsl => {
      this.deactivatedStudentsList = [];
      // @ts-ignore
      for (const stud of dsl) {
        this.deactivatedStudentsList.push({
          id: stud.id,
          name: stud.firstName + ' ' + stud.lastName,
          admissionId: stud.admissionId,
          dateOfBirth: this.moment(stud.dateOfBirth).format('DD/MM/YYYY'),
          sortDate: this.moment(stud.dateOfBirth).format('YYYY/MM/DD'),
          phone: stud.registeredMobileNumber,
        });
      }

      this.dataSrcD = new MatTableDataSource(this.deactivatedStudentsList);
    });
  }

  getUnassignedStudents() {
    this.unassignedStudentsList = [];
    this.studentService.getUnallocatedStudentsBySchoolInfoId().subscribe(usl => {
      this.unassignedStudentsList = [];
      for (const stud of usl) {
        this.unassignedStudentsList.push({
          id: stud.id,
          name: stud.firstName + ' ' + stud.lastName,
          admissionId: stud.admissionId,
          dateOfBirth: this.moment(stud.dateOfBirth).format('DD/MM/YYYY'),
          sortDate: this.moment(stud.dateOfBirth).format('YYYY/MM/DD'),
          phone: stud.registeredMobileNumber,
        });
      }
      this.datasrc = new MatTableDataSource(this.unassignedStudentsList);
    });
  }

  applyFilter(filterValue: string) {
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  isSelected(ss) {
    for (const s of this.selection['_selected']) {
      if (ss.student.id === s.id) {
        return true;
      }
    }

    return false;
  }

  exportAsExcel() {
    const exportJson = [];
    for (const ss of this.studentListRaw) {
      if (this.isSelected(ss)) {
        exportJson.push({
          'Admission Id': ss.student.admissionId,
          'Student Type': ss.student.type.split('_').join(' '),
          'First Name': ss.student.firstName,
          'Middle Name': ss.student.middleName,
          'Last Name': ss.student.lastName,
          'Date Of Admission': ss.student.admissionDate,
          'Father Name': ss.student.fatherName,
          'Mother Name': ss.student.motherName,
          'Guardian Name': ss.student.guardianName,
          'DOB': ss.student.dateOfBirth,
          'Gender': ss.student.gender,
          'User Name': ss.student.userName,
          'Class': ss.standard.grade,
          'Section': ss.standard.section,
          'Roll No': ss.rollNo,
          'Birth Place': ss.student.birthPlace,
          'Nationality': ss.student.nationality,
          'Religion': ss.student.religion,
          'Mother Tongue': ss.student.motherTongue,
          'Caste': ss.student.caste,
          'Sub Caste': ss.student.subCaste,
          'Category': ss.student.category,
          'Sub Category': ss.student.subCategory,
          'Blood Group': ss.student.bloodGroup,
          'Email': ss.email,
          'Registered Phone': ss.student.registeredMobileNumber,
          'Alternate Number 1': ss.student.alternateMobileNumbers ? ss.student.alternateMobileNumbers[0] : '',
          'Alternate Number 2': ss.student.alternateMobileNumbers ? ss.student.alternateMobileNumbers[1] : '',
          'House/Flat No.': ss.student.address1,
          'Location': ss.student.address2,
          'City': ss.student.city,
          'District': ss.student.district,
          'State': ss.student.state,
          'Country': ss.student.country,
          'Pincode': ss.student.pincode,
          'Previous School Name': ss.student.previousSchoolName,
          'Previous School Address': ss.student.previousSchoolAddress,
          'Previous School Standard': ss.student.previousSchoolStandard,
          'Aadhar Number': ss.student.aadhaarNo,
          'Id Mark1': ss.student.identificationMark1,
          'Id Mark2': ss.student.identificationMark2,
        });
      }
    }

    this.excelService.exportAsExcelFile(exportJson, 'Student');
  }

  changeClass($event) {
    this.grade = $event;
    this.standardId = null;
    if (this.grade) {
      if (this.isTeachingStaff) {
        this.studentList = [];
        this.studentService.getStudentStandardByGradeAndStaffId(this.uc.currentUser.staffDTO.id, this.grade).subscribe(studList => {
          this.studentListRaw = studList;
          this.studentList = [];
          for (const stud of this.studentListRaw) {
            this.studentList.push({
              id: stud.student.id,
              name: stud.student.firstName + ' ' + stud.student.lastName,
              admissionId: stud.student.admissionId,
              dateOfBirth: this.moment(stud.student.dateOfBirth).format('DD/MM/YYYY'),
              sortDate: this.moment(stud.student.dateOfBirth).format('YYYY/MM/DD'),
              phone: stud.student.registeredMobileNumber,
              grade: stud.standard.grade + '-' + stud.standard.section,
              roll: stud.rollNo,
            });
          }
          this.dataSource = new MatTableDataSource(this.studentList);
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
          this.dataSource.filterPredicate = (data, filter) => {
            const dataStr = data.admissionId.toLowerCase() + data.name.toLowerCase()
              + data.dateOfBirth + data.grade.toLowerCase() + data.phone + data.roll.toLowerCase();
            return dataStr.indexOf(filter) !== -1;
          };
        });
      } else {
        this.studentList = [];
        this.studentService.getStudentStandardByGrade(this.grade).subscribe(studList => {
          this.studentListRaw = studList;
          this.studentList = [];
          for (const stud of this.studentListRaw) {
            this.studentList.push({
              id: stud.student.id,
              name: stud.student.firstName + ' ' + stud.student.lastName,
              admissionId: stud.student.admissionId,
              dateOfBirth: this.moment(stud.student.dateOfBirth).format('DD/MM/YYYY'),
              sortDate: this.moment(stud.student.dateOfBirth).format('YYYY/MM/DD'),
              phone: stud.student.registeredMobileNumber,
              grade: stud.standard.grade + '-' + stud.standard.section,
              roll: stud.rollNo,
            });
          }
          this.dataSource = new MatTableDataSource(this.studentList);
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
          this.dataSource.filterPredicate = (data, filter) => {
            const dataStr = data.admissionId.toLowerCase() + data.name.toLowerCase() + data.dateOfBirth + data.grade.toLowerCase() + data.phone + data.roll.toLowerCase();
            return dataStr.indexOf(filter) !== -1;
          };
        });
      }
    } else {
      this.studentList = [];
      this.getStudentStandardList();
    }
  }

  sectionChanged($event) {
    this.standardId = null;
    this.standardId = $event;
    if (this.standardId) {
      this.studentList = [];
      this.studentService.getStudentStandardByStandard(this.standardId).subscribe(studList => {
        this.studentListRaw = studList;
        this.studentList = [];
        for (const stud of this.studentListRaw) {
          this.studentList.push({
            id: stud.student.id,
            name: stud.student.firstName + ' ' + stud.student.lastName,
            admissionId: stud.student.admissionId,
            dateOfBirth: this.moment(stud.student.dateOfBirth).format('DD/MM/YYYY'),
            sortDate: this.moment(stud.student.dateOfBirth).format('YYYY/MM/DD'),
            phone: stud.student.registeredMobileNumber,
            grade: stud.standard.grade + '-' + stud.standard.section,
            roll: stud.rollNo,
          });
        }
        this.dataSource = new MatTableDataSource(this.studentList);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.dataSource.filterPredicate = (data, filter) => {
          const dataStr = data.admissionId.toLowerCase() + data.name.toLowerCase() + data.dateOfBirth + data.grade.toLowerCase() + data.phone + data.roll.toLowerCase();
          return dataStr.indexOf(filter) !== -1;
        };
      });
    } else {
      this.changeClass(this.grade);
    }
  }

  applyFilterU(filterValue: string) {
    this.datasrc.filter = filterValue.trim().toLowerCase();

    if (this.datasrc.paginator) {
      this.datasrc.paginator.firstPage();
    }
  }

  applyFilterD(filterValue: string) {
    this.dataSrcD.filter = filterValue.trim().toLowerCase();

    if (this.dataSrcD.paginator) {
      this.dataSrcD.paginator.firstPage();
    }
  }

  tabChanged(ev) {
    this.filter = '';
    this.filterU = '';
    if (ev.index === 0) {
      if (this.standardId) {
        this.sectionChanged(this.standardId);
      } else if (this.grade) {
        this.changeClass(this.grade);
      } else {
        this.getStudentStandardList();
      }
    } else if (ev.index === 1) {
      this.getUnassignedStudents();
    } else {
      this.getDeactivatedStudents();
    }
  }

  openChangeCSR(row) {
    row.label = 'Update Standard';
    const dialogRef = this.dialog.open(AssignStandardToStudentDialogComponent, {
      width: '60vw',
      data: row
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.standard) {
        this.tabChanged({index: 0});
      }
    });
  }

  reActivateStudent(row) {
    console.log(row);
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: 'Do you confirm reactivating student named ' + row.name,
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.studentService.reActivateStudentById(row.id).subscribe(data => {
          this.toastr.success('Student Reactivated', 'Success', {closeButton: true});
          this.getDeactivatedStudents();
        }, err => {
          this.toastr.error(err, 'Error', {closeButton: true});
        });
      }
    });
  }

  openAssignDialog(row) {
    row.label = 'Set Standard';
    const dialogRef = this.dialog.open(AssignStandardToStudentDialogComponent, {
      width: '60vw',
      data: row
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result[0].standard) {
        const arr = this.unassignedStudentsList;
        let i = arr.length;
        while (i--) {
          if (arr[i].id === row.id) {
            arr.splice(i, 1);
            break;
          }
        }

        this.datasrc = new MatTableDataSource(this.unassignedStudentsList);
      }
    });
  }

  redirectToProfile(student) {
    this.router.navigate([`/student_info/student_directory/${student.id}`]);
  }

}

@Component({
  selector: 'assign-std-stu-dialog',
  templateUrl: './assign-std-stu-dialog.html',
  styleUrls: ['./student-directory.component.scss']
})
export class AssignStandardToStudentDialogComponent {
  grade;
  standardId;
  section;
  rollNo;
  label;

  constructor(
    public dialogRef: MatDialogRef<AssignStandardToStudentDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data, private toastr: ToastrService,
    private studentService: StudentService, private gs: GlobalService) {
    this.label = data.label;
    if (data.roll) {
      this.rollNo = data.roll;
      this.grade = data.grade.split('-')[0];
      this.section = data.grade.split('-')[1];
      this.setStandard();
    }
  }

  setStandard () {
    this.gs.getStandardListForSchoolInfo().subscribe(stdList => {
      for (const std of stdList) {
        if (std.grade === this.grade && std.section === this.section) {
          this.standardId = std.id;
          break;
        }
      }
    });
  }

  changeClass($event) {
    this.grade = $event;
    this.standardId = null;
  }

  sectionChanged($event) {
    this.standardId = $event;
  }

  addStandardToStudent() {
    if (!this.rollNo) {
      this.toastr.error('Input Roll No.', 'Error', { closeButton: true });
    } else if (!this.standardId) {
      this.toastr.error('Please Select Class and Section', 'Error', { closeButton: true });
    } else {
      const ssObj = {
        'student': {
          'id': this.data.id
        },
        'standard': {
          'id': this.standardId
        },
        'rollNo': this.rollNo
      };
      this.studentService.createUpdateStudentStandard(ssObj).subscribe((data) => {
        this.toastr.success('Standard Updated', 'Success', { closeButton: true });
        this.dialogRef.close(data);
      }, error1 => {
        this.toastr.error('error1', 'Error', { closeButton: true });
      });
    }
  }
}
