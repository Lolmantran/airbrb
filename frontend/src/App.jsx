import { BrowserRouter, Routes, Route, Navigate} from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Register from './pages/Register';
import Navbar from './components/common/Navbar';
import Login from './pages/Login';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import HostedListings from './pages/HostedListings';
import CreateListing from './pages/CreateListing';
import EditListing from './pages/EditListing';
import ListingDetail from './pages/ListingDetail';
import ManageBookings from './pages/ManageBookings';
function App() {

  return (
    <BrowserRouter>
      <AuthProvider>
        <div className='min-h-screen bg-gray-50'>
          <Navbar/>
          <main className='container mx-auto px-4 py-8'>
            <Routes>
              <Route path="/" element={<Dashboard/>}/>
              <Route path="/login" element={<Login/>}/>
              <Route path="/register" element={<Register/>}/>
              <Route path="/listing/:id" element={<ListingDetail />} />
              <Route 
                path="/hosted-listings" 
                element={
                  <ProtectedRoute>
                    <HostedListings />
                  </ProtectedRoute>
                } 
              />
              <Route path="/hosted-listings/:id/bookings" element={
                <ProtectedRoute>
                  <ManageBookings />
                </ProtectedRoute>
              } />
              <Route 
                path="/create-listing" 
                element={
                  <ProtectedRoute>
                    <CreateListing />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/edit-listing/:id" 
                element={
                  <ProtectedRoute>
                    <EditListing />
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
