import {Component, NgZone, OnInit} from '@angular/core';
import {ActivatedRoute, NavigationEnd, Router} from '@angular/router';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {AuthenticationService} from '../_service/auth.service';
import { first } from 'rxjs/operators';
import {ToastrService} from 'ngx-toastr';
import { AuthoritiesService } from '../_service/authorities.service';
import {extractStyleParams} from '@angular/animations/browser/src/util';
import {GlobalService} from '../_service/global.service';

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
    isLoggedIn = false;
    isForgotPassword = false;
    isPasswordSent = false;
    loginForm: FormGroup;
    resetPasswordForm: FormGroup;
    loading = false;
    submitted = false;
    schoolList;
    canViewDD = false;
    schoolInfoId;
    uc;

    constructor(public ngZone: NgZone,
                private formBuilder: FormBuilder,
                private router: Router,
                private toastr: ToastrService,
                private authenticationService: AuthenticationService,
                private authoritiesService: AuthoritiesService,
                private globalService: GlobalService) {
        this.changeMode();
        window.onresize = (e) => {
            ngZone.run(() => {
                this.changeMode();
            });
        };
        this.checkUC();
  }

  checkUC() {
    const uc = this.authenticationService.getUserContext();
    if (uc) {
      this.uc = uc;
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
      this.setUpSchoolDD();
    } else {
      const interval = setInterval(() => {
        // logic resulting in exitCondition
        if (this.authenticationService.getUserContext()) {
          this.uc = this.authenticationService.getUserContext();
          this.schoolInfoId = localStorage.getItem('schoolInfoId');
          this.setUpSchoolDD();
          clearInterval(interval);
        }
      }, 200);
    }
  }

  setUpSchoolDD() {
      const instiMap = this.uc.instituteMap;
      const schoolList = [];
      for (const i in instiMap) {
        for (const j in instiMap[i].schoolMap) {
          for (const schInfo of instiMap[i].schoolMap[j].schoolInfos) {
            schoolList.push({
              branchName: instiMap[i].schoolMap[j].name,
              schoolInfoid: schInfo.id,
              board: schInfo.board,
              medium: schInfo.medium
            });
          }
        }
      }

      this.schoolList = schoolList;
      const bool = this.globalService.haveCommonElements(this.uc.currentUser.authorities,
        ['INSTITUTE_ADMIN', 'INSTITUTE_MANAGER', 'SCHOOL_MANAGER']);
      if (bool && this.schoolList.length > 1) {
        this.canViewDD = true;
      }
  }

    checkLogin() {
      const jwtToken = localStorage.getItem('token_jwt');
      if (jwtToken) {
        this.isLoggedIn = true;
      } else {
        this.isLoggedIn = false;
        this.checkUC();
      }
    }

  changeSchoolInfo(ev) {
      console.log(this.schoolInfoId);
      localStorage.setItem('schoolInfoId', this.schoolInfoId);
      this.router.navigate(['/']);
  }

    ngOnInit() {
      this.checkLogin();
      this.loginForm = this.formBuilder.group({
        username: ['', Validators.required],
        password: ['', Validators.required]
      });
      this.resetPasswordForm = this.formBuilder.group({
        username: ['', Validators.required],
      });

      this.router.events.subscribe(event => {
        if (event instanceof NavigationEnd) {
          const routeUrl = event['url'];
          if (routeUrl) {
            if (routeUrl.indexOf('reset-password-sent') > -1) {
              this.isPasswordSent = true;
              this.isForgotPassword = true;
            } else if (routeUrl.indexOf('reset-password') > -1) {
              this.isPasswordSent = false;
              this.isForgotPassword = true;
            } else {
              this.isForgotPassword = false;
              this.isPasswordSent = false;
            }
          }
        }
      });
    }

  get f() { return this.loginForm.controls; }

  get resetPasswordF() {
      return this.resetPasswordForm.controls;
  }

  onSubmit() {
    this.submitted = true;

    // stop here if form is invalid
    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    this.authenticationService.isLoading = true;
    this.authenticationService.login(this.f.username.value, this.f.password.value)
      .pipe(first())
      .subscribe(
        data => {
          this.isLoggedIn = true;
          this.loading = false;
          this.authenticationService.setUserContext().subscribe(user => {
            localStorage.setItem('schoolInfoId', user.currentAcademicSession.schoolInfo.id);
            localStorage.setItem('user_context', JSON.stringify(user));
            this.authenticationService.isLoading = false;
            this.uc = user;
            console.log(this.uc);
          });
        },
        error => {
          this.toastr.error(`Login Failed ${error}`, 'Error', { closeButton: true });
          this.loading = false;
          this.authenticationService.isLoading = false;
        });
  }

  onResetPasswordSubmit() {
    // stop here if form is invalid
    if (this.resetPasswordForm.invalid) {
      return;
    }

    this.navigateResetPasswordSent();
  }

  logout() {
      this.authenticationService.logout();
      this.checkLogin();
      this.authoritiesService.checkUserContext();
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

  navigateResetPassword() {
      this.router.navigate(['/'], {queryParams : {context : 'reset-password'}});
      // this.isForgotPassword = !this.isForgotPassword;
  }

  navigateResetPasswordSent() {
    this.router.navigate(['/'], {queryParams : {context : 'reset-password-sent'}});
    // this.isPasswordSent = !this.isPasswordSent;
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
