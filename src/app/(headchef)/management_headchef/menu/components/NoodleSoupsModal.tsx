import React, { useEffect, useState } from 'react';
import { Button, Form, Modal, Select, message } from 'antd';
import fetcher from '@/api/fetcher';

interface RiceSelectorModalProps {
	isVisible: boolean;
	onClose: () => void;
	onUpdate: () => void; 
	customerID: string | string[];
	menuGroupID: string;
	menuDate: string;
}

const RiceSelectorModal = ({ isVisible, onClose,onUpdate, customerID, menuGroupID, menuDate }: RiceSelectorModalProps) => {
	const [isLoading, setIsLoading] = useState(false);
	const [data, setData] = useState<any[]>([]);
	const [params, setParams] = useState({
		Name: '',
		CategoryID: 0,
	});

	const [selectedItems, setSelectedItems] = useState({
		soupDish: null,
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

			setSelectedItems({
				soupDish: null,
				dessert: null,
			});

			await fetcher('/api/Menu/CreateMenu', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify(payload),
			});

			message.success('Gửi thực đơn thành công!');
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
			title={<div className='text-center text-lg font-bold'>Thực đơn cơm xuất {menuDate}</div>}
			open={isVisible}
			onCancel={onClose}
			footer={null}
			centered
		>
			<div className='p-6'>
				<div className='flex flex-col gap-4'>
					{[
						{ label: 'Món nước', category: 'soupDish', categoryID: 3 },
						{ label: 'Món tráng miệng', category: 'dessert', categoryID: 8 },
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

export default RiceSelectorModal;
