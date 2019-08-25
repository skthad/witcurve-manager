import {Component, OnDestroy, OnInit} from '@angular/core';
import {ToastrService} from 'ngx-toastr';
import {SettingsService} from '../../_service/settings.service';
import {AuthenticationService} from '../../_service/auth.service';
import {StaffService} from '../../_service/staff.service';
import {AuthoritiesService} from '../../_service/authorities.service';
import {GlobalConstantsService} from '../../_service/global-constants.service';
import * as moment from 'moment';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {MatDialog} from '@angular/material';
import {AttendanceDetailsComponent} from './attendance-details/attendance-details.component';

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

  // attendance data
  presentArray;
  absentArray;
  dateRangeArray = [];
  daysInMonthCount = [];
  holidayCount = [];
  fromDate;
  toDate;
  termStartDate;
  completeData;

  constructor(private toastr: ToastrService,
              private authenticationService: AuthenticationService,
              private staffService: StaffService,
              public authoritiesService: AuthoritiesService,
              private settingService: SettingsService,
              private formBuilder: FormBuilder,
              private globalConstantsService: GlobalConstantsService,
              private dialog: MatDialog) { }

  ngOnInit() {
    this.bloodGroups = this.globalConstantsService.getBloodGroupWithNames();

    this.uc = this.authenticationService.getUserContext();
    if (this.uc && this.authoritiesService.isTeachingStaff()) {
      this.subscriptionList.push(
        this.staffService.getStaffDetailById(this.uc.currentUser.staffDTO.id).subscribe((staff) => {
          this.staff = staff;
          this.initializeForm();
          this.getCompleteAttendance();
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


  getCompleteAttendance() {
    // fromDate = new Date(year, month, 1);
    const toDate = new Date().toLocaleDateString('sv-SE');
    const dates = this.uc.currentTermStartDate.split('-');
    this.termStartDate = new Date(dates[0], dates[1] - 1, dates[2]);
    const fromDate = this.termStartDate.toLocaleDateString('sv-SE');
    this.fromDate = fromDate;
    this.toDate = toDate;
    this.attendanceForTeacher(fromDate, toDate);

    this.calculateHolidays(fromDate, toDate);
  }


  calculateHolidays(fromDate, toDate) {
    const dateRange = this.dateRange(fromDate, toDate);
    this.dateRangeArray = dateRange;
    if (dateRange.length === 1) {
      const dateStart = moment(fromDate);
      const dateEnd = moment(toDate);
      this.populateData(dateStart, dateEnd);
    } else {
      let dateStart = moment(fromDate);
      let endDate = moment(dateStart).endOf('month');
      this.populateData(dateStart, endDate);
      for (let p = 1; p < dateRange.length - 1; p++) {
        dateStart = moment(dateRange[p]);
        endDate = moment(dateStart).endOf('month');
        this.populateData(dateStart, endDate);
      }
      dateStart = moment(dateRange[dateRange.length - 1]);
      endDate = moment(toDate);
      this.populateData(dateStart, endDate);
    }
  }

  dateRange(startDate, endDate) {
    const start      = startDate.split('-');
    const end        = endDate.split('-');
    const startYear  = this.parseInt(start[0]);
    const endYear    = this.parseInt(end[0]);
    const dates      = [];

    for (let i = startYear; i <= endYear; i++) {
      const endMonth = (i !== endYear) ? 11 : this.parseInt(end[1]) - 1;
      const startMon = (i === startYear) ? this.parseInt(start[1]) - 1 : 0;
      for (let j = startMon; j <= endMonth; j = j > 12 ? j % 12 || 11 : j + 1) {
        const month = j + 1;
        const displayMonth = month < 10 ? '0' + month : month;
        dates.push([i, displayMonth, '01'].join('-'));
      }
    }
    return dates;
  }

  attendanceForTeacher(fromDate, toDate) {
    this.staffService.getAttendanceForStaff(fromDate, toDate, this.staff.id)
      .subscribe( (data) => {
        this.completeData = data[this.staff.id];
        this.calculateAttendance();
      }, (error) => {

      });
  }

  calculateAttendance() {
    this.presentArray = new Array(this.dateRangeArray.length);
    this.absentArray = new Array(this.dateRangeArray.length);
    for (let j = 0; j < this.dateRangeArray.length; j++) {
      let present = 0;
      let absent = 0;
      for ( let i = 0 ; i < this.completeData.length; i++) {
        const dataDateMonth = moment(this.completeData[i].date).month();
        const monthDate = moment(this.dateRangeArray[j]).month();
        if (dataDateMonth === monthDate) {
          if (this.completeData[i].attendanceType === 'PRESENT') {
            present += 1;
          } else if (this.completeData[i].attendanceType === 'HALF_DAY')  {
            present += 1;
          } else if (this.completeData[i].attendanceType === 'ABSENT') {
            present += 0;
            absent += 1;
          }
        }
      }
      this.presentArray[j] = present;
      this.absentArray[j] = absent;
    }
  }



  populateData(dateStart, dateEnd) {
    let holidays = 0;
    let days = 0;
    for (let i = dateStart; i <= dateEnd; i = i.add(1, 'd')) {
      days++;
      if (i.day() === 0 || this.isHoliday(i)) {
        holidays++;
      }
    }
    this.daysInMonthCount.push(days);
    this.holidayCount.push(holidays);
  }

  isHoliday(i) {
    for (const day of this.getPopulatedHoliday(this.uc.holidayList)) {
      if (moment(i).format('YYYY-MM-DD') === day.date) {
        return true;
      }
    }
    return false;
  }

  getMonthsData(i): string {
    const s = this.dateRangeArray.length - 1 - i;
    return moment(this.dateRangeArray[s]).format('MMMM') + ' ' + moment(this.dateRangeArray[s]).format('YYYY');
  }

  getPresentCount(i) {
    const s = this.dateRangeArray.length - 1 - i;
    return this.presentArray[s];
  }

  getAbsentCount(i) {
    const s = this.dateRangeArray.length - 1 - i;
    return this.absentArray[s];
  }

  getHolidayCount(i) {
    const s = this.dateRangeArray.length - 1 - i;
    return (this.holidayCount[s]);
  }

  parseInt(s: string): number {
    return parseInt(s, 10);
  }

  getPopulatedHoliday(datas) {
    const length = datas.length;
    for (let i = 0; i < length; i++) {
      const data = datas[i];
      if (data.type === 'HOLIDAY') {
        const date = data.date;
        const endDate  = data.endDate;
        if (date !== endDate) {
          const startDate = moment(date).add(1, 'd');
          const someEndDate = moment(endDate);
          for (let p = startDate; p <= someEndDate; p = p.add(1, 'd')) {
            const someDatas = Object.assign({}, data);
            someDatas.date =  moment(p).format('YYYY-MM-DD');
            datas.push(someDatas);
          }
        }
      }
    }
    return datas;
  }

  viewAttendanceDetails(i) {
    const s = this.dateRangeArray.length - 1 - i;
    const dialogRef = this.dialog.open(AttendanceDetailsComponent, {
      width: '300px',
      height: '500px',
      data: {
        dateRange: this.dateRangeArray[s],
        completeData: this.completeData,
        fromDate: this.fromDate,
        toDate: this.toDate,
        length: this.dateRangeArray.length,
        index: s
      }
    });
  }

  ngOnDestroy(): void {
    this.subscriptionList.forEach(s => s.unsubscribe());
    this.subscriptionList = [];
  }

}
