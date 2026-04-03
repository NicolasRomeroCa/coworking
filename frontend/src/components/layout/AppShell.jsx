import Topbar from './Topbar'
import Sidebar from './Sidebar'

export default function AppShell({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <Topbar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}