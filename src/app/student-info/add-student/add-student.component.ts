import { Component, OnInit } from '@angular/core';
import {FormBuilder, FormGroup} from '@angular/forms';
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
  }

  initializeForm() {

  }

}
