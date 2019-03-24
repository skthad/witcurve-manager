import { Injectable } from '@angular/core';

@Injectable()
export class GlobalConstantsService {
  getStudentInfoAdminRoles() {
    return [
      'STUDENT_MANAGER',
    ];
  }

  getAcademicsAdminRoles() {
    return [
      'ACADEMICS_MANAGER',
    ];
  }

  getHRManagementAdminRoles() {
    return [
      'HR_MANAGER',
    ];
  }

  /***HR Management roles***/
  getStaffDirectoryFullAccessRoles() {
    return [
      'StaffDirectoryFullAccess',
    ];
  }

  getStaffDirectoryReadOnlyAccess() {
    return [
      'StaffDirectoryReadOnlyAccess',
      'InstituteFullAccess',
    ];
  }

  getStaffAttendanceFullAccessRoles() {
    return [
      'StaffAttendanceFullAccess',
    ];
  }

  getStaffAttendanceReadOnlyAccess() {
    return [
      'StaffAttendanceReadOnlyAccess',
      'InstituteFullAccess',
    ];
  }

  getStaffAllocationRoles() {
    return [
      'StaffAllocationFullAccess',
    ];
  }

  getStaffPayrollAccessRoles() {
    return [
      'StaffPayrollFullAccess',
    ];
  }

  /***Curriculum setup roles***/
  getCurriculumSetupFullAccessRoles() {
    return [
      'CurriculumFullAccess',
    ];
  }

  getCurriculumSetupReadOnlyAccessRoles() {
    return [
      'CurriculumReadOnlyAccess',
      'InstituteFullAccess',
    ];
  }

  getInteractionAdminRoles() {
    return [
      'STUDENT_MANAGER',
      'HR_MANAGER',
    ];
  }
}
