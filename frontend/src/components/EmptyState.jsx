/*
  Reusable empty-state component for blank lists.
*/
import { Briefcase } from 'lucide-react';

export default function EmptyState({ icon, title, message }) {
  const Icon = icon || Briefcase;
  return (
    <div className="emptyState">
      <Icon size={40} />
      <h3>{title}</h3>
      <p>{message}</p>
    </div>
  );
}
