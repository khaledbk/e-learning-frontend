import Link from "next/link";
import styles from "./Navigation.module.css";

export default function Navigation() {
  return (
    <header className={styles.shell}>
      <nav className={styles.nav} aria-label="Primary">
        <Link href="/" className={styles.brand}>
          E-Learning
        </Link>
        <button type="button" className={styles.login}>
          Login
        </button>
      </nav>
    </header>
  );
}
