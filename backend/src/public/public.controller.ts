import { Controller, Get, Param, Query } from '@nestjs/common';
import { PublicService } from './public.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Public } from '../common/decorators/public.decorator';
import { SkipThrottle, Throttle } from '@nestjs/throttler';

@Controller('public')
@Public()
export class PublicController {
  constructor(private readonly publicService: PublicService) {}

  @Get('feed')
  @Throttle({ medium: { limit: 30, ttl: 60000 } })
  async getFeed(@Query() query: PaginationDto) {
    return this.publicService.getFeed(query);
  }

  @Get('blogs/:slug')
  @Throttle({ medium: { limit: 30, ttl: 60000 } })
  async getBlogBySlug(@Param('slug') slug: string) {
    return this.publicService.getBlogBySlug(slug);
  }
}
