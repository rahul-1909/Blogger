import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class LikesService {
  constructor(private readonly prisma: PrismaService) {}

  async likeBlog(blogId: string, userId: string) {
    const blog = await this.prisma.blog.findUnique({
      where: { id: blogId },
    });

    if (!blog || !blog.isPublished) {
      throw new NotFoundException('Blog not found');
    }

    try {
      await this.prisma.like.create({
        data: { userId, blogId },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('You have already liked this blog');
      }
      throw error;
    }

    const likeCount = await this.prisma.like.count({
      where: { blogId },
    });

    return { liked: true, likeCount };
  }

  async unlikeBlog(blogId: string, userId: string) {
    const blog = await this.prisma.blog.findUnique({
      where: { id: blogId },
    });

    if (!blog) {
      throw new NotFoundException('Blog not found');
    }

    const like = await this.prisma.like.findUnique({
      where: {
        userId_blogId: { userId, blogId },
      },
    });

    if (!like) {
      throw new NotFoundException('Like not found');
    }

    await this.prisma.like.delete({
      where: { id: like.id },
    });

    const likeCount = await this.prisma.like.count({
      where: { blogId },
    });

    return { liked: false, likeCount };
  }

  async checkLikeStatus(blogId: string, userId: string) {
    const like = await this.prisma.like.findUnique({
      where: {
        userId_blogId: { userId, blogId },
      },
    });

    return { liked: !!like };
  }
}
