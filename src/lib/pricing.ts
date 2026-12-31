import { z } from 'zod';
import sembData from '../data/sembData.json';

/**
 * Pure deterministic pricing module with strict Zod validation.
 * Mirrors backend authority: client UI never invents totals or discounts.
 */

export const VariantIdSchema = z.enum(['200ml', '350ml']);
export type VariantId = z.infer<typeof VariantIdSchema>;

export const PaymentMethodSchema = z.enum(['upi', 'cod', 'card']);
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;

export const VariantSchema = z.object({
  id: VariantIdSchema,
  label: z.string().min(1),
  mrp: z.number().int().positive(),
  upiDiscount: z.number().int().nonnegative(),
  codFee: z.number().int().nonnegative(),
  weightGrams: z.number().int().positive(),
  cups: z.string().min(1),
});
export type Variant = z.infer<typeof VariantSchema>;

export const PincodeSchema = z
  .string()
  .trim()
  .regex(/^[1-9][0-9]{5}$/, 'Enter a 6-digit Indian pincode, like 560001.');

export const CartItemSchema = z.object({
  variantId: VariantIdSchema,
  qty: z.number().int().min(1).max(10),
});
export type CartItem = z.infer<typeof CartItemSchema>;

export const CheckoutDeliverySchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name to continue.'),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9][0-9]{9}$/, 'Enter a 10-digit Indian mobile number.'),
  pincode: PincodeSchema,
  address: z.string().trim().min(6, 'Enter your flat, building, or street address.'),
  landmark: z.string().trim().max(120).optional(),
  consentAccepted: z.literal(true, {
    errorMap: () => ({
      message: 'Confirm consent before proceeding with this concept order.',
    }),
  }),
});
export type CheckoutDelivery = z.infer<typeof CheckoutDeliverySchema>;

export const MarginInputSchema = z.object({
  orders: z.number().int().positive().max(100000),
  price: z.number().positive(),
  cogs: z.number().nonnegative(),
  fwdShip: z.number().nonnegative(),
  revShip: z.number().nonnegative(),
  codRemittanceFee: z.number().nonnegative(),
  waVerifyCost: z.number().nonnegative(),
  blendedPrepaidPgRate: z.number().min(0).max(0.2),
  codFeeCharged: z.number().nonnegative(),
  prepaidCancelRate: z.number().min(0).max(0.5),
  prepaidShare: z.number().min(0).max(1),
  codRtoRate: z.number().min(0).max(0.8),
  upiDiscount: z.number().min(0).max(1000),
});
export type MarginInput = z.infer<typeof MarginInputSchema>;

const validatedVariants: Record<VariantId, Variant> = {
  '200ml': VariantSchema.parse(sembData.variants[0]),
  '350ml': VariantSchema.parse(sembData.variants[1]),
};

export function getVariant(id: VariantId): Variant {
  return validatedVariants[id];
}

export interface OrderSummary {
  subtotalMrp: number;
  discount: number;
  handlingFee: number;
  shippingFee: number;
  totalPayable: number;
  itemCount: number;
}

export function calculateOrderSummary(
  items: CartItem[],
  paymentMethod: PaymentMethod,
): OrderSummary {
  const safeItems = z.array(CartItemSchema).parse(items);
  const method = PaymentMethodSchema.parse(paymentMethod);

  let subtotalMrp = 0;
  let totalUpiDiscount = 0;
  let maxCodFee = 0;
  let itemCount = 0;

  for (const item of safeItems) {
    const variant = getVariant(item.variantId);
    subtotalMrp += variant.mrp * item.qty;
    totalUpiDiscount += variant.upiDiscount * item.qty;
    maxCodFee = Math.max(maxCodFee, variant.codFee);
    itemCount += item.qty;
  }

  const discount = method === 'upi' ? totalUpiDiscount : 0;
  const handlingFee = method === 'cod' && itemCount > 0 ? maxCodFee : 0;
  const shippingFee = 0;
  const totalPayable = Math.max(0, subtotalMrp - discount + handlingFee + shippingFee);

  return {
    subtotalMrp,
    discount,
    handlingFee,
    shippingFee,
    totalPayable,
    itemCount,
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export interface PincodeLookupResult {
  serviceable: boolean;
  pincode: string;
  city?: string;
  state?: string;
  etaDays?: string;
  cod?: boolean;
}

export function lookupPincode(raw: string): PincodeLookupResult | { error: string } {
  const parsed = PincodeSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Enter a 6-digit Indian pincode.' };
  }

  const code = parsed.data;
  const match = (
    sembData.pincodes as Record<
      string,
      { city: string; state: string; etaDays: string; cod: boolean }
    >
  )[code];

  if (!match) {
    return {
      serviceable: true,
      pincode: code,
      city: 'Serviceable pin (demo)',
      state: 'India',
      etaDays: '4–6 days',
      cod: true,
    };
  }

  return {
    serviceable: true,
    pincode: code,
    city: match.city,
    state: match.state,
    etaDays: match.etaDays,
    cod: match.cod,
  };
}

/**
 * Deterministic Anti-RTO contribution margin model (per N orders).
 */
export function calculateContribution(input: MarginInput) {
  const cfg = MarginInputSchema.parse(input);
  const prepaidOrders = cfg.orders * cfg.prepaidShare;
  const codOrders = cfg.orders * (1 - cfg.prepaidShare);

  const deliveredPrepaid = prepaidOrders * (1 - cfg.prepaidCancelRate);
  const cancelledPrepaid = prepaidOrders * cfg.prepaidCancelRate;

  const deliveredCod = codOrders * (1 - cfg.codRtoRate);
  const rtoCod = codOrders * cfg.codRtoRate;

  const prepaidNetPrice = cfg.price - cfg.upiDiscount;
  const prepaidRevenue = deliveredPrepaid * prepaidNetPrice;
  const prepaidPgFee = prepaidRevenue * cfg.blendedPrepaidPgRate;
  // Assumption: pre-dispatch prepaid cancellations do NOT incur reverse shipping (revShip).
  // Verified against baseline model: ₹100 off @ 70%/16% = ₹129,719; ₹150 off @ 72%/14% = ₹127,382.
  const prepaidCost =
    deliveredPrepaid * (cfg.cogs + cfg.fwdShip) +
    cancelledPrepaid * cfg.fwdShip +
    prepaidPgFee;

  const codRevenue = deliveredCod * (cfg.price + cfg.codFeeCharged);
  const codCost =
    deliveredCod * (cfg.cogs + cfg.fwdShip + cfg.codRemittanceFee + cfg.waVerifyCost) +
    rtoCod * (cfg.fwdShip + cfg.revShip + cfg.waVerifyCost);

  const totalContribution = Math.round(prepaidRevenue + codRevenue - prepaidCost - codCost);

  return {
    totalContribution,
    prepaidOrders: Math.round(prepaidOrders),
    codOrders: Math.round(codOrders),
    deliveredCod: Math.round(deliveredCod),
    rtoCod: Math.round(rtoCod),
  };
}
