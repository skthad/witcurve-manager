const colors = ['#A3A1FB', '#56D9FE', '#FF8373', '#FFDA83' , '#5FE3A1' , '#FF6565'];
const title = '';
const type = 'ColumnChart';
const options = {colors : colors, backgroundColor : '#fafafa'};
const width = 1000;
const height = 500;

const pieType = 'PieChart';
const pieWidth = 500;
const pieHeight = 300;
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

const lineType = 'LineChart';
export const lineCharts = [
  {
    title: 'April Attendance Summary',
    type: lineType,
    data: [
      ['1/4/19', 7, 4, 3],
      ['', 11, 1, 2],
      ['', 10, 2, 2],
      ['', 9, 2, 3],
      ['', 7, 1, 6],
      ['', 12, 1, 1],
      ['', 11, 1, 2],
      ['', 10, 2, 2],
      ['', 9, 2, 3],
      ['', 7, 1, 6],
      ['', 12, 1, 1],
      ['', 11, 1, 2],
      ['', 10, 2, 2],
      ['', 9, 2, 3],
      ['', 7, 1, 6],
      ['', 12, 1, 1],
      ['30/4/19', 8, 2, 4],
    ],
    columnNames: ['Date', 'Present', 'Absent', 'Late'],
    options: options,
    width: width,
    height: height,
    elementId: 'april'
  },
  {
    title: 'April Attendance Summary',
    type: 'SteppedAreaChart',
    data: [
      ['1/4/19', 7, 4, 3],
      ['', 11, 1, 2],
      ['', 10, 2, 2],
      ['', 9, 2, 3],
      ['', 7, 1, 6],
      ['', 12, 1, 1],
      ['', 11, 1, 2],
      ['', 10, 2, 2],
      ['', 9, 2, 3],
      ['', 7, 1, 6],
      ['', 12, 1, 1],
      ['', 11, 1, 2],
      ['', 10, 2, 2],
      ['', 9, 2, 3],
      ['', 7, 1, 6],
      ['', 12, 1, 1],
      ['30/4/19', 8, 2, 4],
    ],
    columnNames: ['Date', 'Present', 'Absent', 'Late'],
    options: { ...options, isStacked: true },
    width: width,
    height: height,
    elementId: 'april'
  }
];

export const chart = {
  title: title,
  type: type,
  data: [
    ['10/14/19', 7],
    ['11/14/19', 4],
    ['12/14/19', 1],
    ['13/14/19', 5],
    ['14/14/19', 2],
    ['15/14/19', 11],
    ['16/14/19', 4],
    ['17/14/19', 8],
    ['18/14/19', 3],
  ],
  columnNames: ['Date', 'Number of Teachers Absent'],
  options: options,
  width: width,
  height: height
};


