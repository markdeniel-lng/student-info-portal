import { useState } from 'react';
import type { Announcement } from '../types';
import { formatDate, timeAgo } from '../utils/format';
import Badge from './Badge';

interface AnnouncementCardProps {
  item: Announcement;
  canManage?: boolean;
  compact?: boolean;
  onEdit?: (item: Announcement) => void;
  onDelete?: (item: Announcement) => void;
}

/** One announcement. Long messages can be expanded; admins see edit/delete controls. */
export default function AnnouncementCard({ item, canManage, compact, onEdit, onDelete }: AnnouncementCardProps) {
  const [expanded, setExpanded] = useState(false);
  const limit = compact ? 120 : 260;
  const isLong = item.body.length > limit;
  const text = expanded || !isLong ? item.body : item.body.slice(0, limit).trimEnd() + '…';

  return (
    <article className={`announcement ${item.pinned ? 'announcement--pinned' : ''}`}>
      <header className="announcement__head">
        <div className="announcement__tags">
          <Badge tone={item.category}>{item.category}</Badge>
          {item.pinned && <Badge tone="gold">📌 Pinned</Badge>}
        </div>
        <time dateTime={item.createdAt?.toISOString()} title={formatDate(item.createdAt, true)}>
          {timeAgo(item.createdAt)}
        </time>
      </header>
      <h3 className="announcement__title">{item.title}</h3>
      <p className="announcement__body">{text}</p>
      {isLong && (
        <button className="link-btn" onClick={() => setExpanded((e) => !e)} aria-expanded={expanded}>
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
      <footer className="announcement__foot">
        <small>Posted by {item.authorName}</small>
        {canManage && (
          <div className="announcement__actions">
            <button className="btn btn--ghost btn--sm" onClick={() => onEdit?.(item)}>
              Edit
            </button>
            <button className="btn btn--danger btn--sm" onClick={() => onDelete?.(item)}>
              Delete
            </button>
          </div>
        )}
      </footer>
    </article>
  );
}
