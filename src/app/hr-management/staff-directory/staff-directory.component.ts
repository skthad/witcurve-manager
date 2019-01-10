import {Component, OnInit, ViewChild} from '@angular/core';
import {MatPaginator, MatSort, MatTableDataSource} from '@angular/material';

@Component({
  selector: 'app-staff-directory',
  templateUrl: './staff-directory.component.html',
  styleUrls: ['./staff-directory.component.scss']
})
export class StaffDirectoryComponent implements OnInit {
  staffList = [
    {
      name: 'Sai Chand',
      id: 'STAFF1101',
      courseType: 'CBSE',
      mob: 9876543210,
      gender: 'male',
      bloodType: 'O+',
      courses: ['Chemistry', 'Hindi']
    }, {
      name: 'Indukuri Mahendra Chaitanya Varma',
      id: 'STAFF1102',
      courseType: 'CBSE',
      mob: 9876543210,
      gender: 'male',
      bloodType: 'O+',
      courses: ['Chemistry', 'Hindi']
    }, {
      name: 'Anuranjan Kumar',
      id: 'STAFF1103',
      courseType: 'CBSE',
      mob: 9876543210,
      gender: 'male',
      bloodType: 'O+',
      courses: ['Chemistry', 'Hindi']
    }, {
      name: 'Dhiraj Kumar',
      id: 'STAFF1104',
      courseType: 'CBSE',
      mob: 9876543210,
      gender: 'male',
      bloodType: 'O+',
      courses: ['Chemistry', 'Hindi']
    }, {
      name: 'Srujan T',
      id: 'STAFF1105',
      courseType: 'CBSE',
      mob: 9876543210,
      gender: 'male',
      bloodType: 'O+',
      courses: ['Chemistry', 'Hindi']
    }, {
      name: 'Satya Teja',
      id: 'STAFF1106',
      courseType: 'CBSE',
      mob: 9876543210,
      gender: 'male',
      bloodType: 'O+',
      courses: ['Chemistry', 'Hindi']
    }, {
      name: 'Pritam Satsangi',
      id: 'STAFF1107',
      courseType: 'CBSE',
      mob: 9876543210,
      gender: 'male',
      bloodType: 'O+',
      courses: ['Chemistry', 'Hindi']
    }, {
      name: 'Kishore Reddy',
      id: 'STAFF1101',
      courseType: 'CBSE',
      mob: 9876543210,
      gender: 'male',
      bloodType: 'O+',
      courses: ['Chemistry', 'Hindi']
    }
  ];
  displayedColumns: string[] = ['name', 'id', 'mob', 'courseType'];
  dataSource: MatTableDataSource<any>;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  constructor() {
    this.dataSource = new MatTableDataSource(this.staffList);
  }

  ngOnInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  applyFilter(filterValue: string) {
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }
}
