'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { athleteApi } from '@/lib/api';
import { ArrowLeft, Plus, Edit, Camera, Activity } from 'lucide-react';
import Link from 'next/link';
import {
    RadarChart, PolarGrid, PolarAngleAxis, Radar,
    ResponsiveContainer, Tooltip, Legend,
} from 'recharts';
import { EvaluationModal } from '@/components/athletes/EvaluationModal';

const statusConfig: Record<string, { label: string; color: string }> = {
    ATIVO: { label: 'Ativo', color: 'ha-badge-active' },
    LESIONADO: { label: 'Lesionado', color: 'ha-badge-injured' },
    RECUPERACAO: { label: 'Recuperação', color: 'ha-badge-recovery' },
    AFASTADO: { label: 'Afastado', color: 'ha-badge-recovery' },
};

export default function AthleteProfilePage({ params }: { params: { id: string } }) {
    const [isEvalModalOpen, setIsEvalModalOpen] = useState(false);

    const { data: athlete, isLoading } = useQuery({
        queryKey: ['athlete', params.id],
        queryFn: () => athleteApi.getOne(params.id),
    });

    const { data: teamAvg } = useQuery({
        queryKey: ['team-averages'],
        queryFn: athleteApi.getTeamAverages,
    });

    if (isLoading) {
        return <div className="text-ha-muted text-center py-16 animate-pulse">Carregando perfil...</div>;
    }

    if (!athlete) {
        return <div className="text-ha-muted text-center py-16">Atleta não encontrado.</div>;
    }

    const sc = statusConfig[athlete.status] || statusConfig.ATIVO;
    const latestEval = athlete.evaluations?.[0];

    // Build radar data
    const radarData = [
        {
            metric: 'Salto',
            atual: latestEval?.verticalJump || 0,
            media: teamAvg?.verticalJump || 0,
            max: 100,
        },
        {
            metric: 'VO2 Max',
            atual: latestEval?.vo2Max || 0,
            media: teamAvg?.vo2Max || 0,
            max: 80,
        },
        {
            metric: 'Força',
            atual: latestEval?.gripStrength || 0,
            media: teamAvg?.gripStrength || 0,
            max: 80,
        },
        {
            metric: 'Agilidade',
            atual: latestEval ? Math.max(0, 20 - (latestEval.agility || 12)) * 5 : 0,
            media: teamAvg ? Math.max(0, 20 - (teamAvg.agility || 12)) * 5 : 0,
            max: 100,
        },
        {
            metric: '% G. Corporal',
            atual: latestEval ? Math.max(0, 30 - (latestEval.bodyFat || 15)) * 3.3 : 0,
            media: teamAvg ? Math.max(0, 30 - (teamAvg.bodyFat || 15)) * 3.3 : 0,
            max: 100,
        },
    ];

    const age = athlete.birthDate
        ? Math.floor((Date.now() - new Date(athlete.birthDate).getTime()) / (365.25 * 24 * 3600 * 1000))
        : '?';

    return (
        <div className="space-y-6">
            {/* Back */}
            <Link href="/athletes" className="inline-flex items-center gap-1.5 text-sm text-ha-muted hover:text-ha-text transition-colors">
                <ArrowLeft className="w-4 h-4" /> Voltar para Atletas
            </Link>

            {/* Hero Header */}
            <div className="ha-card relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-ha-yellow/5 via-transparent to-transparent pointer-events-none" />
                <div className="flex items-start gap-5">
                    <div className="relative group">
                        <div className="w-24 h-24 rounded-xl bg-ha-yellow/10 border-2 border-ha-yellow/30 flex items-center justify-center text-ha-yellow text-3xl font-black">
                            #{athlete.jerseyNumber}
                        </div>
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <h1 className="text-2xl font-black text-ha-text">{athlete.name}</h1>
                                <div className="flex items-center gap-3 mt-1">
                                    <span className="text-sm text-ha-yellow font-semibold">
                                        {athlete.position.replace(/_/g, ' ')}
                                    </span>
                                    <span className="text-ha-border">·</span>
                                    <span className="text-sm text-ha-muted">{athlete.nationality}</span>
                                    <span className="text-ha-border">·</span>
                                    <span className="text-sm text-ha-muted">{age} anos</span>
                                </div>
                                <div className="mt-2">
                                    <span className={sc.color}>{sc.label}</span>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsEvalModalOpen(true)}
                                className="ha-btn-primary flex-shrink-0"
                            >
                                <Plus className="w-4 h-4" /> Cadastrar Avaliação Física
                            </button>
                        </div>

                        {/* Bio stats */}
                        <div className="grid grid-cols-4 gap-3 mt-4">
                            {[
                                { label: 'Peso', value: `${athlete.weight} kg` },
                                { label: 'Altura', value: `${athlete.height} cm` },
                                { label: 'Mão', value: athlete.dominantHand === 'RIGHT' ? 'Direita' : 'Esquerda' },
                                { label: 'Avaliações', value: athlete.evaluations?.length || 0 },
                            ].map((s) => (
                                <div key={s.label} className="bg-ha-surface rounded-lg p-3 text-center">
                                    <div className="text-xs text-ha-muted">{s.label}</div>
                                    <div className="font-bold text-ha-text mt-0.5">{s.value}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-5 gap-4">
                {/* Radar Chart */}
                <div className="ha-card col-span-2">
                    <p className="ha-section-title">Análise Comparativa</p>
                    {latestEval ? (
                        <>
                            <ResponsiveContainer width="100%" height={260}>
                                <RadarChart data={radarData}>
                                    <PolarGrid stroke="#2E2E3A" />
                                    <PolarAngleAxis dataKey="metric" tick={{ fill: '#8A8A9A', fontSize: 11 }} />
                                    <Radar
                                        name="Atleta"
                                        dataKey="atual"
                                        stroke="#FFD700"
                                        fill="#FFD700"
                                        fillOpacity={0.15}
                                    />
                                    <Radar
                                        name="Média do Time"
                                        dataKey="media"
                                        stroke="#3B82F6"
                                        fill="#3B82F6"
                                        fillOpacity={0.1}
                                    />
                                    <Tooltip
                                        contentStyle={{ background: '#21212A', border: '1px solid #2E2E3A', borderRadius: 8 }}
                                        labelStyle={{ color: '#F0F0F0' }}
                                    />
                                    <Legend />
                                </RadarChart>
                            </ResponsiveContainer>
                            <div className="text-xs text-ha-muted text-center mt-1">
                                Última avaliação: {new Date(latestEval.date).toLocaleDateString('pt-BR')}
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-48 text-center">
                            <Activity className="w-10 h-10 text-ha-border mb-2" />
                            <p className="text-sm text-ha-muted">Nenhuma avaliação registrada.</p>
                            <button onClick={() => setIsEvalModalOpen(true)} className="ha-btn-primary mt-3 text-xs py-1.5">
                                Cadastrar agora
                            </button>
                        </div>
                    )}
                </div>

                {/* Timeline histórico */}
                <div className="ha-card col-span-3 overflow-y-auto max-h-80">
                    <div className="flex items-center justify-between mb-4">
                        <p className="ha-section-title mb-0">Histórico de Avaliações</p>
                    </div>
                    {athlete.evaluations?.length > 0 ? (
                        <div className="space-y-3">
                            {athlete.evaluations.map((ev: any) => (
                                <div key={ev.id} className="flex gap-4 p-3 bg-ha-surface rounded-lg">
                                    <div className="w-1 bg-ha-yellow/40 rounded-full flex-shrink-0" />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-ha-text">
                                                {new Date(ev.date).toLocaleDateString('pt-BR')}
                                            </span>
                                            {ev.evaluator && <span className="text-xs text-ha-muted">{ev.evaluator}</span>}
                                        </div>
                                        <div className="grid grid-cols-3 gap-2 mt-2">
                                            {[
                                                { label: 'Peso', v: ev.weight ? `${ev.weight}kg` : null },
                                                { label: 'Salto', v: ev.verticalJump ? `${ev.verticalJump}cm` : null },
                                                { label: 'VO2', v: ev.vo2Max ? `${ev.vo2Max}` : null },
                                                { label: '% Gordura', v: ev.bodyFat ? `${ev.bodyFat}%` : null },
                                                { label: 'Sprint', v: ev.sprintTime ? `${ev.sprintTime}s` : null },
                                                { label: 'Força', v: ev.gripStrength ? `${ev.gripStrength}kg` : null },
                                            ].filter((x) => x.v).map((s) => (
                                                <div key={s.label} className="text-xs">
                                                    <span className="text-ha-muted">{s.label}: </span>
                                                    <span className="text-ha-text font-medium">{s.v}</span>
                                                </div>
                                            ))}
                                        </div>
                                        {ev.notes && <p className="text-xs text-ha-muted mt-1.5 italic">{ev.notes}</p>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-ha-muted text-center py-8">Sem histórico de avaliações.</p>
                    )}
                </div>
            </div>

            {/* Lesões */}
            {athlete.injuryHistory?.length > 0 && (
                <div className="ha-card">
                    <p className="ha-section-title">Histórico de Lesões</p>
                    <div className="space-y-2">
                        {athlete.injuryHistory.map((inj: any) => (
                            <div key={inj.id} className="flex items-center gap-4 p-3 bg-ha-surface rounded-lg">
                                <div className={`w-2 h-2 rounded-full ${inj.returnStatus ? 'bg-green-400' : 'bg-red-400'}`} />
                                <div className="flex-1">
                                    <span className="text-sm font-medium text-ha-text">{inj.injuryType}</span>
                                    <span className="text-ha-muted mx-2">·</span>
                                    <span className="text-sm text-ha-muted">{inj.bodyPart}</span>
                                </div>
                                <div className="text-xs text-ha-muted">
                                    {new Date(inj.startDate).toLocaleDateString('pt-BR')}
                                    {inj.endDate && ` → ${new Date(inj.endDate).toLocaleDateString('pt-BR')}`}
                                </div>
                                <div className={`text-xs font-medium ${inj.returnStatus ? 'text-green-400' : 'text-red-400'}`}>
                                    {inj.returnStatus ? 'Recuperado' : 'Em tratamento'}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <EvaluationModal
                isOpen={isEvalModalOpen}
                onClose={() => setIsEvalModalOpen(false)}
                athleteId={params.id}
            />
        </div>
    );
}
