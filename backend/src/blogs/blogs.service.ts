import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBlogDto, UpdateBlogDto } from './dto';

@Injectable()
export class BlogsService {
  constructor(private readonly prisma: PrismaService) {}

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }

  private async ensureUniqueSlug(slug: string, excludeId?: string): Promise<string> {
    let uniqueSlug = slug;
    let counter = 0;

    while (true) {
      const existing = await this.prisma.blog.findUnique({
        where: { slug: uniqueSlug },
      });

      if (!existing || existing.id === excludeId) {
        return uniqueSlug;
      }

      counter++;
      uniqueSlug = `${slug}-${counter}`;
    }
  }

  async create(userId: string, dto: CreateBlogDto) {
    const baseSlug = this.generateSlug(dto.title);
    const slug = await this.ensureUniqueSlug(baseSlug);

    return this.prisma.blog.create({
      data: {
        title: dto.title,
        content: dto.content,
        slug,
        isPublished: dto.isPublished ?? false,
        userId,
      },
      include: {
        author: {
          select: { id: true, email: true, name: true },
        },
        _count: {
          select: { likes: true, comments: true },
        },
      },
    });
  }

  async findAllByUser(userId: string) {
    return this.prisma.blog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { likes: true, comments: true },
        },
      },
    });
  }

  async findOneByUser(id: string, userId: string) {
    const blog = await this.prisma.blog.findUnique({
      where: { id },
      include: {
        author: {
          select: { id: true, email: true, name: true },
        },
        _count: {
          select: { likes: true, comments: true },
        },
      },
    });

    if (!blog) {
      throw new NotFoundException('Blog not found');
    }

    if (blog.userId !== userId) {
      throw new ForbiddenException('You can only access your own blogs');
    }

    return blog;
  }

  async update(id: string, userId: string, dto: UpdateBlogDto) {
    const blog = await this.prisma.blog.findUnique({ where: { id } });

    if (!blog) {
      throw new NotFoundException('Blog not found');
    }

    if (blog.userId !== userId) {
      throw new ForbiddenException('You can only edit your own blogs');
    }

    const data: Record<string, unknown> = { ...dto };

    if (dto.title && dto.title !== blog.title) {
      const baseSlug = this.generateSlug(dto.title);
      data.slug = await this.ensureUniqueSlug(baseSlug, id);
    }

    return this.prisma.blog.update({
      where: { id },
      data,
      include: {
        author: {
          select: { id: true, email: true, name: true },
        },
        _count: {
          select: { likes: true, comments: true },
        },
      },
    });
  }

  async remove(id: string, userId: string) {
    const blog = await this.prisma.blog.findUnique({ where: { id } });

    if (!blog) {
      throw new NotFoundException('Blog not found');
    }

    if (blog.userId !== userId) {
      throw new ForbiddenException('You can only delete your own blogs');
    }

    await this.prisma.blog.delete({ where: { id } });

    return { message: 'Blog deleted successfully' };
  }
}
