import { Transform, Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  description: string;
  price: number;
  publishedYear: number;
  rating: number;
  imageUrl: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export class BooksQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize = 12;

  @IsOptional()
  @Transform(({ value }) => String(value ?? '').trim())
  @IsString()
  search = '';

  @IsOptional()
  @Transform(({ value }) => String(value ?? '').trim())
  @IsString()
  category = '';
}
