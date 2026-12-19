import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { PLATFORM_BRANDING } from '../config/branding';

export interface ActiveStoreProfile {
  id?: string;
  code: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  gst_number?: string | null;
  logo_url?: string | null;
  delivery_eta: string;
  is_open: boolean;
}

const ACTIVE_STORE_CACHE_KEY = 'quicker_active_store_profile_v1';

export const DEFAULT_ACTIVE_STORE_PROFILE: ActiveStoreProfile = {
  code: PLATFORM_BRANDING.activeStore.id,
  name: PLATFORM_BRANDING.activeStore.name,
  phone: '+91 93708 69896',
  email: 'yogeshwaridairy9896@gmail.com',
  address: 'Mandi Bazar, Mangalwar Peth Road, Ambajogai',
  city: PLATFORM_BRANDING.activeStore.city,
  state: 'Maharashtra',
  pincode: PLATFORM_BRANDING.activeStore.pincode,
  gst_number: null,
  logo_url: '/YDO_logo.jpg',
  delivery_eta: '15-25 mins',
  is_open: true,
};

let cachedStoreProfile: ActiveStoreProfile | null = null;

export const getCachedActiveStoreProfile = (): ActiveStoreProfile => {
  if (cachedStoreProfile) return cachedStoreProfile;
  try {
    const raw = localStorage.getItem(ACTIVE_STORE_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ActiveStoreProfile>;
      if (parsed && parsed.name && parsed.code) {
        cachedStoreProfile = { ...DEFAULT_ACTIVE_STORE_PROFILE, ...parsed };
        return cachedStoreProfile;
      }
    }
  } catch {}
  return DEFAULT_ACTIVE_STORE_PROFILE;
};

export const fetchActiveStoreProfile = async (explicitStoreId?: string | null): Promise<ActiveStoreProfile> => {
  try {
    let targetStoreId = explicitStoreId || null;

    if (!targetStoreId) {
      const { data: authData } = await supabase.auth.getUser();
      const authUser = authData?.user;
      if (authUser) {
        const { data: prof } = await supabase
          .from('profiles')
          .select('store_id')
          .or(`id.eq.${authUser.id},auth_user_id.eq.${authUser.id}`)
          .limit(1)
          .maybeSingle();

        if (prof?.store_id) {
          targetStoreId = prof.store_id;
        }
      }
    }

    let query = supabase
      .from('stores')
      .select('id, code, name, phone, email, address, city, state, pincode, gst_number, logo_url, delivery_eta, is_open')
      .eq('is_active', true);

    if (targetStoreId) {
      query = query.eq('id', targetStoreId);
    } else {
      query = query.eq('code', PLATFORM_BRANDING.activeStore.id);
    }

    const { data, error } = await query.maybeSingle();

    if (!error && data) {
      const merged: ActiveStoreProfile = {
        ...DEFAULT_ACTIVE_STORE_PROFILE,
        id: data.id,
        code: data.code || DEFAULT_ACTIVE_STORE_PROFILE.code,
        name: data.name || DEFAULT_ACTIVE_STORE_PROFILE.name,
        phone: data.phone || DEFAULT_ACTIVE_STORE_PROFILE.phone,
        email: data.email || DEFAULT_ACTIVE_STORE_PROFILE.email,
        address: data.address || DEFAULT_ACTIVE_STORE_PROFILE.address,
        city: data.city || DEFAULT_ACTIVE_STORE_PROFILE.city,
        state: data.state || DEFAULT_ACTIVE_STORE_PROFILE.state,
        pincode: data.pincode || DEFAULT_ACTIVE_STORE_PROFILE.pincode,
        gst_number: data.gst_number ?? DEFAULT_ACTIVE_STORE_PROFILE.gst_number,
        logo_url: data.logo_url ?? DEFAULT_ACTIVE_STORE_PROFILE.logo_url,
        delivery_eta: data.delivery_eta || DEFAULT_ACTIVE_STORE_PROFILE.delivery_eta,
        is_open: typeof data.is_open === 'boolean' ? data.is_open : true,
      };
      cachedStoreProfile = merged;
      try {
        localStorage.setItem(ACTIVE_STORE_CACHE_KEY, JSON.stringify(merged));
      } catch {}
      return merged;
    }
  } catch {
    // Graceful pre-migration / offline fallback
  }

  return getCachedActiveStoreProfile();
};

export const useActiveStoreProfile = (): ActiveStoreProfile => {
  const [storeProfile, setStoreProfile] = useState<ActiveStoreProfile>(() =>
    getCachedActiveStoreProfile()
  );

  useEffect(() => {
    let active = true;
    fetchActiveStoreProfile().then((next) => {
      if (active) setStoreProfile(next);
    });
    return () => {
      active = false;
    };
  }, []);

  return storeProfile;
};
