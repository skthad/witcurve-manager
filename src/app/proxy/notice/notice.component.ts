import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { StaffService } from '../../_service/staff.service';
import { Subscription } from 'rxjs';
import { AuthenticationService } from '../../_service/auth.service';
import { MatPaginator, MatTableDataSource, MatSort } from '@angular/material';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { MessageService } from '../../_service/message.service';
import { AuthoritiesService } from '../../_service/authorities.service';

@Component({
  selector: 'app-notice',
  templateUrl: './notice.component.html',
  styleUrls: ['./notice.scss']
})
export class NoticeComponent implements OnInit, OnDestroy {
  userContext;

  showDateFilter = false;
  showTagsFilter = false;
  showClassFilter = false;

  selectedStartDate = new Date();
  selectedEndDate = new Date();
  minDate = new Date();
  maxDate = new Date();
  selectedClasses = [];
  selectedSections = [];
  postNotice = false;
  tagsData: any[] = [
    {label: 'Tag1', id: '1'}, //this is to show as example
  ];
  tagsLabel='name';
  tagsValueBy='id';

  totalElements = 0;
  page = 1;

  noticeData = [];

  selectedFilters = {};

  filterTagNames = {
    filterStartDate: 'Start Date',
    filterEndDate: 'End Date',
    tags: 'Tags',
  }

  displayedColumns: string[] = ['title', 'description', 'date', 'postedBy', 'noticeTo'];
  dataSource: MatTableDataSource<any>;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  subscriptionList: Subscription[] = [];

  hasStaffNoticeFullAccess = false;
  hasStudentNoticeFullAccess = false;
  hasAllStudentNoticeFullAccess = false;
  isClassTeacher = false;
  classTeacherStandardId;
  classTeacherStandardName;

  constructor(private authenticationService: AuthenticationService,
              private staffService: StaffService,
              private messService: MessageService,
              private authoritiesService: AuthoritiesService) {}

  ngOnInit() {
    this.initialSetup();
    this.subscriptionList.push(this.authenticationService.getUserContextObservable().subscribe((data) => {
      this.userContext = data;
      this.hasStaffNoticeFullAccess = this.authoritiesService.hasStaffNoticeFullAccess();
      this.hasStudentNoticeFullAccess = this.authoritiesService.hasStudentNoticeFullAccess();
      this.hasAllStudentNoticeFullAccess = this.authoritiesService.hasAllStudentNoticeFullAccess();
      this.selectedStartDate = this.minDate = new Date(this.userContext.currentSessionStartDate);
      this.selectedEndDate = this.maxDate = new Date(this.userContext.currentSessionEndDate);
      if (data && data.staffStandards && data.currentUser.staffDTO) {
        this.checkIsClassTeacher(data.staffStandards, data.currentUser.staffDTO.id);
      } else {
        this.isClassTeacher = false;
      }
      this.getNotices();
    }));
    this.getAllTags();
  }

  checkIsClassTeacher(staffStandards, teacherId) {
    staffStandards.forEach((staffStandard) => {
      if (staffStandard.classTeacherId === teacherId) {
        this.isClassTeacher = true;
        this.classTeacherStandardId = staffStandard.id;
        this.classTeacherStandardName = staffStandard.grade + " " + staffStandard.section;
        return;
      }
    });
  }

  getNotices() {
    const startDate = moment(this.selectedStartDate).format('YYYY-MM-DD');
    const endDate = moment(this.selectedEndDate).format('YYYY-MM-DD');
    this.staffService.getNotices(this.userContext.currentUser.id, startDate, endDate)
      .subscribe((data) => {
        this.totalElements = data.totalElements;
        this.noticeData = data.content;
        this.dataSource = new MatTableDataSource(data.content);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
      });
  }

  getAllTags() {
    this.tagsData = [];
    const tags = [];
    this.messService.searchKeywords('').subscribe((data) => {
      data.forEach((t, index) => {
        const tagObj = {
          label: t.name,
          id: index
        }
        tags.push(tagObj);
      })
      this.tagsData = tags;
    });
  }

  initialSetup() {
    this.selectedClasses = [];
    this.selectedSections = [];
    this.showClassFilter = false;
    this.showDateFilter = false;
    this.showTagsFilter = false;
    this.selectedStartDate = this.minDate;
    this.selectedEndDate = this.maxDate;
    this.selectedFilters = {
      filterStartDate: this.selectedStartDate,
      filterEndDate: this.selectedEndDate,
    }
  }

  changeFilterView(filterType, value) {
    this.showClassFilter = false;
    this.showDateFilter = false;
    this.showTagsFilter = false;
    this[filterType] = value;
  }

  getSelectedFiltersKeys() {
    return Object.keys(this.selectedFilters);
  }

  isArray(val) {
    return Array.isArray(val);
  }

  changeDate(dateType) {
    this.getNotices();
    this.selectedFilters[`filter${dateType}`] = this[`selected${dateType}`];
  }

  getFilterValueText(val, type) {
    if (type) {
      if (type === 'date') {
        return moment(val).format('YYYY-MM-DD');
      }
      if (type === 'tag') {
        return val.label;
      }
    }
    return val;
  }

  tagsChanged($event) {
    // console.log($event);
    this.selectedFilters['tags'] = $event;
  }

  filterChanged(type, $event) {
    this[type] = $event;
    console.log($event);
    // if (type === 'selectedSections') {
    //   this.selectedFilters['classSection'] = $event;
    // }
  }

  changePostNotice(val) {
    if (!val) {
      this.getNotices();
      this.getAllTags();
    }
    this.initialSetup();
    this.postNotice = val;
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
