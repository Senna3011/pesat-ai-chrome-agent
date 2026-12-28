-- Migration: Remove R2 dependency, store document content in D1
ALTER TABLE documents ADD COLUMN content TEXT;