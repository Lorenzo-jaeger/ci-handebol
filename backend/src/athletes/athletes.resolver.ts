import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { AthletesService } from './athletes.service';
import { AthleteEntity } from './athlete.entity';
import { CreateAthleteDto, UpdateAthleteDto } from './athletes.dto';

@Resolver(() => AthleteEntity)
export class AthletesResolver {
    constructor(private readonly athletesService: AthletesService) { }

    @Query(() => [AthleteEntity], { name: 'athletes' })
    findAll(
        @Args('position', { nullable: true }) position?: string,
        @Args('status', { nullable: true }) status?: string,
    ) {
        return this.athletesService.findAll(position, status);
    }

    @Query(() => AthleteEntity, { name: 'athlete' })
    findOne(@Args('id', { type: () => ID }) id: string) {
        return this.athletesService.findOne(id);
    }

    @Mutation(() => AthleteEntity)
    createAthlete(@Args('input') input: CreateAthleteDto) {
        return this.athletesService.create(input);
    }

    @Mutation(() => AthleteEntity)
    updateAthlete(
        @Args('id', { type: () => ID }) id: string,
        @Args('input') input: UpdateAthleteDto,
    ) {
        return this.athletesService.update(id, input);
    }

    @Mutation(() => AthleteEntity)
    removeAthlete(@Args('id', { type: () => ID }) id: string) {
        return this.athletesService.remove(id);
    }
}
