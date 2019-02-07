import {Component, OnInit, ViewChild} from '@angular/core';
import {MatPaginator, MatSort, MatTableDataSource} from '@angular/material';
import {StudentService} from '../../_service/student.service';
import {StaffService} from '../../_service/staff.service';
import {Router} from '@angular/router';

import * as moment from 'moment';

@Component({
  selector: 'app-student-directory',
  templateUrl: './student-directory.component.html',
  styleUrls: ['./student-directory.component.scss']
})
export class StudentDirectoryComponent implements OnInit {
  studentList;
  displayedColumns: string[] = ['name', 'admissionId', 'dateOfBirth', 'mob', 'board'];
  dataSource: MatTableDataSource<any>;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  moment = moment;

  constructor(private studentService: StudentService, private router: Router) { }

  ngOnInit() {
    this.studentService.getStudentListBySchoolId()
      .subscribe((studList) => {
        this.studentList = studList;
        this.dataSource = new MatTableDataSource(this.studentList);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        console.log(this.studentList);
      });
  }

  applyFilter(filterValue: string) {
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  redirectToProfile(student) {
    this.router.navigate([`/student_info/student_directory/${student.id}`]);
  }

}
