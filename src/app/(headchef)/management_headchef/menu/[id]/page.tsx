"use client";
import React, { useEffect, useState } from 'react';
import { Table, Button, Form, Input, DatePicker, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import type { DatePickerProps } from 'antd';
import FoodSelectorModal from '../components/FoodSelectorModal';
import { useParams, useRouter } from 'next/navigation';
import axiosInstance from '@/api/axiosInstance';

interface FoodItem {
    id: number;
    name: string;
}

interface SelectedCell {
    row: number | null;
    day: string;
}

const transformData = (data: any, idCustomer: any): any[] => {
    return Object.entries(data).reduce((result: any[], [key, item]: any) => {
        const date = key.split('-')[1];
        const formattedDate = new Date(`2024-${date.split('/').reverse().join('-')}`).toISOString();
        let menu = result.find(m => m.menuDate === formattedDate);
        if (!menu) {
            menu = { menuDate: formattedDate, menuItems: [], customerID: idCustomer };
            result.push(menu);
        }
        menu.menuItems.push({
            foodId: item?.foodId,
            name: item?.name,
            isExisted: true,
        });

        return result;
    }, []);
};

// const convertDataDetail = (rawData: any) => {
//     console.log(rawData);
//     return {
//         "1-28/10": {
//             "foodId": "01d0ad95-001e-4305-8941-3319c41d35dd",
//             "name": "Canh ngao",
//             "isExisted": true
//         },
//         "2-28/10": {
//             "foodId": "1685e37e-afef-4de8-9c67-ad58fc94c4c1",
//             "name": "Cá basa kho dứa",
//             "isExisted": true
//         }
//     }
// }
const convertDataDetail = (rawData: any) => {
    const result: { [key: string]: { foodId: string, name: string, isExisted: boolean } } = {};

    rawData.Menu.forEach((menu: any) => {
        const menuDate = new Date(menu.menuDate);
        const dayMonth = `${menuDate.getDate()}/${menuDate.getMonth() + 1}`;

        menu.foods.forEach((food: any) => {
            const key = `${food.itemID}-${dayMonth}`;
            result[key] = {
                foodId: food.foodId,
                name: food.name,
                isExisted: food.isExisted
            };
        });
    });

    return result;
};

dayjs.extend(isoWeek);

const FoodSelectorTable = () => {
    const router = useRouter();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCell, setSelectedCell] = useState<SelectedCell>({ row: null, day: '' });
    const [selectedMenu, setSelectedMenu] = useState<any>({});
    const { id } = useParams();
    const [foodList, setFoodList] = useState<FoodItem[]>([]);
    const fetchDataMenu = async () => {
        try {
            const response = await axiosInstance.get('/Menu/GetListMenuItem', {});
            setFoodList(response?.data?.object)
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const getMenuDetail = async () => {
        try {
            const startDate = weekStart.format('YYYY-MM-DD');
            const endDate = weekStart.add(6, 'day').format('YYYY-MM-DD');
            const response = await axiosInstance.get('/Menu/GetMenuDetail', {
                params: {
                    CustomerID: id,
                    StartDate: startDate,
                    EndDate: endDate,
                },
            });
            setSelectedMenu(convertDataDetail(response?.data?.object))
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    useEffect(() => {
        fetchDataMenu();
        getMenuDetail();
    }, []);

    const [filteredFoods, setFilteredFoods] = useState<FoodItem[]>(foodList);
    const [searchText, setSearchText] = useState('');
    const [weekStart, setWeekStart] = useState(dayjs().startOf('isoWeek'));

    const rows = Array.from({ length: 5 }, (_, i) => i + 1);
    const days = Array.from({ length: 7 }, (_, i) =>
        weekStart.add(i, 'day').format('DD/MM')
    );

    const weekFormat = 'DD-MM-YYYY';
    const customWeekStartEndFormat: DatePickerProps['format'] = (value) =>
        `${dayjs(value).startOf('isoWeek').format(weekFormat)} ~ ${dayjs(value)
            .endOf('isoWeek')
            .format(weekFormat)}`;

    const handleWeekChange: DatePickerProps['onChange'] = (date) => {
        if (date) {
            const newWeekStart = date.startOf('isoWeek');
            setWeekStart(newWeekStart);
        }
    };

    const handleShowFoodList = (row: number, day: string) => {
        setSelectedCell({ row, day });
        setSearchText('');
        setFilteredFoods(foodList);
        setIsModalOpen(true);
    };

    const handleSelectFood = (food: FoodItem) => {
        const cellKey = `${selectedCell.row}-${selectedCell.day}`;
        setSelectedMenu((prev: any) => ({
            ...prev,
            [cellKey]: food,
        }));
        setIsModalOpen(false);
        setSearchText('');
    };

    const handleSearchFood = (value: string) => {
        setSearchText(value);
        setFilteredFoods(
            foodList.filter((food) =>
                food.name.toLowerCase().includes(value.toLowerCase())
            )
        );
    };

    const handleAddNewFood = (foodName: string) => {
        if (foodName.trim()) {
            const newFood: FoodItem = {
                id: foodList.length + 1,
                name: foodName,
            };
            setFoodList((prev) => [...prev, newFood]);
            setFilteredFoods((prev) => [...prev, newFood]);
            handleSelectFood(newFood);
            setSearchText('');
        } else {
            message.error('Tên món ăn không được để trống!');
        }
    };
    const createMenu = async (data: any) => {
        try {
            const response = await axiosInstance.post('/Menu/CreateMenu', data);
            if (response?.data?.statusCode === 200) {
                message.success('Thêm thực đơn thành công !');
            }
        } catch (error) {
            console.error('Lỗi:', error);
        }
    }

    const handleSubmit = () => {
        createMenu(transformData(selectedMenu, id))
    };
    console.log(selectedMenu);

    const dataSource = rows.map((row) => ({
        key: row,
        stt: row,
    }));

    const dayNames = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];
    const columns = [
        {
            title: 'STT',
            dataIndex: 'stt',
            key: 'stt',
            render: (text: number) => <span>{text}</span>,
            width: 100,
        },
        ...days.map((day, index) => ({
            title: `${dayNames[index]} (${day})`,
            key: day,
            render: (_: any, record: { stt: number }) => {
                const cellKey = `${record.stt}-${day}`;
                return (
                    selectedMenu[cellKey]?.name ?
                        <p
                            className="hover:text-blue-500 cursor-pointer"
                            onClick={() => handleShowFoodList(record.stt, day)}
                        >
                            {selectedMenu[cellKey]?.name}
                        </p> : <Button
                            className=""
                            icon={<PlusOutlined />}
                            onClick={() => handleShowFoodList(record.stt, day)}
                        >
                            Chọn món
                        </Button>
                );
            },
            width: 200,
        })),
    ];

    return (
        <div className="p-4">
            <div className="flex justify-between mb-4">
                <Button onClick={() => router.back()} className="mb-4">Trở về</Button>
            </div>
            <Form onFinish={handleSubmit}>
                <div className="flex justify-between items-center mb-6">
                    <span className="text-2xl font-semibold">Thực đơn</span>
                    <DatePicker
                        defaultValue={dayjs()}
                        format={customWeekStartEndFormat}
                        picker="week"
                        onChange={handleWeekChange}
                        className="w-56"
                    />
                </div>
                <div className="flex items-center mb-4">
                    <Table
                        columns={columns}
                        dataSource={dataSource}
                        pagination={false}
                        bordered
                        className="mb-6 w-full"
                    />

                </div>
                <FoodSelectorModal
                    isOpen={isModalOpen}
                    foodList={filteredFoods}
                    searchText={searchText}
                    onCancel={() => setIsModalOpen(false)}
                    onSearch={handleSearchFood}
                    onSelectFood={handleSelectFood}
                    onAddFood={handleAddNewFood}
                />

                <div className="mt-6">
                    <div className='flex justify-end'>
                        <Button type="primary" htmlType="submit" className="bg-blue-500 text-white rounded-md px-6 py-2">
                            Gửi
                        </Button>
                    </div>

                </div>
            </Form>
        </div >
    );
};

export default FoodSelectorTable;
