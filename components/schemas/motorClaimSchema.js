import { z } from 'zod';

export const motorClaimSchema = z
  .object({
    policyHolderName: z.string().min(1, 'Policy holder name is required'),
    policyNumber: z.string().min(1, 'Policy number is required'),
    policyStartDate: z.string().min(1, 'Start date is required'),
    policyEndDate: z.string().min(1, 'End date is required'),
    policyType: z.string().min(1, 'Policy type is required'),
    vehicleRegistrationNumber: z.string().min(1, 'Vehicle registration number is required'),
    driverName: z.string().min(1, 'Driver name is required'),
    driverRelationship: z.string().min(1, 'Driver relationship is required'),
    driverPhone: z.string().min(1, 'Phone is required'),
    driverAddress: z.string().min(1, 'Driver address is required'),
    driverLicenseNumber: z.string().min(1, 'License number is required'),
    driverLicenseType: z.string().min(1, 'License type is required'),
    driverLicenseExpiry: z.string().min(1, 'License expiry is required'),

    // Conditional fields - cleaned
    employeeEmploymentDuration: z.string().optional().transform(val => val?.trim() || undefined),
    ownerNotDrivingOwnsVehicle: z.string().optional(),
    ownerNotDrivingInsurers: z.string().optional().transform(val => val?.trim() || undefined),

    accidentDate: z.string().min(1, 'Accident date is required'),
    accidentTime: z.string().min(1, 'Accident time is required'),
    accidentLocation: z.string().min(1, 'Accident location is required'),
    accidentCause: z.string().min(1, 'Accident cause is required'),

    thirdPartyInjury: z.string().optional(),
    thirdPartyInjuryDetails: z.string().optional(),

    otherVehicleInvolved: z.string().optional(),
    otherVehicleOwnerName: z.string().optional(),
    otherVehicleOwnerPhone: z.string().optional(),
    otherVehicleRegistrationNumber: z.string().optional(),

    witnessPresent: z.string().optional(),
    witnessName: z.string().optional(),
    witnessPhone: z.string().optional(),

    policeWitnessed: z.string().optional(),
    policeStation: z.string().optional(),
    policeReported: z.string().optional(),
    policeReportedAuthority: z.string().optional().transform(val => val?.trim() || undefined),

    damageDescription: z.string().min(1, 'Damage description is required'),
    garageLocation: z.string().min(1, 'Garage location is required'),
    vehicleMovable: z.string().min(1, 'Select if the vehicle is movable'),

    premiumPaid: z.string().optional(),
    premiumPaidWhen: z.string().optional(),
    premiumPaidWhenWho: z.string().optional().transform(val => val?.trim() || undefined),

    declarationAccepted: z.boolean().refine(val => val, {
      message: 'You must accept the declaration',
    }),
  })
  .superRefine((data, ctx) => {
    // 1. Employment Duration Required if Driver is Employee
    if (data.driverRelationship === 'employee' && !data.employeeEmploymentDuration) {
      ctx.addIssue({
        path: ['employeeEmploymentDuration'],
        code: z.ZodIssueCode.custom,
        message: 'Employment duration is required',
      });
    }

    // 2. If driver is relative/friend, check ownership and insurer if applicable
    if (data.driverRelationship === 'relative_friend') {
      if (!data.ownerNotDrivingOwnsVehicle) {
        ctx.addIssue({
          path: ['ownerNotDrivingOwnsVehicle'],
          code: z.ZodIssueCode.custom,
          message: 'Select if the vehicle owner owns another vehicle',
        });
      } else if (
        data.ownerNotDrivingOwnsVehicle === 'yes' &&
        !data.ownerNotDrivingInsurers
      ) {
        ctx.addIssue({
          path: ['ownerNotDrivingInsurers'],
          code: z.ZodIssueCode.custom,
          message: 'Please provide the insurer name/address',
        });
      }
    }

    // 3. If police reported === yes, authority must be filled
    if (data.policeReported === 'yes' && !data.policeReportedAuthority) {
      ctx.addIssue({
        path: ['policeReportedAuthority'],
        code: z.ZodIssueCode.custom,
        message: 'Authority reported to is required',
      });
    }

    // 4. If premiumPaid === yes, then premiumPaidWhenWho is required
    if (data.premiumPaid === 'yes' && !data.premiumPaidWhenWho) {
      ctx.addIssue({
        path: ['premiumPaidWhenWho'],
        code: z.ZodIssueCode.custom,
        message: 'Provide who and when premium was paid',
      });
    }
  });
