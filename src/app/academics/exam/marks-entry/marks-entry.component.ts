
import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ExamService } from 'src/app/_service/exam.service';

@Component({
  selector: 'app-marks-entry',
  templateUrl: './marks-entry.component.html',
  styleUrls: ['./marks-entry.component.scss']
})
export class MarksEntryComponent implements OnInit {
  examCourseData: any[] = [];
  constructor(private route: ActivatedRoute,
    private router: Router,
    private examService: ExamService) { }

  ngOnInit() {
    const examId = this.route.snapshot.queryParamMap.get('examId');
    const grade = this.route.snapshot.queryParamMap.get('grade');
    this.examService.getExamCourseDetailsByGradeAndExamId(grade, examId).subscribe(res => {
      console.log(res);
      this.examCourseData = res;
    });
  }

}
