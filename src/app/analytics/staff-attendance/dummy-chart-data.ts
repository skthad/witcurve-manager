const colors = ['#A3A1FB', '#56D9FE', '#FF8373', '#FFDA83' , '#5FE3A1' , '#FF6565'];
const title = '';
const type = 'ColumnChart';
const options = {colors : colors, backgroundColor : '#fafafa'};
const width = 1000;
const height = 500;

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


