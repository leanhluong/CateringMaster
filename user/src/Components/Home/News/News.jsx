import React from 'react';
import { Link } from 'react-router-dom';

const IMAGE_SRC = 'https://comchay.maugiaodien.com/wp-content/uploads/2021/06/kg-600x400.png';

export const News = () => {
	return (
		<div className='container mt-5'>
			<div className='row'>
				<div className='col'>
					<Link
						style={{
							width: '100%',
							height: '100%',
							display: 'block',
							color: 'var(--bs-body-color)',
							textDecoration: 'none',
						}}
					>
						<img
							src={IMAGE_SRC}
							style={{ width: '100%' }}
							alt=''
						/>
						<h5 className='fs-4 fw-semibold'>Thưởng thức ngay khô gà sa tế tỏi – Nốt son của “làng” ăn vặt</h5>
						<p>7 Tháng Sáu, 2021</p>
					</Link>
				</div>
				<div className='col'>
					<Link
						style={{
							width: '100%',
							height: '100%',
							display: 'block',
							color: 'var(--bs-body-color)',
							textDecoration: 'none',
						}}
					>
						<img
							src={IMAGE_SRC}
							style={{ width: '100%' }}
							alt=''
						/>
						<h5 className='fs-4 fw-semibold'>Thưởng thức ngay khô gà sa tế tỏi – Nốt son của “làng” ăn vặt</h5>
						<p>7 Tháng Sáu, 2021</p>
					</Link>
				</div>
				<div className='col'>
					<Link
						style={{
							width: '100%',
							height: '100%',
							display: 'block',
							color: 'var(--bs-body-color)',
							textDecoration: 'none',
						}}
					>
						<img
							src={IMAGE_SRC}
							style={{ width: '100%' }}
							alt=''
						/>
						<h5 className='fs-4 fw-semibold'>Thưởng thức ngay khô gà sa tế tỏi – Nốt son của “làng” ăn vặt</h5>
						<p>7 Tháng Sáu, 2021</p>
					</Link>
				</div>
			</div>
		</div>
	);
};
