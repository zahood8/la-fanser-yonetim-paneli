import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import ProductsPage from './pages/ProductsPage'
import SalesPage from './pages/SalesPage'
import NotesPage from './pages/NotesPage'
import AccountingPage from './pages/AccountingPage'
import ProfitPage from './pages/ProfitPage'
import UsersPage from './pages/UsersPage'
import EmployeeDashboardPage from './pages/EmployeeDashboardPage'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-white">
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/sales" element={<SalesPage />} />
          <Route path="/notes" element={<NotesPage />} />
          <Route path="/accounting" element={<AccountingPage />} />
          <Route path="/profit" element={<ProfitPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/employee" element={<EmployeeDashboardPage />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
