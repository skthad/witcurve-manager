import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { AuthenticationService } from './auth.service';

@Injectable()
export class ExamService {
    constructor(private http: HttpClient, private authService: AuthenticationService) { }

    getExamsBySchoolInfoAndGrade(examData: any) {
        return this.http.get<any>(`${environment.apiUrl}/api/exams/school-info/${examData.schoolInfo}/grades/${examData.grade}?startDate=${examData.startDate}&endDate=${examData.endDate}`);
    }

    getExamCourseDetailsByGradeAndExamId(grade, examId) {
        return this.http.get<any>(`${environment.apiUrl}/api/exam-course-details/grades/${grade}/exams/${examId}`);
    }
}
