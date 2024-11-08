// import axiosInstance from "@/api/axiosInstance";
// import { Button, Form, Input, message, Modal } from "antd"
// import { useEffect } from "react";

// const ProfileModal = ({ id, handleModalCancel, initialValues = {} }: any) => {
//     const [form] = Form.useForm();
//     // const getViewProfile = async () => {
//     //     try {
//     //         const response = await axiosInstance.get('/User/ViewProfile', {
//     //             params: {
//     //                 CustomerId: id,
//     //             },
//     //         });
//     //         form.setFieldsValue(response.data.object);
//     //     } catch (error) {
//     //         console.error('Error fetching data:', error);
//     //     }
//     // };
//     const updateProfile = async (data: any) => {
//         try {
//             const response = await axiosInstance.put('/User/UpdateProfile', {
//                 ...data,
//             });
//             if (response?.data?.statusCode === 200) {
//                 message.success('Cập nhật thông tin cá nhân thành công !');
//                 handleModalCancel();
//             }
//         } catch (error) {
//             console.error('Error fetching data:', error);
//         }
//     }
//     const handleSubmit = (values: any) => {
//         if (id) {
//             updateProfile(values)
//         } else {
//             createCustomer(values)
//         }
//     }
//     useEffect(() => {
//         if (id) {
//             getCustomerDetail();
//         }
//     }, [id]);

//     return (
//         <Modal
//             title={id ? "Chỉnh sửa thông tin khách hàng" : "Tạo khách hàng"}
//             open={true}
//             onCancel={handleModalCancel}
//             footer={null}
//         >
//             <Form form={form} layout="vertical" initialValues={initialValues} onFinish={handleSubmit}>
//                 <Form.Item label="Tên công ty" name="companyName" rules={[{ required: true, message: 'Vui lòng nhập tên công ty' }]}>
//                     <Input placeholder="Nhập tên công ty" />
//                 </Form.Item>
//                 <Form.Item label="Email" name="email" rules={[
//                     { required: true, message: 'Vui lòng nhập email!' },
//                     { type: 'email', message: 'Email không đúng định dạng!' },
//                 ]}>
//                     <Input placeholder="Nhập email" />
//                 </Form.Item>
//                 <Form.Item label="Số điện thoại" name="phoneNumber" rules={[
//                     { required: true, message: 'Vui lòng nhập số điện thoại!' },
//                     {
//                         pattern: /^0\d{9}$/,
//                         message: 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0!',
//                     },
//                 ]}>
//                     <Input placeholder="Nhập số điện thoại" />
//                 </Form.Item>
//                 <Form.Item label="Địa chỉ" name="address" rules={[{ required: true, message: 'Vui lòng nhập địa chỉ!' }]}>
//                     <Input placeholder="Nhập địa chỉ" />
//                 </Form.Item>
//                 <div className="flex gap-6 justify-end">
//                     <Button className="w-[100px]" onClick={handleModalCancel}>Hủy</Button>
//                     <Button className="w-[100px]" htmlType="submit" type="primary">Lưu</Button>
//                 </div>
//             </Form>
//         </Modal>
//     )
// }

// export default ProfileModal