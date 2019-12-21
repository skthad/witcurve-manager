import {AfterViewInit, Component, NgZone, OnDestroy, OnInit} from '@angular/core';
import * as am4core from '@amcharts/amcharts4/core';
import * as am4charts from '@amcharts/amcharts4/charts';
import am4themes_animated from '@amcharts/amcharts4/themes/animated';
import {ActivatedRoute} from '@angular/router';

am4core.useTheme(am4themes_animated);

@Component({
  selector: 'app-class-students-performance',
  templateUrl: './class-students-performance.component.html',
  styleUrls: ['../student-performance.component.scss']
})
export class ClassStudentsPerformanceComponent implements AfterViewInit, OnDestroy {
  private amChart: am4charts.XYChart;
  grade;

  constructor( private route: ActivatedRoute,
               private zone: NgZone) {
    this.route.params.subscribe(params => {
      this.grade = params.class;
    });
  }

  ngAfterViewInit() {
    this.zone.runOutsideAngular(() => {
      const chart = am4core.create('chartdiv', am4charts.XYChart);

      chart.paddingRight = 20;

      const data = [ {
        'year': '2003',
        'europe': 2.5,
        'namerica': 2.5,
        'asia': 2.1,
        'lamerica': 1.2,
        'meast': 0.2,
        'africa': 0.1
      }, {
        'year': '2004',
        'europe': 2.6,
        'namerica': 2.7,
        'asia': 2.2,
        'lamerica': 1.3,
        'meast': 0.3,
        'africa': 0.1
      }, {
        'year': '2005',
        'europe': 2.8,
        'namerica': 2.9,
        'asia': 2.4,
        'lamerica': 1.4,
        'meast': 0.3,
        'africa': 0.1
      } ];

      chart.data = data;

      // Create axes
      const categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
      categoryAxis.dataFields.category = 'year';
      categoryAxis.title.text = 'Local country offices';
      categoryAxis.renderer.grid.template.location = 0;
      categoryAxis.renderer.minGridDistance = 20;
      categoryAxis.renderer.cellStartLocation = 0.1;
      categoryAxis.renderer.cellEndLocation = 0.9;

      const  valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
      valueAxis.min = 0;
      valueAxis.title.text = 'Expenditure (M)';

      this.createSeries('europe', 'Europe', false, chart);
      this.createSeries('namerica', 'North America', true, chart);
      this.createSeries('asia', 'Asia', false, chart);
      this.createSeries('lamerica', 'Latin America', true, chart);
      this.createSeries('meast', 'Middle East', true, chart);
      this.createSeries('africa', 'Africa', true, chart);

      // Add legend
      chart.legend = new am4charts.Legend();

      this.amChart = chart;
    });
  }

  createSeries(field, name, stacked, chart) {
    const series = chart.series.push(new am4charts.ColumnSeries());
    series.dataFields.valueY = field;
    series.dataFields.categoryX = 'year';
    series.name = name;
    series.columns.template.tooltipText = '{name}: [bold]{valueY}[/]';
    series.stacked = stacked;
    series.columns.template.width = am4core.percent(95);
  }

  ngOnDestroy() {
    this.zone.runOutsideAngular(() => {
      if (this.amChart) {
        this.amChart.dispose();
      }
    });
  }
}
