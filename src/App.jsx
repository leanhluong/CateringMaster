import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './App.css';
import { Home } from './routes/Home';

const router = createBrowserRouter([
	{
		path: '/',
		element: <Home />,
	},
]);

function App() {
	return <RouterProvider router={router} />;
}

export default App;
