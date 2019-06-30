import {Component, OnDestroy, OnInit} from '@angular/core';
import {ToastrService} from 'ngx-toastr';
import {SettingsService} from '../../_service/settings.service';
import {AuthenticationService} from '../../_service/auth.service';
import {StaffService} from '../../_service/staff.service';
import {AuthoritiesService} from '../../_service/authorities.service';
import {GlobalConstantsService} from '../../_service/global-constants.service';
import * as moment from 'moment';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';

@Component({
  selector: 'app-account-settings',
  templateUrl: './account-settings.component.html',
  styleUrls: ['./account-settings.component.scss']
})
export class AccountSettingsComponent implements OnInit, OnDestroy {

  moment = moment;

  currentPassword = '';
  newPassword = '';
  newPass = '';

  uc;
  staff;
  editStaff = false;

  subscriptionList = [];
  employeeFormGroup: FormGroup;
  bloodGroups;

  constructor(private toastr: ToastrService,
              private authenticationService: AuthenticationService,
              private staffService: StaffService,
              public authoritiesService: AuthoritiesService,
              private settingService: SettingsService,
              private formBuilder: FormBuilder,
              private globalConstantsService: GlobalConstantsService) { }

  ngOnInit() {
    this.bloodGroups = this.globalConstantsService.getBloodGroupWithNames();

    this.uc = this.authenticationService.getUserContext();
    if (this.uc && this.authoritiesService.isTeachingStaff()) {
      this.subscriptionList.push(
        this.staffService.getStaffDetailById(this.uc.currentUser.staffDTO.id).subscribe((staff) => {
          this.staff = staff;
          this.initializeForm();
        })
      );
    }
  }

  initializeForm() {
    this.employeeFormGroup = this.formBuilder.group({
      'firstName': [this.staff ? this.staff.firstName : null, Validators.required],
      'middleName': [this.staff ? this.staff.middleName : null],
      'lastName': [this.staff ? this.staff.lastName : '', Validators.required],
      'employeeId': [{value: this.staff ? this.staff.employeeId : null, disabled: true}, Validators.required],
      'bloodGroup': [this.staff ? this.staff.bloodGroup : null],
      'type': [this.staff ? this.staff.type : null, Validators.required],
      'address1': [this.staff ? this.staff.address1 : null, Validators.required],
      'address2': [this.staff ? this.staff.address2 : null],
      'city': [this.staff ? this.staff.city : null, Validators.required],
      'district': [this.staff ? this.staff.district : null, Validators.required],
      'gender': [this.staff && this.staff.gender ? this.staff.gender : null, Validators.required],
      'state': [this.staff ? this.staff.state : null, Validators.required],
      'country': [this.staff ? this.staff.country : null, Validators.required],
      'pincode': [this.staff ? this.staff.pincode : null, [Validators.required, Validators.pattern('^\\d{6}$')]],
      'joiningDate': [this.staff ? new Date(this.staff.joiningDate) : null, Validators.required],
      'dateOfBirth': [this.staff ? new Date(this.staff.dateOfBirth) : null, Validators.required],
      'primaryPhone': [{value: this.staff ? this.staff.primaryPhone : null, disabled: true}, Validators.pattern('(6|7|8|9)\\d{9}')],
      'secondaryPhone': [this.staff ? this.staff.secondaryPhone : null, [Validators.pattern('(6|7|8|9)\\d{9}')]],
      'email': [this.staff ? this.staff.email : null,
        [Validators.required, Validators.pattern('^\\w+([\\.-]?\\w+)*@\\w+([\\.-]?\\w+)*(\\.\\w{2,3})+$')]],
      'highestEducationalQualification': [this.staff ? this.staff.highestEducationalQualification : null],
      'aadhaarNo': [this.staff ? this.staff.aadhaarNo : null, [Validators.pattern('^\\d{12}$')]],
      'panNo': [this.staff ? this.staff.panNo : null, [Validators.pattern('^([A-Z]){5}([0-9]){4}([A-Z]){1}?$')]],
      'bankName': [this.staff ? this.staff.bankName : null],
      'accountName': [this.staff ? this.staff.accountName : null],
      'accountNumber': [this.staff ? this.staff.accountNumber : null],
      'ifscCode': [this.staff ? this.staff.ifscCode : null],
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

  updateStaff() {
    if (this.employeeFormGroup.valid) {
      this.staff = Object.assign(this.staff, this.employeeFormGroup.value);
      this.staff['joiningDate'] = moment(this.staff['joiningDate']).format('YYYY-MM-DD');
      this.staff['dateOfBirth'] = moment(this.staff['dateOfBirth']).format('YYYY-MM-DD');
      this.subscriptionList.push(
        this.staffService.updateStaff(this.staff).subscribe((staff) => {
          this.toastr.success('Staff Profile Updated', 'Success', {closeButton: true});
          this.editStaff = false;
        }, (error) => {
          this.toastr.error(error, 'Error', {closeButton: true});
        })
      );
    } else {
      this.toastr.error('Form Invalid', 'Error', { closeButton: true });
    }
  }

  changePassword() {
    if (!this.currentPassword.trim()) {
      this.toastr.error('Please Enter Current Password', 'Error', {closeButton: true});
    } else if (!this.newPassword.trim()) {
      this.toastr.error('Please Enter New Password', 'Error', {closeButton: true});
    } else if (!this.newPass.trim()) {
      this.toastr.error('Please Repeat New Password', 'Error', {closeButton: true});
    } else if (this.newPass.trim() !== this.newPassword.trim()) {
      this.toastr.error('Please Ensure Same New Password is Repeated', 'Error', {closeButton: true});
    } else {
      this.subscriptionList.push(
        this.settingService.changePassword({
          currentPassword: this.currentPassword,
          newPassword: this.newPassword
        }).subscribe(data => {
          this.currentPassword = '';
          this.newPassword = '';
          this.newPass = '';
          this.toastr.success('Password Changed SuccessFully', 'Success', {closeButton: true});
        }, err => {
          this.toastr.error(err, 'Error', {closeButton: true});
        })
      );
    }
  }

  ngOnDestroy(): void {
    this.subscriptionList.forEach(s => s.unsubscribe());
    this.subscriptionList = [];
  }

}
