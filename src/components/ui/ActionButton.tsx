import { theme } from '../../styles/theme';

interface ActionButtonProps {
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'danger' | 'success';
  size?: 'sm' | 'md';
}

const variantStyles = {
  default: { bg: theme.bg.cardHover, border: theme.border.default, color: theme.text.primary },
  primary: { bg: theme.accent.blue, border: theme.accent.blue, color: '#fff' },
  danger: { bg: theme.accent.red, border: theme.accent.red, color: '#fff' },
  success: { bg: theme.accent.green, border: theme.accent.green, color: '#fff' },
};

export function ActionButton({ onClick, disabled, children, variant = 'default', size = 'md' }: ActionButtonProps) {
  const v = variantStyles[variant];
  const pad = size === 'sm' ? '4px 10px' : '8px 14px';
  const fs = size === 'sm' ? 11 : 12;

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        background: disabled ? theme.bg.card : v.bg,
        border: `1px solid ${disabled ? theme.border.default : v.border}`,
        borderRadius: 6, padding: pad,
        color: disabled ? theme.text.muted : v.color,
        cursor: disabled ? 'default' : 'pointer',
        fontSize: fs, fontWeight: 500,
        fontFamily: theme.font.sans,
        transition: 'all 0.2s',
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {children}
    </button>
  );
}
