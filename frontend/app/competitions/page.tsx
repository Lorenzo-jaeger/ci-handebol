'use client';

import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { competitionApi } from '@/lib/api';
import { Plus, Trophy, Upload, ImageIcon, Calendar, CheckCircle } from 'lucide-react';

export default function CompetitionsPage() {
    const [selected, setSelected] = useState<string | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [ocrResult, setOcrResult] = useState<any>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [showNewComp, setShowNewComp] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);
    const qc = useQueryClient();

    const { data: competitions = [] } = useQuery({
        queryKey: ['competitions'],
        queryFn: competitionApi.getAll,
    });

    const { data: matches = [] } = useQuery({
        queryKey: ['matches', selected],
        queryFn: () => competitionApi.getMatches(selected!),
        enabled: !!selected,
    });

    const createCompMutation = useMutation({
        mutationFn: competitionApi.create,
        onSuccess: () => { qc.invalidateQueries({ queryKey: ['competitions'] }); setShowNewComp(false); },
    });

    const handleImageUpload = async (file: File) => {
        if (!selected) return;
        setIsUploading(true);
        setPreview(URL.createObjectURL(file));
        try {
            const result = await competitionApi.uploadClassification(selected, file);
            setOcrResult(result);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Competições</h1>
                    <p className="text-sm text-ha-muted mt-0.5">{competitions.length} competições cadastradas</p>
                </div>
                <button onClick={() => setShowNewComp(true)} className="ha-btn-primary">
                    <Plus className="w-4 h-4" /> Nova Competição
                </button>
            </div>

            <div className="grid grid-cols-3 gap-4 xl:grid-cols-4">
                {/* Competition List */}
                <div className="col-span-1 space-y-2">
                    <p className="ha-section-title">Competições</p>
                    {competitions.map((comp: any) => (
                        <button
                            key={comp.id}
                            onClick={() => { setSelected(comp.id); setOcrResult(null); setPreview(null); }}
                            className={`w-full text-left p-3 rounded-lg border transition-all ${selected === comp.id
                                    ? 'bg-ha-yellow/10 border-ha-yellow/40 text-ha-yellow'
                                    : 'ha-card border-ha-border hover:border-ha-yellow/20'
                                }`}
                        >
                            <div className="flex items-center gap-2">
                                <Trophy className="w-4 h-4 flex-shrink-0" />
                                <div className="min-w-0">
                                    <div className="text-sm font-medium truncate">{comp.name}</div>
                                    <div className="text-xs text-ha-muted">{comp.season} · {comp._count?.matches || 0} partidas</div>
                                </div>
                            </div>
                        </button>
                    ))}
                    {competitions.length === 0 && (
                        <p className="text-sm text-ha-muted text-center py-4">Nenhuma competição.</p>
                    )}
                </div>

                {/* Competition Detail */}
                {selected ? (
                    <div className="col-span-2 xl:col-span-3 space-y-4">
                        {/* Partidas */}
                        <div className="ha-card">
                            <p className="ha-section-title">Partidas</p>
                            {matches.length > 0 ? (
                                <div className="space-y-2">
                                    {matches.map((m: any) => (
                                        <div key={m.id} className="flex items-center gap-4 p-3 bg-ha-surface rounded-lg">
                                            <Calendar className="w-4 h-4 text-ha-muted flex-shrink-0" />
                                            <div className="flex-1">
                                                <span className="text-sm font-medium text-ha-text">vs {m.opponent}</span>
                                                <span className="text-xs text-ha-muted ml-2">Rod. {m.round}</span>
                                            </div>
                                            <div className="text-sm">
                                                <span className={m.goalsFor > m.goalsAgainst ? 'text-green-400' : m.goalsFor < m.goalsAgainst ? 'text-red-400' : 'text-ha-muted'}>
                                                    {m.goalsFor} x {m.goalsAgainst}
                                                </span>
                                            </div>
                                            <div className="text-xs text-ha-muted">
                                                {new Date(m.date).toLocaleDateString('pt-BR')}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-ha-muted text-center py-4">Nenhuma partida cadastrada.</p>
                            )}
                        </div>

                        {/* OCR Upload */}
                        <div className="ha-card space-y-4">
                            <div>
                                <p className="ha-section-title">Tabela de Classificação — Inteligência OCR</p>
                                <p className="text-xs text-ha-muted">
                                    Faça upload de uma imagem da tabela de classificação. O sistema irá extrair automaticamente pontos, gols marcados e sofridos.
                                </p>
                            </div>

                            <div
                                className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${preview ? 'border-ha-yellow/40 bg-ha-yellow/5' : 'border-ha-border hover:border-ha-yellow/30 hover:bg-ha-yellow/5'
                                    }`}
                                onClick={() => fileRef.current?.click()}
                            >
                                <input
                                    ref={fileRef}
                                    type="file"
                                    accept="image/*"
                                    hidden
                                    onChange={(e) => { if (e.target.files?.[0]) handleImageUpload(e.target.files[0]); }}
                                />
                                {preview ? (
                                    <div className="flex flex-col items-center gap-3">
                                        <img src={preview} alt="Preview" className="max-h-40 rounded-lg object-contain" />
                                        {isUploading && (
                                            <div className="flex items-center gap-2 text-sm text-ha-yellow">
                                                <div className="w-3 h-3 rounded-full bg-ha-yellow animate-ping" />
                                                Processando OCR...
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-3 text-ha-muted">
                                        <ImageIcon className="w-10 h-10" />
                                        <div>
                                            <p className="text-sm font-medium text-ha-text">Clique para fazer upload</p>
                                            <p className="text-xs mt-0.5">PNG, JPG, WEBP — tabela da classificação</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* OCR Result */}
                            {ocrResult && (
                                <div className="bg-ha-surface rounded-lg p-4 border border-green-500/20">
                                    <div className="flex items-center gap-2 mb-3">
                                        <CheckCircle className="w-4 h-4 text-green-400" />
                                        <span className="text-sm font-medium text-green-400">Imagem enviada para processamento</span>
                                    </div>
                                    <p className="text-xs text-ha-muted">
                                        ID do processo: <span className="font-mono text-ha-text">{ocrResult.id}</span>
                                    </p>
                                    <p className="text-xs text-ha-muted mt-1">
                                        Status: <span className="text-ha-yellow font-medium">{ocrResult.status}</span>
                                        {' '}— O resultado estará disponível em instantes.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="col-span-2 xl:col-span-3 flex items-center justify-center">
                        <div className="text-center">
                            <Trophy className="w-16 h-16 text-ha-border mx-auto mb-3" />
                            <p className="text-ha-muted">Selecione uma competição para ver os detalhes</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Nova Competição Modal */}
            {showNewComp && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/70" onClick={() => setShowNewComp(false)} />
                    <div className="relative bg-ha-card border border-ha-border rounded-xl w-full max-w-md mx-4 p-6 shadow-2xl animate-slide-in">
                        <h2 className="text-lg font-bold mb-4">Nova Competição</h2>
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                const fd = new FormData(e.target as HTMLFormElement);
                                createCompMutation.mutate(Object.fromEntries(fd));
                            }}
                            className="space-y-3"
                        >
                            <div>
                                <label className="block text-xs text-ha-muted mb-1.5">Nome *</label>
                                <input name="name" required className="ha-input" placeholder="Liga Nacional" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs text-ha-muted mb-1.5">Temporada *</label>
                                    <input name="season" required className="ha-input" placeholder="2025" />
                                </div>
                                <div>
                                    <label className="block text-xs text-ha-muted mb-1.5">Tipo</label>
                                    <select name="type" className="ha-input">
                                        <option value="CAMPEONATO">Campeonato</option>
                                        <option value="COPA">Copa</option>
                                        <option value="AMISTOSO">Amistoso</option>
                                        <option value="TORNEIO">Torneio</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs text-ha-muted mb-1.5">Data de Início *</label>
                                <input type="date" name="startDate" required className="ha-input" />
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                                <button type="button" onClick={() => setShowNewComp(false)} className="ha-btn-ghost">Cancelar</button>
                                <button type="submit" className="ha-btn-primary" disabled={createCompMutation.isPending}>
                                    {createCompMutation.isPending ? 'Criando...' : 'Criar Competição'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
