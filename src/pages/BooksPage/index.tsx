import { useState, useEffect } from "react";
import { bookService } from "../../services/bookService";
import { borrowReturnService } from "../../services/borrowReturnService";
import type { Book } from "../../types/book";
import { useToast } from "../../contexts/ToastContext";
import { AppError, getUserFriendlyMessage } from "../../utils/errors";
import { config } from "../../config/env";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import ActionIcons from "../../components/common/ActionIcons";
import Button from "../../components/common/Button";
import "./index.css";

export default function BookList() {
  const toast = useToast();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [deletingBook, setDeletingBook] = useState<string | null>(null);
  const [borrowingBook, setBorrowingBook] = useState<string | null>(null);
  const [returningBook, setReturningBook] = useState<string | null>(null);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [selectedBookForBorrow, setSelectedBookForBorrow] = useState<
    string | null
  >(null);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [selectedBookForReturn, setSelectedBookForReturn] = useState<
    string | null
  >(null);
  const [confirmDelete, setConfirmDelete] = useState<{
    isOpen: boolean;
    bookId: string | null;
  }>({ isOpen: false, bookId: null });
  const pageSize = config.pagination.defaultPageSizeBooks;

  useEffect(() => {
    fetchBooks();
  }, [page, searchQuery]);

  const fetchBooks = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await bookService.listBooks({
        page,
        page_size: pageSize,
        search_query: searchQuery || undefined,
      });

      setBooks(response.books);
      setTotalCount(response.total_count);
    } catch (err) {
      const errorMessage =
        err instanceof AppError
          ? getUserFriendlyMessage(err)
          : "Failed to fetch books. Please try again.";
      setError(errorMessage);
      console.error("Error fetching books:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchBooks();
  };

  const handleEdit = (book: Book) => {
    setEditingBook(book);
  };

  const handleDelete = (book_id: string) => {
    setConfirmDelete({ isOpen: true, bookId: book_id });
  };

  const confirmDeleteBook = async () => {
    const book_id = confirmDelete.bookId;
    if (!book_id) return;

    setConfirmDelete({ isOpen: false, bookId: null });
    setDeletingBook(book_id);
    try {
      await bookService.deleteBook(book_id);
      toast.success("Book deleted successfully!");
      fetchBooks();
    } catch (err) {
      const errorMessage =
        err instanceof AppError
          ? getUserFriendlyMessage(err)
          : "Failed to delete book. Please try again.";
      toast.error(errorMessage);
      console.error("Error deleting book:", err);
    } finally {
      setDeletingBook(null);
    }
  };

  const handleCreateBook = async (formData: any) => {
    try {
      await bookService.createBook(formData);
      toast.success("Book created successfully!");
      setShowCreateForm(false);
      fetchBooks();
    } catch (err) {
      const errorMessage =
        err instanceof AppError
          ? getUserFriendlyMessage(err)
          : "Failed to create book. Please try again.";
      toast.error(errorMessage);
      console.error("Error creating book:", err);
    }
  };

  const handleUpdateBook = async (book_id: string, updates: any) => {
    try {
      await bookService.updateBook(book_id, updates);
      toast.success("Book updated successfully!");
      setEditingBook(null);
      fetchBooks();
    } catch (err) {
      const errorMessage =
        err instanceof AppError
          ? getUserFriendlyMessage(err)
          : "Failed to update book. Please try again.";
      toast.error(errorMessage);
      console.error("Error updating book:", err);
    }
  };

  const handleBorrowBook = async (book_id: string) => {
    setSelectedBookForBorrow(book_id);
    setShowMemberModal(true);
  };

  const handleConfirmBorrow = async (memberId: string) => {
    if (!selectedBookForBorrow) return;

    setBorrowingBook(selectedBookForBorrow);
    setShowMemberModal(false);

    try {
      await borrowReturnService.borrowBook(selectedBookForBorrow, memberId);
      toast.success("Book borrowed successfully!");
      fetchBooks();
    } catch (err) {
      const errorMessage =
        err instanceof AppError
          ? getUserFriendlyMessage(err)
          : "Failed to borrow book. Please try again.";
      toast.error(errorMessage);
      console.error("Error borrowing book:", err);
    } finally {
      setBorrowingBook(null);
      setSelectedBookForBorrow(null);
    }
  };

  const handleReturnBook = async (book_id: string) => {
    setSelectedBookForReturn(book_id);
    setShowReturnModal(true);
  };

  const handleConfirmReturn = async (bookId: string, memberId: string) => {
    setReturningBook(bookId);
    setShowReturnModal(false);

    try {
      await borrowReturnService.returnBook(bookId, memberId);
      toast.success("Book returned successfully!");
      fetchBooks();
    } catch (err) {
      const errorMessage =
        err instanceof AppError
          ? getUserFriendlyMessage(err)
          : "Failed to return book. Please try again.";
      toast.error(errorMessage);
      console.error("Error returning book:", err);
    } finally {
      setReturningBook(null);
      setSelectedBookForReturn(null);
    }
  };

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="book-list">
      <div className="book-list-header">
        <div className="header-top">
          <h1>Library Books</h1>
          <Button
            onClick={() => setShowCreateForm(true)}
            className="create-button"
          >
            + Add New Book
          </Button>
        </div>
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Search books by title, author, or ISBN..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          <Button type="submit" className="search-button">
            Search
          </Button>
        </form>
      </div>

      {loading && <div className="loading">Loading books...</div>}

      {error && (
        <div className="error">
          <p>Error: {error}</p>
          <Button onClick={fetchBooks} className="retry-button">
            Retry
          </Button>
        </div>
      )}

      {!loading && !error && books.length === 0 && (
        <div className="empty-state">
          <p>No books found</p>
        </div>
      )}

      {!loading && !error && books.length > 0 && (
        <>
          <div className="books-grid">
            {books.map((book) => (
              <div
                key={book.book_id}
                className={`book-card book-status-${book.status}`}
              >
                <div className="book-actions">
                  <ActionIcons
                    onEdit={() => handleEdit(book)}
                    onDelete={() => handleDelete(book.book_id)}
                    disabledEdit={book.status === 1}
                    disabledDelete={
                      deletingBook === book.book_id || book.status === 1
                    }
                    deleting={deletingBook === book.book_id}
                    editTitle={
                      book.status === 1
                        ? "Cannot edit borrowed book"
                        : "Edit book"
                    }
                    deleteTitle={
                      book.status === 1
                        ? "Cannot delete borrowed book"
                        : "Delete book"
                    }
                  />
                </div>
                <div className="book-header">
                  <h3>{book.title}</h3>
                </div>
                <div className="book-details">
                  <p className="book-author">by {book.author}</p>
                  <div className="book-info">
                    <span>
                      <strong>ISBN:</strong> {book.isbn}
                    </span>
                    <span>
                      <strong>Year:</strong> {book.publication_year}
                    </span>
                    <span>
                      <strong>Pages:</strong> {book.pages}
                    </span>
                  </div>
                  <p className="book-genre">{book.genre}</p>
                  {book.description && (
                    <p className="book-description">{book.description}</p>
                  )}
                  <div className="book-footer">
                    <span className="book-publisher">{book.publisher}</span>
                    <span className="book-price">${book.price.toFixed(2)}</span>
                  </div>
                  <div className="book-borrow-actions">
                    {book.status === 0 ? (
                      <Button
                        onClick={() => handleBorrowBook(book.book_id)}
                        className="borrow-button"
                        disabled={borrowingBook === book.book_id}
                      >
                        {borrowingBook === book.book_id
                          ? "Borrowing..."
                          : "📖 Borrow Book"}
                      </Button>
                    ) : (
                      <Button
                        onClick={() => handleReturnBook(book.book_id)}
                        className="return-button"
                        disabled={returningBook === book.book_id}
                      >
                        {returningBook === book.book_id
                          ? "Returning..."
                          : "↩️ Return Book"}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pagination">
            <Button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="pagination-button"
            >
              Previous
            </Button>
            <span className="pagination-info">
              Page {page} of {totalPages} ({totalCount} total books)
            </span>
            <Button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="pagination-button"
            >
              Next
            </Button>
          </div>
        </>
      )}

      {showCreateForm && (
        <BookFormModal
          onClose={() => setShowCreateForm(false)}
          onSubmit={handleCreateBook}
        />
      )}

      {editingBook && (
        <BookFormModal
          book={editingBook}
          onClose={() => setEditingBook(null)}
          onSubmit={(data) => handleUpdateBook(editingBook.book_id, data)}
        />
      )}

      {showMemberModal && (
        <MemberSelectionModal
          onClose={() => {
            setShowMemberModal(false);
            setSelectedBookForBorrow(null);
          }}
          onConfirm={handleConfirmBorrow}
          toast={toast}
        />
      )}

      {showReturnModal && selectedBookForReturn && (
        <ReturnBookModal
          bookId={selectedBookForReturn}
          onClose={() => {
            setShowReturnModal(false);
            setSelectedBookForReturn(null);
          }}
          onConfirm={handleConfirmReturn}
          toast={toast}
        />
      )}

      <ConfirmDialog
        isOpen={confirmDelete.isOpen}
        title="Delete Book"
        message="Are you sure you want to delete this book? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmDeleteBook}
        onCancel={() => setConfirmDelete({ isOpen: false, bookId: null })}
        variant="danger"
      />
    </div>
  );
}

interface BookFormModalProps {
  book?: Book;
  onClose: () => void;
  onSubmit: (data: any) => void;
}

function BookFormModal({ book, onClose, onSubmit }: BookFormModalProps) {
  const [formData, setFormData] = useState({
    title: book?.title || "",
    author: book?.author || "",
    isbn: book?.isbn || "",
    publication_year: book?.publication_year || new Date().getFullYear(),
    publisher: book?.publisher || "",
    genre: book?.genre || "",
    description: book?.description || "",
    price: book?.price || 0,
    pages: book?.pages || 0,
    status: book?.status || 0,
  });
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Trim and validate string fields
    const trimmedData = {
      ...formData,
      title: formData.title.trim(),
      author: formData.author.trim(),
      isbn: formData.isbn.trim(),
      publisher: formData.publisher.trim(),
      genre: formData.genre.trim(),
      description: formData.description.trim(),
    };

    // Check for empty required fields
    if (
      !trimmedData.title ||
      !trimmedData.author ||
      !trimmedData.isbn ||
      !trimmedData.publisher ||
      !trimmedData.genre
    ) {
      setValidationError(
        "All required fields must be filled and cannot contain only whitespace."
      );
      return;
    }

    // Validate numeric fields
    if (
      trimmedData.publication_year <= 0 ||
      trimmedData.price < 0 ||
      trimmedData.pages <= 0
    ) {
      setValidationError(
        "Please provide valid positive numbers for year, price, and pages."
      );
      return;
    }

    setValidationError(null);
    onSubmit(trimmedData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{book ? "Edit Book" : "Add New Book"}</h2>
          <button onClick={onClose} className="close-button" aria-label="Close">
            ×
          </button>
        </div>
        {validationError && (
          <div
            className="error-message"
            style={{
              margin: "1rem",
              padding: "0.75rem",
              backgroundColor: "#fee",
              color: "#c00",
              borderRadius: "4px",
            }}
          >
            {validationError}
          </div>
        )}
        <form onSubmit={handleSubmit} className="edit-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="title">Title *</label>
              <input
                type="text"
                id="title"
                value={formData.title}
                onChange={(e) => {
                  setFormData({ ...formData, title: e.target.value });
                  setValidationError(null);
                }}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="author">Author *</label>
              <input
                type="text"
                id="author"
                value={formData.author}
                onChange={(e) => {
                  setFormData({ ...formData, author: e.target.value });
                  setValidationError(null);
                }}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="isbn">ISBN *</label>
              <input
                type="text"
                id="isbn"
                value={formData.isbn}
                onChange={(e) => {
                  setFormData({ ...formData, isbn: e.target.value });
                  setValidationError(null);
                }}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="publication_year">Publication Year *</label>
              <input
                type="number"
                id="publication_year"
                value={formData.publication_year}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    publication_year: parseInt(e.target.value) || 0,
                  });
                  setValidationError(null);
                }}
                min="1"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="publisher">Publisher *</label>
              <input
                type="text"
                id="publisher"
                value={formData.publisher}
                onChange={(e) => {
                  setFormData({ ...formData, publisher: e.target.value });
                  setValidationError(null);
                }}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="genre">Genre *</label>
              <input
                type="text"
                id="genre"
                value={formData.genre}
                onChange={(e) => {
                  setFormData({ ...formData, genre: e.target.value });
                  setValidationError(null);
                }}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="price">Price *</label>
              <input
                type="number"
                id="price"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    price: parseFloat(e.target.value) || 0,
                  });
                  setValidationError(null);
                }}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="pages">Pages *</label>
              <input
                type="number"
                id="pages"
                min="1"
                value={formData.pages}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    pages: parseInt(e.target.value) || 0,
                  });
                  setValidationError(null);
                }}
                required
              />
            </div>
          </div>

          {book && (
            <div className="form-group">
              <label htmlFor="status">Status *</label>
              <select
                id="status"
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: parseInt(e.target.value) || 0,
                  })
                }
              >
                <option value={0}>Available</option>
                <option value={1}>Borrowed</option>
              </select>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => {
                setFormData({ ...formData, description: e.target.value });
                setValidationError(null);
              }}
              rows={3}
            />
          </div>

          <div className="form-actions">
            <button type="button" onClick={onClose} className="cancel-button">
              Cancel
            </button>
            <button type="submit" className="submit-button">
              {book ? "Update Book" : "Create Book"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface MemberSelectionModalProps {
  onClose: () => void;
  onConfirm: (memberId: string) => void;
  toast: ReturnType<typeof useToast>;
}

interface ReturnBookModalProps {
  bookId: string;
  onClose: () => void;
  onConfirm: (bookId: string, memberId: string) => void;
  toast: ReturnType<typeof useToast>;
}

function ReturnBookModal({
  bookId,
  onClose,
  onConfirm,
  toast,
}: ReturnBookModalProps) {
  const [borrowerInfo, setBorrowerInfo] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBorrowerInfo = async () => {
      setLoading(true);
      setError(null);

      try {
        const info = await borrowReturnService.getBorrowerByBookId(bookId);
        setBorrowerInfo(info);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to fetch borrower information"
        );
        toast.error(
          err instanceof Error
            ? err.message
            : "Failed to fetch borrower information"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBorrowerInfo();
  }, [bookId, toast]);

  const handleConfirm = () => {
    if (!borrowerInfo) {
      toast.warning("Borrower information not available");
      return;
    }
    onConfirm(bookId, borrowerInfo.member_id);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content return-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>Return Book - Borrower Details</h2>
          <button onClick={onClose} className="close-button" aria-label="Close">
            ×
          </button>
        </div>

        {loading && (
          <div className="loading-section">
            <p>Loading borrower information...</p>
          </div>
        )}

        {error && (
          <div className="error-section">
            <p>Error: {error}</p>
          </div>
        )}

        {!loading && !error && borrowerInfo && (
          <div className="borrower-details-section">
            <div className="borrower-info-grid">
              <div className="info-field">
                <label className="field-label">Borrow ID:</label>
                <span className="field-value">{borrowerInfo.borrow_id}</span>
              </div>
              <div className="info-field">
                <label className="field-label">Book ID:</label>
                <span className="field-value">{borrowerInfo.book_id}</span>
              </div>
              <div className="info-field">
                <label className="field-label">Date Borrowed:</label>
                <span className="field-value">
                  {borrowerInfo.date_borrowed}
                </span>
              </div>
              <div className="info-field">
                <label className="field-label">Member Name:</label>
                <span className="field-value">{borrowerInfo.member_name}</span>
              </div>
              <div className="info-field">
                <label className="field-label">Member Email:</label>
                <span className="field-value">{borrowerInfo.member_email}</span>
              </div>
              <div className="info-field">
                <label className="field-label">Member Phone:</label>
                <span className="field-value">
                  {borrowerInfo.member_phone_no}
                </span>
              </div>
              <div className="info-field full-width">
                <label className="field-label">Member Address:</label>
                <span className="field-value">
                  {borrowerInfo.member_address}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="form-actions">
          <button type="button" onClick={onClose} className="cancel-button">
            Close
          </button>
          <button
            onClick={handleConfirm}
            disabled={!borrowerInfo || loading}
            className="submit-button"
          >
            Confirm Return
          </button>
        </div>
      </div>
    </div>
  );
}

function MemberSelectionModal({
  onClose,
  onConfirm,
  toast,
}: MemberSelectionModalProps) {
  const [phoneSearch, setPhoneSearch] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedMember, setSelectedMember] = useState<any | null>(null);
  const [searching, setSearching] = useState(false);

  const handleSearch = async () => {
    const trimmedPhone = phoneSearch.trim();
    if (!trimmedPhone) {
      toast.warning("Please enter a phone number");
      return;
    }

    setSearching(true);
    const { memberService } = await import("../../services/memberService");

    try {
      // Use the specific findMemberByPhoneNo method for exact phone number search
      const member = await memberService.findMemberByPhoneNo(trimmedPhone);
      setSearchResults([member]);
      setSelectedMember(member);
    } catch (err) {
      // If exact match fails, fall back to general search
      console.log("Exact phone number search failed, trying general search...");
      try {
        const response = await memberService.listMembers({
          page: 1,
          page_size: 10,
          search_query: trimmedPhone,
        });
        setSearchResults(response.members);
        if (response.members.length === 0) {
          toast.info("No members found with that phone number");
        }
      } catch (searchErr) {
        toast.error(
          searchErr instanceof Error
            ? searchErr.message
            : "Failed to search members"
        );
        setSearchResults([]);
      }
    } finally {
      setSearching(false);
    }
  };

  const handleConfirm = () => {
    if (!selectedMember) {
      toast.warning("Please select a member");
      return;
    }
    console.log("Member selected:", {
      selectedMember,
      memberId: selectedMember.id,
      memberIdType: typeof selectedMember.id,
    });
    onConfirm(selectedMember.id);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content member-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>Select Member to Borrow Book</h2>
          <button onClick={onClose} className="close-button" aria-label="Close">
            ×
          </button>
        </div>

        <div className="member-search-section">
          <div className="search-input-group">
            <input
              type="text"
              placeholder="Search by phone number..."
              value={phoneSearch}
              onChange={(e) => setPhoneSearch(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              className="member-search-input"
            />
            <button
              onClick={handleSearch}
              disabled={searching}
              className="search-button-modal"
            >
              {searching ? "Searching..." : "🔍 Search"}
            </button>
          </div>

          {searchResults.length > 0 && (
            <div className="member-results">
              <h3>Search Results:</h3>
              <div className="member-list-modal">
                {searchResults.map((member) => (
                  <div
                    key={member.id}
                    className={`member-item ${
                      selectedMember?.id === member.id ? "selected" : ""
                    }`}
                    onClick={() => setSelectedMember(member)}
                  >
                    <div className="member-info">
                      <div className="member-field">
                        <label className="field-label">Name:</label>
                        <span className="field-value">{member.name}</span>
                      </div>
                      <div className="member-field">
                        <label className="field-label">Email:</label>
                        <span className="field-value">{member.email}</span>
                      </div>
                      <div className="member-field">
                        <label className="field-label">Phone:</label>
                        <span className="field-value">{member.phone_no}</span>
                      </div>
                      <div className="member-field">
                        <label className="field-label">Address:</label>
                        <span className="field-value">{member.address}</span>
                      </div>
                    </div>
                    {selectedMember?.id === member.id && (
                      <div className="selected-indicator">✓</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="form-actions">
          <button type="button" onClick={onClose} className="cancel-button">
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!selectedMember}
            className="submit-button"
          >
            OK - Confirm Borrow
          </button>
        </div>
      </div>
    </div>
  );
}
