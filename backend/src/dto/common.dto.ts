import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CommonDto {
  @IsOptional()
  @IsString()
  id?: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;
}
