import {Component, NgZone, OnInit} from '@angular/core';
import {NavigationEnd, NavigationStart, Router} from '@angular/router';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {AuthenticationService} from '../_service/auth.service';
import {first} from 'rxjs/operators';
import {ToastrService} from 'ngx-toastr';
import {AuthoritiesService} from '../_service/authorities.service';
import {GlobalService} from '../_service/global.service';
import {environment} from '../../environments/environment';
import {HTTPStatus} from '../_interceptors/loader.interceptor';
import {Title} from '@angular/platform-browser';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {
  // Sidenav responsive
  width;
  currentURL = window.location.href;
  attache = '';
  schoolName = '';
  urlInstiMap = environment.urlInstiMap;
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
  schoolInfoId;
  requestPasswordSubmitted = false;
  resetPasswordSubmitted = false;
  passwordResetToken;
  passwordResetEmail;
  institutes;
  selectedInstitute;
  selectedBranch;
  selectedSchool;
  keys = Object.keys;
  subscription;
  uc;

  constructor(public ngZone: NgZone,
              private formBuilder: FormBuilder,
              private router: Router,
              private toastr: ToastrService,
              public authenticationService: AuthenticationService,
              public authoritiesService: AuthoritiesService,
              private globalService: GlobalService,
              private titleService: Title) {
    window['foundError'] = false;
    for (const insti of this.urlInstiMap) {
      if (this.currentURL.includes(insti['url'])) {
        this.attache = insti['id'] + '-';
        this.schoolName = insti['schoolName'];
        this.titleService.setTitle(insti['title'] ? insti['title'] : 'Admin App');

        const link = document.createElement('link');
        link.type = 'image/x-icon';
        link.rel = 'shortcut icon';
        link.href = `assets/images/favicon/${insti['id']}-favicon.ico`;
        document.getElementsByTagName('head')[0].appendChild(link);
        break;
      }
    }
    this.changeMode();
    window.onresize = (e) => {
      ngZone.run(() => {
        this.changeMode();
      });
    };
    this.checkUC();
    this.subscription = router.events.subscribe((event) => {
      window['foundError'] = false;
      if (event instanceof NavigationStart) {
        const browserRefresh = !router.navigated;
        if (browserRefresh && this.isLoggedIn) {
          this.authenticationService.setUserContext().subscribe(user => {
            localStorage.setItem('user_context', JSON.stringify(user));
          });
        }
      }
    });
  }

  get f() {
    return this.loginForm.controls;
  }

  get requestPasswordF() {
    return this.requestPasswordForm.controls;
  }

  get resetPasswordF() {
    return this.resetPasswordForm.controls;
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

  selectInstitute(ev) {
    this.selectedSchool = null;
    this.selectedBranch = null;
  }

  selectBranch(ev) {
    this.selectedSchool = null;
  }

  selectSchool(ev) {
    this.schoolInfoId = ev.id;
    localStorage.setItem('schoolInfoId', ev.id);
    this.globalService.getStandardListForSchoolInfo(true);
    setTimeout(() => {
      this.router.navigate(['/']);
    }, 100);
  }

  setUpSchoolDD() {
    this.institutes = this.uc.instituteMap;
    const instiMap = this.institutes;
    if (this.schoolInfoId) {
      // tslint:disable-next-line:forin
      for (const i in instiMap) {
        // tslint:disable-next-line:forin
        for (const j in instiMap[i].schoolMap) {
          for (const schInfo of instiMap[i].schoolMap[j].schoolInfos) {
            // tslint:disable-next-line:triple-equals
            if (schInfo.id == this.schoolInfoId) {
              this.selectedInstitute = instiMap[i];
              this.selectedBranch = instiMap[i].schoolMap[j];
              this.selectedSchool = schInfo;
            }
          }
        }
      }
    }
  }

  canViewDD() {
    let bool = false;
    if (this.uc) {
      bool = ['INSTITUTE_ADMIN', 'INSTITUTE_MANAGER', 'SCHOOL_MANAGER'].includes(this.uc.currentUser.type);
    }

    return bool;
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

  ngOnInit() {
    this.checkLogin();
    this.loginForm = this.formBuilder.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
      rememberMe: [false]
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
          if (this.context.indexOf('reset-password') > -1) {
            this.context = this.context.substring(0, this.context.indexOf('&'));
            this.passwordResetToken = routeUrl.substring(routeUrl.indexOf('token=') + 6);
          }
        } else {
          this.context = '';
        }
      }
    });
  }

  onSubmit() {
    this.submitted = true;

    // stop here if form is invalid
    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    this.authenticationService.isLoading = true;
    this.authenticationService.login((this.attache + this.f.username.value), this.f.password.value, this.f.rememberMe.value)
      .pipe(first())
      .subscribe(
        data => {
          this.isLoggedIn = true;
          this.loading = false;
          this.authenticationService.setUserContext().subscribe(user => {
            localStorage.setItem('schoolInfoId', user.currentAcademicSession.schoolInfo.id);
            localStorage.setItem('user_context', JSON.stringify(user));
            this.checkLogin();
            this.globalService.getStandardListForSchoolInfo(true);
            this.authenticationService.isLoading = false;
          });
        },
        error => {
          this.toastr.error(`Login Failed`, 'Error', {closeButton: true});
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

    this.authenticationService.requestPasswordMail(this.attache + this.requestPasswordForm.value.username).subscribe(
      (data) => {
        this.passwordResetEmail = data.email;
        this.navigateToResetPasswordSent();
      }, (error) => {
        this.toastr.error(error, 'Error', {closeButton: true});
      }
    );

  }

  onResetPasswordSubmit() {
    this.resetPasswordSubmitted = true;

    // stop here if form is invalid
    if (this.resetPasswordForm.invalid
      || (this.resetPasswordForm.value.password !== this.resetPasswordForm.value.confirmPassword)) {
      return;
    }

    this.authenticationService.resetPassword(this.passwordResetToken, this.resetPasswordForm.value.password).subscribe(
      (data) => {
        this.toastr.success(`Password updated`, 'Success', {closeButton: true});
        this.navigateToLogin();
      }, (error) => {
        this.toastr.error(error, 'Error', {closeButton: true});
      }
    );

  }

  foundError() {
    if (window['foundError']) {
      return true;
    }
    return false;
  }

  logout() {
    this.authenticationService.logout();
    this.checkLogin();
    this.authoritiesService.checkUserContext();
  }

  goToAccount() {
    this.router.navigate(['/settings/account']);
  }

  changeMode() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    if (this.width <= 1100) {
      this.mode = 'over';
      this.open = 'false';
    }
    if (this.width > 1100) {
      this.mode = 'side';
      this.open = 'true';
    }
  }


  navigateToLogin() {
    this.router.navigate(['/']);
  }

  navigateToResetPassword() {
    this.router.navigate(['/'], {queryParams: {context: 'request-password'}});
  }

  navigateToResetPasswordSent() {
    this.router.navigate(['/'], {queryParams: {context: 'request-password-sent'}});
  }

  showAttendance() {
    if (this.uc) {
      if (this.uc.currentUser.type === 'TEACHING_STAFF') {
        if (this.authoritiesService.isClassTeacher()) {
          return this.authoritiesService.canTakeStudentAttendance();
        } else {
          return false;
        }
      }
      return this.authoritiesService.canTakeStudentAttendance();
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
