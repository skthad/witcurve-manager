import {Component, EventEmitter, OnInit} from '@angular/core';
import {StaffService} from '../../_service/staff.service';
import * as moment from 'moment';
import {ActivatedRoute, Router} from '@angular/router';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {AuthoritiesService} from '../../_service/authorities.service';
import {ConfirmationDialogComponent} from '../../shared/confirmation-dialog/confirmation-dialog.component';
import {MatDialog} from '@angular/material';

@Component({
  selector: 'app-add-staff',
  templateUrl: './add-staff.component.html',
  styleUrls: ['./add-staff.component.scss']
})
export class AddStaffComponent implements OnInit {
  staffInfo: any;
  staffDBId;
  formType = 'add';
  employeeFormGroup: FormGroup;
  empPayrollFG: FormGroup;
  staffEligibilityList = [];
  currentDate = new Date();
  staffPayroll;
  hasPayrollAccess = false;

  constructor(private staffService: StaffService,
              private route: ActivatedRoute,
              private router: Router,
              private toastr: ToastrService,
              private fbuilder: FormBuilder,
              private authoritiesService: AuthoritiesService,
              public dialog: MatDialog) {
    if (!this.authoritiesService.canAddEditStaff()) {
      this.toastr.error('No access to edit Staff Info', 'Error', { closeButton: true });
      this.router.navigate([`/`]);
    } else {
      this.route.params.subscribe(params => {
        if (params && params.id) {
          this.formType = 'edit';
          this.staffDBId = params.id;
          this.staffService.getStaffDetailById(this.staffDBId).subscribe(info => {
            this.staffInfo = info;
            this.initializeForm();
            this.initializePayroll();
          });
          this.hasPayrollAccess = this.authoritiesService.hasPayrollAccess();

          this.staffService.getStaffEligibilityListByStaffId(this.staffDBId).subscribe(eligList => {
            this.staffEligibilityList = eligList;
            for (const e of this.staffEligibilityList) {
              e.edit = false;
              this.staffService.getCoursesBySchoolInfoAndGrade(e.grade).subscribe(courseList => {
                e.masterCourses = courseList;
              });
            }
          });
        } else {
          this.initializeForm();
          this.initializePayroll();
        }
      });
    }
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

  changeStepper($event) {
    console.log($event);
    if ($event.selectedIndex === 1) {
      this.staffService.getStaffPayrollById(this.staffDBId).subscribe(data => {
        this.staffPayroll = data && data[0] ? data[0] : null;
        this.empPayrollFG = null;
        this.initializePayroll();
      });
    }
  }

  ngOnInit() {
  }

  initializeForm() {
    this.employeeFormGroup = this.fbuilder.group({
      'firstName': [this.staffInfo ? this.staffInfo.firstName : null, Validators.required],
      'middleName': [this.staffInfo ? this.staffInfo.middleName : null],
      'lastName': [this.staffInfo ? this.staffInfo.lastName : '', Validators.required],
      'employeeId': [this.staffInfo ? this.staffInfo.employeeId : null, Validators.required],
      'bloodGroup': [this.staffInfo ? this.staffInfo.bloodGroup : null],
      'type': [this.staffInfo ? this.staffInfo.type : null, Validators.required],
      'address1': [this.staffInfo ? this.staffInfo.address1 : null, Validators.required],
      'address2': [this.staffInfo ? this.staffInfo.address2 : null],
      'city': [this.staffInfo ? this.staffInfo.city : null, Validators.required],
      'district': [this.staffInfo ? this.staffInfo.district : null, Validators.required],
      'gender': [this.staffInfo && this.staffInfo.gender ? this.staffInfo.gender : null, Validators.required],
      'state': [this.staffInfo ? this.staffInfo.state : null, Validators.required],
      'country': [this.staffInfo ? this.staffInfo.country : null, Validators.required],
      'pincode': [this.staffInfo ? this.staffInfo.pincode : null, [Validators.required, Validators.pattern('^\\d{6}$')]],
      'joiningDate': [this.staffInfo ? new Date(this.staffInfo.joiningDate) : null, Validators.required],
      'dateOfBirth': [this.staffInfo ? new Date(this.staffInfo.dateOfBirth) : null, Validators.required],
      'primaryPhone': [this.staffInfo ? this.staffInfo.primaryPhone : null, [Validators.required, Validators.pattern('(6|7|8|9)\\d{9}')]],
      'secondaryPhone': [this.staffInfo ? this.staffInfo.secondaryPhone : null, [Validators.pattern('(6|7|8|9)\\d{9}')]],
      'leaveAccrual': [this.staffInfo ? this.staffInfo.leaveAccrual : 0],
      'email': [this.staffInfo ? this.staffInfo.email : null,
        [Validators.required, Validators.pattern('^\\w+([\\.-]?\\w+)*@\\w+([\\.-]?\\w+)*(\\.\\w{2,3})+$')]],
      'highestEducationalQualification': [this.staffInfo ? this.staffInfo.highestEducationalQualification : null],
      'aadhaarNo': [this.staffInfo ? this.staffInfo.aadhaarNo : null, [Validators.pattern('^\\d{12}$')]],
      'panNo': [this.staffInfo ? this.staffInfo.panNo : null, [Validators.pattern('^([A-Z]){5}([0-9]){4}([A-Z]){1}?$')]],
      'bankName': [this.staffInfo ? this.staffInfo.bankName : null],
      'accountName': [this.staffInfo ? this.staffInfo.accountName : null],
      'accountNumber': [this.staffInfo ? this.staffInfo.accountNumber : null],
      'ifscCode': [this.staffInfo ? this.staffInfo.ifscCode : null],
    });
  }

  initializePayroll() {
    this.empPayrollFG = this.fbuilder.group({
      'basicSalary': [this.staffPayroll ? this.staffPayroll.basicSalary : 0],
      'houseRentAllowance': [this.staffPayroll ? this.staffPayroll.houseRentAllowance : 0],
      'conveyanceAllowance': [this.staffPayroll ? this.staffPayroll.conveyanceAllowance : 0],
      'medicalAllowance': [this.staffPayroll ? this.staffPayroll.medicalAllowance : 0],
      'managerialAllowance': [this.staffPayroll ? this.staffPayroll.managerialAllowance : 0],
      'leaveTravelAllowance': [this.staffPayroll ? this.staffPayroll.leaveTravelAllowance : 0],
      'providentFund': [this.staffPayroll ? this.staffPayroll.providentFund : 0],
      'professionalTax': [this.staffPayroll ? this.staffPayroll.professionalTax : 0],
    });
  }

  getErrorMessage(prop) {
    const err = this.employeeFormGroup.get(prop).errors;
    if (err.required) {
      return 'This is a required field';
    } else if (err.pattern) {
      return 'Invalid Input';
    }

    return 'err';
  }

  getErrorMessageP(prop) {
    const err = this.empPayrollFG.get(prop).errors;
    if (err) {
      return 'err';
    }
  }

  addUpdatePayrollForStaff() {
    this.staffPayroll = this.staffPayroll || {};
    this.staffPayroll = Object.assign(this.staffPayroll, this.empPayrollFG.value);
    this.staffPayroll['staff'] = {
      id: this.staffDBId,
    };
    if (this.staffPayroll.id) {
      this.staffService.createStaffPayroll(this.staffPayroll).subscribe(data => {
        this.toastr.success('Payroll Updated', 'Success', { closeButton: true });
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    } else {
      this.staffService.createStaffPayroll(this.staffPayroll).subscribe(data => {
        this.staffPayroll = data;
        this.toastr.success('Payroll Created', 'Success', { closeButton: true });
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    }
  }

  addUpdateStaff() {
    const uc = JSON.parse(localStorage.getItem('user_context'));
    this.staffInfo = this.staffInfo || {};
    this.staffInfo = Object.assign(this.staffInfo, this.employeeFormGroup.value);
    this.staffInfo['joiningDate'] = moment(this.staffInfo['joiningDate']).format('YYYY-MM-DD');
    this.staffInfo['dateOfBirth'] = moment(this.staffInfo['dateOfBirth']).format('YYYY-MM-DD');
    this.staffInfo['secondaryPhone'] = this.staffInfo['secondaryPhone'] === '' ? null : this.staffInfo['secondaryPhone'];
    this.staffInfo['aadhaarNo'] = this.staffInfo['aadhaarNo'] === '' ? null : this.staffInfo['aadhaarNo'];
    this.staffInfo['panNo'] = this.staffInfo['panNo'] === '' ? null : this.staffInfo['panNo'];
    this.staffInfo['middleName'] = this.staffInfo['middleName'] === '' ? null : this.staffInfo['middleName'];
    this.staffInfo['bloodGroup'] = this.staffInfo['bloodGroup'] === '' ? null : this.staffInfo['bloodGroup'];
    this.staffInfo['address2'] = this.staffInfo['address2'] === '' ? null : this.staffInfo['address2'];
    this.staffInfo['highestEducationalQualification'] = this.staffInfo['highestEducationalQualification'] === ''
      ? null : this.staffInfo['highestEducationalQualification'];
    this.staffInfo['bankName'] = this.staffInfo['bankName'] === '' ? null : this.staffInfo['bankName'];
    this.staffInfo['accountName'] = this.staffInfo['accountName'] === '' ? null : this.staffInfo['accountName'];
    this.staffInfo['accountNumber'] = this.staffInfo['accountNumber'] === '' ? null : this.staffInfo['accountNumber'];
    this.staffInfo['ifscCode'] = this.staffInfo['ifscCode'] === '' ? null : this.staffInfo['ifscCode'];

    if (this.staffDBId && this.employeeFormGroup.valid) {
      this.staffService.updateStaff(this.staffInfo).subscribe(data => {
        this.toastr.success('Staff Info Updated', 'Success', { closeButton: true });
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    } else {
      this.staffInfo['schoolInfo'] = {};
      this.staffInfo['schoolInfo']['id'] = uc.currentAcademicSession.schoolInfo.id;

      if (this.employeeFormGroup.valid) {
        this.staffService.createStaff(this.staffInfo).subscribe(data => {
          this.staffInfo = data;
          this.staffDBId = data.id;
          this.formType = 'edit';
          this.toastr.success('New Staff Created', 'Success', { closeButton: true });
        }, err => {
          this.toastr.error(err, 'Error', { closeButton: true });
        });
      } else {
        this.toastr.error('Form Invalid', 'Error', { closeButton: true });
      }
    }
  }

  addElig() {
    this.staffEligibilityList.unshift({
      staff : {
        id: this.staffDBId
      },
      grade: '',
      masterSubject: '',
      edit: true
    });
  }

  classChanged($event, e) {
    e.grade = $event;
    e.masterSubject = '';
    e.masterCourses = [];
    this.staffService.getCoursesBySchoolInfoAndGrade(e.grade).subscribe(courseList => {
      e.masterCourses = courseList;
    });
  }

  subChanged($event, e) {
    e.masterSubject = $event.source.value;
  }

  subChangedInput($event, e) {
    e.masterSubject = $event.target.value;
  }

  updateCourse(e, i) {
    this.staffService.updateStaffElig(e).subscribe(data => {
      this.toastr.success('Done', 'Success', { closeButton: true });
      e.edit = false;
    }, err => {
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  addCourse(e, i) {
    this.staffService.createStaffElig(e).subscribe(data => {
      e.id = data.id;
      e.edit = false;
      this.toastr.success('Done', 'Success', { closeButton: true });
    }, err => {
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  deleteCourse(e, i) {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: 'Do you confirm deletion of the staff eligibility',
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (!e.id) {
          this.staffEligibilityList.splice(i, 1);
        } else {
          this.staffService.deleteStaffElig(e.id).subscribe(data => {
            this.toastr.success('Done', 'Success', { closeButton: true });
            this.staffEligibilityList.splice(i, 1);
          }, err => {
            this.toastr.error(err, 'Error', { closeButton: true });
          });
        }
      }
    });
  }

}
