import { IsString, IsArray, IsOptional, IsNumber, IsDateString, Min } from 'class-validator';

export class CreateCompetitionDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];

  @IsNumber()
  @Min(1)
  capacity: number;

  @IsDateString()
  regDeadline: string;
}