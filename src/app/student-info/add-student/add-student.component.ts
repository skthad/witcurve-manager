import { Component, OnInit } from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {StudentService} from '../../_service/student.service';
import * as moment from 'moment';
import {AuthoritiesService} from '../../_service/authorities.service';

@Component({
  selector: 'app-add-student',
  templateUrl: './add-student.component.html',
  styleUrls: ['./add-student.component.scss']
})
export class AddStudentComponent implements OnInit {
  studentInfo;
  studentDBId;
  formType = 'add';
  studentFormGroup: FormGroup;
  standardId;
  standardInfo;
  grade;
  section;
  rollNo;
  currentDate = new Date();

  constructor(private studentService: StudentService,
              private route: ActivatedRoute,
              private toastr: ToastrService,
              private router: Router,
              private fbuilder: FormBuilder,
              private authoritiesService: AuthoritiesService) {
    if (authoritiesService.canAddEditStudent()) {
      this.route.params.subscribe(params => {
        if (params && params.id) {
          this.formType = 'edit';
          this.studentDBId = params.id;
          this.studentService.getStudentStandardById(this.studentDBId).subscribe(info => {
            this.studentInfo = info.student;
            this.standardInfo = info.standard;
            this.standardId = this.standardInfo.id;
            this.grade = this.standardInfo.grade;
            this.rollNo = info.rollNo;
            this.initializeForm();
          });
        }
      });
    } else {
      this.toastr.error('No Access to edit Student Info', 'Error', { closeButton: true });
      this.router.navigate([`/`]);
    }
  }

  ngOnInit() {
    if (this.formType !== 'edit') {
      this.initializeForm();
    }
  }

  changeClass($event) {
    this.grade = $event;
    this.standardId = null;
  }

  sectionChanged($event) {
    this.standardId = $event;
  }

  initializeForm() {
    this.studentFormGroup = this.fbuilder.group({
      'firstName': [this.studentInfo ? this.studentInfo.firstName : '', Validators.required],
      'middleName': [this.studentInfo ? this.studentInfo.middleName : ''],
      'lastName': [this.studentInfo ? this.studentInfo.lastName : '', Validators.required],
      'admissionId': [this.studentInfo ? this.studentInfo.admissionId : '', Validators.required],
      'admissionDate': [this.studentInfo ? this.studentInfo.type : '', Validators.required],
      'type': [this.studentInfo ? new Date(this.studentInfo.admissionDate) : 'DAY_SCHOLAR'],
      'bloodGroup': [this.studentInfo ? this.studentInfo.bloodGroup : null],
      'address1': [this.studentInfo ? this.studentInfo.address1 : '', Validators.required],
      'address2': [this.studentInfo ? this.studentInfo.address2 : ''],
      'city': [this.studentInfo ? this.studentInfo.city : '', Validators.required],
      'district': [this.studentInfo ? this.studentInfo.district : '', Validators.required],
      'state': [this.studentInfo ? this.studentInfo.state : '', Validators.required],
      'country': [this.studentInfo ? this.studentInfo.country : '', Validators.required],
      'pincode': [this.studentInfo ? this.studentInfo.pincode : '', [Validators.required, Validators.pattern('^\\d{6}$')]],
      'dateOfBirth': [this.studentInfo ? new Date(this.studentInfo.dateOfBirth) : '', Validators.required],
      'registeredMobileNumber': [this.studentInfo ? this.studentInfo.registeredMobileNumber : '',
        [Validators.required, Validators.pattern('(6|7|8|9)\\d{9}')]],
      'gender': [this.studentInfo ? this.studentInfo.gender : '', [Validators.required]],
      'nationality': [this.studentInfo ? this.studentInfo.nationality : ''],
      'religion': [this.studentInfo ? this.studentInfo.religion : ''],
      'motherTongue': [this.studentInfo ? this.studentInfo.motherTongue : ''],
      'caste': [this.studentInfo ? this.studentInfo.caste : ''],
      'subCaste': [this.studentInfo ? this.studentInfo.subCaste : ''],
      'category': [this.studentInfo ? this.studentInfo.category : '', [Validators.required]],
      'subCategory': [this.studentInfo ? this.studentInfo.subCategory : ''],
      'birthPlace': [this.studentInfo ? this.studentInfo.birthPlace : ''],
      'aadhaarNo': [this.studentInfo ? this.studentInfo.adhaarNo : '', [Validators.pattern('^\\d{12}$')]],
      'identificationMark1': [this.studentInfo ? this.studentInfo.identificationMark1 : ''],
      'identificationMark2': [this.studentInfo ? this.studentInfo.identificationMark2 : ''],
      'previousSchoolName': [this.studentInfo ? this.studentInfo.previousSchoolName : ''],
      'previousSchoolAddress': [this.studentInfo ? this.studentInfo.previousSchoolAddress : ''],
      'previousSchoolStandard': [this.studentInfo ? this.studentInfo.previousSchoolStandard : ''],
    });
  }

  getErrorMessage(prop) {
    const err = this.studentFormGroup.get(prop).errors;
    if (err.required) {
      return 'This is a required field';
    } else if (err.pattern) {
      return 'Invalid Input';
    }

    return 'err';
  }

  addUpdateStudent() {
    const uc = JSON.parse(localStorage.getItem('user_context'));
    this.studentInfo = this.studentInfo || {};
    this.studentInfo = Object.assign(this.studentInfo, this.studentFormGroup.value);
    this.studentInfo['dateOfBirth'] = moment(this.studentInfo['dateOfBirth']).format('YYYY-MM-DD');
    this.studentInfo['admissionDate'] = moment(this.studentInfo['admissionDate']).format('YYYY-MM-DD');
    this.studentInfo['aadhaarNo'] = this.studentInfo['aadhaarNo'] === '' ? null : this.studentInfo['aadhaarNo'];

    if (this.studentDBId && this.studentFormGroup.valid) {
      this.studentService.updateStudent(this.studentInfo).subscribe(data => {
        this.toastr.success('Student Info Updated', 'Success', { closeButton: true });
      }, err => {
        this.toastr.error(err, 'Error', { closeButton: true });
      });
    } else {
      this.studentInfo['schoolInfo'] = {};
      this.studentInfo['schoolInfo']['id'] = uc.currentAcademicSession.schoolInfo.id;

      if (this.studentFormGroup.valid) {
        this.studentService.createStudent(this.studentInfo).subscribe(data => {
          this.studentInfo = data;
          this.studentDBId = data.id;
          this.formType = 'edit';
          this.toastr.success('New Student Created', 'Success', { closeButton: true });
        }, err => {
          this.toastr.error(err, 'Error', { closeButton: true });
        });
      } else {
        this.toastr.error('Form Invalid', 'Error', { closeButton: true });
      }
    }
  }

  addStandardToStudent() {
    if (!this.rollNo) {
      this.toastr.error('Input Roll No.', 'Error', { closeButton: true });
    } else if (!this.standardId) {
      this.toastr.error('Please Select Class and Section', 'Error', { closeButton: true });
    } else {
      const ssObj = {
        'student': {
          'id': this.studentDBId
        },
        'standard': {
          'id': this.standardId
        },
        'rollNo': this.rollNo
      };

      this.studentService.createUpdateStudentStandard(ssObj).subscribe((data) => {
        this.standardInfo = data;
        this.toastr.success('Standard Updated', 'Success', { closeButton: true });
      }, error1 => {
        this.toastr.error('Couldn\'t Update Student\'s Standard', 'Error', { closeButton: true });
      });
    }
  }

}
