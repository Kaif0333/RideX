import { CabType } from '@prisma/client';
import { z } from 'zod';

const cabTypeSchema = z.nativeEnum(CabType);

export const registerSchema = z
  .object({
    name: z.string().min(2).max(50),
    email: z.string().email(),
    phone: z.string().regex(/^\+?[1-9]\d{9,14}$/, 'Invalid phone number'),
    password: z
      .string()
      .min(8)
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Must contain uppercase, lowercase, and number'),
    role: z.enum(['RIDER', 'DRIVER']).default('RIDER'),
    licenseNumber: z.string().min(4).max(40).optional(),
    vehicleMake: z.string().min(2).max(40).optional(),
    vehicleModel: z.string().min(1).max(40).optional(),
    vehiclePlate: z.string().min(2).max(20).optional(),
    vehicleYear: z.coerce.number().int().min(1990).max(new Date().getFullYear() + 1).optional(),
    cabType: cabTypeSchema.default(CabType.ECONOMY),
    vehicleColor: z.string().min(2).max(30).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.role !== 'DRIVER') return;
    const requiredDriverFields: Array<keyof typeof value> = [
      'licenseNumber',
      'vehicleMake',
      'vehicleModel',
      'vehiclePlate',
      'vehicleYear',
      'vehicleColor',
    ];

    for (const field of requiredDriverFields) {
      if (!value[field]) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [field],
          message: `${field} is required for driver registration`,
        });
      }
    }
  });

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const refreshSchema = z.object({
  refreshToken: z.string(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
