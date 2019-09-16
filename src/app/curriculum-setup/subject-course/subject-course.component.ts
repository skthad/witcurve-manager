import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Subscription } from 'rxjs/Subscription';
import { ConfirmPopupService } from '../../shared/confirm-popup/confirm-popup.service';
import { ToastrService } from 'ngx-toastr';
import { FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { map, startWith, switchMap, debounceTime, tap, finalize } from 'rxjs/operators';
import { SubjectService } from 'src/app/_service/subject.service';
import { AuthenticationService } from '../../_service/auth.service';
import {MatDialog, MatPaginator, MatSort, MatTableDataSource} from '@angular/material';
import { GlobalService } from '../../_service/global.service';
import { GlobalConstantsService } from '../../_service/global-constants.service';
import { AuthoritiesService } from '../../_service/authorities.service';
import { Router } from '@angular/router';
import {AddSubjectCourseComponent} from './add-subject-course/add-subject-course.component';

@Component({
  selector: 'app-add-subject-course',
  templateUrl: './subject-course.component.html',
  styleUrls: ['subject-course.scss']
})
export class SubjectCourseComponent implements OnInit, OnDestroy {
  courses;
  grade;
  userContext;
  schoolInfoId;
  course = {};
  subscriptionList: Subscription[] = [];

  userAccessHasWrite;

  displayedColumns: string[] = ['masterSubject', 'displayName', 'courseCode', 'description', 'type', 'mandatory', 'elective', 'actions'];
  dataSource: MatTableDataSource<any>;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  /*** confirmPopupService is to show the popup for confirm delete***/
  constructor(private confirmPopupService: ConfirmPopupService,
              private subjectService: SubjectService,
              private authenticationService: AuthenticationService,
              private toastr: ToastrService,
              private globalService: GlobalService,
              private globalConstantsService: GlobalConstantsService,
              private fb: FormBuilder,
              private authoritiesService: AuthoritiesService,
              private router: Router,
              private dialog: MatDialog) {
  }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.userAccessHasWrite = this.authoritiesService.hasCurriculumSetupFullAccess();
      this.subscriptionList.push(
        this.confirmPopupService.confirmDelete.subscribe((data) => {
          if (data.popupType !== 'newMasterSubject') {
            this.removeCourse(data.course);
          }
        }),
      );
    }
  }

  changeClass($event) {
    this.grade = $event;
    this.dataSource = null;
    if (this.grade) {
      this.getCourses();
    }
  }

  getCourses() {
    this.subjectService.getCoursesBySchoolInfoAndGrade(this.schoolInfoId, this.grade).subscribe((data) => {
      this.courses = data;
      this.dataSource = new MatTableDataSource(this.courses);
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
    }, (error) => {
      console.log(error);
      this.toastr.error(error, 'Error', {closeButton: true});
    });
  }


  private _filter(name: string) {
    const filterValue = name.toLowerCase();
    this.subjectService.searchMasterSubject(name).subscribe((data) => {
      return data;
    });
  }

  showAddUpdateModal(course?) {
    const dialogRef = this.dialog.open(AddSubjectCourseComponent, {
      width: '450px',
      disableClose: true,
      data: {course: course, grade: this.grade}
    });

    dialogRef.afterClosed().subscribe(result => {
      this.getCourses();
    });
  }

  editCourse(course) {
    this.course = Object.assign({}, course);
    this.showAddUpdateModal(course);
  }

  deleteCourse(course) {
    /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
    this.confirmPopupService.showPopup.emit({data: {course: course, popupType: 'deleteCourse'}, deleteMessage: 'course'});
  }

  removeCourse(course) {
    this.subjectService.deleteCourse(course.id).subscribe((data) => {
      this.toastr.success('Course Deleted', 'Success', {closeButton: true});
      this.getCourses();
    }, (error) => {
      console.log(error);
      this.toastr.error(error, 'Error', {closeButton: true});
    });
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
