import { Modal } from "antd";

const OrderDetailModal = ({ isModalVisible, handleModalCancel, orderDetails } : any) => {
    return (
        <Modal
            title={<h1 className="text-xl text-center">Chi Tiết Đơn Hàng</h1>}
            open={isModalVisible}
            onCancel={handleModalCancel}
            width={'40%'}
            footer={null} 
        >
            {
            orderDetails ? ( 
                <div className="m-8" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div>
                        <strong>Tên công ty:</strong>
                        <br />
                        <span>{orderDetails.companyName}</span>
                    </div>
                    <div>
                        <strong>Đại diện:</strong> 
                        <br />
                        <span>{orderDetails.representative}</span>
                    </div>
                    <div>
                        <strong>Mã số thuế:</strong> 
                        <br />
                        <span>{orderDetails.taxCode}</span>
                    </div>
                    <div>
                        <strong>Địa chỉ:</strong> 
                        <br />
                        <span>{orderDetails.address}</span>
                    </div>
                    <div>
                        <strong>Suất ăn:</strong> 
                        <br />
                        <span>{orderDetails.session.join(", ")}</span>
                    </div>
                    <div>
                        <strong>Món chính:</strong> 
                        <br />
                        <span>{orderDetails.mainCourse}</span>
                    </div>
                    <div>
                        <strong>Giá suất ăn:</strong> 
                        <br />
                        <span>{orderDetails.mealTypePrice}</span>
                    </div>
                    <div>
                        <strong>Số lượng (30,000 VND):</strong> 
                        <br />
                        <span>{orderDetails.quantity30000}</span>
                    </div>
                    <div>
                        <strong>Số lượng (50,000 VND):</strong> 
                        <br />
                        <span>{orderDetails.quantity50000}</span>
                    </div>
                    <div>
                        <strong>Ghi chú:</strong> 
                        <br />
                        <span>{orderDetails.notes}</span>
                    </div>
                    <div>
                        <strong>Trạng thái:</strong> 
                        <br />
                        <span>{orderDetails.status.join(", ")}</span>
                    </div>
                    <div>
                        <strong>Bếp trưởng:</strong> 
                        <br />
                        <span>{orderDetails.headchef}</span>
                    </div>
                </div>
            ) :
                (
                <div>Không có thông tin đơn hàng để hiển thị.</div> 
                )
            }
        </Modal>
    );
};

export default OrderDetailModal;
