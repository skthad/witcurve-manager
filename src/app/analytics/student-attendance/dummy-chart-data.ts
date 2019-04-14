const colors = ['#A3A1FB', '#56D9FE', '#FF8373', '#FFDA83' , '#5FE3A1' , '#FF6565'];
const title = '';
const type = 'ColumnChart';
const options = {colors : colors, backgroundColor : '#fafafa', isStacked: true};
const width = 1000;
const height = 500;

export const classChart = {
  title: title,
  type: type,
  data: [
    ['Class-1', 4, 2],
    ['Class-2', 2, 1],
    ['Class-3', 6, 2],
    ['Class-4', 2, 6],
    ['Class-5', 7, 4],
    ['Class-6', 3, 1],
  ],
  columnNames: ['Class', 'Planned', 'Unplanned'],
  options: options,
  width: width,
  height: height
};

export const sectionChart = {
  title: title,
  type: type,
  data: [
    ['Class-1A', 1, 0],
    ['Class-1B', 0, 1],
    ['Class-1C', 2, 1],
    ['Class-1D', 1, 0],
  ],
  columnNames: ['Sec', 'Planned', 'Unplanned'],
  options: options,
  width: width,
  height: height
};

