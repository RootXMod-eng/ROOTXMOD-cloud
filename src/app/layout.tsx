import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Shell } from '@/components/shell';
export const metadata: Metadata = { title: { default: 'ROOTXMOD Cloud — Your apps. Your space.', template: '%s · ROOTXMOD Cloud' }, description: 'The ROOTXMOD app library, updates and private personal cloud in one place.', applicationName: 'ROOTXMOD Cloud', keywords: ['ROOTXMOD','Android apps','APK','private cloud'], openGraph: { title: 'ROOTXMOD Cloud', description: 'Your apps. Your space.', type: 'website', siteName: 'ROOTXMOD Cloud' }, robots: { index: true, follow: true } };
export const viewport: Viewport = { themeColor: '#090c13', width: 'device-width', initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><Shell>{children}</Shell></body></html>; }
