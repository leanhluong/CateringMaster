import React, { useState } from 'react';
import { Button, Form, Input, Modal, Select, message } from 'antd';
import fetcher from '@/api/fetcher';
import { ENDPOINTS } from '@/api/constants';
import { changePassword } from '@/api/authentication/changePassword';

interface RiceSelectorModalProps {
	isVisible: boolean;
	onClose: () => void;
}

const RiceSelectorModal = ({ isVisible, onClose }: RiceSelectorModalProps) => {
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
		} catch (error) {
			message.error('Đổi mật khẩu thất bại. Vui lòng thử lại.');
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<Modal
			title={<div className='text-center text-lg font-bold'>Thực đơn cơm</div>}
			open={isVisible}
			onCancel={onClose}
			footer={null}
			centered
		>
			<div className='p-6'>
				<div className='flex flex-col gap-4'>
					{[
						{ label: 'Món mặn chính', placeholder: 'Chọn món mặn chính' },
						{ label: 'Món mặn phụ', placeholder: 'Chọn món mặn phụ' },
						{ label: 'Món rau', placeholder: 'Chọn món rau' },
						{ label: 'Món canh', placeholder: 'Chọn món canh' },
					].map((item, index) => (
						<div
							key={index}
							className='flex flex-col gap-2'
						>
							<label className='font-medium text-gray-700'>{item.label}</label>
							<Select
								mode={item.label === 'Món mặn chính' ? 'multiple' : undefined}
								showSearch
								placeholder={item.placeholder}
								className='w-full'
								filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
								options={[
									{ value: '1', label: 'Jack' },
									{ value: '2', label: 'Lucy' },
									{ value: '3', label: 'Tom' },
									{ value: '4', label: 'Tom' },
									{ value: '5', label: 'Tom' },
									{ value: '6', label: 'Tom' },
									{ value: '7', label: 'Tom' },
									{ value: '8', label: 'Tom' },
									{ value: '9', label: 'Tom' },
									{ value: '10', label: 'Tom' },
									{ value: '11', label: 'Tom' },
									{ value: '12', label: 'Tom' },
									{ value: '13', label: 'Tom' },
									{ value: '14', label: 'Tom' },
									{ value: '15', label: 'Tom' },
									{ value: '16', label: 'Tom' },
									{ value: '17', label: 'Tom' },
									{ value: '18', label: 'Tom' },
									{ value: '19', label: 'Tom' },
									{ value: '20', label: 'Tom' },
									{ value: '21', label: 'Tom' },

								]}
							/>
						</div>
					))}
				</div>

				<div className='mt-6 flex justify-end gap-4'>
					<button
						onClick={() => console.log('Saving draft...')}
						className='rounded-md border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-100'
					>
						Save Draft
					</button>
					<button
						onClick={() => console.log('Saving menu...')}
						className='rounded-md bg-blue-500 px-4 py-2 text-white hover:bg-blue-600'
					>
						Save
					</button>
				</div>
			</div>
		</Modal>
	);
};

export default RiceSelectorModal;
