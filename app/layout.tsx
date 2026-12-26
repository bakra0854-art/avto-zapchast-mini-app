import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = { title: 'Авто Запчаст', description: 'Авто эҳтиёт қисмлар дўкони' }
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' }

// Sahifa chizilishidan oldin mavzu va tilni qo'yadi, aks holda tungi rejimda oq ekran yonib o'chadi
const BOOT = `(function(){var d=document.documentElement,w=window.Telegram&&window.Telegram.WebApp;
var t=w&&w.initData?w:null;
d.dataset.theme=t?t.colorScheme:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')})()`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz-Cyrl" suppressHydrationWarning>
      <head>
        {/* Telegram bu skript ilova kodidan oldin yuklanishini talab qiladi */}
        <script src="https://telegram.org/js/telegram-web-app.js" />
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
