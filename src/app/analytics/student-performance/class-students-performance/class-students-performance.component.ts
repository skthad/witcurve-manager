import {AfterViewInit, Component, NgZone, OnDestroy, OnInit} from '@angular/core';
import * as am4core from '@amcharts/amcharts4/core';
import * as am4charts from '@amcharts/amcharts4/charts';
import am4themes_animated from '@amcharts/amcharts4/themes/animated';
import {ActivatedRoute, Router} from '@angular/router';
import {GlobalConstantsService} from '../../../_service/global-constants.service';

am4core.useTheme(am4themes_animated);

@Component({
  selector: 'app-class-students-performance',
  templateUrl: './class-students-performance.component.html',
  styleUrls: ['../student-performance.component.scss']
})
export class ClassStudentsPerformanceComponent implements OnInit, AfterViewInit, OnDestroy {
  private amChart: am4charts.XYChart;
  grade;
  classesNames: any;
  selectedSection;
  selectedSubjects;
  selectedExamOrTest;
  studentExamData = [
    {
      name: 'Rajesh Rathod',
      section: 'A',
      1: 93,
      2: 87,
      3: 94,
      4: 93
    }, {
      name: 'Srujan Thadagoppulaa',
      section: 'A',
      1: 92,
      2: 93,
      3: 87,
      4: 92
    }, {
      name: 'Kurra Chirudeep',
      section: 'B',
      1: 90,
      2: 82,
      3: 87,
      4: 80
    }, {
      name: 'Ragava K',
      section: 'A',
      1: 87,
      2: 80,
      3: 87,
      4: 80
    }, {
      name: 'yashwanth seelam',
      section: 'A',
      1: 85,
      2: 79,
      3: 85,
      4: 78
    }, {
      name: 'shravan bharadwaja',
      section: 'B',
      1: 80,
      2: 78,
      3: 75,
      4: 78
    }, {
      name: 'bharghav reddy',
      section: 'B',
      1: 45,
      2: 46,
      3: 50,
      4: 48
    }, {
      name: 'Harsha kommar',
      section: 'B',
      1: 45,
      2: 43,
      3: 42,
      4: 47
    }, {
      name: 'rama raju',
      section: 'A',
      1: 43,
      2: 42,
      3: 45,
      4: 43
    }, {
      name: 'sathwik sai',
      section: 'B',
      1: 43,
      2: 40,
      3: 42,
      4: 39
    }
  ];

  constructor( private route: ActivatedRoute,
               private globalConstantsService: GlobalConstantsService,
               private zone: NgZone,
               private router: Router) {
    this.route.params.subscribe(params => {
      this.grade = params.class;
    });
  }

  ngOnInit() {
    this.classesNames = this.globalConstantsService.getClassWithNames();
  }

  ngAfterViewInit() {
    this.zone.runOutsideAngular(() => {
      const chart = am4core.create('chartdiv', am4charts.XYChart);

      chart.paddingRight = 20;

      const data = [ {
        'markType': 'Min',
        'A': 25,
        'B': 19,
      }, {
        'markType': 'Avg',
        'A': 58,
        'B': 51,
      }, {
        'markType': 'Max',
        'A': 84,
        'B': 75,
      } ];

      chart.data = data;

      // Create axes
      const categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
      categoryAxis.dataFields.category = 'markType';
      categoryAxis.title.text = `${this.classesNames[this.grade]} Marks`;
      categoryAxis.renderer.grid.template.location = 0;
      categoryAxis.renderer.minGridDistance = 20;
      categoryAxis.renderer.cellStartLocation = 0.1;
      categoryAxis.renderer.cellEndLocation = 0.9;

      const valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
      valueAxis.min = 0;
      valueAxis.title.text = 'Percentage (%)';

      this.createSeries('A', 'A', false, chart);
      this.createSeries('B', 'B', false, chart);

      // Add legend
      chart.legend = new am4charts.Legend();
      chart.legend.position = 'right';

      const title = chart.titles.create();
      title.text = 'Min & Max Chart';
      title.fontSize = 25;
      title.marginBottom = 25;

      this.amChart = chart;
    });
  }

  createSeries(field, name, stacked, chart) {
    const series = chart.series.push(new am4charts.ColumnSeries());
    series.dataFields.valueY = field;
    series.dataFields.categoryX = 'markType';
    series.name = name;
    series.columns.template.tooltipText = '{name}: [bold]{valueY}[/]%';
    series.stacked = stacked;
    series.columns.template.width = am4core.percent(95);
  }

  goToDashboard() {
    this.router.navigate([`/analytics/student_performance`]);
  }

  filterChanged() {
    this.updateChart();
  }

  disposeChart() {
    if (this.amChart) {
      this.amChart.dispose();
    }
  }

  updateChart() {
    this.disposeChart();
    const chart = am4core.create('chartdiv', am4charts.XYChart);
    chart.paddingRight = 20;

    const data = [];
    for (let i = 0; i < 101; i++) {
      const visits = Math.round(Math.random() * 10);
      data.push({ percentage: i, value: visits });
    }
    chart.data = data;

    const categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
    categoryAxis.dataFields.category = 'percentage';
    categoryAxis.title.text = `Percentage (%)`;
    categoryAxis.renderer.grid.template.location = 0;
    categoryAxis.minZoomCount = 3;
    categoryAxis.renderer.minGridDistance = 80;

    const valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
    valueAxis.title.text = 'No. of students';
    valueAxis.tooltip.disabled = true;

    const series = chart.series.push(new am4charts.LineSeries());
    series.dataFields.categoryX = 'percentage';
    series.dataFields.valueY = 'value';
    series.tooltipText = '{valueY}';
    series.tooltip.background.fillOpacity = 0.5;
    series.fillOpacity = 0.2;

    chart.cursor = new am4charts.XYCursor();
    chart.cursor.xAxis = categoryAxis;

    const scrollbarX = new am4core.Scrollbar();
    scrollbarX.marginBottom = 20;
    chart.scrollbarX = scrollbarX;

    this.amChart = chart;
  }

  ngOnDestroy() {
    this.zone.runOutsideAngular(() => {
      this.disposeChart();
    });
  }
}
