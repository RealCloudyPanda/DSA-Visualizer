import { bigint, boolean, foreignKey, integer, jsonb, pgTable, primaryKey, text, unique } from 'drizzle-orm/pg-core'

const ms = (name: string) => bigint(name, { mode: 'number' })

export const plans = pgTable('plans', {
  id: text('id').primaryKey(),
  owner: text('owner').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull().default(''),
  template: text('template'),
  revision: integer('revision').notNull().default(0),
  archivedAt: ms('archived_at'),
  createdAt: ms('created_at').notNull(),
  updatedAt: ms('updated_at').notNull(),
})

export const sections = pgTable('sections', {
  id: text('id').primaryKey(),
  planId: text('plan_id').notNull().references(() => plans.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  position: integer('position').notNull(),
  optional: boolean('optional').notNull().default(false),
}, t => [unique('sections_id_plan').on(t.id, t.planId)])

export const entries = pgTable('entries', {
  planId: text('plan_id').notNull(),
  sectionId: text('section_id').notNull(),
  questionId: text('question_id').notNull(),
  position: integer('position').notNull(),
}, t => [
  primaryKey({ columns: [t.planId, t.questionId] }),
  foreignKey({ columns: [t.sectionId, t.planId], foreignColumns: [sections.id, sections.planId] }).onDelete('cascade'),
])

export const progress = pgTable('progress', {
  owner: text('owner').notNull(),
  questionId: text('question_id').notNull(),
  status: text('status').notNull(),
  starred: boolean('starred').notNull().default(false),
  nextReview: ms('next_review'),
  updatedAt: ms('updated_at').notNull(),
}, t => [primaryKey({ columns: [t.owner, t.questionId] })])

export const attempts = pgTable('attempts', {
  id: text('id').primaryKey(),
  owner: text('owner').notNull(),
  questionId: text('question_id').notNull(),
  planId: text('plan_id'),
  startedAt: ms('started_at').notNull(),
  submittedAt: ms('submitted_at').notNull(),
  score: integer('score'),
  mode: text('mode').notNull(),
  clientMutationId: text('client_mutation_id').notNull(),
}, t => [unique('attempts_owner_mutation').on(t.owner, t.clientMutationId)])

export const mocks = pgTable('mocks', {
  id: text('id').primaryKey(),
  owner: text('owner').notNull(),
  questionIds: jsonb('question_ids').$type<string[]>().notNull(),
  deadline: ms('deadline').notNull(),
  state: text('state').notNull(),
  frozenAt: ms('frozen_at'),
})

export const operations = pgTable('operations', {
  owner: text('owner').notNull(),
  mutationId: text('mutation_id').notNull(),
  revision: integer('revision').notNull(),
  result: text('result').notNull().default(''),
}, t => [primaryKey({ columns: [t.owner, t.mutationId] })])
