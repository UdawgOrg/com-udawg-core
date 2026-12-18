/** ==============================================================
 * 🍃 MongoDB load target
 * ---------------------------------------------------------------
 * Implements LoadTarget with the official driver. The driver loads
 * only when `connectMongoTarget` runs, so importing this package
 * never opens a connection.
 *
 * HOW TO RUN:
 *   const { target, close } = await connectMongoTarget(process.env.MONGO_URL ?? "");
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { ClientSession, Document, MongoClient } from "mongodb";
import type { LoadTarget } from "./load-target.js";

/**
 * Wraps a connected client, optionally inside one session's transaction.
 *
 * @param client - A connected MongoClient.
 * @param newId - Creates an ObjectId.
 * @param session - The transaction session, when inside one.
 * @returns The target.
 */
function wrap(client: MongoClient, newId: () => unknown, session?: ClientSession): LoadTarget {
  const options = session ? { session } : {};
  return {
    async supportsTransactions() {
      const hello = await client.db("admin").command({ hello: 1 });
      return typeof hello.setName === "string";
    },
    async count(db, collection, filter = {}) {
      return client.db(db).collection(collection).countDocuments(filter, options);
    },
    async insert(db, collection, docs) {
      await client
        .db(db)
        .collection(collection)
        .insertMany(
          docs.map((doc) => ({ ...doc })),
          { ...options, ordered: true },
        );
    },
    async remove(db, collection, ids) {
      await client
        .db(db)
        .collection(collection)
        .deleteMany({ _id: { $in: [...ids] } } as Document, options);
    },
    async inTransaction(work) {
      const own = client.startSession();
      try {
        await own.withTransaction(async () => {
          await work(wrap(client, newId, own));
        });
      } finally {
        await own.endSession();
      }
    },
    newId,
  };
}

/**
 * Connects to MongoDB and returns a LoadTarget.
 *
 * @param url - A `mongodb://` URL with `authSource=admin`, such as the `com-udawg-migrate` user.
 * @returns The target and a function that closes the connection.
 * @throws When the URL is empty or the server cannot be reached.
 */
export async function connectMongoTarget(
  url: string,
): Promise<{ target: LoadTarget; close: () => Promise<void> }> {
  if (url === "") {
    throw new Error("MONGO_URL is not set");
  }
  const { MongoClient, ObjectId } = await import("mongodb");
  const client = new MongoClient(url);
  await client.connect();
  return {
    target: wrap(client, () => new ObjectId()),
    close: async () => {
      await client.close();
    },
  };
}
