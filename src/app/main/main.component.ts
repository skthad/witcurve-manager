import {Component, NgZone, OnInit} from '@angular/core';
import {Router} from '@angular/router';

@Component({
    selector: 'app-main',
    templateUrl: './main.component.html',
    styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
    // Sidenav responsive
    width;
    height;
    mode = 'side';
    open = 'true';
    title = 'Witcurve: Admin App';
    isLoggedIn = true;

    constructor(public ngZone: NgZone,
                public route: Router, ) {
        this.changeMode();
        window.onresize = (e) => {
            ngZone.run(() => {
                this.changeMode();
            });
        };
    }

    ngOnInit() {

    }

    changeMode() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        if (this.width <= 800) {
            this.mode = 'over';
            this.open = 'false';
        }
        if (this.width > 800) {
            this.mode = 'side';
            this.open = 'true';
        }
    }

}

export class NavLinks {
  public static NAVIGATION_DATA = [
    {
      name: 'Home',
      icon: 'fa-home',
      children: null,
      link: '/'
    },
    {
      name: 'Academics',
      icon: ''
    }
  ];
}
