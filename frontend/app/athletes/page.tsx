'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { athleteApi } from '@/lib/api';
import { ChevronDown, ChevronRight, Plus, Search, Users } from 'lucide-react';
import Link from 'next/link';
import { AthleteModal } from '@/components/athletes/AthleteModal';

// Fotos por posição
const POSITION_PHOTOS: Record<string, string> = {
    GOLEIRO: '/athletes/goleiro.png',
    PONTA_ESQUERDA: '/athletes/ponta.png',
    PONTA_DIREITA: '/athletes/ponta.png',
    ARMADOR_ESQUERDO: '/athletes/armador.png',
    ARMADOR_CENTRAL: '/athletes/armador.png',
    ARMADOR_DIREITO: '/athletes/armador.png',
    PIVO: '/athletes/pivo.png',
};

const POSITION_LABELS: Record<string, string> = {
    GOLEIRO: 'Goleiro',
    PONTA_ESQUERDA: 'Ponta Esquerda',
    PONTA_DIREITA: 'Ponta Direita',
    ARMADOR_ESQUERDO: 'Armador Esquerdo',
    ARMADOR_CENTRAL: 'Armador Central',
    ARMADOR_DIREITO: 'Armador Direito',
    PIVO: 'Pivô',
};

const POSITION_ORDER = [
    'GOLEIRO', 'PONTA_ESQUERDA', 'PONTA_DIREITA',
    'ARMADOR_ESQUERDO', 'ARMADOR_CENTRAL', 'ARMADOR_DIREITO', 'PIVO',
];

const STATUS_ORDER = ['ATIVO', 'RECUPERACAO', 'LESIONADO', 'AFASTADO'];

const STATUS_CONFIG: Record<string, { label: string; color: string; dot: string }> = {
    ATIVO: { label: 'Ativo', color: 'text-green-400', dot: 'bg-green-400' },
    LESIONADO: { label: 'Lesionado', color: 'text-red-400', dot: 'bg-red-400' },
    RECUPERACAO: { label: 'Recuperação', color: 'text-amber-400', dot: 'bg-amber-400' },
    AFASTADO: { label: 'Afastado', color: 'text-ha-muted', dot: 'bg-ha-muted' },
};

export default function AthletesPage() {
    const [search, setSearch] = useState('');
    const [openPositions, setOpenPositions] = useState<Set<string>>(new Set(POSITION_ORDER));
    const [openStatuses, setOpenStatuses] = useState<Set<string>>(new Set());
    const [isModalOpen, setIsModalOpen] = useState(false);

    const { data: athletes = [], isLoading } = useQuery({
        queryKey: ['athletes'],
        queryFn: () => athleteApi.getAll(),
    });

    const filtered = (athletes as any[]).filter((a) =>
        a.name.toLowerCase().includes(search.toLowerCase()) ||
        a.jerseyNumber.toString().includes(search)
    );

    // Group by position > status
    const byPosition: Record<string, Record<string, any[]>> = {};
    for (const pos of POSITION_ORDER) {
        const group = filtered.filter((a) => a.position === pos);
        if (group.length === 0) continue;
        byPosition[pos] = {};
        for (const st of STATUS_ORDER) {
            const sub = group.filter((a) => a.status === st);
            if (sub.length > 0) byPosition[pos][st] = sub;
        }
    }

    const togglePosition = (pos: string) => {
        setOpenPositions((prev) => {
            const n = new Set(prev);
            n.has(pos) ? n.delete(pos) : n.add(pos);
            return n;
        });
    };

    const toggleStatus = (key: string) => {
        setOpenStatuses((prev) => {
            const n = new Set(prev);
            n.has(key) ? n.delete(key) : n.add(key);
            return n;
        });
    };

    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Atletas</h1>
                    <p className="text-sm text-ha-muted mt-0.5">{(athletes as any[]).length} atletas no elenco</p>
                </div>
                <button onClick={() => setIsModalOpen(true)} className="ha-btn-primary">
                    <Plus className="w-4 h-4" /> Novo Atleta
                </button>
            </div>

            {/* Search */}
            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ha-muted" />
                <input
                    className="ha-input pl-9"
                    placeholder="Buscar atleta ou número..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {/* Accordion */}
            {isLoading ? (
                <div className="text-ha-muted text-sm animate-pulse py-8 text-center">Carregando...</div>
            ) : Object.keys(byPosition).length === 0 ? (
                <div className="ha-card flex flex-col items-center justify-center py-16 gap-3">
                    <Users className="w-12 h-12 text-ha-border" />
                    <p className="text-ha-muted">Nenhum atleta encontrado.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {POSITION_ORDER.filter((p) => byPosition[p]).map((position) => {
                        const isOpenPos = openPositions.has(position);
                        const statusGroups = byPosition[position];
                        const totalInPos = Object.values(statusGroups).flat().length;
                        const photo = POSITION_PHOTOS[position];

                        return (
                            <div key={position} className="ha-card overflow-hidden p-0">
                                {/* Position Header */}
                                <button
                                    onClick={() => togglePosition(position)}
                                    className="w-full flex items-center gap-4 px-5 py-4 hover:bg-ha-surface/60 transition-colors group"
                                >
                                    <div className="w-10 h-10 rounded-lg overflow-hidden border border-ha-border flex-shrink-0">
                                        <img src={photo} alt={POSITION_LABELS[position]} className="w-full h-full object-cover object-top" />
                                    </div>
                                    <span className="flex-1 text-left font-bold text-ha-yellow">
                                        {POSITION_LABELS[position]}
                                    </span>
                                    <span className="text-xs text-ha-muted bg-ha-surface px-2 py-0.5 rounded-full">
                                        {totalInPos} atleta{totalInPos !== 1 ? 's' : ''}
                                    </span>
                                    {isOpenPos
                                        ? <ChevronDown className="w-4 h-4 text-ha-muted" />
                                        : <ChevronRight className="w-4 h-4 text-ha-muted" />}
                                </button>

                                {/* Status sub-accordions */}
                                {isOpenPos && (
                                    <div className="border-t border-ha-border divide-y divide-ha-border/50">
                                        {STATUS_ORDER.filter((s) => statusGroups[s]).map((status) => {
                                            const athletes = statusGroups[status];
                                            const sc = STATUS_CONFIG[status];
                                            const subKey = `${position}-${status}`;
                                            const isOpenSt = !openStatuses.has(subKey); // open by default

                                            return (
                                                <div key={status}>
                                                    {/* Status Header */}
                                                    <button
                                                        onClick={() => toggleStatus(subKey)}
                                                        className="w-full flex items-center gap-3 px-6 py-2.5 bg-ha-surface/30 hover:bg-ha-surface/60 transition-colors"
                                                    >
                                                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${sc.dot}`} />
                                                        <span className={`text-xs font-semibold uppercase tracking-wider ${sc.color}`}>
                                                            {sc.label}
                                                        </span>
                                                        <span className="text-xs text-ha-muted ml-1">({athletes.length})</span>
                                                        <div className="flex-1" />
                                                        {isOpenSt
                                                            ? <ChevronDown className="w-3 h-3 text-ha-muted" />
                                                            : <ChevronRight className="w-3 h-3 text-ha-muted" />}
                                                    </button>

                                                    {/* Athletes list */}
                                                    {isOpenSt && (
                                                        <div className="divide-y divide-ha-border/30">
                                                            {athletes.map((athlete: any) => {
                                                                const age = athlete.birthDate
                                                                    ? Math.floor((Date.now() - new Date(athlete.birthDate).getTime()) / (365.25 * 24 * 3600 * 1000))
                                                                    : '?';

                                                                return (
                                                                    <Link
                                                                        key={athlete.id}
                                                                        href={`/athlete/${athlete.id}`}
                                                                        className="flex items-center gap-4 px-8 py-3.5 hover:bg-ha-yellow/5 transition-colors group"
                                                                    >
                                                                        {/* Photo */}
                                                                        <div className="w-12 h-12 rounded-xl overflow-hidden border-2 border-ha-border group-hover:border-ha-yellow/40 transition-colors flex-shrink-0 relative">
                                                                            <img
                                                                                src={athlete.photoUrl || photo}
                                                                                alt={athlete.name}
                                                                                className="w-full h-full object-cover object-top"
                                                                            />
                                                                            {/* Jersey overlay */}
                                                                            <div className="absolute bottom-0 right-0 w-5 h-5 bg-ha-yellow text-black text-[10px] font-black flex items-center justify-center rounded-tl-md">
                                                                                {athlete.jerseyNumber}
                                                                            </div>
                                                                        </div>

                                                                        {/* Name + details */}
                                                                        <div className="flex-1 min-w-0">
                                                                            <div className="font-semibold text-ha-text group-hover:text-ha-yellow transition-colors truncate">
                                                                                {athlete.name}
                                                                            </div>
                                                                            <div className="text-xs text-ha-muted mt-0.5 flex items-center gap-2">
                                                                                <span>{age} anos</span>
                                                                                {athlete.nationality && (
                                                                                    <>
                                                                                        <span className="text-ha-border">·</span>
                                                                                        <span>{athlete.nationality}</span>
                                                                                    </>
                                                                                )}
                                                                                <span className="text-ha-border">·</span>
                                                                                <span>{athlete.dominantHand === 'RIGHT' ? 'Canhoto ✋' : 'Destro 🤚'}</span>
                                                                            </div>
                                                                        </div>

                                                                        {/* Biometrics */}
                                                                        <div className="hidden md:flex items-center gap-4 text-xs text-ha-muted">
                                                                            <div className="text-center">
                                                                                <div className="font-bold text-ha-text">{athlete.height} cm</div>
                                                                                <div>Altura</div>
                                                                            </div>
                                                                            <div className="text-center">
                                                                                <div className="font-bold text-ha-text">{athlete.weight} kg</div>
                                                                                <div>Peso</div>
                                                                            </div>
                                                                        </div>

                                                                        <ChevronRight className="w-4 h-4 text-ha-border group-hover:text-ha-yellow transition-colors" />
                                                                    </Link>
                                                                );
                                                            })}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            <AthleteModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        </div>
    );
}
