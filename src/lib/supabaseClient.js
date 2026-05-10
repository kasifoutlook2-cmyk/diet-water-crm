import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://cjlccmijzedvcmhjeuwp.supabase.co"
const supabaseKey = "sb_publishable_VVJOHf-7xljdGtSlqg0Thw_jM5QdUdY"

export const supabase = createClient(supabaseUrl, supabaseKey)
