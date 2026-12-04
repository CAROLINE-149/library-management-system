import { IsDateString, IsInt, Min } from 'class-validator';

export class CreateBookingDto {
  @IsInt() @Min(1)
  spaceId: number;

  @IsDateString() // ISO 8601, e.g. 2026-12-10T14:00:00.000Z
  startTime: string;

  @IsDateString()
  endTime: string;
}