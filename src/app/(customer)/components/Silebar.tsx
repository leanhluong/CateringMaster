import { Button, Menu } from 'antd';
import {
    MenuOutlined,
    ShoppingCartOutlined,
    ShoppingOutlined,
    HomeOutlined,
    ProfileOutlined,
    UserOutlined,
    SettingOutlined,
    LogoutOutlined,
    SolutionOutlined ,
    MessageOutlined, 
} from '@ant-design/icons';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const listMenu = [
    {
        key: '4',
        icon: <HomeOutlined />,
        url: "#",
        label: <Link href="#">Introduction</Link>,
    },
    {
        key: '1',
        icon: <HomeOutlined />,
        url: "/manage_customer/home",
        label: <Link href="/manage_customer/home">Introduction</Link>,
    },
    {
        key: '2',
        icon: <ShoppingCartOutlined />,
        url: "/manage_customer/order",
        label: <Link href="/manage_customer/order">Đặt hàng</Link>,
    },
    {
        key: '3',
        icon: <ShoppingOutlined />,
        url: "/manage_customer/list-order",
        label: <Link href="/manage_customer/list-order">Đơn hàng</Link>,
    },
    {
        key: '4',
        icon: <ProfileOutlined />,
        url: "/manage_customer/menu",
        label: <Link href="/manage_customer/menu">Thực đơn hàng tuần</Link>,
    },
    {
        key: '5',
        icon: <MenuOutlined />,
        url: "#",
        label: <Link href="#">Thanh Toán</Link>,
    },
    {
        key: '6',
        icon: <MessageOutlined />,
        url: "/manage_customer/messenger",
        label: <Link href="/manage_customer/messenger">Messeges</Link>,
    },
    {
        key: '7',
        icon: <UserOutlined />,
        url: "#",
        label: <Link href="#">Profile</Link>,
    },
    {
        key: '8',
        icon: <SolutionOutlined />,
        url: "#",
        label: <Link href="#">Report</Link>,
    },
    {
        key: '8',
        icon: <SettingOutlined />,
        url: "#",
        label: <Link href="#">Setting</Link>,
    },
    {
        key: '9',
        icon: <LogoutOutlined />,
        url: "#",
        label: <Link href="#">Logout</Link>,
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
                className="flex-grow "
                items={listMenu}
                inlineCollapsed={collapsed}
            />

        </aside>
    );
};

export default Sidebar;
