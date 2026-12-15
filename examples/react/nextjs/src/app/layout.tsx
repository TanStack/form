import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Edit profile',
  description: 'Update your username with TanStack Form',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
