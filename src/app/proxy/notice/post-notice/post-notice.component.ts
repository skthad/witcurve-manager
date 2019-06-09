import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { MessageService } from '../../../_service/message.service';
import { Subscription, forkJoin } from 'rxjs';
import { AuthenticationService } from '../../../_service/auth.service';
import { RecipentService } from '../../../shared/recipents/recipent.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-post-notice',
  templateUrl: './post-notice.component.html',
  styleUrls: ['../notice.scss']
})
export class PostNoticeComponent implements OnInit, OnDestroy {
  schoolInfoId;
  staffs = false;
  allStudents = false;
  selectStudents = false;
  noticeBody = '';
  title;
  csFormatted = [];
  signature;
  tag;
  tags = [];
  existingTags = [];
  tagForm: FormGroup;
  isNewTag = false;

  @Input() hasStaffNoticeFullAccess = false;
  @Input() hasAllStudentNoticeFullAccess = false;
  @Input() hasStudentNoticeFullAccess = false;
  @Input() isClassTeacher = false;
  @Input() classTeacherStandardId;
  @Input() classTeacherStandardName;
  @Output() hidePostNotice = new EventEmitter();

  subscriptionList: Subscription[] = [];

  sendAsSMS = false;
  sendAsEmail = false;
  userContext;

  constructor(private toastr: ToastrService,
              private messService: MessageService,
              private authenticationService: AuthenticationService,
              private recipentService: RecipentService,
              private fb: FormBuilder) { }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    this.schoolInfoId = localStorage.getItem('schoolInfoId');
    this.autoPopulateTags();
  }

  initialData() {
    this.staffs = false;
    this.allStudents = false;
    this.selectStudents = false;
    this.noticeBody = '';
    this.title = null;
    this.csFormatted = [];
    this.signature = null;
    this.tag = null;
    this.tags = [];
    this.isNewTag = false;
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
            this.isNewTag = false;
            return [];
          }
        )
      )
      .subscribe(tags => {
        this.existingTags = tags;
        this.isNewTag = this.checkForNewTag(tags);
      });
  }

  displayFn(tag): string | undefined {
    // return tag.name ? tag.name : (typeof tag.value !== undefined ? tag.value : tag);
    return tag;
  }

  onTagSelectionChanged($event) {
    this.isNewTag = false;
    if ($event.option.value) {
      this.addTag($event.option.value);
      this.autoPopulateTags();
    }
  }

  checkForNewTag(tags) {
    if (tags && this.tagForm.get('keyword') && this.tagForm.get('keyword').value) {
      for (const tag of tags) {
        if (tag === this.tagForm.get('keyword').value) {
          return false;
        }
      }
      return true;
    }
    return false;
  }

  recipentChanged(data) {
    this[data.type] = data.value;
  }

  getSelectedGrades() {
    const sg = [];
    for (const std of this.csFormatted) {
      for (const sec of std.sections) {
        if (sec.isSelected) {
          sg.push(sec.stdId);
        }
      }
    }
    return sg;
  }

  addTagOnEnter(keyVal) {
    if (this.tag) {
      if (keyVal === 'Enter') {
        if (!this.tags.includes(this.tag)) {
          this.tags.push(this.tag);
          this.tag = null;
        }
      }
    }
  }

  addTag(tag) {
    if (tag) {
      if (!this.tags.includes(tag)) {
        this.tags.push(tag);
        this.tag = null;
      }
    }
  }

  clickAddTag() {
    this.addTag(this.tagForm.get('keyword').value);
    this.autoPopulateTags();
  }

  removeTag(tag) {
    const index = this.tags.indexOf(tag);
    this.tags.splice(index, 1);
  }

  getDate() {
    var d = new Date(),
      month = '' + (d.getMonth() + 1),
      day = '' + d.getDate(),
      year = d.getFullYear();

    if (month.length < 2) month = '0' + month;
    if (day.length < 2) day = '0' + day;

    return [year, month, day].join('-');
  }

  postNotice() {
    const sg = this.getSelectedGrades();
    const noticeObj = {};
    const notices = [];
    const date = this.getDate();
    if (!this.staffs && !this.allStudents && !this.selectStudents) {
      this.toastr.error('Select Recipients', 'Error', { closeButton: true });
      return;
    }
    if (!this.title) {
      this.toastr.error('Please Add Title', 'Error', { closeButton: true });
      return;
    } else if (this.selectStudents && !this.staffs && sg.length === 0) {
      this.toastr.error('Select Recipients', 'Error', { closeButton: true });
      return;
    } else if (this.noticeBody.trim() === '') {
      this.toastr.error('Please Add Notice', 'Error', { closeButton: true });
      return;
    } else if (!this.signature) {
      this.toastr.error('Please Add Signature', 'Error', { closeButton: true });
      return;
    } else if (!this.tags || this.tags.length === 0) {
      this.toastr.error('Please Add Tag', 'Error', { closeButton: true });
      return;
    } else {
      noticeObj['description'] = this.noticeBody;
      noticeObj['signature'] = this.signature;
      noticeObj['name'] = this.title;
      noticeObj['keywords'] = this.tags;
      noticeObj['schoolInfoId'] = this.schoolInfoId;
      noticeObj['date'] = date;

      if (this.staffs) {
        const obj = {...noticeObj};
        obj['type'] = 'STAFF_NOTICE';
        notices.push(obj);
      }
      if (this.allStudents) {
        const obj = {...noticeObj};
        obj['type'] = 'NOTICE';
        notices.push(obj);
      } else if (this.selectStudents) {
        for (const standard of sg) {
          const obj = {...noticeObj};
          obj['type'] = 'NOTICE';
          obj['standardId'] = standard;
          notices.push(obj);
        }
      }

      const requests = [this.messService.createNotice(notices)];

      const msgObj = {
        body: this.noticeBody,
      };
      if (this.allStudents) {
        msgObj['studentList'] = '-1';
      } else if (sg.length !== 0) {
        msgObj['standardList'] = sg.join(',');
      }
      if (this.staffs) {
        msgObj['staffList'] = '-1';
      }
      if (this.sendAsSMS) {
        requests.push(this.messService.postBulkMessage(msgObj));
      }
      if (this.sendAsEmail) {
        requests.push(this.messService.postBulkEmail(msgObj));
      }
      this.postNotices(requests);
    }
  }

  postNotices(requests) {
    forkJoin(requests).subscribe(([r1, r2]) => {
      this.toastr.success('Notices Added', 'Success', { closeButton: true });
      this.initialData();
      this.recipentService.emitRecipentUpdate();
    }, (err) => {
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  hideNotice() {
    this.hidePostNotice.emit();
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
