import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {AuthenticationService} from '../../_service/auth.service';

@Component({
  selector: 'app-compose-in-am',
  templateUrl: './compose-in-am.component.html',
  styleUrls: ['./compose-in-am.component.scss']
})
export class ComposeInAmComponent implements OnInit {
  messageType = 'PERSONAL';
  messageSubject = '';
  messageBody = '';
  currentDate = new Date();
  selectedStandard;
  staffStandard;
  time;
  uc;

  constructor(public dialogRef: MatDialogRef<ComposeInAmComponent>,
              @Inject(MAT_DIALOG_DATA) public message: string, private authService: AuthenticationService) { }

  onNoClick(): void {
    this.dialogRef.close();
  }

  ngOnInit(): void {
    this.uc = this.authService.getUserContext();
    this.staffStandard = this.uc.staffStandards;
  }

  sendMessage() {

  }

}
