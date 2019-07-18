import { Injectable } from '@angular/core';

@Injectable()
export class GlobalConstantsService {
  getStudentInfoAdminRoles() {
    return ['STUDENT_MANAGER'];
  }

  getAcademicsAdminRoles() {
    return ['ACADEMICS_MANAGER'];
  }

  getHRManagementAdminRoles() {
    return ['HR_MANAGER'];
  }

  getTeacherStaffRoles() {
    return ['TEACHING_STAFF'];
  }

  getSchoolBoardManagerRoles() {
    return ['SCHOOL_BOARD_MANAGER', 'SCHOOL_MANAGER', 'SUPER_USER'];
  }

  /***HR Management roles***/
  getStaffDirectoryFullAccessRoles() {
    return ['StaffDirectoryFullAccess', 'SuperAccess'];
  }

  getStaffDirectoryReadOnlyAccess() {
    return ['StaffDirectoryReadOnlyAccess', 'InstituteFullAccess'];
  }

  getStaffAttendanceFullAccessRoles() {
    return ['StaffAttendanceFullAccess', 'SuperAccess'];
  }

  getStaffAttendanceReadOnlyAccess() {
    return ['StaffAttendanceReadOnlyAccess', 'InstituteFullAccess'];
  }

  getStaffAllocationRoles() {
    return ['StaffAllocationFullAccess', 'SuperAccess'];
  }

  getStaffPayrollAccessRoles() {
    return ['StaffPayrollFullAccess', 'SuperAccess'];
  }

  /***Curriculum setup roles***/
  getCurriculumSetupFullAccessRoles() {
    return ['CurriculumFullAccess', 'SuperAccess'];
  }

  getCurriculumSetupReadOnlyAccessRoles() {
    return ['CurriculumReadOnlyAccess', 'InstituteFullAccess'];
  }

  /***Interaction Module***/
  getStaffNotificationFullAccess() {
    return ['StaffNotificationFullAccess'];
  }

  getStudentNotificationFullAccess() {
    return ['StudentNotificationFullAccess'];
  }

  getInteractionReadAccess() {
    return ['InstituteFullAccess'];
  }

  /***Student Module***/
  getStudentDirectoryFullAccess() {
    return ['StudentDirectoryFullAccess', 'SuperAccess'];
  }

  getStudentDirectoryReadOnlyAccess() {
    return ['StudentDirectoryReadOnlyAccess', 'InstituteFullAccess'];
  }

  getStudentAttendanceFullAccess() {
    return ['StudentAttendanceFullAccess', 'SuperAccess'];
  }

  getStudentAttendanceReadOnlyAccess() {
    return ['StudentAttendanceReadOnlyAccess', 'InstituteFullAccess'];
  }

  getStudentAllocationFullAccess() {
    return ['StudentAllocationFullAccess', 'SuperAccess'];
  }

  getExamReadOnlyAccess() {
    return [
      'CourseReadOnlyAccess',
      'CurriculumReadOnlyAccess',
      'ResultEntryAccess',
      'InstituteFullAccess'
    ];
  }

  getExamFullAccess() {
    return ['CurriculumFullAccess', 'CourseFullAccess', 'ResultEntryAccess', 'SuperAccess'];
  }

  getConfigFullAccess() {
    return ['ConfigFullAccess'];
  }

  getAllClassesWithIds() {
    return [{
      label: 'NURSERY',
      id: 'NURSERY',
    }, {
      label: 'LKG',
      id: 'LKG',
    }, {
      label: 'UKG',
      id: 'UKG',
    }, {
      label: '1st Class',
      id: 'I',
    }, {
      label: '2nd Class',
      id: 'II',
    }, {
      label: '3rd Class',
      id: 'III',
    }, {
      label: '4th Class',
      id: 'IV',
    }, {
      label: '5th Class',
      id: 'V',
    }, {
      label: '6th Class',
      id: 'VI',
    }, {
      label: '7th Class',
      id: 'VII',
    }, {
      label: '8th Class',
      id: 'VIII',
    }, {
      label: '9th Class',
      id: 'IX',
    }, {
      label: '10th Class',
      id: 'X',
    }, {
      label: '11th Class',
      id: 'XI',
    }, {
      label: '12th Class',
      id: 'XII',
    }];
  }

  getBasicClassList() {
    return ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'LKG', 'UKG', 'NURSERY'];
  }

  getClassWithNames() {
    return {
      NURSERY: 'NURSERY',
      LKG: 'LKG',
      UKG: 'UKG',
      I: '1st Class',
      II: '2nd Class',
      III: '3rd Class',
      IV: '4th Class',
      V: '5th Class',
      VI: '6th Class',
      VII: '7th Class',
      VIII: '8th Class',
      IX: '9th Class',
      X: '10th Class',
      XI: '11th Class',
      XII: '12th Class',
    };
  }

  getBloodGroupWithNames() {
    return {
      A_POSITIVE: 'A+',
      A_NEGATIVE: 'A-',
      B_POSITIVE: 'B+',
      B_NEGATIVE: 'B-',
      AB_POSITIVE: 'AB+',
      AB_NEGATIVE: 'AB-',
      O_POSITIVE: 'O+',
      O_NEGATIVE: 'O-'
    };
  }
}
