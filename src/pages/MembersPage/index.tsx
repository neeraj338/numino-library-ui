import { useState, useEffect } from "react";
import { memberService } from "../../services/memberService";
import type { LibraryMember } from "../../types/member";
import { useToast } from "../../contexts/ToastContext";
import { AppError, getUserFriendlyMessage } from "../../utils/errors";
import { config } from "../../config/env";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import ActionIcons from "../../components/common/ActionIcons";
import Button from "../../components/common/Button";
import "./index.css";

interface MemberListProps {
  onCreateClick: () => void;
}

export default function MemberList({ onCreateClick }: MemberListProps) {
  const toast = useToast();
  const [members, setMembers] = useState<LibraryMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingMember, setEditingMember] = useState<LibraryMember | null>(
    null
  );
  const [deletingMember, setDeletingMember] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{
    isOpen: boolean;
    memberId: string | null;
  }>({ isOpen: false, memberId: null });
  const pageSize = config.pagination.defaultPageSizeMembers;

  useEffect(() => {
    fetchMembers();
  }, [page, searchQuery]);

  const fetchMembers = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await memberService.listMembers({
        page,
        page_size: pageSize,
        search_query: searchQuery || undefined,
      });

      setMembers(response.members);
      setTotalCount(response.total_count);
    } catch (err) {
      const errorMessage =
        err instanceof AppError
          ? getUserFriendlyMessage(err)
          : "Failed to fetch members. Please try again.";
      setError(errorMessage);
      console.error("Error fetching members:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchMembers();
  };

  const handleEdit = (member: LibraryMember) => {
    setEditingMember(member);
  };

  const handleDelete = (id: string) => {
    setConfirmDelete({ isOpen: true, memberId: id });
  };

  const confirmDeleteMember = async () => {
    const id = confirmDelete.memberId;
    if (!id) return;

    setConfirmDelete({ isOpen: false, memberId: null });
    setDeletingMember(id);
    try {
      await memberService.deleteMember(id);
      toast.success("Member deleted successfully!");
      fetchMembers(); // Refresh the list
    } catch (err) {
      const errorMessage =
        err instanceof AppError
          ? getUserFriendlyMessage(err)
          : "Failed to delete member. Please try again.";
      toast.error(errorMessage);
      console.error("Error deleting member:", err);
    } finally {
      setDeletingMember(null);
    }
  };

  const handleUpdateMember = async (
    id: string,
    updates: Partial<Omit<LibraryMember, "id">>
  ) => {
    try {
      await memberService.updateMember(id, updates);
      toast.success("Member updated successfully!");
      setEditingMember(null);
      fetchMembers(); // Refresh the list
    } catch (err) {
      const errorMessage =
        err instanceof AppError
          ? getUserFriendlyMessage(err)
          : "Failed to update member. Please try again.";
      toast.error(errorMessage);
      console.error("Error updating member:", err);
    }
  };

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="member-list">
      <div className="member-list-header">
        <div className="header-top">
          <h1>Library Members</h1>
          <Button onClick={onCreateClick} className="create-button">
            + Add New Member
          </Button>
        </div>
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Search members by name, email, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          <Button type="submit" className="search-button">
            Search
          </Button>
        </form>
      </div>

      {loading && <div className="loading">Loading members...</div>}

      {error && (
        <div className="error">
          <p>Error: {error}</p>
          <Button onClick={fetchMembers} className="retry-button">
            Retry
          </Button>
        </div>
      )}

      {!loading && !error && members.length === 0 && (
        <div className="empty-state">
          <p>No members found</p>
          <Button onClick={onCreateClick} className="create-button-alt">
            Add First Member
          </Button>
        </div>
      )}

      {!loading && !error && members.length > 0 && (
        <>
          <div className="members-table-container">
            <table className="members-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <tr key={member.id}>
                    <td className="member-name">{member.name}</td>
                    <td className="member-email">
                      <a href={`mailto:${member.email}`}>{member.email}</a>
                    </td>
                    <td className="member-phone">
                      <a href={`tel:${member.phone_no}`}>{member.phone_no}</a>
                    </td>
                    <td className="member-address">{member.address}</td>
                    <td className="member-actions">
                      <ActionIcons
                        onEdit={() => handleEdit(member)}
                        onDelete={() => handleDelete(member.id)}
                        disabledEdit={false}
                        disabledDelete={deletingMember === member.id}
                        deleting={deletingMember === member.id}
                        editTitle="Edit member"
                        deleteTitle="Delete member"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            {editingMember && (
              <div
                className="modal-overlay"
                onClick={() => setEditingMember(null)}
              >
                <div
                  className="modal-content"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="modal-header">
                    <h2>Edit Member</h2>
                    <button
                      onClick={() => setEditingMember(null)}
                      className="close-button"
                      aria-label="Close"
                    >
                      ×
                    </button>
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.currentTarget);

                      // Trim all values
                      const trimmedData = {
                        name: (formData.get("name") as string).trim(),
                        email: (formData.get("email") as string).trim(),
                        phone_no: (formData.get("phone_no") as string).trim(),
                        address: (formData.get("address") as string).trim(),
                      };

                      // Validate that no field is empty after trimming
                      if (
                        !trimmedData.name ||
                        !trimmedData.email ||
                        !trimmedData.phone_no ||
                        !trimmedData.address
                      ) {
                        toast.error(
                          "All fields are required and cannot be empty or contain only whitespace."
                        );
                        return;
                      }

                      handleUpdateMember(editingMember.id, trimmedData);
                    }}
                    className="edit-form"
                  >
                    <div className="form-group">
                      <label htmlFor="edit-name">Name</label>
                      <input
                        type="text"
                        id="edit-name"
                        name="name"
                        defaultValue={editingMember.name}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="edit-email">Email</label>
                      <input
                        type="email"
                        id="edit-email"
                        name="email"
                        defaultValue={editingMember.email}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="edit-phone">Phone</label>
                      <input
                        type="tel"
                        id="edit-phone"
                        name="phone_no"
                        defaultValue={editingMember.phone_no}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="edit-address">Address</label>
                      <textarea
                        id="edit-address"
                        name="address"
                        defaultValue={editingMember.address}
                        rows={3}
                        required
                      />
                    </div>
                    <div className="form-actions">
                      <button
                        type="button"
                        onClick={() => setEditingMember(null)}
                        className="cancel-button"
                      >
                        Cancel
                      </button>
                      <button type="submit" className="submit-button">
                        Update Member
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
            <Button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="pagination-button"
            >
              Previous
            </Button>
            <span className="pagination-info">
              Page {page} of {totalPages} ({totalCount} total members)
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
      <ConfirmDialog
        isOpen={confirmDelete.isOpen}
        title="Delete Member"
        message="Are you sure you want to delete this member? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmDeleteMember}
        onCancel={() => setConfirmDelete({ isOpen: false, memberId: null })}
        variant="danger"
      />
    </div>
  );
}
