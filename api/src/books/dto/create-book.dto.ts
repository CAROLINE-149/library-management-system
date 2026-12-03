import { IsInt, IsNotEmpty, IsString, Length, MaxLength, Min } from 'class-validator';

export class CreateBookDto {
  @IsString() @IsNotEmpty() @MaxLength(200)
  title: string;

  @IsString() @IsNotEmpty() @MaxLength(100)
  author: string;

  @IsString() @Length(10, 17) // ISBN-10, ISBN-13, or with hyphens
  isbn: string;

  @IsInt() @Min(0)
  totalCopies: number;

  @IsInt() @Min(1)
  genreId: number;
}