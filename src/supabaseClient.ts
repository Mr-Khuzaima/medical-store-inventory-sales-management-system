import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://whaeimhaxlqljnimgscw.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndoYWVpbWhheGxxbGpuaW1nc2N3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAwNTk0MDYsImV4cCI6MjA4NTYzNTQwNn0.EnbLkbrW8GyEv46Dk0MJkuYkvMisUvQVV1wU4PuoeOY'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
