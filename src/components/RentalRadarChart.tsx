"use client";

import React from 'react';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  ChartData,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

interface ChartDataset {
  label: string;
  scores: { [key: string]: number };
}

interface RentalRadarChartProps {
  datasets: ChartDataset[];
}

const categoryLabels: { [key: string]: string } = {
  A: 'Vị trí & Môi trường',
  B: 'Chất lượng Nhà',
  C: 'Chi phí',
  D: 'Tiện ích & Quy định',
};

const colorPalette = [
  { background: 'rgba(54, 162, 235, 0.2)', border: 'rgba(54, 162, 235, 1)' },
  { background: 'rgba(255, 99, 132, 0.2)', border: 'rgba(255, 99, 132, 1)' },
  { background: 'rgba(75, 192, 192, 0.2)', border: 'rgba(75, 192, 192, 1)' },
  { background: 'rgba(255, 206, 86, 0.2)', border: 'rgba(255, 206, 86, 1)' },
  { background: 'rgba(153, 102, 255, 0.2)', border: 'rgba(153, 102, 255, 1)' },
];

const RentalRadarChart: React.FC<RentalRadarChartProps> = ({ datasets }) => {
  const data: ChartData<'radar'> = {
    labels: Object.values(categoryLabels),
    datasets: datasets.map((dataset, index) => {
      const color = colorPalette[index % colorPalette.length];
      return {
        label: dataset.label,
        data: Object.keys(categoryLabels).map(key => dataset.scores[key] || 0),
        backgroundColor: color.background,
        borderColor: color.border,
        borderWidth: 2,
        pointBackgroundColor: color.border,
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: color.border,
      };
    }),
  };

  const options = {
    scales: {
      r: {
        angleLines: {
          display: true,
        },
        suggestedMin: 0,
        suggestedMax: 5,
        ticks: {
          stepSize: 1,
          backdropColor: 'transparent',
        },
        pointLabels: {
          font: {
            size: 12,
          },
        },
      },
    },
    plugins: {
      legend: {
        position: 'top' as const,
      },
      tooltip: {
        callbacks: {
          label: function (context: any) {
            return `${context.dataset.label}: ${context.raw.toFixed(2)}`;
          },
        },
      },
    },
    maintainAspectRatio: false,
  };

  return <Radar data={data} options={options} />;
};

export default RentalRadarChart;