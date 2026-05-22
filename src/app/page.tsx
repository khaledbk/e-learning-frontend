import type { Student } from "@/types";
import styles from "./page.module.css";

const featuredStudent: Student | null = null;

export default function HomePage() {
  return (
    <section className={styles.hero}>
      <p className={styles.eyebrow}>
        MVP Foundation
      </p>
      <h1 className={styles.title}>
        Welcome to E-Learning
      </h1>
      <p className={styles.description}>
        Sprint 2 establishes the web shell, shared frontend providers, and the
        GraphQL boundary. The first learner-facing flows land in the next
        sprint.
      </p>
      <p className={styles.caption}>
        Shared type wiring ready: {featuredStudent === null ? "yes" : "no"}
      </p>
    </section>
  );
}
