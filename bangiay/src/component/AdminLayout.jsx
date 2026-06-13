export default function AdminLayout({ children }) {
  return (
    <div className="flex">
      {/* Sidebar space (fixed width on desktop, covered by overlay on mobile) */}
      <div className="hidden md:w-64 md:block md:fixed md:left-0 md:top-0 md:h-screen"></div>

      {/* Main content */}
      <main className="w-full md:ml-64 min-h-screen bg-gray-50 pt-20 md:pt-6">
        <div className="p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
