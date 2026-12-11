import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom'
import AppShell from '@/components/AppShell'
import Login from '@/pages/Login'
import Paths from '@/pages/Paths'
import Course from '@/pages/Course'
import Lab from '@/pages/Lab'
import Workspaces from '@/pages/Workspaces'
import SettingsPage from '@/pages/SettingsPage'
import Videos from '@/pages/Videos'
import { useTheme } from '@/hooks/useTheme'

/**
 * 路由：登录独立，其余页面统一挂载应用外壳
 */
export default function App() {
  // 顶层挂载主题：登录页等不经过 AppShell 的路由也跟随主题
  useTheme()

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          path="/paths"
          element={
            <AppShell>
              <Paths />
            </AppShell>
          }
        />
        <Route
          path="/courses/:courseId"
          element={
            <AppShell>
              <Course />
            </AppShell>
          }
        />
        <Route
          path="/courses/:courseId/:lessonId"
          element={
            <AppShell>
              <Course />
            </AppShell>
          }
        />
        <Route
          path="/lab/:workspaceId"
          element={
            <AppShell>
              <Lab />
            </AppShell>
          }
        />
        <Route
          path="/workspaces"
          element={
            <AppShell>
              <Workspaces />
            </AppShell>
          }
        />
        <Route
          path="/settings"
          element={
            <AppShell>
              <SettingsPage />
            </AppShell>
          }
        />
        <Route
          path="/videos"
          element={
            <AppShell>
              <Videos />
            </AppShell>
          }
        />

        <Route path="/" element={<Navigate to="/paths" replace />} />
        <Route path="*" element={<Navigate to="/paths" replace />} />
      </Routes>
    </Router>
  )
}