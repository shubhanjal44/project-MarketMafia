import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

@Injectable()
export class CronService {
  private readonly logger = new Logger(CronService.name);

  constructor(
    private prisma: PrismaService,
    @InjectQueue('email') private emailQueue: Queue,
  ) {}

  // Run every minute in development, every night at 2 AM in production
  @Cron(process.env.NODE_ENV === 'production' ? '0 2 * * *' : '* * * * *')
  async handleReminderNotifications() {
    this.logger.log('Running reminder notifications cron job');

    try {
      // Find competitions starting in the next 24 hours
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      const upcomingCompetitions = await this.prisma.competition.findMany({
        where: {
          regDeadline: {
            gte: new Date(),
            lte: tomorrow,
          },
        },
        include: {
          registrations: {
            include: {
              user: true,
            },
          },
        },
      });

      let jobsQueued = 0;

      for (const competition of upcomingCompetitions) {
        for (const registration of competition.registrations) {
          // Queue reminder notification job
          await this.emailQueue.add('reminder:notify', {
            registrationId: registration.id,
            userId: registration.userId,
            competitionId: competition.id,
          });
          jobsQueued++;
        }
      }

      this.logger.log(`Queued ${jobsQueued} reminder notification jobs for ${upcomingCompetitions.length} competitions`);
    } catch (error) {
      this.logger.error('Failed to process reminder notifications:', error);
    }
  }

  // Run every day at 3 AM to clean up old data
  @Cron('0 3 * * *')
  async handleDataCleanup() {
    this.logger.log('Running data cleanup cron job');

    try {
      // Clean up old mailbox entries (older than 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const deletedMailboxes = await this.prisma.mailBox.deleteMany({
        where: {
          sentAt: {
            lt: thirtyDaysAgo,
          },
        },
      });

      // Clean up old failed jobs (older than 7 days)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const deletedFailedJobs = await this.prisma.failedJob.deleteMany({
        where: {
          createdAt: {
            lt: sevenDaysAgo,
          },
        },
      });

      this.logger.log(`Cleaned up ${deletedMailboxes.count} old mailbox entries and ${deletedFailedJobs.count} old failed jobs`);
    } catch (error) {
      this.logger.error('Failed to process data cleanup:', error);
    }
  }
}