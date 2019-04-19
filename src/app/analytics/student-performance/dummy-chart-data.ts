const colors = ['#A3A1FB', '#FF8373', '#56D9FE', '#FFDA83' , '#5FE3A1' , '#FF6565'];
const title = 'Final Exam';
const type = 'ColumnChart';
const options = {colors : colors, backgroundColor : '#fafafa'};
const width = 1000;
const height = 500;

export const sectionAndClassChart = {
  title: title,
  type: type,
  data: [
    ['English', 90, 53, 39],
    ['Mathematics', 56, 52, 40],
    ['Science', 89, 67, 44],
    ['Computer', 50, 54, 48],
    ['Social Studies', 30, 67, 40]
  ],
  columnNames: ['Subject Name', 'Self', 'Section Average', 'Class Average'],
  options: options,
  width: width,
  height: height
};

export const classChart = {
  title: title,
  type: type,
  data: [
    ['English', 90, 39],
    ['Mathematics', 56, 40],
    ['Science', 89, 44],
    ['Computer', 50, 48],
    ['Social Studies', 30, 40]
  ],
  columnNames: ['Subject Name', 'Self', 'Class Average'],
  options: options,
  width: width,
  height: height
};

export const sectionChart = {
  title: title,
  type: type,
  data: [
    ['English', 90, 53],
    ['Mathematics', 56, 52],
    ['Science', 89, 67],
    ['Computer', 50, 54],
    ['Social Studies', 30, 67]
  ],
  columnNames: ['Subject Name', 'Self', 'Section Average'],
  options: options,
  width: width,
  height: height
};

export const chart = {
  title: title,
  type: type,
  data: [
    ['English', 90],
    ['Mathematics', 56],
    ['Science', 89],
    ['Computer', 50],
    ['Social Studies', 30]
  ],
  columnNames: ['Subject Name', 'Self'],
  options: options,
  width: width,
  height: height
};

export const chartWithAverageLine = {
  title: 'Math Performance',
  type: 'ComboChart',
  data: [
    ['A', 90, 71],
    ['B', 56, 71],
    ['C', 89, 71],
    ['D', 50, 71],
  ],
  columnNames: ['Subject', 'Section Average', 'Class Average'],
  options: {...options,
    vAxis: {title: 'Score'},
    hAxis: {title: 'Subjects'},
    seriesType: 'bars',
    series: {1: {type: 'line'}},
    animation: {
        duration: 500,
        easing: 'out',
      }
    },
    width: width,
    height: height
};

