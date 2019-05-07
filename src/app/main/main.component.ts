import {Component, NgZone, OnInit} from '@angular/core';
import {NavigationEnd, Router} from '@angular/router';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {AuthenticationService} from '../_service/auth.service';
import { first } from 'rxjs/operators';
import {ToastrService} from 'ngx-toastr';
import { AuthoritiesService } from '../_service/authorities.service';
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
    context = '';
    loginForm: FormGroup;
    requestPasswordForm: FormGroup;
    resetPasswordForm: FormGroup;
    loading = false;
    submitted = false;
    schoolList;
    canViewDD = false;
    schoolInfoId;
    requestPasswordSubmitted = false;
    resetPasswordSubmitted = false;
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
      this.globalService.getStandardListForSchoolInfo(true);
      this.setUpSchoolDD();
    } else {
      const interval = setInterval(() => {
        // logic resulting in exitCondition
        if (this.authenticationService.getUserContext()) {
          this.uc = this.authenticationService.getUserContext();
          this.schoolInfoId = localStorage.getItem('schoolInfoId');
          if (this.schoolInfoId) {
            this.globalService.getStandardListForSchoolInfo(true);
          }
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
      this.checkUC();
    } else {
      this.isLoggedIn = false;
      this.checkUC();
    }
  }

  changeSchoolInfo(ev) {
      localStorage.setItem('schoolInfoId', this.schoolInfoId);
      this.globalService.getStandardListForSchoolInfo(true);
      this.router.navigate(['/']);
  }

  ngOnInit() {
    this.checkLogin();
    this.loginForm = this.formBuilder.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
    this.requestPasswordForm = this.formBuilder.group({
      username: ['', Validators.required],
    });
    this.resetPasswordForm = this.formBuilder.group({
      password: ['', Validators.required],
      confirmPassword: ['', Validators.required],
    });

    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        const routeUrl = event['url'];
        const contextIndex = routeUrl.indexOf('context=');
        if (contextIndex !== -1) {
          this.context = routeUrl.substr(contextIndex + 8);
        } else {
          this.context = '';
        }
      }
    });
  }

  get f() { return this.loginForm.controls; }

  get requestPasswordF() {
      return this.requestPasswordForm.controls;
  }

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
            this.globalService.getStandardListForSchoolInfo(true);
            this.authenticationService.isLoading = false;
            this.uc = user;
            // this.router.navigate(['/home']);
          });
        },
        error => {
          this.toastr.error(`Login Failed ${error}`, 'Error', { closeButton: true });
          this.loading = false;
          this.authenticationService.isLoading = false;
        });
  }

  onRequestPasswordSubmit() {
    this.requestPasswordSubmitted = true;

    // stop here if form is invalid
    if (this.requestPasswordForm.invalid) {
      return;
    }

    this.navigateToResetPasswordSent();
  }

  onResetPasswordSubmit() {
    this.resetPasswordSubmitted = true;

    // stop here if form is invalid
    if (this.resetPasswordForm.invalid) {
      return;
    }

    // this.navigateToResetPasswordSent();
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


  navigateToLogin() {
    this.router.navigate(['/']);
  }

  navigateToResetPassword() {
      this.router.navigate(['/'], {queryParams : {context : 'request-password'}});
  }

  navigateToResetPasswordSent() {
    this.router.navigate(['/'], {queryParams : {context : 'request-password-sent'}});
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
