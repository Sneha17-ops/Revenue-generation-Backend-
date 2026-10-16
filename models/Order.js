import mongoose from 'mongoose';

/**
 * MongoDB Order Schema for Vindhyawasini Tilkut Bhandar
 * 
 * Includes indexed fields for high-performance querying:
 * - orderId (unique customer-facing reference, e.g. VWB-2026-881920)
 * - razorpayOrderId (gateway order ID)
 * - paymentId (gateway transaction ID)
 * - paymentStatus & orderStatus
 */
const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    customerName: {
      type: String,
      required: true
    },
    customerPhone: {
      type: String,
      required: true,
      index: true
    },
    customerEmail: {
      type: String,
      default: ''
    },
    items: [
      {
        id: { type: String, required: true },
        name: { type: String, required: true },
        unit: { type: String, default: '500 Gram' },
        quantity: { type: Number, required: true, min: 1 },
        price: { type: Number, required: true },
        total: { type: Number, required: true }
      }
    ],
    subtotal: {
      type: Number,
      required: true
    },
    totalAmount: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: 'INR'
    },
    pickupMethod: {
      type: String,
      enum: ['STORE_PICKUP'],
      default: 'STORE_PICKUP'
    },
    paymentMethod: {
      type: String,
      default: 'Razorpay Online'
    },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'PAID', 'FAILED', 'REFUNDED'],
      default: 'PENDING',
      index: true
    },
    orderStatus: {
      type: String,
      enum: ['PENDING_PAYMENT', 'CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP', 'COMPLETED', 'CANCELLED'],
      default: 'PENDING_PAYMENT',
      index: true
    },
    razorpayOrderId: {
      type: String,
      index: true
    },
    paymentId: {
      type: String,
      index: true
    },
    paidAt: {
      type: Date
    },
    notes: {
      type: String,
      default: ''
    },
    smsNotificationStatus: {
      customerSmsSent: { type: Boolean, default: false },
      ownerSmsSent: { type: Boolean, default: false }
    }
  },
  {
    timestamps: true
  }
);

// Compound indexes for optimal performance
orderSchema.index({ createdAt: -1 });
orderSchema.index({ paymentStatus: 1, orderStatus: 1 });

export const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
