import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { AuthedRequest } from '../auth/authed-request';

@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BookingsController {
  constructor(private service: BookingsService) {}

  @Get('spaces') // feeds the dropdown
  listSpaces() {
    return this.service.listSpaces();
  }

  @Post()
  create(@Req() req: AuthedRequest, @Body() dto: CreateBookingDto) {
    return this.service.create(req.user.userId, dto);
  }

  @Get('mine')
  findMine(@Req() req: AuthedRequest) {
    return this.service.findMine(req.user.userId);
  }

  @Get() // admin: view all bookings
  @Roles('LIBRARIAN')
  findAll() {
    return this.service.findAll();
  }
}