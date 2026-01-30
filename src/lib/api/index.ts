import type { DataSource } from './types';
import { supabaseDataSource } from './supabase';

// Export Supabase data source as the only data source
export const dataSource: DataSource = supabaseDataSource;

// Re-export all types for convenience
export type * from './types';
