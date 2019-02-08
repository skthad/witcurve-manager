import { Component, OnInit } from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ActivatedRoute} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {StudentService} from '../../_service/student.service';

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

  constructor(private studentService: StudentService,
              private route: ActivatedRoute,
              private toastr: ToastrService,
              private fbuilder: FormBuilder) {
    this.route.params.subscribe(params => {
      if (params && params.id) {
        this.formType = 'edit';
        this.studentDBId = params.id;
        this.studentService.getStudentInfoById(this.studentDBId).subscribe(info => {
          this.studentInfo = info;
          this.initializeForm();
        });
      }
    });
  }

  ngOnInit() {
    if (this.formType !== 'edit') {
      this.initializeForm();
    }
  }

  initializeForm() {
    this.studentFormGroup = this.fbuilder.group({
      'firstName': [this.studentInfo ? this.studentInfo.firstName : '', Validators.required],
      'middleName': [this.studentInfo ? this.studentInfo.middleName : ''],
      'lastName': [this.studentInfo ? this.studentInfo.lastName : '', Validators.required],
      'admissionId': [this.studentInfo ? this.studentInfo.admissionId : '', Validators.required],
      'bloodGroup': [this.studentInfo ? this.studentInfo.bloodGroup : ''],
      'address1': [this.studentInfo ? this.studentInfo.address1 : '', Validators.required],
      'address2': [this.studentInfo ? this.studentInfo.address2 : ''],
      'city': [this.studentInfo ? this.studentInfo.city : ''],
      'district': [this.studentInfo ? this.studentInfo.district : ''],
      'state': [this.studentInfo ? this.studentInfo.state : ''],
      'country': [this.studentInfo ? this.studentInfo.country : ''],
      'pincode': [this.studentInfo ? this.studentInfo.pincode : ''],
      'dateOfBirth': [this.studentInfo ? new Date(this.studentInfo.dateOfBirth) : '', Validators.required],
      'registeredMobileNumber': [this.studentInfo ? this.studentInfo.primaryPhone : '',
        [Validators.required, Validators.pattern('(6|7|8|9)\\d{9}')]],
      'gender': [this.studentInfo ? this.studentInfo.gender : '', [Validators.required]],
      'nationality': [this.studentInfo ? this.studentInfo.nationality : ''],
      'religion': [this.studentInfo ? this.studentInfo.religion : ''],
      'motherTongue': [this.studentInfo ? this.studentInfo.motherTongue : ''],
      'subCaste': [this.studentInfo ? this.studentInfo.subCaste : ''],
      'category': [this.studentInfo ? this.studentInfo.category : ''],
      'birthPlace': [this.studentInfo ? this.studentInfo.birthPlace : ''],
      'adhaarNo': [this.studentInfo ? this.studentInfo.adhaarNo : ''],
      'identificationMark1': [this.studentInfo ? this.studentInfo.identificationMark1 : ''],
      'identificationMark2': [this.studentInfo ? this.studentInfo.identificationMark2 : ''],
      'previousSchoolName': [this.studentInfo ? this.studentInfo.previousSchoolName : ''],
      'previousSchoolAddress': [this.studentInfo ? this.studentInfo.previousSchoolAddress : ''],
      'previousSchoolStandard': [this.studentInfo ? this.studentInfo.previousSchoolStandard : ''],
    });
  }

  getErrorMessage(prop) {
    console.log(this.studentFormGroup.get(prop).errors);
    const err = this.studentFormGroup.get(prop).errors;
    if (err.required) {
      return 'This is a required field';
    } else if (err.pattern) {
      return 'Invalid Input';
    }

    return 'err';
  }

  addUpdateStudent() {

  }

}
