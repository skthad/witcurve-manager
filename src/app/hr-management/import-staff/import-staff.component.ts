import {Component, OnInit, Pipe, PipeTransform} from '@angular/core';
import {StaffService} from '../../_service/staff.service';
import {ToastrService} from 'ngx-toastr';

@Component({
  selector: 'app-import-staff',
  templateUrl: './import-staff.component.html',
  styleUrls: ['./import-staff.component.scss']
})
export class ImportStaffComponent implements OnInit {
  showError = false;
  error = '';
  constructor(private staffService: StaffService,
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
      this.staffService.staffBulkImport(formData, schoolInfoId).subscribe(
        data => {
          if (data['failedCount']) {
            const dlnk = document.getElementById('dwnldLnk');
            dlnk['href'] = 'data:application/octet-stream;base64,' + data['errorFileStream'];
            dlnk.click();
            this.error = data['rowErrorMessages'];
            console.log(this.error);
            this.showError = true;
          } else {
            this.toastr.success('Staff Import Success', 'Success', { closeButton: true });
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
