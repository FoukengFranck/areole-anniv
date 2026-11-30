import type { CSSProperties } from "react";
import { createRandom } from "@/lib/random";
import styles from "./starfield.module.css";

const COLORS = ["#F4D76E", "#C9A45C", "#F8E7A1", "#E6C766"];
const COUNT = 30;

const random = createRandom(4242);

const STARS = Array.from({ length: COUNT }, (_, id) => ({
  id,
  style: {
    "--x": `${random() * 96 + 2}%`,
    "--y": `${random() * 94 + 2}%`,
    "--size": `${8 + random() * 16}px`,
    "--dur": `${3 + random() * 4}s`,
    "--delay": `${-random() * 7}s`,
    "--peak": `${0.35 + random() * 0.4}`,
    "--color": COLORS[Math.floor(random() * COLORS.length)],
  } as CSSProperties,
}));

export default function StarField() {
  return (
    <div className={styles.field} aria-hidden="true">
      {STARS.map((star) => (
        <span key={star.id} className={styles.star} style={star.style} />
      ))}
    </div>
  );
}
