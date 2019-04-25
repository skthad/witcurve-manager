const colors = ['#17b614', '#c23ecf', '#c96353', '#FFDA83' , '#5FE3A1' , '#FF6565'];
const options = {colors : colors, backgroundColor : '#fafafa', tooltip : {isHtml : true},
  chartArea: {width: '85%', height: '70%', left: 10}};
const width = 1250;
const height = 500;

const pieType = 'PieChart';
const pieWidth = 250;
const pieHeight = 150;
const pieOptions = {colors : colors, backgroundColor : '#fafafa', tooltip : {isHtml : true}};
export const pieCharts = [
  {
    title: 'Jan',
    type: pieType,
    data: [
      [' Present', 70, '<span>70% Present<br><br>Present: 70<br>Absent: 30<br>Late: 10</span>'],
      [' Absent', 20, '<span>30% Absent<br><br>Present: 70<br>Absent: 30<br>Late: 10</span>'],
      [' Late', 10, '<span>10% Late<br><br>Present: 70<br>Absent: 30<br>Late: 10</span>'],
    ],
    columnNames: ['Field', 'Value', {type : 'string', role : 'tooltip', p : {html : true}}],
    options: pieOptions,
    width: pieWidth,
    height: pieHeight
  },
  {
    title: 'Feb',
    type: pieType,
    data: [
      [' Present', 75, '<span>75% Present<br><br>Present: 75<br>Absent: 20<br>Late: 5</span>'],
      [' Absent', 20, '<span>20% Absent<br><br>Present: 75<br>Absent: 20<br>Late: 5</span>'],
      [' Late', 5, '<span>5% Late<br><br>Present: 75<br>Absent: 20<br>Late: 5</span>'],
    ],
    columnNames: ['Field', 'Value', {type : 'string', role : 'tooltip', p : {html : true}}],
    options: pieOptions,
    width: pieWidth,
    height: pieHeight
  },
  {
    title: 'March',
    type: pieType,
    data: [
      [' Present', 65, '<span>65% Present<br><br>Present: 65<br>Absent: 25<br>Late: 10</span>'],
      [' Absent', 25, '<span>25% Absent<br><br>Present: 65<br>Absent: 25<br>Late: 10</span>'],
      [' Late', 10, '<span>10% Late<br><br>Present: 65<br>Absent: 25<br>Late: 10</span>'],
    ],
    columnNames: ['Field', 'Value', {type : 'string', role : 'tooltip', p : {html : true}}],
    options: pieOptions,
    width: pieWidth,
    height: pieHeight
  },
  {
    title: 'April',
    type: pieType,
    data: [
      [' Present', 90, '<span>90% Present<br><br>Present: 90<br>Absent: 5<br>Late: 5</span>'],
      [' Absent', 5, '<span>90% Present<br><br>Present: 90<br>Absent: 5<br>Late: 5</span>'],
      [' Late', 5, '<span>90% Present<br><br>Present: 90<br>Absent: 5<br>Late: 5</span>'],
    ],
    columnNames: ['Field', 'Value', {type : 'string', role : 'tooltip', p : {html : true}}],
    options: pieOptions,
    width: pieWidth,
    height: pieHeight,
    month: 'april'
  }
];

export const lineCharts = [
  // {
  //   title: 'April Attendance Summary',
  //   type: 'LineChart',
  //   data: [],
  //   columnNames: ['Date', 'Absent', {type : 'string', role : 'tooltip', p : {html : true}},
  //     'Late', {type : 'string', role : 'tooltip', p : {html : true}},
  //     'Present', {type : 'string', role : 'tooltip', p : {html : true}}],
  //   options: options,
  //   width: width,
  //   height: height,
  //   elementId: 'april'
  // },
  {
    title: 'April Attendance Summary',
    type: 'SteppedAreaChart',
    data: [],
    columnNames: [
      'Date',
      'Present', {type : 'string', role : 'tooltip', p : {html : true}},
      'Late', {type : 'string', role : 'tooltip', p : {html : true}},
      'Absent', {type : 'string', role : 'tooltip', p : {html : true}}],
    options: { ...options, isStacked: true },
    width: width,
    height: height,
    elementId: 'april'
  }
];


export interface PeriodicElement {
  staff_name: string;
  on_time: string;
  grace: string;
  late: string;
  planned: string;
  unplanned: string;
}

export const ELEMENT_DATA: PeriodicElement[] = [
  {staff_name: 'Vishal Gidwani', on_time: '81%', grace: '4%', late: '3%', planned: '8%', unplanned: '4%'},
  {staff_name: 'Pritam Satsangi', on_time: '78%', grace: '5%', late: '6%', planned: '6%', unplanned: '6%'},
  {staff_name: 'Sai Chand', on_time: '80%', grace: '6%', late: '2%', planned: '5%', unplanned: '7%'},
];

export const displayedColumns: string[] = ['staff_name', 'on_time', 'grace', 'late', 'planned', 'unplanned'];
