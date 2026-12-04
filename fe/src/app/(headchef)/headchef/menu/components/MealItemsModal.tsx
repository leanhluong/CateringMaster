import React, { useEffect, useState } from 'react';
import { Modal, Select, Checkbox, message } from 'antd';
import fetcher from '@/api/fetcher';

const MealItemsModal = ({ mealShiftID, price, onCancel, onSelect, modalPosition }: any) => {
	const [menuItems, setMenuItems] = useState<any[]>([]);
	const [mealTypes, setMealTypes] = useState<any[]>([]);
	const [checkedItems, setCheckedItems] = useState<{ [key: number]: boolean }>({});
	const [selectedSubMenus, setSelectedSubMenus] = useState<{ [key: number]: number | null }>({});
	const [isLoading, setLoading] = useState(false);
	const [mealDetail, setMealDetail] = useState<any>(null);
	const [params, setParams] = useState({
		menuCateID: 1,
	});

	const fetchMealDetail = async () => {
		try {
			const response = await fetcher(`/api/MealShift/GetMenuCateByMealShift?MealShiftID=${mealShiftID}`, {
				method: 'GET',
			});
			const result = await response.json();
	
			if (result?.isOk) {
				setMealDetail(result.object);
	
				const initialCheckedItems: { [key: number]: boolean } = {};
				const initialSelectedSubMenus: { [key: number]: number } = {};
	
				result.object.listMenuCate.forEach((item: any) => {
					initialCheckedItems[item.menuCateID] = true;
					initialSelectedSubMenus[item.menuCateID] = item.subMenuCateName;
				});
	
				setCheckedItems(initialCheckedItems);
				console.log('initialSelectedSubMenus', initialSelectedSubMenus)
				setSelectedSubMenus(initialSelectedSubMenus);
			}
		} catch (error) {
			console.error('Error fetching meal detail:', error);
		}
	};
	

	const fetchMenuItems = async () => {
		try {
			setLoading(true);
			const response = await fetcher(`/api/Menu/GetListMenuCate`, { method: 'GET' });
			const result = await response.json();
			console.log('result', result)
			setMenuItems(result?.object || []);
		} catch (error) {
			console.error('Error fetching menu items:', error);
		} finally {
			setLoading(false);
		}
	};

	const fetchSubMenuItems = async () => {
		try {
			const response = await fetcher(`/api/Menu/GetListSubMenuCateByParentID?MenuCateID=${params.menuCateID}&Price=${price}`, {
				method: 'GET',
			});
			const result = await response.json();
			console.log('meal type', result?.object)
			setMealTypes(result?.object || []);
		} catch (error) {
			console.error('Error fetching sub-menu items:', error);
		}
	};
	
	useEffect(() => {
		if (mealShiftID) {
		  fetchMealDetail();
		}
	  }, [mealShiftID]);
	  

	useEffect(() => {
		fetchMenuItems();
		fetchSubMenuItems();
	}, [params]);

	const handleSelect = (menuCateID: number, subMenuCateID: number) => {
		setSelectedSubMenus((prev) => ({
			...prev,
			[menuCateID]: subMenuCateID,
		}));
	};

	const handleCheckboxChange = (menuCateID: number, checked: boolean) => {
		setCheckedItems((prev) => ({
			...prev,
			[menuCateID]: checked,
		}));

		if (!checked) {
			setSelectedSubMenus((prev) => {
				const newState = { ...prev };
				delete newState[menuCateID];
				return newState;
			});
		}
	};

	const handleOk = async () => {
		const listMenuCateID = Object.keys(checkedItems)
			.filter((key) => checkedItems[Number(key)] && selectedSubMenus[Number(key)])
			.map((key) => selectedSubMenus[Number(key)]);

		const payload = {
			mealShiftID,
			listMenuCateID,
		};

		try {
			const response = await fetcher('/api/MealShift/AddMenuCateForMealShift', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify(payload),
			});

			if (response.ok) {
				message.success('Dữ liệu đã được gửi thành công!');
				onSelect();
			} else {
				message.error('Có lỗi khi gửi dữ liệu!');
			}
		} catch (error) {
			console.error('Error sending data:', error);
			message.error('Có lỗi khi gửi dữ liệu!');
		}
	};

	return (
		<Modal
			title='Chọn loại menu và suất ăn'
			open={true}
			onCancel={onCancel}
			onOk={handleOk}
			// style={{
			// 	position: 'absolute',
			// 	top: modalPosition.top,
			// 	left: modalPosition.left,
			// 	margin: 0,
			// }}
			width={600}
		>
			<div className='overflow-x-auto'>
				<table className='min-w-full table-auto border-collapse'>
					<thead>
						<tr>
							<th className='border-b px-4 py-2 text-left'>Loại Menu</th>
							<th className='border-b px-4 py-2 text-left'>Suất Ăn</th>
						</tr>
					</thead>
					<tbody>
						{menuItems.map((item) => (
							<tr key={item.menuCateID} className='border-b'>
								<td className='px-4 py-2'>
									<Checkbox
										className='text-nowrap'
										onChange={(e) => handleCheckboxChange(item.menuCateID, e.target.checked)}
										checked={!!checkedItems[item.menuCateID]}
									>
										{item.menuCateName}
									</Checkbox>
								</td>
								<td className='px-4 py-2'>
									<Select
										showSearch
										placeholder={`Chọn suất ăn ${item.menuCateName}`}
										style={{ width: '60%' }}
										value={selectedSubMenus[item.menuCateID] || undefined}
										onClick={() =>
											setParams((prev) => ({
												...prev,
												menuCateID: item.menuCateID,
											}))
										}
										onChange={(value) => handleSelect(item.menuCateID, value)}
										filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
										options={mealTypes.map((type: any) => ({ 
											value: type.subMenuCateID, 
											label: type.subMenuCateName 
										}))}
										//options={[{value: selectedSubMenus[item.menuCateId], label: item.subMenuCateName}]}
									/>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</Modal>
	);
};

export default MealItemsModal;
