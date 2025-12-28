'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
    Zap,
    Users,
    Folder,
    LayoutDashboard,
    Settings,
    LogOut
} from 'lucide-react'
import { cn } from '@/lib/utils'

export function AgencySidebar() {
    const pathname = usePathname()

    const navItems = [
        {
            name: 'Dashboard',
            href: '/dashboard/agency',
            icon: LayoutDashboard,
            active: pathname === '/dashboard/agency'
        },
        {
            name: 'Clients',
            href: '/dashboard/agency/clients',
            icon: Users,
            active: pathname.startsWith('/dashboard/agency/clients')
        },
        {
            name: 'Workspace',
            href: '/dashboard/agency/workspace',
            icon: Folder,
            active: pathname === '/dashboard/agency/workspace'
        }
    ]

    return (
        <aside className="w-64 border-r border-slate-200 bg-slate-50/50 flex flex-col h-screen sticky top-0">
            <div className="p-6">
                <Link href="/dashboard/agency" className="flex items-center gap-2 group">
                    <div className="w-8 h-8 bg-yellow-400 rounded-lg flex items-center justify-center shadow-lg shadow-yellow-500/20 group-hover:scale-110 transition-transform">
                        <Zap className="w-5 h-5 text-white fill-current" />
                    </div>
                    <span className="text-xl font-black tracking-tight text-slate-900">AgencyOS</span>
                </Link>
            </div>

            <nav className="flex-1 px-4 py-4 space-y-1">
                {navItems.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                            "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all",
                            item.active
                                ? "bg-white text-blue-600 shadow-sm border border-slate-200"
                                : "text-slate-500 hover:bg-slate-200/50 hover:text-slate-900"
                        )}
                    >
                        <item.icon className={cn("w-5 h-5", item.active ? "text-blue-600" : "text-slate-400")} />
                        {item.name}
                    </Link>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-200">
                <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm mb-4">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Plan: Growth ($99/mo)</p>
                    <p className="text-sm font-black text-slate-900">Red Brick Agency</p>
                </div>

                <button className="flex items-center gap-3 px-4 py-2 w-full rounded-lg text-sm font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors">
                    <Settings className="w-4 h-4" />
                    Settings
                </button>
                <button className="flex items-center gap-3 px-4 py-2 w-full rounded-lg text-sm font-bold text-slate-500 hover:bg-slate-100 hover:text-rose-600 transition-colors">
                    <LogOut className="w-4 h-4" />
                    Sign Out
                </button>
            </div>
        </aside>
    )
}
