export const metadata = {
  title: "Launchpad Clanker v5 (Base - WETH)",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body style={{ fontFamily: "sans-serif", padding: 16, maxWidth: 480, margin: "0 auto" }}>
        {children}
      </body>
    </html>
  );
}
