import {Component, OnInit, Pipe, PipeTransform} from '@angular/core';
import {ToastrService} from 'ngx-toastr';
import {StudentService} from '../../_service/student.service';

@Component({
  selector: 'app-import-students',
  templateUrl: './import-students.component.html',
  styleUrls: ['./import-students.component.scss']
})
export class ImportStudentsComponent implements OnInit {
  showError = false;
  error = '';
  constructor(private studentService: StudentService,
              private toastr: ToastrService, ) { }

  ngOnInit() {
  }

  fileChange(event) {
    const fileList: FileList = event.target.files;
    const schoolInfoId = localStorage.getItem('schoolInfoId');
    this.error = '';
    this.showError = false;
    if (fileList.length > 0) {
      const file: File = fileList[0];
      const formData: FormData = new FormData();
      formData.append('file', file, file.name);
      this.studentService.studentBulkImport(formData, schoolInfoId).subscribe(
        data => {
          if (data['failedCount']) {
            const dlnk = document.getElementById('dwnldLnk');
            dlnk['href'] = 'data:application/octet-stream;base64,' + data['errorFileStream'];
            dlnk.click();
            this.error = data['rowErrorMessages'];
            console.log(this.error);
            this.showError = true;
          } else {
            this.toastr.success('Student Import Success', 'Success', { closeButton: true });
          }
        },
        error => {
          this.toastr.error(error, 'Error', { closeButton: true });
        }
      );
    }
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
