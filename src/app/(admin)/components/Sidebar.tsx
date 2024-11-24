import { Menu } from 'antd';
import {
    DashboardOutlined,
    UserOutlined,
    MenuOutlined,
    TeamOutlined,
} from '@ant-design/icons';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const listMenu = [
    {
        key: '1',
        icon: <DashboardOutlined />,
        url: "/management/dashboard",
        label: <Link href="/management/dashboard">Thống kê</Link>
    },
    {
        key: '2',
        icon: <UserOutlined />,
        url: "/management/users",
        label: <Link href="/management/users">Quản lí người dùng</Link>,
    },
    {
        key: '3',
        icon: <TeamOutlined />,
        url: "/management/customers",
        label: <Link href="/management/customers">Quản lí khách hàng</Link>,
    },
    {
        key: '4',
        icon: <MenuOutlined />,
        url: "/management/ingredients",
        label: <Link href="/management/ingredients">Quản lí nguyên liệu</Link>,
    },
    {
        key: '5',
        icon: <MenuOutlined />,
        url: "/management/confirms",
        label: <Link href="/management/confirms">Xác nhận nguyên liệu</Link>,
    },
    {
        key: '6',
        icon: <MenuOutlined />,
        url: "/management/blogs",
        label: <Link href="/management/blogs">Quản lí bài viết</Link>,
    },
    {
        key: '7',
        icon: <MenuOutlined />,
        url: "/management/order",
        label: <Link href="/management/order">Quản lí đơn hàng</Link>,
    },
    {
        key: '8',
        icon: <MenuOutlined />,
        url: "/management/contact",
        label: <Link href="/management/contact">Quản lí liên hệ</Link>,
    },
    {
        key: '9',
        icon: <MenuOutlined />,
        url: "/management/feedbacks",
        label: <Link href="/management/feedbacks">Quản lí phản hồi</Link>,
    },

];

const Sidebar = ({ collapsed }: any) => {
    const pathName = usePathname();

    return (
        <aside className="h-screen w-64 text-white fixed flex flex-col border-t-2">
            <Menu
                theme="light"
                mode="inline"
                defaultSelectedKeys={['1']}
                selectedKeys={listMenu?.filter((item) => {
                    return pathName.startsWith(item.url);
                }).map((item) => item.key)}
                className="flex-grow"
                items={listMenu}
                inlineCollapsed={collapsed}
            />

        </aside>
    );
};

export default Sidebar;
