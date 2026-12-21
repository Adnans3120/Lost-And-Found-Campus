
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://nmpaxpmmnbjrzlevesxr.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_CDeHcY-dMRS4Tvjp05RhbA__8B-vIOP';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);


// ==========================================
// 1. AUTHENTICATION
// ==========================================

export async function signUpStudent(name, email, password) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name }
    }
  });

  if (error) throw error;

  if (data?.user && data?.session) {
    const { error: profileError } = await supabase
      .from('profiles')
      .upsert(
        {
          user_id: data.user.id,
          name: name || email.split('@')[0],
          email,
          role: 'student'
        },
        { onConflict: 'user_id' }
      );

    if (profileError) {
      console.warn('Profile upsert note:', profileError.message);
    }
  }

  return data;
}


export async function loginStudent(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) throw error;

  if (!data?.session || !data?.user) {
    throw new Error('Authentication failed. Please check your email and password.');
  }

  return data;
}


export async function logoutStudent() {
  const { error } = await supabase.auth.signOut();

  if (error) throw error;
}


export async function getCurrentUserProfile() {
  const { data: { session }, error: sessionErr } =
    await supabase.auth.getSession();

  if (sessionErr) throw sessionErr;

  if (!session?.user) return null;

  const { data: { user }, error: userErr } =
    await supabase.auth.getUser();

  if (userErr || !user) return null;

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .single();

  if (error) throw error;

  return profile;
}


// ==========================================
// 2. DROPDOWNS
// ==========================================

export async function fetchDropdownOptions() {
  const [categoriesRes, locationsRes] = await Promise.all([
    supabase
      .from('item_category')
      .select('*')
      .order('category_id'),

    supabase
      .from('campus_location')
      .select('*')
      .order('location_id')
  ]);

  if (categoriesRes.error) throw categoriesRes.error;
  if (locationsRes.error) throw locationsRes.error;

  return {
    categories: categoriesRes.data || [],
    locations: locationsRes.data || []
  };
}


// ==========================================
// 3. IMAGE UPLOAD
// ==========================================

export async function uploadItemImage(file) {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Must be logged in to upload images');
  }

  const fileExt = file.name.split('.').pop();
  const filePath = `${user.id}/${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from('item-images')
    .upload(filePath, file);

  if (uploadError) throw uploadError;

  const { data } = supabase.storage
    .from('item-images')
    .getPublicUrl(filePath);

  return data.publicUrl;
}


// ==========================================
// 4. ITEM REPORTS
// ==========================================

export async function fetchAvailableReports(reportType = null) {
  let query = supabase
    .from('item_report')
    .select(`
      *,
      item_category ( category_name ),
      campus_location ( location_name ),
      profiles ( name, email )
    `)
    .not('status', 'in', '("CLAIMED","RESOLVED","CLOSED")')
    .order('report_date', { ascending: false });

  if (reportType) {
    query = query.eq('report_type', reportType);
  }

  const { data, error } = await query;

  if (error) throw error;

  return data || [];
}


export async function submitItemReport({
  category_id,
  location_id,
  report_type,
  item_name,
  description,
  item_date,
  imageFile
}) {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Please log in first');
  }

  let imageUrl = null;

  if (imageFile) {
    imageUrl = await uploadItemImage(imageFile);
  }

  const { data, error } = await supabase
    .from('item_report')
    .insert([{
      user_id: user.id,
      category_id,
      location_id,
      report_type,
      item_name,
      description,
      item_date,
      image: imageUrl
    }])
    .select()
    .single();

  if (error) throw error;

  return data;
}


// ==========================================
// 5. CLAIM FOUND ITEM
// ==========================================

export async function claimFoundItem({
  report_id,
  claimant_name,
  claimant_email,
  claimant_contact,
  proof_description
}) {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Please log in first to submit a claim.');
  }

  const { data: claimId, error } = await supabase.rpc(
    'claim_found_item',
    {
      p_report_id: String(report_id),
      p_claimant_name: claimant_name,
      p_claimant_email: claimant_email,
      p_claimant_contact: claimant_contact,
      p_proof_description: proof_description
    }
  );

  if (error) throw error;

  return claimId;
}


// ==========================================
// 6. NOTIFICATIONS
// ==========================================

export async function fetchMyNotifications() {
  const { data: { user }, error: userError } =
    await supabase.auth.getUser();

  if (userError) throw userError;

  if (!user) {
    throw new Error('Please log in to view notifications.');
  }

  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return data || [];
}


export async function markNotificationRead(notificationId) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('notification_id', notificationId);

  if (error) throw error;
}
