import './SummaryCard.css';

function SummaryCard({
  label,
  count,
  subtitle,
  variant = 'total',
  icon,
  isActive = false,
  onClick,
}) {
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      className={`summary-card summary-card-${variant} ${
        isActive ? 'summary-card-active' : ''
      } ${onClick ? 'summary-card-clickable' : ''}`}
      onClick={onClick}
    >
      <div className="summary-card-top">
        <span className="summary-card-label">{label}</span>
        {icon && (
          <span className="summary-card-icon" aria-hidden="true">
            {icon}
          </span>
        )}
      </div>

      <strong className="summary-card-value">{count}</strong>

      {subtitle && <span className="summary-card-subtitle">{subtitle}</span>}
    </Tag>
  );
}

export default SummaryCard;
