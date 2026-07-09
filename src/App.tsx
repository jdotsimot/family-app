import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { useApp } from './context/AppContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Calendar from './pages/Calendar';
import Tasks from './pages/Tasks';
import Messages from './pages/Messages';
import Bills from './pages/Bills';
import Groceries from './pages/Groceries';
import MealPlanner from './pages/MealPlanner';
import Rewards from './pages/Rewards';
import Settings from './pages/Settings';

const App: React.FC = () => {
  const { loading } = useApp();

  if (loading) {
    return (
      <div className="loading-spinner" style={{ minHeight: '100vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/bills" element={<Bills />} />
        <Route path="/groceries" element={<Groceries />} />
        <Route path="/meals" element={<MealPlanner />} />
        <Route path="/rewards" element={<Rewards />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Layout>
  );
};

export default App;
