import { Type } from 'class-transformer';
import { IsArray, IsNotEmpty, IsString, ValidateNested } from 'class-validator';
import { CommonDto } from './common.dto.js';

export class HomeCommonSegmentDto {
  @IsString()
  @IsNotEmpty()
  eyebrow: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;
}

export class HomeSegmentDto extends HomeCommonSegmentDto {
  @IsString()
  @IsNotEmpty()
  imageURL: string;

  @IsString()
  @IsNotEmpty()
  buttonText: string;

  @IsString()
  @IsNotEmpty()
  buttonLink: string;
}

export class HomeTopDto extends HomeSegmentDto {
  @IsString()
  @IsNotEmpty()
  secondaryButtonText: string;

  @IsString()
  @IsNotEmpty()
  secondaryButtonLink: string;
}

export class WhyChooseUsDto extends HomeCommonSegmentDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CommonDto)
  features: CommonDto[];
}

export class HomeContentDto {
  @ValidateNested()
  @Type(() => HomeTopDto)
  header: HomeTopDto;

  @ValidateNested()
  @Type(() => HomeSegmentDto)
  introduction: HomeSegmentDto;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CommonDto)
  statistics: CommonDto[];

  @ValidateNested()
  @Type(() => HomeSegmentDto)
  services: HomeSegmentDto;

  @ValidateNested()
  @Type(() => HomeSegmentDto)
  gallery: HomeSegmentDto;

  @ValidateNested()
  @Type(() => WhyChooseUsDto)
  whyChooseUs: WhyChooseUsDto;

  @ValidateNested()
  @Type(() => HomeSegmentDto)
  callToAction: HomeSegmentDto;
}
