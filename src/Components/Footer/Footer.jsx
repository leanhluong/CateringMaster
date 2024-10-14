import React from 'react';
import { Link } from 'react-router-dom';
import { ContactItem } from './ContactItem/ContactItem';
import styles from './footer.module.scss';

const CONTACT_DETAILS_1 = [
	{ icon: <i class='bi bi-geo-alt-fill'></i>, text: 'Tòa nhà Hei Số 1 Ngụy Như Kon Tum, Thanh Xuân, Hà Nội.' },
	{ icon: <i class='bi bi-telephone-fill'></i>, text: '(024)33.734.555 - 0962.247.555' },
	{ icon: <i class='bi bi-envelope'></i>, text: 'infotranganpalace@gmail.com' },
	{ icon: <i class='bi bi-globe'></i>, text: 'www.tranganpalace.vn' },
];

const CONTACT_DETAILS_2 = [
	{ icon: <i class='bi bi-geo-alt-fill'></i>, text: 'Tràng An Palace461 Nguyễn Khang, Cầu Giấy, Hà Nội.' },
	{ icon: <i class='bi bi-telephone-fill'></i>, text: ' (024)37.666.555 ' },
];

export const Footer = () => {
	return (
		<footer className={styles['footer-wrapper']}>
			<div className='container '>
				<div className='common-info'>
					<div className='row'>
						<div className='col about'>
							<p className='title'>Ve chung toi</p>
							<div className='description'>
								Với thông điệp "Enjoy Happy Time" - Tràng An Catering là lựa chọn hoàn hảo cho bữa tiệc của gia đình bạn
								để tận hưởng hạnh phúc trọn vẹn.
							</div>
							<div className='socials'>
								<Link>
									<i class='bi bi-facebook'></i>
								</Link>
								<Link>
									<i class='bi bi-instagram'></i>
								</Link>
								<Link>
									<i class='bi bi-tiktok'></i>
								</Link>
							</div>
						</div>

						<div className='col-6 contact'>
							<p className='title'>Liên hệ</p>
							<p className='company-name'>Công ty TNHH TỔ CHỨC SỰ KIỆN PHÚC LỘC </p>

							<div className='contact-detail row'>
								<div className='col'>
									{CONTACT_DETAILS_1.map((item) => (
										<ContactItem
											renderIcon={() => item.icon}
											text={item.text}
										/>
									))}
								</div>
								<div className='col'>
									{CONTACT_DETAILS_2.map((item) => (
										<ContactItem
											renderIcon={() => item.icon}
											text={item.text}
										/>
									))}
								</div>
							</div>
						</div>

						<div className='col policy'>
							<p className='title'>Chính sách</p>
							<div className='detail'>
								<div>
									<Link to={'/'}>Chính sách bảo mật</Link>
								</div>
								<div>
									<Link to={'/'}>Điều khoản thỏa thuận</Link>
								</div>
								<div>
									<Link to={'/'}>Quy chế hoạt động</Link>
								</div>
								<div>
									<Link to={'/'}>Cơ chế giải quyết khiếu nại</Link>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
			<div className='copy-right'>
				<div className='container'>
					<p>
						Copyright 2024 © <span>Tràng An Catering - Đặt Cỗ Tại Nhà 24h</span>
					</p>
				</div>
			</div>
		</footer>
	);
};
