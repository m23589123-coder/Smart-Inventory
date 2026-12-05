import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import ProductFormPage from './pages/ProductFormPage'
import StockMovements from './pages/StockMovements'
import Sales from './pages/Sales'
import Purchases from './pages/Purchases'
import Returns from './pages/Returns'
import Expiry from './pages/Expiry'
import Audit from './pages/Audit'
import Alerts from './pages/Alerts'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import NotFound from './pages/NotFound'

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <Dashboard /> },
      { path: '/products', element: <Products /> },
      { path: '/products/new', element: <ProductFormPage /> },
      { path: '/products/:id/edit', element: <ProductFormPage /> },
      { path: '/movements', element: <StockMovements /> },
      { path: '/sales', element: <Sales /> },
      { path: '/purchases', element: <Purchases /> },
      { path: '/returns', element: <Returns /> },
      { path: '/expiry', element: <Expiry /> },
      { path: '/audit', element: <Audit /> },
      { path: '/alerts', element: <Alerts /> },
      { path: '/reports', element: <Reports /> },
      { path: '/settings', element: <Settings /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
