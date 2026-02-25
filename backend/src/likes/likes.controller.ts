import {
  Controller,
  Post,
  Delete,
  Get,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { LikesService } from './likes.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('blogs/:blogId/like')
@UseGuards(JwtAuthGuard)
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async like(
    @Param('blogId') blogId: string,
    @CurrentUser() user: { id: string },
  ) {
    return this.likesService.likeBlog(blogId, user.id);
  }

  @Delete()
  @HttpCode(HttpStatus.OK)
  async unlike(
    @Param('blogId') blogId: string,
    @CurrentUser() user: { id: string },
  ) {
    return this.likesService.unlikeBlog(blogId, user.id);
  }

  @Get('status')
  async checkStatus(
    @Param('blogId') blogId: string,
    @CurrentUser() user: { id: string },
  ) {
    return this.likesService.checkLikeStatus(blogId, user.id);
  }
}
