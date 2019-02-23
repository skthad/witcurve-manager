import {Component, OnInit, ViewChild} from '@angular/core';
import {MatPaginator, MatSort, MatTableDataSource} from '@angular/material';
import {StaffService} from '../../_service/staff.service';
import {Router} from '@angular/router';
import {ExcelService} from '../../_service/excel.service';
import {SelectionModel} from '@angular/cdk/collections';

@Component({
  selector: 'app-staff-directory',
  templateUrl: './staff-directory.component.html',
  styleUrls: ['./staff-directory.component.scss'],
})
export class StaffDirectoryComponent implements OnInit {
  staffList = [];
  displayedColumns: string[] = ['select', 'staffId', 'name', 'mob', 'board'];
  dataSource: MatTableDataSource<any>;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  selection = new SelectionModel<any>(true, []);

  constructor(private staffService: StaffService, private router: Router, private excelService: ExcelService) {}

  ngOnInit() {
    this.staffService.getStaffListBySchoolInfoId()
      .subscribe((data) => {
        this.staffList = data;
        this.dataSource = new MatTableDataSource(this.staffList);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
      });
  }

  /** Whether the number of selected elements matches the total number of rows. */
  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  masterToggle() {
    this.isAllSelected() ?
      this.selection.clear() :
      this.dataSource.data.forEach(row => this.selection.select(row));
  }

  applyFilter(filterValue: string) {
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  bulkAction($event) {
    if ($event === 'EXCEl') {
      this.exportAsExcel();
    }
  }

  exportAsExcel() {
    const exportJson = [];
    for (const staff of this.staffList) {
      exportJson.push({
        'Employee Id': staff.staffId,
        'User Name': staff.userName,
        'First Name': staff.firstName,
        'Middle Name': staff.middleName,
        'Last Name': staff.lastName,
        'DOB': staff.dateOfBirth,
        'Gender': staff.gender,
        'Primary Phone': staff.primaryPhone,
        'Joining Date': staff.joiningDate,
        'Secondary Phone': staff.secondaryPhone,
        'Address line1': staff.address1,
        'Address line2': staff.address2,
        'City': staff.city,
        'District': staff.district,
        'Pincode': staff.pincode,
        'State': staff.state,
        'Country': staff.country,
      });
    }

    this.excelService.exportAsExcelFile(exportJson, 'Employee');
  }

  setBG(bg) {
    if (bg) {
      const temp = bg.split('_');
      return (temp[0] + (temp[1] === 'POSITIVE' ? '+' : '-'));
    } else {
      return '';
    }
  }

  redirectToProfile(row) {
    this.router.navigate([`/hr_management/staff_directory/${row.id}`]);
  }
}
