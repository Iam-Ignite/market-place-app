import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Marketplace API',
  description: 'Backend API for Local Service Marketplace',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
