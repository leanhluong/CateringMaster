import fetcher from "@/api/fetcher";
import { Button, Input, message, Modal } from "antd";
import { useEffect, useState } from "react";

 const NoteModal = ({ visible, onClose, food, onSave }: any) => {
	const [note, setNote] = useState('');

	const handleSave = async () => {
		try {
			const payload = { menuItemID: food.menuItemID, notes: note };
			await fetcher('/api/Menu/NoteMenuDish', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload),
			});
			message.success('Ghi chú đã được lưu thành công!');
			onSave();
		} catch (error) {
			message.error('Lưu ghi chú thất bại. Vui lòng thử lại.');
		}
	};
	
	useEffect(() => {
		if (visible && food) {
		  setNote(food?.notes || ""); 
		}
	  }, [visible, food]);

	return (
		<Modal
			title={`Thêm ghi chú cho món ăn: ${food?.name}`}
			open={visible}
			onCancel={onClose}
			footer={[
				<Button key="cancel" onClick={onClose}>
					Hủy
				</Button>,
				<Button key="save" type="primary" onClick={handleSave}>
					Lưu
				</Button>,
			]}
		>
			<Input.TextArea
				rows={2}
				value={note}
				onChange={(e) => setNote(e.target.value)}
				placeholder="Nhập ghi chú tại đây"
			/>
		</Modal>
	);
};
export default NoteModal;

