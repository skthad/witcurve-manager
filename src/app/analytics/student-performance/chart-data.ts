const colors = ['#A3A1FB', '#FF8373', '#56D9FE', '#FFDA83' , '#5FE3A1' , '#FF6565'];

export const chartWithAverageLine = {
  title: 'Average Performance Chart',
  type: 'ComboChart',
  data: [
/*    ['A', 90, 71],
    ['B', 56, 71],
    ['C', 89, 71],
    ['D', 50, 71],*/
  ],
  columnNames: ['Section', 'Section', 'Class'],
  options: {colors : colors, backgroundColor : '#fafafa',
    chartArea : {
      width: '70%',
      height: '70%'
    },
    vAxis: {title: 'Average Percentage', minValue: 0, maxValue: 100},
    hAxis: {title: 'Section'},
    seriesType: 'bars',
    series: {1: {type: 'line'}},
    animation: {
      duration: 500,
      easing: 'out',
    }
  },
  width: 1200,
  height: 500
};

