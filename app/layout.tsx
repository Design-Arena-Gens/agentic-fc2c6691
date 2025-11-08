import './globals.css';
import type { ReactNode } from 'react';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <header>
            <h1>Neuro-Symbolic CARS: Habit-based Recommender</h1>
          </header>
          <main>{children}</main>
          <footer>
            <small>LDOS-CoMoDa-inspired demo ? Compositional Context Generalization</small>
          </footer>
        </div>
      </body>
    </html>
  );
}
