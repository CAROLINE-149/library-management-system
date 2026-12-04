import {
  BadRequestException, ConflictException, Injectable, NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const LOAN_DAYS = 14;
const FINE_PER_DAY = 0.5;

// which status changes are legal
const TRANSITIONS: Record<BorrowStatus, BorrowStatus[]> = {
  PENDING: [BorrowStatus.APPROVED, BorrowStatus.REJECTED],
  APPROVED: [BorrowStatus.RETURNED],
  REJECTED: [],
  RETURNED: [],
};

const userSelect = { select: { id: true, name: true, email: true } }; // never the password

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const ids = dto.bookIds;

    const found = await this.prisma.book.findMany({
      where: { id: { in: ids } },
      select: { id: true },
    });
    if (found.length !== ids.length) {
      const known = new Set(found.map((b) => b.id));
      const missing = ids.filter((id) => !known.has(id));
      throw new NotFoundException(`Book(s) not found: ${missing.join(', ')}`);
    }

    const open = await this.prisma.borrowRequest.findMany({
      where: {
        userId,
        bookId: { in: ids },
        status: { in: [BorrowStatus.PENDING, BorrowStatus.APPROVED] },
      },
      select: { bookId: true },
    });
    if (open.length > 0) {
      throw new ConflictException(
        `You already have an open request for book(s): ${open.map((o) => o.bookId).join(', ')}`,
      );
    }

    // all-or-nothing: either every request is created or none are
    return this.prisma.$transaction(
      ids.map((bookId) =>
        this.prisma.borrowRequest.create({
          data: { userId, bookId },
          include: { book: true },
        }),
      ),
    );
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: { book: true },
      orderBy: { requestedAt: 'desc' },
    });
  }

  findAll(status?: BorrowStatus) {
    return this.prisma.borrowRequest.findMany({
      where: status ? { status } : {},
      include: { book: true, user: userSelect },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async updateStatus(id: number, status: BorrowStatus) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException(`Borrow request ${id} not found`);

    if (!TRANSITIONS[request.status].includes(status)) {
      throw new BadRequestException(`Cannot change status from ${request.status} to ${status}`);
    }

    const data: {
      status: BorrowStatus;
      dueDate?: Date;
      returnedAt?: Date;
      fineAmount?: number;
    } = { status };

    if (status === BorrowStatus.APPROVED) {
      await this.assertCopyAvailable(request.bookId);
      const due = new Date();
      due.setDate(due.getDate() + LOAN_DAYS);
      data.dueDate = due;
    }

    if (status === BorrowStatus.RETURNED) {
      const returnedAt = new Date();
      data.returnedAt = returnedAt;
      data.fineAmount = calculateFine(request.dueDate!, returnedAt, FINE_PER_DAY);
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data,
      include: { book: true, user: userSelect },
    });
  }

  // copies currently out = APPROVED requests that haven't been returned
  private async assertCopyAvailable(bookId: number) {
    const book = await this.prisma.book.findUnique({ where: { id: bookId } });
    if (!book) throw new NotFoundException(`Book ${bookId} not found`);
    const out = await this.prisma.borrowRequest.count({
      where: { bookId, status: BorrowStatus.APPROVED },
    });
    if (out >= book.totalCopies) {
      throw new ConflictException('No copies available to lend right now');
    }
  }
}