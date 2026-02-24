'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { athleteApi } from '@/lib/api';
import { useForm } from 'react-hook-form';
import { X } from 'lucide-react';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    athleteId: string;
}

export function EvaluationModal({ isOpen, onClose, athleteId }: Props) {
    const qc = useQueryClient();
    const { register, handleSubmit, reset } = useForm({
        defaultValues: { date: new Date().toISOString().split('T')[0] },
    });

    const mutation = useMutation({
        mutationFn: (data: any) => athleteApi.addEvaluation(athleteId, data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['athlete', athleteId] });
            onClose();
            reset();
        },
    });

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/70" onClick={onClose} />
            <div className="relative bg-ha-card border border-ha-border rounded-xl w-full max-w-lg mx-4 p-6 shadow-2xl animate-slide-in">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-bold">Cadastrar Avaliação Física</h2>
                    <button onClick={onClose} className="ha-btn-ghost w-8 h-8 p-0"><X className="w-4 h-4" /></button>
                </div>

                <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <div className="col-span-2">
                            <label className="block text-xs text-ha-muted mb-1.5">Data da Avaliação *</label>
                            <input type="date" {...register('date', { required: true })} className="ha-input" />
                        </div>
                        <div>
                            <label className="block text-xs text-ha-muted mb-1.5">Peso (kg)</label>
                            <input type="number" step="0.1" {...register('weight', { valueAsNumber: true })} className="ha-input" placeholder="85.5" />
                        </div>
                        <div>
                            <label className="block text-xs text-ha-muted mb-1.5">Altura (cm)</label>
                            <input type="number" step="0.1" {...register('height', { valueAsNumber: true })} className="ha-input" placeholder="192.0" />
                        </div>
                        <div>
                            <label className="block text-xs text-ha-muted mb-1.5">% Gordura Corporal</label>
                            <input type="number" step="0.1" {...register('bodyFat', { valueAsNumber: true })} className="ha-input" placeholder="12.5" />
                        </div>
                        <div>
                            <label className="block text-xs text-ha-muted mb-1.5">Salto Vertical (cm)</label>
                            <input type="number" step="0.1" {...register('verticalJump', { valueAsNumber: true })} className="ha-input" placeholder="68" />
                        </div>
                        <div>
                            <label className="block text-xs text-ha-muted mb-1.5">Sprint 30m (seg)</label>
                            <input type="number" step="0.01" {...register('sprintTime', { valueAsNumber: true })} className="ha-input" placeholder="4.12" />
                        </div>
                        <div>
                            <label className="block text-xs text-ha-muted mb-1.5">VO2 Máx.</label>
                            <input type="number" step="0.1" {...register('vo2Max', { valueAsNumber: true })} className="ha-input" placeholder="58.3" />
                        </div>
                        <div>
                            <label className="block text-xs text-ha-muted mb-1.5">Força de Preensão (kg)</label>
                            <input type="number" step="0.1" {...register('gripStrength', { valueAsNumber: true })} className="ha-input" placeholder="55" />
                        </div>
                        <div>
                            <label className="block text-xs text-ha-muted mb-1.5">Agilidade T-Test (seg)</label>
                            <input type="number" step="0.01" {...register('agility', { valueAsNumber: true })} className="ha-input" placeholder="9.8" />
                        </div>
                        <div>
                            <label className="block text-xs text-ha-muted mb-1.5">Avaliador</label>
                            <input {...register('evaluator')} className="ha-input" placeholder="Dr. João" />
                        </div>
                        <div className="col-span-2">
                            <label className="block text-xs text-ha-muted mb-1.5">Observações</label>
                            <textarea {...register('notes')} className="ha-input h-16 resize-none" placeholder="Condições, observações médicas..." />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={onClose} className="ha-btn-ghost">Cancelar</button>
                        <button type="submit" className="ha-btn-primary" disabled={mutation.isPending}>
                            {mutation.isPending ? 'Salvando...' : 'Salvar Avaliação'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
