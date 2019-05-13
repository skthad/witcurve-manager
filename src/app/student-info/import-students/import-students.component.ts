import {Component, Inject, OnInit, Pipe, PipeTransform} from '@angular/core';
import {ToastrService} from 'ngx-toastr';
import {StudentService} from '../../_service/student.service';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from '@angular/material';
import {DomSanitizer} from '@angular/platform-browser';

@Component({
  selector: 'app-import-students',
  templateUrl: './import-students.component.html',
  styleUrls: ['./import-students.component.scss']
})
export class ImportStudentsComponent implements OnInit {
  showError = false;
  error = '';
  studentImpFile = null;
  files;
  constructor(private studentService: StudentService,
              private toastr: ToastrService, public dialog: MatDialog) { }

  ngOnInit() {
  }

  openDialog(): void {
    const dialogRef = this.dialog.open(CSVColumnDialog, {
      width: '800',
      data: {}
    });
  }

  openMessageDialog(data) {
    const dialogRef = this.dialog.open(CSVUploadMessageDialog, {
      width: '800',
      data: data
    });
  }

  updateFile(event) {
    this.files = event.target.files;
  }

  uploadFile(event) {
    if (!this.files) {
      this.toastr.error('No Files Selected', 'Error', {closeButton: true});
      return;
    }
    const schoolInfoId = localStorage.getItem('schoolInfoId');
    this.error = '';
    this.showError = false;
    if (this.files.length > 0) {
      const file: File = this.files[0];
      const formData: FormData = new FormData();
      formData.append('file', file, file.name);
      this.studentService.studentBulkImport(formData, schoolInfoId).subscribe(
        data => {
          if (data['failedCount']) {
            const dlnk = document.getElementById('dwnldLnk');
            dlnk['href'] = 'data:application/octet-stream;base64,' + data['errorFileStream'];
            dlnk['download'] = file.name.split('.csv')[0] + '_errors.csv';
            data['fileName'] = file.name.split('.csv')[0] + '_errors.csv';
            dlnk.click();
          } else {
            this.toastr.success('Staff Import Success', 'Success', { closeButton: true });
          }
          this.openMessageDialog(data);
          this.studentImpFile = null;
        },
        error => {
          this.toastr.error(error, 'Error', { closeButton: true });
        }
      );
    }
  }

}

@Component({
  selector: 'csv-upload-message-dialog',
  template: `
    <h3 mat-dialog-title>Student Import Status</h3>
    <div mat-dialog-content class="margin-bottom-20 padding-10">
      <div>
        <b>Success Count:</b> {{messageData['successCount']}}&nbsp;&nbsp;
        <b>Failed Count:</b> {{messageData['failedCount']}}
      </div><br>
      <div class="error-div" *ngIf="showError">
        <h3>
          <i class="fa fa-warning"></i>&nbsp;Issues With Row Numbers:
        </h3>
        <div class="margin-top-5" *ngFor="let key of error | keys">
          {{'Row ' + key.key + ': ' + key.value}}
        </div>
        <a [download]="messageData['fileName']" *ngIf="messageData['errorFileStream']" [href]="'data:application/octet-stream;base64,' + messageData['errorFileStream'] | safeHtml" class="btn inline-block">Download</a>
      </div>
    </div>
  `
})
export class CSVUploadMessageDialog {
  showError = false;
  messageData;
  error;
  constructor(
    public dialogRef: MatDialogRef<CSVColumnDialog>,
    @Inject(MAT_DIALOG_DATA) public data) {
    this.messageData = data;
    this.error = data['rowErrorMessages'];
    if (data.failedCount) {
      this.showError = true;
    }
  }

  onNoClick(): void {
    this.dialogRef.close();
  }
}

@Component({
  selector: 'dialog-csv-col-dialog',
  template: `
    <h3 mat-dialog-title>Student Import Column Details</h3>
    <div mat-dialog-content>
      <table class="table table-striped table-hover">
        <thead>
        <tr><td><b>Field Name</b></td><td><b>Required</b></td><td><b>Description</b></td></tr>
        </thead>
        
        <tbody>
        <tr><td><b>* Admission Id</b></td> <td>YES</td> <td>Alphanumeric Text</td></tr>
        <tr><td><b>* Admission Date</b></td> <td>YES</td> <td>This field takes date value in the format “dd/MM/yyyy (Ex: 24th 24th May 1992 can be written as 24/05/1992)”</td></tr>
        <tr><td><b>* First Name</b></td> <td>YES</td> <td>Alphanumeric Text</td></tr>
        <tr><td><b>Middle Name</b></td> <td>NO</td> <td>Alphanumeric Text</td></tr>
        <tr><td><b>* Last Name</b></td> <td>YES</td> <td>Alphanumeric Text</td></tr>
        <tr><td><b>Father Name</b></td> <td>NO</td> <td>Alphanumeric Text</td></tr>
        <tr><td><b>Mother Name</b></td> <td>NO</td> <td>Alphanumeric Text</td></tr>
        <tr><td><b>Guardian Name</b></td> <td>NO</td> <td>Alphanumeric Text</td></tr>
        <tr><td><b>* Gender</b></td> <td>YES</td> <td>This field takes three values - Male, Female, Other</td></tr>
        <tr><td><b>* Date of Birth</b></td> <td>YES</td> <td>This field takes date value in the format “dd/MM/yyyy (Ex: 24th 24th May 1992 can be written as 24/05/1992)”</td></tr>
        <tr><td><b>* Registered Mobile Number</b></td> <td>YES</td> <td>This field takes numbers of 10 digit number (Ex: 9876543210).</td></tr>
        <tr><td><b>Alternate Mobile Numbers</b></td> <td>NO</td> <td>This field takes numbers of 10 digit number (Ex: 9876543210).</td></tr>
        <tr><td><b>Email Address</b></td> <td>NO</td> <td>This field takes email as input (Ex: youremailid@domain.ext)</td></tr>
        <tr><td><b>* Address 1</b></td> <td>YES</td> <td>Alphanumeric Text</td></tr>
        <tr><td><b>Address 2</b></td> <td>NO</td> <td>Alphanumeric Text</td></tr>
        <tr><td><b>* City</b></td> <td>YES</td> <td>Alphanumeric Text</td></tr>
        <tr><td><b>* District</b></td> <td>YES</td> <td>Alphanumeric Text</td></tr>
        <tr><td><b>* State</b></td> <td>YES</td> <td>Alphanumeric Text</td></tr>
        <tr><td><b>* Country</b></td> <td>YES</td> <td>Alphanumeric Text</td></tr>
        <tr><td><b>* Pin Code</b></td> <td>YES</td> <td>This fields takes 6 digit number as input.</td></tr>
        <tr><td><b>* Nationality</b></td> <td>YES</td> <td>Alphanumeric Text</td></tr>
        <tr><td><b>Blood Group</b></td> <td>NO</td> <td>This field takes one of these values as input - A+, A-, B+, B-, AB+, AB-, O+, O-</td></tr>
        <tr><td><b>Mother Tongue</b></td> <td>NO</td> <td>Alphanumeric Text</td></tr>
        <tr><td><b>Religion</b></td> <td>NO</td> <td>Alphanumeric Text</td></tr>
        <tr><td><b>Category</b></td> <td>NO</td> <td>This field takes one of these values as input - General, SC, ST, OBC, N/A, Other. If nothing is entered N/A will be selected by default</td></tr>
        <tr><td><b>Sub Category</b></td> <td>NO</td> <td>Sub Category will be read if the category field is entered and is not General, otherwise this field value will be neglected.</td></tr>
        <tr><td><b>Caste</b></td> <td>NO</td> <td>Alphanumeric Text</td></tr>
        <tr><td><b>Sub Caste</b></td> <td>NO</td> <td>Sub Caste value will be read if the caste field is entered, otherwise this field value will neglected.</td></tr>
        <tr><td><b>Aadhaar Number</b></td> <td>NO</td> <td>This field takes 12 digit number as its input (Ex: 444433332222).</td></tr>
        <tr><td><b>Identification Marks 1</b></td> <td>NO</td> <td>Alphanumeric Text</td></tr>
        <tr><td><b>Identification Marks 2</b></td> <td>NO</td> <td>Alphanumeric Text</td></tr>
        <tr><td><b>Type</b></td> <td>NO</td> <td>This field takes one of these three values - Day Scholar, Residential, Semi-Residential. If no value has been entered this field will consider Day Scholar as default.</td></tr>
        <tr><td><b>Grade</b></td> <td>NO</td> <td>This field takes these values as input - Nursery, Lkg, Ukg, I, II, III, IV, V, VI, VII, VIII, IX, X, XI, XII</td></tr>
        <tr><td><b>Section</b></td> <td>NO</td> <td>This values take input of to name of the section to which student belongs to. If entered name of the section doesn’t exist in our record, error will be thrown for that record.</td></tr>
        <tr><td><b>Roll Number</b></td> <td>NO</td> <td>Alphanumeric Text</td></tr>
        </tbody>
      </table>
      <div class="margin-top-10 margin-bottom-20">
        <strong>NOTE: Grade, Section and Roll Number must be entered all together or none at all.</strong>
      </div>
    </div>
  `,
})
export class CSVColumnDialog {

  constructor(
    public dialogRef: MatDialogRef<CSVColumnDialog>,
    @Inject(MAT_DIALOG_DATA) public data) {}

  onNoClick(): void {
    this.dialogRef.close();
  }

}

@Pipe({name: 'keys'})
export class KeysPipe implements PipeTransform {
  transform(value, args: string[]): any {
    const keys = [];
    for (const key in value) {
      keys.push({key: key, value: value[key]});
    }
    return keys;
  }
}

@Pipe({name: 'safeHtml'})
export class SafeHtml {
  constructor(private sanitizer:DomSanitizer){}

  transform(html) {
    return this.sanitizer.bypassSecurityTrustResourceUrl(html);
  }
}
