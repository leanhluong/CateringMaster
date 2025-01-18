'use client'
import { useEffect, useState } from "react"
import { CustomerInforInterface, DataMenuInterface, MenuItemInterface } from "./interfaces"
import axiosInstance from "@/api/axiosInstance";
import { Button, Col, DatePicker, Form, Input, message, Row, Select, Spin } from "antd";
import { AddMenuItemStyled, TitleStyled } from "./styled";
import dayjs, { Dayjs } from "dayjs"

// export const disabledBeforeDate = (current: Dayjs | null): boolean => {
//     return !!current && current <= dayjs().startOf("day");
// };

const AddMenu = () => {
    const [date, setDate] = useState(dayjs());
    const [loading, setLoading] = useState<boolean>(false)
    const [customerInfor, setCustomerInfor] = useState<CustomerInforInterface>()
    const [form] = Form.useForm()
    const [price, setPrice] = useState<number>(0)
    const [quantity, setQuantity] = useState<number>(0)
    const [menuItems, setMenuItems] = useState<MenuItemInterface[]>([]);
    const [dataMenu, setDataMenu] = useState<DataMenuInterface[]>([])

    const getDetailCustomer = async () => {
        try {
            setLoading(true)
            const res = await axiosInstance.get("/Customer/DetailCustomer")
            if (!!res?.data?.isError) return
            setCustomerInfor(res?.data?.object)
        } finally {
            setLoading(false)
        }
    }

    const getMenuItem = async () => {
        try {
            setLoading(true);
            const listDish = [] as any[]; // Changed to const
            const resMenu = await axiosInstance.get("/Menu/GetDishCateByMenuType?MenuCateID=18");
            if (!!resMenu?.data?.isError) return;
            resMenu?.data?.object?.forEach((i: any) => {
                listDish.push(axiosInstance.get(`/Menu/GetListMenuItem?CategoryID=${i?.dishCategoryID}`));
            });
            const result = await Promise.all(listDish);
            setMenuItems(
                resMenu?.data?.object?.map((i: any, idx: number) => ({
                    ...i,
                    listDish: result[idx]?.data?.object,
                }))
            );
        } finally {
            setLoading(false);
        }
    };

    const handleChangeDataMenu = (dishCategoryID: string, dishID: string) => {
        const copyDataMenu = [...dataMenu]
        const index = copyDataMenu.findIndex(i => +i.dishCategoryID === +dishCategoryID)
        console.log("index", index);

        if (index === -1) {
            copyDataMenu.push({
                dishCategoryID,
                dishID
            })
        } else {
            copyDataMenu.splice(index, 1, {
                dishCategoryID,
                dishID
            })
        }
        setDataMenu(copyDataMenu)
    }

    const handleSubmit = async () => {
        try {
            setLoading(true)
            const values = await form.validateFields()
            const body = {
                address: customerInfor?.address,
                phoneNumber: customerInfor?.phoneNumber,
                orderdate: values?.orderdate,
                quantity: values?.quantity,
                price: values?.price,
                note: values?.note,
                menuItems: dataMenu
            }
            const res = await axiosInstance.post("/Order/CreateOrder", body)
            if (res?.data?.statusCode === 200) {
                message.success("Tạo đơn hàng thành công")
                form.resetFields();
                setPrice(0);
                setQuantity(0);
                setDataMenu([]);
            } else {
                message.error(res?.data?.object);
            }
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        getDetailCustomer()
        getMenuItem()
    }, [])

    return (
        <Spin spinning={loading}>
            <Form form={form}>
                <Row gutter={[8, 8]} className="p-12">
                    <Col span={8}>
                        <AddMenuItemStyled>
                            <TitleStyled>Thông tin khách hàng</TitleStyled>
                            <div className="flex items-center mb-3">
                                <div className="w-36 font-semibold">Khách hàng</div>
                                <div className="flex-1 text-left">{customerInfor?.companyName}</div>
                            </div>
                            <div className="flex items-center mb-3">
                                <div className="w-36 font-semibold">Người đại diện</div>
                                <div className="flex-1 text-left">{customerInfor?.representFullName}</div>
                            </div>
                            <div className="flex items-center mb-3">
                                <div className="w-36 font-semibold">Địa chỉ</div>
                                <div className="flex-1 text-left">{customerInfor?.address}</div>
                            </div>
                            <div className="flex items-center">
                                <div className="w-36 font-semibold">Số điện thoại</div>
                                <div className="flex-1 text-left">{customerInfor?.phoneNumber}</div>
                            </div>
                        </AddMenuItemStyled>
                    </Col>
                    <Col span={16}>
                        <AddMenuItemStyled>
                            <TitleStyled> Tạo đơn hàng</TitleStyled>
                            <Row gutter={[8, 8]}>
                                <Col span={12}>
                                    <Form.Item
                                        name="orderdate"
                                        label="Ngày nhận"
                                        rules={[
                                            { required: true, message: "Thông tin không được để trống" }
                                        ]}
                                    >
                                        <DatePicker
                                            showTime={{ format: 'HH:mm' }}
                                            format="DD/MM/YYYY HH:mm"
                                            placeholder="Chọn ngày giờ"
                                            onChange={(newDate) => setDate(dayjs(newDate).add(7, 'hour'))}
                                            style={{
                                                width: "100%"
                                            }}
                                        />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item
                                        label="Giá (1 suất)"
                                        name="price"
                                        rules={[{ required: true, message: "Vui lòng nhập giá" }]}
                                        style={{ flex: 1 }}
                                    >
                                        <Input
                                            type="number"
                                            placeholder="Nhập giá"
                                            onChange={e => setPrice(+e.target.value)}
                                        />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item
                                        label="Số lượng"
                                        name="quantity"
                                        rules={[
                                            { required: true, message: "Vui lòng nhập số lượng" },
                                            ({ getFieldValue }) => ({
                                                validator(_, value) {
                                                  if (!value || value >= 10) {
                                                    return Promise.resolve();
                                                  }
                                                  return Promise.reject(new Error("Số lượng phải lớn hơn 10"));
                                                },
                                            }),
                                        ]}
                                        style={{ flex: 1 }}
                                    >
                                        <Input
                                            type="number"
                                            placeholder="Nhập số lượng"
                                            onChange={e => setQuantity(+e.target.value)}
                                        />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item label="Tổng tiền">
                                        <Input
                                            readOnly
                                            value={quantity * price}
                                        />
                                    </Form.Item>
                                </Col>
                                <Col span={24}>
                                    <div className="font-semibold">Thực đơn</div>
                                    <div className="pl-12">
                                        {
                                            menuItems.map((item: MenuItemInterface, idx: number) => (
                                                <Row gutter={[8, 8]} key={idx} className="mb-2">
                                                    <Col span={4}>{item?.dishCategoryName}</Col>
                                                    <Col span={20}>
                                                        <Form.Item
                                                            name={`dish_${idx}`}
                                                            rules={[{ required: true, message: "Thông tin không được bỏ trống" }]}
                                                        >
                                                            <Select
                                                                style={{ width: "80%" }}
                                                                placeholder="Chọn món ăn"
                                                                onChange={e => handleChangeDataMenu(item?.dishCategoryID, e)}
                                                            >
                                                                {
                                                                    item?.listDish?.map((d: any) => (
                                                                        <Select.Option key={d?.dishID}>{d?.name}</Select.Option>
                                                                    ))
                                                                }
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                </Row>
                                            ))
                                        }
                                    </div>
                                </Col>
                                <Col span={24}>
                                    <Form.Item name="note">
                                        <Input.TextArea placeholder="Ghi chú" style={{ width: '100%' }} />
                                    </Form.Item>
                                </Col>
                                <Col span={24}>
                                    <Button
                                        type="primary"
                                        size="large"
                                        onClick={() => handleSubmit()}
                                    >
                                        Gửi
                                    </Button>
                                </Col>
                            </Row>
                        </AddMenuItemStyled>
                    </Col>
                </Row>
            </Form>
        </Spin>
    );
};
export default AddMenu;