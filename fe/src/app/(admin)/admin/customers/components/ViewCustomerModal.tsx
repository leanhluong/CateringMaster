import axiosInstance from "@/api/axiosInstance";
import { ListKey } from "@/components/Customer/ListOrder";
import { DatePicker, Modal, Table, Input } from "antd"
import { getCookie } from "cookies-next";
import dayjs from "dayjs";
import { useEffect, useState } from "react";

export interface MealShift {
  mealShiftID: string;
  mealCateID: number;
  menuGroupID: number;
  mealCateName: string;
  estimatedQuantity: number;
  price: number;
  notes: any;
  menuCateList: string[];
}

const ViewCustomerModal = ({ isVisible, onClose, idCustomerEdit, onUpdate }: any) => {
  const { RangePicker } = DatePicker;
  const [data, setData] = useState<MealShift[]>([]);
  const [contract, setContract] = useState<any>();
  const [startDate, setStartDate] = useState<any>();
  const [endDate, setEndDate] = useState<any>();
  const [contractID, setContractID] = useState<string | undefined>();
  const [key, setKey] = useState<ListKey[]>([]);
  const [statusDescription, setStatusDescription] = useState<string>();

  const getDetailMealShift = async () => {
    try {
      const response = await axiosInstance.get('MealShift/GetDetailMealShift', {
        params: {
          CustomerID: idCustomerEdit,
        },
      });

      const mealData = response?.data?.object || {};
      const mealShifts = mealData?.mealShift || [];

      setData(mealShifts);
      setContractID(mealData?.contractID);
      setStartDate(mealData?.startDate);
      setEndDate(mealData?.endDate);
      setContract(mealData);
      setStatusDescription(key.find((k) => k.codeValue === mealData?.status)?.description || 'Không xác định')
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };
  const getSystemKey = async () => {
		try {
			const res = await axiosInstance.get<any, any>('Common/GetSystemKey', {
				params: {
					key: 'CONTRACT_STATUS',
				},
			});
			if (!!res?.isError) return;
			setKey(res?.data?.object);
		} finally {
		}
	};

  useEffect(() => {
    getSystemKey();
    if (idCustomerEdit) {
      getDetailMealShift();
    }
  }, [idCustomerEdit])
  const columns = [
    {
      title: 'Ca ăn',
      dataIndex: 'mealCateName',
      key: 'mealCateName',
    },
    {
      title: 'Số lượng',
      dataIndex: 'estimatedQuantity',
      key: 'estimatedQuantity',
    },
    {
      title: 'Giá',
      dataIndex: 'price',
      key: 'price',
    },
  ];
  return (
    <Modal
      title='Thông tin ca ăn theo hợp đồng'
      open={isVisible}
      onCancel={onClose}
      width={800}
      footer={null}
      destroyOnClose
    >
      <div>
        <div className='py-2' style={{ display: 'flex', gap: '8px', flex: '2' }}>
          <div style={{ width: '16%' }}>Tên công ty:</div>
          <Input style={{ width: '50%' }} value={contract?.companyName} />
        </div>
        <div className='py-2' style={{ display: 'flex', gap: '8px', flex: '2' }}>
          <div style={{ width: '16%' }}>Mã khách hàng:</div>
          <Input style={{ width: '20%' }} value={contract?.customerCode} />
        </div>
        <div className='py-2' style={{ display: 'flex', gap: '8px', flex: '2' }}>
          <div style={{ width: '16%' }}>Địa chỉ:</div>
          <Input style={{ width: '70%' }} value={contract?.address} />
        </div>
        <div className='py-2' style={{ display: 'flex', gap: '8px', flex: '2' }}>
          <div style={{ width: '16%' }}>Email:</div>
          <Input style={{ width: '35%' }} value={contract?.email} />
        </div>
        <div className='py-2' style={{ display: 'flex', gap: '8px', flex: '2' }}>
          <div style={{ width: '16%' }}>Số điện thoại:</div>
          <Input style={{ width: '20%' }} value={contract?.phone} />
        </div>
        <div className='py-2' style={{ display: 'flex', gap: '8px', flex: '2' }}>
          <div style={{ width: '16%' }}>Mã hợp đồng:</div>
          <Input style={{ width: '20%' }} value={contract?.contractCode} />
          <div className="ml-12" style={{ width: '20%' }}>Trạng thái hợp đồng:</div>
          <Input style={{ width: '20%' }} value={statusDescription} />
        </div>
        <div className='py-2' style={{ display: 'flex', gap: '8px', flex: '2' }}>
          <div style={{ width: '16%' }}>Thời hạn hợp đồng:</div>
          <RangePicker
            value={startDate && endDate ? [dayjs(startDate), dayjs(endDate)] : undefined}
            format={'DD/MM/YYYY'}
            onChange={(dates) => {
              if (dates) {
                setStartDate(dates[0]?.toISOString());
                setEndDate(dates[1]?.toISOString());
              }
            }}
          />
        </div>
      </div>

      <Table
        columns={columns}
        dataSource={data}
        rowKey='mealShiftID'
        pagination={false}
        bordered
        className='rounded-lg shadow-md'
        scroll={{ x: 'max-content' }}
        summary={(pageData) => (
          <Table.Summary fixed>
            <Table.Summary.Row>
              <Table.Summary.Cell
                index={0}
                colSpan={2}
              >
                Tổng cộng giá tiền ước tính:
              </Table.Summary.Cell>
              <Table.Summary.Cell index={1}>
                {data?.reduce((acc, item) => acc + item.price * item.estimatedQuantity, 0).toLocaleString()}{' '}
                VND
              </Table.Summary.Cell>
            </Table.Summary.Row>
          </Table.Summary>
        )}
      />
    </Modal>
  )
}

export default ViewCustomerModal;