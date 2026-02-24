import { ObjectType, Field, ID, registerEnumType } from '@nestjs/graphql';

export enum AthletePosition {
    GOLEIRO = 'GOLEIRO',
    PONTA_ESQUERDA = 'PONTA_ESQUERDA',
    PONTA_DIREITA = 'PONTA_DIREITA',
    ARMADOR_ESQUERDO = 'ARMADOR_ESQUERDO',
    ARMADOR_CENTRAL = 'ARMADOR_CENTRAL',
    ARMADOR_DIREITO = 'ARMADOR_DIREITO',
    PIVO = 'PIVO',
}

export enum AthleteStatus {
    ATIVO = 'ATIVO',
    LESIONADO = 'LESIONADO',
    AFASTADO = 'AFASTADO',
    RECUPERACAO = 'RECUPERACAO',
}

registerEnumType(AthletePosition, { name: 'AthletePosition' });
registerEnumType(AthleteStatus, { name: 'AthleteStatus' });

@ObjectType()
export class AthleteEntity {
    @Field(() => ID)
    id: string;

    @Field()
    name: string;

    @Field()
    jerseyNumber: number;

    @Field(() => String)
    position: AthletePosition;

    @Field(() => String)
    status: AthleteStatus;

    @Field({ nullable: true })
    photoUrl?: string;

    @Field()
    birthDate: Date;

    @Field()
    weight: number;

    @Field()
    height: number;

    @Field()
    dominantHand: string;

    @Field()
    nationality: string;

    @Field({ nullable: true })
    notes?: string;

    @Field()
    createdAt: Date;

    @Field()
    updatedAt: Date;
}
