import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { PantryPage } from './pages/pantry/PantryPage'
import { AddIngredientPage } from './pages/pantry/AddIngredientPage'
import { ToolsPage } from './pages/tools/ToolsPage'
import { DashboardPage } from './pages/dashboard/DashboardPage'
import { RecipesPage } from './pages/recipes/RecipesPage'
import { RecipeDetailPage } from './pages/recipes/RecipeDetailPage'
import { RecipeEditorPage } from './pages/recipes/RecipeEditorPage'
import { ensureSeeded } from './db/seed'
import { runMigrations } from './db/migrations'
import { syncCatalog } from './db/catalogSync'
import { verifySession } from './lib/currentUser'
import { ShoppingListPage } from './pages/shopping/ShoppingListPage'
import { TodayPage } from './pages/health/TodayPage'
import { DiaryAddPage } from './pages/health/DiaryAddPage'
import { ProfilePage } from './pages/health/ProfilePage'
import { ProgressPage } from './pages/health/ProgressPage'

function App() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const prepareData = ensureSeeded()
      .then(() => runMigrations())
      .then(() => syncCatalog())
    Promise.allSettled([prepareData, verifySession()]).then(() => setReady(true))
  }, [])

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-7 w-7 animate-spin rounded-full border-[3px] border-zinc-200 border-t-brand-500 dark:border-zinc-800 dark:border-t-brand-400" />
      </div>
    )
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/recipes" element={<RecipesPage />} />
        <Route path="/recipes/new" element={<RecipeEditorPage />} />
        <Route path="/recipes/:id" element={<RecipeDetailPage />} />
        <Route path="/recipes/:id/edit" element={<RecipeEditorPage />} />
        <Route path="/pantry" element={<PantryPage />} />
        <Route path="/pantry/add" element={<AddIngredientPage />} />
        <Route path="/today" element={<TodayPage />} />
        <Route path="/today/add" element={<DiaryAddPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/shopping" element={<ShoppingListPage />} />
        <Route path="/shopping/add" element={<AddIngredientPage target="shopping" />} />
        <Route path="/tools" element={<ToolsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}

export default App
