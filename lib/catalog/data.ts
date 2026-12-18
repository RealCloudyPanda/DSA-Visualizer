import questionsJson from '@/kit/data/questions.json'
import roadmapsJson from '@/kit/data/roadmaps.json'
import compensationJson from '@/kit/data/compensation.json'
import type { Compensation, Question, Roadmap } from './types'

export const QUESTIONS = questionsJson as Question[]
export const ROADMAPS = roadmapsJson as Roadmap[]
export const COMPENSATION = compensationJson as Compensation[]
export const CATALOG_VERSION = `q${QUESTIONS.length}-r${ROADMAPS.length}-2026-12-18`
