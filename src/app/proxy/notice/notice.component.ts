import { Component, OnDestroy, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { StaffService } from '../../_service/staff.service';
import { Subscription } from 'rxjs';
import { AuthenticationService } from '../../_service/auth.service';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { MessageService } from '../../_service/message.service';
import { AuthoritiesService } from '../../_service/authorities.service';
import { GlobalService } from 'src/app/_service/global.service';
import { switchMap } from 'rxjs/operators';
import { FormBuilder, FormGroup } from '@angular/forms';
import { RecipentService } from '../../shared/recipents/recipent.service';
import { StudentService } from '../../_service/student.service';
import { Router } from '@angular/router';
import { ConfirmPopupService } from '../../shared/confirm-popup/confirm-popup.service';
import { SettingsService } from '../../_service/settings.service';

@Component({
  selector: 'app-notice',
  templateUrl: './notice.component.html',
  styleUrls: ['./notice.scss']
})
export class NoticeComponent implements OnInit, OnDestroy {
  userContext;
  userId;
  schoolInfoId;
  isTeachingStaff = false;

  showDateFilter = false;
  showTagsFilter = false;
  showClassFilter = false;
  moment = moment;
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
  page = 0;
  size = 5;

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

  subscriptionList: Subscription[] = [];

  hasStaffNoticeFullAccess = false;
  hasStudentNoticeFullAccess = false;
  hasAllStudentNoticeFullAccess = false;
  isClassTeacher = false;
  classTeacherStandardId;
  classTeacherStandardName;

  tagForm: FormGroup;
  existingTags = [];
  sectionNames = [];

  constructor(private authenticationService: AuthenticationService,
              private globalService: GlobalService,
              private staffService: StaffService,
              private messService: MessageService,
              private settingsService: SettingsService,
              private toastr: ToastrService,
              private authoritiesService: AuthoritiesService,
              private cdRef: ChangeDetectorRef,
              private confirmPopupService: ConfirmPopupService,
              private fb: FormBuilder,
              private router: Router) {}

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.tagForm = this.fb.group({
        'keyword': [''],
      });
      this.router.navigate(['/']);
    } else {
      this.globalService.getStandardListForSchoolInfo().subscribe((data) => {
        data.forEach((section) => {
          this.sectionNames[section.id] = section.section + ' (' + section.grade + ')';
        })
      });
      this.initialSetup();
      this.subscriptionList.push(
        this.confirmPopupService.confirmDelete.subscribe((data) => {
          this.confirmDelete(data.id);
        }),
      );
      this.userId = this.userContext.currentUser.id;
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.isTeachingStaff = this.userContext.currentUser.type === 'TEACHING_STAFF';
      this.hasStaffNoticeFullAccess = this.authoritiesService.hasStaffNoticeFullAccess();
      this.hasStudentNoticeFullAccess = this.authoritiesService.hasStudentNoticeFullAccess();
      this.hasAllStudentNoticeFullAccess = this.authoritiesService.hasAllStudentNoticeFullAccess();
      this.selectedStartDate = this.minDate = new Date(this.userContext.currentSessionStartDate);
      this.selectedEndDate = this.maxDate = new Date(this.userContext.currentSessionEndDate);
      if (this.userContext && this.userContext.staffStandards && this.userContext.currentUser.staffDTO) {
        this.checkIsClassTeacher(this.userContext.staffStandards, this.userContext.currentUser.staffDTO.id);
      } else {
        this.isClassTeacher = false;
      }
      //
      this.autoPopulateTags();
      if (this.isTeachingStaff) {
        this.getNotices();
      }
    }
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

  autoPopulateTags() {
    this.tagForm = this.fb.group({
      'keyword': [''],
    });
    this.tagForm
      .get('keyword')
      .valueChanges
      .pipe(
        switchMap(value => {
            if (value.length > 2) {
              return this.messService.searchKeywords(value, this.schoolInfoId);
            }
            return [];
          }
        )
      )
      .subscribe(tags => {
        this.existingTags = tags;
      });
  }

  displayFn(tag): string | undefined {
    return tag;
  }

  getNotices() {
    if (this.userContext) {
      const startDate = moment(this.selectedStartDate).format('YYYY-MM-DD');
      const endDate = moment(this.selectedEndDate).format('YYYY-MM-DD');
      const keywords = this.selectedFilters['tags'] ? this.selectedFilters['tags'].join() : '';
      const standardIds = this.selectedSections.join();
      this.staffService.getNotices(this.userId, this.schoolInfoId, startDate, endDate, keywords, standardIds, this.page - 1, this.size)
        .subscribe((data) => {
          this.totalElements = data.totalElements;
          this.noticeData = data.content;
        });
    }
  }

  pageChanged($e) {
    if ($e) {
      this.page = $e.pageIndex;
      this.getNotices();
    }
  }

  getAllTags() {
    this.tagsData = [];
    const tags = [];
    this.messService.searchKeywords('', this.schoolInfoId).subscribe((data) => {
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
    return Object.keys(this.selectedFilters);
  }

  isArray(val) {
    return Array.isArray(val);
  }

  changeDate(dateType) {
    this.page = 1;
    this.getNotices();
    // this.selectedFilters[`filter${dateType}`] = this[`selected${dateType}`];
  }

  getFilterValueText(val, type) {
    if (type) {
      if (type === 'date') {
        return moment(val).format('YYYY-MM-DD');
      }
      if (type === this.filterTagNames.section) {
        return this.sectionNames[val];
      }
    }
    return val;
  }

  tagsChanged($event) {
    if ($event.option.value) {
      if (!this.selectedFilters['tags']) {
        this.selectedFilters['tags'] = [];
      }
      this.selectedFilters['tags'].push($event.option.value);
    } else {
      delete this.selectedFilters['tags'];
    }
    this.autoPopulateTags();
    this.page = 1;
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
    if (type !== 'selectedClasses') {
      this.page = 1;
      this.getNotices();
    }
  }

  changePostNotice(val) {
    if (!val) {
      this.page = 1;
      this.getNotices();
      // this.getAllTags();
      this.autoPopulateTags();
    }
    this.initialSetup();
    this.postNotice = val;
  }

  removeTag(value, type) {
    if (type === 'section') {
      const slSections = Object.assign([], this.selectedSections);
      this.selectedSections = [];
      this.selectedSections = this.globalService.removeFromArray(slSections, value);
      this.filterChanged('selectedSections', this.selectedSections);
    } else if (type === 'class') {
      const slClasses = Object.assign([], this.selectedClasses);
      this.selectedClasses = [];
      this.selectedClasses = this.globalService.removeFromArray(slClasses, value);
      this.filterChanged('selectedClasses', this.selectedClasses);
    } else if (type === 'tags') {
      this.selectedFilters['tags'] = this.globalService.removeFromArray(this.selectedFilters['tags'], value);
      if (!this.selectedFilters['tags'] || this.selectedFilters['tags'].length === 0) {
        delete this.selectedFilters['tags'];
      }
    }
    this.page = 1;
    this.getNotices();
  }

  confirmDelete(id) {
    this.settingsService.deleteEvent(id).subscribe((data) => {
      this.page = 1;
      this.toastr.success('Successfully deleted notice', 'Success', { closeButton: true });
      this.getNotices();
    }, error => {
      console.log(error);
      this.toastr.error(error, 'Error', { closeButton: true });
    });
  }

  deleteNotice(notice) {
    /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
    this.confirmPopupService.showPopup.emit({data: {id: notice.id, popupType: 'deleteNotice'}, deleteMessage: `notice ${notice.name}`,
      popUpHeader: 'Are you sure?'});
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
