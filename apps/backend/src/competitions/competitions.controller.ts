import { Controller, Post, Get, Body, Param, UseGuards, Request, Headers } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CompetitionsService } from './competitions.service';
import { CreateCompetitionDto } from './dto/competition.dto';

@Controller('competitions')
export class CompetitionsController {
  constructor(private competitionsService: CompetitionsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async createCompetition(@Request() req, @Body() createCompetitionDto: CreateCompetitionDto) {
    return this.competitionsService.createCompetition(
      req.user.id,
      req.user.role,
      createCompetitionDto,
    );
  }

  @Get()
  async getCompetitions() {
    return this.competitionsService.getCompetitions();
  }

  @Get(':id')
  async getCompetition(@Param('id') id: string) {
    return this.competitionsService.getCompetition(id);
  }

  @Post(':id/register')
  @UseGuards(JwtAuthGuard)
  async registerForCompetition(
    @Param('id') id: string,
    @Request() req,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    return this.competitionsService.registerForCompetition(
      id,
      req.user.id,
      req.user.role,
      idempotencyKey,
    );
  }

  @Get('users/me/registrations')
  @UseGuards(JwtAuthGuard)
  async getUserRegistrations(@Request() req) {
    return this.competitionsService.getUserRegistrations(req.user.id);
  }
}