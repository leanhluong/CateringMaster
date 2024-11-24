// "use client";
// import Image from 'next/image';
// import { Avatar, Button, Dropdown, Menu, Modal, Input, Form, Upload, message } from 'antd';
// import { BellOutlined, MenuFoldOutlined, MenuUnfoldOutlined, UploadOutlined } from '@ant-design/icons';
// import React, { useState } from 'react';
// import { useEffect } from "react";
// import axiosInstance from '@/api/axiosInstance';

// const Header = ({ toggleCollapsed, collapsed }: any) => {
//     const [isModalVisible, setIsModalVisible] = useState(false);
//     const [isEditing, setIsEditing] = useState(false);
//     const [avatar, setAvatar] = useState("/images/user.jpg");
//     const [form] = Form.useForm();

//     const handleMenuClick = ({ key }: any) => {
//         if (key === '1') {
//             setIsModalVisible(true);
//         } else if (key === '2') {
//             handleLogout();
//         }
//     };

//     const handleLogout = () => {
//         message.success("Đăng xuất thành công!");
//     };

//     const menuItems = [
//         { key: '1', label: 'Thông tin cá nhân' },
//         { key: '2', label: 'Đăng xuất' },
//     ];

//     const viewProfile = async () => {
//         try {
//             const response = await axiosInstance.get('/User/ViewProfile', {});
//             form.setFieldsValue(response.data.object);
//         } catch (error) {
//             console.error('Error fetching data:', error);
//         }
//     };
//     const updateUserProfile = async () => {
//         try {
//             const response = await axiosInstance.put('/User/UpdateProfile', {
//             });
//             if (response?.data?.statusCode === 200) {
//                 message.success('Cập nhật thông tin thành công !');
//             }
//         } catch (error) {
//             console.error('Error fetching data:', error);
//         }
//     }
//     useEffect(() => {
//         viewProfile();
//     }, []);

//     const handleEdit = () => {
//         updateUserProfile();
//         setIsEditing(false);
//     };

//     const handleOk = () => {
//         form.validateFields().then(values => {
//             console.log('Updated Info:', values);
//             setIsEditing(false);
//             setIsModalVisible(false);
//         });
//     };

//     const handleCancel = () => {
//         setIsModalVisible(false);
//         setIsEditing(false);
//     };

//     const handleUpload = (info: any) => {
//         if (info.file.status === 'done') {
//             setAvatar(URL.createObjectURL(info.file.originFileObj));
//             message.success("Đổi ảnh đại diện thành công!");
//         }
//     };

//     return (
//         <header className="flex justify-between items-center px-8 py-4 sticky top-0 bg-white shadow-md">
//             <div className='flex gap-6 items-center'>
//                 <div className="flex items-center">
//                     <Image src="/images/logo.png" alt="Logo" width={40} height={40} className="mr-2" />
//                     {!collapsed && <h1 className="text-xl font-semibold">An Anh Catering</h1>}
//                 </div>
//                 <div onClick={toggleCollapsed} className='cursor-pointer'>
//                     {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
//                 </div>
//             </div>

//             <div className="flex items-center space-x-6">
//                 <div className="relative">
//                     <BellOutlined className="text-2xl cursor-pointer" />
//                     <div className="absolute -top-1 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">5</div>
//                 </div>
//                 <Dropdown menu={{ items: menuItems, onClick: handleMenuClick }} trigger={['click']}>
//                     <Avatar size="large" src={avatar} className="cursor-pointer" />
//                 </Dropdown>
//             </div>

//             <Modal
//                 title="Thông Tin Cá Nhân"
//                 open={isModalVisible}
//                 onOk={handleOk}
//                 onCancel={handleCancel}
//                 footer={[
//                     <Button key="edit" type="primary" onClick={handleEdit} disabled={isEditing}>
//                         Chỉnh sửa
//                     </Button>,
//                     <Button key="cancel" onClick={handleCancel}>
//                         Hủy
//                     </Button>,
//                     <Button key="ok" type="primary" onClick={handleOk}>
//                         Lưu
//                     </Button>,
//                 ]}
//             >
//                 <Form form={form} layout="vertical" >
//                     <Form.Item label="Avatar">
//                         <Avatar size={64} src={avatar} />
//                         {isEditing && (
//                             <Upload showUploadList={false} onChange={handleUpload}>
//                                 <Button icon={<UploadOutlined />} className="mt-2">Chọn ảnh</Button>
//                             </Upload>
//                         )}
//                     </Form.Item>
//                     <Form.Item name="fullName" label="Tên">
//                         <Input disabled={!isEditing} />
//                     </Form.Item>
//                     <Form.Item name="age" label="Tuổi">
//                         <Input disabled={!isEditing} />
//                     </Form.Item>
//                     <Form.Item name="address" label="Địa chỉ">
//                         <Input disabled={!isEditing} />
//                     </Form.Item>
//                     <Form.Item name="sex" label="Giới tính">
//                         <Input disabled={!isEditing} />
//                     </Form.Item>
//                     <Form.Item name="phoneNumber" label="Số điện thoại">
//                         <Input disabled={!isEditing} />
//                     </Form.Item>
//                 </Form>
//             </Modal>
//         </header>
//     );
// };

// export default Header;
'use client';
import Image from 'next/image';
import { Avatar, Button, Dropdown, Menu, Modal, Input, Form, Upload, message } from 'antd';
import { BellOutlined, MenuFoldOutlined, MenuUnfoldOutlined, UploadOutlined } from '@ant-design/icons';
import React, { useState, useEffect } from 'react';
import axiosInstance from '@/api/axiosInstance';
import { ENDPOINTS } from '@/api/constants';
import { useRouter } from 'next/navigation';
import fetcher from '@/api/fetcher';
import { getCookie } from 'cookies-next';
import ChangePasswordModal from './Authentication/ChangePassword/ChangePasswordModel';
import EditProfileModal from './User/EditProfile/EditProfileModel';

const Header = ({ toggleCollapsed, collapsed }: any) => {
	const [isModalVisible, setIsModalVisible] = useState(false);
	const [isProfileModalVisible, setProfileModalVisible] = useState(false);
	const [isPasswordModalVisible, setPasswordModalVisible] = useState(false);
	const [isEditing, setIsEditing] = useState(false);
	const [avatar, setAvatar] = useState('/images/user.jpg');
	const [data, setData] = useState<any>();
	const [form] = Form.useForm();
	const router = useRouter();
	const getRoleType = getCookie('roleType')?.toString() ?? '' ;

	const handleMenuClick = ({ key }: any) => {
		if (key === '1') {
			//setIsModalVisible(true);
			setProfileModalVisible(true);
		} else if (key === '2') {
			setPasswordModalVisible(true);
		} else if (key === '3') {
			handleLogout();
		}
	};

	console.log('12', data?.avatar);
	console.log('13	', avatar);
	const handleLogout = async () => {
		try {
			const response =  await fetcher(
				ENDPOINTS.LOGOUT,
				{method: 'GET'},
				false,
			)
			if(response?.ok){
				await fetch('/api/logout', {
					method: 'GET',
					credentials: 'include', 
				  });
				message.success('Đăng xuất thành công ... ');
				router.push('/login');
			} else {
				message.error('Đăng xuất thất bại');
			}
		} catch (error) {
			message.error('An error occurred while logging out');
		}
	};

	const menuItems = [
		{ key: '1', label: 'Thông tin cá nhân' },
		{ key: '2', label: 'Đổi mật khẩu' },
		{ key: '3', label: 'Đăng xuất' },
	];

	const viewProfile = async () => {
		try {
			const response = await axiosInstance.get('/User/ViewProfile', {});
			form.setFieldsValue(response.data.object);
			setAvatar(response.data.object.avatar || '/images/user.jpg'); // Set avatar if exists
			setData(response.data.object)
		} catch (error) {
			console.error('Error fetching data:', error);
		}
	};

	const updateUserProfile = async (data: any) => {
		try {
			const response = await axiosInstance.put('/User/UpdateProfile', {
				...data,
			});
			if (response?.data?.statusCode === 200) {
				message.success('Cập nhật thông tin thành công!');
				setIsModalVisible(false);
				setIsEditing(false);
				viewProfile(); // Refresh the profile data
			}
		} catch (error) {
			console.error('Error updating data:', error);
			message.error('Cập nhật thông tin thất bại!');
		}
	};

	useEffect(() => {
		viewProfile();
	}, []);

	const handleEdit = () => {
		setIsEditing(true); // Enable editing mode
	};

	const handleOk = () => {
		form.validateFields().then((values) => {
			console.log('Updated Info:', values);
			updateUserProfile(values); // Call update with form values
		});
	};

	const handleCancel = () => {
		setIsModalVisible(false);
		setIsEditing(false);
	};

	const handleUpload = (info: any) => {
		if (info.file.status === 'done') {
			setAvatar(URL.createObjectURL(info.file.originFileObj));
			message.success('Đổi ảnh đại diện thành công!');
		}
	};

	return (
		<header className='z-50 sticky top-0 flex items-center justify-between bg-white px-8 py-4 shadow-md'>
			<div className='flex items-center gap-6'>
				<div className='flex items-center gap-4'>
					<span className='h-12 w-12 rounded-full'>
						<Image
							src='/images/logo.png'
							alt='Logo'
							width={40}
							height={40}
							className='mr-2'
						/>
					</span>
					{!collapsed && <h1 className='text-xl font-semibold'>An Anh Catering</h1>}
				</div>
				<div
					onClick={toggleCollapsed}
					className='cursor-pointer'
				>
					{collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
				</div>
			</div>

			<div className='flex items-center space-x-6'>
				<div className='relative'>
					<BellOutlined className='cursor-pointer text-2xl' />
					<div className='absolute -right-2 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white'>
						5
					</div>
				</div>
				<Dropdown
					menu={{ items: menuItems, onClick: handleMenuClick }}
					trigger={['click']}
				>
					<div className="flex items-center gap-4">
						<div className='hidden text-right lg:block'>
							<p className='block text-sm font-medium text-black dark:text-white'>Xin chào !</p>
							<p className='block text-xs'>{data?.fullName}</p>
						</div>
						<div>
							<Avatar
								size='large'
								src={data?.avatar}
								className='cursor-pointer'
							/>
						</div>
					</div>
				</Dropdown>
			</div>
			<Modal
				title='Thông Tin Cá Nhân'
				open={isModalVisible}
				onCancel={handleCancel}
				footer={[
					getRoleType !== '2' && (
						<Button
							key='edit'
							type='primary'
							onClick={handleEdit}
							disabled={isEditing}
						>
							Chỉnh sửa
						</Button>
					),
					<Button
						key='cancel'
						onClick={handleCancel}
					>
						Hủy
					</Button>,
					<Button
						key='ok'
						type='primary'
						onClick={handleOk}
						disabled={!isEditing}
					>
						Lưu
					</Button>,
				]}
			>
				<Form
					form={form}
					layout='vertical'
				>
					<Form.Item label='Avatar'>
						<Avatar
							size={64}
							src={avatar}
						/>
						{isEditing && (
							<Upload
								showUploadList={false}
								onChange={handleUpload}
							>
								<Button
									icon={<UploadOutlined />}
									className='mt-2'
								>
									Chọn ảnh
								</Button>
							</Upload>
						)}
					</Form.Item>
					<Form.Item
						name='fullName'
						label='Tên'
					>
						<Input disabled={!isEditing} />
					</Form.Item>
					{/* <Form.Item name="age" label="Tuổi">
                        <Input type="number" disabled={!isEditing} />
                    </Form.Item> */}
					<Form.Item
						name='address'
						label='Địa chỉ'
					>
						<Input disabled={!isEditing} />
					</Form.Item>
					<Form.Item
						name='sex'
						label='Giới tính'
					>
						<Input disabled={!isEditing} />
					</Form.Item>
					<Form.Item
						name='phoneNumber'
						label='Số điện thoại'
					>
						<Input disabled={!isEditing} />
					</Form.Item>
				</Form>
			</Modal>
			<EditProfileModal
				isVisible={isProfileModalVisible}
				onClose={() => setProfileModalVisible(false)}
				setData={setData}
				SAvatar={setAvatar}
			/>
			<ChangePasswordModal
				isVisible={isPasswordModalVisible}
				onClose={() => setPasswordModalVisible(false)}
			/>
		</header>
	);
};

export default Header;
