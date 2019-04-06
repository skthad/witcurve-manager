import { Component, OnDestroy, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { StaffService } from '../../_service/staff.service';
import { Subscription } from 'rxjs';
import { AuthenticationService } from '../../_service/auth.service';
import { MatPaginator, MatTableDataSource, MatSort } from '@angular/material';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { MessageService } from '../../_service/message.service';
import { AuthoritiesService } from '../../_service/authorities.service';
import { GlobalService } from 'src/app/_service/global.service';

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
    class: 'Class',
    section: 'Section',
  };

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
              private globalService: GlobalService,
              private staffService: StaffService,
              private messService: MessageService,
              private authoritiesService: AuthoritiesService,
              private cdRef: ChangeDetectorRef) {}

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
        this.classTeacherStandardName = staffStandard.grade + ' ' + staffStandard.section;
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
        };
        tags.push(tagObj);
      });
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
    /***Uncomment when you want to include dates in filter tags***/
    // this.selectedFilters = {
    //   filterStartDate: this.selectedStartDate,
    //   filterEndDate: this.selectedEndDate,
    // }
  }

  changeFilterView(filterType, value) {
    this.showClassFilter = false;
    this.showDateFilter = false;
    this.showTagsFilter = false;
    this[filterType] = value;
  }

  getSelectedFiltersKeys() {
    console.log(Object.keys(this.selectedFilters));
    return Object.keys(this.selectedFilters);
  }

  isArray(val) {
    return Array.isArray(val);
  }

  changeDate(dateType) {
    this.getNotices();
    // this.selectedFilters[`filter${dateType}`] = this[`selected${dateType}`];
  }

  getFilterValueText(val, type) {
    if (type) {
      if (type === 'date') {
        return moment(val).format('YYYY-MM-DD');
      }
      if (type === this.filterTagNames.tags) {
        return val.label;
      }
      if (type === this.filterTagNames.section || type === this.filterTagNames.section ) {
        return val;
      }
    }
    return val;
  }

  tagsChanged($event) {
    // console.log($event);
    if ($event && $event.length > 0) {
      this.selectedFilters['tags'] = $event;
    } else {
      delete this.selectedFilters['tags'];
    }
    this.getNotices();
  }

  filterChanged(type, $event) {
    this[type] = $event;
    if (type === 'selectedSections') {
      if ($event && $event.length > 0) {
        this.selectedFilters['section'] = $event;
      } else {
        delete this.selectedFilters['section'];
      }
    } else if (type === 'selectedClasses') {
      if ($event && $event.length > 0) {
        this.selectedFilters['class'] = $event;
      } else {
        delete this.selectedFilters['class'];
      }
    }
    this.getNotices();
  }

  changePostNotice(val) {
    if (!val) {
      this.getNotices();
      this.getAllTags();
    }
    this.initialSetup();
    this.postNotice = val;
  }

  removeTag(filter, type) {
    if (type === 'section') {
      const slSections = Object.assign([], this.selectedSections);
      this.selectedSections = [];
      this.selectedSections = this.globalService.removeFromArray(slSections, filter);
      this.filterChanged('selectedSections', this.selectedSections);
    } else if (type === 'class') {
      const slClasses = Object.assign([], this.selectedClasses);
      this.selectedClasses = [];
      this.selectedClasses = this.globalService.removeFromArray(slClasses, filter);
      this.filterChanged('selectedClasses', this.selectedClasses);
    }
    this.getNotices();
  }

  ngAfterViewChecked()
  {
    this.cdRef.detectChanges();
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
