import axiosInstance from "@/api/axiosInstance";
import { Input, Modal, Button, message } from "antd"
import { FoodItem } from "../[id]/page";

interface FoodSelectorModalProps {
    isOpen: boolean;
    foodList: FoodItem[];
    searchText: string;
    onCancel: () => void;
    onSearch: (value: string) => void;
    onSelectFood: (food: FoodItem) => void;
    onAddFood: (foodName: string) => void;
}
function FoodSelectorModal({
    isOpen,
    foodList,
    searchText,
    onCancel,
    onSearch,
    onSelectFood,
    onAddFood,
}: FoodSelectorModalProps) {

    const addNewFood = async (foodName: string) => {
        try {
            const response = await axiosInstance.post('/Menu/AddNewFood', null, {
                params: {
                    FoodName: foodName,
                },
            });
            if (response?.data?.statusCode === 200) {
                message.success('Thêm món ăn thành công !');
                onAddFood(foodName);
            }
        } catch (error) {
            console.error('Error adding food:', error);
            message.error('Thêm món ăn thất bại!');
        }
    };

    const handleSubmit = () => {
        if (searchText.trim()) {
            addNewFood(searchText.trim());
        } else {
            message.error('Tên món ăn không được để trống!');
        }
    }
    return (
        <Modal
            title="Chọn Món Ăn"
            open={isOpen}
            onCancel={onCancel}
            footer={null}
        >
            <Input
                placeholder="Tìm kiếm món ăn"
                value={searchText}
                onChange={(e) => onSearch(e.target.value)}
                style={{ marginBottom: '1rem' }}
            />
            <div className="grid grid-cols-3 gap-2">
                <div className="border-b-2 pb-4">
                    <h3>Mon kho</h3>
                    {foodList.length > 0 ? (
                    foodList.map((food) => (
                        <Button
                            key={food.foodId}
                            className="w-full"
                            onClick={() => onSelectFood(food)}
                        >
                            {food.name}
                        </Button>
                    ))
                ) : (
                    <div className="text-center col-span-3">
                        <Button
                            type="primary"
                            className="w-full"
                            onClick={handleSubmit}
                        >
                            Thêm món mới
                        </Button>
                    </div>
                )}
                </div>
                <div>
                    <h3>Mon uot</h3>
                    {foodList.length > 0 ? (
                    foodList.map((food) => (
                        <Button
                            key={food.foodId}
                            className="w-full"
                            onClick={() => onSelectFood(food)}
                        >
                            {food.name}
                        </Button>
                    ))
                ) : (
                    <div className="text-center col-span-3">
                        <Button
                            type="primary"
                            className="w-full"
                            onClick={handleSubmit}
                        >
                            Thêm món mới
                        </Button>
                    </div>
                )}
                </div>
            </div>
        </Modal>

    );
}

export default FoodSelectorModal