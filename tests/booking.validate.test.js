import assert from "node:assert/strict";
import test from "node:test";
import { AddBookingSchema, updateBookingSchema } from "../Validations/booking.validate.js";

const validBooking = {
    packageId: "package-123",
    guestsDetails: [{ fullName: "Test Guest", idNumber: "123456789", age: 30 }],
};

test("booking creation accepts valid details without a client-supplied userId", () => {
    const { error, value } = AddBookingSchema.validate(validBooking);

    assert.equal(error, undefined);
    assert.equal(value.packageId, validBooking.packageId);
});

test("booking creation rejects a client-supplied userId", () => {
    const { error } = AddBookingSchema.validate({ ...validBooking, userId: "forged-user-id" });

    assert.ok(error);
    assert.match(error.message, /userId/);
});

test("booking creation rejects client-supplied price and payment status", () => {
    const { error } = AddBookingSchema.validate({
        ...validBooking,
        totalAmountPaid: 1,
        paymentStatus: "paid",
    });

    assert.ok(error);
    assert.match(error.message, /totalAmountPaid|paymentStatus/);
});

test("booking updates reject client-supplied price and payment status", () => {
    const { error } = updateBookingSchema.validate({
        totalAmountPaid: 1,
        paymentStatus: "paid",
    });

    assert.ok(error);
    assert.match(error.message, /totalAmountPaid|paymentStatus/);
});