import type { User } from '../types';
import styles from './Header.module.scss';
import logo from '../assets/logo.png';
import { Mark } from './Mark';

interface HeaderProps {
  yearPicker: React.ReactNode;
  user: User;
  onLogout: () => void;
}

export function Header({ user, onLogout, yearPicker }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <div className={styles.brand}>
          {yearPicker ? (
            <>
              <img src={logo} alt="" className={styles.logo} />
              <h1 className={styles.title}>Resolution Tracker</h1>
              {yearPicker}
            </>
          ) : (
            <>
              <Mark />
              <strong>Resolution Tracker</strong>
            </>
          )}
        </div>
        
        <div className={styles.user}>
          {!yearPicker && <span className={styles.avatar} aria-hidden="true">{user.email[0].toUpperCase()}</span>}
          <span className={styles.email}>{user.email}</span>
          <button onClick={onLogout} className="btn-ghost btn-small">
            Sign Out
          </button>
        </div>
      </div>
    </header>
  );
}

