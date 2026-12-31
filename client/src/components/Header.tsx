import type { User } from '../types';
import styles from './Header.module.scss';
import { Mark } from './Mark';

interface HeaderProps {
  user: User;
  onLogout: () => void;
}

export function Header({ user, onLogout }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <div className={styles.brand}>
          <Mark />
          <strong>Resolution Tracker</strong>
        </div>
        
        <div className={styles.user}>
          <span className={styles.avatar} aria-hidden="true">{user.email[0].toUpperCase()}</span>
          <span className={styles.email}>{user.email}</span>
          <button onClick={onLogout} className="btn-ghost btn-small">
            Sign Out
          </button>
        </div>
      </div>
    </header>
  );
}

