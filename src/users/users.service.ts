import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import path from 'path/win32';
import fs from 'fs';
export type PaymentStatus = 'pending' | 'approved';
export type User = {
  id: number;
  cpf: string;
  name: string;
  saldo: number;
  payments?: Payment[];
};

export type Payment = {
  id: number;
  amount: number;
  description: string;
  status: PaymentStatus;
  createdAt: string;
};

export type UsersData = {
  users: User[];
};

@Injectable()
export class UsersService {
  private readonly usersPath = path.resolve(process.cwd(), 'users.json');

  private readUsersFromFile(): UsersData {
    const usersData = fs.readFileSync(this.usersPath, 'utf8');
    return JSON.parse(usersData);
  }
  createUser(cpf: string, name: string, saldo: number): object {
    if (!cpf || !name || saldo === undefined) {
      throw new BadRequestException('User Already Exists');
    }

    const users = this.readUsersFromFile();

    if (users.users.some((u: any) => u.cpf === cpf)) {
      throw new BadRequestException('User Already Exists');
    }

    const newUser = {
      id: users.users.length + 1,
      cpf: cpf,
      name: name,
      saldo: Math.max(0, saldo),
    };
    users.users.push(newUser);
    fs.writeFileSync(this.usersPath, JSON.stringify(users, null, 2));
    return newUser;
  }
  updateUserName(cpf: string, newName: string): object {
    if (
      !cpf ||
      !newName ||
      typeof newName !== 'string' ||
      newName.trim().length === 0
    ) {
      throw new BadRequestException('Invalid input parameters');
    }

    const users = this.readUsersFromFile();
    const user = users.users.find((u: any) => u.cpf === cpf);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const userIndex = users.users.findIndex((u: any) => u.cpf === cpf);
    users.users[userIndex] = { ...user, name: newName.trim() };
    fs.writeFileSync(this.usersPath, JSON.stringify(users, null, 2));
    return users.users[userIndex];
  }
  addBalance(cpf: string, amount: number): object {
    if (!cpf || typeof amount !== 'number' || amount < 0) {
      throw new BadRequestException('Invalid input parameters');
    }

    const users = this.readUsersFromFile();
    const user = users.users.find((u: any) => u.cpf === cpf);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const userIndex = users.users.findIndex((u: any) => u.cpf === cpf);
    const newSaldo = user.saldo + amount;

    users.users[userIndex] = { ...user, saldo: Math.max(0, newSaldo) };
    fs.writeFileSync(this.usersPath, JSON.stringify(users, null, 2));

    return users.users[userIndex];
  }
  createPayment(cpf: string, amount: number, description: string): object {
    if (!cpf || typeof amount !== 'number' || amount <= 0 || !description) {
      throw new BadRequestException('Invalid input parameters');
    }

    const users = this.readUsersFromFile();
    const user = users.users.find((u: any) => u.cpf === cpf);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const payment: Payment = {
      id: Date.now(),
      amount: amount,
      description: description,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    if (!user.payments) {
      user.payments = [];
    }
    user.payments.push(payment);

    const userIndex = users.users.findIndex((u: any) => u.cpf === cpf);
    users.users[userIndex] = user;
    fs.writeFileSync(this.usersPath, JSON.stringify(users, null, 2));

    return payment;
  }
  approvePayment(cpf: string, paymentId: number): object {
    if (!cpf || typeof paymentId !== 'number') {
      throw new BadRequestException('Invalid input parameters');
    }
    const users = this.readUsersFromFile();
    const user = users.users.find((u: any) => u.cpf === cpf);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const payment = user.payments?.find((p: any) => p.id === paymentId);

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    if (payment.status === 'approved') {
      throw new BadRequestException('Payment already approved');
    }

    payment.status = 'approved';
    user.saldo -= payment.amount;
    const userIndex = users.users.findIndex((u: any) => u.cpf === cpf);
    users.users[userIndex] = user;
    fs.writeFileSync(this.usersPath, JSON.stringify(users, null, 2));

    return payment;
  }
  getPaymentsByUser(cpf: string, status?: PaymentStatus): object {
    if (!cpf) {
      throw new BadRequestException('Invalid input parameters');
    }

    const users = this.readUsersFromFile();
    const user = users.users.find((u: any) => u.cpf === cpf);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.payments || user.payments.length === 0) {
      return [];
    }

    if (status) {
      return user.payments.filter((p: any) => p.status === status);
    }

    return user.payments;
  }
}
