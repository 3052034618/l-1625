import React, { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Spin } from 'antd';
import AdminLayout from '@/components/Layout/AdminLayout';
import { useAuthStore } from '@/store/authStore';
import type { UserRole } from '@/types';

const Loading: React.FC = () => (
  <div className="flex items-center justify-center min-h-[400px]">
    <Spin size="large" />
  </div>
);

const Login = lazy(() => import('@/pages/Login'));
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const EmployeeList = lazy(() => import('@/pages/employees/EmployeeList'));
const BirthdayList = lazy(() => import('@/pages/birthdays/BirthdayList'));
const GiftList = lazy(() => import('@/pages/gifts/GiftList'));
const OrderList = lazy(() => import('@/pages/orders/OrderList'));
const MyOrders = lazy(() => import('@/pages/orders/MyOrders'));
const BudgetList = lazy(() => import('@/pages/budgets/BudgetList'));
const ReportPage = lazy(() => import('@/pages/reports/ReportPage'));
const Profile = lazy(() => import('@/pages/Profile'));
const Settings = lazy(() => import('@/pages/Settings'));
const NotFound = lazy(() => import('@/pages/NotFound'));

interface RouteConfig {
  path: string;
  element: React.ReactNode;
  roles?: UserRole[];
  layout?: boolean;
}

const protectedRoutes: RouteConfig[] = [
  {
    path: '/dashboard',
    element: <Dashboard />,
    roles: ['admin', 'manager', 'employee'],
    layout: true,
  },
  {
    path: '/employees',
    element: <EmployeeList />,
    roles: ['admin', 'manager'],
    layout: true,
  },
  {
    path: '/birthdays',
    element: <BirthdayList />,
    roles: ['admin', 'manager', 'employee'],
    layout: true,
  },
  {
    path: '/gifts',
    element: <GiftList />,
    roles: ['admin', 'manager'],
    layout: true,
  },
  {
    path: '/orders',
    element: <OrderList />,
    roles: ['admin', 'manager'],
    layout: true,
  },
  {
    path: '/my-orders',
    element: <MyOrders />,
    roles: ['employee'],
    layout: true,
  },
  {
    path: '/budgets',
    element: <BudgetList />,
    roles: ['admin', 'manager'],
    layout: true,
  },
  {
    path: '/reports',
    element: <ReportPage />,
    roles: ['admin', 'manager'],
    layout: true,
  },
  {
    path: '/profile',
    element: <Profile />,
    roles: ['admin', 'manager', 'employee'],
    layout: true,
  },
  {
    path: '/settings',
    element: <Settings />,
    roles: ['admin', 'manager', 'employee'],
    layout: true,
  },
];

interface RequireAuthProps {
  children: React.ReactNode;
  roles?: UserRole[];
}

const RequireAuth: React.FC<RequireAuthProps> = ({ children, roles }) => {
  const { isAuthenticated, user, loading, fetchCurrentUser } = useAuthStore();
  const location = useLocation();

  useEffect(() => {
    if (isAuthenticated && !user && !loading) {
      fetchCurrentUser().catch(() => {});
    }
  }, [isAuthenticated, user, loading, fetchCurrentUser]);

  if (loading) {
    return <Loading />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to="/403" replace />;
  }

  return <>{children}</>;
};

const Forbidden: React.FC = () => (
  <div className="flex flex-col items-center justify-center min-h-screen">
    <div className="text-6xl mb-4">🚫</div>
    <h1 className="text-2xl font-bold text-gray-800 mb-2">403 - 无权限访问</h1>
    <p className="text-gray-500 mb-4">您没有权限访问此页面，请联系管理员</p>
    <button
      onClick={() => (window.location.href = '/dashboard')}
      className="px-4 py-2 bg-[#FF6B35] text-white rounded-lg hover:bg-[#FF8C5A] transition-colors"
    >
      返回首页
    </button>
  </div>
);

const AppRouter: React.FC = () => {
  const { isAuthenticated } = useAuthStore();

  return (
    <Router>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route
            path="/login"
            element={
              isAuthenticated ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <Login />
              )
            }
          />

          <Route
            path="/403"
            element={<Forbidden />}
          />

          <Route
            path="/"
            element={
              <RequireAuth>
                <AdminLayout />
              </RequireAuth>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            {protectedRoutes.map((route) => (
              <Route
                key={route.path}
                path={route.path === '/' ? '' : route.path.replace('/', '')}
                element={
                  <RequireAuth roles={route.roles}>
                    {route.element}
                  </RequireAuth>
                }
              />
            ))}
          </Route>

          <Route
            path="/404"
            element={<NotFound />}
          />

          <Route
            path="*"
            element={<Navigate to="/404" replace />}
          />
        </Routes>
      </Suspense>
    </Router>
  );
};

export default AppRouter;
