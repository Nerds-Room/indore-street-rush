import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Indore Street Rush | 3D Open-Street Motorcycle Game by Nerds Room',
  description:
    'Ride a 3D motorcycle across Indore landmarks (Rajwada, Sarafa Bazaar, Chappan Dukaan, Vijay Nagar, Super Corridor) in the browser.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
