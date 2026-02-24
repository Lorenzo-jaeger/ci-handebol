import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';
import { Sidebar } from '@/components/layout/Sidebar';

export const metadata: Metadata = {
    title: 'HandAction Intelligence Portal',
    description: 'Sistema de Gestão e Inteligência para Times de Handebol',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="pt-BR" className="dark">
            <body className="bg-ha-bg text-ha-text font-sans antialiased">
                <Providers>
                    <div className="flex h-screen overflow-hidden">
                        <Sidebar />
                        <main className="flex-1 overflow-y-auto bg-ha-bg">
                            <div className="p-6 max-w-[1600px] mx-auto animate-slide-in">
                                {children}
                            </div>
                        </main>
                    </div>
                </Providers>
            </body>
        </html>
    );
}
