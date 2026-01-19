import { useState } from "react";
import { memberService } from "../../../services/memberService";
import type { CreateLibraryMemberRequest } from "../../../types/member";
import { useToast } from "../../../contexts/ToastContext";
import {
  AppError,
  getUserFriendlyMessage,
  ValidationError,
} from "../../../utils/errors";
import "./CreateMemberForm.css";

interface CreateMemberFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export default function CreateMemberForm({
  onSuccess,
  onCancel,
}: CreateMemberFormProps) {
  const toast = useToast();
  const [formData, setFormData] = useState<CreateLibraryMemberRequest>({
    name: "",
    email: "",
    phone_no: "",
    address: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    // Store the value as-is to allow spaces between names
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Validate that all required fields have non-empty trimmed values
    const trimmedData = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone_no: formData.phone_no.trim(),
      address: formData.address.trim(),
    };

    if (
      !trimmedData.name ||
      !trimmedData.email ||
      !trimmedData.phone_no ||
      !trimmedData.address
    ) {
      setError(
        "All fields are required and cannot be empty or contain only whitespace."
      );
      setLoading(false);
      return;
    }

    try {
      // Client-side validation is handled by the service now
      await memberService.createMember(trimmedData);
      toast.success("Member created successfully!");
      onSuccess();
    } catch (err) {
      let errorMessage: string;

      if (err instanceof ValidationError) {
        // Show validation errors directly
        errorMessage = err.message;
      } else if (err instanceof AppError) {
        errorMessage = getUserFriendlyMessage(err);
      } else {
        errorMessage = "Failed to create member. Please try again.";
      }

      setError(errorMessage);
      console.error("Error creating member:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-member-form-container">
      <div className="form-card">
        <div className="form-header">
          <h2>Add New Member</h2>
          <button
            onClick={onCancel}
            className="close-button"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="create-member-form">
          <div className="form-group">
            <label htmlFor="name">Full Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter full name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="member@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone_no">Phone Number *</label>
            <input
              type="tel"
              id="phone_no"
              name="phone_no"
              value={formData.phone_no}
              onChange={handleChange}
              placeholder="+1 (555) 123-4567"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="address">Address *</label>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter complete address"
              rows={3}
              required
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={onCancel}
              className="cancel-button"
              disabled={loading}
            >
              Cancel
            </button>
            <button type="submit" className="submit-button" disabled={loading}>
              {loading ? "Creating..." : "Create Member"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
