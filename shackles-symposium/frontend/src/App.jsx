import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Header from './components/common/Header';
import Footer from './components/common/Footer';
import Home from './pages/Home';
import Events from './pages/Events/Events';
import Technical from './pages/Events/Technical';
import NonTechnical from './pages/Events/NonTechnical';
import Special from './pages/Events/Special';
import Workshop from './pages/Workshop';
import Accommodation from './pages/Accommodation';
import Team from './pages/Team';
import Contact from './pages/Contact';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Profile from './pages/Auth/Profile';
import ForgotPassword from './pages/Auth/ForgotPassword';
import ResetPassword from './pages/Auth/ResetPassword';
import TermsAndConditions from './pages/TermsAndConditions';
import AdminDashboard from './pages/Admin/AdminDashboard';
import EventManagement from './pages/Admin/EventManagement';
import EventRegistrations from './pages/Admin/EventRegistrations';
import UserManagement from './pages/Admin/UserManagement';
import PaymentVerification from './pages/Admin/PaymentVerification';
import AdminAccommodations from './pages/Admin/AdminAccommodations';
import ContactMessages from './pages/Admin/ContactMessages';
import QRScannerPage from './pages/Admin/QRScannerPage';
import EventCheckIn from './pages/Admin/EventCheckIn';
import KitDistribution from './pages/Admin/KitDistribution';
import PrivateRoute from './components/PrivateRoute';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app">
          <Header />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/events" element={<Events />} />
              <Route path="/events/technical" element={<Technical />} />
              <Route path="/events/non-technical" element={<NonTechnical />} />
              <Route path="/events/special" element={<Special />} />
              <Route path="/workshops" element={<Workshop />} />
              <Route path="/accommodation" element={<Accommodation />} />
              <Route path="/team" element={<Team />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />
              <Route path="/profile" element={
                <PrivateRoute userOnly>
                  <Profile />
                </PrivateRoute>
              } />
              <Route path="/admin" element={
                <PrivateRoute adminOnly>
                  <AdminDashboard />
                </PrivateRoute>
              } />
              <Route path="/admin/events" element={
                <PrivateRoute adminOnly>
                  <EventManagement />
                </PrivateRoute>
              } />
              <Route path="/admin/registrations" element={
                <PrivateRoute adminOnly>
                  <EventRegistrations />
                </PrivateRoute>
              } />
              <Route path="/admin/users" element={
                <PrivateRoute adminOnly>
                  <UserManagement />
                </PrivateRoute>
              } />
              <Route path="/admin/payments" element={
                <PrivateRoute adminOnly>
                  <PaymentVerification />
                </PrivateRoute>
              } />
              <Route path="/admin/accommodations" element={
                <PrivateRoute adminOnly>
                  <AdminAccommodations />
                </PrivateRoute>
              } />
              <Route path="/admin/messages" element={
                <PrivateRoute adminOnly>
                  <ContactMessages />
                </PrivateRoute>
              } />
              <Route path="/admin/scanner" element={
                <PrivateRoute adminOnly>
                  <QRScannerPage />
                </PrivateRoute>
              } />
              <Route path="/admin/event-checkin/:eventId" element={
                <PrivateRoute adminOnly>
                  <EventCheckIn />
                </PrivateRoute>
              } />
              <Route path="/admin/kit-distribution" element={
                <PrivateRoute adminOnly>
                  <KitDistribution />
                </PrivateRoute>
              } />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
