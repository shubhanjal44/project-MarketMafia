import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { PrismaService } from '../prisma/prisma.service';
import { Logger } from '@nestjs/common';

@Processor('email')
export class EmailProcessor {
  private readonly logger = new Logger(EmailProcessor.name);

  constructor(private prisma: PrismaService) {}

  @Process('registration:confirmation')
  async handleRegistrationConfirmation(job: Job) {
    const { registrationId, userId, competitionId } = job.data;
    
    try {
      // Verify registration still exists
      const registration = await this.prisma.registration.findUnique({
        where: { id: registrationId },
        include: {
          user: true,
          competition: true,
        },
      });

      if (!registration) {
        this.logger.warn(`Registration ${registrationId} not found`);
        return;
      }

      // Simulate sending confirmation email by storing in mailbox
      await this.prisma.mailBox.create({
        data: {
          userId,
          to: registration.user.email,
          subject: `Registration Confirmed: ${registration.competition.title}`,
          body: `Dear ${registration.user.name},\n\nYour registration for "${registration.competition.title}" has been confirmed!\n\nCompetition Details:\n- Title: ${registration.competition.title}\n- Description: ${registration.competition.description}\n- Registration Deadline: ${registration.competition.regDeadline}\n\nThank you for participating!\n\nBest regards,\nMini Compete Team`,
        },
      });

      this.logger.log(`Confirmation email sent for registration ${registrationId}`);
    } catch (error) {
      this.logger.error(`Failed to process registration confirmation for ${registrationId}:`, error);
      throw error; // This will trigger retry logic
    }
  }

  @Process('reminder:notify')
  async handleReminderNotification(job: Job) {
    const { registrationId, userId, competitionId } = job.data;
    
    try {
      // Verify registration still exists
      const registration = await this.prisma.registration.findUnique({
        where: { id: registrationId },
        include: {
          user: true,
          competition: true,
        },
      });

      if (!registration) {
        this.logger.warn(`Registration ${registrationId} not found for reminder`);
        return;
      }

      // Simulate sending reminder email by storing in mailbox
      await this.prisma.mailBox.create({
        data: {
          userId,
          to: registration.user.email,
          subject: `Reminder: ${registration.competition.title} starts soon!`,
          body: `Dear ${registration.user.name},\n\nThis is a reminder that "${registration.competition.title}" is starting soon!\n\nCompetition Details:\n- Title: ${registration.competition.title}\n- Description: ${registration.competition.description}\n- Registration Deadline: ${registration.competition.regDeadline}\n\nDon't forget to prepare!\n\nBest regards,\nMini Compete Team`,
        },
      });

      this.logger.log(`Reminder email sent for registration ${registrationId}`);
    } catch (error) {
      this.logger.error(`Failed to process reminder notification for ${registrationId}:`, error);
      throw error; // This will trigger retry logic
    }
  }
}