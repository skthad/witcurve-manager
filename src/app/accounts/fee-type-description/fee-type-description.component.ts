import {Component, Input, OnChanges, OnDestroy, OnInit, SimpleChanges, ViewChild} from '@angular/core';
import {Router} from '@angular/router';
import {AccountsService} from '../../_service/accounts.service';
import {ToastrService} from 'ngx-toastr';
import {Subscription} from 'rxjs';
import {ConfirmPopupService} from '../../shared/confirm-popup/confirm-popup.service';
import {AuthenticationService} from '../../_service/auth.service';

@Component({
  selector: 'app-type-description-fee-structure',
  templateUrl: './fee-type-description.component.html',
  styleUrls: ['./fee-type-description.component.scss'],
})
export class FeeTypeDescriptionComponent implements OnInit, OnChanges, OnDestroy {
  @Input() userContext;
  @Input() schoolInfoId;
  feeType;
  feeDesc;
  disableFeeType = true;
  disableFeeDesc = true;
  feeTypesArray = [];
  feeDescArray = [];
  subscriptionList: Subscription[] = [];

  constructor(private router: Router,
              private accountsService: AccountsService,
              private toastr: ToastrService,
              private confirmPopupService: ConfirmPopupService,
              private authenticationService: AuthenticationService
  ) {
  }

  ngOnInit() {
    this.userContext = this.authenticationService.getUserContext();
    if (!this.userContext) {
      this.router.navigate(['/']);
    } else {
      this.schoolInfoId = localStorage.getItem('schoolInfoId');
    }
    this.subscriptionList.push(this.confirmPopupService.confirmDelete.subscribe((feeDetail) => {
      this.confirmRemoveFeeDetail(feeDetail);
    }));
    this.getFeeDetails();
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.getFeeDetails();
  }

  buttonChangesFT (ev) {
    if (ev.length > 0) {
      this.disableFeeType = false;
    } else {
      this.disableFeeType = true;
    }
  }
  buttonChangesFD (ev) {
    if (ev.length > 0) {
      this.disableFeeDesc = false;
    } else {
      this.disableFeeDesc = true;
    }
  }

  getFeeDetails() {
    this.feeType = null;
    this.feeDesc = null;
    this.accountsService.getFeeDetailsBySchoolInfo(this.schoolInfoId).subscribe((data) => {
      this.updateFeeDetailsByType(data);
    });
  }

  updateFeeDetailsByType(data) {
    this.feeTypesArray = [];
    this.feeDescArray = [];
    for (const feeDetail of data) {
      const {type} = feeDetail;
      if (type === 'FEE_TYPE') {
        this.feeTypesArray.push(feeDetail);
      } else if (type === 'FEE_DESCRIPTION') {
        this.feeDescArray.push(feeDetail);
      }
    }
    this.feeTypesArray.reverse();
    this.feeDescArray.reverse();
  }

  addTypeOrDescription(feeType: string, value) {
    if (value) {
      const feeDetail = {
        'schoolInfoId': +this.schoolInfoId,
        'name': value,
        'type': feeType
      };
      this.accountsService.saveFeeDetailsBySchoolInfo(this.schoolInfoId, [feeDetail]).subscribe(() => {
        this.toastr.success(`Added fee ${feeType === 'FEE_TYPE' ? ' type' : ' description'}`, 'Success', { closeButton: true });
        this.disableFeeType = true;
        this.disableFeeDesc = true;
        this.getFeeDetails();
      }, (err) => {
        this.toastr.error(err, 'Error', { closeButton: true });
        this.disableFeeType = false;
        this.disableFeeDesc = false;
      });
    }
  }

  deleteFeeDetail(feeDetail) {
    /*** send the object that you want to get in return after confirming delete in confirmPopupService here as data***/
    this.confirmPopupService.showPopup.emit({data: feeDetail,
      popUpHeader: 'Delete',
      completeMessage: `Are you Sure? Do you want to delete fee
      ${feeDetail.type === 'FEE_TYPE' ? ' type' : ' description'} ${feeDetail.name}`});
  }

  confirmRemoveFeeDetail(feeDetail) {
    this.accountsService.deleteFeeDetail(feeDetail.id).subscribe(() => {
      this.toastr.success(`Deleted fee ${feeDetail.type === 'FEE_TYPE' ? ' type' : ' description'} ${feeDetail.name}`,
        'Success', { closeButton: true });
      this.getFeeDetails();
    }, (err) => {
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  editFeeDetail(feeDetail) {
    feeDetail.edit = true;
    feeDetail.copyName = feeDetail.name;
  }

  saveEditFeeDetail(feeDetail) {
    this.accountsService.saveFeeDetailsBySchoolInfo(this.schoolInfoId, [feeDetail]).subscribe(() => {
      this.toastr.success(`Updated fee ${feeDetail.type === 'FEE_TYPE' ? ' type' : ' description'}`, 'Success', { closeButton: true });
      this.getFeeDetails();
    }, (err) => {
      this.toastr.error(err, 'Error', { closeButton: true });
    });
  }

  cancelEditFeeDetail(feeDetail) {
    feeDetail.edit = false;
    feeDetail.name = feeDetail.copyName;
  }

  ngOnDestroy() {
    this.subscriptionList.forEach((s) => s.unsubscribe());
    this.subscriptionList = [];
  }
}
