'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard, Users, Trophy, Activity, ChevronRight, Zap,
} from 'lucide-react';

const navItems = [
    { label: 'Dashboard', href: '/', icon: LayoutDashboard },
    { label: 'Atletas', href: '/athletes', icon: Users },
    { label: 'Competições', href: '/competitions', icon: Trophy },
    { label: 'Scout', href: '/scout', icon: Activity },
];

export function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="w-60 flex-shrink-0 flex flex-col bg-ha-surface border-r border-ha-border h-screen">
            {/* Logo */}
            <div className="flex items-center gap-2.5 px-5 py-5 border-b border-ha-border">
                <div className="flex items-center justify-center w-8 h-8 bg-ha-yellow rounded-lg">
                    <Zap className="w-4 h-4 text-ha-bg" fill="currentColor" />
                </div>
                <div>
                    <div className="text-sm font-bold text-ha-text leading-none">HandAction</div>
                    <div className="text-[10px] text-ha-muted font-medium mt-0.5 tracking-wider uppercase">Intelligence Portal</div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                <p className="ha-section-title px-2">Menu Principal</p>
                {navItems.map((item) => {
                    const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={isActive ? 'sidebar-item-active' : 'sidebar-item'}
                        >
                            <Icon className="w-4 h-4 flex-shrink-0" />
                            <span className="flex-1">{item.label}</span>
                            {isActive && <ChevronRight className="w-3 h-3" />}
                        </Link>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="px-4 py-4 border-t border-ha-border">
                <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-xs text-ha-muted">Sistema Online</span>
                </div>
            </div>
        </aside>
    );
}
