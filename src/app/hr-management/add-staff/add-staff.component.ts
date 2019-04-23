import {Component, EventEmitter, OnInit} from '@angular/core';
import {StaffService} from '../../_service/staff.service';
import * as moment from 'moment';
import {ActivatedRoute, Router} from '@angular/router';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {AuthoritiesService} from '../../_service/authorities.service';
import {FileUploader, FileUploaderOptions} from 'ng2-file-upload';
import {environment} from '../../../environments/environment';
import { Observable } from 'rxjs/Observable';
import { HttpClient } from '@angular/common/http';

function readBase64(file): Promise<any> {
  var reader  = new FileReader();
  var future = new Promise((resolve, reject) => {
    reader.addEventListener('load', function () {
      resolve(reader.result);
    }, false);

    reader.addEventListener('error', function (event) {
      reject(event);
    }, false);

    reader.readAsDataURL(file);
  });
  return future;
}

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
  token = JSON.parse(localStorage.getItem('token_jwt')).id_token;
  currentDate = new Date();
  public uploader: FileUploader = new FileUploader({
    url: `${environment.apiUrl}/api/bulk-import/schoolInfo/1000?type=staff`,
  });

  constructor(private staffService: StaffService,
              private route: ActivatedRoute,
              private router: Router,
              private toastr: ToastrService,
              private fbuilder: FormBuilder,
              private authoritiesService: AuthoritiesService) {
    if (!this.authoritiesService.canAddEditStaff()) {
      this.toastr.error('No Access to edit Staff Info', 'Error', { closeButton: true });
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
    let uo: FileUploaderOptions = {};
    uo.headers = [{ 'name': 'Authorization', value: `Bearer ${this.token}`},
      {name: 'Content-Type', value: 'application/octet-stream'}
    ];
    this.uploader.setOptions(uo);
  }

  public onFileSelected(event: EventEmitter<File[]>) {
    const file: File = event[0];
    this.uploader.queue[0].upload();

    /*console.log(file);

    readBase64(file)
      .then(function(data) {
        console.log(data);

      });*/

  }

  ngOnInit() {
  }

  fileChange(event) {
    let fileList: FileList = event.target.files;
    if(fileList.length > 0) {
      let file: File = fileList[0];
      let formData:FormData = new FormData();
      formData.append('file', file, file.name);
      this.staffService.staffBulkImport(formData, '1000').subscribe(
    data => console.log('success'),
    error => console.log(error)
      )
    }
  }

  initializeForm() {
    this.employeeFormGroup = this.fbuilder.group({
      'firstName': [this.staffInfo ? this.staffInfo.firstName : '', Validators.required],
      'middleName': [this.staffInfo ? this.staffInfo.middleName : ''],
      'lastName': [this.staffInfo ? this.staffInfo.lastName : '', Validators.required],
      'employeeId': [this.staffInfo ? this.staffInfo.employeeId : '', Validators.required],
      'bloodGroup': [this.staffInfo ? this.staffInfo.bloodGroup : null],
      'type': [this.staffInfo ? this.staffInfo.type : '', Validators.required],
      'address1': [this.staffInfo ? this.staffInfo.address1 : '', Validators.required],
      'address2': [this.staffInfo ? this.staffInfo.address2 : ''],
      'city': [this.staffInfo ? this.staffInfo.city : '', Validators.required],
      'district': [this.staffInfo ? this.staffInfo.district : '', Validators.required],
      'gender': [this.staffInfo && this.staffInfo.gender ? this.staffInfo.gender : '', Validators.required],
      'state': [this.staffInfo ? this.staffInfo.state : '', Validators.required],
      'country': [this.staffInfo ? this.staffInfo.country : '', Validators.required],
      'pincode': [this.staffInfo ? this.staffInfo.pincode : '', Validators.required],
      'joiningDate': [this.staffInfo ? new Date(this.staffInfo.joiningDate) : '', Validators.required],
      'dateOfBirth': [this.staffInfo ? new Date(this.staffInfo.dateOfBirth) : '', Validators.required],
      'primaryPhone': [this.staffInfo ? this.staffInfo.primaryPhone : '', [Validators.required, Validators.pattern('(6|7|8|9)\\d{9}')]],
      'secondaryPhone': [this.staffInfo ? this.staffInfo.secondaryPhone : null, [Validators.pattern('(6|7|8|9)\\d{9}')]],
      'highestEducationalQualification': [this.staffInfo ? this.staffInfo.highestEducationalQualification : ''],
      'aadhaarNo': [this.staffInfo ? this.staffInfo.aadhaarNo : '', [Validators.pattern('^\\d{16}$')]],
      'panNo': [this.staffInfo ? this.staffInfo.panNo : '', [Validators.pattern('^([A-Z]){5}([0-9]){4}([A-Z]){1}?$')]],
      'bankName': [this.staffInfo ? this.staffInfo.bankName : ''],
      'accountName': [this.staffInfo ? this.staffInfo.accountName : ''],
      'accountNumber': [this.staffInfo ? this.staffInfo.accountNumber : ''],
      'ifscCode': [this.staffInfo ? this.staffInfo.ifscCode : ''],
    });
  }

  initializePayroll() {
    this.empPayrollFG = this.fbuilder.group({
      'basicSalary': [0],
      'houseRentAllowance': [0],
      'conveyanceAllowance': [0],
      'medicalAllowance': [0],
      'managerialAllowance': [0],
      'leaveTravelAllowance': [0],
      'providentFund': [0],
      'professionalTax': [0],
      'incomeTax': [0]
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

  addUpdateStaff() {
    const uc = JSON.parse(localStorage.getItem('user_context'));
    this.staffInfo = this.staffInfo || {};
    this.staffInfo = Object.assign(this.staffInfo, this.employeeFormGroup.value);
    this.staffInfo['joiningDate'] = moment(this.staffInfo['joiningDate']).format('YYYY-MM-DD');
    this.staffInfo['dateOfBirth'] = moment(this.staffInfo['dateOfBirth']).format('YYYY-MM-DD');
    this.staffInfo['secondaryPhone'] = this.staffInfo['secondaryPhone'] === '' ? null : this.staffInfo['secondaryPhone'];
    this.staffInfo['aadhaarNo'] = this.staffInfo['aadhaarNo'] === '' ? null : this.staffInfo['aadhaarNo'];
    this.staffInfo['panNo'] = this.staffInfo['panNo'] === '' ? null : this.staffInfo['panNo'];

    if (this.staffDBId && this.employeeFormGroup.valid) {
      this.staffService.updateStaff(this.staffInfo).subscribe(data => {
        this.toastr.success('Staff Info Updated', 'Success', { closeButton: true });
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

}
