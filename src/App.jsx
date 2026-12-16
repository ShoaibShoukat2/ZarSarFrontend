import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import AdminGuard from './components/AdminGuard'
import Guard from './components/Guard'
import Splash from './pages/Splash'
import Shop from './pages/Shop'
import Join from './pages/Join'
import Signup from './pages/Signup'
import Login from './pages/Login'
import Payment from './pages/Payment'
import Review from './pages/Review'
import Dashboard from './pages/Dashboard'
import WalletPage from './pages/Wallet'
import Sales from './pages/Sales'
import Reorder from './pages/Reorder'
import Tasks from './pages/Tasks'
import Rank from './pages/Rank'
import Reviews from './pages/Reviews'
import About from './pages/About'
import Settings from './pages/Settings'
import Trace from './pages/Trace'
import Profile from './pages/Profile'
import NotFound from './pages/NotFound'
import AdminLayout from './pages/admin/AdminLayout'
import Overview from './pages/admin/Overview'
import Members from './pages/admin/Members'
import Products from './pages/admin/Products'
import Orders from './pages/admin/Orders'
import Dispatch from './pages/admin/Dispatch'
import Payments from './pages/admin/Payments'
import Withdrawals from './pages/admin/Withdrawals'
import Wallets from './pages/admin/Wallets'
import AdminSales from './pages/admin/Sales'
import AdminTasks from './pages/admin/Tasks'
import AdminReviews from './pages/admin/Reviews'
import Inventory from './pages/admin/Inventory'
import Notices from './pages/admin/Notices'
import House from './pages/admin/House'

export default function App() {
  const location = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <Routes>
      <Route path="/" element={<Splash />} />
      <Route path="/shop" element={<Shop />} />
      <Route path="/join/:code" element={<Join />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />
      <Route path="/about" element={<About />} />
      <Route path="/payment" element={<Guard allow={['pending_payment', 'rejected', 'approved']}><Payment /></Guard>} />
      <Route path="/review" element={<Guard allow={['under_review', 'rejected']}><Review /></Guard>} />
      <Route path="/dashboard" element={<Guard allow={['approved']}><Dashboard /></Guard>} />
      <Route path="/wallet" element={<Guard allow={['approved']}><WalletPage /></Guard>} />
      <Route path="/sales" element={<Guard allow={['approved']}><Sales /></Guard>} />
      <Route path="/reorder" element={<Guard allow={['approved']}><Reorder /></Guard>} />
      <Route path="/tasks" element={<Guard allow={['approved']}><Tasks /></Guard>} />
      <Route path="/rank" element={<Guard allow={['approved']}><Rank /></Guard>} />
      <Route path="/reviews" element={<Guard allow={['approved']}><Reviews /></Guard>} />
      <Route path="/settings" element={<Guard><Settings /></Guard>} />
      <Route path="/trace" element={<Guard><Trace /></Guard>} />
      <Route path="/profile" element={<Guard><Profile /></Guard>} />
      <Route path="/admin" element={<AdminGuard><AdminLayout /></AdminGuard>}>
        <Route index element={<Overview />} />
        <Route path="members" element={<Members />} />
        <Route path="products" element={<Products />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="dispatch" element={<Dispatch />} />
        <Route path="orders" element={<Orders />} />
        <Route path="payments" element={<Payments />} />
        <Route path="withdrawals" element={<Withdrawals />} />
        <Route path="wallets" element={<Wallets />} />
        <Route path="sales" element={<AdminSales />} />
        <Route path="tasks" element={<AdminTasks />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="notices" element={<Notices />} />
        <Route path="house" element={<House />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
