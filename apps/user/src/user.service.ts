import { Injectable } from '@nestjs/common';
import { PrismaService } from '@app/prisma';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  getHello(): string {
    return 'Hello World!';
  }

  async create(
    data: Partial<{ username: string; password: string; email: string }>,
  ) {
    const username = data?.username?.trim();
    const password = data?.password?.trim();
    const email = data?.email?.trim();

    if (!username || !password || !email) {
      return {
        success: false,
        message: '用户名、密码和邮箱不能为空',
      };
    }

    const existing = await this.prisma.client.user.findFirst({
      where: {
        OR: [{ username }, { email }],
      },
    });

    if (existing) {
      return {
        success: false,
        message: '用户名或邮箱已存在',
      };
    }

    const user = await this.prisma.client.user.create({
      data: {
        username,
        password,
        email,
      },
      select: {
        id: true,
        username: true,
        email: true,
        createTime: true,
      },
    });

    return {
      success: true,
      message: '注册成功',
      data: user,
    };
  }
}
