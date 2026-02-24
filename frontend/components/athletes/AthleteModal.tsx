'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { athleteApi } from '@/lib/api';
import { useForm } from 'react-hook-form';
import { X } from 'lucide-react';

const POSITIONS = [
    'GOLEIRO', 'PONTA_ESQUERDA', 'PONTA_DIREITA',
    'ARMADOR_ESQUERDO', 'ARMADOR_CENTRAL', 'ARMADOR_DIREITO', 'PIVÔ',
];

interface Props {
    isOpen: boolean;
    onClose: () => void;
    athlete?: any;
}

export function AthleteModal({ isOpen, onClose, athlete }: Props) {
    const qc = useQueryClient();
    const { register, handleSubmit, reset } = useForm({ defaultValues: athlete });

    const createMutation = useMutation({
        mutationFn: athleteApi.create,
        onSuccess: () => { qc.invalidateQueries({ queryKey: ['athletes'] }); onClose(); reset(); },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: any) => athleteApi.update(id, data),
        onSuccess: () => { qc.invalidateQueries({ queryKey: ['athletes'] }); onClose(); },
    });

    const onSubmit = (data: any) => {
        if (athlete?.id) {
            updateMutation.mutate({ id: athlete.id, data });
        } else {
            createMutation.mutate(data);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/70" onClick={onClose} />
            <div className="relative bg-ha-card border border-ha-border rounded-xl w-full max-w-lg mx-4 p-6 shadow-2xl animate-slide-in">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-bold">{athlete ? 'Editar Atleta' : 'Novo Atleta'}</h2>
                    <button onClick={onClose} className="ha-btn-ghost w-8 h-8 p-0"><X className="w-4 h-4" /></button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <div className="col-span-2">
                            <label className="block text-xs text-ha-muted mb-1.5">Nome Completo *</label>
                            <input {...register('name', { required: true })} className="ha-input" placeholder="Ex: Carlos Silva" />
                        </div>
                        <div>
                            <label className="block text-xs text-ha-muted mb-1.5">Número *</label>
                            <input type="number" {...register('jerseyNumber', { required: true, valueAsNumber: true })} className="ha-input" placeholder="7" />
                        </div>
                        <div>
                            <label className="block text-xs text-ha-muted mb-1.5">Posição *</label>
                            <select {...register('position', { required: true })} className="ha-input">
                                <option value="">Selecionar</option>
                                {POSITIONS.map((p) => <option key={p} value={p}>{p.replace(/_/g, ' ')}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs text-ha-muted mb-1.5">Data de Nascimento *</label>
                            <input type="date" {...register('birthDate', { required: true })} className="ha-input" />
                        </div>
                        <div>
                            <label className="block text-xs text-ha-muted mb-1.5">Mão Dominante</label>
                            <select {...register('dominantHand')} className="ha-input">
                                <option value="RIGHT">Direita</option>
                                <option value="LEFT">Esquerda</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs text-ha-muted mb-1.5">Peso (kg) *</label>
                            <input type="number" step="0.1" {...register('weight', { required: true, valueAsNumber: true })} className="ha-input" placeholder="85.5" />
                        </div>
                        <div>
                            <label className="block text-xs text-ha-muted mb-1.5">Altura (cm) *</label>
                            <input type="number" step="0.1" {...register('height', { required: true, valueAsNumber: true })} className="ha-input" placeholder="192.0" />
                        </div>
                        <div className="col-span-2">
                            <label className="block text-xs text-ha-muted mb-1.5">Observações</label>
                            <textarea {...register('notes')} className="ha-input h-20 resize-none" placeholder="Informações adicionais..." />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={onClose} className="ha-btn-ghost">Cancelar</button>
                        <button
                            type="submit"
                            className="ha-btn-primary"
                            disabled={createMutation.isPending || updateMutation.isPending}
                        >
                            {createMutation.isPending || updateMutation.isPending ? 'Salvando...' : athlete ? 'Atualizar' : 'Cadastrar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
