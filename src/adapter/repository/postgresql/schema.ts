import { pgTable, varchar, timestamp } from 'drizzle-orm/pg-core';

export const computers = pgTable('computers', {
  id: varchar('id', { length: 255 }).primaryKey(),
  brand: varchar('brand', { length: 255 }).notNull(),
  model: varchar('model', { length: 255 }).notNull(),
  owner: varchar('owner', { length: 255 }).notNull(),
  photoURL: varchar('photo_url', { length: 500 }).notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  checkinAt: timestamp('checkin_at'),
  checkoutAt: timestamp('checkout_at'),
});

export const medicalDevices = pgTable('medical_devices', {
  id: varchar('id', { length: 255 }).primaryKey(),
  brand: varchar('brand', { length: 255 }).notNull(),
  model: varchar('model', { length: 255 }).notNull(),
  owner: varchar('owner', { length: 255 }).notNull(),
  photoURL: varchar('photo_url', { length: 500 }).notNull(),
  serial: varchar('serial', { length: 255 }).notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  checkinAt: timestamp('checkin_at'),
  checkoutAt: timestamp('checkout_at'),
});

export const frequentComputers = pgTable('frequent_computers', {
  id: varchar('id', { length: 255 }).primaryKey(),
  brand: varchar('brand', { length: 255 }).notNull(),
  model: varchar('model', { length: 255 }).notNull(),
  owner: varchar('owner', { length: 255 }).notNull(),
  photoURL: varchar('photo_url', { length: 500 }).notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  checkinAt: timestamp('checkin_at'),
  checkoutAt: timestamp('checkout_at'),
});

export const enteredDevices = pgTable('entered_devices', {
  id: varchar('id', { length: 255 }).primaryKey(),
  brand: varchar('brand', { length: 255 }).notNull(),
  model: varchar('model', { length: 255 }).notNull(),
  owner: varchar('owner', { length: 255 }).notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  checkinAt: timestamp('checkin_at').notNull(),
  type: varchar('type', { length: 50 }).notNull(),
});