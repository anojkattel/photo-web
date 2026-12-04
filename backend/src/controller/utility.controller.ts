import { Controller, Get, Inject } from '@nestjs/common';
import type { UtilityServiceType } from '../services/utility.services.js';
import { UTILITY_SERVICE } from '../constants.js';

@Controller('Utility')
export class UtilityController {
  constructor(
    @Inject(UTILITY_SERVICE)
    private readonly utilityServices: UtilityServiceType,
  ) {}

  @Get('Get')
  async getUtilityData() {
    const result = await this.utilityServices.GetUtilityData();
    return {
      success: true,
      message: 'Utility data retived successfully.',
      data: result,
    };
  }
}
