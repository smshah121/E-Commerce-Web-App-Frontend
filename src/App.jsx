
import { Route, Routes } from 'react-router-dom'


import Signup from './pages/Signup'
import { ToastContainer } from 'react-toastify';
import SellerDashboard from './component/seller/SellerDashboard'
import CustomerDashboard from './component/customer/CustomerDashboard'
import MyOrders from './component/customer/MyOrders'
import MyProfile from './component/seller/MyProfile'
import HomePage from './component/customer/HomePage'
import Login from './pages/Login'
import MyCart from './component/customer/AddtoCart'
import AddToCart from './component/customer/AddtoCart'
import ProductDetail from './component/customer/ProductDetail'
import CheckoutPage from './component/customer/CheckOut'
import OrderDetail from './component/customer/OrderDetail'
import PaymentSuccessPage from './component/customer/PaymentSuccess'
import BecomeSeller from "./component/customer/BecomeSeller"
import AdminDashboard from "./component/admin/AdminDashboard"
import OAuthSuccess from './pages/OAuthSuccess'
import StorePage from './component/customer/StorePage'
import 'react-toastify/dist/ReactToastify.css'
import CategoryPage from './component/customer/CategoryPage';
import WholesaleProductDetail from './component/seller/WholesaleProductDetail';
function App() {
  

  return (
    <>
  
   <Routes>
    <Route path='/' element={<HomePage/>}/>
    <Route path='/login' element={<Login/>}/>
    <Route path='/signup' element={<Signup/>}/>
    <Route path='/seller-dashboard'element={<SellerDashboard/>}/>
    <Route path='customer-dashboard' element={<CustomerDashboard/>}/>
    <Route path='my-orders' element={<MyOrders/>}/>
    <Route path='my-profile' element={<MyProfile/>}/>
    <Route path='my-cart' element={<AddToCart cart={[]} updateQuantity={() => {}} />} />
    <Route path="/product/:productId" element={<ProductDetail/>} />
    <Route path="/checkout" element={<CheckoutPage/>} />
    <Route path="/my-orders/:orderId" element={<OrderDetail/>} />
    <Route path="/payment-success" element={<PaymentSuccessPage />} />
    <Route path="/payment-success/*" element={<PaymentSuccessPage />} />
    <Route path="/become-seller" element={<BecomeSeller/>}/>
    <Route path="/admin-dashboard" element={<AdminDashboard/>}/>
     <Route path="/oauth-success" element={<OAuthSuccess/>} />
     <Route
  path="/category/:categoryName"
  element={<CategoryPage />}
/>
<Route
  path="/wholesale/product/:productId"
  element={<WholesaleProductDetail/>}
/>
        <Route path="/oauth-success/*" element={<OAuthSuccess/>} />
        <Route
  path="/store/:sellerId"
  element={<StorePage/>}
/>
   </Routes>
   <ToastContainer 
        position="top-center" 
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored" 
      />
        </>
   
  )
}

export default App
