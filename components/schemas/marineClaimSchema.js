// schemas/marineClaimSchema.js
const { z } = require('zod');

const marineClaimSchema = z.object({
  insuredName: z.string().min(1, 'Insured Name is required'),
  addressTel: z.string().min(1, 'Address & Tel. No. is required'),
  businessOfInsured: z.string().min(1, 'Business of Insured is required'),
  policyNo: z.string().min(1, 'Policy No. is required'),
  natureOfGoods: z.string().min(1, 'Nature of Goods is required'),
  countryOfOrigin: z.string().min(1, 'Country of Origin is required'),
  destinationOfGoods: z.string().min(1, 'Destination of Goods is required'),
  carrierNameAddress: z.string().min(1, 'Carrier Name & Address is required'),
  natureOfContract: z.string().optional(), // Optional field
  dateGoodsDelivered: z.string().min(1, 'Date Goods Delivered is required').refine(
    (date) => !isNaN(new Date(date).getTime()),
    "Invalid date format"
  ),
  valueOfConsignment: z.number().min(0, 'Value of Consignment must be a positive number'),
  lossDiscoveryPoint: z.string().min(1, 'Point of Loss Discovery is required'),
  circumstancesOfLoss: z.string().min(1, 'Circumstances of Loss is required'),
  amountOfClaim: z.number().min(0, 'Amount of Claim must be a positive number'),
  valueOfSalvage: z.number().min(0, 'Value of Salvage must be a positive number').optional(), // Optional
  consignmentConditionReceived: z.string().min(1, 'Condition of Consignment when Received is required'),
  claimAgainstCarrier: z.string().optional(), // Optional
  otherInsurance: z.enum(['yes', 'no'], {
    errorMap: () => ({ message: "Please select if there's other insurance." }),
  }),
  otherInsuranceDetails: z.string().optional(), // Conditional, will be handled in component
  marineCertificateNo: z.string().min(1, 'Marine Certificate Number is required'),
  marineCertificateDate: z.string().min(1, 'Marine Certificate Date is required').refine(
    (date) => !isNaN(new Date(date).getTime()),
    "Invalid date format"
  ),
  natureOfInterest: z.string().min(1, 'Nature of Interest is required'),
  
  // For the "PARTICULARS OF THE CLAIM" table, we can use an array of objects
  claimItems: z.array(z.object({
    quantity: z.number().min(1, 'Quantity is required and must be at least 1'),
    description: z.string().min(1, 'Description is required'),
    datePlaceOfPurchase: z.string().min(1, 'Date & Place of Purchase is required').refine(
      (date) => !isNaN(new Date(date).getTime()),
      "Invalid date format"
    ),
    pricePaid: z.number().min(0, 'Price Paid is required and must be a positive number'),
    valueBeforeLoss: z.number().min(0, 'Value Before Loss is required and must be a positive number'),
    amountClaimedItem: z.number().min(0, 'Amount Claimed for item is required and must be a positive number'),
  })).min(1, 'At least one claim item is required'),
}).superRefine((data, ctx) => {
  if (data.otherInsurance === 'yes' && !data.otherInsuranceDetails) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Details of other insurance are required if applicable.',
      path: ['otherInsuranceDetails'],
    });
  }
});

module.exports = { marineClaimSchema };