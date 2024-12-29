import React, { useEffect, useState } from 'react';
import { Button, Form, Modal, Select, message } from 'antd';
import fetcher from '@/api/fetcher';
import dayjs from 'dayjs';

interface RiceSelectorModalProps {
	isVisible: boolean;
	onClose: () => void;
	onSucces: () => void;
	customerID: string | string[];
	menuGroupID: string;
	menuDate: string;
	menuCateID: string;
}

const RiceSelectorModal = ({
	isVisible,
	onClose,
	customerID,
	menuGroupID,
	menuDate,
	menuCateID,
	onSucces
}: RiceSelectorModalProps) => {
	const [isLoading, setIsLoading] = useState(false);
	const [data, setData] = useState<any[]>([]);
	const [listCate, setListCate] = useState<any[]>([]);
	const [params, setParams] = useState({
		Name: '',
		CategoryID: 1,
	});

	const [selectedItems, setSelectedItems] = useState<Record<string, string | null>>({});
	const resetModal = () => {
		setSelectedItems({});
		setParams({
            Name: '',
            CategoryID: 1,
        });
        setData([]);
	  };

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

	const getDishCateByMenuType = async () => {
		try {
			const response = await fetcher(
				`/api/Menu/GetDishCateByMenuType?CustomerID=${customerID}&MenuCateID=${menuCateID}&MenuGroupID=${menuGroupID}`,
				{ method: 'GET' },
			);
			const result = await response.json();
			setListCate(result?.object || []);
		} catch (error) {
			console.error('Error fetching menu items:', error);
		}
	};

	const handleSubmit = async () => {
		const isAllSelected = Object.values(selectedItems).every((value) => value !== null);
		if (!isAllSelected) {
			message.error('Vui lòng chọn tất cả các mục trước khi lưu.');
			return;
		}
		try {
			setIsLoading(true);
			const menuItems = Object.entries(selectedItems)
			.filter(([_, dishID]) => dishID !== null)
			.map(([dishCategoryID, dishID]) => ({
				dishID,
				dishCategoryID: Number(dishCategoryID),
			}));

			const payload = {
				customerID,
				menuCateID,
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
			resetModal();
			onClose();
			onSucces();
		} catch (error) {
			console.error('Error submitting menu:', error);
			message.error('Gửi thực đơn thất bại. Vui lòng thử lại.');
		} finally {
			setIsLoading(false);
		}
	};

	useEffect(() => {
		if (isVisible) {
		  getDishCateByMenuType();
		  getMenuItems();
		} else {
		  resetModal();
		}
	  }, [isVisible]);

	useEffect(() => {
		if (isVisible) {
			getMenuItems();
		}
	}, [params.CategoryID]);

	return (
		<Modal
			title={
				<div className='text-center text-lg font-bold'>Thực đơn ngày {dayjs(menuDate).format('DD/MM/YYYY')}</div>
			}
			open={isVisible}
			onCancel={()=>{
				resetModal();
				onClose();
			}}
			footer={null}
			centered
		>
			<div className='p-6'>
				<div className='flex flex-col gap-4'>
					{listCate.map(({ dishCategoryID, dishCategoryName }) => (
						<div
							className='flex flex-col gap-2'
							key={dishCategoryID}
						>
							<label className='font-medium text-gray-700'>{dishCategoryName}</label>
							<Select
								showSearch
								placeholder={`Chọn ${dishCategoryName.toLowerCase()}`}
								className='w-full'
								onClick={() =>
									setParams((prev) => ({
										...prev,
										CategoryID: dishCategoryID,
									}))
								}
								onChange={(value) =>
									setSelectedItems((prev) => ({
										...prev,
										[dishCategoryID]: value,
									}))
								}
								 filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
								options={data.map((item) => ({ value: item.dishID, label: item.name }))}
							/>
						</div>
					))}
				</div>

				<div className='mt-6 flex justify-end gap-4'>
					<Button
						type='primary'
						onClick={handleSubmit}
						loading={isLoading}
					>
						Save Draft
					</Button>
				</div>
			</div>
		</Modal>
	);
};

export default RiceSelectorModal;
