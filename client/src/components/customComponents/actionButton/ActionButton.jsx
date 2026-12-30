import React from 'react';
import styles from './actionButton.module.scss';

const ActionButton = React.memo(function ActionButton({
  children,
  onClick,
  variant = 'primary',
  type = 'button',
  disabled = false,
  icon = null,
  title,
}) {
  return (
    <span className={styles.container}>
      <span className={styles.wrapper}>
        <button
          type={type}
          onClick={onClick}
          disabled={disabled}
          data-variant={variant}
          title={title}
        >
          {icon ? <span data-slot="icon">{icon}</span> : null}
          <span>{children}</span>
        </button>
      </span>
    </span>
  );
});

export default ActionButton;
