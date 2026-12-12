import './globals.css';

export const metadata = {
  title: 'Rogveda — Patient Assistant (Demo)',
  description: 'Demo AI patient assistant for international medical travel',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </head>
      <body>{children}</body>
    </html>
  );
}
