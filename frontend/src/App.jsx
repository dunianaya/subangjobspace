import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import HomeFeed from './pages/HomeFeed';
import JobList from './pages/Jobs/JobList';
import JobDetail from './pages/Jobs/JobDetail';
import JobPostCreate from './pages/Jobs/JobPostCreate';
import CompanyJobManage from './pages/Jobs/CompanyJobManage';
import CVGenerator from './pages/CVGenerator/CVGenerator';
import UserSearch from './pages/Users/UserSearch';
import UserProfile from './pages/Profile/UserProfile';
import CompanyProfile from './pages/Profile/CompanyProfile';
import MyApplications from './pages/Applications/MyApplications';
import AdminDashboard from './pages/Admin/AdminDashboard';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';

function App() {
  const { user, isAuthenticated, isUser, isCompany, isAdmin, loading } = useAuth();
  const [activePage, setActivePage] = useState('feed');
  const [selectedJob, setSelectedJob] = useState(null);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Memuat Subang Job Space...</p>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'feed':
        return <HomeFeed setActivePage={setActivePage} setSelectedJob={setSelectedJob} />;
      case 'jobs':
        return <JobList setActivePage={setActivePage} setSelectedJob={setSelectedJob} />;
      case 'job-detail':
        return <JobDetail job={selectedJob} setActivePage={setActivePage} />;
      case 'users':
        return <UserSearch setActivePage={setActivePage} setSelectedJob={setSelectedJob} />;
      case 'create-job':
        return isCompany || isAdmin ? (
          <JobPostCreate setActivePage={setActivePage} setSelectedJob={setSelectedJob} />
        ) : (
          <HomeFeed setActivePage={setActivePage} setSelectedJob={setSelectedJob} />
        );
      case 'company-jobs':
        return isCompany || isAdmin ? (
          <CompanyJobManage setActivePage={setActivePage} setSelectedJob={setSelectedJob} />
        ) : (
          <HomeFeed setActivePage={setActivePage} setSelectedJob={setSelectedJob} />
        );
      case 'cv-generator':
        return <CVGenerator setActivePage={setActivePage} />;
      case 'profile':
        return isAuthenticated ? (
          <UserProfile setActivePage={setActivePage} />
        ) : (
          <Login setActivePage={setActivePage} />
        );
      case 'company-profile':
        return isCompany || isAdmin ? (
          <CompanyProfile setActivePage={setActivePage} setSelectedJob={setSelectedJob} />
        ) : (
          <Login setActivePage={setActivePage} />
        );
      case 'my-applications':
        return isAuthenticated ? (
          <MyApplications setActivePage={setActivePage} setSelectedJob={setSelectedJob} />
        ) : (
          <Login setActivePage={setActivePage} />
        );
      case 'admin-dashboard':
        return isAdmin ? (
          <AdminDashboard setActivePage={setActivePage} />
        ) : (
          <HomeFeed setActivePage={setActivePage} setSelectedJob={setSelectedJob} />
        );
      case 'login':
        return <Login setActivePage={setActivePage} />;
      case 'register':
        return <Register setActivePage={setActivePage} />;
      default:
        return <HomeFeed setActivePage={setActivePage} setSelectedJob={setSelectedJob} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">
      <Navbar activePage={activePage} setActivePage={setActivePage} />
      <main className="flex-1">{renderPage()}</main>
      <Footer setActivePage={setActivePage} />
    </div>
  );
}

export default App;

