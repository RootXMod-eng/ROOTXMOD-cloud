'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { AppWindow, Bell, ChevronDown, Cloud, FileClock, FolderLock, Home, Menu, MessageCircle, Search, Settings2, Shield, Upload, X } from 'lucide-react';
const links = [
  { href: '/', label: 'Overview', icon: Home }, { href: '/apps', label: 'Apps & APKs', icon: AppWindow },
  { href: '/community', label: 'Community', icon: MessageCircle }, { href: '/my-space', label: 'My space', icon: FolderLock },
  { href: '/trash', label: 'Trash & restore', icon: FileClock }, { href: '/updates', label: 'Updates', icon: Bell },
];
export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname(); const [open, setOpen] = useState(false);
  return <div className="app-shell">
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <Link href="/" className="brand" onClick={() => setOpen(false)}><span className="brand-mark">RX</span><span>ROOTXMOD<small>CLOUD PLATFORM</small></span></Link>
      <div className="workspace"><span className="workspace-dot"/><span>Personal workspace</span><ChevronDown size={14}/></div>
      <nav className="nav-list" aria-label="Main navigation">{links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} onClick={() => setOpen(false)} className={`nav-link ${path === href ? 'nav-active' : ''}`}><Icon size={18}/><span>{label}</span>{href === '/trash' && <span className="nav-count">3</span>}</Link>)}</nav>
      <div className="nav-caption">YOUR CHANNELS</div>
      <a className="nav-link" href={process.env.NEXT_PUBLIC_YOUTUBE_URL || '#youtube'} target="_blank" rel="noreferrer"><span className="channel-icon yt">▶</span><span>YouTube channel</span></a>
      <a className="nav-link" href={process.env.NEXT_PUBLIC_TELEGRAM_URL || '#telegram'} target="_blank" rel="noreferrer"><span className="channel-icon tg">➤</span><span>Telegram channel</span></a>
      <div className="sidebar-bottom"><div className="backup-card"><div className="backup-icon"><Cloud size={16}/></div><div><b>Private by default</b><small>Your files stay yours</small></div><span className="secure-pip"/></div><Link href="/admin" className="nav-link admin-link"><Shield size={18}/><span>Admin console</span></Link><Link href="/settings" className="nav-link"><Settings2 size={18}/><span>Settings</span></Link></div>
      <button className="sidebar-close" aria-label="Close menu" onClick={() => setOpen(false)}><X size={20}/></button>
    </aside>
    {open && <button className="drawer-scrim" onClick={() => setOpen(false)} aria-label="Close navigation"/>}
    <main className="main-area"><header className="topbar"><button className="mobile-menu icon-button" aria-label="Open menu" onClick={() => setOpen(true)}><Menu/></button><div className="breadcrumb"><span>Workspace</span><span className="crumb-sep">/</span><b>{links.find(l => l.href === path)?.label ?? 'Overview'}</b></div><div className="top-actions"><label className="searchbox"><Search size={16}/><input aria-label="Search" placeholder="Search apps, updates…"/><kbd>⌘ K</kbd></label><button className="icon-button notification" aria-label="Notifications"><Bell size={18}/><i/></button><Link href="/login" className="user-chip"><span className="avatar">RX</span><span className="user-name">Sign in</span><ChevronDown size={14}/></Link></div></header><div className="page-content">{children}</div><nav className="mobile-nav" aria-label="Mobile navigation">{links.slice(0,5).map(({href,label,icon:Icon})=><Link key={href} href={href} className={path===href?'mobile-active':''}><Icon size={18}/><span>{label==='Overview'?'Home':label==='Apps & APKs'?'Apps':label==='My space'?'Space':label==='Trash & restore'?'Trash':'Feed'}</span></Link>)}</nav></main>
  </div>;
}
