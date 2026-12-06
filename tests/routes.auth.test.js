import assert from "node:assert/strict";
import test from "node:test";
import express from "express";
import destinationRouter from "../src/Routes/destinationRoutes.js";
import hotelRouter from "../src/Routes/hotelRoutes.js";
import vacationPackageRouter from "../src/Routes/vacationPackageRoutes.js";
import { errorHandler } from "../middlewares/errors.middleware.js";

test("resource creation routes reject unauthenticated requests", async (t) => {
    const app = express();
    app.use(express.json());
    app.use("/destinations", destinationRouter);
    app.use("/hotels", hotelRouter);
    app.use("/vacation-packages", vacationPackageRouter);
    app.use(errorHandler);

    const server = app.listen(0, "127.0.0.1");
    await new Promise((resolve, reject) => {
        server.once("listening", resolve);
        server.once("error", reject);
    });

    t.after(async () => {
        await new Promise((resolve, reject) => {
            server.close((error) => error ? reject(error) : resolve());
        });
    });

    const { port } = server.address();

    for (const resource of ["destinations", "hotels", "vacation-packages"]) {
        for (const [method, suffix] of [["POST", ""], ["PUT", "/507f1f77bcf86cd799439011"], ["DELETE", "/507f1f77bcf86cd799439011"]]) {
            const response = await fetch(`http://127.0.0.1:${port}/${resource}${suffix}`, {
                method,
                headers: { "content-type": "application/json" },
                body: method === "DELETE" ? undefined : "{}",
            });

            assert.equal(response.status, 401, `${method} ${resource} should require authentication`);
        }
    }
});