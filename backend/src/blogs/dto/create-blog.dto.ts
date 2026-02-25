import { IsString, IsBoolean, IsOptional, MinLength, MaxLength } from 'class-validator';

export class CreateBlogDto {
  @IsString()
  @MinLength(3, { message: 'Title must be at least 3 characters' })
  @MaxLength(200)
  title!: string;

  @IsString()
  @MinLength(10, { message: 'Content must be at least 10 characters' })
  @MaxLength(500000, { message: 'Content is too large' })
  content!: string;

  @IsBoolean()
  @IsOptional()
  isPublished?: boolean;
}
