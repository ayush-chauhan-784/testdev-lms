import { title } from '../utils.js';

export default function StatusBadge({ status }) {
  return (
    <span className={`status-badge status-${status || 'new'}`}>
      <span className="status-dot" />
      {title(status || 'new')}
    </span>
  );
}
