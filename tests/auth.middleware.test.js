import assert from "node:assert/strict";
import test from "node:test";
import jwt from "jsonwebtoken";

process.env.JWT_SECRET = "unit-test-secret";

const { auth, authAdmin, authRole } = await import("../middlewares/auth.middleware.js");
const { createToken } = await import("../utils/jwt.js");
const { env } = await import("../src/config/env.js");

const runMiddleware = (middleware, headers = {}, user) => {
    const req = { headers, userData: user };
    let error;
    let nextCalled = false;

    middleware(req, {}, (nextError) => {
        error = nextError;
        nextCalled = true;
    });

    return { req, error, nextCalled };
};

test("auth rejects missing and invalid bearer tokens with 401", () => {
    const missing = runMiddleware(auth);
    const invalid = runMiddleware(auth, { authorization: "Bearer invalid" });
    const expiredToken = jwt.sign(
        { _id: "user-123", role: "user" },
        process.env.JWT_SECRET,
        { expiresIn: -1 }
    );
    const expired = runMiddleware(auth, { authorization: `Bearer ${expiredToken}` });

    assert.equal(missing.error.status, 401);
    assert.equal(invalid.error.status, 401);
    assert.equal(expired.error.status, 401);
});

test("auth verifies the bearer token and attaches token identity to req.userData", () => {
    const token = createToken({ _id: "user-123", role: "user" });
    const { req, error, nextCalled } = runMiddleware(auth, {
        authorization: `Bearer ${token}`,
    });

    assert.equal(error, undefined);
    assert.equal(nextCalled, true);
    assert.equal(req.userData._id, "user-123");
    assert.equal(req.userData.role, "user");
    const payload = jwt.decode(token);
    assert.equal(payload.exp - payload.iat, 7 * 24 * 60 * 60);
});

test("auth rejects a token without _id", () => {
    const token = jwt.sign({ role: "user" }, process.env.JWT_SECRET);
    const { error } = runMiddleware(auth, { authorization: `Bearer ${token}` });

    assert.equal(error.status, 401);
});

test("auth reports missing JWT_SECRET as a server error without using a fallback", () => {
    const secret = env.JWT_SECRET;
    env.JWT_SECRET = undefined;

    try {
        const { error } = runMiddleware(auth, { authorization: "Bearer token" });

        assert.equal(error.status, 500);
        assert.throws(() => createToken({ _id: "user-123", role: "user" }), /JWT_SECRET is not configured/);
    } finally {
        env.JWT_SECRET = secret;
    }
});

test("authRole returns 401 without authentication and 403 for a disallowed role", () => {
    const unauthenticated = runMiddleware(authRole("admin"));
    const forbidden = runMiddleware(authRole("admin"), {}, { _id: "user-123", role: "user" });

    assert.equal(unauthenticated.error.status, 401);
    assert.equal(forbidden.error.status, 403);
});

test("authRole allows any configured role", () => {
    const { error, nextCalled } = runMiddleware(
        authRole("editor", "admin"),
        {},
        { _id: "user-123", role: "editor" }
    );

    assert.equal(error, undefined);
    assert.equal(nextCalled, true);
});

test("authAdmin denies non-admin users and allows admins", () => {
    const forbidden = runMiddleware(authAdmin, {}, { _id: "user-123", role: "user" });
    const allowed = runMiddleware(authAdmin, {}, { _id: "admin-123", role: "admin" });

    assert.equal(forbidden.error.status, 403);
    assert.equal(allowed.error, undefined);
    assert.equal(allowed.nextCalled, true);
});