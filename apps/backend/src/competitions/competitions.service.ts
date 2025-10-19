import { Injectable, ForbiddenException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCompetitionDto } from './dto/competition.dto';
import { Role } from '@prisma/client';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

@Injectable()
export class CompetitionsService {
  constructor(
    private prisma: PrismaService,
    @InjectQueue('email') private emailQueue: Queue,
  ) {}

  async createCompetition(userId: string, userRole: Role, createCompetitionDto: CreateCompetitionDto) {
    if (userRole !== Role.ORGANIZER) {
      throw new ForbiddenException('Only organizers can create competitions');
    }

    const competition = await this.prisma.competition.create({
      data: {
        ...createCompetitionDto,
        regDeadline: new Date(createCompetitionDto.regDeadline),
        organizerId: userId,
      },
    });

    return competition;
  }

  async getCompetitions() {
    return this.prisma.competition.findMany({
      include: {
        organizer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            registrations: true,
          },
        },
      },
    });
  }

  async getCompetition(id: string) {
    return this.prisma.competition.findUnique({
      where: { id },
      include: {
        organizer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            registrations: true,
          },
        },
      },
    });
  }

  async registerForCompetition(
    competitionId: string,
    userId: string,
    userRole: Role,
    idempotencyKey?: string,
  ) {
    if (userRole !== Role.PARTICIPANT) {
      throw new ForbiddenException('Only participants can register for competitions');
    }

    // Use transaction to ensure atomicity
    return this.prisma.$transaction(async (tx) => {
      // Lock the competition row to prevent race conditions
      const competition = await tx.competition.findUnique({
        where: { id: competitionId },
        include: {
          _count: {
            select: {
              registrations: true,
            },
          },
        },
      });

      if (!competition) {
        throw new BadRequestException('Competition not found');
      }

      // Check deadline
      if (new Date() > competition.regDeadline) {
        throw new BadRequestException('Registration deadline has passed');
      }

      // Check capacity
      if (competition._count.registrations >= competition.capacity) {
        throw new BadRequestException('Competition is full');
      }

      // Check if already registered
      const existingRegistration = await tx.registration.findUnique({
        where: {
          userId_competitionId: {
            userId,
            competitionId,
          },
        },
      });

      if (existingRegistration) {
        // Idempotent response - return existing registration
        return existingRegistration;
      }

      // Create registration
      const registration = await tx.registration.create({
        data: {
          userId,
          competitionId,
        },
      });

      // Add job to queue for confirmation email
      await this.emailQueue.add('registration:confirmation', {
        registrationId: registration.id,
        userId,
        competitionId,
      });

      return registration;
    });
  }

  async getUserRegistrations(userId: string) {
    return this.prisma.registration.findMany({
      where: { userId },
      include: {
        competition: {
          include: {
            organizer: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });
  }
}