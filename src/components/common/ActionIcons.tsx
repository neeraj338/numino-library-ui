import React from "react";
import "./ActionIcons.css";
import Button from "./Button";

interface ActionIconsProps {
  onEdit: () => void;
  onDelete: () => void;
  disabledEdit?: boolean;
  disabledDelete?: boolean;
  deleting?: boolean;
  editTitle?: string;
  deleteTitle?: string;
}

export default function ActionIcons({
  onEdit,
  onDelete,
  disabledEdit = false,
  disabledDelete = false,
  deleting = false,
  editTitle = "Edit",
  deleteTitle = "Delete",
}: ActionIconsProps) {
  return (
    <div className="action-icons">
      <Button
        onClick={onEdit}
        className="action-button edit-button"
        title={editTitle}
        aria-label={editTitle}
        disabled={disabledEdit}
        variant="link"
      >
        ✏️
      </Button>
      <Button
        onClick={onDelete}
        className="action-button delete-button"
        title={deleteTitle}
        aria-label={deleteTitle}
        disabled={disabledDelete}
        variant="link"
      >
        {deleting ? "⏳" : "🗑️"}
      </Button>
    </div>
  );
}
