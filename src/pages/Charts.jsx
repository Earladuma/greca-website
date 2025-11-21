import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';

export const Charts = () => {
  const chartRef = useRef(null);

  useEffect(() => {
    const ctx = chartRef.current.getContext('2d');
    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Jan','Feb','Mar','Apr'],
        datasets: [{
          label: 'Projects Completed',
          data: [12,19,8,14],
          backgroundColor:'rgba(54,162,235,0.6)'
        }]
      }
    });
  }, []);

  return <canvas ref={chartRef}></canvas>;
};
