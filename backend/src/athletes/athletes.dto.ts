import { InputType, Field, PartialType } from '@nestjs/graphql';
import { IsString, IsNotEmpty, IsNumber, IsOptional, IsEnum, IsDateString } from 'class-validator';

@InputType()
export class CreateAthleteDto {
    @Field()
    @IsString()
    @IsNotEmpty()
    name: string;

    @Field()
    @IsNumber()
    jerseyNumber: number;

    @Field()
    @IsString()
    @IsNotEmpty()
    position: string;

    @Field({ nullable: true })
    @IsOptional()
    @IsString()
    photoUrl?: string;

    @Field()
    @IsDateString()
    birthDate: string;

    @Field()
    @IsNumber()
    weight: number;

    @Field()
    @IsNumber()
    height: number;

    @Field({ nullable: true })
    @IsOptional()
    @IsString()
    dominantHand?: string;

    @Field({ nullable: true })
    @IsOptional()
    @IsString()
    nationality?: string;

    @Field({ nullable: true })
    @IsOptional()
    @IsString()
    notes?: string;
}

@InputType()
export class UpdateAthleteDto extends PartialType(CreateAthleteDto) {
    @Field({ nullable: true })
    @IsOptional()
    @IsString()
    status?: string;
}
