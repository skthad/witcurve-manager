import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {GlobalService} from '../../_service/global.service';
import {AuthenticationService} from 'src/app/_service/auth.service';

@Component({
  selector: 'class-dropdown',
  templateUrl: './class-dropdown.component.html',
})
export class ClassDropdownComponent implements OnInit {
  gradesList = [];
  @Input() selectedClass;
  @Output() classChanged = new EventEmitter();
  constructor(private globalService: GlobalService,
              private authenticationService: AuthenticationService) {}

  ngOnInit() {
    this.authenticationService.getUserContextObservable().subscribe((data) => {
      this.getGradeList();
    });
  }

  getGradeList() {
    this.globalService.getStandardListForSchool()
      .subscribe((data) => {
        this.updateGradesList(data);
      });
  }

  updateGradesList(data) {
    for (const standard of data) {
      if (this.gradesList.indexOf(standard.grade) < 0) {
        this.gradesList.push(standard.grade);
      }
    }
  }

  classSelected() {
    console.log(this.selectedClass);
    this.classChanged.emit(this.selectedClass);
  }
}
