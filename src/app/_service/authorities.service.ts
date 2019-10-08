import { Injectable } from '@angular/core';
import { GlobalConstantsService } from './global-constants.service';
import { AuthenticationService } from './auth.service';
import { GlobalService } from './global.service';

@Injectable()
export class AuthoritiesService {
  uc;
  currentUser;
  currentUserPermissions;
  userType;

  constructor(private globalConstantsService: GlobalConstantsService,
    private authenticationService: AuthenticationService,
    private globalService: GlobalService) {
    this.uc = authenticationService.getUserContext();
    if (this.uc) {
      this.setUserProp();
    } else {
      this.checkUserContext();
    }
  }

  setUserProp() {
    this.currentUser = this.uc.currentUser;
    this.currentUserPermissions = this.currentUser.permissions;
    this.userType = this.currentUser.type;
  }

  checkUserContext() {
    const interval = setInterval(() => {
      // logic resulting in exitCondition
      if (this.authenticationService.getUserContext()) {
        this.uc = this.authenticationService.getUserContext();
        this.setUserProp();
        clearInterval(interval);
      }
    }, 200);
  }

  isHrManagementManager() {
    return (
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStaffDirectoryFullAccessRoles()) ||
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStaffDirectoryReadOnlyAccess()) ||
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStaffAttendanceFullAccessRoles()) ||
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStaffAttendanceReadOnlyAccess()) ||
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStaffAllocationRoles()) ||
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStaffPayrollAccessRoles())
    );
  }

  hasPayrollAccess() {
    return (
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStaffPayrollAccessRoles())
    );
  }

  canViewStaffAttendance() {
    return (this.globalService.haveCommonElements(this.currentUserPermissions,
      this.globalConstantsService.getStaffAttendanceFullAccessRoles()) ||
      this.globalService.haveCommonElements(this.currentUserPermissions,
        this.globalConstantsService.getStaffAttendanceReadOnlyAccess()));
  }

  canTakeStaffAttendance() {
    return this.globalService.haveCommonElements(this.currentUserPermissions,
      this.globalConstantsService.getStaffAttendanceFullAccessRoles());
  }

  canAddEditStaff() {
    return (this.globalService.haveCommonElements(this.currentUserPermissions,
      this.globalConstantsService.getStaffDirectoryFullAccessRoles()));
  }

  isConfigManager() {
    return (this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getConfigFullAccess()) ||
    ['SUPER_USER', 'SCHOOL_MANAGER', 'INSTITUTE_MANAGER', 'SCHOOL_BOARD_MANAGER'].indexOf(this.userType) !== -1);
  }

  isStudentManager() {
    return (
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStudentDirectoryReadOnlyAccess()) ||
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStudentDirectoryFullAccess()) ||
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStudentAttendanceFullAccess()) ||
      this.globalService.haveCommonElements(this.currentUserPermissions,
        this.globalConstantsService.getStudentAttendanceReadOnlyAccess()) ||
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStudentAllocationFullAccess())
    );
  }

  canViewAllStudents() {
    return (
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStudentDirectoryFullAccess())
    );
  }

  canViewStudentAttendance() {
    return (this.globalService.haveCommonElements(this.currentUserPermissions,
      this.globalConstantsService.getStudentAttendanceFullAccess()) ||
      this.globalService.haveCommonElements(this.currentUserPermissions,
        this.globalConstantsService.getStudentAttendanceReadOnlyAccess()));
  }

  canTakeStudentAttendance() {
    return this.globalService.haveCommonElements(this.currentUserPermissions,
      this.globalConstantsService.getStudentAttendanceFullAccess());
  }

  canAddEditStudent() {
    return (this.globalService.haveCommonElements(this.currentUserPermissions,
      this.globalConstantsService.getStudentDirectoryFullAccess()));
  }

  isStudentDirectoryFullAccess() {
    const currentUserPermissions = this.currentUserPermissions;
    return (
      this.globalService.haveCommonElements(currentUserPermissions, this.globalConstantsService.getStudentDirectoryFullAccess())
    );
  }
  isAcademicManager() {
    const currentUserPermissions = this.currentUserPermissions;
    return (
      this.globalService.haveCommonElements(currentUserPermissions, this.globalConstantsService.getExamReadOnlyAccess()) ||
      this.globalService.haveCommonElements(currentUserPermissions, this.globalConstantsService.getExamFullAccess())
    );
  }
  isExamFullAccess() {
    const currentUserPermissions = this.currentUserPermissions;
    return (
      this.globalService.haveCommonElements(currentUserPermissions, this.globalConstantsService.getExamFullAccess())
    );
  }

  isCurriculumSetupManager() {
    return (
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getCurriculumSetupFullAccessRoles()) ||
        this.globalService.haveCommonElements(this.currentUserPermissions,
          this.globalConstantsService.getCurriculumSetupReadOnlyAccessRoles())
    );
  }

  isTeachingStaff() {
    if (this.uc && this.uc.currentUser.type === 'TEACHING_STAFF') {
      return true;
    }
    return false;
  }

  isBoardAdmin() {
    if (this.uc.currentUser.type === 'SCHOOL_BOARD_MANAGER') {
      return true;
    }
    return false;
  }

  isSchoolAdmin() {
    if (this.uc.currentUser.type === 'SCHOOL_MANAGER') {
      return true;
    }
    return false;
  }

  isInstiAdmin() {
    if (this.uc.currentUser.type === 'INSTITUTE_MANAGER') {
      return true;
    }
    return false;
  }

  isSuperAdmin() {
    if (this.uc.currentUser.type === 'SUPER_USER') {
      return true;
    }
    return false;
  }

  isClassTeacherForStandard(standardId) {
    let isClassTeacher = false;
    if (this.isTeachingStaff()) {
      for (const staffStandard of this.uc.staffStandards) {
        if (standardId === staffStandard.id && staffStandard.classTeacherId === this.uc.currentUser.staffDTO.id) {
          isClassTeacher = true;
          break;
        }
      }
    }
    return isClassTeacher;
  }

  gradesWhereClassTeacher() {
    const grades = new Set();
    if (this.isTeachingStaff()) {
      for (const staffStandard of this.uc.staffStandards) {
        if (staffStandard.classTeacherId === this.uc.currentUser.staffDTO.id) {
          grades.add(staffStandard.grade);
        }
      }
    }
    return grades;
  }

  standardsWhereClassTeacher() {
    const standards = [];
    if (this.isTeachingStaff()) {
      for (const staffStandard of this.uc.staffStandards) {
        if (staffStandard.classTeacherId === this.uc.currentUser.staffDTO.id) {
          standards.push(staffStandard);
        }
      }
    }
    return standards;
  }

  standardsWhereClassTeacherForGrade(grade) {
    const standards = this.standardsWhereClassTeacher();
    return standards.filter(s => s.grade === grade);
  }

  isClassTeacher() {
    let isClassTeacher = false;
    if (this.isTeachingStaff()) {
      for (const staffStandard of this.uc.staffStandards) {
        if (staffStandard.classTeacherId === this.uc.currentUser.staffDTO.id) {
          isClassTeacher = true;
          break;
        }
      }
    }
    return isClassTeacher;
  }

  getClassTeacherStandard(teacherId) {
    let standard = null;
    if (this.isTeachingStaff()) {
      for (const staffStandard of this.uc.staffStandards) {
        if (staffStandard.classTeacherId === teacherId) {
          standard = staffStandard;
          break;
        }
      }
    }
    return standard;
  }

  hasCurriculumSetupFullAccess() {
    return this.globalService.haveCommonElements(this.currentUserPermissions,
      this.globalConstantsService.getCurriculumSetupFullAccessRoles());
  }

  hasStaffNoticeFullAccess() {
    return (
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStaffNotificationFullAccess())
    );
  }

  hasStudentNoticeFullAccess() {
    return (
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStudentNotificationFullAccess())
    );
  }

  hasAllStudentNoticeFullAccess() {
    return (
      this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStudentNotificationFullAccess()) &&
      this.globalConstantsService.getSchoolBoardManagerRoles().includes(this.userType)
    );
  }

  hasSMSAccess() {
    return (
      !this.globalService.haveCommonElements(this.userType, this.globalConstantsService.getTeacherStaffRoles())
    );
  }

  isInteractionManager() {
    return (
        this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getInteractionReadAccess()) ||
        this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStaffNotificationFullAccess()) ||
        this.globalService.haveCommonElements(this.currentUserPermissions, this.globalConstantsService.getStudentNotificationFullAccess())
    );
  }
}
