'use client';
import { Card, Button, Modal, Collapse, Carousel, Form, Input, Select, message } from 'antd';
import { useState } from 'react';

const { Panel } = Collapse;
const { Option } = Select;

export default function RecruitmentPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [selectedJob, setSelectedJob] = useState('');

  const jobList = [
    {
      title: 'Nhân viên giao cơm',
      location: 'Hồ Chí Minh',
      quantity: 2,
      description: 'Giao cơm cho khách hàng theo tuyến, đảm bảo thời gian và chất lượng.',
      salary: '8,000,000 - 12,000,000 VNĐ',
      image: '/images/ship.png',
    },
    {
      title: 'Nhân viên bếp',
      location: 'Hà Nội',
      quantity: 2,
      description: 'Chuẩn bị nguyên liệu, nấu các món ăn công nghiệp theo yêu cầu.',
      salary: '10,000,000 - 15,000,000 VNĐ',
      image: '/images/nhan-vien-bep.webp',
    },
    {
      title: 'Đầu bếp',
      location: 'Đà Nẵng',
      quantity: 2,
      description: 'Quản lý trong bếp và nấu ăn cho các công ty được phân công.',
      salary: '15,000,000 - 25,000,000 VNĐ',
      image: '/images/dau-bep.webp',
    },
  ];

  const faqs = [
    {
      question: 'Làm thế nào để ứng tuyển?',
      answer: "Chỉ cần nhấn vào nút 'Ứng tuyển ngay', điền thông tin và gửi hồ sơ của bạn.",
    },
    {
      question: 'Có hỗ trợ đào tạo không?',
      answer: 'Có, chúng tôi cung cấp chương trình đào tạo để đảm bảo bạn thành công trong công việc.',
    },
    {
      question: 'Tôi cần chuẩn bị gì khi phỏng vấn?',
      answer: 'Hãy mang theo CV, giấy tờ tùy thân và một thái độ tích cực.',
    },
  ];

  const showModal = (jobTitle: any) => {
    setSelectedJob(jobTitle);
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    form.resetFields();
  };

  const handleFinish = () => {
    message.success('Hồ sơ của bạn đã được gửi thành công!');
    form.resetFields();
    setIsModalOpen(false);
  };

  return (
    <div className="bg-gradient-to-b from-blue-100 via-white to-blue-50">
      <div className="container mx-auto py-10">
        <div className="text-center">
          <h1 className="mb-6 text-5xl font-semibold text-blue-600">Cơ Hội Nghề Nghiệp Tại An Anh Catering</h1>
          <p className="text-lg text-gray-700">
            Tham gia cùng chúng tôi để xây dựng tương lai bền vững và mang lại bữa ăn ngon đến mọi người!
          </p>
          <img
            src='/images/user/recruitment/bannerTuyenDung.jpg'
            className='mx-auto my-8 w-full rounded-lg shadow-lg'
          />
        </div>

        <div className="my-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {jobList.map((job, index) => (
            <Card
              key={index}
              title={job.title}
              cover={
                <img
                  className='h-64'
                  alt={job.title}
                  src={job.image}
                />
              }
              className="shadow-lg"
              extra={<span className="text-gray-500">{job.location}</span>}
            >
              <p>Số Lượng: {job.quantity}</p>
              <p>Chi tiết công việc: {job.description}</p>
              <p className="mt-2 font-bold text-green-600">Lương: {job.salary}</p>
              <Button
                type="primary"
                className="mt-4 w-full"
                onClick={() => showModal(job.title)}
              >
                Ứng tuyển ngay
              </Button>
            </Card>
          ))}
        </div>
        <div className='my-16 rounded-lg bg-blue-50 py-12 shadow-lg'>
          <h2 className='mb-6 text-center text-3xl font-bold text-blue-700'>Tại sao chọn An Anh Catering?</h2>
          <div className='grid grid-cols-1 gap-6 text-center md:grid-cols-3'>
            <div>
              <img
                src='/images/moi-truong.jpg'
                className='mx-auto mb-4 h-24 w-24 rounded-full'
              />
              <h3 className='text-lg font-bold'>Môi trường chuyên nghiệp</h3>
              <p className='text-gray-600'>Chúng tôi coi trọng sự hợp tác và phát triển cá nhân.</p>
            </div>
            <div>
              <img
                src='/images/chat-luong.jpg'
                className='mx-auto mb-4 h-24 w-24 rounded-full'
              />
              <h3 className='text-lg font-bold'>Chất lượng hàng đầu</h3>
              <p className='text-gray-600'>Cung cấp dịch vụ và sản phẩm đạt chuẩn cao nhất.</p>
            </div>
            <div>
              <img
                src='/images/phat-trien.webp'
                className='mx-auto mb-4 h-24 w-24 rounded-full'
              />
              <h3 className='text-lg font-bold'>Cơ hội phát triển</h3>
              <p className='text-gray-600'>Chúng tôi luôn đầu tư vào sự phát triển nghề nghiệp của bạn.</p>
            </div>
          </div>
        </div>

        <div className="my-16">
          <h2 className="mb-6 text-center text-3xl font-bold text-blue-700">Câu Hỏi Thường Gặp</h2>
          <Collapse accordion>
            {faqs.map((faq, index) => (
              <Panel header={faq.question} key={index}>
                <p>{faq.answer}</p>
              </Panel>
            ))}
          </Collapse>
        </div>
      </div>

      <Modal
        title="Ứng Tuyển Vị Trí"
        open={isModalOpen}
        onCancel={handleCancel}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          initialValues={{
            position: selectedJob,
          }}
        >
          <Form.Item
            label="Họ và tên"
            name="name"
            rules={[{ required: true, message: 'Vui lòng nhập họ và tên!' }]}
          >
            <Input placeholder="Họ và tên" />
          </Form.Item>

          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: 'Vui lòng nhập email!' },
              { type: 'email', message: 'Email không hợp lệ!' },
            ]}
          >
            <Input placeholder="Email" />
          </Form.Item>

          <Form.Item
            label="Số điện thoại"
            name="phone"
            rules={[{ required: true, message: 'Vui lòng nhập số điện thoại!' }]}
          >
            <Input placeholder="Số điện thoại" />
          </Form.Item>

          <Form.Item
            label="Vị trí ứng tuyển"
            name="position"
            rules={[{ required: true, message: 'Vui lòng chọn vị trí ứng tuyển!' }]}
          >
            <Select placeholder="Chọn vị trí ứng tuyển">
              {jobList.map((job, index) => (
                <Option key={index} value={job.title}>
                  {job.title}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="Đôi lời giới thiệu"
            name="introduction"
          >
            <Input.TextArea placeholder="Giới thiệu bản thân" rows={4} />
          </Form.Item>

          <Button type="primary" htmlType="submit" className="w-full">
            Gửi hồ sơ
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
