/*
  Dismissible API error alert component.
*/
import { useState } from 'react';
import { X } from 'lucide-react';

export default function ErrorAlert({ message }) {
  const [visible, setVisible] = useState(true);
  if (!message || !visible) return null;

  return (
    <div className="alert errorAlert">
      <span>{message}</span>
      <button type="button" className="iconButton" onClick={() => setVisible(false)} aria-label="Dismiss error">
        <X size={16} />
      </button>
    </div>
  );
}
