import './globals.css';
import { Inter } from 'next/font/google';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Analytics from '@/components/Analytics';
import TawkChat from '@/components/TawkChat';
import Clarity from '@/components/Clarity';
import { Analytics as VercelAnalytics } from '@vercel/analytics/next';
import { SITE } from '@/lib/site';
import { getMainMenu } from '@/lib/db';
import JsonLd from '@/components/JsonLd';
import { organizationBrief } from '@/lib/schema';

// Phông chữ thật của web (23/12): trước đây CSS ghi 'Be Vietnam Pro' nhưng không tải → mỗi máy hiện một phông. Next tự tải về và phục vụ từ cpstech.vn.
const inter = Inter({ subsets: ['latin', 'vietnamese'], display: 'swap', variable: '--font-ui' });

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: 'CPSTECH – Máy chấm công, Kiểm soát ra vào, Khóa điện tử thông minh',
    template: '%s | CPSTECH',
  },
  description: SITE.description,
  applicationName: 'CPSTECH',
  openGraph: { siteName: 'CPSTECH', locale: 'vi_VN', type: 'website', images: ['/og-default.png'] },
  twitter: { card: 'summary_large_image', images: ['/og-default.png'] },
  formatDetection: { telephone: true },
};

export default async function RootLayout({ children }) {
  const menu = await getMainMenu();
  return (
    <html lang="vi" className={inter.variable}>
      <head>
        <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />
      </head>
      <body>
        <JsonLd data={organizationBrief()} />
        <Header menu={menu} />
        <main>{children}</main>
        <Footer />
        <Analytics />
        <TawkChat />
        <Clarity />
        <VercelAnalytics />
      </body>
    </html>
  );
}
