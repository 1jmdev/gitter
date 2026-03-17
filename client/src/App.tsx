import { Layout } from "@/components/layout/Layout"
import { ExplorePage } from "@/pages/ExplorePage"
import { HomePage } from "@/pages/HomePage"
import { NewRepoPage } from "@/pages/NewRepoPage"
import { NotificationsPage } from "@/pages/NotificationsPage"
import { RepoCodePage } from "@/pages/RepoCodePage"
import { RepoIssueDetailPage } from "@/pages/RepoIssueDetailPage"
import { RepoIssuesPage } from "@/pages/RepoIssuesPage"
import { RepoLayout } from "@/pages/RepoLayout"
import { RepoPullDetailPage } from "@/pages/RepoPullDetailPage"
import { RepoPullsPage } from "@/pages/RepoPullsPage"
import { RepoSettingsPage } from "@/pages/RepoSettingsPage"
import { SearchPage } from "@/pages/SearchPage"
import { SettingsPage } from "@/pages/SettingsPage"
import { UserProfilePage } from "@/pages/UserProfilePage"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"

export function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<Layout />}>
                    <Route index element={<HomePage />} />
                    <Route path="explore" element={<ExplorePage />} />
                    <Route path="search" element={<SearchPage />} />
                    <Route
                        path="notifications"
                        element={<NotificationsPage />}
                    />
                    <Route path="settings" element={<SettingsPage />} />
                    <Route path="new" element={<NewRepoPage />} />
                    <Route path=":username" element={<UserProfilePage />} />
                    <Route path=":owner/:repo" element={<RepoLayout />}>
                        <Route index element={<RepoCodePage />} />
                        <Route path="tree/*" element={<RepoCodePage />} />
                        <Route path="blob/*" element={<RepoCodePage />} />
                        <Route path="issues" element={<RepoIssuesPage />} />
                        <Route
                            path="issues/:number"
                            element={<RepoIssueDetailPage />}
                        />
                        <Route path="pulls" element={<RepoPullsPage />} />
                        <Route
                            path="pulls/:number"
                            element={<RepoPullDetailPage />}
                        />
                        <Route path="settings" element={<RepoSettingsPage />} />
                    </Route>
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
            </Routes>
        </BrowserRouter>
    )
}

export default App
