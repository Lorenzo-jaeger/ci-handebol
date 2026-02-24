'use client';

import { useQuery } from '@tanstack/react-query';
import { analyticsApi, athleteApi } from '@/lib/api';
import { Users, Activity, Trophy, TrendingUp, ShieldAlert, Target, AlertCircle, CheckCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import Link from 'next/link';

export default function DashboardPage() {
    const { data: summary } = useQuery({ queryKey: ['team-summary'], queryFn: analyticsApi.getTeamSummary });
    const { data: athletes } = useQuery({ queryKey: ['athletes'], queryFn: () => athleteApi.getAll() });

    const statusConfig: Record<string, { label: string; color: string; dotColor: string }> = {
        ATIVO: { label: 'Ativo', color: 'ha-badge-active', dotColor: 'bg-green-400' },
        LESIONADO: { label: 'Lesionado', color: 'ha-badge-injured', dotColor: 'bg-red-400' },
        RECUPERACAO: { label: 'Recuperação', color: 'ha-badge-recovery', dotColor: 'bg-amber-400' },
        AFASTADO: { label: 'Afastado', color: 'ha-badge-recovery', dotColor: 'bg-gray-400' },
    };

    const s = summary?.athletes;
    const form = summary?.recentForm;

    const matchTrend = summary?.recentForm?.matches?.map((m: any) => ({
        name: m.opponent.substring(0, 8),
        GP: m.goalsFor,
        GC: m.goalsAgainst,
    })) || [];

    const summaryCards = [
        {
            label: 'Total de Atletas',
            value: s?.total ?? (athletes?.length || 0),
            icon: Users,
            color: 'text-ha-yellow',
            bg: 'bg-ha-yellow/10',
        },
        {
            label: 'Atletas Aptos',
            value: s?.active ?? athletes?.filter((a: any) => a.status === 'ATIVO').length ?? 0,
            icon: CheckCircle,
            color: 'text-green-400',
            bg: 'bg-green-400/10',
        },
        {
            label: 'Afastados/Lesionados',
            value: s?.injured ?? athletes?.filter((a: any) => ['LESIONADO', 'RECUPERACAO'].includes(a.status)).length ?? 0,
            icon: AlertCircle,
            color: 'text-red-400',
            bg: 'bg-red-400/10',
        },
        {
            label: 'Próxima Partida',
            value: summary?.nextMatch
                ? new Date(summary.nextMatch.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
                : '—',
            icon: Trophy,
            color: 'text-blue-400',
            bg: 'bg-blue-400/10',
        },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-ha-text">Dashboard</h1>
                    <p className="text-sm text-ha-muted mt-0.5">Visão geral do elenco e desempenho</p>
                </div>
                <div className="text-sm text-ha-muted">
                    {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-4 gap-4">
                {summaryCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div key={card.label} className="ha-card flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-lg ${card.bg} flex items-center justify-center flex-shrink-0`}>
                                <Icon className={`w-5 h-5 ${card.color}`} />
                            </div>
                            <div>
                                <div className="text-xs text-ha-muted">{card.label}</div>
                                <div className="text-2xl font-bold text-ha-text leading-none mt-0.5">{card.value}</div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-5 gap-4">
                {/* Recent Form */}
                {form && (
                    <div className="ha-card col-span-2 space-y-4">
                        <div className="flex items-center justify-between">
                            <p className="ha-section-title mb-0">Forma Recente</p>
                            <div className="flex gap-2 text-xs">
                                <span className="text-green-400 font-bold">{form.wins}V</span>
                                <span className="text-ha-muted">{form.draws}E</span>
                                <span className="text-red-400 font-bold">{form.losses}D</span>
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={140}>
                            <BarChart data={matchTrend}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#2E2E3A" />
                                <XAxis dataKey="name" tick={{ fill: '#8A8A9A', fontSize: 11 }} />
                                <YAxis tick={{ fill: '#8A8A9A', fontSize: 11 }} />
                                <Tooltip
                                    contentStyle={{ background: '#21212A', border: '1px solid #2E2E3A', borderRadius: 8 }}
                                    labelStyle={{ color: '#F0F0F0' }}
                                />
                                <Bar dataKey="GP" fill="#FFD700" radius={4} name="Gols Marcados" />
                                <Bar dataKey="GC" fill="#EF4444" radius={4} name="Gols Sofridos" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}

                {/* Athlete List */}
                <div className="ha-card col-span-3 space-y-4">
                    <div className="flex items-center justify-between">
                        <p className="ha-section-title mb-0">Elenco — Status</p>
                        <Link href="/athletes" className="text-xs text-ha-yellow hover:underline">
                            Ver todos
                        </Link>
                    </div>
                    <div className="space-y-2 overflow-y-auto max-h-48">
                        {athletes?.slice(0, 10).map((athlete: any) => {
                            const sc = statusConfig[athlete.status] || statusConfig.ATIVO;
                            return (
                                <Link
                                    key={athlete.id}
                                    href={`/athlete/${athlete.id}`}
                                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-ha-surface transition-colors"
                                >
                                    <div className="w-7 h-7 rounded-full bg-ha-yellow/20 flex items-center justify-center text-xs font-bold text-ha-yellow flex-shrink-0">
                                        {athlete.jerseyNumber}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm font-medium text-ha-text truncate">{athlete.name}</div>
                                        <div className="text-xs text-ha-muted">{athlete.position.replace(/_/g, ' ')}</div>
                                    </div>
                                    <span className={sc.color}>
                                        <span className={`status-dot ${sc.dotColor} mr-1`} />
                                        {sc.label}
                                    </span>
                                </Link>
                            );
                        })}
                        {(!athletes || athletes.length === 0) && (
                            <p className="text-sm text-ha-muted text-center py-4">Nenhum atleta cadastrado.</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Próxima partida */}
            {summary?.nextMatch && (
                <div className="ha-card border-l-2 border-l-ha-yellow">
                    <p className="ha-section-title">Próxima Partida</p>
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-lg font-bold text-ha-text">
                                HandAction <span className="text-ha-muted font-normal">vs</span> {summary.nextMatch.opponent}
                            </div>
                            <div className="text-sm text-ha-muted mt-1">
                                {new Date(summary.nextMatch.date).toLocaleString('pt-BR')} •{' '}
                                {summary.nextMatch.isHome ? 'Mandante' : 'Visitante'} •{' '}
                                {summary.nextMatch.competition?.name}
                            </div>
                        </div>
                        <div className="text-ha-yellow font-medium text-sm">
                            {summary.nextMatch.venue || 'A definir'}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
