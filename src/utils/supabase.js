import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://eemuqqegwmutvvatftvm.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVlbXVxcWVnd211dHZ2YXRmdHZtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjExMDMwNzUsImV4cCI6MjA3NjY3OTA3NX0.rUkzhU0qo-iogQbKiJ5POaSx7PCzJxX6EueLyEKTWjg'

export const supabase = createClient(supabaseUrl, supabaseKey)
