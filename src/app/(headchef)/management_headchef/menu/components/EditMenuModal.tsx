import React, { useEffect, useState } from 'react';
import { Button, Form, Modal, Select, message } from 'antd';
import fetcher from '@/api/fetcher';
import menuDetail from '../../menu_details/page';

interface EditMenuModalProps {
	isVisible: boolean;
	onClose: () => void;
	onUpdate: () => void; 
	menuID: string;
	menuDate: string;
	menuGroupID: string;
}

const EditMenuModal = ({ isVisible, onClose, menuGroupID, onUpdate, menuID, menuDate }: EditMenuModalProps) => {
	const [isLoading, setIsLoading] = useState(false);
	const [data, setData] = useState<any[]>([]);
	const [menuDetails, setMenuDetails] = useState<any>([]);
	const [params, setParams] = useState({
		Name: '',
		CategoryID: 1,
	});

	const [selectedItems, setSelectedItems] = useState({
		mainDish: null,
		sideDish: null,
		vegetables: null,
		soup: null,
		rice: null,
		dessert: null,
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
				{ mainDish: null, sideDish: null, vegetables: null, soup: null,rice: null, dessert: null },
			);

			setSelectedItems(defaultSelectedItems);
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

	const handleSubmit = async () => {
		try {
			setIsLoading(true);
			const menuItems = Object.entries(selectedItems)
				.filter(([_, dishID]) => dishID)
				.map(([category, dishID]) => ({
					menuItemID: menuDetails?.menuItems?.find((item: any) => item.dishId === dishID)?.menuItemID || '',
					dishID,
				}));

			const payload = {
				menuID,
				menuItems,
			};

			await fetcher('/api/Menu/UpdateMenu', {
				method: 'PUT',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify(payload),
			});
			message.success('cập nhật thực đơn thành công!');
			setSelectedItems({
				mainDish: null,
				sideDish: null,
				vegetables: null,
				soup: null,
				rice: null,
				dessert: null,
			});
			onUpdate();
			onClose();
		} catch (error) {
			console.error('Error submitting menu:', error);
			message.error('cập nhật thực đơn thất bại. Vui lòng thử lại.');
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
			title={<div className='text-center text-lg font-bold'>Thực đơn cơm xuất </div>}
			open={isVisible}
			onCancel={onClose}
			footer={null}
			centered
		>
			<div className='p-6'>
				<div>
					<h2> Ngày: {menuDate} </h2>
					<h2> Ca ăn: {menuGroupID} </h2>
				</div>
				<div className='flex flex-col gap-4'>
					{[
						{ label: 'Món mặn chính', category: 'mainDish', categoryID: 4 },
						{ label: 'Món mặn phụ', category: 'sideDish', categoryID: 5 },
						{ label: 'Chọn món rau (xào/luộc)', category: 'vegetables', categoryID: 6 },
						{ label: 'Món canh', category: 'soup', categoryID: 7 },
						{ label: 'Cơm', category: 'rice', categoryID: 8 },
						{ label: 'Món tráng miệng', category: 'dessert', categoryID: 9 },
					].map(({ label, category, categoryID }) => (
						<div
							className='flex flex-col gap-2'
							key={category}
						>
							<label className='font-medium text-gray-700'>{label}</label>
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
					<button
						onClick={handleSubmit}
						className='rounded-md bg-blue-500 px-4 py-2 text-white hover:bg-blue-600'
						disabled={isLoading}
					>
						Save Draft
					</button>
				</div>
			</div>
		</Modal>
	);
};

export default EditMenuModal;
