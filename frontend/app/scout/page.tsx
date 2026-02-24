'use client';

import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/lib/api';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { ShieldAlert, Target, Zap, AlertTriangle } from 'lucide-react';

const COLORS = ['#FFD700', '#EF4444', '#3B82F6', '#22C55E', '#F59E0B', '#8B5CF6'];

export default function ScoutPage() {
    const { data: scout, isLoading } = useQuery({
        queryKey: ['scout'],
        queryFn: analyticsApi.getScout,
    });

    if (isLoading) return <div className="text-ha-muted text-center py-16 animate-pulse">Carregando análise de scout...</div>;

    const s = scout?.summary;

    const kpiCards = [
        {
            label: 'Gols Sofridos/Jogo',
            value: s?.avgGoalsConceded ?? '—',
            icon: ShieldAlert,
            color: 'text-red-400',
            bg: 'bg-red-400/10',
            warn: parseFloat(s?.avgGoalsConceded) > 25,
        },
        {
            label: '% Gols de 7m',
            value: s?.sevenMetersPercent ? `${s.sevenMetersPercent}%` : '—',
            icon: Target,
            color: 'text-amber-400',
            bg: 'bg-amber-400/10',
            warn: (s?.sevenMetersPercent || 0) > 30,
        },
        {
            label: '% Contra-ataques',
            value: s?.counterPercent ? `${s.counterPercent}%` : '—',
            icon: Zap,
            color: 'text-blue-400',
            bg: 'bg-blue-400/10',
            warn: (s?.counterPercent || 0) > 20,
        },
        {
            label: 'Maior Vulnerabilidade',
            value: s?.biggestVulnerability?.replace(/_/g, ' ') ?? '—',
            icon: AlertTriangle,
            color: 'text-ha-yellow',
            bg: 'bg-ha-yellow/10',
        },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">Scout Defensivo</h1>
                <p className="text-sm text-ha-muted mt-0.5">Análise inteligente dos gols sofridos — identifique vulnerabilidades</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-4 gap-4">
                {kpiCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div key={card.label} className={`ha-card ${card.warn ? 'border-red-500/30 bg-red-500/5' : ''}`}>
                            <div className="flex items-start gap-3">
                                <div className={`w-10 h-10 rounded-lg ${card.bg} flex items-center justify-center flex-shrink-0`}>
                                    <Icon className={`w-5 h-5 ${card.color}`} />
                                </div>
                                <div className="min-w-0">
                                    <div className="text-xs text-ha-muted leading-tight">{card.label}</div>
                                    <div className={`text-xl font-black mt-0.5 leading-none ${card.warn ? 'text-red-400' : 'text-ha-text'}`}>
                                        {card.value}
                                    </div>
                                    {card.warn && (
                                        <div className="text-[10px] text-red-400 mt-1 font-medium">⚠ Acima do limite</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-2 gap-4">
                {/* By Type */}
                <div className="ha-card">
                    <p className="ha-section-title">Gols Sofridos por Tipo</p>
                    {scout?.byType?.length > 0 ? (
                        <ResponsiveContainer width="100%" height={240}>
                            <BarChart data={scout.byType} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" stroke="#2E2E3A" horizontal={false} />
                                <XAxis type="number" tick={{ fill: '#8A8A9A', fontSize: 11 }} />
                                <YAxis
                                    dataKey="type"
                                    type="category"
                                    tick={{ fill: '#8A8A9A', fontSize: 11 }}
                                    width={120}
                                    tickFormatter={(v) => v.replace(/_/g, ' ')}
                                />
                                <Tooltip
                                    contentStyle={{ background: '#21212A', border: '1px solid #2E2E3A', borderRadius: 8 }}
                                    labelStyle={{ color: '#F0F0F0' }}
                                />
                                <Bar dataKey="count" fill="#FFD700" radius={4} name="Gols" />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex items-center justify-center h-40 text-ha-muted text-sm">
                            Cadastre gols sofridos nas fichas de partida para ver análises.
                        </div>
                    )}
                </div>

                {/* By Position — Pie */}
                <div className="ha-card">
                    <p className="ha-section-title">Gols Sofridos por Posição do Adversário</p>
                    {scout?.byPosition?.length > 0 ? (
                        <ResponsiveContainer width="100%" height={240}>
                            <PieChart>
                                <Pie
                                    data={scout.byPosition}
                                    dataKey="count"
                                    nameKey="position"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={85}
                                    stroke="none"
                                    label={({ position, percent }) =>
                                        `${position?.replace(/_/g, ' ')} (${(percent * 100).toFixed(0)}%)`
                                    }
                                    labelLine={{ stroke: '#2E2E3A' }}
                                >
                                    {scout.byPosition.map((_: any, i: number) => (
                                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ background: '#21212A', border: '1px solid #2E2E3A', borderRadius: 8 }}
                                    formatter={(val, name) => [val, String(name).replace(/_/g, ' ')]}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex items-center justify-center h-40 text-ha-muted text-sm">
                            Nenhum dado de posição disponível.
                        </div>
                    )}
                </div>

                {/* By Minute/Period */}
                {scout?.byMinute?.length > 0 && (
                    <div className="ha-card col-span-2">
                        <p className="ha-section-title">Distribuição de Gols por Período</p>
                        <ResponsiveContainer width="100%" height={160}>
                            <BarChart data={scout.byMinute}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#2E2E3A" />
                                <XAxis dataKey="period" tick={{ fill: '#8A8A9A', fontSize: 11 }} />
                                <YAxis tick={{ fill: '#8A8A9A', fontSize: 11 }} />
                                <Tooltip
                                    contentStyle={{ background: '#21212A', border: '1px solid #2E2E3A', borderRadius: 8 }}
                                    labelStyle={{ color: '#F0F0F0' }}
                                />
                                <Bar dataKey="count" fill="#EF4444" radius={4} name="Gols Sofridos" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </div>

            {/* Insight Box */}
            {s?.biggestVulnerability && s.biggestVulnerability !== 'N/A' && (
                <div className="ha-card border-l-2 border-l-ha-yellow bg-ha-yellow/5">
                    <div className="flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-ha-yellow flex-shrink-0 mt-0.5" />
                        <div>
                            <div className="font-semibold text-ha-text">Insight de Treino</div>
                            <p className="text-sm text-ha-muted mt-1">
                                Somos mais vulneráveis a gols de{' '}
                                <span className="text-ha-yellow font-semibold">
                                    {s.biggestVulnerability.replace(/_/g, ' ')}
                                </span>
                                . Recomenda-se focar o treino defensivo nessa posição e rever a marcação individual.
                                {s.sevenMetersPercent > 25 && ` A alta taxa de penaltis (${s.sevenMetersPercent}%) indica infrações desnecessárias — revisar posicionamento defensivo.`}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
