import React, { useState } from 'react';
import { Button, Form, Input, Modal, Select, message } from 'antd';

interface NoodleSoupsModalProps {
	isVisible: boolean;
	onClose: () => void;
}

const NoodleSoupsModal = ({ isVisible, onClose }: NoodleSoupsModalProps) => {
	const [isLoading, setIsLoading] = useState(false);
	const [form] = Form.useForm();

	const handleSubmit = async () => {
		try {
			setIsLoading(true);

			// if (response?.ok) {
			// 	messageApi.success('Đổi mật khẩu thành công!');
			// 	form.resetFields();
			// 	onClose();
			// } else {
			// 	messageApi.error('Đổi mật khẩu thất bại. Vui lòng thử lại.');
			// }
			form.resetFields();
		} catch (error) {
			message.error('Đổi mật khẩu thất bại. Vui lòng thử lại.');
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<Modal
			title={<div className='text-center text-lg font-bold text-gray-800'>Noodle Soups Menu</div>}
			open={isVisible}
			onCancel={onClose}
			footer={null}
			centered
		>
			<div className='p-6'>
				<Form
					form={form}
					onFinish={handleSubmit}
					layout='vertical'
					initialValues={{ noodleSoup: undefined }} 
				>
					<Form.Item
						name='noodleSoup'
						label='Select Noodle Soup'
						rules={[{ required: true, message: 'Please select a noodle soup!' }]}
					>
						<Select
							showSearch
							placeholder='Choose a noodle soup'
							options={[
								{ value: 'pho', label: 'Pho' },
								{ value: 'bun_rieu', label: 'Bun Rieu' },
								{ value: 'bun_bo_hue', label: 'Bun Bo Hue' },
								{ value: 'mi_quang', label: 'Mi Quang' },
							]}
							filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
						/>
					</Form.Item>

					<div className='mt-6 flex justify-end gap-4'>
						<Button
							onClick={onClose}
							className='rounded-md border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-100'
						>
							Cancel
						</Button>
						<Button
							type='primary'
							htmlType='submit'
                            loading={isLoading}
							className='rounded-md bg-blue-500 px-4 py-2 text-white hover:bg-blue-600'
						>
							Save
						</Button>
					</div>
				</Form>
			</div>
		</Modal>
	);
};

export default NoodleSoupsModal;
