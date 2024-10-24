import React, { useState } from 'react';
import styles from './style.module.scss';

export const Contact = () => {
	const [formValues, setFormValues] = useState({});

	const handleFormChange = (key, value) => {
		setFormValues((prev) => ({ ...prev, [key]: value }));
	};

	const onSubmit = (e) => {
		e.preventDefault();
		console.log('formValues', formValues);
	};

	return (
		<div className={`container mt-5 ${styles['contact-section-wrapper']}`}>
			<div
				className='d-flex'
				style={{ gap: 30 }}
			>
				<div
					style={{
						flex: 7,
					}}
				>
					<h3>Tư Vấn Đặt Nấu Tiệc Tại Nhà Online</h3>
					<p className='mt-1'>
						Nếu khách hàng muốn đặt tiệc thì hãy liên hệ ngay cho Naifood qua hotline 0784.06.06.68. Hoặc điền thông tin
						tiệc của mình dưới form này. Nhân viên của Naifood sẽ liên hệ và tư vấn ngay cho khách hàng!!!
					</p>

					<div className='d-flex mt-3'>
						<form
							onSubmit={onSubmit}
							style={{ width: '100%', display: 'flex', gap: 10, flexDirection: 'column' }}
						>
							<input
								class='form-control'
								onChange={(e) => {
									handleFormChange('name', e.target.value ?? '');
								}}
								value={formValues.name ?? ''}
								placeholder='Ho va ten *'
								style={{ width: '100%' }}
							/>

							<div
								className='d-flex'
								style={{ gap: 10 }}
							>
								<input
									class='form-control'
									onChange={(e) => {
										handleFormChange('phone', e.target.value ?? '');
									}}
									value={formValues.phone ?? ''}
									placeholder='Dien thoai *'
									style={{ flex: 1 }}
								/>
								<input
									class='form-control'
									onChange={(e) => {
										handleFormChange('email', e.target.value ?? '');
									}}
									value={formValues.email ?? ''}
									placeholder='Email'
									style={{ flex: 1 }}
								/>
							</div>

							<select
								class='form-select'
								onChange={(e) => {
									handleFormChange('service', e.target.value);
								}}
								data-selected={!!formValues.service}
							>
								<option
									value={''}
									selected
								>
									Dịch vụ cần hỗ trợ *
								</option>
								<option value='order'>Dat mon</option>
								<option value='advisory'>Tu van</option>
							</select>

							<textarea
								class='form-control'
								onChange={(e) => {
									handleFormChange('content', e.target.value ?? '');
								}}
								value={formValues.content ?? ''}
								placeholder='Nội dung tư vấn'
								style={{ width: '100%' }}
							/>

							<div>
								<button
									type='submit'
									class='btn btn-primary'
								>
									Liên hệ
								</button>
							</div>
						</form>
					</div>
				</div>
				<div
					style={{
						flex: 3,
						height: '100%',
					}}
				>
					<img
						src='https://naifood.cdn.vccloud.vn/wp-content/uploads/2024/06/dich-vu-nau-an-tai-nha-gia-re.jpg'
						alt=''
					/>
				</div>
			</div>
		</div>
	);
};
