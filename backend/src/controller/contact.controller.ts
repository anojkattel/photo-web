import { Body, Controller, Get, Inject, Post, UseGuards } from '@nestjs/common';
import { CONTACT_SERVICE } from '../constants.js';
import type { CONTACTSERVICETYPE } from '../services/contact.service.js';
import { AuthGuard } from '../services/auth.guard.js';
import type { ContactContent } from '../model/contact.model.js';

@Controller('contact')
export class ContactController {
  constructor(
    @Inject(CONTACT_SERVICE)
    private readonly contactService: CONTACTSERVICETYPE,
  ) {}

  @Get('getContactContent')
  async getContactContent() {
    const result = await this.contactService.getContactContent();
    return {
      success: true,
      message: 'Contact content retrived successfully.',
      data: result,
    };
  }

  //Create/update contact content
  @Post('createUpdateContactService')
  @UseGuards(AuthGuard)
  async createUpdateContactService(@Body() content: ContactContent) {
    const result =
      await this.contactService.createUpdateContactService(content);

    return {
      success: true,
      message: 'Contact content updated successfully',
      data: result,
    };
  }
}
