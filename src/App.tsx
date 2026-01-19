import { BrowserRouter, Link } from "react-router-dom";
import { useState } from "react";
import AppRoutes from "./routes";
import CreateMemberForm from "./pages/MembersPage/components/CreateMemberForm";
import { ToastProvider } from "./contexts/ToastContext";
import ErrorBoundary from "./components/ErrorBoundary";
import "./App.css";

function App() {
  const [showCreateMember, setShowCreateMember] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleMemberCreated = () => {
    setShowCreateMember(false);
    setRefreshKey((prev) => prev + 1); // Trigger refresh of member list
  };

  return (
    <ToastProvider>
      <ErrorBoundary>
        <BrowserRouter
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true,
          }}
        >
          <div className="app">
            <nav className="navbar">
              <div className="navbar-container">
                <Link to="/" className="navbar-brand">
                  📚 Numino Library
                </Link>
                <div className="navbar-links">
                  <Link to="/books" className="nav-link">
                    Books
                  </Link>
                  <Link to="/members" className="nav-link">
                    Members
                  </Link>
                  <Link to="/borrows" className="nav-link">
                    Borrows
                  </Link>
                </div>
              </div>
            </nav>

            <main className="main-content">
              <AppRoutes
                refreshKey={refreshKey}
                onCreateMemberClick={() => setShowCreateMember(true)}
              />

              {showCreateMember && (
                <CreateMemberForm
                  onSuccess={handleMemberCreated}
                  onCancel={() => setShowCreateMember(false)}
                />
              )}
            </main>

            <footer className="footer">
              <p>&copy; 2026 Numino Library. Built with React & gRPC.</p>
            </footer>
          </div>
        </BrowserRouter>
      </ErrorBoundary>
    </ToastProvider>
  );
}

export default App;
