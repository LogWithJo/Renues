#!/usr/bin/env bash
set -euo pipefail
supabase gen types typescript --project-id "${SUPABASE_PROJECT_ID:?Set SUPABASE_PROJECT_ID}" > src/shared/api/database.types.ts
