function Main({ children }) {
  return (
    <main className="flex-1 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-10">
        {children}
      </div>
    </main>
  );
}

export default Main;