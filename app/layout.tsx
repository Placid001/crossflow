import type { Metadata } from 'next';
import './globals.css';
import { WalletProvider } from './components/WalletProvider';

export const metadata: Metadata = {
  title: 'Crossflow | Intelligent Cross-chain Finance',
  description: 'Cross-chain lending and borrowing intelligence.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <WalletProvider>{children}</WalletProvider>
      </body>
    </html>
  );
}
