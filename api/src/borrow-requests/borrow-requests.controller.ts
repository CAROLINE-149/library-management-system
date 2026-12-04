import {
  Body, Controller, Get, Param, ParseEnumPipe, ParseIntPipe,
  Patch, Post, Query, Req, UseGuards,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { AuthedRequest } from '../auth/authed-request';

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard, RolesGuard) // every route needs a valid token
export class BorrowRequestsController {
  constructor(private service: BorrowRequestsService) {}

  @Post() // any logged-in user
  create(@Req() req: AuthedRequest, @Body() dto: CreateBorrowRequestDto) {
    return this.service.create(req.user.userId, dto);
  }

  @Get('mine') // the user's own requests
  findMine(@Req() req: AuthedRequest) {
    return this.service.findMine(req.user.userId);
  }

  @Get() // admin: list all, optional ?status=PENDING
  @Roles('LIBRARIAN')
  findAll(
    @Query('status', new ParseEnumPipe(BorrowStatus, { optional: true }))
    status?: BorrowStatus,
  ) {
    return this.service.findAll(status);
  }

  @Patch(':id') // admin: change status
  @Roles('LIBRARIAN')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBorrowRequestDto) {
    return this.service.updateStatus(id, dto.status);
  }
}