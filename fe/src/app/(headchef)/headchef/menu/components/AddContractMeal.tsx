import React, { useEffect, useState } from 'react';
import { Modal, Form, Input, Button, Table, message, Select, Row, Col, DatePicker, Tooltip } from 'antd';
import { EditOutlined, PlusOutlined } from '@ant-design/icons';
import fetcher from '@/api/fetcher';
import MealItemsModal from './MealItemsModal';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

export interface MealCate {
	contractID: string;
	startDate: string;
	endDate: string;
	customerID: string;
	notes: any;
	contractCode: string;
	mealShift: MealShift[];
}

export interface MealShift {
	mealShiftID: string;
	mealCateID: number;
	menuGroupID: number;
	mealCateName: string;
	estimatedQuantity: number;
	price: number;
	notes: any;
	menuCateList: string[];
}

const ContractMealModal = ({ open, handleModalCancel, idCustomerEdit, onFinish }: any) => {
	const [isLoading, setLoading] = useState(true);
	const [data, setData] = useState<MealCate | null>(null);
	const [mealShifts, setMealShifts] = useState<MealShift[]>([]);
	const [form] = Form.useForm();
	const [modalPosition, setModalPosition] = useState({ top: 0, left: 0 });
	const [isMealItemsModalVisible, setMealItemsModalVisible] = useState(false);
	const [smealShiftID, setSmealShiftID] = useState<number | null>(null);
	const [price, setPrice] = useState<number | null>(null);

	const GetMealShiftForHeadChef = async () => {
		try {
			setLoading(true);
			const response = await fetcher(`/api/MealShift/GetMealShiftForHeadChef?CustomerID=${idCustomerEdit}`, {
				method: 'GET',
			});
			const result = await response.json();
			setData(result?.object || null);
			setMealShifts(result?.object?.mealShift || []);
		} catch (error) {
			message.error('Không thể tải dữ liệu ca ăn!');
			console.error('Error fetching data:', error);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		if (open) GetMealShiftForHeadChef();
	}, [open]);

	const openMealItemsModal = (mealCateID: number, price: number, event: React.MouseEvent) => {
		const rect = (event.target as HTMLElement).getBoundingClientRect();
		setModalPosition({
			top: rect.top + window.scrollY - 50,
			left: rect.left + window.scrollX,
		});
		setSmealShiftID(mealCateID);
		setPrice(price);
		setMealItemsModalVisible(true);
	};

	const handleMealItemsModalCancel = () => {
		setMealItemsModalVisible(false);
	};

	const handleMealItemSelection = (selectedItems: string[]) => {
		if (smealShiftID !== null) {
			setMealShifts((prevShifts) =>
				prevShifts.map((shift) =>
					shift.mealCateID === smealShiftID ? { ...shift, menuCateList: selectedItems } : shift,
				),
			);
		}
		handleMealItemsModalCancel();
		GetMealShiftForHeadChef();
	};

	const columns = [
		{
			title: 'Ca ăn',
			dataIndex: 'mealCateName',
			key: 'mealCateName',
		},
		{
			title: 'Số lượng ước tính',
			dataIndex: 'estimatedQuantity',
			key: 'estimatedQuantity',
		},
		{
			title: 'Giá',
			dataIndex: 'price',
			key: 'price',
			render: (price: number) => `${price.toLocaleString()} VND`,
		},
		{
			title: 'Loại Menu',
			dataIndex: 'menuCateList',
			key: 'menuCateList',
			render: (menuCateList: string[]) => <ul>{menuCateList?.map((item, index) => <li key={index}>{item}</li>)}</ul>,
		},
		{
			title: 'Chọn Menu',
			dataIndex: 'mealShiftID',
			key: 'selectMenu',
			render: (mealShiftID: number, record: any) => {
				const isEdit = record.menuCateList && record.menuCateList.length > 0;

				return (
					<Tooltip title={isEdit ? 'Sửa loại menu' : 'Thêm loại menu'}>
						<Button
							icon={isEdit ? <EditOutlined /> : <PlusOutlined />}
							onClick={(event) => openMealItemsModal(mealShiftID, record.price, event)}
						/>
					</Tooltip>
				);
			},
		},
	];

	return (
		<Modal
			title='Thông tin ca ăn của khách hàng'
			open={open}
			onCancel={handleModalCancel}
			width={800}
			footer={null}
		>
			<Form
				form={form}
				layout='vertical'
			>
				<Row gutter={16}>
					<Col span={12}>
						<Form.Item label='Mã hợp đồng'>
							<Input
								value={data?.contractCode || ''}
								readOnly
							/>
						</Form.Item>
					</Col>
					<Col span={12}>
						<Form.Item label='Ngày bắt đầu và kết thúc'>
							<RangePicker
								value={[dayjs(data?.startDate), dayjs(data?.endDate)]}
								format='DD-MM-YYYY'
								readOnly
								style={{ width: '100%' }}
							/>
						</Form.Item>
					</Col>
				</Row>

				<Table
					columns={columns}
					dataSource={mealShifts}
					rowKey='mealShiftID'
					loading={isLoading}
					pagination={false}
					bordered
				/>
			</Form>

			{isMealItemsModalVisible && smealShiftID && (
				<MealItemsModal
					mealShiftID={smealShiftID}
					price = {price}
					onCancel={handleMealItemsModalCancel}
					onSelect={handleMealItemSelection}
					modalPosition={modalPosition}
				/>
			)}
		</Modal>
	);
};

export default ContractMealModal;
