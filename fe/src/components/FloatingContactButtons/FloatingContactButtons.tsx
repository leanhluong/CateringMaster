import { TwitchOutlined, PhoneOutlined, FacebookOutlined } from '@ant-design/icons';
import Link from 'next/link';

export default function FloatingContactButtons() {
  return (
    <div className="fixed right-4 bottom-4 flex flex-col space-y-4">
      {/* <Link href="tel:+1234567890" passHref>
        <div className="group bg-blue-400 rounded-full shadow-lg p-4 flex items-center justify-center hover:scale-110 transition-transform duration-300 cursor-pointer">
          <PhoneOutlined className="text-white text-2xl transition-transform duration-300 group-hover:rotate-12" />
        </div>
      </Link>

      <Link href="#" passHref>
        <div className="group bg-blue-400 rounded-full shadow-lg p-4 flex items-center justify-center hover:scale-110 transition-transform duration-300 cursor-pointer">
          <TwitchOutlined className="text-white text-2xl transition-transform duration-300 group-hover:rotate-12" />
        </div>
      </Link>

      <Link href="#" passHref>
        <div className="animate-pulse-glow group bg-blue-400 rounded-full shadow-lg p-4 flex items-center justify-center hover:scale-110 transition-transform duration-300 cursor-pointer">
          <FacebookOutlined className="text-white text-2xl transition-transform duration-300 group-hover:rotate-12" />
        </div>
      </Link> */}
    </div>
  );
}
