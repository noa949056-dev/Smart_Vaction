import assert from "node:assert/strict";
import test from "node:test";
import Booking from "../src/model/booking.model.js";
import VacationPackage from "../src/model/vacationPackage.model.js";
import { createBooking } from "../src/Controller/booking.Controller.js";

const makeResponse = () => ({
    statusCode: undefined,
    body: undefined,
    status(statusCode) {
        this.statusCode = statusCode;
        return this;
    },
    json(body) {
        this.body = body;
        return this;
    },
});

const makeRequest = (overrides = {}) => ({
    userData: { _id: "507f1f77bcf86cd799439011", role: "user" },
    body: {
        packageId: "507f1f77bcf86cd799439012",
        guestsDetails: [{ fullName: "Test Guest", idNumber: "123456789", age: 30 }],
        specialRequests: "Window seat",
        totalAmountPaid: 1,
        paymentStatus: "paid",
    },
    ...overrides,
});

test("createBooking loads package, calculates discounted price, and uses authenticated identity", async (t) => {
    const packageDocument = {
        _id: "507f1f77bcf86cd799439012",
        totalPrice: 1200,
        discountPercentage: 25,
        isAvailable: true,
    };
    t.mock.method(VacationPackage, "findById", async () => packageDocument);
    t.mock.method(Booking.prototype, "save", async function () { return this; });

    const res = makeResponse();
    let nextError;

    await createBooking(makeRequest(), res, (error) => { nextError = error; });

    assert.equal(nextError, undefined);
    assert.equal(res.statusCode, 201);
    assert.equal(res.body.userId.toString(), "507f1f77bcf86cd799439011");
    assert.equal(res.body.packageId.toString(), packageDocument._id);
    assert.equal(res.body.totalAmountPaid, 900);
    assert.equal(res.body.paymentStatus, "pending");
    assert.equal(res.body.specialRequests, "Window seat");
});

test("createBooking returns 404 when the package does not exist", async (t) => {
    t.mock.method(VacationPackage, "findById", async () => null);
    const res = makeResponse();
    let nextError;

    await createBooking(makeRequest(), res, (error) => { nextError = error; });

    assert.equal(nextError.status, 404);
});

test("createBooking returns 409 when the package is unavailable", async (t) => {
    t.mock.method(VacationPackage, "findById", async () => ({
        _id: "507f1f77bcf86cd799439012",
        totalPrice: 1200,
        discountPercentage: 0,
        isAvailable: false,
    }));
    const res = makeResponse();
    let nextError;

    await createBooking(makeRequest(), res, (error) => { nextError = error; });

    assert.equal(nextError.status, 409);
});

test("createBooking returns 400 for an invalid package id", async (t) => {
    t.mock.method(VacationPackage, "findById", async () => {
        assert.fail("Database must not be queried for an invalid id");
    });
    const res = makeResponse();
    let nextError;

    await createBooking(makeRequest({
        body: { packageId: "invalid", guestsDetails: [] },
    }), res, (error) => { nextError = error; });

    assert.equal(nextError.status, 400);
});