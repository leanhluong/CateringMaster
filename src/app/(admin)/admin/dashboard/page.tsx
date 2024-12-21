"use client"
import React from 'react';
import { Card, Col, Row } from 'antd';
import { Bar } from 'react-chartjs-2';
import {
	Chart as ChartJS,
	CategoryScale,
	LinearScale,
	BarElement,
	Title,
	Tooltip,
	Legend,
	ChartOptions,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Dashboard = () => {
	const stats = {
		customers: 1200,
		revenue: 5000000,
		posts: 240,
		feedbacks: 340,
	};

	const chartData = {
		labels: ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4'],
		datasets: [
			{
				label: 'Khách hàng',
				data: [300, 320, 280, 300],
				backgroundColor: 'rgba(54, 162, 235, 0.5)',
			},
			{
				label: 'Doanh số (triệu VND)',
				data: [1200, 1400, 1500, 1300],
				backgroundColor: 'rgba(255, 99, 132, 0.5)',
			},
			{
				label: 'Doanh thu (triệu VND)',
				data: [1000, 1100, 1200, 1050],
				backgroundColor: 'rgba(75, 192, 192, 0.5)',
			},
		],
	};

	const chartOptions: ChartOptions<'bar'> = {
		responsive: true,
		plugins: {
			legend: {
				position: 'top',
			},
			title: {
				display: true,
				text: 'Thống kê tháng (Khách hàng, Doanh số, Doanh thu)',
			},
		},
	};

	return (
		<div style={{ padding: 20 }}>
			<Row gutter={[16, 16]}>
				<Col span={6}>
					<Card title="Số lượng khách hàng" bordered={false} style={{ textAlign: 'center' }}>
						<h2>{stats.customers}</h2>
					</Card>
				</Col>
				<Col span={6}>
					<Card title="Doanh thu (VND)" bordered={false} style={{ textAlign: 'center' }}>
						<h2>{stats.revenue.toLocaleString('vi-VN')}</h2>
					</Card>
				</Col>
				<Col span={6}>
					<Card title="Số lượng bài viết" bordered={false} style={{ textAlign: 'center' }}>
						<h2>{stats.posts}</h2>
					</Card>
				</Col>
				<Col span={6}>
					<Card title="Phản hồi khách hàng" bordered={false} style={{ textAlign: 'center' }}>
						<h2>{stats.feedbacks}</h2>
					</Card>
				</Col>
			</Row>
			<Row style={{ marginTop: 20 }}>
				<Col span={24}>
					<Card bordered={false}>
						<Bar data={chartData} options={chartOptions} />
					</Card>
				</Col>
			</Row>
		</div>
	);
};

export default Dashboard;

