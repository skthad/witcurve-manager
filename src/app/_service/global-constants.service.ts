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
      'SuperAccess',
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
      'SuperAccess',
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
      'SuperAccess',
    ];
  }

  getStaffPayrollAccessRoles() {
    return [
      'StaffPayrollFullAccess',
      'SuperAccess',
    ];
  }

  /***Curriculum setup roles***/
  getCurriculumSetupFullAccessRoles() {
    return [
      'CurriculumFullAccess',
      'SuperAccess',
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
