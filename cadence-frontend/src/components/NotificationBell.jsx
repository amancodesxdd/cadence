import { Bell, AlertTriangle } from "./Icons";
import { cx, timeAgo } from "../utils";

export default function NotificationBell({
  items,
  unread,
  open,
  onToggle,
  onMarkRead,
  onMarkAll,
  canPush,
  pushEnabled,
  onEnablePush,
  containerRef,
}) {
  return (
    <div className="notif-wrap" ref={containerRef}>
      <button
        type="button"
        className={cx("notif-btn", open && "active")}
        onClick={onToggle}
        aria-label={
          unread ? `Notifications, ${unread} unread` : "Notifications"
        }
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls="notif-panel"
        title="Notifications"
      >
        <Bell size={17} />
        {unread > 0 && (
          <span className="notif-badge">{unread > 9 ? "9+" : unread}</span>
        )}
      </button>

      {open && (
        <div
          className="notif-panel"
          id="notif-panel"
          role="dialog"
          aria-label="Notifications"
        >
          <div className="notif-head">
            <div>
              <div className="notif-title">Notifications</div>
              <div className="notif-sub">
                {unread ? `${unread} unread` : "All caught up"}
              </div>
            </div>
            {unread > 0 && (
              <button type="button" className="notif-action" onClick={onMarkAll}>
                Mark all read
              </button>
            )}
          </div>

          <div className="notif-list">
            {items.length === 0 ? (
              <div className="notif-empty">
                <span className="notif-empty-mark">
                  <Bell size={17} />
                </span>
                <p>
                  All clear. Reminders and missed habits will land here.
                </p>
              </div>
            ) : (
              items.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={cx("notif-item", !item.read && "unread")}
                  onClick={() => onMarkRead(item)}
                >
                  <span
                    className={cx(
                      "notif-icon",
                      item.type === "MISSED" ? "missed" : "reminder"
                    )}
                  >
                    {item.type === "MISSED" ? (
                      <AlertTriangle size={14} />
                    ) : (
                      <Bell size={14} />
                    )}
                  </span>
                  <span className="notif-body">
                    <span className="notif-item-title">{item.title}</span>
                    {item.body && <span className="notif-copy">{item.body}</span>}
                    <span className="notif-time">{timeAgo(item.createdAt)}</span>
                  </span>
                  {!item.read && <span className="notif-dot" aria-hidden="true" />}
                </button>
              ))
            )}
          </div>

          <div className="notif-foot">
            {canPush && !pushEnabled ? (
              <button type="button" className="notif-link" onClick={onEnablePush}>
                Enable desktop alerts
              </button>
            ) : (
              <span className="notif-link muted">
                {pushEnabled ? "Desktop alerts on" : "In-app alerts only"}
              </span>
            )}
            <span className="notif-foot-note">Checked every 30s</span>
          </div>
        </div>
      )}
    </div>
  );
}
