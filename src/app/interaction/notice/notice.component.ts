import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { StaffService } from '../../_service/staff.service';
import { Subscription } from 'rxjs';
import { AuthenticationService } from '../../_service/auth.service';
import { MatPaginator, MatTableDataSource, MatSort } from '@angular/material';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { MessageService } from '../../_service/message.service';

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

  displayedColumns: string[] = ['title', 'description', 'date', 'postedBy', 'noticeTo'];
  dataSource: MatTableDataSource<any>;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  subscriptionList: Subscription[] = [];

  constructor(private authenticationService: AuthenticationService,
              private staffService: StaffService,
              private messService: MessageService) {}

  ngOnInit() {
    this.subscriptionList.push(this.authenticationService.getUserContextObservable().subscribe((data) => {
      this.userContext = data;
      this.selectedStartDate = this.minDate = new Date(this.userContext.currentSessionStartDate);
      this.selectedEndDate = this.maxDate = new Date(this.userContext.currentSessionEndDate);
      this.getNotices();
    }));
    this.getAllTags();
  }

  getNotices() {
    const startDate = moment(this.selectedStartDate).format('YYYY-MM-DD');
    const endDate = moment(this.selectedEndDate).format('YYYY-MM-DD');
    this.staffService.getNotices(this.userContext.currentUser.id, startDate, endDate)
      .subscribe((data) => {
        this.dataSource = new MatTableDataSource(data.content);
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
      });
  }

  getAllTags() {
    this.tagsData = [];
    this.messService.searchKeywords('').subscribe((data) => {
      console.log(data);
      data.forEach((t, index) => {
        const tagObj = {
          label: t.name,
          id: index
        }
        this.tagsData.push(tagObj);
      })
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
  }

  changeFilterView(filterType, value) {
    this.showClassFilter = false;
    this.showDateFilter = false;
    this.showTagsFilter = false;
    this[filterType] = value;
  }

  changeDate(dateType) {
    console.log(this.selectedStartDate);
    console.log(this.selectedEndDate);
    this.getNotices();
  }

  tagsChanged($event) {
    console.log($event);
  }

  filterChanged(type, $event) {
    this[type] = $event;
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
