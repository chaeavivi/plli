import { pgTable,text,integer,uniqueIndex } from 'drizzle-orm/pg-core';
export const settings=pgTable('settings',{key:text('key').primaryKey(),value:text('value').notNull()});
export const invitations=pgTable('invitations',{groupKey:text('group_key').primaryKey(),token:text('token').notNull().unique()});
export const entries=pgTable('entries',{
 id:text('id').primaryKey(),userId:text('user_id').notNull(),groupKey:text('group_key').notNull(),eventId:text('event_id').notNull(),
 nickname:text('nickname').notNull(),color:text('color').notNull(),section:text('section').notNull(),row:text('row').notNull(),
 attendance:text('attendance').notNull(),arrival:text('arrival').notNull(),note:text('note').notNull(),hidden:integer('hidden').notNull().default(0),
 createdAt:text('created_at').notNull(),updatedAt:text('updated_at').notNull()
},t=>[uniqueIndex('entry_user_group_event').on(t.userId,t.groupKey,t.eventId)]);
