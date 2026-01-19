import { Routes, Route, Navigate } from "react-router-dom";
import BooksPage from "../pages/BooksPage";
import MembersPage from "../pages/MembersPage";
import BorrowsPage from "../pages/BorrowsPage";
import ROUTES from "./routeConstants";

interface AppRoutesProps {
  refreshKey: number;
  onCreateMemberClick: () => void;
}

export default function AppRoutes({
  refreshKey,
  onCreateMemberClick,
}: AppRoutesProps) {
  return (
    <Routes>
      <Route
        path={ROUTES.ROOT}
        element={<Navigate to={ROUTES.BOOKS} replace />}
      />
      <Route path={ROUTES.BOOKS} element={<BooksPage />} />
      <Route
        path={ROUTES.MEMBERS}
        element={
          <MembersPage key={refreshKey} onCreateClick={onCreateMemberClick} />
        }
      />
      <Route path={ROUTES.BORROWS} element={<BorrowsPage />} />
    </Routes>
  );
}
