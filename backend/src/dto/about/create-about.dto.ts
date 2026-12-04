import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CommonDto } from '../common.dto.js';

export class CreateAboutDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  subTitle: string;

  @IsOptional()
  @IsString()
  imageURL?: string;

  @IsString()
  @IsNotEmpty()
  storyTitle: string;

  @IsString()
  @IsNotEmpty()
  buttonText: string;
  @IsString()
  @IsNotEmpty()
  buttonLink: string;
  @IsString()
  @IsNotEmpty()
  yearsOfExperiance: string;
  @IsString()
  @IsNotEmpty()
  storyDescription: string;

  @IsString()
  @IsNotEmpty()
  mission: string;

  @IsString()
  @IsNotEmpty()
  vision: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CommonDto)
  stats?: CommonDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CommonDto)
  values?: CommonDto[];
}
