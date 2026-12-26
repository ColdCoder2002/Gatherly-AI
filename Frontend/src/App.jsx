import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Home from './pages/Home.jsx'
import EventDetail from './pages/EventDetail.jsx'
import CreateEvent from './pages/CreateEvent.jsx'
import EditEvent from './pages/EditEvent.jsx'
import MyEvents from './pages/MyEvents.jsx'
import Checkout from './pages/Checkout.jsx'
import PaymentSuccess from './pages/PaymentSuccess.jsx'
import MyTickets from './pages/MyTickets.jsx'
import TicketDetail from './pages/TicketDetail.jsx'
import Register from './pages/Register.jsx'
import Login from './pages/Login.jsx'
import VerifyEmail from './pages/VerifyEmail.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import Pricing from './pages/Pricing.jsx'
import SubscriptionSuccess from './pages/SubscriptionSuccess.jsx'
import NotFound from './pages/NotFound.jsx'
import useAuthStore from './store/authStore.js'

// Loaded only when opened, so visitors never download the scanner or the charts.
const CheckinScanner = lazy(() => import('./pages/CheckinScanner.jsx'))
const Analytics = lazy(() => import('./pages/Analytics.jsx'))

// Each role has a different home screen after login.
function Dashboard() {
  const user = useAuthStore((state) => state.user)
  return <Navigate to={user.role === 'attendee' ? '/my-tickets' : '/my-events'} replace />
}

function App() {
  const loadSession = useAuthStore((state) => state.loadSession)

  useEffect(() => {
    loadSession()
  }, [loadSession])

  return (
    <BrowserRouter>
      <Suspense fallback={<p className="p-10 text-center" role="status">Loading...</p>}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/events/:id" element={<EventDetail />} />

          <Route path="/pricing" element={<Pricing />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/verify-email/:token" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/events/:id/checkout/:ticketTypeId" element={<Checkout />} />
            <Route path="/payment-success" element={<PaymentSuccess />} />
            <Route path="/my-tickets" element={<MyTickets />} />
            <Route path="/tickets/:id" element={<TicketDetail />} />
          </Route>

          <Route element={<ProtectedRoute roles={['organizer', 'admin']} />}>
            <Route path="/subscription-success" element={<SubscriptionSuccess />} />
            <Route path="/my-events" element={<MyEvents />} />
            <Route path="/events/new" element={<CreateEvent />} />
            <Route path="/events/:id/edit" element={<EditEvent />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/events/:id/analytics" element={<Analytics />} />
            <Route path="/events/:id/checkin" element={<CheckinScanner />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App
