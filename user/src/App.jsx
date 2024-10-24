import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './App.css';
import AppLayout from './Components/AppLayout/AppLayout';
import { Home } from './pages/Home/Home';

const router = createBrowserRouter([
	{
		path: '/',
		element: (
			<AppLayout>
				<Home />
			</AppLayout>
		),
	},
]);

function App() {
	return <RouterProvider router={router} />;
}

export default App;
