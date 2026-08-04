import { db } from '@sloon/db';

export function getTenantClient(companyId: number, userId?: number) {
  return db.$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          // 1. Skip tenant injection for models without tenant/company context
          const bypassModels = ['Permission', 'RefreshToken', 'RolePermission', 'UserRole'];
          if (bypassModels.includes(model)) {
            return query(args);
          }

          // 2. Adjust keys based on model type (Company model uses 'id', others use 'companyId')
          const tenantField = model === 'Company' ? 'id' : 'companyId';

          // Cast args to any to allow safe parameter mutations
          const queryArgs = args as any;

          // 3. Inject tenant scoping into read/update/delete operations
          if (
            [
              'findFirst',
              'findMany',
              'count',
              'aggregate',
              'groupBy',
              'updateMany',
              'deleteMany',
            ].includes(operation)
          ) {
            queryArgs.where = {
              ...queryArgs.where,
              [tenantField]: companyId,
            };
          } else if (['update', 'delete'].includes(operation)) {
            queryArgs.where = {
              ...queryArgs.where,
              [tenantField]: companyId,
            };
          } else if (operation === 'findUnique') {
            // findUnique does not support arbitrary non-unique where clauses in Prisma types.
            // Convert to findFirst to allow appending companyId safely.
            queryArgs.where = {
              ...queryArgs.where,
              [tenantField]: companyId,
            };
            return (db[model as any] as any).findFirst(queryArgs);
          }

          // 4. Inject companyId into write operations
          if (operation === 'create') {
            queryArgs.data = {
              ...queryArgs.data,
              ...(model !== 'Company' ? { companyId } : {}),
            };
          } else if (operation === 'createMany') {
            if (Array.isArray(queryArgs.data)) {
              queryArgs.data = queryArgs.data.map((item: any) => ({
                ...item,
                ...(model !== 'Company' ? { companyId } : {}),
              }));
            } else {
              queryArgs.data = {
                ...queryArgs.data,
                ...(model !== 'Company' ? { companyId } : {}),
              };
            }
          } else if (operation === 'upsert') {
            queryArgs.create = {
              ...queryArgs.create,
              ...(model !== 'Company' ? { companyId } : {}),
            };
            queryArgs.update = {
              ...queryArgs.update,
              ...(model !== 'Company' ? { companyId } : {}),
            };
            queryArgs.where = {
              ...queryArgs.where,
              [tenantField]: companyId,
            };
          }

          // 5. Auto-inject audit logging columns (createdBy / updatedBy)
          if (userId && model !== 'CompanySetting') {
            const hasAudit = ![
              'CompanySetting',
              'UserBranch',
              'UserRole',
              'RolePermission',
              'BookingService',
              'AuditLog',
            ].includes(model);

            if (hasAudit) {
              if (operation === 'create') {
                queryArgs.data = {
                  ...queryArgs.data,
                  createdBy: userId,
                  updatedBy: userId,
                };
              } else if (operation === 'createMany') {
                if (Array.isArray(queryArgs.data)) {
                  queryArgs.data = queryArgs.data.map((item: any) => ({
                    ...item,
                    createdBy: userId,
                    updatedBy: userId,
                  }));
                }
              } else if (operation === 'update') {
                queryArgs.data = {
                  ...queryArgs.data,
                  updatedBy: userId,
                };
              } else if (operation === 'updateMany') {
                queryArgs.data = {
                  ...queryArgs.data,
                  updatedBy: userId,
                };
              } else if (operation === 'upsert') {
                queryArgs.create = {
                  ...queryArgs.create,
                  createdBy: userId,
                  updatedBy: userId,
                };
                queryArgs.update = {
                  ...queryArgs.update,
                  updatedBy: userId,
                };
              }
            }
          }

          return query(queryArgs);
        },
      },
    },
  });
}

export type TenantPrismaClient = ReturnType<typeof getTenantClient>;
