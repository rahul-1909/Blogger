import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class PublicService {
  constructor(private readonly prisma: PrismaService) {}

  async getFeed(query: PaginationDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [blogs, total] = await Promise.all([
      this.prisma.blog.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          title: true,
          slug: true,
          content: true,
          summary: true,
          isPublished: true,
          createdAt: true,
          updatedAt: true,
          author: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          _count: {
            select: {
              likes: true,
              comments: true,
            },
          },
        },
      }),
      this.prisma.blog.count({ where: { isPublished: true } }),
    ]);

    const formattedBlogs = blogs.map((blog) => {
      // Extract first image from HTML content before truncating
      const imgMatch = blog.content.match(/<img[^>]+src=["']([^"']+)["']/i);
      const coverImage = imgMatch ? imgMatch[1] : null;

      // Strip HTML tags for clean text excerpt
      const plainText = blog.content
        .replace(/<[^>]*>/g, '')
        .replace(/&nbsp;/g, ' ')
        .trim();
      const excerpt = plainText.length > 200 ? plainText.substring(0, 200) + '...' : plainText;

      return {
        ...blog,
        content: excerpt,
        coverImage,
        likeCount: blog._count.likes,
        commentCount: blog._count.comments,
      };
    });

    return {
      data: formattedBlogs,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
    };
  }

  async getBlogBySlug(slug: string) {
    const blog = await this.prisma.blog.findUnique({
      where: { slug },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
        comments: {
          orderBy: { createdAt: 'desc' },
          take: 20,
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!blog || !blog.isPublished) {
      throw new NotFoundException('Blog not found');
    }

    return {
      ...blog,
      likeCount: blog._count.likes,
      commentCount: blog._count.comments,
    };
  }
}
