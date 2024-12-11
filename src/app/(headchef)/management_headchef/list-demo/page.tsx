'use client'
import { Table, Button, Collapse, Checkbox, Input } from 'antd';
const { Panel } = Collapse;

const ingredientsData = [
  { key: '1', ingredient: 'Gạo', unit: 'kg', total: 20, dishes: 'Cơm gà xối mỡ, Cơm chiên dương châu' },
  { key: '2', ingredient: 'Gà', unit: 'kg', total: 15, dishes: 'Cơm gà xối mỡ, Gà kho sả ớt' },
  { key: '3', ingredient: 'Dầu ăn', unit: 'lít', total: 3, dishes: 'Cơm gà xối mỡ, Cá chiên giòn' },
];

const bomDetails = [
  {
    dish: 'Cơm gà xối mỡ',
    ingredients: [
      { key: '1', name: 'Gạo', quantity: '200', unit: 'g' },
      { key: '2', name: 'Gà', quantity: '150', unit: 'g' },
      { key: '3', name: 'Dầu ăn', quantity: '20', unit: 'ml' },
    ],
  },
];

export default function IngredientSummary() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Tổng Hợp và Kiểm Tra Nguyên Liệu</h1>
      <Table
        dataSource={ingredientsData}
        columns={[
          { title: 'Nguyên Liệu', dataIndex: 'ingredient', key: 'ingredient' },
          { title: 'Đơn Vị', dataIndex: 'unit', key: 'unit' },
          { title: 'Tổng Số Lượng', dataIndex: 'total', key: 'total' },
          { title: 'Món Ăn Liên Quan', dataIndex: 'dishes', key: 'dishes' },
        ]}
        pagination={false}
      />

      <h2 className="text-xl font-semibold mt-6 mb-2">Chi Tiết BOM</h2>
      <Collapse>
        {bomDetails.map((bom) => (
          <Panel header={bom.dish} key={bom.dish}>
            <Table
              dataSource={bom.ingredients}
              columns={[
                { title: 'Nguyên Liệu', dataIndex: 'name', key: 'name' },
                { title: 'Số Lượng', dataIndex: 'quantity', key: 'quantity' },
                { title: 'Đơn Vị', dataIndex: 'unit', key: 'unit' },
                { title: 'Đã Kiểm Tra', dataIndex: 'checked', key: 'checked', render: () => <Checkbox /> },
              ]}
              pagination={false}
            />
          </Panel>
        ))}
      </Collapse>

      <div className="mt-4">
        <Input.TextArea placeholder="Ghi chú thêm..." rows={3} className="mb-2" />
        <Button type="primary">Xác Nhận Tổng Hợp</Button>
      </div>
    </div>
  );
}
