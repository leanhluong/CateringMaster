import React, { useEffect, useState } from 'react';
import { Button, Form, Modal, Select, message } from 'antd';
import fetcher from '@/api/fetcher';
import dayjs from 'dayjs';

interface RiceSelectorModalProps {
	isVisible: boolean;
	onClose: () => void;
	onUpdate: () => void;
	customerID: string | string[];
	menuGroupID: string;
	menuDate: string;
}

const RiceSelectorModal = ({ isVisible, onClose, customerID,onUpdate, menuGroupID, menuDate }: RiceSelectorModalProps) => {
	const [isLoading, setIsLoading] = useState(false);
	const [data, setData] = useState<any[]>([]);
	const [params, setParams] = useState({
		Name: '',
		CategoryID: 0,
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

	const handleSubmit = async () => {
		setParams((prev) => ({
			...prev,
			CategoryID: 0,
		  }));
		const isAllSelected = Object.values(selectedItems).every((value) => value !== null);
		if (!isAllSelected) {
			message.error('Vui lòng chọn tất cả các mục trước khi lưu.');
			return;
		}
		try {
			setIsLoading(true);
			const menuItems = Object.values(selectedItems)
				.filter(Boolean)
				.map((dishID) => ({
					dishID,
				}));

			const payload = {
				customerID,
				menuGroupID,
				menuDate,
				menuItems,
			};

			await fetcher('/api/Menu/CreateMenu', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify(payload),
			});

			message.success('Gửi thực đơn thành công!');
			setSelectedItems({
				mainDish: null,
				sideDish: null,
				vegetables: null,
				soup: null,
				rice: null,
				dessert: null,
			});
			onClose();
			onUpdate();
		} catch (error) {
			console.error('Error submitting menu:', error);
			message.error('Gửi thực đơn thất bại. Vui lòng thử lại.');
		} finally {
			setIsLoading(false);
		}
	};
	useEffect(() => {
		if (isVisible) {
			getMenuItems();
		}
	  }, [isVisible,params]);

	return (
		<Modal
			title={<div className='text-center text-lg font-bold'>Thực đơn cơm xuất {dayjs(menuDate).format('DD/MM/YYYY')}</div>}
			open={isVisible}
			onCancel={onClose}
			footer={null}
			centered
		>
			<div className='p-6'>
				<div className='flex flex-col gap-4'>
					{[
						{ label: 'Món mặn chính', category: 'mainDish', categoryID: 4 },
						{ label: 'Món mặn phụ', category: 'sideDish', categoryID: 5 },
						{ label: 'Chọn món rau (xào/luộc)', category: 'vegetables', categoryID: 6 },
						{ label: 'Món canh', category: 'soup', categoryID: 7 },
						{ label: 'Món cơm', category: 'rice', categoryID: 9 },
						{ label: 'Món tráng miệng', category: 'dessert', categoryID: 8 },
					].map(({ label, category, categoryID }) => (
						<div
							className='flex flex-col gap-2'
							key={category}
						>
							<label className='font-medium text-gray-700'>{label}</label>
							<Select
								showSearch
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
								value={selectedItems[category as keyof typeof selectedItems]}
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

export default RiceSelectorModal;
