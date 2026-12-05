import { Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell.tsx'
import { GuestRoute } from './components/layout/GuestRoute.tsx'
import { ProtectedRoute } from './components/layout/ProtectedRoute.tsx'
import { useAuth } from './hooks/useAuth.ts'
import { AdminCategoriesPage } from './pages/AdminCategoriesPage.tsx'
import { AdminIndicatorsPage } from './pages/AdminIndicatorsPage.tsx'
import { AdminUsersPage } from './pages/AdminUsersPage.tsx'
import { ConfigPage } from './pages/ConfigPage.tsx'
import { HabitDetailPage } from './pages/HabitDetailPage.tsx'
import { HabitFormPage } from './pages/HabitFormPage.tsx'
import { HabitsPage } from './pages/HabitsPage.tsx'
import { HomeRedirect } from './pages/HomeRedirect.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'
import { ProfilePage } from './pages/ProfilePage.tsx'
import { RegisterPage } from './pages/RegisterPage.tsx'

export default function App() {
  const { configured } = useAuth()
  if (!configured) return <ConfigPage />

  return (
    <Routes>
      <Route
        path="/entrar"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/cadastro"
        element={
          <GuestRoute>
            <RegisterPage />
          </GuestRoute>
        }
      />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route index element={<HomeRedirect />} />
          <Route path="habitos" element={<HabitsPage />} />
          <Route path="habitos/novo" element={<HabitFormPage mode="create" />} />
          <Route path="habitos/:id" element={<HabitDetailPage />} />
          <Route path="habitos/:id/editar" element={<HabitFormPage mode="edit" />} />
          <Route path="perfil" element={<ProfilePage />} />
          <Route element={<ProtectedRoute role="admin" />}>
            <Route path="admin/indicadores" element={<AdminIndicatorsPage />} />
            <Route path="admin/categorias" element={<AdminCategoriesPage />} />
            <Route path="admin/usuarios" element={<AdminUsersPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
