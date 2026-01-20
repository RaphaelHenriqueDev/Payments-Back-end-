import { Controller, Get, Post, Put, Query } from '@nestjs/common';
import { UsersService } from './users.service';
import type { PaymentStatus } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly userService: UsersService) {}

  @Get('payments')
  getUserPayments(
    @Query('cpf') cpf: string,
    @Query('status') status?: PaymentStatus,
  ): object {
    if (status && status !== 'pending' && status !== 'approved') {
      return JSON.parse(
        '{"statusCode": 400, "message": "Invalid payment status"}',
      );
    }
    return this.userService.getPaymentsByUser(cpf, status);
  }
  @Post('add')
  createUser(
    @Query('cpf') cpf: string,
    @Query('name') name: string,
    @Query('saldo') saldo: number,
  ): object {
    saldo = Number(saldo);
    return this.userService.createUser(cpf, name, saldo);
  }

  @Put('update-name')
  updateUserName(
    @Query('cpf') cpf: string,
    @Query('newName') newName: string,
  ): object {
    return this.userService.updateUserName(cpf, newName);
  }
  @Put('add-balance')
  addBalance(
    @Query('cpf') cpf: string,
    @Query('amount') amount: number,
  ): object {
    amount = Number(amount);
    return this.userService.addBalance(cpf, amount);
  }
  @Post('create-payment')
  createPayment(
    @Query('cpf') cpf: string,
    @Query('amount') amount: number,
    @Query('description') description: string,
  ): object {
    amount = Number(amount);
    return this.userService.createPayment(cpf, amount, description);
  }
  @Put('approve-payment')
  approvePayment(
    @Query('cpf') cpf: string,
    @Query('paymentId') paymentId: number,
  ): object {
    paymentId = Number(paymentId);
    return this.userService.approvePayment(cpf, paymentId);
  }
}
