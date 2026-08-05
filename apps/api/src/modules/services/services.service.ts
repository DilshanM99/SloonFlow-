import { db } from '@sloon/db';
import { AppError } from '../../lib/app-error.js';
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
  CreateServiceInput,
  UpdateServiceInput,
  StylistServiceOverrideInput,
} from '@sloon/types';

export class ServicesService {
  // ─── Service Category Methods ─────────────────────────────────────────────

  async listCategories(companyId: number) {
    return db.serviceCategory.findMany({
      where: { companyId },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: {
        _count: { select: { services: true } },
      },
    });
  }

  async createCategory(companyId: number, data: CreateCategoryInput, createdBy: number) {
    const existing = await db.serviceCategory.findFirst({
      where: { companyId, name: data.name },
    });
    if (existing) {
      throw AppError.conflict(`A category named "${data.name}" already exists`);
    }

    return db.serviceCategory.create({
      data: {
        companyId,
        name: data.name,
        description: data.description,
        sortOrder: data.sortOrder ?? 0,
        createdBy,
        updatedBy: createdBy,
      },
    });
  }

  async updateCategory(companyId: number, categoryId: number, data: UpdateCategoryInput, updatedBy: number) {
    const category = await db.serviceCategory.findFirst({
      where: { id: categoryId, companyId },
    });
    if (!category) {
      throw AppError.notFound('Service Category');
    }

    if (data.name && data.name !== category.name) {
      const existing = await db.serviceCategory.findFirst({
        where: { companyId, name: data.name, id: { not: categoryId } },
      });
      if (existing) {
        throw AppError.conflict(`A category named "${data.name}" already exists`);
      }
    }

    return db.serviceCategory.update({
      where: { id: categoryId },
      data: {
        name: data.name ?? undefined,
        description: data.description,
        sortOrder: data.sortOrder !== undefined ? data.sortOrder : undefined,
        updatedBy,
      },
    });
  }

  async deleteCategory(companyId: number, categoryId: number) {
    const category = await db.serviceCategory.findFirst({
      where: { id: categoryId, companyId },
      include: {
        _count: { select: { services: true } },
      },
    });
    if (!category) {
      throw AppError.notFound('Service Category');
    }

    if (category._count.services > 0) {
      throw AppError.conflict(
        `Cannot delete category "${category.name}" because it contains ${category._count.services} service(s). Reassign or delete them first.`,
      );
    }

    await db.serviceCategory.delete({
      where: { id: categoryId },
    });
  }

  // ─── Service Methods ──────────────────────────────────────────────────────

  async listServices(companyId: number, query: { categoryId?: number; isActive?: boolean }) {
    const where: any = { companyId };
    if (query.categoryId !== undefined) {
      where.categoryId = query.categoryId;
    }
    if (query.isActive !== undefined) {
      where.isActive = query.isActive;
    }

    return db.service.findMany({
      where,
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: {
        category: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async getService(companyId: number, serviceId: number) {
    const service = await db.service.findFirst({
      where: { id: serviceId, companyId },
      include: {
        category: {
          select: { id: true, name: true },
        },
        stylistServices: {
          include: {
            user: {
              select: { id: true, firstName: true, lastName: true },
            },
          },
        },
      },
    });
    if (!service) {
      throw AppError.notFound('Service');
    }
    return service;
  }

  async createService(companyId: number, data: CreateServiceInput, createdBy: number) {
    if (data.categoryId) {
      const category = await db.serviceCategory.findFirst({
        where: { id: data.categoryId, companyId },
      });
      if (!category) {
        throw AppError.badRequest('Invalid category ID');
      }
    }

    const existing = await db.service.findFirst({
      where: { companyId, name: data.name },
    });
    if (existing) {
      throw AppError.conflict(`A service named "${data.name}" already exists`);
    }

    return db.service.create({
      data: {
        companyId,
        categoryId: data.categoryId,
        name: data.name,
        description: data.description,
        basePrice: data.basePrice,
        promotionalPrice: data.promotionalPrice,
        baseDuration: data.baseDuration,
        bufferTime: data.bufferTime ?? 0,
        sortOrder: data.sortOrder ?? 0,
        createdBy,
        updatedBy: createdBy,
      },
    });
  }

  async updateService(companyId: number, serviceId: number, data: UpdateServiceInput, updatedBy: number) {
    const service = await db.service.findFirst({
      where: { id: serviceId, companyId },
    });
    if (!service) {
      throw AppError.notFound('Service');
    }

    if (data.categoryId) {
      const category = await db.serviceCategory.findFirst({
        where: { id: data.categoryId, companyId },
      });
      if (!category) {
        throw AppError.badRequest('Invalid category ID');
      }
    }

    if (data.name && data.name !== service.name) {
      const existing = await db.service.findFirst({
        where: { companyId, name: data.name, id: { not: serviceId } },
      });
      if (existing) {
        throw AppError.conflict(`A service named "${data.name}" already exists`);
      }
    }

    return db.service.update({
      where: { id: serviceId },
      data: {
        categoryId: data.categoryId,
        name: data.name ?? undefined,
        description: data.description,
        basePrice: data.basePrice ?? undefined,
        promotionalPrice: data.promotionalPrice,
        baseDuration: data.baseDuration ?? undefined,
        bufferTime: data.bufferTime !== undefined ? data.bufferTime : undefined,
        isActive: data.isActive !== undefined ? data.isActive : undefined,
        sortOrder: data.sortOrder !== undefined ? data.sortOrder : undefined,
        updatedBy,
      },
    });
  }

  async deleteService(companyId: number, serviceId: number) {
    // Soft delete to protect historical bookings
    const service = await db.service.findFirst({
      where: { id: serviceId, companyId },
    });
    if (!service) {
      throw AppError.notFound('Service');
    }

    await db.service.update({
      where: { id: serviceId },
      data: { isActive: false },
    });
  }

  // ─── Stylist Service Override Methods ──────────────────────────────────────

  async listStylistOverrides(companyId: number, serviceId: number) {
    const service = await db.service.findFirst({
      where: { id: serviceId, companyId },
    });
    if (!service) {
      throw AppError.notFound('Service');
    }

    return db.stylistService.findMany({
      where: { serviceId, companyId },
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
    });
  }

  async upsertStylistOverride(
    companyId: number,
    serviceId: number,
    data: StylistServiceOverrideInput,
  ) {
    // Verify service belongs to company
    const service = await db.service.findFirst({
      where: { id: serviceId, companyId },
    });
    if (!service) {
      throw AppError.notFound('Service');
    }

    // Verify stylist belongs to company
    const stylist = await db.user.findFirst({
      where: { id: data.stylistId, companyId },
    });
    if (!stylist) {
      throw AppError.badRequest('Invalid stylist ID');
    }

    const existing = await db.stylistService.findFirst({
      where: { userId: data.stylistId, serviceId },
    });

    if (existing) {
      return db.stylistService.update({
        where: { id: existing.id },
        data: {
          price: data.price,
          duration: data.duration,
        },
      });
    } else {
      return db.stylistService.create({
        data: {
          companyId,
          userId: data.stylistId,
          serviceId,
          price: data.price,
          duration: data.duration,
        },
      });
    }
  }

  async removeStylistOverride(companyId: number, serviceId: number, stylistId: number) {
    const record = await db.stylistService.findFirst({
      where: { serviceId, userId: stylistId, companyId },
    });
    if (!record) {
      throw AppError.notFound('Stylist service override');
    }

    await db.stylistService.delete({
      where: { id: record.id },
    });
  }
}
