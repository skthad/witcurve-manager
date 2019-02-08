import { Component, OnInit } from '@angular/core';
import {StudentService} from '../../_service/student.service';
import {ActivatedRoute} from '@angular/router';

@Component({
  selector: 'app-student-profile',
  templateUrl: './student-profile.component.html',
  styleUrls: ['./student-profile.component.scss']
})
export class StudentProfileComponent implements OnInit {
  studentId;
  studentInfo;

  constructor(private studentService: StudentService, private route: ActivatedRoute) {
    this.route.params.subscribe(params => {
      this.studentId = params.id;
      this.setStudentDetails();
    });
  }

  ngOnInit() {
  }

  setStudentDetails() {
    this.studentService.getStudentInfoById(this.studentId).subscribe((si) => {
      this.studentInfo = si;
    });
  }

}
