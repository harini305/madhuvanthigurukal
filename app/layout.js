import localFont from 'next/font/local';
import './globals.css';

// Font 1, logo/display: Yrsa (matches the stage-banner wordmark). Font 2, body: Hind.
const yrsa = localFont({
  src: [
    { path: './fonts/yrsa-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: './fonts/yrsa-latin-700-normal.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-display',
  display: 'swap',
});

const hind = localFont({
  src: [
    { path: './fonts/hind-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/hind-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/hind-latin-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-body',
  display: 'swap',
});

export const metadata = {
  metadataBase: new URL('https://madhuvanthigurukul.com'),
  title: 'Flute and Tabla Classes in Bangalore | Madhuvanthi Gurukul',
  description:
    'Learn bansuri and tabla in Bengaluru through the Guru-Shishya Parampara with Sri Giridhar Dodderi and Sri Harsha R. Batches for children, adults and working professionals since 2009.',
  openGraph: {
    title: 'Madhuvanthi Gurukul: flute and tabla classes in Bangalore',
    description: 'Hindustani bansuri and tabla, taught in the Guru-Shishya Parampara since 2009.',
    siteName: 'Madhuvanthi Gurukul',
    type: 'website',
  },
};

export const viewport = {
  themeColor: '#17111A',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${yrsa.variable} ${hind.variable}`} suppressHydrationWarning>
      <head>
        {/* Reveal styles apply only when JS runs, so content is never hidden without it. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');if('scrollRestoration' in history)history.scrollRestoration='manual';" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
