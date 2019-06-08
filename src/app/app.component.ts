import {Component, OnInit} from '@angular/core';
import {HTTPStatus} from './_interceptors/loader.interceptor';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit{
  title = 'witcurve-manager';
  display = 'none';

  HTTPActivity: boolean;
  constructor(private httpStatus: HTTPStatus) {
    this.httpStatus.getHttpStatus().subscribe((status: boolean) => {
      setTimeout(() => {
        this.HTTPActivity = status;
        this.display = this.HTTPActivity ? 'flex' : 'none';
      });
    });
  }

  ngOnInit() {
  }
}
