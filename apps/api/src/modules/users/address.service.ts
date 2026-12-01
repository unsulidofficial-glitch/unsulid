import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { DbStoreService, AddressRecord } from '@/database/db-store.service';
import { PrismaService } from '@/database/prisma.service';
import { CreateAddressDto, UpdateAddressDto } from './address.dto';
import * as crypto from 'crypto';

@Injectable()
export class AddressService {
  constructor(
    private readonly store: DbStoreService,
    private readonly prisma: PrismaService
  ) {}

  async listUserAddresses(userId: string): Promise<AddressRecord[]> {
    if (this.prisma.isConnected) {
      const dbAddresses = await this.prisma.address.findMany({
        where: { userId },
        orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
      });
      const mapped = dbAddresses.map((a) => this.mapPrismaAddress(a));
      // Sync cache
      this.store.addresses = [
        ...this.store.addresses.filter((a) => a.userId !== userId),
        ...mapped,
      ];
      return mapped;
    }

    return this.store.addresses
      .filter((a) => a.userId === userId)
      .sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0));
  }

  async getAddress(userId: string, addressId: string): Promise<AddressRecord> {
    if (this.prisma.isConnected) {
      const dbAddr = await this.prisma.address.findUnique({ where: { id: addressId } });
      if (!dbAddr) {
        throw new NotFoundException('Address not found');
      }
      if (dbAddr.userId !== userId) {
        throw new ForbiddenException('Unauthorized access to address');
      }
      return this.mapPrismaAddress(dbAddr);
    }

    const address = this.store.addresses.find((a) => a.id === addressId);
    if (!address) {
      throw new NotFoundException('Address not found');
    }
    if (address.userId !== userId) {
      throw new ForbiddenException('Unauthorized access to address');
    }
    return address;
  }

  async createAddress(userId: string, dto: CreateAddressDto): Promise<AddressRecord> {
    const now = new Date();
    const existing = await this.listUserAddresses(userId);
    const isFirst = existing.length === 0;
    const isDefault = dto.isDefault ?? isFirst;

    if (this.prisma.isConnected) {
      if (isDefault) {
        await this.prisma.address.updateMany({
          where: { userId },
          data: { isDefault: false },
        });
      }

      const created = await this.prisma.address.create({
        data: {
          id: 'addr_' + crypto.randomUUID(),
          userId,
          fullName: dto.fullName.trim(),
          phone: dto.phone.trim(),
          houseBuilding: dto.houseBuilding.trim(),
          streetLocality: dto.streetLocality.trim(),
          city: dto.city.trim(),
          state: dto.state.trim(),
          pinCode: dto.pinCode.trim(),
          deliveryInstructions: dto.deliveryInstructions?.trim() || null,
          isDefault,
        },
      });

      const mapped = this.mapPrismaAddress(created);
      if (isDefault) {
        this.store.addresses
          .filter((a) => a.userId === userId)
          .forEach((a) => (a.isDefault = false));
      }
      this.store.addresses.push(mapped);
      return mapped;
    }

    if (isDefault) {
      existing.forEach((a) => (a.isDefault = false));
    }

    const address: AddressRecord = {
      id: 'addr_' + crypto.randomUUID(),
      userId,
      fullName: dto.fullName.trim(),
      phone: dto.phone.trim(),
      houseBuilding: dto.houseBuilding.trim(),
      streetLocality: dto.streetLocality.trim(),
      city: dto.city.trim(),
      state: dto.state.trim(),
      pinCode: dto.pinCode.trim(),
      deliveryInstructions: dto.deliveryInstructions?.trim(),
      isDefault,
      createdAt: now,
      updatedAt: now,
    };

    this.store.addresses.push(address);
    return address;
  }

  async updateAddress(
    userId: string,
    addressId: string,
    dto: UpdateAddressDto
  ): Promise<AddressRecord> {
    const address = await this.getAddress(userId, addressId);

    if (this.prisma.isConnected) {
      if (dto.isDefault) {
        await this.prisma.address.updateMany({
          where: { userId, id: { not: addressId } },
          data: { isDefault: false },
        });
      }

      const updated = await this.prisma.address.update({
        where: { id: addressId },
        data: {
          fullName: dto.fullName.trim(),
          phone: dto.phone.trim(),
          houseBuilding: dto.houseBuilding.trim(),
          streetLocality: dto.streetLocality.trim(),
          city: dto.city.trim(),
          state: dto.state.trim(),
          pinCode: dto.pinCode.trim(),
          deliveryInstructions: dto.deliveryInstructions?.trim() || null,
          ...(dto.isDefault !== undefined ? { isDefault: dto.isDefault } : {}),
        },
      });

      const mapped = this.mapPrismaAddress(updated);
      const idx = this.store.addresses.findIndex((a) => a.id === addressId);
      if (idx > -1) this.store.addresses[idx] = mapped;
      return mapped;
    }

    if (dto.isDefault) {
      this.store.addresses
        .filter((a) => a.userId === userId && a.id !== addressId)
        .forEach((a) => (a.isDefault = false));
    }

    address.fullName = dto.fullName.trim();
    address.phone = dto.phone.trim();
    address.houseBuilding = dto.houseBuilding.trim();
    address.streetLocality = dto.streetLocality.trim();
    address.city = dto.city.trim();
    address.state = dto.state.trim();
    address.pinCode = dto.pinCode.trim();
    address.deliveryInstructions = dto.deliveryInstructions?.trim();
    if (dto.isDefault !== undefined) {
      address.isDefault = dto.isDefault;
    }
    address.updatedAt = new Date();

    return address;
  }

  async deleteAddress(userId: string, addressId: string) {
    const address = await this.getAddress(userId, addressId);
    if (this.prisma.isConnected) {
      await this.prisma.address.delete({ where: { id: address.id } });
    }
    this.store.addresses = this.store.addresses.filter((a) => a.id !== address.id);
    return { success: true, message: 'Address removed successfully' };
  }

  async setDefault(userId: string, addressId: string): Promise<AddressRecord> {
    const address = await this.getAddress(userId, addressId);
    if (this.prisma.isConnected) {
      await this.prisma.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
      const updated = await this.prisma.address.update({
        where: { id: addressId },
        data: { isDefault: true },
      });
      const mapped = this.mapPrismaAddress(updated);
      this.store.addresses
        .filter((a) => a.userId === userId)
        .forEach((a) => (a.isDefault = a.id === addressId));
      return mapped;
    }

    this.store.addresses
      .filter((a) => a.userId === userId)
      .forEach((a) => (a.isDefault = a.id === addressId));
    address.updatedAt = new Date();
    return address;
  }

  private mapPrismaAddress(a: any): AddressRecord {
    return {
      id: a.id,
      userId: a.userId,
      fullName: a.fullName,
      phone: a.phone,
      houseBuilding: a.houseBuilding,
      streetLocality: a.streetLocality,
      city: a.city,
      state: a.state,
      pinCode: a.pinCode,
      deliveryInstructions: a.deliveryInstructions ?? undefined,
      isDefault: a.isDefault,
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
    };
  }
}
