import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { MESSAGE_SERVICE } from '../constants.js';
import type { MESSAGESERVICETYPE } from '../services/message.service.js';
import type { MessageModel } from '../model/message.model.js';
import { AuthGuard } from '../services/auth.guard.js';

@Controller('message')
export class MessageController {
  constructor(
    @Inject(MESSAGE_SERVICE)
    private readonly messageServices: MESSAGESERVICETYPE,
  ) {}

  @Get('getMessage')
  async getMessages() {
    const result = await this.messageServices.getMessages();
    return {
      sucess: true,
      message: 'Message content retrived successfully.',
      data: result,
    };
  }

  @Post('createNewMessage')
  @UseGuards(AuthGuard)
  async createNewMessage(@Body() content: MessageModel) {
    await this.messageServices.CreateUpdateMessage(content);

    return {
      sucess: true,
      message: 'Message created/updated successfully.',
    };
  }
  @Post('updateMessages')
  async UpdateMessages(@Body() content: MessageModel) {
    const result = await this.messageServices.CreateUpdateMessage(content);

    return {
      sucess: true,
      message: 'Message created/updated successfully.',
      data: result,
    };
  }

  @Delete('deleteMessage/:id')
  @UseGuards(AuthGuard)
  async deleteMessage(@Param('id') id: string) {
    const result = await this.messageServices.deleteMessage(id);
    return {
      sucess: true,
      message: 'Message deleted successfully.',
      data: result,
    };
  }
}
