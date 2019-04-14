const colors = ['#A3A1FB', '#56D9FE', '#FF8373', '#FFDA83' , '#5FE3A1' , '#FF6565'];

export const chart1 = {
  title: 'Exam 1',
  type: 'ColumnChart',
  data: [
    ['English', 90, 53, 39],
    ['Mathematics', 56, 52, 40],
    ['Science', 89, 67, 44],
    ['Computer', 50, 54, 48],
    ['Social Studies', 30, 67, 40]
  ],
  columnNames: ['Subject Name', 'Self', 'Section Average', 'Class Average'],
  options: {colors : colors, backgroundColor : '#fafafa'},
  width: 1000,
  height: 600
};


