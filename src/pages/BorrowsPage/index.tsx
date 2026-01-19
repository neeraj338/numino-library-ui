import { useState, useEffect } from "react";
import { borrowReturnService } from "../../services/borrowReturnService";
import { useToast } from "../../contexts/ToastContext";
import { AppError, getUserFriendlyMessage } from "../../utils/errors";
import { config } from "../../config/env";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import "./index.css";

interface BorrowInfo {
  borrow_id: string;
  book_id: string;
  member_id: string;
  date_borrowed: string;
  member_name: string;
  member_email: string;
  member_phone_no: string;
  member_address: string;
  book_name: string;
}

export default function BorrowList() {
  const toast = useToast();
  const [borrows, setBorrows] = useState<BorrowInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [returningBorrow, setReturningBorrow] = useState<BorrowInfo | null>(
    null
  );
  const [isReturning, setIsReturning] = useState(false);
  const pageSize = config.pagination.defaultPageSizeBorrows;

  useEffect(() => {
    fetchBorrows();
  }, [page]);

  const fetchBorrows = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await borrowReturnService.listAllBorrows({
        page_number: page,
        page_size: pageSize,
      });

      setBorrows(response.borrows);
      setTotalCount(response.total_count);
      setTotalPages(response.total_pages);
    } catch (err) {
      const errorMessage =
        err instanceof AppError
          ? getUserFriendlyMessage(err)
          : "Failed to fetch borrows. Please try again.";
      setError(errorMessage);
      console.error("Error fetching borrows:", err);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  const handlePreviousPage = () => {
    if (page > 1) {
      setPage(page - 1);
    }
  };

  const handleNextPage = () => {
    if (page < totalPages) {
      setPage(page + 1);
    }
  };

  const handleReturnClick = (borrow: BorrowInfo) => {
    setReturningBorrow(borrow);
  };

  const handleConfirmReturn = async () => {
    if (!returningBorrow) return;

    setIsReturning(true);
    try {
      await borrowReturnService.returnBook(
        returningBorrow.book_id,
        returningBorrow.member_id
      );
      toast.success(`"${returningBorrow.book_name}" returned successfully!`);
      setReturningBorrow(null);
      fetchBorrows();
    } catch (err) {
      const errorMessage =
        err instanceof AppError
          ? getUserFriendlyMessage(err)
          : "Failed to return book. Please try again.";
      toast.error(errorMessage);
      console.error("Error returning book:", err);
    } finally {
      setIsReturning(false);
    }
  };

  const handleCancelReturn = () => {
    setReturningBorrow(null);
  };

  return (
    <div className="borrow-list">
      <div className="borrow-list-header">
        <h1>Active Borrows</h1>
        <p className="subtitle">
          Currently borrowed books - Total: {totalCount}
        </p>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading borrows...</p>
        </div>
      ) : error ? (
        <div className="error-container">
          <p className="error-message">⚠️ {error}</p>
          <button onClick={fetchBorrows} className="retry-button">
            Try Again
          </button>
        </div>
      ) : borrows.length === 0 ? (
        <div className="empty-state">
          <p className="empty-icon">📚</p>
          <h2>No Active Borrows</h2>
          <p>There are currently no borrowed books.</p>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table className="borrow-table">
              <thead>
                <tr>
                  <th>Book Name</th>
                  <th>Member Name</th>
                  <th>Member Email</th>
                  <th>Phone</th>
                  <th>Date Borrowed</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {borrows.map((borrow) => (
                  <tr key={borrow.borrow_id}>
                    <td className="book-name">{borrow.book_name}</td>
                    <td className="member-name">{borrow.member_name}</td>
                    <td className="member-email">{borrow.member_email}</td>
                    <td className="member-phone">{borrow.member_phone_no}</td>
                    <td className="date-borrowed">
                      {formatDate(borrow.date_borrowed)}
                    </td>
                    <td className="actions">
                      <button
                        onClick={() => handleReturnClick(borrow)}
                        className="return-button"
                        title="Return Book"
                        disabled={isReturning}
                      >
                        ↩️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={handlePreviousPage}
                disabled={page === 1}
                className="pagination-button"
              >
                ← Previous
              </button>
              <span className="pagination-info">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={handleNextPage}
                disabled={page === totalPages}
                className="pagination-button"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        isOpen={returningBorrow !== null}
        title="Return Book"
        message={
          returningBorrow
            ? `Are you sure you want to mark "${returningBorrow.book_name}" as returned by ${returningBorrow.member_name}?`
            : ""
        }
        confirmText="Return Book"
        cancelText="Cancel"
        onConfirm={handleConfirmReturn}
        onCancel={handleCancelReturn}
        variant="info"
      />
    </div>
  );
}
