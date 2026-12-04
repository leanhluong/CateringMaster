import React, { useEffect, useState } from 'react';
import { Button, Form, Modal, Select, Tooltip, message } from 'antd';
import fetcher from '@/api/fetcher';
import dayjs from 'dayjs';
import { ExclamationCircleOutlined, FileDoneOutlined } from '@ant-design/icons';

interface EditMenuModalProps {
	isVisible: boolean;
	onClose: () => void;
	onSucces: () => void;
	menuID: string;
	menuStatus: number;
	menuGroupID: string;
}

const EditMenuModal = ({ isVisible, onClose, menuGroupID, menuID, menuStatus, onSucces }: EditMenuModalProps) => {
	const [isLoading, setIsLoading] = useState(false);
	const [data, setData] = useState<any[]>([]);
	const [menuDetails, setMenuDetails] = useState<any>([]);
	const [params, setParams] = useState({
		Name: '',
		CategoryID: 0,
	});

	const cate = [
		{ label: 'Món nước', category: 'soupDish', categoryID: 3 },
		{ label: 'Món mặn chính', category: 'mainDish', categoryID: 4 },
		{ label: 'Món mặn phụ', category: 'sideDish', categoryID: 5 },
		{ label: 'Chọn món rau (xào/luộc)', category: 'vegetables', categoryID: 6 },
		{ label: 'Món canh', category: 'soup', categoryID: 7 },
		{ label: 'Cơm', category: 'rice', categoryID: 8 },
		{ label: 'Món tráng miệng', category: 'dessert', categoryID: 9 },
	];

	const [selectedItems, setSelectedItems] = useState({
	});

	const getMenuItems = async () => {
		try {
			const response = await fetcher(
				`/api/Menu/GetListMenuItem?CategoryID=${params.CategoryID}&Name=${params.Name}`,
				{ method: 'GET' },
				false,
			);
			const result = await response.json();
			setData(result?.object || []);
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

	const getMenuDetails = async () => {
		try {
			const response = await fetcher(`/api/Menu/GetMenu?MenuID=${menuID}`, { method: 'GET' }, false);
			const result = await response.json();
			setMenuDetails(result?.object);
			const defaultSelectedItems = result?.object?.menuItems.reduce(
				(acc: any, item: any) => {
					switch (item.dishCategoryID) {
						case 3:
							acc.soupDish = item.dishId;
							break;
						case 4:
							acc.mainDish = item.dishId;
							break;
						case 5:
							acc.sideDish = item.dishId;
							break;
						case 6:
							acc.vegetables = item.dishId;
							break;
						case 7:
							acc.soup = item.dishId;
							break;
						case 9:
							acc.dessert = item.dishId;
							break;
						case 8:
							acc.rice = item.dishId;
							break;
						default:
							break;
					}
					return acc;
				},
				{ mainDish: null, sideDish: null, vegetables: null, soup: null, rice: null, dessert: null },
			);
			setSelectedItems(defaultSelectedItems);
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

	const handleSubmit = async () => {
		setParams((prev) => ({
			...prev,
			CategoryID: 0,
		}));
		try {
			setIsLoading(true);
			const menuItems = Object.entries(selectedItems)
				.filter(([_, dishID]) => dishID)
				.map(([category, dishID]) => ({
					menuItemID: menuDetails?.menuItems?.find((item: any) =>
						item.dishCategoryID === cate.find((item: any) => item.category === category)?.categoryID)?.menuItemID || '',
					dishID,
					dishCategoryID: cate.find((item: any) => item.category === category)?.categoryID,
				}));

			const payload = {
				menuID,
				menuItems,
			};

			if (menuStatus === 1) {
				const response = await fetcher('/api/Menu/UpdateMenu', {
					method: 'PUT',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify(payload),
				});
				const result = await response.json();
				if (result?.isOk) {
					message.success('Cập nhật thực đơn thành công!');
				} else {
					message.error('Lỗi trong quá trình cập nhật thực đơn!');
				}
			} else {
				const response = await fetcher('/api/Menu/UpdateMenuOrder', {
					method: 'PUT',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify(payload),
				});
				const result = await response.json();
				if (result?.isOk) {
					message.success('Cập nhật thực đơn thành công!');
				} else {
					message.error('Lỗi trong quá trình cập nhật thực đơn!');
				}
			}


			setSelectedItems({

			});
			onClose();
			onSucces();
		} catch (error) {
			console.error('Error submitting menu:', error);
			message.error('Cập nhật thực đơn thất bại. Vui lòng thử lại.');
		} finally {
			setIsLoading(false);
		}
	};

	useEffect(() => {
		if (isVisible) {
			getMenuDetails();
		}
	}, [isVisible]);

	useEffect(() => {
		getMenuItems();
	}, [params, menuID]);

	return (
		<Modal
			title={<div className='text-center text-lg font-bold'>Thực đơn</div>}
			open={isVisible}
			onCancel={onClose}
			footer={null}
			centered
		>
			<div className='p-6'>
				<div>
					<p>Ngày: {dayjs(menuDetails?.menuDate).format('DD/MM/YYYY')}</p>
					{/* <h4>{menuDetails?.menuGroupName}</h4> */}
				</div>
				<div className='flex flex-col gap-4'>
					{cate.filter(({ categoryID }) => menuDetails?.menuItems?.some((item: any) => item.dishCategoryID === categoryID))
						.map(({ label, category, categoryID }) => (
							<div
								className='flex flex-col gap-2'
								key={category}
							>
								<label className='font-medium text-gray-700'>{label}<span className='px-1'></span>
									{menuDetails?.menuItems?.find((item: any) => item.dishCategoryID === categoryID)?.notes && (
										<Tooltip title={menuDetails?.menuItems?.find((item: any) => item.dishCategoryID === categoryID).notes}>
											<ExclamationCircleOutlined style={{ color: 'red' }} className='mr-1' />
										</Tooltip>
									)}
									{menuDetails?.menuItems?.find((item: any) => item.dishCategoryID === categoryID)?.oldDishList && (
										<Tooltip title={menuDetails?.menuItems?.find((item: any) => item.dishCategoryID === categoryID)?.oldDishList?.split('</br>').map((line: string, index: number) => (
											<div key={index}>{line}</div>
										))}>
											<FileDoneOutlined style={{ color: 'blue' }} />
										</Tooltip>
									)}
								</label>
								<Select
									showSearch
									value={selectedItems[category as keyof typeof selectedItems]}
									placeholder={`Chọn ${label.toLowerCase()}`}
									className='w-full'
									onClick={() =>
										setParams((prev) => ({
											...prev,
											CategoryID: categoryID,
										}))
									}
									onChange={(value) =>
										setSelectedItems((prev) => ({
											...prev,
											[category]: value,
										}))
									}
									filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
									options={data.map((item: any) => ({ value: item.dishID, label: item.name }))}
								/>
							</div>
						))}
				</div>

				<div className='mt-6 flex justify-end gap-4'>
					<Button
						onClick={handleSubmit}
						className='rounded-md bg-blue-500 px-4 py-2 text-white hover:bg-blue-600'
						disabled={isLoading}
					>
						Save Draft
					</Button>
				</div>
			</div>
		</Modal>
	);
};

export default EditMenuModal;
