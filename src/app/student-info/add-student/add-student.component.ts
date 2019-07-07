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
      this.toastr.error('No access to edit Student Info', 'Error', { closeButton: true });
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
      'firstName': [this.studentInfo ? this.studentInfo.firstName : null, Validators.required],
      'middleName': [this.studentInfo ? this.studentInfo.middleName : null],
      'lastName': [this.studentInfo ? this.studentInfo.lastName : null, Validators.required],
      'fatherName': [this.studentInfo ? this.studentInfo.fatherName : null],
      'motherName': [this.studentInfo ? this.studentInfo.motherName : null],
      'guardianName': [this.studentInfo ? this.studentInfo.guardianName : null],
      'admissionId': [this.studentInfo ? this.studentInfo.admissionId : null, Validators.required],
      'admissionDate': [this.studentInfo ? new Date(this.studentInfo.admissionDate) : null, Validators.required],
      'type': [this.studentInfo ? this.studentInfo.type : 'DAY_SCHOLAR'],
      'bloodGroup': [this.studentInfo ? this.studentInfo.bloodGroup : null],
      'address1': [this.studentInfo ? this.studentInfo.address1 : null, Validators.required],
      'address2': [this.studentInfo ? this.studentInfo.address2 : null],
      'city': [this.studentInfo ? this.studentInfo.city : null, Validators.required],
      'district': [this.studentInfo ? this.studentInfo.district : null, Validators.required],
      'state': [this.studentInfo ? this.studentInfo.state : null, Validators.required],
      'country': [this.studentInfo ? this.studentInfo.country : null, Validators.required],
      'pincode': [this.studentInfo ? this.studentInfo.pincode : null, [Validators.required, Validators.pattern('^\\d{6}$')]],
      'dateOfBirth': [this.studentInfo ? new Date(this.studentInfo.dateOfBirth) : null, Validators.required],
      'registeredMobileNumber': [this.studentInfo ? this.studentInfo.registeredMobileNumber : null,
        [Validators.required, Validators.pattern('(6|7|8|9)\\d{9}')]],
      'alternateMobile1': [this.studentInfo && this.studentInfo.alternateMobileNumbers && this.studentInfo.alternateMobileNumbers[0] ?
        this.studentInfo.alternateMobileNumbers[0] : null, Validators.pattern('(6|7|8|9)\\d{9}')],
      'alternateMobile2': [this.studentInfo && this.studentInfo.alternateMobileNumbers && this.studentInfo.alternateMobileNumbers[0] ?
        this.studentInfo.alternateMobileNumbers[1] : null, Validators.pattern('(6|7|8|9)\\d{9}')],
      'email': [this.studentInfo ? this.studentInfo.email : null,
        Validators.pattern('^\\w+([\\.-]?\\w+)*@\\w+([\\.-]?\\w+)*(\\.\\w{2,3})+$')],
      'gender': [this.studentInfo ? this.studentInfo.gender : null, [Validators.required]],
      'nationality': [this.studentInfo ? this.studentInfo.nationality : null, Validators.required],
      'religion': [this.studentInfo ? this.studentInfo.religion : null],
      'motherTongue': [this.studentInfo ? this.studentInfo.motherTongue : null],
      'caste': [this.studentInfo ? this.studentInfo.caste : null],
      'subCaste': [this.studentInfo ? this.studentInfo.subCaste : null],
      'category': [this.studentInfo ? this.studentInfo.category : null, [Validators.required]],
      'subCategory': [this.studentInfo ? this.studentInfo.subCategory : null],
      'birthPlace': [this.studentInfo ? this.studentInfo.birthPlace : null],
      'aadhaarNo': [this.studentInfo ? this.studentInfo.aadhaarNo : null, [Validators.pattern('^\\d{12}$')]],
      'identificationMark1': [this.studentInfo ? this.studentInfo.identificationMark1 : null],
      'identificationMark2': [this.studentInfo ? this.studentInfo.identificationMark2 : null],
      'previousSchoolName': [this.studentInfo ? this.studentInfo.previousSchoolName : null],
      'previousSchoolAddress': [this.studentInfo ? this.studentInfo.previousSchoolAddress : null],
      'previousSchoolStandard': [this.studentInfo ? this.studentInfo.previousSchoolStandard : null],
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
    this.studentInfo['email'] = this.studentInfo['email'] === '' ? null : this.studentInfo['email'];
    this.studentInfo['fatherName'] = this.studentInfo['fatherName'] === '' ? null : this.studentInfo['fatherName'];
    this.studentInfo['motherName'] = this.studentInfo['motherName'] === '' ? null : this.studentInfo['motherName'];
    this.studentInfo['guardianName'] = this.studentInfo['guardianName'] === '' ? null : this.studentInfo['guardianName'];
    this.studentInfo['bloodGroup'] = this.studentInfo['bloodGroup'] === '' ? null : this.studentInfo['bloodGroup'];
    this.studentInfo['address2'] = this.studentInfo['address2'] === '' ? null : this.studentInfo['address2'];
    this.studentInfo['religion'] = this.studentInfo['religion'] === '' ? null : this.studentInfo['religion'];
    this.studentInfo['motherTongue'] = this.studentInfo['motherTongue'] === '' ? null : this.studentInfo['motherTongue'];
    this.studentInfo['caste'] = this.studentInfo['caste'] === '' ? null : this.studentInfo['caste'];
    this.studentInfo['subCaste'] = this.studentInfo['subCaste'] === '' ? null : this.studentInfo['subCaste'];
    this.studentInfo['subCategory'] = this.studentInfo['subCategory'] === '' ? null : this.studentInfo['subCategory'];
    this.studentInfo['birthPlace'] = this.studentInfo['birthPlace'] === '' ? null : this.studentInfo['birthPlace'];
    this.studentInfo['identificationMark1'] = this.studentInfo['identificationMark1'] === '' ? null : this.studentInfo['identificationMark1'];
    this.studentInfo['identificationMark2'] = this.studentInfo['identificationMark2'] === '' ? null : this.studentInfo['identificationMark2'];
    this.studentInfo['previousSchoolName'] = this.studentInfo['previousSchoolName'] === '' ? null : this.studentInfo['previousSchoolName'];
    this.studentInfo['previousSchoolAddress'] = this.studentInfo['previousSchoolAddress'] === '' ? null : this.studentInfo['previousSchoolAddress'];
    this.studentInfo['previousSchoolStandard'] = this.studentInfo['previousSchoolStandard'] === '' ? null : this.studentInfo['previousSchoolStandard'];
    
    if (this.studentInfo.alternateMobile1 && this.studentInfo.alternateMobile2) {
      this.studentInfo['alternateMobileNumbers'] = [this.studentInfo.alternateMobile1, this.studentInfo.alternateMobile2];
    } else if (this.studentInfo.alternateMobile1 || this.studentInfo.alternateMobile2) {
      this.studentInfo['alternateMobileNumbers'] = [(this.studentInfo.alternateMobile1 || this.studentInfo.alternateMobile2)];
    } else {
      this.studentInfo['alternateMobileNumbers'] = null;
    }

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
